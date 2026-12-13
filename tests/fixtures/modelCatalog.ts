import { setModelCatalog } from "@/constants/openai-models";
import { parseModelCatalog } from "@/lib/modelCatalog";

const ALL_EFFORTS = ["none", "low", "medium", "high", "xhigh", "max"];
const NO_NONE = ALL_EFFORTS.slice(1);

export function catalogEntry(
  id: string,
  releaseDate: string,
  output: number,
  efforts: string[] = ALL_EFFORTS,
  overrides: Record<string, unknown> = {},
) {
  return {
    id,
    name: id.toUpperCase(),
    description: `Description of ${id}`,
    release_date: releaseDate,
    reasoning: true,
    tool_call: true,
    modalities: { input: ["text", "image"] },
    limit: { context: 1_050_000 },
    cost: { input: output / 5, output },
    reasoning_options: [{ type: "effort", values: efforts }],
    ...overrides,
  };
}

export function rawCatalog(...entries: ReturnType<typeof catalogEntry>[]) {
  return { openai: { models: Object.fromEntries(entries.map((entry) => [entry.id, entry])) } };
}

export const FIXTURE_CATALOG = rawCatalog(
  catalogEntry("gpt-5.6-sol", "2026-07-09", 20),
  catalogEntry("gpt-5.6-terra", "2026-07-09", 12),
  catalogEntry("gpt-6-astra", "2026-09-04", 50, NO_NONE),
  catalogEntry("gpt-6.3-astra", "2026-12-11", 40, NO_NONE),
  catalogEntry("gpt-6-sol", "2026-09-22", 10),
  catalogEntry("gpt-6.2-sol", "2026-11-17", 10, NO_NONE),
  catalogEntry("gpt-6.1-terra", "2026-10-26", 5),
  catalogEntry("gpt-6-luna", "2026-09-22", 0.5),
  catalogEntry("gpt-5.5-pro", "2026-04-23", 180, ["medium", "high"]),
  catalogEntry("gpt-5.3-codex", "2026-02-05", 14, ALL_EFFORTS, { status: "deprecated" }),
  catalogEntry("gpt-6.3-astra-healthcare", "2026-12-11", 40),
  catalogEntry("gpt-4o", "2024-05-13", 10, ALL_EFFORTS, { reasoning: false }),
);

export const FIXTURE_MODELS = parseModelCatalog(FIXTURE_CATALOG);

export function loadFixtureCatalog() {
  setModelCatalog(FIXTURE_MODELS);
}
