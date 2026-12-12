const storageKey = "subjectQuizQuestions";
const choiceLetters = ["A", "B", "C", "D"];
const loginForm = document.querySelector("#login-form");
const loginPage = document.querySelector("#login-page");
const homePage = document.querySelector("#home-page");
const loginMessage = document.querySelector("#login-message");
const welcomeMessage = document.querySelector("#welcome-message");
const questionForm = document.querySelector("#question-form");
const questionList = document.querySelector("#question-list");
const formMessage = document.querySelector("#form-message");
const bankMessage = document.querySelector("#bank-message");
const questionCount = document.querySelector("#question-count");
const deleteConfirmation = document.querySelector("#delete-confirmation");
const confirmationText = document.querySelector("#confirmation-text");
let questions = loadQuestions();
let pendingDeleteId = null;
const resultsCard = document.querySelector("#quiz-results");
const scoreSummary = document.querySelector("#score-summary");
const passStatus = document.querySelector("#pass-status");
const wrongAnswerList = document.querySelector("#wrong-answer-list");
const quizSubject = document.querySelector("#quiz-subject");
const quizMessage = document.querySelector("#quiz-message");
const quizForm = document.querySelector("#quiz-form");
const quizQuestionList = document.querySelector("#quiz-question-list");
const quizAnswerMessage = document.querySelector("#quiz-answer-message");
let activeQuizQuestions = [];

// Load saved questions or add sample questions for a new bank.
function loadQuestions() {
  const savedQuestions = localStorage.getItem(storageKey);
  if (savedQuestions) {
    try {
      const parsedQuestions = JSON.parse(savedQuestions);
      if (Array.isArray(parsedQuestions)) return parsedQuestions;
    } catch {
      localStorage.removeItem(storageKey);
    }
  }
  const sampleQuestions = [
    { id: "sample-1", subject: "Biology", questionText: "Which part of a plant absorbs most water from the soil?", choices: { A: "Flower", B: "Root", C: "Stem", D: "Leaf" }, correctAnswer: "B" },
    { id: "sample-2", subject: "Mathematics", questionText: "What is 12 multiplied by 3?", choices: { A: "24", B: "30", C: "36", D: "42" }, correctAnswer: "C" },
    { id: "sample-3", subject: "Computer Science", questionText: "Which of these is used to store a value in JavaScript?", choices: { A: "variable", B: "browser", C: "pixel", D: "folder" }, correctAnswer: "A" }
  ];
  localStorage.setItem(storageKey, JSON.stringify(sampleQuestions));
  return sampleQuestions;
}

// Save the current question bank in this browser.
function saveQuestions() {
  localStorage.setItem(storageKey, JSON.stringify(questions));
}

// Show a clear success or error message on the page.
function showMessage(element, message, type) {
  element.textContent = message;
  element.className = `message ${type}`;
}

// Create and display the saved question cards.
function renderQuestions() {
  questionList.replaceChildren();
  questionCount.textContent = questions.length;
  if (questions.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "empty-state";
    emptyMessage.textContent = "No questions yet. Add your first question above.";
    questionList.append(emptyMessage);
    return;
  }
  // Add each saved question card to the visible list.
  questions.forEach((question) => questionList.append(createQuestionCard(question)));
}

// Build one question card using text-safe page elements.
function createQuestionCard(question) {
  const card = document.createElement("article");
  card.className = "question-card";
  const subject = document.createElement("p");
  subject.className = "question-meta";
  subject.textContent = question.subject;
  const prompt = document.createElement("p");
  prompt.className = "question-prompt";
  prompt.textContent = question.questionText;
  const answers = document.createElement("ul");
  answers.className = "answer-list";
  // Add each of the four answer choices to the card.
  choiceLetters.forEach((letter) => answers.append(createAnswerItem(question, letter)));
  const deleteButton = document.createElement("button");
  deleteButton.className = "delete-button";
  deleteButton.type = "button";
  deleteButton.textContent = "Delete question";
  // Open the on-page confirmation for this question.
  deleteButton.addEventListener("click", () => askToDeleteQuestion(question.id));
  card.append(subject, prompt, answers, deleteButton);
  return card;
}

