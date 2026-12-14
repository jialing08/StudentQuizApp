
const storageKey = "subjectQuizQuestions";
const choiceLetters = ["A", "B", "C", "D"];
const authPage = document.querySelector("#auth-page");
const appPage = document.querySelector("#app-page");
const loginForm = document.querySelector("#login-form");
const registerForm = document.querySelector("#register-form");
const loginMessage = document.querySelector("#login-message");
const registerMessage = document.querySelector("#register-message");
const welcomeMessage = document.querySelector("#welcome-message");
const questionForm = document.querySelector("#question-form");
const questionList = document.querySelector("#question-list");
const questionCount = document.querySelector("#question-count");
const bankCategoryFilter = document.querySelector("#bank-category-filter");
const questionSearch = document.querySelector("#question-search");
const quizSubject = document.querySelector("#quiz-subject");
const quizForm = document.querySelector("#quiz-form");
const quizQuestionList = document.querySelector("#quiz-question-list");
const quizMessage = document.querySelector("#quiz-message");
const quizAnswerMessage = document.querySelector("#quiz-answer-message");
const quizProgress = document.querySelector("#quiz-progress");
const quizProgressText = document.querySelector("#quiz-progress-text");
const flashcardCategory = document.querySelector("#flashcard-category");
const flashcardQuestion = document.querySelector("#flashcard-question");
const flashcardAnswer = document.querySelector("#flashcard-answer");
const flashcardAnswerText = document.querySelector("#flashcard-answer-text");
const flashcardProgress = document.querySelector("#flashcard-progress");
const flashcardReveal = document.querySelector("#flashcard-reveal");
const deleteConfirmation = document.querySelector("#delete-confirmation");
const confirmationText = document.querySelector("#confirmation-text");
let questions = [];
let activeQuizQuestions = [];
let currentWrongQuestions = [];
let flashcardQuestions = [];
let flashcardIndex = 0;
let activeView = "dashboard";
let quizInProgress = false;
let deleteQuestionId = "";

// Send a request to the app's local server.
async function apiRequest(url, options = {}) {
  const requestOptions = { ...options, credentials: "same-origin", headers: { ...options.headers } };
  if (options.body && typeof options.body !== "string") {
    requestOptions.headers["Content-Type"] = "application/json";
    requestOptions.body = JSON.stringify(options.body);
  }
  const response = await fetch(url, requestOptions);
  const result = await response.json();
  if (!response.ok) throw new Error(result.message || "The request could not be completed.");
  return result;
}

// Show a friendly message inside the page.
function showMessage(element, message, type = "") {
  element.textContent = message;
  element.className = type ? "message " + type : "message";
}

// Show the selected sign-in or registration form.
function showAuthForm(mode) {
  loginForm.hidden = mode !== "login";
  registerForm.hidden = mode !== "register";
  document.querySelector("#show-login").classList.toggle("active", mode === "login");
  document.querySelector("#show-register").classList.toggle("active", mode === "register");
  showMessage(loginMessage, "");
  showMessage(registerMessage, "");
  animateLandingCards();
}

