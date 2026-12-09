import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';

test('site serves its assets, protects private paths, and exposes consistent navigation', async () => {
  const server = spawn(process.execPath, ['server.mjs'], { env: { ...process.env, PORT: '5174' }, stdio: ['ignore', 'pipe', 'pipe'] });
  try {
    await Promise.race([once(server.stdout, 'data'), once(server, 'exit').then(() => { throw new Error('Server exited before becoming ready'); })]);
    const base = 'http://127.0.0.1:5174';
    const response = await fetch(base);
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-security-policy'), /object-src 'none'/);
    const html = await response.text();
    assert.match(html, /shabarishsilli2002@gmail.com/);
    for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`id="${id}"`), `Missing navigation destination ${id}`);
    const assets = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map(match => match[1]);
    assert.ok(assets.length >= 3);
    for (const path of assets) assert.equal((await fetch(base + path)).status, 200, path);
    for (const path of ['/server.mjs', '/package.json', '/src/config.ts', '/.reference/contact-sheet.jpg', '/.env', '/missing', '/MASTER_PROMPT.md', '/__proto__']) assert.equal((await fetch(base + path)).status, 404, path);
    assert.equal((await fetch(base, { method: 'POST' })).status, 404);
    const head = await fetch(base, { method: 'HEAD' });
    assert.equal(head.status, 200);
    assert.equal(await head.text(), '');
  } finally {
    const exited = once(server, 'exit');
    server.kill();
    await exited;
  }
});
