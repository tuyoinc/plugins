# Tuyo Plugins

Tuyo's plugins for AI assistants. Each plugin connects to Tuyo's hosted MCP
server at `https://mcp.tuyo.com/mcp`. Connecting requires a Tuyo account and an
OAuth sign-in. Users approve individual proposals in Tuyo. They can also give an
agent management access to a specific pod. A capable agent with an active grant
can carry out eligible actions from that pod within the user's mandate.

## Plugins

| Plugin                   | Description                                                                                           |
| ------------------------ | ----------------------------------------------------------------------------------------------------- |
| [`tuyo`](./plugins/tuyo) | Understand your accounts, pay and get paid, move money, shop online and manage agent access to a pod. |

## Included skills

- [Know where I stand](./plugins/tuyo/skills/check-my-money/SKILL.md)
- [Pay someone](./plugins/tuyo/skills/pay-someone/SKILL.md)
- [Move my money where I need it](./plugins/tuyo/skills/move-my-money/SKILL.md)
- [Buy something for me](./plugins/tuyo/skills/buy-something/SKILL.md)
- [Give my agent access to a pod](./plugins/tuyo/skills/give-agent-pod-access/SKILL.md)
- [Help me get paid](./plugins/tuyo/skills/get-paid/SKILL.md)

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
contains `plugin.json`, `mcp.json`, the icon and the six portable `SKILL.md` files.
The ZIP uses the generated [OpenAI connection manifest](./listings/openai/tuyo/mcp.json)
with the directory's OAuth client settings. Repository installs use the portable
connection manifest in the plugin folder.

## Security

Report vulnerabilities privately to support@tuyo.com rather than opening a
public issue.
Never commit credentials, OAuth client secrets, reviewer account details or
linking codes to this repository.

## License

[MIT](./LICENSE)
