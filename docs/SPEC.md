# Project Spec: Subject Quiz App

Student: Fong Jia Ling

## What the app is for
The app gives diploma students a private study account, organised questions, practice quizzes, flashcards, and short lessons. This version runs on one computer with a local Node.js server and database.

## Features

1. **Question Bank**
   - Students can add, view, search, filter, and delete multiple-choice questions. Each question has a category, text, four choices, and a correct answer.
   - Questions are saved in the local SQLite database for the signed-in student. New accounts receive 15 starter questions across four categories.
   - Check: Add a question, refresh, sign out, and sign back in; confirm the question remains in that student's bank.
   - Check: Search and filter questions, try an empty field and a duplicate question, then cancel and confirm a deletion; verify each result on the page.

2. **Score Calculation**
   - After submission, show the number correct out of the total (for example, 4/5) and the percentage (for example, 80%).
   - A score of 50% or higher is a pass. Quiz attempts are saved for the signed-in student and shown on the overview page.
   - Check: Submit a quiz with a known number correct and confirm both the fraction and percentage are accurate.
   - Check: Confirm a 50% score passes, a score below 50% does not pass, and the attempt appears in recent practice after refresh.

3. **Take Quiz**
   - Students choose one category or All Categories. Categories are sorted alphabetically; questions stay in saved order within each category.
   - A progress bar tracks answered questions. Students must answer every question before submitting. The question bank stays unavailable during a quiz.
   - Check: Start quizzes for one category and all categories; confirm categories are sorted and questions remain in saved order within each category.
   - Check: Confirm progress changes as answers are selected and submission is blocked until every question has an answer.

4. **Review Wrong Answers**
   - Students can review each wrong answer with the question, their wrong answer in red, and the correct answer in green. No explanation is shown.
   - Students can retry missed questions. Reviews appear with the result after each attempt.
   - Check: Submit a quiz with a wrong answer and confirm both answers appear in the correct colors; retry and answer it correctly.
   - Check: Submit a quiz with no wrong answers and confirm a positive all-correct message appears.

5. **Student Accounts**
   - Students register with a name, email, and password, then sign in using the registered email and password. Duplicate emails and invalid details are rejected.
   - Passwords are stored as salted hashes by the local server. Sessions use HTTP-only cookies and the app separates questions and progress by student.
   - The landing screen introduces the study app and presents sign-in and registration in a clear, responsive layout.
   - Check: Register, sign out, sign in with the right password, and confirm an incorrect password is rejected.
   - Check: Create two accounts and confirm each account sees only its own question bank and quiz history.

6. **Study Tutorial**
   - A tutorial page teaches active recall and reviewing mistakes through concise notes, a worked biology example, clear inline illustrations, and a self-check.
   - The guide includes a student-study illustration, a learn/practise/review path, a photosynthesis diagram, and a visual wrong-answer review flow. Illustrations are built into the page and work offline.
   - Subtle card entrance motion uses the locally stored Anime.js library and is skipped when reduced motion is enabled.
   - Check: Open the tutorial at desktop and 375px mobile widths; confirm illustrations, notes, and cards fit without horizontal scrolling.
   - Check: Expand the self-check and confirm its answer appears; turn on reduced motion and confirm the page remains usable without entrance animation.

7. **Flashcards and Progress**
   - Students can choose a category, reveal a question's correct answer, and move between flashcards.
   - The overview shows a study-session introduction, question count, attempt count, personal best, recent attempts with DD/MM/YYYY dates, and shortcuts to the tutorial and flashcards.
   - Anime.js adds subtle entrance motion on the landing screen and dashboard while respecting reduced-motion settings.
   - Check: Use previous, reveal, and next controls across multiple cards and categories.
   - Check: Complete two quizzes, refresh, and confirm the attempt count, best score, and recent history remain correct.

## Technical notes
- The app uses plain HTML, CSS, JavaScript, and a Node.js server with the built-in SQLite module. Anime.js 5.0.1 is stored locally in `vendor/` for page motion; there are no runtime CDN requests.
- The server is configured for use on the same computer. Public deployment needs HTTPS, secure cookie configuration, and a production database and session store.
