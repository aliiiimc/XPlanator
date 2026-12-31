import { ExplanationMode, ExtensionConfig, ResponseLength } from "./types";

const answerTokens: Record<ResponseLength, number> = { short: 1024, medium: 2048, long: 4096 };
const answerWords: Record<ResponseLength, number> = { short: 120, medium: 300, long: 700 };
const testAnswerTokens = 1024;
const cloudReasoningReserve = 8192;
const localReasoningReserve = 4096;

/**
 * Providers count reasoning and answer tokens against the same limit, so a
 * reasoning model needs extra room before it starts to answer. Compatible
 * servers may reject limits above their model's maximum: they get no reserve.
 */
export function reasoningReserve(config: ExtensionConfig): number {
  switch (config.provider) {
    case "ollama": return localReasoningReserve;
    case "openai": return isHost(config.openAiBaseUrl, "api.openai.com") ? cloudReasoningReserve : 0;
    case "anthropic": return isHost(config.anthropicBaseUrl, "api.anthropic.com") ? cloudReasoningReserve : 0;
    default: return cloudReasoningReserve;
  }
}

export function explanationTokenLimit(config: ExtensionConfig, mode: ExplanationMode): number {
  const answer = answerTokens[config.responseLength] * (mode === "detailed" ? 2 : 1);
  return answer + reasoningReserve(config);
}

export function testTokenLimit(config: ExtensionConfig): number {
  return testAnswerTokens + reasoningReserve(config);
}

/** The token limit only prevents overruns; the prompt is what sets the length. */
export function lengthInstruction(length: ResponseLength, mode: ExplanationMode, isEnglish: boolean): string {
  const words = answerWords[length] * (mode === "detailed" ? 2 : 1);
  return isEnglish
    ? `Keep the whole reply under about ${words} words.`
    : `Limite toute la reponse a environ ${words} mots maximum.`;
}

function isHost(value: string, host: string): boolean {
  try { return new URL(value).hostname.toLowerCase() === host; } catch { return false; }
}
