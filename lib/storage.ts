import {
  DEFAULT_REASONING_EFFORT,
  getDefaultModelId,
  getDefaultReasoningEffort,
  getPickerModels,
  getSuccessorModelId,
  parseModelId,
  isReasoningEffortSupported,
  isReasoningEffortLevel,
  type ReasoningEffortLevel,
} from '@/constants/openai-models';

import { logger } from "@/lib/logger";
const STORAGE_KEYS = {
  OPENAI_MODEL: 'openai_model',
  THINKING_ENABLED: 'agentic-chat-thinking-enabled',
  REASONING_EFFORT: 'agentic-chat-reasoning-effort',
} as const;

function isLocalStorageAvailable(): boolean {
  try {
    const test = '__localStorage_test__';
    localStorage.setItem(test, test);
    localStorage.removeItem(test);
    return true;
  } catch {
    return false;
  }
}

export function saveModel(model: string): boolean {
  if (!isLocalStorageAvailable()) {
    return false;
  }
  try {
    localStorage.setItem(STORAGE_KEYS.OPENAI_MODEL, model);
    return true;
  } catch {
    return false;
  }
}

/**
 * The model to send with. A stored choice that left the picker resolves to its
 * successor without being overwritten, so it comes back if the model does.
 */
export function getModel(): string | null {
  const fallback = getDefaultModelId() || null;
  if (!isLocalStorageAvailable()) {
    return fallback;
  }
  try {
    const storedModel = localStorage.getItem(STORAGE_KEYS.OPENAI_MODEL);
    return storedModel ? getSuccessorModelId(storedModel) : fallback;
  } catch {
    return fallback;
  }
}

export function clearUserStorage(): void {
  if (!isLocalStorageAvailable()) return;
  try {
    localStorage.removeItem(STORAGE_KEYS.THINKING_ENABLED);
    localStorage.removeItem(STORAGE_KEYS.REASONING_EFFORT);
  } catch (error) {
    logger.error('Error clearing user storage:', error);
  }
}

export type ReasoningEffortMap = Partial<Record<string, ReasoningEffortLevel>>;

/**
 * Everything the user has saved, including models that are not listed right
 * now. One-time migrations: a legacy plain-string effort value, or the older
 * Thinking toggle (ON), applies to every model.
 */
function readSavedEfforts(): ReasoningEffortMap {
  const stored = localStorage.getItem(STORAGE_KEYS.REASONING_EFFORT);
  if (stored && !isReasoningEffortLevel(stored)) {
    try {
      const parsed: unknown = JSON.parse(stored);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return Object.fromEntries(
          Object.entries(parsed).filter(([, value]) => isReasoningEffortLevel(value))
        );
      }
    } catch {
      // Unreadable value: fall through and migrate as if nothing was saved.
    }
  }

  // Migrating against an empty catalog would throw the preference away.
  if (getPickerModels().length === 0) return {};

  const legacyThinking = localStorage.getItem(STORAGE_KEYS.THINKING_ENABLED);
  const migrated: ReasoningEffortLevel = isReasoningEffortLevel(stored)
    ? stored
    : legacyThinking === 'true' ? 'high' : DEFAULT_REASONING_EFFORT;
  const map: ReasoningEffortMap = Object.fromEntries(
    getPickerModels()
      .filter((m) => isReasoningEffortSupported(m.id, migrated))
      .map((m) => [m.id, migrated])
  );
  localStorage.setItem(STORAGE_KEYS.REASONING_EFFORT, JSON.stringify(map));
  localStorage.removeItem(STORAGE_KEYS.THINKING_ENABLED);
  return map;
}

/** The effort an earlier model of the same tier was set to, newest first. */
function inheritedEffort(saved: ReasoningEffortMap, modelId: string): ReasoningEffortLevel | undefined {
  const target = parseModelId(modelId);
  if (!target) return undefined;
  const [previous] = Object.keys(saved)
    .flatMap((id) => {
      const parsed = parseModelId(id);
      return parsed?.tier === target.tier && id !== modelId
        ? [{ id, version: parsed.major * 1000 + parsed.minor }]
        : [];
    })
    .filter(({ version }) => version < target.major * 1000 + target.minor)
    .sort((a, b) => b.version - a.version);
  return previous && saved[previous.id];
}

/** Reasoning effort per model, limited to what each listed model accepts. */
export function getReasoningEffortMap(): ReasoningEffortMap {
  if (!isLocalStorageAvailable()) return {};
  try {
    const saved = readSavedEfforts();
    for (const { id } of getPickerModels()) {
      saved[id] ??= inheritedEffort(saved, id);
    }
    return Object.fromEntries(
      Object.entries(saved).filter(
        ([id, effort]) => effort && isReasoningEffortSupported(id, effort)
      )
    );
  } catch {
    return {};
  }
}

function getReasoningEffortForModel(model: string): ReasoningEffortLevel {
  const stored = getReasoningEffortMap()[model];
  return stored && isReasoningEffortSupported(model, stored)
    ? stored
    : getDefaultReasoningEffort(model);
}

export function setReasoningEffortForModel(
  model: string,
  effort: ReasoningEffortLevel
): boolean {
  if (!isLocalStorageAvailable()) return false;
  if (!isReasoningEffortSupported(model, effort)) return false;
  try {
    const map = readSavedEfforts();
    map[model] = effort;
    localStorage.setItem(STORAGE_KEYS.REASONING_EFFORT, JSON.stringify(map));
    localStorage.removeItem(STORAGE_KEYS.THINKING_ENABLED);
    return true;
  } catch {
    return false;
  }
}

export function getReasoningEffort(): ReasoningEffortLevel {
  return getReasoningEffortForModel(getModel() ?? getDefaultModelId());
}
