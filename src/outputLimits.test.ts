import { strict as assert } from "node:assert";
import { test } from "node:test";
import { streamGeneration } from "./aiStream";
import { buildFollowUpPrompt } from "./conversation";
import { explanationTokenLimit, reasoningReserve, testTokenLimit } from "./outputLimits";
import { buildPrompt } from "./promptBuilder";
import { CodeContext, ExtensionConfig, ModelProvider } from "./types";

const base = { language: "fr", timeoutSeconds: 5, model: "example", responseLength: "short", openAiBaseUrl: "https://api.openai.com/v1",
  anthropicBaseUrl: "https://api.anthropic.com/v1", ollamaUrl: "http://localhost:11434" } as ExtensionConfig;
const context = { fileName: "demo.ts", languageId: "typescript", selectedCode: "return x", surroundingCode: "return x", relatedSnippets: [] } as unknown as CodeContext;

test("every official provider and Ollama get room for reasoning on top of the answer", () => {
  for (const provider of ["openai", "anthropic", "gemini", "meta", "ollama"] as ModelProvider[]) {
    const config = { ...base, provider };
    assert.ok(reasoningReserve(config) >= 4096, provider);
    assert.equal(explanationTokenLimit(config, "quick"), 1024 + reasoningReserve(config));
    assert.ok(testTokenLimit(config) > 4096, provider);
  }
});

test("compatible endpoints keep the plain answer limit", () => {
  assert.equal(explanationTokenLimit({ ...base, provider: "openai", openAiBaseUrl: "https://example.com/v1" }, "quick"), 1024);
  assert.equal(explanationTokenLimit({ ...base, provider: "anthropic", anthropicBaseUrl: "https://example.com/v1" }, "quick"), 1024);
  assert.equal(explanationTokenLimit({ ...base, provider: "openai", openAiBaseUrl: "https://api.openai.com.example.com/v1" }, "quick"), 1024);
});

test("limits grow with the chosen length and with detailed mode", () => {
  const config = { ...base, provider: "gemini" } as ExtensionConfig;
  const limit = (responseLength: ExtensionConfig["responseLength"]) => explanationTokenLimit({ ...config, responseLength }, "quick");
  assert.ok(limit("short") < limit("medium") && limit("medium") < limit("long"));
  assert.equal(explanationTokenLimit({ ...config, responseLength: "long" }, "detailed"), 16384);
});

test("the chosen length is sent to the model", () => {
  const input = { context, responseLanguage: "en", responseStyle: "beginner", explanationSections: ["details"] } as const;
  const prompt = (length: "short" | "long", mode: "quick" | "simple" | "detailed") =>
    buildPrompt({ ...input, explanationSections: ["details"], responseLength: length }, mode);
  assert.match(prompt("short", "quick"), /under about 120 words/);
  assert.match(prompt("long", "detailed"), /under about 1400 words/);
  assert.doesNotMatch(prompt("long", "simple"), /under about/);
  assert.match(buildFollowUpPrompt(context, "", [], "why?", "fr", "beginner", "short"), /environ 120 mots/);
});

test("a reasoning model that spends 3000 tokens thinking can still answer", async () => {
  const original = globalThis.fetch;
  // Simulated provider: reasoning is counted against max_tokens before any text.
  globalThis.fetch = (async (_url: string | URL | Request, init?: RequestInit) => {
    const limit = JSON.parse(String(init?.body)).max_tokens as number;
    const events = limit > 3000
      ? [{ type: "content_block_delta", delta: { type: "text_delta", text: "OK" } }, { type: "message_delta", delta: { stop_reason: "end_turn" } }]
      : [{ type: "message_delta", delta: { stop_reason: "max_tokens" } }];
    return new Response([...events, { type: "message_stop" }].map(event => `data: ${JSON.stringify(event)}\n\n`).join(""));
  }) as typeof fetch;
  const config = { ...base, provider: "anthropic" } as ExtensionConfig;
  const run = (maxTokens: number, language: "fr" | "en" = "fr") => streamGeneration({ ...config, language }, "key",
    { prompt: "x", maxTokens, signal: new AbortController().signal, onText: () => {} });
  try {
    assert.equal(await run(explanationTokenLimit(config, "quick")), "OK");
    assert.equal(await run(testTokenLimit(config)), "OK");
    await assert.rejects(run(128), /limite de sortie/);
    await assert.rejects(run(1024, "en"), /output limit/);
  } finally { globalThis.fetch = original; }
});
