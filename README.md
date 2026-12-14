# Subject Quiz App

A mobile-friendly study app for diploma students. It includes a welcoming sign-in screen, a progress dashboard, student accounts, a question bank, category quizzes, score history, flashcards, missed-question practice, and a visual tutorial.

## Features
- Register and sign in with a student name, email, and password.
- Keep each student's question bank and quiz history in a local SQLite database.
- Search questions and sort quiz categories alphabetically.
- Practise with progress tracking, answer review, retry-missed mode, and flashcards.
- Learn with short notes, worked examples, custom study illustrations, and a self-check.
- Enjoy subtle page transitions powered by a locally stored Anime.js library, with reduced-motion support.

## How to Run
1. Install Node.js v26.11 or later. The app uses Node's built-in SQLite module and does not need npm packages. Node currently labels this module a release candidate.
2. Open a terminal in this project folder.
3. Run `node server.js`.
4. Open `http://127.0.0.1:3000` in a browser.
5. Create an account. New accounts receive 15 sample questions across four categories.

The database is saved to `data/subject-quiz.sqlite` on this computer. Stopping the server signs everyone out; start `node server.js` again and sign in. The local server listens only on this computer. This version does not verify email addresses or send password reset emails. For an internet deployment, use HTTPS, set `SESSION_COOKIE_SECURE=true`, and arrange email delivery, a production database, and a persistent session store first.

## Project files
- `index.html`: page structure and study tutorial content.
- `style.css`: responsive layout and visual design.
- `script.js`: browser interactions and API requests.
- `server.js`: local account, question, and quiz API.
- `vendor/anime.umd.min.js`: local Anime.js animation library; no CDN connection is needed.
