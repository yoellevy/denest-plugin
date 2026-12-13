import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = async path => JSON.parse(await readFile(new URL('../' + path, import.meta.url), 'utf8'));
const plugin = await read('plugin.json');
const claude = await read('.claude-plugin/plugin.json');
const portable = await read('mcp.json');
const legacy = await read('.mcp.json');
const cursor = await read('.cursor-plugin/plugin.json');
const antigravityMcp = await read('mcp_config.json');
const antigravityHooks = await read('hooks.json');
assert.equal(plugin.$schema, 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json');
assert.equal(plugin.version, claude.version, 'Client package versions must match');
assert.equal(plugin.version, cursor.version, 'Cursor package version must match');
assert.equal(cursor.mcpServers, './mcp.json');
assert.equal(cursor.skills, './skills/');
assert.equal(portable.mcpServers.denest.type, 'streamable-http');
// Current Codex desktop rejects server-level extensions in portable mcp.json.
// OAuth is discovered from the protected HTTPS endpoint instead.
assert.equal(portable.mcpServers.denest.extensions, undefined);
assert.equal(claude.mcpServers, './.mcp.json');
assert.equal(portable.mcpServers.denest.url, 'https://denest.ai/api/mcp', 'Use the canonical OAuth resource for hosted clients');
// Claude Code and Antigravity run the local reader, which signs in to the same resource itself.
assert.equal(legacy.mcpServers.denest.command, 'node');
assert.deepEqual(legacy.mcpServers.denest.args, ['${CLAUDE_PLUGIN_ROOT}/scripts/connector.mjs', 'serve']);
assert.equal(antigravityMcp.mcpServers.denest.command, 'node');
assert.deepEqual(antigravityMcp.mcpServers.denest.args, ['${PLUGIN_ROOT}/scripts/connector.mjs', 'serve']);
for (const [event, subcommand] of [['SessionStart', 'session-start'], ['PreInvocation', 'prompt-requests'], ['Stop', 'stop-requests']]) {
  assert.ok(Array.isArray(antigravityHooks.denest?.[event]) && antigravityHooks.denest[event][0]?.command?.includes(subcommand), `Antigravity hook ${event} configured`);
}
const agentsGuide = await readFile(new URL('../AGENTS.md', import.meta.url), 'utf8');
assert.match(agentsGuide, /skills\/denest\/SKILL\.md/);
const reader = await readFile(new URL('../scripts/connector.mjs', import.meta.url), 'utf8');
assert.match(reader, new RegExp(`version\\d* = "${plugin.version.replaceAll(".", "\\.")}"`), 'The bundled reader must carry the package version');
for (const name of ['buildGraph', 'flowMap', 'chooseEntry', 'resolveCall', 'logicFloor', 'attachLogic', 'layoutLogic', 'elkjs', 'carryEdits', 'checkThreads']) assert.ok(!reader.includes(name), 'Graph-building logic must stay on the server: ' + name);
await readFile(new URL('../' + plugin.extensions['com.openai'].onboardingSkill, import.meta.url));
console.log(`DeNest ${plugin.version}: package identity, entry points and connection settings verified.`);