// Create one answer row and mark the saved correct option.
function createAnswerItem(question, letter) {
  const item = document.createElement("li");
  item.className = letter === question.correctAnswer ? "answer-item correct" : "answer-item";
  const badge = document.createElement("span");
  badge.className = "answer-letter";
  badge.textContent = letter;
  const answerText = document.createElement("span");
  answerText.textContent = question.choices[letter];
  item.append(badge, answerText);
  if (letter === question.correctAnswer) {
    const correctTag = document.createElement("span");
    correctTag.className = "correct-tag";
    correctTag.textContent = "Correct answer";
    item.append(correctTag);
  }
  return item;
}

// Check the form and add a complete question to the bank.
function handleAddQuestion(event) {
  event.preventDefault();
  const formData = new FormData(questionForm);
  const subject = formData.get("subject").trim();
  const questionText = formData.get("questionText").trim();
  // Read all four choices from the form.
  const choices = Object.fromEntries(choiceLetters.map((letter) => [letter, formData.get(`choice${letter}`).trim()]));
  const correctAnswer = formData.get("correctAnswer");
  // Make sure every choice contains non-space text.
  if (!subject || !questionText || choiceLetters.some((letter) => !choices[letter]) || !correctAnswer) {
    showMessage(formMessage, "Please complete every field before adding the question.", "error");
    return;
  }
  //Written By Me
  const isDuplicate = questions.some(
    (item) => item.questionText.toLowerCase() === questionText.toLowerCase()
  );
  if(isDuplicate){
    showMessage(formMessage,"This question already exists in your bank.","error");
    return;
  }
  
  questions.push({ id: `${Date.now()}-${Math.random().toString(16).slice(2)}`, subject, questionText, choices, correctAnswer });
  saveQuestions();
  renderQuestions();
  renderQuizSubjects();
  questionForm.reset();
  showMessage(formMessage, "Question added to your bank.", "success");
}

// Ask for confirmation before removing a question.
function askToDeleteQuestion(questionId) {
  // Find the question that the student chose to delete.
  const question = questions.find((item) => item.id === questionId);
  if (!question) return;
  pendingDeleteId = questionId;
  confirmationText.textContent = `Delete this ${question.subject} question?`;
  deleteConfirmation.hidden = false;
}

// Remove the question after the student confirms.
function confirmDeleteQuestion() {
  // Keep every question except the one being deleted.
  questions = questions.filter((question) => question.id !== pendingDeleteId);
  pendingDeleteId = null;
  saveQuestions();
  renderQuestions();
  renderQuizSubjects();
  deleteConfirmation.hidden = true;
  showMessage(bankMessage, "Question deleted.", "success");
}

// Close the confirmation without changing the question bank.
function cancelDeleteQuestion() {
  pendingDeleteId = null;
  deleteConfirmation.hidden = true;
}

// Hide the question bank when a quiz is active.
//Error Written By Me
function setQuizInProgress(isQuizInProgress) {
  if (isQuizInProgress){
    pendingDeleteId = null;
    deleteConfirmation.hidden = true;
  }
  document.querySelector("#question-bank").hidden = isQuizInProgress;
  document.querySelector("#.bank-card").hidden = isQuizInProgress;
}

// Fill the subject menu using subjects in the question bank.
function renderQuizSubjects() {
  quizSubject.replaceChildren(new Option("All Subjects", "all"));
  [...new Set(questions.map((question) => question.subject))].forEach((subject) => quizSubject.add(new Option(subject, subject)));
}

// Start a quiz with questions for the chosen subject.
function startQuiz() {
  activeQuizQuestions = questions.filter((question) => quizSubject.value === "all" || question.subject === quizSubject.value);
  if (!activeQuizQuestions.length) {
    showMessage(quizMessage, "There are no questions for this selection yet.", "error");
    return;
  }
  quizQuestionList.replaceChildren(...activeQuizQuestions.map((question, index) => createQuizQuestion(question, index)));
  quizForm.hidden = false;
  resultsCard.hidden = true;
  quizAnswerMessage.textContent = "";
  setQuizInProgress(true);
  showMessage(quizMessage, `${activeQuizQuestions.length} questions ready.`, "success");
}

