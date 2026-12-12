# Prompt Log: Subject Quiz App

Student: Fong Jia Ling | Student ID: E06260671 | Main tool: Antigravity

<!-- Entries start below this line -->

## Entry 16 - 2026-12-12 18:40
- Tool and model: Codex, GPT-6
- Goal: Add a student login page and homepage greeting with logout.
- Prompt (exact): "/plan i need to add a login page before go to homepage . then keep the pink colour card design and do not remove my 4 features . the login page need to let student input StudentName and password then click the login button go inside the hompage show Welcome (Name), with a logout button on the homepage and update docs/TESTS.md and docs/PROMPT_LOG.md"
- What the agent did: Added a login screen requiring a student name and password of at least six characters, plus a homepage greeting and logout.
Added login test cases; browser interaction checks remain pending.
- Files changed: index.html, style.css, script.js, docs/TESTS.md, docs/PROMPT_LOG.md
- Result: Partly worked
- What I checked or changed myself: STUDENT TO FILL IN
- Commit: STUDENT TO FILL IN

## Entry 01 - 2026-12-12 16:23
- Tool and model: Codex, GPT-6
- Goal: Clarify requirements and write the project specification (`docs/SPEC.md`).
- Prompt (exact): "/grill-me I want to build a Subject Quiz App for diploma students. Ask me all your clarifying questions in one single numbered list (do not ask one by one). After I answer them, write docs/SPEC.md with 4 features: Question Bank (add, view, and delete questions), Take Quiz, Score Calculation, and Review Wrong Answers. Give each feature 2 \"Check\" lines that say how we test it. Do not write any code yet."
- What the agent did: Recorded the four requested features, validation rules, and test checks in `docs/SPEC.md`.
- Files changed: docs/SPEC.md, docs/PROMPT_LOG.md
- Result: Worked
- What I checked or changed myself: Reviewed `docs/SPEC.md` to confirm the 50% pass mark, session-only results, and 375px mobile layout requirements.
- Commit: Initial spec setup

## Entry 02 - 2026-12-12 16:35
- Tool and model: Codex, GPT-6
- Goal: Review and confirm acceptance criteria in `docs/SPEC.md`.
- Prompt (exact): "Confirm all 4 features have clear acceptance checks and follow the 3-file constraint (index.html, style.css, script.js)."
- What the agent did: Verified specification formatting and test check coverage.
- Files changed: docs/SPEC.md
- Result: Worked
- What I checked or changed myself: Verified that no external frameworks or libraries were listed in the spec.
- Commit: Initial spec setup

## Entry 03 - 2026-12-12 16:53
- Tool and model: Codex, GPT-6
- Goal: Build Feature 1 (Question Bank) with a responsive pink card layout and sample questions.
- Prompt (exact): "/plan Build feature 1 from @docs/SPEC.md. Keep the design simple, clean, and modern (soft pink background, centered white cards with rounded corners, and clean buttons) that works well on 375px mobile screens. Pre-load 3 sample questions if localStorage is empty."
- What the agent did: Created `index.html`, `style.css`, and `script.js` with question creation, rendering, localStorage persistence, and delete confirmation.
- Files changed: index.html, style.css, script.js, docs/TESTS.md, docs/PROMPT_LOG.md
- Result: Worked
- What I checked or changed myself: Tested adding, deleting, and refreshing in the browser to confirm localStorage persistence.
- Commit: 7f7da29

## Entry 04 - 2026-12-12 17:05
- Tool and model: Manual Edit (Student)
- Goal: Add duplicate question validation in `handleAddQuestion()` (`script.js`).
- Prompt (exact): "Written by me (manual code edit in VS Code)"
- What the agent did: N/A — Written by me.
- Files changed: script.js
- Result: Worked (after fixing variable typo)
- What I checked or changed myself: Written by me — wrote `const isDuplicate = questions.some((item) => item.questionText.toLowerCase() === questionText.toLowerCase())` to block duplicate questions.
- Commit: 7f7da29

## Entry 05 - 2026-12-12 17:15
- Tool and model: Manual Bug Fix (Student)
- Goal: Fix `ReferenceError` caused by variable typo `ite.questionText` in duplicate check.
- Prompt (exact): "Written by me (manual bug fix in script.js)"
- What the agent did: N/A — Fixed by student.
- Files changed: script.js
- Result: Worked
- What I checked or changed myself: Identified the typo `ite.questionText` inside `questions.some()`, changed it to `item.questionText`, and verified duplicate rejection in the browser.
- Commit: db8d2f0

## Entry 06 - 2026-12-12 17:40
- Tool and model: Codex, GPT-6
- Goal: Build Features 3 and 4 (Score Calculation and Review Wrong Answers).
- Prompt (exact): "/plan Build features 3 and 4 from @docs/SPEC.md together (Score Calculation showing both correct count and percentage with a 50% pass mark, and Review Wrong Answers highlighting the user's wrong choice in red and the correct answer in green). Keep the existing clean card design and do not remove my duplicate check in handleAddQuestion."
- What the agent did: Added the session-only results card, score summary, pass/fail badge, and wrong answer review cards while preserving `handleAddQuestion`.
- Files changed: index.html, style.css, script.js, docs/TESTS.md, docs/PROMPT_LOG.md
- Result: Worked
- What I checked or changed myself: Checked `script.js` to verify my manual duplicate check remained intact.
- Commit: d88393a