// Animate the welcome and account panels when reduced motion is off.
function animateLandingCards() {
  const animationLibrary = window.anime;
  if (!animationLibrary || !animationLibrary.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  animationLibrary.animate(document.querySelectorAll(".auth-story, .auth-form-panel"), { opacity: [0, 1], y: [12, 0], duration: 420, delay: animationLibrary.stagger(90), ease: "out(3)" });
}

// Show the app and load this student's saved data.
async function showApp(student) {
  authPage.hidden = true;
  appPage.hidden = false;
  welcomeMessage.textContent = "Welcome, " + student.name;
  await importLegacyQuestions();
  await loadStudentData();
  showView("dashboard");
}

// Load the signed-in student's questions and progress.
async function loadStudentData() {
  try {
    const data = await apiRequest("/api/questions");
    questions = data.questions;
    renderQuestionBank();
    renderCategoryMenus();
    updateDashboardQuestions();
    await loadProgress();
  } catch (error) {
    showMessage(loginMessage, error.message, "error");
  }
}

// Move old local questions into the new account once.
async function importLegacyQuestions() {
  const savedQuestions = localStorage.getItem(storageKey);
  if (!savedQuestions) return;
  try {
    const data = await apiRequest("/api/questions/import", { method: "POST", body: { questions: JSON.parse(savedQuestions) } });
    localStorage.removeItem(storageKey);
    questions = data.questions;
  } catch {
    showMessage(loginMessage, "Your older question list could not be imported.", "error");
  }
}

// Check whether the student already has a valid server session.
async function checkSession() {
  try {
    const data = await apiRequest("/api/session");
    if (data.student) await showApp(data.student);
    else showAuthForm("login");
  } catch {
    showAuthForm("login");
    showMessage(loginMessage, "Start the app with node server.js, then refresh this page.", "error");
  }
}

// Sign in with an email and password saved by registration.
async function handleLogin(event) {
  event.preventDefault();
  const formData = new FormData(loginForm);
  try {
    const data = await apiRequest("/api/login", { method: "POST", body: { email: formData.get("email"), password: formData.get("password") } });
    await showApp(data.student);
    loginForm.reset();
  } catch (error) {
    showMessage(loginMessage, error.message, "error");
  }
}

// Register a student account and sign in.
async function handleRegistration(event) {
  event.preventDefault();
  const formData = new FormData(registerForm);
  const password = formData.get("password");
  if (password !== formData.get("confirmPassword")) {
    showMessage(registerMessage, "The passwords do not match.", "error");
    return;
  }
  try {
    const data = await apiRequest("/api/register", { method: "POST", body: { name: formData.get("name"), email: formData.get("email"), password } });
    registerForm.reset();
    await showApp(data.student);
  } catch (error) {
    showMessage(registerMessage, error.message, "error");
  }
}

// Sign out and return to the sign-in page.
async function handleLogout() {
  try {
    await apiRequest("/api/logout", { method: "POST", body: {} });
  } catch {
    // The page still returns to sign-in if the server is unavailable.
  } finally {
    questions = [];
    appPage.hidden = true;
    authPage.hidden = false;
    showAuthForm("login");
  }
}

// Show one app page and update the navigation buttons.
function showView(viewName) {
  if (quizInProgress && viewName !== "take-quiz") return;
  activeView = viewName;
  for (const view of document.querySelectorAll(".app-view")) {
    view.hidden = view.id !== viewName + "-view";
  }
  for (const button of document.querySelectorAll(".nav-button")) {
    const isActive = button.dataset.view === viewName;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-current", isActive ? "page" : "false");
  }
  if (viewName === "flashcards") renderFlashcards();
  animateVisibleCards(viewName);
}

// Add a short entrance to visible cards when motion is allowed.
function animateVisibleCards(viewName) {
  const animationLibrary = window.anime;
  if (!animationLibrary || !animationLibrary.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cards = document.querySelectorAll("#" + viewName + "-view > .card, #" + viewName + "-view > .study-path, #" + viewName + "-view .stat-card, #" + viewName + "-view .dashboard-secondary");
  animationLibrary.animate(cards, { opacity: [0, 1], y: [12, 0], duration: 360, delay: animationLibrary.stagger(65), ease: "out(3)" });
}

// Route a click from the main navigation.
function handleNavigation(event) {
  const button = event.target.closest("[data-view]");
  if (button) showView(button.dataset.view);
}

// Open a page from an overview shortcut.
function handleQuickLink(event) {
  const button = event.target.closest("[data-go-view]");
  if (button) showView(button.dataset.goView);
}

// Sort questions by category while keeping saved order within a category.
function getSortedQuestions(questionList) {
  return [...questionList].sort(compareCategories);
}

// Compare question categories alphabetically.
function compareCategories(first, second) {
  return first.category.localeCompare(second.category);
}

// Render question cards that match the category and search filters.
function renderQuestionBank() {
  const searchText = questionSearch.value.trim().toLowerCase();
  const selectedCategory = bankCategoryFilter.value;
  const visibleQuestions = [];
  for (const question of getSortedQuestions(questions)) {
    const matchesCategory = selectedCategory === "all" || question.category === selectedCategory;
    const matchesText = (question.prompt + " " + question.category).toLowerCase().includes(searchText);
    if (matchesCategory && matchesText) visibleQuestions.push(question);
  }
  questionList.replaceChildren();
  questionCount.textContent = visibleQuestions.length + " / " + questions.length;
  if (!visibleQuestions.length) {
    questionList.append(makeEmptyState(questions.length ? "No questions match these filters." : "Add a question to start your bank."));
    return;
  }
  for (const question of visibleQuestions) questionList.append(createQuestionCard(question, true));
}

// Create a simple empty message card.
function makeEmptyState(message) {
  const emptyMessage = document.createElement("p");
  emptyMessage.className = "empty-state";
  emptyMessage.textContent = message;
  return emptyMessage;
}

// Build a safe question card with its answer choices.
function createQuestionCard(question, showDelete) {
  const card = document.createElement("article");
  card.className = "question-card";
  const category = document.createElement("p");
  category.className = "question-meta";
  category.textContent = question.category;
  const prompt = document.createElement("p");
  prompt.className = "question-prompt";
  prompt.textContent = question.prompt;
  const answers = document.createElement("ul");
  answers.className = "answer-list";
  for (const letter of choiceLetters) answers.append(createAnswerItem(question, letter));
  card.append(category, prompt, answers);
  if (showDelete) card.append(createDeleteButton(question.id));
  return card;
}

// Build one answer row and mark the correct choice.
function createAnswerItem(question, letter) {
  const row = document.createElement("li");
  row.className = letter === question.correctAnswer ? "answer-item correct" : "answer-item";
  const badge = document.createElement("span");
  badge.className = "answer-letter";
  badge.textContent = letter;
  const answerText = document.createElement("span");
  answerText.textContent = question.choices[letter];
  row.append(badge, answerText);
  if (letter === question.correctAnswer) row.append(makeCorrectTag());
  return row;
}

// Label the saved correct answer.
function makeCorrectTag() {
  const tag = document.createElement("span");
  tag.className = "correct-tag";
  tag.textContent = "Correct";
  return tag;
}

// Create the delete button for a question card.
function createDeleteButton(questionId) {
  const button = document.createElement("button");
  button.className = "delete-button";
  button.type = "button";
  button.dataset.questionId = questionId;
  button.textContent = "Delete";
  return button;
}

// Open the on-page delete confirmation for the selected card.
function handleQuestionListClick(event) {
  const button = event.target.closest("[data-question-id]");
  if (button) askToDeleteQuestion(button.dataset.questionId);
}

// Prepare the confirmation panel for one question.
function askToDeleteQuestion(questionId) {
  let question = null;
  for (const item of questions) if (item.id === questionId) question = item;
  if (!question) return;
  deleteQuestionId = questionId;
  confirmationText.textContent = "Delete this " + question.category + " question?";
  deleteConfirmation.hidden = false;
}

// Delete the selected question from the student's account.
async function confirmDeleteQuestion() {
  if (!deleteQuestionId) return;
  try {
    const data = await apiRequest("/api/questions/" + encodeURIComponent(deleteQuestionId), { method: "DELETE" });
    questions = data.questions;
    deleteConfirmation.hidden = true;
    deleteQuestionId = "";
    showMessage(document.querySelector("#bank-message"), "Question deleted.", "success");
    renderQuestionBank();
    renderCategoryMenus();
    updateDashboardQuestions();
  } catch (error) {
    showMessage(document.querySelector("#bank-message"), error.message, "error");
  }
}

// Close the delete confirmation without deleting anything.
function cancelDeleteQuestion() {
  deleteQuestionId = "";
  deleteConfirmation.hidden = true;
}

// Save one complete question to the signed-in student's bank.
async function handleAddQuestion(event) {
  event.preventDefault();
  const formData = new FormData(questionForm);
  const question = {
    category: formData.get("subject").trim(),
    prompt: formData.get("questionText").trim(),
    choices: readChoices(formData),
    correctAnswer: formData.get("correctAnswer")
  };
  if (!isCompleteQuestion(question)) {
    showMessage(document.querySelector("#form-message"), "Please complete every field.", "error");
    return;
  }
  try {
    const data = await apiRequest("/api/questions", { method: "POST", body: question });
    questions = data.questions;
    questionForm.reset();
    showMessage(document.querySelector("#form-message"), "Question added to your bank.", "success");
    renderQuestionBank();
    renderCategoryMenus();
    updateDashboardQuestions();
  } catch (error) {
    showMessage(document.querySelector("#form-message"), error.message, "error");
  }
}

// Read the four answer choices from the question form.
function readChoices(formData) {
  const choices = {};
  for (const letter of choiceLetters) choices[letter] = formData.get("choice" + letter).trim();
  return choices;
}

// Check that the category, prompt, choices, and correct answer are filled.
function isCompleteQuestion(question) {
  if (!question.category || !question.prompt || !question.correctAnswer) return false;
  for (const letter of choiceLetters) if (!question.choices[letter]) return false;
  return true;
}

// Fill the category menus in alphabetical order.
function renderCategoryMenus() {
  const categories = [];
  for (const question of questions) {
    if (!categories.includes(question.category)) categories.push(question.category);
  }
  categories.sort(compareCategoryNames);
  fillCategoryMenu(bankCategoryFilter, "All categories", categories);
  fillCategoryMenu(quizSubject, "All categories", categories);
  fillCategoryMenu(flashcardCategory, "All categories", categories);
}

// Compare two category names alphabetically.
function compareCategoryNames(first, second) {
  return first.localeCompare(second);
}

// Fill a select list while keeping its previous choice.
function fillCategoryMenu(menu, firstLabel, categories) {
  const previousValue = menu.value || "all";
  menu.replaceChildren(new Option(firstLabel, "all"));
  for (const category of categories) menu.add(new Option(category, category));
  menu.value = categories.includes(previousValue) ? previousValue : "all";
}

// Start a quiz for one category or the full question bank.
function startQuiz() {
  const selectedCategory = quizSubject.value;
  const selectedQuestions = [];
  for (const question of questions) {
    if (selectedCategory === "all" || question.category === selectedCategory) selectedQuestions.push(question);
  }
  beginQuiz(getSortedQuestions(selectedQuestions));
}

// Start a quiz using a chosen set of questions.
function beginQuiz(selectedQuestions) {
  if (!selectedQuestions.length) {
    showMessage(quizMessage, "Add questions before starting a quiz.", "error");
    return;
  }
  activeQuizQuestions = selectedQuestions;
  renderQuizQuestions();
  showView("take-quiz");
  quizForm.hidden = false;
  document.querySelector("#quiz-results").hidden = true;
  quizAnswerMessage.textContent = "";
  setQuizInProgress(true);
  updateQuizProgress();
  showMessage(quizMessage, activeQuizQuestions.length + " questions ready.", "success");
}

// Build the current set of multiple-choice questions.
function renderQuizQuestions() {
  quizQuestionList.replaceChildren();
  for (let index = 0; index < activeQuizQuestions.length; index += 1) {
    quizQuestionList.append(createQuizQuestion(activeQuizQuestions[index], index));
  }
}

// Build one accessible multiple-choice question.
function createQuizQuestion(question, index) {
  const fieldset = document.createElement("fieldset");
  fieldset.className = "quiz-question";
  const legend = document.createElement("legend");
  legend.textContent = (index + 1) + ". " + question.prompt;
  fieldset.append(legend);
  for (const letter of choiceLetters) fieldset.append(createQuizOption(question, index, letter));
  return fieldset;
}

// Create one radio option for a quiz question.
function createQuizOption(question, index, letter) {
  const label = document.createElement("label");
  label.className = "quiz-option";
  const input = document.createElement("input");
  input.type = "radio";
  input.name = "question-" + index;
  input.value = letter;
  const text = document.createElement("span");
  text.textContent = letter + ". " + question.choices[letter];
  label.append(input, text);
  return label;
}

// Keep the bank locked while the student is taking a quiz.
function setQuizInProgress(isInProgress) {
  quizInProgress = isInProgress;
  for (const button of document.querySelectorAll(".nav-button")) {
    button.disabled = isInProgress && button.dataset.view !== "take-quiz";
  }
  if (isInProgress) {
    document.querySelector("#question-bank-view").hidden = true;
    deleteConfirmation.hidden = true;
  }
}

// Update the progress bar when an answer changes.
function updateQuizProgress() {
  const answeredCount = quizQuestionList.querySelectorAll("input:checked").length;
  const totalCount = activeQuizQuestions.length;
  const percentage = totalCount ? Math.round((answeredCount / totalCount) * 100) : 0;
  quizProgress.value = percentage;
  quizProgressText.textContent = answeredCount + " of " + totalCount + " answered";
}

// Check all answers and save the quiz attempt on the server.
async function handleQuizSubmit(event) {
  event.preventDefault();
  const answers = [];
  for (let index = 0; index < activeQuizQuestions.length; index += 1) {
    const question = activeQuizQuestions[index];
    const selectedOption = quizForm.querySelector('input[name="question-' + index + '"]:checked');
    answers.push({ questionId: question.id, selectedAnswer: selectedOption ? selectedOption.value : "" });
  }
  if (hasMissingAnswer(answers)) {
    showMessage(quizAnswerMessage, "Please answer every question before submitting.", "error");
    return;
  }
  try {
    const result = await apiRequest("/api/attempts", { method: "POST", body: { answers } });
    showQuizResults(result, answers);
  } catch (error) {
    showMessage(quizAnswerMessage, error.message, "error");
  }
}

// Check whether one or more quiz questions need an answer.
function hasMissingAnswer(answers) {
  for (const answer of answers) if (!answer.selectedAnswer) return true;
  return false;
}

// Show the server score and review each missed answer.
function showQuizResults(result, answers) {
  const resultPanel = document.querySelector("#quiz-results");
  const scoreSummary = document.querySelector("#score-summary");
  const passStatus = document.querySelector("#pass-status");
  scoreSummary.textContent = result.correctCount + "/" + result.totalCount + " correct — " + result.percentage + "%";
  passStatus.textContent = result.passed ? "Pass" : "Not passed";
  passStatus.className = result.passed ? "pass-status" : "pass-status fail";
  currentWrongQuestions = getWrongQuestions(activeQuizQuestions, answers);
  renderAnswerReview(answers);
  document.querySelector("#retry-wrong").hidden = currentWrongQuestions.length === 0;
  quizForm.hidden = true;
  setQuizInProgress(false);
  resultPanel.hidden = false;
  loadProgress();
}

// Find questions the student answered incorrectly.
function getWrongQuestions(quizQuestions, answers) {
  const wrongQuestions = [];
  for (const question of quizQuestions) {
    const answer = findQuestionAnswer(answers, question.id);
    if (answer && answer.selectedAnswer !== question.correctAnswer) wrongQuestions.push(question);
  }
  return wrongQuestions;
}

// Find the selected answer for one question.
function findQuestionAnswer(answers, questionId) {
  for (const answer of answers) if (answer.questionId === questionId) return answer;
  return null;
}

// Render the student's wrong answers in red with correct answers in green.
function renderAnswerReview(answers) {
  const reviewList = document.querySelector("#wrong-answer-list");
  reviewList.replaceChildren();
  for (const question of currentWrongQuestions) {
    const answer = findQuestionAnswer(answers, question.id);
    reviewList.append(createReviewCard(question, answer.selectedAnswer));
  }
  if (!currentWrongQuestions.length) reviewList.append(makeEmptyState("All answers were correct. Nice work!"));
}

// Build a review card showing both answer choices.
function createReviewCard(question, selectedAnswer) {
  const card = document.createElement("article");
  card.className = "question-card";
  const prompt = document.createElement("p");
  prompt.className = "question-prompt";
  prompt.textContent = question.prompt;
  const wrong = document.createElement("p");
  wrong.className = "review-answer wrong";
  wrong.textContent = "Your answer: " + selectedAnswer + ". " + question.choices[selectedAnswer];
  const correct = document.createElement("p");
  correct.className = "review-answer review-correct";
  correct.textContent = "Correct answer: " + question.correctAnswer + ". " + question.choices[question.correctAnswer];
  card.append(prompt, wrong, correct);
  return card;
}

// Start another quiz with only the questions missed last time.
function retryWrongQuestions() {
  beginQuiz(currentWrongQuestions);
}

// Fill the dashboard with recent account progress.
async function loadProgress() {
  try {
    const data = await apiRequest("/api/progress");
    renderProgress(data);
  } catch {
    document.querySelector("#recent-attempts").replaceChildren(makeEmptyState("Progress is unavailable right now."));
  }
}

// Show saved attempt count, best score, and recent quiz dates.
function renderProgress(data) {
  document.querySelector("#dashboard-attempt-count").textContent = data.summary.attempts;
  document.querySelector("#dashboard-best-score").textContent = data.summary.best_percentage + "%";
  const recentList = document.querySelector("#recent-attempts");
  recentList.replaceChildren();
  if (!data.attempts.length) recentList.append(makeEmptyState("Finish a quiz to see your progress here."));
  for (const attempt of data.attempts) recentList.append(createAttemptRow(attempt));
}

// Make a compact line for a past quiz attempt.
function createAttemptRow(attempt) {
  const row = document.createElement("article");
  row.className = "attempt-row";
  const date = document.createElement("span");
  date.textContent = formatDate(attempt.created_at);
  const score = document.createElement("strong");
  score.textContent = attempt.correct_count + "/" + attempt.total_count + " · " + attempt.percentage + "%";
  row.append(date, score);
  return row;
}

// Format a date as DD/MM/YYYY.
function formatDate(dateValue) {
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(dateValue));
}

// Update the question total after bank changes.
function updateDashboardQuestions() {
  document.querySelector("#dashboard-question-count").textContent = questions.length;
}

// Render a flashcard for the current category and index.
function renderFlashcards() {
  const category = flashcardCategory.value;
  const selectedQuestions = [];
  for (const question of questions) {
    if (category === "all" || question.category === category) selectedQuestions.push(question);
  }
  flashcardQuestions = getSortedQuestions(selectedQuestions);
  if (flashcardIndex >= flashcardQuestions.length) flashcardIndex = 0;
  const question = flashcardQuestions[flashcardIndex];
  flashcardAnswer.hidden = true;
  flashcardReveal.textContent = "Show answer";
  if (!question) {
    flashcardQuestion.textContent = "Add questions to build your flashcards.";
    flashcardAnswerText.textContent = "";
    flashcardProgress.textContent = "No cards yet.";
    return;
  }
  flashcardQuestion.textContent = question.prompt;
  document.querySelector("#flashcard-category-label").textContent = question.category;
  flashcardAnswerText.textContent = question.correctAnswer + ". " + question.choices[question.correctAnswer];
  flashcardProgress.textContent = "Card " + (flashcardIndex + 1) + " of " + flashcardQuestions.length;
}

// Show or hide the answer on the current flashcard.
function toggleFlashcardAnswer() {
  flashcardAnswer.hidden = !flashcardAnswer.hidden;
  flashcardReveal.textContent = flashcardAnswer.hidden ? "Show answer" : "Hide answer";
}

// Move to another flashcard in the selected category.
function changeFlashcard(event) {
  const direction = Number(event.currentTarget.dataset.step);
  if (!flashcardQuestions.length) return;
  flashcardIndex = (flashcardIndex + direction + flashcardQuestions.length) % flashcardQuestions.length;
  renderFlashcards();
}

// Open the sign-in form.
function openLoginForm() {
  showAuthForm("login");
}

// Open the registration form.
function openRegistrationForm() {
  showAuthForm("register");
}

// Reset the flashcard set when its category changes.
function changeFlashcardCategory() {
  flashcardIndex = 0;
  renderFlashcards();
}

// Initialize the sign-in page or restore a server session.
async function initializeApp() {
  showAuthForm("login");
  await checkSession();
}

document.querySelector("#show-login").addEventListener("click", openLoginForm);
document.querySelector("#show-register").addEventListener("click", openRegistrationForm);
document.querySelector("#logout-button").addEventListener("click", handleLogout);
document.querySelector(".app-nav").addEventListener("click", handleNavigation);
document.querySelector(".quick-links").addEventListener("click", handleQuickLink);
document.querySelector("#question-form").addEventListener("submit", handleAddQuestion);
document.querySelector("#question-list").addEventListener("click", handleQuestionListClick);
document.querySelector("#confirm-delete").addEventListener("click", confirmDeleteQuestion);
document.querySelector("#cancel-delete").addEventListener("click", cancelDeleteQuestion);
document.querySelector("#bank-category-filter").addEventListener("change", renderQuestionBank);
document.querySelector("#question-search").addEventListener("input", renderQuestionBank);
document.querySelector("#start-quiz").addEventListener("click", startQuiz);
document.querySelector("#quiz-form").addEventListener("change", updateQuizProgress);
document.querySelector("#quiz-form").addEventListener("submit", handleQuizSubmit);
document.querySelector("#retry-wrong").addEventListener("click", retryWrongQuestions);
document.querySelector("#flashcard-category").addEventListener("change", changeFlashcardCategory);
document.querySelector("#flashcard-reveal").addEventListener("click", toggleFlashcardAnswer);
document.querySelector("#flashcard-previous").dataset.step = "-1";
document.querySelector("#flashcard-next").dataset.step = "1";
document.querySelector("#flashcard-previous").addEventListener("click", changeFlashcard);
document.querySelector("#flashcard-next").addEventListener("click", changeFlashcard);
loginForm.addEventListener("submit", handleLogin);
registerForm.addEventListener("submit", handleRegistration);
initializeApp();
