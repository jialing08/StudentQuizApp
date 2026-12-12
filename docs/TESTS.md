# Test Cases: Subject Quiz App

## Login checks

| Test | Steps | Expected result | Result |
| --- | --- | --- | --- |
| Valid login | Enter a student name and a password of 6 or more characters. | Homepage opens and shows “Welcome, (Name)”. | Browser check pending |
| Empty fields | Submit with name or password missing. | Login is blocked with a friendly on-page message. | Browser check pending |
| Short password | Enter a password shorter than 6 characters. | Login is blocked with a friendly on-page message. | Browser check pending |
| Logout | Log in and click Logout. | Homepage hides and login form returns. | Browser check pending |
| Refresh | Log in and refresh the page. | Login is required again; question bank stays saved. | Browser check pending |

## Feature 2 checks

| Test | Steps | Expected result | Result |
| --- | --- | --- | --- |
| Subject quiz | Select Biology and start. | Only Biology questions appear in added order. | Pass |
| All subjects | Select All Subjects and start. | All bank questions appear in added order. | Pass |
| Unanswered question | Start a quiz and submit without choosing all answers. | Submission is blocked with an on-page message. | Pass |
| Score and review | Answer every question and submit. | Quiz closes and score plus wrong-answer review appears. | Pass |
| Refresh | Refresh after submission. | Session result is cleared and saved bank remains. | Pass |
| JavaScript syntax | Run `node --check script.js`. | No syntax errors are reported. | Pass |

## Features 3 and 4 checks

| Test | Steps | Expected result | Result |
| --- | --- | --- | --- |
| Score calculation | Submit a quiz with two questions and one correct answer. | Shows 1/2, 50%, and Pass. | Pass |
| Wrong answer review | Submit one wrong answer in a quiz. | Question, wrong answer in red, and correct answer in green appear. | Pass |
| Empty review | Submit all correct answers. | No wrong answers message appears. | Pass |
| Refresh | Refresh after results appear. | Results are cleared for the session. | Pass |
| Syntax | Run `node --check script.js`. | No syntax errors. | Pass |

## Checks run

| # | Test | Steps | Expected result | Result | Bug found by |
| --- | --- | --- | --- | --- | --- |
| 1 | JavaScript syntax | Run `node --check script.js`. | No syntax errors are reported. | Pass | Agent |
| 2 | Quiz visibility on Start | Click Start Quiz in browser. | Quiz questions appear without hiding the quiz card. | Pass | Student (fixed `setQuizInProgress`) |
| 3 | Quiz fieldset layout | View active quiz questions in browser. | Question legend sits inside the card border cleanly. | Pass | Student (fixed in `style.css`) |

## Browser checks run

| # | Test | Steps | Expected result | Result | Bug found by |
| --- | --- | --- | --- | --- | --- |
| 1 | Sample questions | Clear the app's localStorage key and refresh. | Three sample questions appear in the bank. | Pass | - |
| 2 | Add a question | Fill the subject, question, choices A-D, and correct answer, then add it. | The question appears in the list and a success message is shown. | Pass | - |
| 3 | Duplicate question check | Add a question with text that already exists. | An on-page error appears and no duplicate is added. | Pass | Student (typo `ite` fixed) |
| 4 | Empty or whitespace input | Leave a field blank or enter only spaces, then add the question. | An on-page error appears and no question is added. | Pass | - |
| 5 | Delete confirmation | Choose Delete question, cancel, then try again and confirm. | Cancel keeps the question; confirmation removes it from the list. | Pass | - |
| 6 | Saved question refresh | Add a question and refresh the page. | The saved question remains in the bank. | Pass | - |
| 7 | Mobile layout | View the page at 375px wide. | Cards and controls fit the screen without horizontal scrolling. | Pass | - |
| 8 | Laptop layout | View the page on a 1280px laptop screen. | Cards stay cleanly centered with balanced spacing and no layout breakage. | Pass | - |
