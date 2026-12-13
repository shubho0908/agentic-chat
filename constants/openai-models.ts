import { z } from "zod";

/**
 * Reasoning effort levels offered in the composer. The enum mirrors OpenAI's
 * reasoning effort values; each model offers only the subset it actually
 * supports (see OpenAIModel.supportedReasoningEfforts, sourced from
 * https://developers.openai.com/api/docs/models). "none" answers directly
 * without a reasoning pass; the rest map 1:1 onto OpenAI reasoning effort.
 */
export const REASONING_EFFORTS = [
  "none",
  "low",
  "medium",
  "high",
  "xhigh",
  "max",
] as const;

export const reasoningEffortSchema = z.enum(REASONING_EFFORTS);

export type ReasoningEffortLevel = (typeof REASONING_EFFORTS)[number];

export const DEFAULT_REASONING_EFFORT: ReasoningEffortLevel = "none";

export const REASONING_EFFORT_META: Record<
  ReasoningEffortLevel,
  { label: string; description: string }
> = {
  none: {
    label: "None",
    description: "Responds directly without reasoning. Fastest.",
  },
  low: {
    label: "Low",
    description: "Light reasoning for simple questions.",
  },
  medium: {
    label: "Medium",
    description: "Balanced reasoning for most tasks.",
  },
  high: {
    label: "High",
    description: "Deep reasoning for the hardest problems.",
  },
  xhigh: {
    label: "Extra High",
    description: "Extended reasoning for deep research and long agentic runs.",
  },
  max: {
    label: "Max",
    description: "Maximum reasoning for the most complex tasks.",
  },
};

export function isReasoningEffortLevel(
  value: unknown
): value is ReasoningEffortLevel {
  return (
    typeof value === "string" &&
    (REASONING_EFFORTS as readonly string[]).includes(value)
  );
}

export interface OpenAIModel {
  id: string;
  name: string;
  description: string;
  contextWindow: number;
  /** ISO date, used to retire tiers OpenAI has stopped releasing. */
  releaseDate: string;
  /** Effort levels this model accepts; other values are rejected with HTTP 400. */
  supportedReasoningEfforts: readonly ReasoningEffortLevel[];
  /** Used when the app default effort is not in the supported set. */
  defaultReasoningEffort: ReasoningEffortLevel;
  recommended?: boolean;
  /** USD per 1M tokens, used for relative cost multipliers in the selector. */
  pricing?: { input: number; output: number };
}

/** The one product preference: which tier a new user starts on, when it exists. */
const DEFAULT_TIER = "sol";
/** A tier with no release in this long, relative to the newest model, is retired. */
const TIER_RETIREMENT_DAYS = 180;
const MODEL_ID_PATTERN = /^gpt-(\d+)(?:\.(\d+))?-([a-z]+)$/;

export function parseModelId(id: string): { major: number; minor: number; tier: string } | null {
  const match = id.match(MODEL_ID_PATTERN);
  return match ? { major: Number(match[1]), minor: Number(match[2] ?? 0), tier: match[3] } : null;
}

/** The newest model of every tier that is still being released, costliest first. */
function selectCurrentModels(models: readonly OpenAIModel[]): OpenAIModel[] {
  const newestByTier = new Map<string, { model: OpenAIModel; version: number }>();
  for (const model of models) {
    const parsed = parseModelId(model.id);
    if (!parsed) continue;
    const version = parsed.major * 1000 + parsed.minor;
    if (version > (newestByTier.get(parsed.tier)?.version ?? -1)) {
      newestByTier.set(parsed.tier, { model, version });
    }
  }
  const newest = [...newestByTier.values()].map((entry) => entry.model);
  const latestRelease = Math.max(...newest.map((model) => Date.parse(model.releaseDate)));
  return newest
    .filter((model) => latestRelease - Date.parse(model.releaseDate) <= TIER_RETIREMENT_DAYS * 86_400_000)
    .sort((a, b) => (b.pricing?.output ?? 0) - (a.pricing?.output ?? 0));
}

