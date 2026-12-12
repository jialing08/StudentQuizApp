# Project Spec: Subject Quiz App

Student: Fong Jia Ling

## What the app is for
The app helps diploma students practise questions by subject and review their quiz results.

## Features

1. **Question Bank**
   - Students can add and view multiple-choice questions with a subject, question text, four choices (A, B, C, D), and one correct answer. Every field is required.
   - Students can delete questions after an on-page confirmation. The question bank is saved in localStorage and is hidden or disabled while a quiz is in progress.
   - Check: Add a complete question, refresh the page, and confirm it still appears with all its details.
   - Check: Try to save a question with a required field empty, then delete a saved question after confirming; the incomplete question is rejected and the confirmed question is removed.

2. **Take Quiz**
   - Students choose one subject or All Subjects. The quiz includes all available questions in that selection, in the order they were added.
   - Students must answer every question before submitting the quiz.
   - Check: Start a quiz for one subject and for All Subjects; each quiz contains the matching questions in their added order.
   - Check: Try to submit with an unanswered question and confirm submission is blocked; answer all questions and confirm submission is allowed.

3. **Score Calculation**
   - After submission, show the number correct out of the total (for example, 4/5) and the percentage (for example, 80%).
   - A score of 50% or higher is a pass. Results are kept only for the current session.
   - Check: Submit answers with a known number correct and confirm both the fraction and percentage are accurate.
   - Check: Confirm a 50% score passes, a score below 50% does not pass, and refreshing clears the result.

4. **Review Wrong Answers**
   - Students can review each wrong answer with the question, their wrong answer in red, and the correct answer in green. No explanation is shown.
   - Reviews are kept only for the current session.
   - Check: Submit a quiz with at least one wrong answer and confirm the question and both answers appear in the correct colors.
   - Check: Submit a quiz with no wrong answers and confirm there are no wrong answers to review; refresh and confirm the review is cleared.
