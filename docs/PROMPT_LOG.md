# Prompt Log: Subject Quiz App

Student: Fong Jia Ling | Student ID: E06260671 | Main tool: Antigravity

The log-prompt skill adds an entry after every task. Check each entry, then fill in the two STUDENT lines yourself.

<!-- Entries start below this line -->

## Entry 01 - 2026-12-12 16:23
- Tool and model: Codex, GPT-6
- Goal: Write the Subject Quiz App specification after collecting requirements.
- Prompt (exact): "/grill-me I want to build a Subject Quiz App for diploma students. Ask me all your clarifying questions in one single numbered list (do not ask one by one). After I answer them, write docs/SPEC.md with 4 features: Question Bank (add, view, and delete questions), Take Quiz, Score Calculation, and Review Wrong Answers. Give each feature 2 \"Check\" lines that say how we test it. Do not write any code yet."
- What the agent did: Recorded the four requested features and the student's quiz, scoring, persistence, and validation requirements in the spec.
Added two test checks under each feature. No code was written.
- Files changed: docs/SPEC.md, docs/PROMPT_LOG.md
- Result: Worked
- What I checked or changed myself: STUDENT TO FILL IN
- Commit: STUDENT TO FILL IN

## Entry 02 - 2026-12-12 16:53
- Tool and model: Codex, GPT-6
- Goal: Build the Question Bank feature with a responsive pink design and sample questions.
- Prompt (exact): "/plan Build feature 1 from @docs/SPEC.md. Keep the design simple, clean, and modern (soft pink background, centered white cards with rounded corners, and clean buttons) that works well on 375px mobile screens. Pre-load 3 sample questions if localStorage is empty."
- What the agent did: Added the question form, saved question cards, required-field checks, and on-page delete confirmation.
Added three starter questions, localStorage saving, and a mobile-friendly pink layout. Browser interaction checks remain pending because the browser tool blocked the local file URL.
- Files changed: index.html, style.css, script.js, docs/TESTS.md, docs/PROMPT_LOG.md
- Result: Partly worked
- What I checked or changed myself: STUDENT TO FILL IN
- Commit: STUDENT TO FILL IN

### Manual Edit (Written by me)
- Files `style.css` : `.message.error`, `.message.success`, `.recipe-card:hover`
- Written by me - added light background highlights and padding to on-page feedback messages for better visibility, and added a subtle hover shadow to recipe cards.
