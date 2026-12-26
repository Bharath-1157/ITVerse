# Optional ITVerse Mentor

ITVerse can use a private Ollama instance running a locally hosted open-weight model. The Mentor is disabled when neither setting is present. To enable it, configure both of these environment variables for the application process.

| Variable | Example or format |
| --- | --- |
| `ITVERSE_MENTOR_ORIGIN` | `http://127.0.0.1:11434` when ITVerse and Ollama run on the same machine. Use a bare HTTP(S) origin with no path, query, fragment, or credentials. |
| `ITVERSE_MENTOR_MODEL` | A model name and optional tag already installed on that Ollama instance. Check `ollama list` on the inference host. |

Install and start Ollama, fetch your chosen model using `ollama pull <model-tag>`, then start ITVerse with the two settings above. If ITVerse runs in a container, its loopback is that container. Configure a private service address reachable from the ITVerse server instead. Keep Ollama off the public internet, restrict which services can reach it, and use a model that supports local JSON schema output. Ollama’s cloud API currently does not support this structured-output mode. [Ollama configuration](https://docs.ollama.com/faq) · [Structured outputs](https://docs.ollama.com/capabilities/structured-outputs)

## How answers are grounded

The application searches published lesson sections and code, assessment explanations, protocol guides and their lab notes, project instructions, and RFC index metadata. It ranks short matching passages and sends at most six to the configured model with the learner’s question. It does not upload files, decode submitted captures, load external URLs, ingest learner notes, or send assessment option lists or answer keys. The RFC material is the ITVerse reading index rather than the full documents. [Ollama chat API](https://docs.ollama.com/api/chat)

The server calls the fixed `/api/chat` path without redirects or tool calls. It bounds question length, reference material, generation time, and response size. It requests structured JSON and maps cited evidence IDs to known ITVerse pages. Missing evidence, invented citations, and unsupported output yield a no-knowledge response. These controls do not verify every generated claim. Check numerical values, CLI syntax, and standard-specific claims against the cited source.

Treat prompts as data that leaves the ITVerse web process and reaches the configured inference host. Do not enter credentials or personal information. Even though this Mentor module does not save prompts or replies, the inference operator should review their provider’s logging and retention settings. Public deployment remains unconfigured until a reachable private inference service and suitable model are available.

## Verification

Run `node --test tests/mentor.test.mjs` from the repository root. The tests use an injected transport to verify retrieval and citation mapping, the no-evidence path, bounds, and error handling. They do not require or exercise a real model. Before enabling a production provider, check real responses for a known lesson question, an uncovered topic, and a question requiring an exact packet field or command. Confirm that a cited page actually supports each tested technical claim.
