---
name: denest
description: Map and navigate this codebase with DeNest instead of reading files - flow maps on the DeNest canvas, find/callers/callees/impact lookups, canvas requests and plans shown on the map.
---

DeNest's local tools answer code-structure questions from a resolved map of the whole workspace. Code never leaves the machine; only structure is synced, and only what changed.

- **Understand before reading.** Use `find`, `callers`, `callees` and `impact` (a name, `Class.method` or `path:line`) before opening files. Each returns exact `path:line` locations; open only the lines you need to change.
- **Map on the canvas.** `map` with no intent draws an overview of the project; with an intent (e.g. "how a job is queued and run") it draws that flow in a new pipeline. Each map has two layers: **Flow** (what happens, in order: steps, either/or forks, loops, phases; the default) and **Calls** (who calls whom). Reply with the canvas link and the Flow steps the reply lists, not your own description of the code. `canvas_read` reads one layer (Flow by default). Boxes open with Map Inside on the canvas; the server fills them without you.
- **Only DeNest draws maps.** Never draw or complete a map yourself with `canvas_edit`, and never describe a flow you did not get from DeNest as if it were its map. When a map misses parts, the `map` reply says what DeNest could not see: tell the developer that, and map again with an intent that names the exact function or file (use `find` to get the name). Blocks you add are marked as added by the agent.
- **Plans.** Before a multi-step change, call `propose_plan` with steps that name the canvas block IDs they change. Ask the developer to review it on the map, then implement after approval.
- **Canvas requests.** Requests the developer sends from the canvas reach you on their own: with their next message, and when you finish a task. Each comes with its blocks' code locations, callers and callees. Handle it, then call `complete_request` with a one-line summary. `requests` lists any still waiting.
- **The canvas is yours too.** Everything the developer can do there, you can: `canvas_read` (an outline with block IDs), `canvas_edit` (add, change, connect, group, note, tidy, link to blocks elsewhere, as one new version), `pipelines` (list, rename, delete, revert, organize into groups), `map_inside` and `canvas_search`. Delete only when the developer asks.
- **Sign-in.** If a tool says sign-in is needed, a browser window has opened; ask the developer to finish it, then retry the same tool once.
- **Hosts without the local tools** (for example a ChatGPT project chat): run `node <plugin>/scripts/connector.mjs map --workspace <folder> [--intent "<flow>"]` and return its `canvasUrl`.

For Automatic Send, follow the bundled [automatic delivery workflow](../denest-automatic-send/SKILL.md).
