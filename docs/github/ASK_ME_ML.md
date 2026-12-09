# Local intent model and conversation evaluation

## What changed

Ask Me now combines a trained intent classifier with the existing configuration-grounded answer engine. It is not a generative language model and does not train on visitors. The layout, stylesheet, controls, animation and rendering controller remain unchanged. No external API, new dependency, paid service or backend was added.

The owner's reported conversation is included in regression tests: hello → no → “what else can you say” → PATH building experience → “that's great”. The previously missed capabilities question is recognized by learned weights as help, not by adding its literal string to the phrase rules.

## Training and inference

`training/assistant-intents.json` contains 240 authored English examples across 18 categories: help, greeting, acknowledgement, decline, appreciation, background, current activity, interests, education, skills, contact, projects, project stack/challenge/approach/experience/limitations, and unsupported requests.

`npm run train:assistant` uses only this training corpus. Word unigrams, word bigrams and bounded character trigrams are extracted by the same `src/intent-features.ts` used at runtime. Training learns inverse-document-frequency weights and normalized per-class centroids. The generated `src/intent-model.ts` is committed source, not a downloaded model or runtime dependency.

At runtime, cosine similarity ranks intent centroids. Vocabulary coverage, a minimum score and a minimum margin cause uncertain input to abstain. These retrieval scores are not calibrated probabilities. Unsupported examples provide a rejection class, not a comprehensive security guarantee.

Confident dialogue acts are resolved before stale project pronouns can capture them. Exact gratitude, named projects, configured technologies, protected-fact boundaries and existing factual handlers retain priority where appropriate. Other learned intents are used when the direct engine cannot answer. Ambiguous supported matches ask for clarification. The model selects an intent; only existing owner/project data supplies answer facts. No generated achievements, employment, dates or real-time activity are inferred.

Time is bounded by 500 input characters and at most four question clauses. Inference compares 18 sparse class vectors; context is limited to current topic/project references. Existing 50-message tab-local history is retained. No chat content is sent away, persisted or automatically added to training.

## Actual evaluation

`npm run evaluate:assistant` writes ignored local evidence under `artifacts/assistant-ml/`.

- **80 held-out authored examples**, with exact training overlap prohibited: **70/80 correct (87.5%)** for the raw standalone intent classifier, counting correct abstention for unsupported examples.
- Supported-example coverage: **64/68 (94.1%)**. Of those accepted supported examples, **58/64 (90.6%)** had the correct intent.
- Unsupported examples rejected: **12/12**. This is a small authored sample, not proof that every off-topic or adversarial input is rejected.
- **26 multi-turn regression conversations, 94/94 turns passed** for the integrated system. These are development regression scenarios, not an independent blind accuracy benchmark.
- Regression scope: capabilities/small talk, acknowledgement/decline/praise, current versus past experience, comparisons, ordinal references, topic switching, reset, skills filtering, employment/privacy boundaries, unavailable assets/links/results, Unicode/typos, multi-part input, prompt-injection attempts, length limits and unsupported languages.
- Full unit/HTTP suite: **47/47 passed**. Full browser suite: **26/26 passed**, including learned wording and topic transitions on desktop/mobile, accessibility, contact, responsive layout and motion lifecycle. The exact latest reported exchange also had zero runtime errors.
- One local Node evaluation measured approximately 0.18ms median /1.55ms p95 per integrated turn. This is environment-specific and is not a mobile browser performance guarantee.
- Production JavaScript grew from approximately154kB/60kBgzip to288kB/94kBgzip including the embedded classifier. Fonts/artwork and CSS are unchanged.

## Known limitations

The raw model made 10 held-out errors, listed explicitly in `evaluation.json`: some help/skills/limitations paraphrases abstained; education/about and some project stack/approach/experience classes were confused. Existing direct handlers and conversation context resolve several of these, but not every possible wording. The held-out corpus did not train the model and thresholds were not relaxed to hide these errors.

This is bounded English intent recognition, not unrestricted ChatGPT-style conversation, multilingual understanding or open-world factual reasoning. Small authored datasets can have phrasing bias. A missing portfolio fact cannot be solved by intent classification. No claim covers “every possible corner”. Low-confidence requests should be clarified, and further failures should become new regression scenarios before extending training.

## Reproduce and extend

```sh
npm run train:assistant
npm run evaluate:assistant
npm run build
npm run check
npm test
npm run test:e2e
```

Add verified biography/project facts to `src/config.ts`. Add varied intent examples to the training corpus, keeping evaluation examples separate. Do not quietly move failed held-out examples into training while retaining the same benchmark claim. Add conversation regressions to `tests/fixtures/assistant-conversations.json`. Review metrics, unsupported handling and actual browser flows after retraining. No secrets or deployment setup are required.
