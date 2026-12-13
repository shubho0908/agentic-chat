import { createHash } from "node:crypto";
import { unstable_cache } from "next/cache";
import OpenAI from "openai";
import { z } from "zod";
import {
  isReasoningEffortLevel,
  parseModelId,
  setModelCatalog,
  type OpenAIModel,
} from "@/constants/openai-models";
import { logger } from "@/lib/logger";

// OpenAI's /v1/models returns ids only, so names, limits, prices and reasoning
// efforts come from the community-maintained models.dev catalog.
const CATALOG_URL = "https://models.dev/api.json";
const CATALOG_REVALIDATE_SECONDS = 6 * 60 * 60;
const CATALOG_TIMEOUT_MS = 8_000;
const CATALOG_RETRY_AFTER_MS = 60_000;
const LISTING_TTL_MS = 10 * 60 * 1000;
const LISTING_FAILURE_TTL_MS = 60_000;
const LISTING_TIMEOUT_MS = 3_000;
/** Oldest generation this app's request shapes support. */
const MINIMUM_GENERATION = 5;
/** Suffixes that are aliases or need request shapes this app has not been verified with. */
const UNSUPPORTED_TIERS = new Set(["chat", "latest", "preview", "pro"]);
/** Safe limits for a model OpenAI lists but the catalog cannot describe. */
const FALLBACK_CONTEXT_WINDOW = 128_000;
const FALLBACK_EFFORT = "medium" as const;
const CLOCK_SKEW_MS = 2 * 86_400_000;

function isSupportedModelId(id: string): boolean {
  const parsed = parseModelId(id);
  return parsed !== null && parsed.major >= MINIMUM_GENERATION && !UNSUPPORTED_TIERS.has(parsed.tier);
}

const price = z.number().positive().max(10_000);
const catalogEntrySchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(80),
  description: z.string().max(1000).default(""),
  release_date: z.iso.date(),
  status: z.string().optional(),
  reasoning: z.literal(true),
  tool_call: z.literal(true),
  modalities: z.object({ input: z.array(z.string()) }),
  limit: z.object({ context: z.number().int().min(16_000).max(20_000_000) }),
  cost: z.object({ input: price, output: price }),
  reasoning_options: z.array(z.object({ type: z.string(), values: z.array(z.unknown()).optional() })),
});

/** Keeps the entries this app can drive; anything malformed is left out. */
export function parseModelCatalog(catalog: unknown): OpenAIModel[] {
  const { openai } = z
    .object({ openai: z.object({ models: z.record(z.string(), z.unknown()) }) })
    .parse(catalog);

  return Object.values(openai.models).flatMap((raw) => {
    const entry = catalogEntrySchema.safeParse(raw);
    if (!entry.success) return [];
    const model = entry.data;
    const efforts =
      model.reasoning_options.find((option) => option.type === "effort")?.values?.filter(isReasoningEffortLevel) ?? [];
    if (
      !isSupportedModelId(model.id) ||
      model.status === "deprecated" ||
      model.status === "alpha" ||
      // A mistyped future date would retire every other tier.
      Date.parse(model.release_date) > Date.now() + CLOCK_SKEW_MS ||
      !model.modalities.input.includes("image") ||
      efforts.length === 0
    ) {
      return [];
    }
    return [{
      id: model.id,
      name: model.name,
      description: model.description,
      contextWindow: model.limit.context,
      releaseDate: model.release_date,
      supportedReasoningEfforts: efforts,
      defaultReasoningEffort: efforts.includes("medium") ? "medium" as const : efforts[0],
      pricing: model.cost,
    }];
  });
}

