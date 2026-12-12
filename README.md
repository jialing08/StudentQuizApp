# Subject Quiz App

A clean, mobile-friendly web application built with HTML, CSS, and JavaScript to help diploma students create a personal question bank, practice subject-specific quizzes, calculate scores, and review wrong answers.

## Features
- **Question Bank:** Add multiple-choice questions by subject (with required-field and duplicate validation), view saved questions, and delete questions with on-page confirmation. Pre-loads 3 sample questions when `localStorage` is empty.
- **Take Quiz:** Filter questions by subject or practice all subjects at once, with validation preventing submission of unanswered questions.
- **Score Calculation:** Displays the exact correct count, percentage score, and a Pass/Not Passed result based on a 50% threshold (stored in session state).
- **Review Wrong Answers:** Highlights incorrect user choices in red alongside the correct answers in green.

## How to Run
1. Open `index.html` directly in any modern web browser.
2. Add questions to your bank or start a quiz using the pre-loaded sample questions.