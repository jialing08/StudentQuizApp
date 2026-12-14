# Test Cases: Subject Quiz App

## Checks run

| # | Test | Steps | Expected result | Result |
| --- | --- | --- | --- |
| 1 | Browser JavaScript syntax | Run `node --check script.js`. | No syntax errors are reported. | Pass |
| 2 | Server JavaScript syntax | Run `node --check server.js`. | No syntax errors are reported. | Pass |
| 3 | HTML and JavaScript IDs | Compare direct script ID selectors with the page and check for repeated IDs. | All referenced IDs exist and each page ID is unique. | Pass |
| 4 | API logic with temporary SQLite | Register two students, reject invalid and duplicate accounts, reject a wrong password, add/reject questions, grade a quiz, save progress, and sign out. | Cookies are protected, scores are correct, and each student sees only their own records. | Pass |
| 5 | Local animation asset and guide visuals | Confirm the server allowlist includes the local Anime.js asset and the tutorial HTML contains titled, described SVG illustrations. | The animation library is served from the project with no CDN request; illustrations have accessible descriptions. | Pass |

## Browser checks to run

Some browser checks need a signed-in test account. The computer-use helper also failed to capture the current Edge window after one recovery attempt, so the visual checks below remain pending.

| # | Test | Steps | Expected result | Result |
| --- | --- | --- | --- | --- |
| 1 | Sign in and register | Create an account, sign out, sign in with the saved password, then try a wrong password. | Correct details open the app; wrong details show an on-page error. | Pending |
| 2 | Per-student data | Create two accounts and add a question to the first account. | The second account does not see the first account's question or scores. | Pending |
| 3 | Category sorting and search | Open the question bank and quiz category menus; search for a term. | Categories appear alphabetically and matching questions are filtered. | Pending |
| 4 | Quiz start and progress | Start a category quiz and answer some questions. | Questions render, progress updates, and the bank stays locked until submission. | Pending |
| 5 | Score and retry | Submit a mixed-answer quiz and retry missed questions. | Score is accurate, answers use red/green colors, and retry includes only missed questions. | Pending |
| 6 | Progress history | Complete two quizzes and refresh. | Attempt count, best score, and recent history remain correct. | Pending |
| 7 | Flashcards | Choose a category and use previous, reveal, and next. | The selected card and answer update correctly. | Pending |
| 8 | Tutorial visuals and motion | Open the tutorial, review all illustrations, and expand the self-check; repeat with reduced motion enabled. | Illustrations and answer appear, and motion is skipped when reduced motion is requested. | Pending |
| 9 | Mobile layout | Check all pages at 375px wide. | Controls, study illustrations, and diagrams fit without horizontal scrolling. | Pending |
| 10 | Landing and dashboard design | Open the sign-in/registration landing screen and dashboard on desktop and at 375px; check the hero, metric cards, shortcuts, and page transitions. | Content stays readable, buttons remain usable, and animations are subtle or omitted when reduced motion is enabled. | Pending |
