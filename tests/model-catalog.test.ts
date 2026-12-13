import test from "node:test";
import assert from "node:assert/strict";

import {
  getDefaultModelId,
  getModelById,
  getPickerModels,
  getSuccessorModelId,
  resetModelCatalog,
  setModelCatalog,
} from "@/constants/openai-models";
import {
  ensureModelCatalog,
  getUnavailableModelIds,
  parseModelCatalog,
  resetModelCatalogCache,
  type ListedModel,
} from "@/lib/modelCatalog";
import { validateRequestedModel } from "@/lib/modelPolicy";
import {
  getModel,
  getReasoningEffort,
  getReasoningEffortMap,
  saveModel,
  setReasoningEffortForModel,
} from "@/lib/storage";
import { estimateImageTokensForModel } from "@/lib/utils/imageTokenCost";
import { catalogEntry, FIXTURE_MODELS, loadFixtureCatalog, rawCatalog } from "./fixtures/modelCatalog";

const pickerIds = () => getPickerModels().map((model) => model.id);

test("offers only the newest model of each tier still being released", () => {
  loadFixtureCatalog();
  assert.deepEqual(pickerIds(), ["gpt-6.3-astra", "gpt-6.2-sol", "gpt-6.1-terra", "gpt-6-luna"]);
  assert.equal(getDefaultModelId(), "gpt-6.2-sol");
});

test("a new release replaces its predecessor without a code change", () => {
  setModelCatalog(parseModelCatalog(rawCatalog(
    catalogEntry("gpt-6.2-sol", "2026-11-17", 10),
    catalogEntry("gpt-7-sol", "2026-12-12", 12),
    catalogEntry("gpt-7-nova", "2026-12-12", 30),
    catalogEntry("gpt-6-luna", "2026-09-22", 0.5),
  )));
  assert.deepEqual(pickerIds(), ["gpt-7-nova", "gpt-7-sol", "gpt-6-luna"]);
  assert.equal(getSuccessorModelId("gpt-6.2-sol"), "gpt-7-sol");
});

test("superseded models leave the picker but still work for runs that started on them", () => {
  loadFixtureCatalog();
  assert.ok(!pickerIds().includes("gpt-6-sol"));
  assert.equal(validateRequestedModel("gpt-6-sol"), "gpt-6-sol");
  assert.equal(getModelById("gpt-6-sol")?.contextWindow, 1_050_000);
  assert.equal(getSuccessorModelId("gpt-6-sol"), "gpt-6.2-sol");
  assert.equal(getSuccessorModelId("gpt-6-unknown"), "gpt-6.2-sol");
});

test("leaves out deprecated, non-reasoning, variant and implausible entries", () => {
  const ids = FIXTURE_MODELS.map((model) => model.id);
  for (const id of ["gpt-5.3-codex", "gpt-4o"]) assert.ok(!ids.includes(id), id);
  loadFixtureCatalog();
  assert.ok(!pickerIds().includes("gpt-6.3-astra-healthcare"));
  const bad = parseModelCatalog(rawCatalog(
    catalogEntry("gpt-6-free", "2026-09-04", 0),
    catalogEntry("gpt-6-tiny", "2026-09-04", 5, undefined, { limit: { context: 8 } }),
    catalogEntry("gpt-6-odd", "2026-09-04", 5, ["ultra"]),
  ));
  assert.deepEqual(bad, []);
  assert.throws(() => parseModelCatalog({ openai: null }));
});

const listed = (ids: string[], shutdownDate: string | null = null): ListedModel[] =>
  ids.map((id) => ({ id, created: 1_790_000_000, shutdownDate }));
const offline = async (): Promise<never> => {
  throw new Error("offline");
};

function freshProcess() {
  resetModelCatalog();
  resetModelCatalogCache();
}

function freshBrowser(seed: Record<string, string> = {}) {
  const values = new Map(Object.entries(seed));
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => void values.set(key, value),
      removeItem: (key: string) => void values.delete(key),
    },
  });
  return values;
}

test("hides models the user's key cannot call or that are shutting down", async () => {
  freshProcess();
  const ids = FIXTURE_MODELS.map((model) => model.id);
  const listing = [
    ...listed(ids.filter((id) => id !== "gpt-6.3-astra" && id !== "gpt-6.2-sol")),
    ...listed(["gpt-6.2-sol"], "2027-06-01"),
  ];
  const unavailable = await getUnavailableModelIds("key-a", FIXTURE_MODELS, async () => listing);
  assert.deepEqual(unavailable.sort(), ["gpt-6.2-sol", "gpt-6.3-astra"]);
  setModelCatalog(FIXTURE_MODELS, unavailable);
  assert.deepEqual(pickerIds().slice(0, 2), ["gpt-6-astra", "gpt-6-sol"]);
});

test("does not filter when OpenAI cannot say, and does not hammer it", async () => {
  freshProcess();
  let calls = 0;
  const failing = async (): Promise<ListedModel[]> => {
    calls += 1;
    throw new Error("401");
  };
  assert.deepEqual(await getUnavailableModelIds("key-b", FIXTURE_MODELS, failing), []);
  assert.deepEqual(await getUnavailableModelIds("key-b", FIXTURE_MODELS, failing), []);
  assert.equal(calls, 1);
  assert.deepEqual(await getUnavailableModelIds("key-c", FIXTURE_MODELS, async () => []), []);
});

