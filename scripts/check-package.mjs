import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = async path => JSON.parse(await readFile(new URL('../' + path, import.meta.url), 'utf8'));
const plugin = await read('plugin.json');
const claude = await read('.claude-plugin/plugin.json');
const portable = await read('mcp.json');
const legacy = await read('.mcp.json');
assert.equal(plugin.$schema, 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json');
assert.equal(plugin.version, claude.version, 'Client package versions must match');
assert.equal(portable.mcpServers.denest.type, 'streamable-http');
// Current Codex desktop rejects server-level extensions in portable mcp.json.
// OAuth is discovered from the protected HTTPS endpoint instead.
assert.equal(portable.mcpServers.denest.extensions, undefined);
assert.equal(claude.mcpServers, './.mcp.json');
assert.equal(portable.mcpServers.denest.url, 'https://denest.ai/api/mcp', 'Use the canonical OAuth resource for hosted clients');
// Claude Code runs the local reader, which signs in to the same resource itself.
assert.equal(legacy.mcpServers.denest.command, 'node');
assert.deepEqual(legacy.mcpServers.denest.args, ['${CLAUDE_PLUGIN_ROOT}/scripts/connector.mjs', 'serve']);
const reader = await readFile(new URL('../scripts/connector.mjs', import.meta.url), 'utf8');
assert.match(reader, new RegExp(`version\\d* = "${plugin.version.replaceAll(".", "\\.")}"`), 'The bundled reader must carry the package version');
for (const name of ['buildGraph', 'flowMap', 'chooseEntry', 'resolveCall', 'logicFloor', 'attachLogic', 'layoutLogic', 'elkjs', 'carryEdits', 'checkThreads']) assert.ok(!reader.includes(name), 'Graph-building logic must stay on the server: ' + name);
await readFile(new URL('../' + plugin.extensions['com.openai'].onboardingSkill, import.meta.url));
console.log(`DeNest ${plugin.version}: package identity, entry points and connection settings verified.`);
