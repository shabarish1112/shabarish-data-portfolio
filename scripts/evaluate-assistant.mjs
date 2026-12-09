import { readFile, writeFile, mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { classifyIntent } from '../src/intent-classifier.ts';
import { answerQuestion } from '../src/knowledge.ts';
const training = JSON.parse(await readFile('training/assistant-intents.json', 'utf8'));
const trainingTexts = new Set(Object.values(training).flat().map(text => text.toLowerCase()));
const cases = JSON.parse(await readFile('tests/fixtures/assistant-heldout.json', 'utf8'));
const results = cases.map(row => {
  assert.ok(!trainingTexts.has(row.text.toLowerCase()), 'Evaluation leaked into training');
  const prediction = classifyIntent(row.text);
  return { ...row, ...prediction, expected: row.intent, correct: (prediction.intent || 'unsupported') === row.intent };
});
const supported = results.filter(row => row.expected !== 'unsupported');
const accepted = supported.filter(row => row.intent !== null);
const unsupported = results.filter(row => row.expected === 'unsupported');
const report = {
  method: 'Unseen authored English examples, separate from training; not real-user or universal-language validation.',
  total: results.length, correct: results.filter(row => row.correct).length,
  supportedCoverage: accepted.length / supported.length,
  acceptedSupportedAccuracy: accepted.filter(row => row.correct).length / Math.max(1, accepted.length),
  unsupportedRejected: unsupported.filter(row => row.intent === null).length,
  unsupportedTotal: unsupported.length, results,
};
await mkdir('artifacts/assistant-ml', { recursive: true });
await writeFile('artifacts/assistant-ml/evaluation.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify({ ...report, results: undefined }, null, 2));
console.log('Errors:', results.filter(row => !row.correct).map(row => `${row.text}: ${row.expected} -> ${row.intent}`).join('\n'));
const scenarios = JSON.parse(await readFile('tests/fixtures/assistant-conversations.json', 'utf8'));
const conversations = scenarios.map(scenario => {
  const context = {};
  return { name: scenario.name, turns: scenario.turns.map(([question, expected]) => {
    const start = performance.now();
    const answer = answerQuestion(question, context);
    return { question, answer, expected, pass: answer.includes(expected), durationMs: performance.now() - start };
  }) };
});
const turns = conversations.flatMap(conversation => conversation.turns);
const failures = turns.filter(turn => !turn.pass);
const timings = turns.map(turn => turn.durationMs).sort((a, b) => a - b);
const conversationReport = { conversations: conversations.length, turns: turns.length, passed: turns.length - failures.length, failed: failures.length, medianMs: timings[Math.floor(timings.length / 2)], p95Ms: timings[Math.floor(timings.length * .95)], transcripts: conversations };
await writeFile('artifacts/assistant-ml/conversations.json', JSON.stringify(conversationReport, null, 2));
console.log(JSON.stringify({ ...conversationReport, transcripts: undefined }, null, 2));
assert.equal(failures.length, 0, 'Conversation regression failures; inspect artifacts/assistant-ml/conversations.json');