test("keeps the last good list when a refresh fails", async () => {
  freshProcess();
  await ensureModelCatalog({ load: async () => FIXTURE_MODELS });
  assert.equal(await ensureModelCatalog({ load: offline }), FIXTURE_MODELS);
  assert.equal(pickerIds().length, 4);
});

test("falls back to OpenAI's own list when the catalog has never loaded", async () => {
  freshProcess();
  let loads = 0;
  const load = () => {
    loads += 1;
    return offline();
  };
  const list = async () =>
    listed(["gpt-6.2-sol", "gpt-6-luna", "gpt-6-pro", "gpt-4o", "text-embedding-3-large"]);
  const options = { load, list, getApiKey: async () => "key-d" };
  await ensureModelCatalog(options);
  await ensureModelCatalog(options);
  assert.equal(loads, 1, "a failing catalog is retried after a pause, not on every request");
  assert.deepEqual([...pickerIds()].sort(), ["gpt-6-luna", "gpt-6.2-sol"]);
  assert.equal(getModelById("gpt-6.2-sol")?.name, "GPT-6.2 Sol");
  assert.equal(getDefaultModelId(), "gpt-6.2-sol");
  assert.deepEqual(getModelById("gpt-6.2-sol")?.supportedReasoningEfforts, ["medium"]);
});

test("one user's fallback list does not unregister another's model", async () => {
  freshProcess();
  const forKey = (key: string, id: string) =>
    ensureModelCatalog({ load: offline, getApiKey: async () => key, list: async () => listed([id]) });
  assert.deepEqual((await forKey("key-f", "gpt-6.2-sol")).map((model) => model.id), ["gpt-6.2-sol"]);
  assert.deepEqual((await forKey("key-g", "gpt-6-luna")).map((model) => model.id), ["gpt-6-luna"]);
  assert.equal(validateRequestedModel("gpt-6.2-sol"), "gpt-6.2-sol");
});

test("reports an empty catalog when neither source answers", async () => {
  freshProcess();
  assert.deepEqual(
    await ensureModelCatalog({ load: offline, list: offline, getApiKey: async () => "key-e" }),
    [],
  );
  assert.deepEqual(await ensureModelCatalog({ load: offline }), []);
});

test("an empty update never wipes a working registry", () => {
  useFixtureCatalogFromScratch();
  setModelCatalog([]);
  assert.equal(pickerIds().length, 4);
});

function useFixtureCatalogFromScratch() {
  freshProcess();
  loadFixtureCatalog();
}

test("ignores future-dated, alias and unverified entries", () => {
  freshProcess();
  setModelCatalog(parseModelCatalog(rawCatalog(
    catalogEntry("gpt-6-sol", "2026-09-22", 10),
    catalogEntry("gpt-7-zed", "2031-01-01", 5),
    catalogEntry("gpt-6-pro", "2026-12-01", 100),
    catalogEntry("gpt-6-latest", "2026-12-01", 10),
    catalogEntry("gpt-6-next", "2026-12-01", 10, undefined, { status: "alpha" }),
  )));
  assert.deepEqual(pickerIds(), ["gpt-6-sol"]);
});

test("someone who never picked a model can still send", () => {
  useFixtureCatalogFromScratch();
  freshBrowser();
  assert.equal(getModel(), "gpt-6.2-sol");
});

test("a choice that is briefly missing comes back", () => {
  useFixtureCatalogFromScratch();
  freshBrowser();
  saveModel("gpt-6.3-astra");
  setModelCatalog(FIXTURE_MODELS, ["gpt-6.3-astra"]);
  assert.equal(getModel(), "gpt-6-astra");
  setModelCatalog(FIXTURE_MODELS);
  assert.equal(getModel(), "gpt-6.3-astra");
});

test("a successor inherits the effort chosen for its predecessor", () => {
  useFixtureCatalogFromScratch();
  freshBrowser();
  saveModel("gpt-6-sol");
  assert.equal(setReasoningEffortForModel("gpt-6-sol", "high"), true);
  assert.equal(getModel(), "gpt-6.2-sol");
  assert.equal(getReasoningEffort(), "high");
  assert.equal(setReasoningEffortForModel("gpt-6.2-sol", "low"), true);
  assert.equal(getReasoningEffort(), "low");
});

test("preferences survive an outage", () => {
  freshProcess();
  const values = freshBrowser({ "agentic-chat-thinking-enabled": "true" });
  assert.deepEqual(getReasoningEffortMap(), {});
  assert.equal(values.get("agentic-chat-thinking-enabled"), "true");
  loadFixtureCatalog();
  assert.equal(getReasoningEffortMap()["gpt-6.2-sol"], "high");

  // A reduced list must not erase what was saved for models it cannot describe.
  freshBrowser({ "agentic-chat-reasoning-effort": JSON.stringify({ "gpt-6-luna": "high" }) });
  setModelCatalog(FIXTURE_MODELS.map((model) => ({ ...model, supportedReasoningEfforts: ["medium"] as const })));
  assert.equal(setReasoningEffortForModel("gpt-6.2-sol", "medium"), true);
  loadFixtureCatalog();
  assert.equal(getReasoningEffortMap()["gpt-6-luna"], "high");
});

test("future generations keep the current image token estimate", () => {
  assert.equal(estimateImageTokensForModel("gpt-7-sol"), estimateImageTokensForModel("gpt-6-sol"));
});
