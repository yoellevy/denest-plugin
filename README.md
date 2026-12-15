# DeNest

DeNest maps your codebase on a visual canvas and gives your coding agent short, exact answers about code structure (where things are, who calls what, what a change affects) instead of reading files. Code stays on your machine: a small local reader sends only structural facts, and the DeNest server builds the maps.

**New here? Start with [Getting started](docs/getting-started.md)**: install, your first change, and what leaves your computer.

Reads Python (needs Python 3) and plain JavaScript, and partly Godot GDScript. TypeScript and React are not supported yet.

## Install

Requires Node.js 20 or later for the local helper. It includes its dependencies.

In Claude Code, run `/plugin marketplace add yoellevy/denest-plugin`, then `/plugin install denest@denest`. Ask your agent to "map this project with DeNest". The first time, a browser window opens for a one-time sign-in.

In **Antigravity**, clone or place this repo at `~/.gemini/config/plugins/denest` (or `.agents/plugins/denest` in your project, or point `plugins.json` at its parent folder). Antigravity loads `plugin.json`, `mcp_config.json`, `hooks.json`, and `skills/` natively—ask your agent to "map this project with DeNest" and finish the one-time browser sign-in.

**Do not add `https://denest.ai/api/mcp` by hand** in Claude Code, Cursor or VS Code. That address alone cannot read your code, so it cannot map your project, and Cursor and VS Code cannot sign in through it. If you already added it, see [Connection problems](docs/getting-started.md#connection-problems).

In **Cursor** (experimental, not fully tested), clone this repo and add the local reader to `.cursor/mcp.json` in your project:

```json
{
  "mcpServers": {
    "denest": {
      "command": "node",
      "args": ["<plugin folder>/scripts/connector.mjs", "serve", "--workspace", "<your project folder>"]
    }
  }
}
```

For **any other coding agent**, follow [AGENTS.md](AGENTS.md): connect MCP to the local reader, `node <plugin>/scripts/connector.mjs serve --workspace <your project folder>`, and load `skills/denest/SKILL.md`.

For Codex on a new PC:

1. Install Codex desktop and Node.js 20 or later.
2. Run `codex plugin marketplace add yoellevy/denest-plugin` once in a terminal.
3. Open Plugins in Codex, choose DeNest and install it. Alternatively, run `codex plugin add denest@denest`.
4. Run DeNest's setup action, or ask “Connect DeNest and open this project.” Setup checks access and opens Connect / Sign in only if needed.
5. Finish Google sign-in and the DeNest approval. Setup must successfully call `list_projects` before saying **Ready**, then continue your original request. An empty project list is valid. A new chat is needed only if your host cannot refresh the current chat's tools.

Once the marketplace is added, [open the install screen](codex://plugins/install/denest?marketplace=denest). The plugin supplies `https://denest.ai/api/mcp`; no manual MCP server entry, local DeNest server or project-specific connection is needed. Local desktop sign-in may briefly return to a `127.0.0.1` callback so Codex can receive the result. The service itself runs on denest.ai.

### Existing installations

Update the marketplace with `codex plugin marketplace upgrade denest`, then install the current package with `codex plugin add denest@denest`. If tools are missing, check the connection's actual startup status before repeating sign-in. Installed does not necessarily mean loaded into the current chat.

Older manual setups may have a global `[mcp_servers.denest]` entry in the Codex configuration. This can override the plugin's connection. If it still points to a `run.app` address, back up the configuration and correct that entry to `https://denest.ai/api/mcp`, then complete native sign-in for that endpoint. Do not copy tokens or account files from another PC. Do not add a second manual server to fix a bundled connection.

Ask your coding agent to use DeNest to map your current project. The setup skill guides workspace creation. Each user signs in with their own verified Google account. Model generation requires that user's OpenRouter key in the hosted app settings.

Version 0.3.2 fixes compatibility with Codex desktop's portable MCP parser: OAuth is discovered from the server because some desktop versions reject server-level `extensions` in `mcp.json`. If a diagnostic reports `unknown field extensions`, update the plugin. Run `node scripts/check-package.mjs` before publishing to check entry points, versions and connection settings.

### ChatGPT and project chats

The Git marketplace package supplies local coding-client skills and the bundled MCP connection. It is not a public ChatGPT directory listing, and a local Codex sign-in does not connect ChatGPT automatically.

In ChatGPT, use the existing personal DeNest plugin and choose **Connect** if no account is connected. If no hosted connection exists, use **Plugins → Add → Add custom MCP server**, enter `https://denest.ai/api/mcp`, choose OAuth with discovered Dynamic Client Registration, create the personal plugin and complete Connect. Each user connects their own account; do not copy someone else's technical app ID or credentials. Setup should guide these steps using the host's controls and verify a real tool call afterward. Once connected, select DeNest in a chat when needed.

### What setup verifies

Version 0.3.4's onboarding skill distinguishes **Ready**, **Finish connecting**, **Connected; tools unavailable in this chat**, **Connection setup needed**, and **Connection check failed**. Only a successful authenticated `list_projects` call in the current chat establishes Ready. Missing tools alone do not justify another login. Setup retains your original request, checks again after sign-in and continues it when access works.

These are setup-skill statuses, not new controls in ChatGPT/Codex's settings UI. The client still owns authentication, required approval prompts and tool loading. Model generation may separately require an OpenRouter key in DeNest settings; the readiness check does not invoke a model or upload project data.

## What runs locally

The plugin's local reader (`scripts/connector.mjs serve`) is the agent's DeNest MCP server. It:

- reads files in the workspace (skipping secrets, `.env` files, `node_modules` and build output) and lists structural facts: functions, classes, call sites as written, imports, routes, local web paths, simple lowercase dictionary keys and line numbers. Code bodies, comments, other text values, documents and full web addresses are never included;
- keeps a hash cache, so later syncs read and send only changed files, and re-syncs a few seconds after files change;
- answers `find`, `callers`, `callees` and `impact` from a local cache of the resolved results the server returns.

Graph building (resolving calls, framework hand-offs, choosing and folding flows, naming boxes) runs on the DeNest server. Sign-in state is encrypted under `~/.denest/reader`.

## Agent tools

| Tool | Use |
| --- | --- |
| `status` | Connect and sync this workspace; returns the project canvas link |
| `map` | Overview of the project, or the flow an intent names, in a new canvas pipeline |
| `find`, `callers`, `callees`, `impact` | Structure lookups with exact `path:line` answers |
| `requests` | Pending canvas requests with each block's code location, callers and callees |
| `propose_plan` | Show a plan on the map, step by step against canvas blocks |
| `review` | Read and answer the review threads of the changes the developer asked for |
| `complete_request` | Mark a canvas request done; DeNest then redraws the map from the new code and checks each change |

See what DeNest can read in a project, without signing in: `node scripts/connector.mjs check --workspace <folder>`. The same reader works from a terminal: `node scripts/connector.mjs map --workspace <folder> [--intent "<flow>"]`.

## Automatic Send

Version 0.3.5 adds a host-aware Automatic Send workflow and an optional local CLI bridge. Native MCP Events delivery has been verified end to end in ChatGPT Work. The Codex, Claude Code, Cursor and Antigravity CLI adapters are experimental and need a live test on the target computer; a CLI adapter does not imply support for waking an IDE chat.

Use the [another-computer checklist](docs/another-computer.md) and [bridge setup](bridge/README.md). Ordinary MCP connection and manual sync remain available independently.

This repository contains the public client package. Dependency licenses are included in `THIRD_PARTY_NOTICES.txt` and the installed dependencies.
