# Ask Me foundation

The current system also uses an offline-trained intent classifier. See [training and evaluation report](ASK_ME_ML.md) for the current architecture, measured results and limitations; the deterministic handlers described below supply factual answers.

The visual interface, input controls, CSS, animations and interaction controller are unchanged. The answer engine is a pure synchronous function in `src/knowledge.ts`; existing `src/main.ts` still calls `answerQuestion(question, conversation)` and renders strings using text nodes.

## Processing

1. Validate type and the existing 500-character bound before normalization.
2. Normalize Unicode, case, punctuation and a small explicit spelling/abbreviation dictionary.
3. Split up to four question clauses and answer in order, de-duplicating repeated responses.
4. Resolve configured project aliases. Only long project names use conservative one-edit matching; short PATH remains exact and common career/file/learning-path phrases are excluded.
5. Resolve intent: identity, education, project practice, skills, contact, project list/detail, stack, challenge, approach, evidence, screenshots and source links.
6. Maintain bounded session-local topic/project context. Explicit topic changes prevent stale project answers. Comparisons retain projects in mention order for “both”, “former”, “latter” and pronouns. Ambiguous references ask for clarification; “start over” clears context.
7. Construct first-person answers from `src/config.ts`. Missing evidence stays explicitly unavailable; no employment, dates, proficiency scores, salary, achievements or repository URLs are invented.

No dependency, model download, paid inference API, backend, credential or remote message transmission was introduced. Input is not evaluated as instructions or inserted as HTML. Deterministic handling does not need a generative-model instruction hierarchy. There is no cross-visitor or permanent conversation store; the existing tab-local transcript remains bounded to 50 messages.

## Adding knowledge

Update genuine owner/project facts in `src/config.ts`. Keep missing details unavailable. Add project aliases in `knowledge.ts` only where an alias is unambiguous, then add representative questions to `tests/assistant.test.mjs`. Existing projects, technology labels and contact details remain the source of truth. The current UI still points repository requests to the configured profile because individual project URLs are not modeled; none are inferred.

## Verification

- `npm run build`, `npm run check`, `npm test`.
- `tests/assistant.test.mjs`: varied phrasing, typo/Unicode aliases, unavailable facts, multi-question handling, comparisons, user-order references, topic switches, resets, input boundaries and session isolation.
- `tests/e2e/assistant.spec.js`: real desktop/mobile multi-turn input/submission, answer content, focus/close behavior and stable panel geometry. Waits for the existing opening animation before recording baseline geometry.
- Broader existing browser tests retain contact, accessibility, responsive layout and animation/lifecycle coverage.
- Before/after local evidence: ignored `artifacts/ask-me/`. Panel/control rectangles, typography and colors were compared directly; stylesheet and UI controller were byte-identical. No exact screenshot-pixel equality is claimed because captures differ.

## Limits

This is portfolio-grounded English-language retrieval, not arbitrary general reasoning or guaranteed understanding of every phrasing/language. Typo correction is deliberately bounded to avoid false project matches. At most four clauses per message are processed; longer discussions can be split into messages. Unknown facts, absent project links and underspecified references get an honest fallback/clarification. A future semantic service would need its own privacy, cost, latency and evaluation decisions rather than being silently added.


## Everyday activity questions
Current-work questions are recognized by personal/activity/present concepts,includinginformal“what r u doin rn”. Replies describe the configured biography and acknowledge that no dated live activity update is published. No activeproject,today's task,or personal mood is invented. Greeting/interests intent takes precedence over activity so related questions remain distinct. Activity follow-ups retain their topic. This extends the deterministic English interpreter;it does not establish general semantic understanding of every possible phrase.


## Dialogue acts and project-interest replies
Acknowledgements(okay,gotit,cool,yes),politedeclinesandprefixes(okaytellme...)aredistinguishedfromfactquestions. Acknowledgementsretaincontextandrespondbriefly;theyarenotretrievalfailures. Project-interestquestionsdescribeexistingprojectthemeswithconcreteexamplesinstead ofrepeatingbiography. Suggestedprojectsretainmentionorderforfirst/second/third/lastfollow-ups. Regressioncoverageincludes the owner's exactthree-turn failure.


Past project experience takes its answer from the configured approach/challenge. Current-status intent requires present-tense phrasing or an explicit current-time cue;the word“how”alone is insufficient. Positive social reactions are recognized compositionally and do not trigger fact retrieval. Context is preserved across acknowledgements so a later project follow-up remains meaningful. These are bounded language rules,not a claim of unrestricted semantic understanding.