// Filled at runtime from the live catalog (lib/modelCatalog.ts on the server,
// ModelCatalogProvider in the browser). `byId` keeps superseded models so paused
// runs and old conversations still resolve; `picker` is what users can choose.
let byId = new Map<string, OpenAIModel>();
let picker: OpenAIModel[] = [];

export function setModelCatalog(
  models: readonly OpenAIModel[],
  unavailableIds: readonly string[] = []
): void {
  // A failed refresh must never wipe a registry that already works.
  if (models.length === 0) return;
  const unavailable = new Set(unavailableIds);
  const current = selectCurrentModels(models.filter((model) => !unavailable.has(model.id)));
  const recommendedId = (
    current.find((model) => parseModelId(model.id)?.tier === DEFAULT_TIER) ?? current[0]
  )?.id;
  picker = current.map((model) => ({ ...model, recommended: model.id === recommendedId }));
  byId = new Map([...models, ...picker].map((model) => [model.id, model]));
}

export function resetModelCatalog(): void {
  byId = new Map();
  picker = [];
}

export function getPickerModels(): readonly OpenAIModel[] {
  return picker;
}

export function getDefaultModelId(): string {
  return picker.find((model) => model.recommended)?.id ?? "";
}

export function getCheapestModelId(): string {
  return picker.at(-1)?.id ?? "";
}

/** Maps a selection that left the picker to its successor in the same tier. */
export function getSuccessorModelId(modelId: string): string {
  if (picker.length === 0 || picker.some((model) => model.id === modelId)) return modelId;
  const tier = parseModelId(modelId)?.tier;
  return picker.find((model) => parseModelId(model.id)?.tier === tier)?.id ?? getDefaultModelId();
}

/**
 * Blended cost per 1M tokens, weighted to reflect typical chat usage
 * (roughly 1 input token per 4 output tokens).
 */
function getBlendedCost(model: OpenAIModel): number | null {
  if (!model.pricing) return null;
  return model.pricing.input * 0.2 + model.pricing.output * 0.8;
}

/**
 * Returns a cost multiplier relative to the cheapest model in the picker (= 1x),
 * or null if pricing data is unavailable.
 */
export function getModelCostMultiplier(model: OpenAIModel): number | null {
  const blended = getBlendedCost(model);
  const costs = picker.map(getBlendedCost).filter((cost): cost is number => cost !== null && cost > 0);
  if (blended === null || costs.length === 0) return null;
  return blended / Math.min(...costs);
}

export function formatCostMultiplier(multiplier: number): string {
  if (multiplier >= 10) return `${Math.round(multiplier)}x`;
  if (multiplier >= 1.05) return `${multiplier.toFixed(1)}x`;
  return "1x";
}

export function getModelById(modelId: string): OpenAIModel | undefined {
  return byId.get(modelId);
}

export function isReasoningEffortSupported(
  modelId: string,
  effort: ReasoningEffortLevel
): boolean {
  const model = getModelById(modelId);
  return model ? model.supportedReasoningEfforts.includes(effort) : false;
}

export function getSupportedReasoningEfforts(
  modelId: string
): readonly ReasoningEffortLevel[] {
  return getModelById(modelId)?.supportedReasoningEfforts ?? REASONING_EFFORTS;
}

/**
 * Effort applied when the user has not chosen one for this model: the app
 * default where the model supports it, otherwise the model's own default
 * (e.g. gpt-5.5-pro does not accept "none").
 */
export function getDefaultReasoningEffort(
  modelId: string
): ReasoningEffortLevel {
  const model = getModelById(modelId);
  if (!model) return DEFAULT_REASONING_EFFORT;
  return model.supportedReasoningEfforts.includes(DEFAULT_REASONING_EFFORT)
    ? DEFAULT_REASONING_EFFORT
    : model.defaultReasoningEffort;
}