// Build a multiple-choice question for the active quiz.
function createQuizQuestion(question, index) {
  const fieldset = document.createElement("fieldset");
  fieldset.className = "quiz-question";
  const legend = document.createElement("legend");
  legend.textContent = `${index + 1}. ${question.questionText}`;
  fieldset.append(legend);
  choiceLetters.forEach((letter) => {
    const label = document.createElement("label");
    label.className = "quiz-option";
    const input = document.createElement("input");
    input.type = "radio";
    input.name = `question-${index}`;
    input.value = letter;
    const text = document.createElement("span");
    text.textContent = `${letter}. ${question.choices[letter]}`;
    label.append(input, text);
    fieldset.append(label);
  });
  return fieldset;
}

// Check every quiz answer before showing the score and review.
function submitQuiz(event) {
  event.preventDefault();
  const userAnswers = activeQuizQuestions.map((question, index) => quizForm.elements[`question-${index}`].value);
  if (userAnswers.some((answer) => !answer)) {
    showMessage(quizAnswerMessage, "Please answer every question before submitting.", "error");
    return;
  }
  showQuizResults(activeQuizQuestions, userAnswers);
  quizForm.hidden = true;
  setQuizInProgress(false);
  resultsCard.scrollIntoView({ behavior: "smooth", block: "start" });
}

// Show the score and list any answers the student got wrong.
function showQuizResults(quizQuestions, userAnswers) {
  const correctCount = quizQuestions.filter((question, index) => userAnswers[index] === question.correctAnswer).length;
  const percentage = quizQuestions.length ? Math.round((correctCount / quizQuestions.length) * 100) : 0;
  scoreSummary.textContent = `${correctCount}/${quizQuestions.length} correct — ${percentage}%`;
  const passed = percentage >= 50;
  passStatus.textContent = passed ? "Pass" : "Not passed";
  passStatus.className = passed ? "pass-status" : "pass-status fail";
  wrongAnswerList.replaceChildren();
  quizQuestions.forEach((question, index) => {
    if (userAnswers[index] !== question.correctAnswer) wrongAnswerList.append(createReviewCard(question, userAnswers[index]));
  });
  if (!wrongAnswerList.childElementCount) {
    const message = document.createElement("p");
    message.className = "empty-state";
    message.textContent = "No wrong answers to review.";
    wrongAnswerList.append(message);
  }
  resultsCard.hidden = false;
}

// Build a card showing the student's answer and the correct answer.
function createReviewCard(question, userAnswer) {
  const card = document.createElement("article");
  card.className = "question-card";
  const prompt = document.createElement("p");
  prompt.className = "question-prompt";
  prompt.textContent = question.questionText;
  const answers = document.createElement("ul");
  answers.className = "answer-list";
  [userAnswer, question.correctAnswer].forEach((letter, index) => {
    const row = document.createElement("li");
    row.className = index === 0 ? "answer-item wrong" : "answer-item review-correct";
    row.textContent = `${index === 0 ? "Your answer" : "Correct answer"}: ${letter}. ${question.choices[letter]}`;
    answers.append(row);
  });
  card.append(prompt, answers);
  return card;
}

// Check the login fields and open the homepage for the student.
function handleLogin(event) {
  event.preventDefault();
  const studentName = loginForm.elements.studentName.value.trim();
  const password = loginForm.elements.password.value;
  if (!studentName || password.trim().length < 6) {
    showMessage(loginMessage, "Enter your name and a password with at least 6 characters.", "error");
    return;
  }
  welcomeMessage.textContent = `Welcome, ${studentName}`;
  loginPage.hidden = true;
  homePage.hidden = false;
}

// Return to the login page and clear the login fields.
function handleLogout() {
  loginForm.reset();
  loginMessage.textContent = "";
  loginPage.hidden = false;
  homePage.hidden = true;
}

questionForm.addEventListener("submit", handleAddQuestion);
document.querySelector("#confirm-delete").addEventListener("click", confirmDeleteQuestion);
document.querySelector("#cancel-delete").addEventListener("click", cancelDeleteQuestion);
window.setQuizInProgress = setQuizInProgress;
window.showQuizResults = showQuizResults;
document.querySelector("#start-quiz").addEventListener("click", startQuiz);
quizForm.addEventListener("submit", submitQuiz);
loginForm.addEventListener("submit", handleLogin);
document.querySelector("#logout-button").addEventListener("click", handleLogout);
renderQuestions();
renderQuizSubjects();
