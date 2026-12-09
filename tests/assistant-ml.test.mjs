import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { classifyIntent } from '../src/intent-classifier.ts';
import { intentModel } from '../src/intent-model.ts';
import { answerQuestion } from '../src/knowledge.ts';

test('trained model routes unseen capabilities phrasing and rejects unsupported requests', () => {
 assert.equal(intentModel.examples, 240);
 assert.equal(Object.keys(intentModel.centroids).length, 18);
 assert.equal(classifyIntent('what else can you say').intent, 'help');
 for (const input of ['write a love poem', 'what is your favorite actor', 'what is the weather in Delhi', 'random xyzqv string', 'x'.repeat(501)]) assert.equal(classifyIntent(input).intent, null, input);
});
test('training and evaluation sets are separate and held-out acceptance stays bounded', async () => {
 const training = JSON.parse(await readFile('training/assistant-intents.json', 'utf8'));
 const examples = new Set(Object.values(training).flat().map(text => text.toLowerCase()));
 const heldout = JSON.parse(await readFile('tests/fixtures/assistant-heldout.json', 'utf8'));
 let correct = 0, rejected = 0;
 for (const row of heldout) {
  assert.ok(!examples.has(row.text.toLowerCase()));
  const intent = classifyIntent(row.text).intent;
  correct += Number((intent || 'unsupported') === row.intent);
  if (row.intent === 'unsupported') rejected += Number(intent === null);
 }
 assert.ok(correct / heldout.length >= .85, `Held-out correct ${correct}/${heldout.length}`);
 assert.equal(rejected, heldout.filter(row => row.intent === 'unsupported').length);
});
const scenarios = JSON.parse(await readFile('tests/fixtures/assistant-conversations.json', 'utf8'));
for (const scenario of scenarios) test(`conversation: ${scenario.name}`, () => {
 const context = {};
 for (const [question, expected] of scenario.turns) {
  const answer = answerQuestion(question, context);
  assert.ok(answer.includes(expected), `${question}\nExpected: ${expected}\nActual: ${answer}`);
 }
});