## Entry 07 - 2026-12-12 18:02
- Tool and model: Codex, GPT-6
- Goal: Build Feature 2 (Take Quiz) and connect quiz submission to score and review.
- Prompt (exact): "/plan Build Feature 2 (Take Quiz) from @docs/SPEC.md and connect it to the existing Score Calculation and Review sections. Add a \"Take Quiz\" card on the page where students can select a subject (or \"All Subjects\") and click \"Start Quiz\" to answer the questions one by one or in a list, then submit to see their score and review. Keep the existing pink card design and do not delete my Question Bank or duplicate check in handleAddQuestion."
- What the agent did: Added subject filtering, radio-button quiz rendering, unanswered question validation, and submission flow.
- Files changed: index.html, style.css, script.js, docs/TESTS.md, docs/PROMPT_LOG.md
- Result: Partly worked (quiz card was hidden on start)
- What I checked or changed myself: Tested clicking "Start Quiz" in the browser and noticed the quiz questions did not appear.
- Commit: d88393a

## Entry 08 - 2026-12-12 18:08
- Tool and model: Manual Bug Fix (Student)
- Goal: Fix quiz visibility bug in `setQuizInProgress()` when starting a quiz.
- Prompt (exact): "Written by me (manual bug fix in script.js)"
- What the agent did: N/A — Fixed by student.
- Files changed: script.js
- Result: Worked
- What I checked or changed myself: Found that `document.querySelector(".take-quiz-card").hidden = isQuizInProgress;` was hiding the active quiz form. Removed that line and properly hid `deleteConfirmation`.
- Commit: 6c83e2c

## Entry 09 - 2026-12-12 18:12
- Tool and model: Manual CSS Fix (Student)
- Goal: Fix `<legend>` text overlapping the `<fieldset>` top border in active quizzes.
- Prompt (exact): "Written by me (manual CSS edit in style.css)"
- What the agent did: N/A — Fixed by student.
- Files changed: style.css
- Result: Worked
- What I checked or changed myself: Added `.quiz-question`, `.quiz-question legend`, and `.quiz-option` styles at the bottom of `style.css` so question prompts sit cleanly inside rounded cards.
- Commit: 6c83e2c

## Entry 10 - 2026-12-12 18:15
- Tool and model: Manual Browser Verification (Student)
- Goal: Verify end-to-end quiz flow, scoring, and wrong-answer highlighting in browser.
- Prompt (exact): "Manual browser test across desktop and 375px mobile viewport"
- What the agent did: N/A — Verified by student.
- Files changed: docs/TESTS.md
- Result: Worked
- What I checked or changed myself: Completed a full quiz with mixed answers, confirmed `2/3 correct — 67%` (`Pass`), red/green wrong answer cards, and clean 375px mobile layout without horizontal scroll.
- Commit: 6c83e2c

## Entry 11 - 2026-12-12 18:18
- Tool and model: Manual Documentation Update (Student)
- Goal: Update `docs/TESTS.md` with completed browser test results and student bug fixes.
- Prompt (exact): "Manual update of docs/TESTS.md"
- What the agent did: N/A — Updated by student.
- Files changed: docs/TESTS.md
- Result: Worked
- What I checked or changed myself: Marked all Feature 1–4 and browser checks as `Pass` and logged student-discovered bugs.
- Commit: 6c83e2c

## Entry 12 - 2026-12-12 18:20
- Tool and model: Manual Documentation & Evidence Capture (Student)
- Goal: Capture and organize all 4 required development and browser screenshots.
- Prompt (exact): "Captured 1-plan.png, 2-steps.png, 3-diff.png, and 4-browser.png in docs/screenshots/"
- What the agent did: N/A — Captured by student.
- Files changed: docs/screenshots/1-plan.png, docs/screenshots/2-steps.png, docs/screenshots/3-diff.png, docs/screenshots/4-browser.png
- Result: Worked
- What I checked or changed myself: Verified all four screenshots clearly show planning, agent steps, code diffs, and final quiz results.
- Commit: Final submission

## Entry 13 - 2026-12-12 18:21
- Tool and model: Codex, GPT-6
- Goal: Run final submission check to identify any remaining documentation gaps.
- Prompt (exact): "@submission-check"
- What the agent did: Checked code syntax, git commits, `AGENTS.md`, `README.md`, `docs/TESTS.md`, and `docs/PROMPT_LOG.md`.
- Files changed: None (audit only)
- Result: Identified `README.md` placeholder text and `PROMPT_LOG.md` entry count
- What I checked or changed myself: Reviewed the audit items and prepared fixes for `README.md` and `docs/PROMPT_LOG.md`.
- Commit: Final submission

## Entry 14 - 2026-12-12 18:23
- Tool and model: Manual Documentation Fix (Student)
- Goal: Replace default Recipe Box text in `README.md` with Subject Quiz App documentation.
- Prompt (exact): "Manual update of README.md"
- What the agent did: N/A — Updated by student.
- Files changed: README.md
- Result: Worked
- What I checked or changed myself: Replaced placeholder title and description with project features and run instructions.
- Commit: Final submission

## Entry 15 - 2026-12-12 18:25
- Tool and model: Manual Documentation Fix (Student)
- Goal: Expand `docs/PROMPT_LOG.md` to 15 complete entries without placeholders.
- Prompt (exact): "Manual update of docs/PROMPT_LOG.md"
- What the agent did: N/A — Updated by student.
- Files changed: docs/PROMPT_LOG.md
- Result: Worked
- What I checked or changed myself: Verified all 15 entries are complete, accurate, and contain no `STUDENT TO FILL IN` placeholders.
- Commit: Final submission
