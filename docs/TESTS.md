# Test Cases: Subject Quiz App - Feature 1

## Feature 2 checks

| Test | Steps | Expected result | Result |
| --- | --- | --- | --- |
| Subject quiz | Select Biology and start. | Only Biology questions appear in added order. | Browser check not run |
| All subjects | Select All Subjects and start. | All bank questions appear in added order. | Browser check not run |
| Unanswered question | Start a quiz and submit without choosing all answers. | Submission is blocked with an on-page message. | Browser check not run |
| Score and review | Answer every question and submit. | Quiz closes and score plus wrong-answer review appears. | Browser check not run |
| Refresh | Refresh after submission. | Session result is cleared and saved bank remains. | Browser check not run |
| JavaScript syntax | Run `node --check script.js`. | No syntax errors are reported. | Pass |

## Features 3 and 4 checks

| Test | Steps | Expected result | Result |
| --- | --- | --- | --- |
| Score calculation | Call `showQuizResults` with two questions and one correct answer. | Shows 1/2, 50%, and Pass. | Browser check not run |
| Wrong answer review | Submit one wrong answer using `showQuizResults`. | Question, wrong answer in red, and correct answer in green appear. | Browser check not run |
| Empty review | Submit all correct answers. | No wrong answers message appears. | Browser check not run |
| Refresh | Refresh after results appear. | Results are cleared for the session. | Browser check not run |
| Syntax | Run `node --check script.js`. | No syntax errors. | Pass |

## Checks run

| # | Test | Steps | Expected result | Result | Bug found by |
| --- | --- | --- | --- | --- | --- |
| 1 | JavaScript syntax | Run `node --check script.js`. | No syntax errors are reported. | Pass | Agent |

## Browser checks to run

The browser tool blocked opening the local `file:` page, so these interaction checks were not run yet. Open `index.html` in a browser and check:

| # | Test | Steps | Expected result | Result | Bug found by |
| --- | --- | --- | --- | --- | --- |
| 1 | Sample questions | Clear the app's localStorage key and refresh. | Three sample questions appear in the bank. | Not run | - |
| 2 | Add a question | Fill the subject, question, choices A-D, and correct answer, then add it. | The question appears in the list and a success message is shown. | Not run | - |
| 3 | Empty or whitespace input | Leave a field blank or enter only spaces, then add the question. | An on-page error appears and no question is added. | Not run | - |
| 4 | Delete confirmation | Choose Delete question, cancel, then try again and confirm. | Cancel keeps the question; confirmation removes it from the list. | Not run | - |
| 5 | Saved question refresh | Add a question and refresh the page. | The saved question remains in the bank. | Not run | - |
| 6 | Mobile layout | View the page at 375px wide. | Cards and controls fit the screen without horizontal scrolling. | Not run | - |
