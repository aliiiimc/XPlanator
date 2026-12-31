export type ExplanationMode = "quick" | "simple" | "detailed";

export type ModelProvider = "ollama" | "openai" | "gemini" | "anthropic" | "meta";

export type ResponseStyle = "simple" | "technical" | "beginner";
export type ResponseLength = "short" | "medium" | "long";

export type UiLanguage = "fr" | "en";

export type ExplanationSection = "summary" | "details" | "takeaway";

export interface ExtensionConfig {
  provider: ModelProvider;
  ollamaUrl: string;
  openAiBaseUrl: string;
  anthropicBaseUrl: string;
  model: string;
  maxSurroundingLines: number;
  responseStyle: ResponseStyle;
  responseLength: ResponseLength;
  language: UiLanguage;
  timeoutSeconds: number;
  includeRelatedContext: boolean;
  maxRelatedSnippets: number;
  maxRelatedLinesPerSnippet: number;
  maxContextCharacters: number;
  explanationSections: ExplanationSection[];
}

export interface ModelSettingsInput {
  provider: ModelProvider;
  model: string;
  ollamaUrl: string;
  openAiBaseUrl: string;
  anthropicBaseUrl: string;
  explanationSections?: ExplanationSection[];
  apiKey?: string;
  clearApiKey?: boolean;
  language?: UiLanguage;
  responseStyle?: ResponseStyle;
  responseLength?: ResponseLength;
  maxSurroundingLines?: number;
  includeRelatedContext?: boolean;
  maxRelatedSnippets?: number;
  maxRelatedLinesPerSnippet?: number;
  maxContextCharacters?: number;
  timeoutSeconds?: number;
}

export interface ProviderConnectionStatus {
  kind: "idle" | "success" | "error";
  message: string;
}

export interface RelatedSnippet {
  fileName: string;
  filePath: string;
  languageId: string;
  startLine: number;
  endLine: number;
  reason: string;
  code: string;
}

export interface CodeContext {
  fileName: string;
  filePath: string;
  languageId: string;
  selectedCode: string;
  surroundingCode: string;
  relatedSnippets: RelatedSnippet[];
  symbolUnderCursor?: string;
  lineNumber: number;
  startLine: number;
  endLine: number;
  hasSelection: boolean;
  startCharacter?: number;
  endCharacter?: number;
  sourceHash?: string;
}

export interface PromptInput {
  context: CodeContext;
  responseLanguage: string;
  responseStyle: ResponseStyle;
  responseLength?: ResponseLength;
  explanationSections: ExplanationSection[];
  structured?: boolean;
}

export interface ExplainRequest {
  model: string;
  prompt: string;
  stream: false;
  options: {
    temperature: number;
    num_predict: number;
  };
}

export interface OllamaGenerateResponse {
  response?: string;
  error?: string;
}

export interface OllamaTagsResponse {
  models?: Array<{
    name?: string;
    model?: string;
  }>;
}

export interface OllamaStatus {
  connected: boolean;
  models: string[];
}

export interface ExplanationResult {
  mode: ExplanationMode;
  explanation: string;
  codeContext: CodeContext;
}

export interface LastExplanationState {
  codeContext: CodeContext;
  explanation: string;
  mode: ExplanationMode;
  sourceStatus?: string;
  usageInfo?: string;
}

export function getProviderLabel(provider: ModelProvider): string {
  switch (provider) {
    case "meta":
      return "Meta Muse";
    case "openai":
      return "OpenAI/Codex";
    case "gemini":
      return "Gemini";
    case "anthropic":
      return "Claude";
    case "ollama":
    default:
      return "Ollama";
  }
}
