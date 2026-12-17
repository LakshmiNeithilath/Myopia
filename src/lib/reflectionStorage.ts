export interface ReflectionDraft {
  systemicHumility: string;
  riskAllocation: string;
  thresholdsIndicators: string;
  governanceControls: string;
  reformedPrompt: string;
}

export interface PromptCacheData {
  promptId: string;
  lastAutosavedAt: string;
  draft: ReflectionDraft;
}

/**
 * Derives the unique cache key using the prompt string as the ID.
 */
export function getPromptCacheKey(prompt: string): string {
  const cleanPrompt = (prompt || "default").trim();
  return `reflection_prompt:${cleanPrompt}`;
}

/**
 * Legacy slug key for backward compatibility.
 */
export function getLegacyCacheKey(prompt: string): string {
  const slug = (prompt || "default").toLowerCase().replace(/[^a-z0-9]/g, "_").substring(0, 45);
  return `myopia_reflection_canvas_${slug}`;
}

/**
 * Loads cached reflection draft for a given prompt ID.
 */
export function loadPromptCache(prompt: string): PromptCacheData | null {
  if (!prompt || typeof window === "undefined" || !window.localStorage) {
    return null;
  }

  const cleanPrompt = prompt.trim();
  const primaryKey = getPromptCacheKey(cleanPrompt);

  try {
    // 1. Try prompt-as-id primary key
    const raw = localStorage.getItem(primaryKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && parsed.draft) {
        return {
          promptId: cleanPrompt,
          lastAutosavedAt: parsed.lastAutosavedAt || new Date().toISOString(),
          draft: {
            systemicHumility: parsed.draft.systemicHumility || "",
            riskAllocation: parsed.draft.riskAllocation || "",
            thresholdsIndicators: parsed.draft.thresholdsIndicators || "",
            governanceControls: parsed.draft.governanceControls || "",
            reformedPrompt: parsed.draft.reformedPrompt || cleanPrompt
          }
        };
      }
      // If legacy object had direct fields
      if (parsed && typeof parsed === "object" && ("systemicHumility" in parsed || "reformedPrompt" in parsed)) {
        return {
          promptId: cleanPrompt,
          lastAutosavedAt: new Date().toISOString(),
          draft: {
            systemicHumility: parsed.systemicHumility || "",
            riskAllocation: parsed.riskAllocation || "",
            thresholdsIndicators: parsed.thresholdsIndicators || "",
            governanceControls: parsed.governanceControls || "",
            reformedPrompt: parsed.reformedPrompt || cleanPrompt
          }
        };
      }
      // If legacy array was stored
      if (Array.isArray(parsed) && parsed.length > 0) {
        const latest = parsed[parsed.length - 1];
        return {
          promptId: cleanPrompt,
          lastAutosavedAt: latest.timestamp || new Date().toISOString(),
          draft: {
            systemicHumility: latest.systemicHumility || "",
            riskAllocation: latest.riskAllocation || "",
            thresholdsIndicators: latest.thresholdsIndicators || "",
            governanceControls: latest.governanceControls || "",
            reformedPrompt: latest.reformedPrompt || cleanPrompt
          }
        };
      }
    }

    // 2. Fallback to legacy slug key if present
    const legacyKey = getLegacyCacheKey(cleanPrompt);
    const legacyRaw = localStorage.getItem(legacyKey);
    if (legacyRaw) {
      const parsed = JSON.parse(legacyRaw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const latest = parsed[parsed.length - 1];
        const migratedData: PromptCacheData = {
          promptId: cleanPrompt,
          lastAutosavedAt: latest.timestamp || new Date().toISOString(),
          draft: {
            systemicHumility: latest.systemicHumility || "",
            riskAllocation: latest.riskAllocation || "",
            thresholdsIndicators: latest.thresholdsIndicators || "",
            governanceControls: latest.governanceControls || "",
            reformedPrompt: latest.reformedPrompt || cleanPrompt
          }
        };
        localStorage.setItem(primaryKey, JSON.stringify(migratedData));
        return migratedData;
      }
    }
  } catch (err) {
    console.warn("[reflectionStorage] Error reading cache for prompt:", cleanPrompt, err);
  }

  return null;
}

/**
 * Saves reflection draft into cache using the prompt as the ID.
 */
export function savePromptCache(
  prompt: string,
  draft: ReflectionDraft
): PromptCacheData {
  const cleanPrompt = (prompt || "default").trim();
  const primaryKey = getPromptCacheKey(cleanPrompt);
  const now = new Date().toISOString();

  const cachePayload: PromptCacheData = {
    promptId: cleanPrompt,
    lastAutosavedAt: now,
    draft: {
      systemicHumility: draft.systemicHumility || "",
      riskAllocation: draft.riskAllocation || "",
      thresholdsIndicators: draft.thresholdsIndicators || "",
      governanceControls: draft.governanceControls || "",
      reformedPrompt: draft.reformedPrompt || cleanPrompt
    }
  };

  try {
    localStorage.setItem(primaryKey, JSON.stringify(cachePayload));
  } catch (err) {
    console.warn("[reflectionStorage] Error writing cache for prompt:", cleanPrompt, err);
  }

  return cachePayload;
}

/**
 * Clears cached reflection draft for a specific prompt ID.
 */
export function clearPromptCache(prompt: string): void {
  try {
    localStorage.removeItem(getPromptCacheKey(prompt));
    localStorage.removeItem(getLegacyCacheKey(prompt));
  } catch (e) {
    console.warn("[reflectionStorage] Failed to clear prompt cache", e);
  }
}
