# Tuyo Plugins

Tuyo's plugins for AI assistants. Each plugin connects to Tuyo's hosted MCP
server at `https://mcp.tuyo.com/mcp`. Connecting requires a Tuyo account and an
OAuth sign-in. Assistants can read the account and create proposals for sends,
conversions and purchases. They never initiate or execute a transfer or trade:
nothing is sent, converted or charged until the user approves the proposal in
the Tuyo app.

## Plugins

| Plugin                   | Description                                                                          |
| ------------------------ | ------------------------------------------------------------------------------------ |
| [`tuyo`](./plugins/tuyo) | Check your cash, spending and investments, and prepare payments you approve in Tuyo. |

## Usage

```sh
# Claude Code
claude plugin marketplace add tuyoinc/plugins
claude plugin install tuyo@tuyo

# Codex
codex plugin marketplace add tuyoinc/plugins
codex plugin add tuyo@tuyo
```

Cursor can import the repository directly. Tuyo is also available in the
ChatGPT and Claude directories.

## Directory listings

Public listing copy for every directory lives here. The OpenAI listing and its
review test cases are generated from [`manifest.config.ts`](./manifest.config.ts);
the Claude directory listing is maintained in
[`listings/claude.md`](./listings/claude.md) and applied through its portal.
Release steps and reviewer access instructions stay private.

## Development

```sh
pnpm install
pnpm build            # Regenerate every manifest from manifest.config.ts
pnpm check            # Types, formatting, manifest drift and repository tests
pnpm package:openai   # Validate and build the OpenAI directory ZIP
pnpm test:mcp         # Smoke-test the production MCP endpoint's sign-in discovery
```

Edit [`manifest.config.ts`](./manifest.config.ts), not the generated JSON
manifests. The OpenAI directory package (`build/openai/tuyo-<version>.zip`)
contains only `plugin.json`, `mcp.json` and the icon; the other hosts' manifests
are left out.

## Security

Report vulnerabilities privately to support@tuyo.com rather than opening a
public issue.
Never commit credentials, OAuth client secrets, reviewer account details or
linking codes to this repository.

## License

[MIT](./LICENSE)
