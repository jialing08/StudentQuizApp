# Test Cases: Subject Quiz App - Feature 1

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
