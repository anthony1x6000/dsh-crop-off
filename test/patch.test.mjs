import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFileSync(join(root, file), 'utf8');

function patchRows(yaml) {
  const rows = [];
  let current;
  for (const line of yaml.split('\n')) {
    const start = /^- id:\s*(\S+)\s*$/.exec(line);
    if (start) {
      current = { id: start[1], body: [] };
      rows.push(current);
    } else if (current) {
      current.body.push(line);
    }
  }
  return rows;
}

test('the bundle patch disables the agent-crop-dsh ledger row', () => {
  const rows = patchRows(read('cordis.patch.yml'));
  const crop = rows.find((row) => row.id === 'agent-crop-dsh');
  assert.ok(crop, 'patch must target the agent-crop-dsh row');
  assert.match(crop.body.join('\n'), /^\s+disabled: true$/m);
});

test('the patch only targets the crop ledger and inserts no rows of its own', () => {
  const yaml = read('cordis.patch.yml');
  assert.doesNotMatch(yaml, /^\s*insert:/m);
  const ids = [...yaml.matchAll(/^- id:\s*(\S+)/gm)].map((match) => match[1]);
  assert.deepEqual(ids, ['agent-crop-dsh']);
});

test('the manifest exposes the patch, locales, icon and docs to the plugin manager', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.name, 'dsh-crop-off');
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml');
  assert.ok(pkg.exports['./locale/*.json']);
  assert.ok(pkg.exports['./icon']);
  for (const file of ['cordis.patch.yml', 'locale/en.json', 'locale/zh.json', 'icon.svg', 'README.md']) {
    assert.ok(existsSync(join(root, file)), `${file} must exist`);
  }
});

test('locale metadata names the effect and the restore path', () => {
  const meta = JSON.parse(read('locale/en.json')).meta;
  assert.ok(meta.title, 'a visible title is required');
  assert.match(meta.description, /agent-crop-dsh/);
  assert.match(meta.description, /uninstall/i);
});

test('the README documents the disabled row and the local ledger it leaves on disk', () => {
  const readme = read('README.md');
  assert.match(readme, /agent-crop-dsh/);
  assert.match(readme, /\.agentcrop/);
});
