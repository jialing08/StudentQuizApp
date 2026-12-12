# Prompt Log: Subject Quiz App

Student: Fong Jia Ling | Student ID: E06260671 | Main tool: Antigravity

The log-prompt skill adds an entry after every task. Check each entry, then fill in the two STUDENT lines yourself.

<!-- Entries start below this line -->

## Entry 04 - 2026-12-12 18:02
- Tool and model: Codex, GPT-6
- Goal: Build Take Quiz and connect quiz submission to score and review.
- Prompt (exact): "/plan Build Feature 2 (Take Quiz) from @docs/SPEC.md and connect it to the existing Score Calculation and Review sections. Add a \"Take Quiz\" card on the page where students can select a subject (or \"All Subjects\") and click \"Start Quiz\" to answer the questions one by one or in a list, then submit to see their score and review. Keep the existing pink card design and do not delete my Question Bank or duplicate check in handleAddQuestion."
- What the agent did: Added subject selection, quiz question rendering, required answer checks, and submission flow to existing score and review.
Added test cases; browser interaction checks remain pending.
- Files changed: index.html, style.css, script.js, docs/TESTS.md, docs/PROMPT_LOG.md
- Result: Worked (after manual bug fixes)
- What I checked or changed myself: Tested the quiz flow in the browser. Found a bug where clicking "Start Quiz" hid `.take-quiz-card`; manually fixed `setQuizInProgress()` in `script.js`. Also manually added CSS in `style.css` to fix `<legend>` text overlapping the `<fieldset>` border.
- Commit: Add subject-based quiz flow & fix UI layout

## Entry 03 - 2026-12-12 17:40
- Tool and model: Codex, GPT-6
- Goal: Build score calculation and wrong answer review.
- Prompt (exact): "/plan Build features 3 and 4 from @docs/SPEC.md together (Score Calculation showing both correct count and percentage with a 50% pass mark, and Review Wrong Answers highlighting the user's wrong choice in red and the correct answer in green). Keep the existing clean card design and do not remove my duplicate check in handleAddQuestion."
- What the agent did: Added a session-only results card with correct count, percentage, pass status, and wrong answer review.
Kept the duplicate check unchanged and documented browser checks as pending.
- Files changed: index.html, style.css, script.js, docs/TESTS.md, docs/PROMPT_LOG.md
- Result: Worked
- What I checked or changed myself: Verified score calculation (correct count, percentage, 50% pass threshold) and wrong-answer red/green highlighting in the browser.
- Commit: Build score calculation and wrong answer review features

## Entry 02 - 2026-12-12 16:53
- Tool and model: Codex, GPT-6
- Goal: Build the Question Bank feature with a responsive pink design and sample questions.
- Prompt (exact): "/plan Build feature 1 from @docs/SPEC.md. Keep the design simple, clean, and modern (soft pink background, centered white cards with rounded corners, and clean buttons) that works well on 375px mobile screens. Pre-load 3 sample questions if localStorage is empty."
- What the agent did: Added the question form, saved question cards, required-field checks, and on-page delete confirmation.
Added three starter questions, localStorage saving, and a mobile-friendly pink layout. Browser interaction checks remain pending because the browser tool blocked the local file URL.
- Files changed: index.html, style.css, script.js, docs/TESTS.md, docs/PROMPT_LOG.md
- Result: Worked
- What I checked or changed myself: Tested adding, deleting, validation, and refresh persistence in the browser. Manually wrote a duplicate question check inside `handleAddQuestion()` in `script.js` (Written by me) and fixed a variable typo (`ite` -> `item`).
- Commit: Build question bank feature with duplicate check

## Entry 01 - 2026-12-12 16:23
- Tool and model: Codex, GPT-6
- Goal: Write the Subject Quiz App specification after collecting requirements.
- Prompt (exact): "/grill-me I want to build a Subject Quiz App for diploma students. Ask me all your clarifying questions in one single numbered list (do not ask one by one). After I answer them, write docs/SPEC.md with 4 features: Question Bank (add, view, and delete questions), Take Quiz, Score Calculation, and Review Wrong Answers. Give each feature 2 \"Check\" lines that say how we test it. Do not write any code yet."
- What the agent did: Recorded the four requested features and the student's quiz, scoring, persistence, and validation requirements in the spec.
Added two test checks under each feature. No code was written.
- Files changed: docs/SPEC.md, docs/PROMPT_LOG.md
- Result: Worked
- What I checked or changed myself: Reviewed `docs/SPEC.md` to confirm all 4 features, the 50% pass mark, and the 375px responsive layout matched my requirements.
- Commit: Add approved project specification

### Manual Edit (Written by me)
- File `script.js`: `handleAddQuestion()` duplicate question validation (`questions.some(...)`)
- Written by me - added a duplicate check using `.some()` and `.toLowerCase()` so identical questions cannot be added twice, and manually fixed a variable typo (`ite.questionText` -> `item.questionText`) as well as the quiz card visibility bug in `setQuizInProgress()`.