# XPlanator

**Select code in VS Code and get a clear explanation right beside it.**

XPlanator tells you what a piece of code does, how it works and what to remember about it. It is made for reading: learning a language, joining a project, or reviewing code that someone (or an AI) wrote. It never edits your files.

You bring your own AI: a cloud provider with your API key, or a model running on your machine with Ollama.

[**Install from the VS Code Marketplace**](https://marketplace.visualstudio.com/items?itemName=aliiiimc.xplanator)

![XPlanator panel explaining a small function in three sections, with buttons and a question box](docs/images/panel-preview.png)

*Preview with sample content. The interface is available in French (default) and English.*

## Quick start

1. **Install** XPlanator from the Marketplace.
2. **Open the panel** with the XPlanator icon at the top right of the editor, then open **Settings**.
3. **Choose a provider** with the profile manager, and paste your API key. Ollama does not need one.
4. **Load the available models**, pick one and save.
5. **Select some code** and press `Ctrl+Alt+E` (`Cmd+Alt+E` on macOS).

To switch the interface and the answers to English, choose **English** in the settings or set `explainCode.language` to `en`.

## What you get

Each explanation has up to three sections. Untick the ones you do not need to get a shorter answer.

| Section | What it answers |
| --- | --- |
| **Summary** | What is this code for? |
| **Details** | How does it work, step by step? |
| **Takeaway** | What should I remember before changing it? |

From there you can:

- ask for a simpler or a deeper explanation, or for an example;
- ask your own question about the code;
- copy a section, or stop an answer while it is being written;
- keep a local history and export it to Markdown (off by default).

## Ways to explain code

| You want to explain | Do this |
| --- | --- |
| A selection | Select it, then press `Ctrl+Alt+E` / `Cmd+Alt+E` |
| The function, class or line under the cursor | Right-click, then **Explain At Cursor** |
| A precise scope: selection, line, function, class or file | Right-click, then **Explain with Context Mode** |

Every command is also in the Command Palette, under **XPlanator** and **Explain Code**.

## Choose a provider and a model

XPlanator does not pick a model for you. It loads the list from your provider, so new models appear without an update of the extension. These are good starting points:

| Provider | Fast and affordable | More capable | API key |
| --- | --- | --- | --- |
| [OpenAI](https://developers.openai.com/api/docs/models) | `gpt-6-luna` | `gpt-6.2-sol` | Required |
| [Anthropic Claude](https://platform.claude.com/docs/en/models/overview) | `claude-haiku-5-5` | `claude-sonnet-5-6` | Required |
| [Google Gemini](https://ai.google.dev/gemini-api/docs/models) | `gemini-helium` | `gemini-4-neon` | Required |
| [Meta](https://dev.meta.ai/docs/models) | `muse-ember-1.1` | `muse-spark-1.3` | Required |
| [Ollama](https://ollama.com/library) (on your machine) | `gemma4` (about 7 GB) | `qwen3-coder` (about 19 GB) | Not needed |

*Names checked in the providers' documentation on December 31, 2026. They change often: the list loaded in the settings is the reference for your account.*

Any OpenAI-compatible or Anthropic-compatible service also works if you enter its base URL. You can keep several profiles and switch between them.

**Using Ollama:** install it, download a model, then select it in the settings.

```sh
ollama pull gemma4
```

**About cost:** a ChatGPT, Claude or Gemini subscription does not necessarily include API access. Cloud requests are billed by your provider. XPlanator shows the token counts the provider reports, but does not calculate prices.

## Privacy

- **No XPlanator server.** Requests go straight from VS Code to the provider you chose.
- **You see what is sent.** Before a new cloud request, XPlanator shows its destination and lets you preview the exact text.
- **Local stays local.** With Ollama on your own machine, your code does not leave it.
- **Keys are protected.** API keys are kept in VS Code SecretStorage, never in your settings file.
- **History is optional.** When enabled, it is stored on your device only. Turning it off does not delete past entries; use the History menu for that.

If you include related snippets from your project, XPlanator skips common sensitive files, but no filter catches everything. Check the preview before sending private code. Your provider applies its own data policy. More details in [SECURITY_MODEL.md](./SECURITY_MODEL.md).

## Settings

Most options are in the XPlanator panel. The main ones are also in the VS Code settings:

| Setting | What it changes | Default |
| --- | --- | --- |
| `explainCode.language` | Interface and answers: `fr` or `en` | `fr` |
| `explainCode.responseStyle` | Level: `beginner`, `simple` or `technical` | `beginner` |
| `explainCode.responseLength` | `short`, `medium` or `long` | `medium` |
| `explainCode.explanationSections` | Sections to generate | all three |
| `explainCode.maxSurroundingLines` | Lines sent around your code | `20` |
| `explainCode.includeRelatedContext` | Add related snippets from the project | off |
| `explainCode.historyEnabled` | Keep a local history | off |

Provider, model, key and timeout belong to each profile and are changed in the panel.

## Something not working?

| Problem | Try this |
| --- | --- |
| The connection check passes, but explanations fail | The check only reads the model list. Use **Test generation**, which sends a short prompt and may be billed. |
| The answer stops at the output limit | Choose a longer response length, fewer sections or another model. Room for reasoning is added for official APIs and Ollama, but not for other compatible services. |
| A listed model is refused | Your account may not have access to it. Pick another one. |
| Ollama does not respond | Check that Ollama is running and that the model is downloaded with `ollama list`. |
| Structured output is rejected | Turn it off in the profile. Some compatible services do not support it. |

## Development

```sh
npm ci
npm test
```

Open the folder in VS Code and press **F5** to try the extension in a separate window. To build the package, run `npx @vscode/vsce package`.

The automated tests use simulated providers, so they need no API key. Real generation has been tested with a local Ollama model; cloud providers have not yet been tested with live accounts. See [MANUAL_TESTS.md](./MANUAL_TESTS.md) and [ROADMAP.md](./ROADMAP.md).

## Contributing

Bug reports and pull requests are welcome: start with [CONTRIBUTING.md](./CONTRIBUTING.md). For a security issue, follow [SECURITY.md](./SECURITY.md) instead of opening a public issue.

[MIT license](./LICENSE)
