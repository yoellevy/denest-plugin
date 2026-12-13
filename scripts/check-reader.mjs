// Runs the bundled reader the way a new user meets it, on small sample projects: no sign-in, nothing sent.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const connector = fileURLToPath(new URL('./connector.mjs', import.meta.url)), root = mkdtempSync(join(tmpdir(), 'denest check ')); // a space in the path on purpose
const run = (args, options = {}) => spawnSync(process.execPath, [connector, ...args], { encoding: 'utf8', timeout: 60000, ...options });
const project = (name, files) => { for (const [path, text] of Object.entries(files)) { mkdirSync(dirname(join(root, name, path)), { recursive: true }); writeFileSync(join(root, name, path), text); } mkdirSync(join(root, name), { recursive: true }); return join(root, name); };
const check = folder => { const out = run(['check', '--workspace', folder]); return { ok: out.status === 0, text: out.stdout + out.stderr }; };
try {
  const python = check(project('python', { 'app/main.py': 'def main(x):\n    y = load(x)\n    return y\n\ndef load(x):\n    return x\n' }));
  console.log(python.text.trim());
  assert.ok(python.ok && /Read 1 code files \(2 functions/.test(python.text), 'reads Python');
  const js = check(project('js', { 'a.mjs': 'import { go } from "./b.js";\nexport function main(x) { const y = go(x); return y; }\n', 'b.js': 'export function go(x) { return x; }\n' }));
  assert.ok(js.ok && /Read 2 code files/.test(js.text), 'reads JavaScript');
  const ts = check(project('ts', { 'a.ts': 'export const a: number = 1;\n' }));
  assert.ok(!ts.ok && /Not supported yet: 1 TypeScript file/.test(ts.text), 'says TypeScript is not supported yet');
  const empty = check(project('empty', {}));
  assert.ok(!empty.ok && /No code was found/.test(empty.text), 'says an empty folder has no code');
  // Hooks stay silent, and fast, in a project that never used DeNest.
  for (const hook of ['session-start', 'prompt-requests', 'stop-requests', 'grep-hint']) {
    const out = run([hook], { input: JSON.stringify({ cwd: join(root, 'python') }), env: { ...process.env, DENEST_HOME: join(root, 'home') } });
    assert.equal(out.status, 0, hook); assert.equal(out.stdout, '', hook + ' stays silent');
  }
  for (const [hook, payload] of [
    ['session-start', { hookEventName: 'SessionStart', workspacePaths: [join(root, 'python')] }],
    ['prompt-requests', { hookEventName: 'PreInvocation', invocationNum: 0, workspacePaths: [join(root, 'python')] }],
    ['stop-requests', { hookEventName: 'Stop', continuationActive: false, workspacePaths: [join(root, 'python')] }]
  ]) {
    const out = run([hook], { input: JSON.stringify(payload), env: { ...process.env, DENEST_HOME: join(root, 'home') } });
    assert.equal(out.status, 0, 'antigravity ' + hook); assert.equal(out.stdout, '', 'antigravity ' + hook + ' stays silent');
  }
  const initialized = project('initialized', { '.denest/workspace.json': JSON.stringify({ workspaceId: 'test-workspace-id' }) });
  for (const [hook, payload] of [
    ['prompt-requests', { hookEventName: 'PreInvocation', invocationNum: 1, cwd: initialized }],
    ['stop-requests', { hookEventName: 'Stop', continuationActive: true, cwd: initialized }]
  ]) {
    const out = run([hook], { input: JSON.stringify(payload), env: { ...process.env, DENEST_HOME: join(root, 'home') } });
    assert.equal(out.status, 0, 'antigravity guard ' + hook); assert.equal(out.stdout, '', 'antigravity guard ' + hook + ' stays silent');
  }
  console.log('DeNest reader: Python, JavaScript, clear messages and quiet hooks checked.');
} finally { rmSync(root, { recursive: true, force: true }); }
