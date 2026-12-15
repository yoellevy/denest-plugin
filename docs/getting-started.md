# Getting started with DeNest

DeNest draws your code as a map: the steps, and the data that moves between them. You change the map, your coding agent plans and makes the change, and DeNest shows you what was really done.

This is an early preview. Things will be rough; that is why we want your feedback.

## Before you start

- **Claude Code**, **Antigravity**, **Codex**, **Cursor**, or any MCP-capable coding agent, plus **Node.js 20** or later
- **Python 3**, if your project has Python files
- A **Google account** (any email works, [it does not have to be Gmail](https://accounts.google.com/signup))

| Your project | Works today? |
| --- | --- |
| Python | Yes |
| JavaScript (`.js`, `.mjs`, `.cjs`) | Yes |
| Godot (GDScript) | Partly: who calls whom, without the data |
| TypeScript, React (JSX), notebooks, other languages | Not yet |

## Install (2 minutes)

In Claude Code, inside your project:

```
/plugin marketplace add yoellevy/denest-plugin
/plugin install denest@denest
```

Or in **Antigravity**, place this repo at `~/.gemini/config/plugins/denest` (or `.agents/plugins/denest` in your project). For **Codex**, **Cursor**, or any other coding agent, see the install options in [README.md](../README.md) and [AGENTS.md](../AGENTS.md).

Restart or refresh your coding agent, then ask:

> Map how `<something your project does>` works with DeNest

The first time, a browser window opens for a one-time sign-in. Then you get a link to your map.

**Working over SSH or in a container?** Your agent shows a link and a short code instead. Open the link in the browser on your own computer, sign in, type the code, and tell the agent you are done. If it opened a browser page that could not load, tell the agent: "my browser is on another computer".

### Connection problems

In a terminal, on the computer where your code is, run:

```
claude plugin list
claude mcp list
```

- **"Needs authentication" next to `https://denest.ai/api/mcp`:** the web address was added by hand. It cannot read your code. Remove it with `claude mcp remove <its name>`, install the plugin as above, and restart Claude Code.
- **No `denest@denest` in the plugin list:** install the plugin as above. If it is there but old, run `claude plugin marketplace update denest`, then `claude plugin update denest@denest`, and restart.
- **Sign-in asks for an OpenRouter key:** your email is not on the preview list, or you signed in with another one. Tell the person who invited you which Google email you use.
- **Anything else:** send the exact text of the error to the person who invited you.

## Your first change

1. **Look.** Double-click a block marked "inside" to open it. Arrows carry the names of the data.
2. **Sketch.** Press **Block**, name the step, and drag from a block's dot to another block to connect them. Say in the panel what it should do.
3. **Tell your agent**, in Claude Code: "I sketched a change, take a look". Anything you drew goes along with your message.
4. **Review.** The canvas says when the agent has a plan. Press **Review plan**, then **Approve plan**. The agent should not touch your code before that.
5. **Say "go ahead"** in Claude Code. When the agent is done, DeNest reads your code again, draws the new map and marks your request *done* or *not done*.
6. **Apply** the new map: **Preview proposed graph**, then **Apply proposal**.

Moving blocks, colors, names, notes and folding groups only change the map, never your code.

## When the map is wrong or incomplete

DeNest reads code without running it, so it cannot always tell what a call runs, for example when a config file picks the class. Such a block says **not known**.

- **Ask your agent what runs here:** select the block and press the button. Your agent finds it in the code and tells DeNest. DeNest checks that the names are really there, draws the map again, and remembers it for later maps.
- **Map is wrong here:** say what is wrong in your own words ("there are 4 heads, not 2"). Your agent looks at the code and DeNest repeats what it understood.
- **Forget this** takes such a fact away again.

This never changes your code.

## What leaves your computer

| | |
| --- | --- |
| **Sent to DeNest** | Names of functions, classes, variables and files, which function calls which, local web paths in the code (like `/api/orders`, without anything after `?`), simple lowercase dictionary keys (like `psd` in `heads["psd"]`), and line numbers. Also what you write on the canvas, and the plans and messages your agent puts there |
| **Sent to an AI model (OpenAI)** to give blocks plain names | Names of functions, routes and tools, file paths, the names of the data between steps, and the names used in conditions |
| **Never sent** | The code itself, comments, other texts and values inside the code, and full web addresses. Documents (`.md`) and secret files such as `.env` are not read at all |

Names can still say a lot about a project. If even function names are confidential, please do not use DeNest on it yet.

To have your project deleted from the server, ask the person who invited you.

## If something is wrong

See what DeNest can read here. It needs no sign-in and sends nothing. Ask your agent: "run the DeNest connector's `check` command on this project", or run `node <plugin folder>/scripts/connector.mjs check`.

- **"Python 3 was not found"**: install it from [python.org](https://www.python.org/downloads/), restart Claude Code and ask again.
- **"Not supported yet"**: your project is mostly in a language from the "not yet" list.
- **A step is missing on the map**: the map reply lists what DeNest could not follow. Ask again and name the function to start from.

## Tell us

Send whatever you notice to the person who invited you, or [open an issue](https://github.com/yoellevy/denest-plugin/issues) (issues are public: no private code or names there). Most useful:

1. Where did you get stuck, or not know what to do next?
2. Was the map right? What was missing or wrong?
3. Did it help you understand or change something, or would you have been faster without it?
