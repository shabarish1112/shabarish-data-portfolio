import { readdir, readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  return (await Promise.all(entries.map(entry => entry.isDirectory() ? walk(`${dir}/${entry.name}`) : `${dir}/${entry.name}`))).flat();
}
const files = await walk('dist');
for (const file of files) {
  assert.ok(!/reference|keyframes|contact-sheet|\.mp4|\.env|AGENTS|MASTER_PROMPT|IMPLEMENTATION_STATUS/i.test(file), `Private artifact in build: ${file}`);
  if (!/\.(?:html|css|js|svg|json|txt)$/.test(file)) continue;
  const body = await readFile(file, 'utf8');
  assert.ok(!/ASWIN|aswinpanengal|Tame Impala/i.test(body), `Reference identity in ${file}`);
}
assert.ok(files.includes('dist/index.html'));
console.log(`Production asset audit passed: ${files.length} files, no reference media or source identity.`);
