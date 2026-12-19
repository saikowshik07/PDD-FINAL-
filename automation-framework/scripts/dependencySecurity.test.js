const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const locks = ['package-lock.json', 'frontend/package-lock.json', 'automation-framework/package-lock.json'];
const packages = locks.flatMap((file) =>
  Object.entries(JSON.parse(fs.readFileSync(path.join(root, file), 'utf8')).packages)
    .filter(([name, entry]) => name && !entry.link && !entry.inBundle)
    .map(([name, entry]) => ({ id: `${file}: ${name}`, entry }))
);

test('Dependency security coverage includes at least 300 packages', () => {
  assert.ok(packages.length >= 300, `Only ${packages.length} package entries covered`);
});

for (const { id, entry } of packages) {
  test(`Pinned registry artifact with integrity — ${id}`, () => {
    assert.match(entry.version, /^\d+\.\d+\.\d+(?:[-+].+)?$/);
    assert.equal(new URL(entry.resolved).origin, 'https://registry.npmjs.org');
    assert.match(entry.integrity, /^sha(?:1|256|384|512)-[A-Za-z0-9+/]+=*$/);
  });
}
