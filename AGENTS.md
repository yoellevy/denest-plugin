# DeNest plugin — universal agent instructions

This repository bundles one shared set of DeNest skills and the local reader ([scripts/connector.mjs](scripts/connector.mjs)) with thin adapter manifests for Claude Code, Antigravity, Codex, and Cursor.

- **Workflow & canvas rules:** follow [skills/denest/SKILL.md](skills/denest/SKILL.md).
- **Connection & onboarding checks:** follow [skills/denest-setup/SKILL.md](skills/denest-setup/SKILL.md).
- **Automatic delivery:** follow [skills/denest-automatic-send/SKILL.md](skills/denest-automatic-send/SKILL.md).

## Connecting any coding agent (without a dedicated plugin loader)

In Claude Code, install the plugin (`claude plugin marketplace add yoellevy/denest-plugin`, then `claude plugin install denest@denest`). Do not add an MCP server by hand.

1. **MCP server:** the local reader, over stdio: `node <plugin-dir>/scripts/connector.mjs serve --workspace <project-folder>`. It reads the code on this computer and sends only structure.
   Do not add `https://denest.ai/api/mcp` directly. It cannot read code, so it cannot map a project. Only Codex (through this plugin) and ChatGPT connect to it.
2. **Skills / instructions:** load [skills/](skills/) (or point your agent at [skills/denest/SKILL.md](skills/denest/SKILL.md)).
3. **CLI fallback (no MCP tools):** run `node <plugin-dir>/scripts/connector.mjs check --workspace <folder>` to verify readability, or `node <plugin-dir>/scripts/connector.mjs map --workspace <folder> [--intent "<flow>"]` to sync and return the `canvasUrl`.
