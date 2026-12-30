# Draft for maintainers · Quickstart, using an existing local model

Status is a proposed documentation edit. This has not been submitted or endorsed. The goal is to help readers who already have a local model avoid an unnecessary download when adapting the sample.

### Suggested copy

Already have a local model on this server? Run `ollama ls` and use its full name, including the tag, in the request below. If the server returns `model not found`, check that the name matches the model on the server you are calling.

### Evidence and scope

On one Apple silicon Mac running Ollama 0.40.26, a deliberately absent model tag returned HTTP 404 from the loopback chat endpoint. Replacing it with the exact installed name returned HTTP 200. This is the expected response to the negative control. A successful response can still miss the requested language.

Two community examples illustrate why the server and workflow matter. [#4449](https://github.com/ollama/ollama/issues/4449) involves a different device and a container, and [#14593](https://github.com/ollama/ollama/issues/14593) describes a separate launch integration. The local check does not reproduce or fix either report. No evidence of frequency or completion improvement is available.

### Change and acceptance test

Place the note within the local-server tab, just before sending a request. Source reviewed on 2026-12-31 at [docs/quickstart.mdx](https://github.com/ollama/ollama/blob/main/docs/quickstart.mdx) (file blob `4f1688866411c2b1cf761d25981887f829985c8d`). See [the CLI list command](https://docs.ollama.com/cli) and the [status descriptions](https://docs.ollama.com/api/errors). Review the compact [proposed edit](quickstart-note.patch) against the current branch before submitting.

With the app running and a compatible local model installed, ask a new user to send a local message without downloading a second model. Record the first blocker separately from answer quality. Keep a visible alternative for readers whose model list is empty. A small documentation change fits the scope described in [the contribution guide](https://github.com/ollama/ollama/blob/main/CONTRIBUTING.md).