async function fetchModelCatalog(): Promise<OpenAIModel[]> {
  const response = await fetch(CATALOG_URL, {
    cache: "no-store",
    signal: AbortSignal.timeout(CATALOG_TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Model catalog request failed with ${response.status}`);
  const models = parseModelCatalog(await response.json());
  // Throwing keeps the previous cached list instead of replacing it with nothing.
  if (models.length === 0) throw new Error("Model catalog contained no usable models");
  return models;
}

// Revalidated by traffic, not on a schedule. The filtered list is cached because
// the raw catalog is larger than Next's fetch cache allows.
const loadCachedCatalog = unstable_cache(fetchModelCatalog, ["openai-model-catalog-v1"], {
  revalidate: CATALOG_REVALIDATE_SECONDS,
});

export interface ListedModel {
  id: string;
  /** Unix seconds. */
  created: number;
  shutdownDate: string | null;
}

async function listOpenAIModels(apiKey: string): Promise<ListedModel[]> {
  const client = new OpenAI({ apiKey, timeout: LISTING_TIMEOUT_MS, maxRetries: 0 });
  const listed: ListedModel[] = [];
  for await (const model of client.models.list()) {
    const shutdownDate = "shutdown_date" in model ? model.shutdown_date : null;
    listed.push({
      id: model.id,
      created: model.created,
      shutdownDate: typeof shutdownDate === "string" ? shutdownDate : null,
    });
  }
  return listed;
}

const listings = new Map<string, { expires: number; models: ListedModel[] | null }>();

/** The models a key can call, or null when OpenAI cannot say. Failures are remembered briefly. */
async function getListing(apiKey: string, list: typeof listOpenAIModels): Promise<ListedModel[] | null> {
  const now = Date.now();
  for (const [key, entry] of listings) {
    if (entry.expires <= now) listings.delete(key);
  }
  const cacheKey = createHash("sha256").update(apiKey).digest("hex");
  const cached = listings.get(cacheKey);
  if (cached) return cached.models;

  let models: ListedModel[] | null = null;
  try {
    models = await list(apiKey);
  } catch (error) {
    logger.warn("[Model Catalog] Could not list models for this key", error);
  }
  listings.set(cacheKey, { expires: now + (models ? LISTING_TTL_MS : LISTING_FAILURE_TTL_MS), models });
  return models;
}

/** Catalog ids this key cannot use. Empty when OpenAI cannot tell us. */
export async function getUnavailableModelIds(
  apiKey: string,
  models: readonly OpenAIModel[],
  list = listOpenAIModels,
): Promise<string[]> {
  const listing = await getListing(apiKey, list);
  if (!listing) return [];
  // A model with an announced shutdown date is on its way out.
  const usable = new Set(listing.filter((model) => !model.shutdownDate).map((model) => model.id));
  const unavailable = models.filter((model) => !usable.has(model.id)).map((model) => model.id);
  // No overlap at all means the listing is not usable as a filter.
  return unavailable.length === models.length ? [] : unavailable;
}

/** A reduced catalog from OpenAI alone, for when models.dev has never answered. */
function deriveFromListing(listing: readonly ListedModel[]): OpenAIModel[] {
  return listing
    .filter((model) => !model.shutdownDate && isSupportedModelId(model.id))
    .map((model) => ({
      id: model.id,
      name: model.id.replace(/^gpt-([\d.]+)-(\w)/, (_, version, first) => `GPT-${version} ${first.toUpperCase()}`),
      description: "Details are temporarily unavailable.",
      contextWindow: FALLBACK_CONTEXT_WINDOW,
      releaseDate: new Date(model.created * 1000).toISOString().slice(0, 10),
      supportedReasoningEfforts: [FALLBACK_EFFORT],
      defaultReasoningEffort: FALLBACK_EFFORT,
    }));
}

let lastGood: OpenAIModel[] = [];
/** Fallback entries from every key seen, so one request cannot unregister another's model. */
const derived = new Map<string, OpenAIModel>();
let retryAfter = 0;

interface CatalogOptions {
  /** Only called when the catalog has never loaded, to fall back to OpenAI's own list. */
  getApiKey?: () => Promise<string>;
  load?: () => Promise<OpenAIModel[]>;
  list?: typeof listOpenAIModels;
}

/** Loads the catalog and registers it for the synchronous model helpers. */
export async function ensureModelCatalog({
  getApiKey,
  load = loadCachedCatalog,
  list = listOpenAIModels,
}: CatalogOptions = {}): Promise<OpenAIModel[]> {
  if (Date.now() >= retryAfter) {
    try {
      lastGood = await load();
      retryAfter = 0;
    } catch (error) {
      retryAfter = Date.now() + CATALOG_RETRY_AFTER_MS;
      logger.error("[Model Catalog] Refresh failed", error);
    }
  }

  let models = lastGood;
  if (models.length === 0 && getApiKey) {
    const apiKey = await getApiKey().catch(() => null);
    models = apiKey ? deriveFromListing((await getListing(apiKey, list)) ?? []) : [];
    for (const model of models) derived.set(model.id, model);
    setModelCatalog([...derived.values()]);
    return models;
  }
  setModelCatalog(models);
  return models;
}

/** Test seam: forget what this process has loaded. */
export function resetModelCatalogCache(): void {
  lastGood = [];
  derived.clear();
  retryAfter = 0;
  listings.clear();
}
