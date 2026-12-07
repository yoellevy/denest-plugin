---
name: denest
description: Map and navigate this codebase with DeNest instead of reading files - flow maps on the DeNest canvas, find/callers/callees/impact lookups, canvas requests and plans shown on the map.
---

DeNest's local tools answer code-structure questions from a resolved map of the whole workspace. Code never leaves the machine; only structure is synced, and only what changed.

- **Understand before reading.** Use `find`, `callers`, `callees` and `impact` (a name, `Class.method` or `path:line`) before opening files. Each returns exact `path:line` locations; open only the lines you need to change.
- **Map on the canvas.** `map` with no intent draws an overview of the project; with an intent (e.g. "how a job is queued and run") it draws that flow in a new pipeline. Reply with the canvas link and the top-level boxes it returns, not a description of the code. Boxes open with Map Inside on the canvas; the server fills them without you.
- **Plans.** Before a multi-step change, call `propose_plan` with steps that name the canvas block IDs they change. Ask the developer to review it on the map, then implement after approval.
- **Canvas requests.** When the developer says "sync" or asks about canvas requests, call `requests`. It gives each request's blocks with code locations, callers and callees. Handle the request, then call `complete_request` with a one-line summary.
- **Sign-in.** If a tool says sign-in is needed, a browser window has opened; ask the developer to finish it, then retry the same tool once.
- **Hosts without the local tools** (for example a ChatGPT project chat): run `node <plugin>/scripts/connector.mjs map --workspace <folder> [--intent "<flow>"]` and return its `canvasUrl`.

For Automatic Send, follow the bundled [automatic delivery workflow](../denest-automatic-send/SKILL.md).
