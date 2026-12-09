import test from 'node:test';import assert from 'node:assert/strict';import{readFile}from'node:fs/promises';import{createHash}from'node:crypto';
test('Phase16 preserves the exact contact module, section and event handlers',async()=>{
 const expected=JSON.parse(await readFile('artifacts/phase-16/baseline/contact-hashes.json','utf8'));
 const html=(await readFile('index.html','utf8')).replace(/\r\n/g,'\n');const main=(await readFile('src/main.ts','utf8')).replace(/\r\n/g,'\n');
 const actual={contactModule:await readFile('src/contact.ts'),contactHTML:html.slice(html.indexOf('  <section class="contact '),html.indexOf('  <noscript>')),contactHandlers:main.slice(main.indexOf('let toastTimer:'),main.indexOf('const assistantDialog'))};
 for(const[key,value]of Object.entries(actual))assert.equal(createHash('sha256').update(value).digest('hex'),expected[key],key);
});
