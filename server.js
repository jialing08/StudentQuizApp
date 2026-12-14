const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { randomBytes, randomUUID, scryptSync, timingSafeEqual } = require("node:crypto");
const { Database } = require("node:sqlite");

const appFolder = __dirname;
const databaseFolder = path.join(appFolder, "data");
const databasePath = process.env.SUBJECT_QUIZ_DB_PATH || path.join(databaseFolder, "subject-quiz.sqlite");
const port = Number(process.env.PORT) || 3000;
const cookieName = "subject_quiz_session";
const sessionLength = 8 * 60 * 60 * 1000;
const sessionCookieSecure = process.env.SESSION_COOKIE_SECURE === "true";
const activeSessions = new Map();
const loginAttempts = new Map();
const database = openDatabase();

// Open the local SQLite file and create the app's tables.
function openDatabase() {
  fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  const databaseConnection = new Database(databasePath);
  databaseConnection.exec("PRAGMA foreign_keys = ON;");
  createStudentTable(databaseConnection);
  createQuestionTable(databaseConnection);
  createAttemptTable(databaseConnection);
  return databaseConnection;
}

// Create the table that stores student account details.
function createStudentTable(databaseConnection) {
  databaseConnection.exec(`CREATE TABLE IF NOT EXISTS students (
    id TEXT PRIMARY KEY, name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_salt TEXT NOT NULL, password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
  ) STRICT;`);
}

// Create the table that stores questions by student.
function createQuestionTable(databaseConnection) {
  databaseConnection.exec(`CREATE TABLE IF NOT EXISTS questions (
    id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    category TEXT NOT NULL, prompt TEXT NOT NULL,
    choice_a TEXT NOT NULL, choice_b TEXT NOT NULL,
    choice_c TEXT NOT NULL, choice_d TEXT NOT NULL,
    correct_answer TEXT NOT NULL CHECK (correct_answer IN ('A', 'B', 'C', 'D')),
    position INTEGER NOT NULL
  ) STRICT;`);
}

// Create the table that records quiz scores.
function createAttemptTable(databaseConnection) {
  databaseConnection.exec(`CREATE TABLE IF NOT EXISTS attempts (
    id TEXT PRIMARY KEY, student_id TEXT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    correct_count INTEGER NOT NULL, total_count INTEGER NOT NULL,
    percentage INTEGER NOT NULL, created_at TEXT NOT NULL
  ) STRICT;`);
}

// Return starter questions for every new student account.
function getStarterQuestions() {
  return [
    { category: "Biology", prompt: "Which plant part absorbs most water from soil?", choices: { A: "Flower", B: "Root", C: "Stem", D: "Leaf" }, correctAnswer: "B" },
    { category: "Biology", prompt: "What gas do plants take in for photosynthesis?", choices: { A: "Oxygen", B: "Nitrogen", C: "Carbon dioxide", D: "Hydrogen" }, correctAnswer: "C" },
    { category: "Biology", prompt: "Which organ pumps blood around the human body?", choices: { A: "Heart", B: "Lung", C: "Liver", D: "Kidney" }, correctAnswer: "A" },
    { category: "Biology", prompt: "What is the basic unit of life?", choices: { A: "Atom", B: "Tissue", C: "Organ", D: "Cell" }, correctAnswer: "D" },
    { category: "Computer Science", prompt: "Which JavaScript keyword declares a value that can be reassigned?", choices: { A: "const", B: "let", C: "fixed", D: "static" }, correctAnswer: "B" },
    { category: "Computer Science", prompt: "What does HTML mainly describe?", choices: { A: "Web page structure", B: "Network speed", C: "Image size", D: "Computer memory" }, correctAnswer: "A" },
    { category: "Computer Science", prompt: "Which number system uses only 0 and 1?", choices: { A: "Decimal", B: "Roman", C: "Binary", D: "Hexadecimal" }, correctAnswer: "C" },
    { category: "Computer Science", prompt: "What does CSS control on a web page?", choices: { A: "Database rows", B: "Visual style", C: "Passwords", D: "Internet access" }, correctAnswer: "B" },
    { category: "Mathematics", prompt: "What is 12 multiplied by 3?", choices: { A: "24", B: "30", C: "36", D: "42" }, correctAnswer: "C" },
    { category: "Mathematics", prompt: "What is the area of a rectangle 5 cm by 4 cm?", choices: { A: "9 cm²", B: "18 cm²", C: "20 cm²", D: "25 cm²" }, correctAnswer: "C" },
    { category: "Mathematics", prompt: "What is 25% of 80?", choices: { A: "15", B: "20", C: "25", D: "40" }, correctAnswer: "B" },
    { category: "Mathematics", prompt: "Solve: 3x = 21. What is x?", choices: { A: "6", B: "7", C: "8", D: "9" }, correctAnswer: "B" },
    { category: "Study Skills", prompt: "Which action best supports active recall?", choices: { A: "Reread notes without pausing", B: "Highlight every sentence", C: "Try to answer before checking notes", D: "Copy notes word for word" }, correctAnswer: "C" },
    { category: "Study Skills", prompt: "What is a useful first step when reviewing a wrong answer?", choices: { A: "Memorise the letter only", B: "Find the idea you misunderstood", C: "Skip the topic", D: "Change every answer" }, correctAnswer: "B" },
    { category: "Study Skills", prompt: "Which plan is most realistic for a long topic?", choices: { A: "Study it all once at midnight", B: "Break it into short sessions", C: "Avoid practice questions", D: "Wait until exam day" }, correctAnswer: "B" }
  ];
}

// Add one question to the database for a student.
function insertQuestion(studentId, question) {
  const nextPosition = database.prepare("SELECT COALESCE(MAX(position), 0) + 1 AS next_position FROM questions WHERE student_id = ?").get(studentId).next_position;
  const questionId = randomUUID();
  database.prepare(`INSERT INTO questions (id, student_id, category, prompt, choice_a, choice_b, choice_c, choice_d, correct_answer, position)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(questionId, studentId, question.category, question.prompt, question.choices.A, question.choices.B, question.choices.C, question.choices.D, question.correctAnswer, nextPosition);
  return questionId;
}

// Add starter questions to a new account.
function seedQuestions(studentId) {
  for (const question of getStarterQuestions()) insertQuestion(studentId, question);
}

// Turn a database row into the question shape used by the page.
function formatQuestion(row) {
  return {
    id: row.id,
    category: row.category,
    prompt: row.prompt,
    choices: { A: row.choice_a, B: row.choice_b, C: row.choice_c, D: row.choice_d },
    correctAnswer: row.correct_answer
  };
}

// Get one student's question bank in saved order.
function getQuestionsForStudent(studentId) {
  const rows = database.prepare("SELECT * FROM questions WHERE student_id = ? ORDER BY position, id").all(studentId);
  return rows.map(formatQuestion);
}

// Send a JSON response without caching private account data.
function sendJson(response, statusCode, data, headers = {}) {
  response.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers });
  response.end(JSON.stringify(data));
}

// Read and parse a small JSON request body.
async function readJsonBody(request) {
  const chunks = [];
  let byteCount = 0;
  for await (const chunk of request) {
    byteCount += chunk.length;
    if (byteCount > 200000) throw new Error("Request is too large.");
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

// Check that a browser request came from this app's own address.
function isSameOriginRequest(request) {
  const origin = request.headers.origin;
  try { return !origin || new URL(origin).host === request.headers.host; }
  catch { return false; }
}

// Limit repeated sign-up and login attempts from one address.
function isAuthRateLimited(request) {
  const address = request.socket.remoteAddress || "unknown";
  const recentTimes = [];
  for (const time of loginAttempts.get(address) || []) {
    if (Date.now() - time < 15 * 60 * 1000) recentTimes.push(time);
  }
  loginAttempts.set(address, recentTimes);
  if (recentTimes.length >= 8) return true;
  recentTimes.push(Date.now());
  loginAttempts.set(address, recentTimes);
  return false;
}

// Derive a password hash with a random salt.
function hashPassword(password, salt = randomBytes(16).toString("hex")) {
  const hash = scryptSync(password, salt, 64).toString("hex");
  return { salt, hash };
}

// Check a password without comparing strings directly.
function passwordMatches(password, salt, savedHash) {
  const enteredHash = Buffer.from(hashPassword(password, salt).hash, "hex");
  const storedHash = Buffer.from(savedHash, "hex");
  return enteredHash.length === storedHash.length && timingSafeEqual(enteredHash, storedHash);
}

// Read a valid student session from the browser cookie.
function getSignedInStudent(request) {
  const sessionToken = getSessionToken(request);
  if (!sessionToken) return null;
  const session = activeSessions.get(sessionToken);
  if (!session || session.expiresAt < Date.now()) {
    activeSessions.delete(sessionToken);
    return null;
  }
  return database.prepare("SELECT id, name, email FROM students WHERE id = ?").get(session.studentId) || null;
}

// Read the private session token from a request cookie.
function getSessionToken(request) {
  const cookieHeader = request.headers.cookie || "";
  for (const part of cookieHeader.split("; ")) {
    if (part.startsWith(`${cookieName}=`)) return part.split("=")[1];
  }
  return "";
}

// Create a random, short-lived session and set its private cookie.
function startSession(studentId, response) {
  const sessionToken = randomBytes(32).toString("hex");
  activeSessions.set(sessionToken, { studentId, expiresAt: Date.now() + sessionLength });
  const secureFlag = sessionCookieSecure ? "; Secure" : "";
  response.setHeader("Set-Cookie", `${cookieName}=${sessionToken}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800${secureFlag}`);
}

// Remove the student's session and expire the browser cookie.
function endSession(request, response) {
  const sessionToken = getSessionToken(request);
  if (sessionToken) activeSessions.delete(sessionToken);
  response.setHeader("Set-Cookie", `${cookieName}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0${sessionCookieSecure ? "; Secure" : ""}`);
}

// Check new account details before saving them.
function getRegistrationError(data) {
  if (!data || typeof data !== "object") return "Enter your name, email, and password.";
  const name = typeof data.name === "string" ? data.name.trim() : "";
  const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
  const password = typeof data.password === "string" ? data.password : "";
  if (name.length < 2 || name.length > 60) return "Enter a name between 2 and 60 characters.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return "Enter a valid email address.";
  if (password.length < 8 || password.length > 72) return "Use a password between 8 and 72 characters.";
  return "";
}

// Register an account and sign the new student in.
async function registerStudent(request, response) {
  let data;
  try { data = await readJsonBody(request); } catch { sendJson(response, 400, { message: "Please submit valid account details." }); return; }
  const errorMessage = getRegistrationError(data);
  if (errorMessage) { sendJson(response, 400, { message: errorMessage }); return; }
  const saltAndHash = hashPassword(data.password);
  const studentId = randomUUID();
  try {
    database.prepare("INSERT INTO students (id, name, email, password_salt, password_hash, created_at) VALUES (?, ?, ?, ?, ?, ?)")
      .run(studentId, data.name.trim(), data.email.trim().toLowerCase(), saltAndHash.salt, saltAndHash.hash, new Date().toISOString());
  } catch {
    sendJson(response, 409, { message: "An account with that email already exists. Try signing in." });
    return;
  }
  seedQuestions(studentId);
  startSession(studentId, response);
  sendJson(response, 201, { student: { id: studentId, name: data.name.trim(), email: data.email.trim().toLowerCase() } });
}

// Sign in only when the email and password match a saved account.
async function signInStudent(request, response) {
  let data;
  try { data = await readJsonBody(request); } catch { sendJson(response, 400, { message: "Please enter your email and password." }); return; }
  if (!data || typeof data !== "object") { sendJson(response, 400, { message: "Please enter your email and password." }); return; }
  const email = typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
  const password = typeof data.password === "string" ? data.password : "";
  const student = database.prepare("SELECT id, name, email, password_salt, password_hash FROM students WHERE email = ?").get(email);
  const salt = student ? student.password_salt : randomBytes(16).toString("hex");
  const savedHash = student ? student.password_hash : hashPassword("not-the-password", salt).hash;
  const passwordIsValid = password.length <= 72 && passwordMatches(password, salt, savedHash);
  if (!student || !passwordIsValid) { sendJson(response, 401, { message: "Email or password is incorrect." }); return; }
  startSession(student.id, response);
  sendJson(response, 200, { student: { id: student.id, name: student.name, email: student.email } });
}

// Validate question text before it reaches the database.
function getQuestionError(data) {
  if (!data || typeof data !== "object") return "Enter all question details.";
  if (typeof data.category !== "string" || !data.category.trim() || data.category.trim().length > 60) return "Enter a category between 1 and 60 characters.";
  if (typeof data.prompt !== "string" || !data.prompt.trim() || data.prompt.trim().length > 500) return "Enter a question up to 500 characters.";
  if (!data.choices) return "Enter all four answer choices.";
  for (const letter of ["A", "B", "C", "D"]) {
    if (typeof data.choices[letter] !== "string" || !data.choices[letter].trim() || data.choices[letter].trim().length > 200) return "Enter all four answer choices.";
  }
  if (!["A", "B", "C", "D"].includes(data.correctAnswer)) return "Choose the correct answer.";
  return "";
}

// Save a validated question for the signed-in student.
async function addQuestion(request, response, studentId) {
  let question;
  try { question = await readJsonBody(request); } catch { sendJson(response, 400, { message: "Please enter valid question details." }); return; }
  const errorMessage = getQuestionError(question);
  if (errorMessage) { sendJson(response, 400, { message: errorMessage }); return; }
  const duplicate = database.prepare("SELECT id FROM questions WHERE student_id = ? AND lower(prompt) = lower(?)").get(studentId, question.prompt.trim());
  if (duplicate) { sendJson(response, 409, { message: "That question is already in your bank." }); return; }
  insertQuestion(studentId, formatInputQuestion(question));
  sendJson(response, 201, { questions: getQuestionsForStudent(studentId) });
}

// Clean a validated question into the database's field names.
function formatInputQuestion(question) {
  const choices = {};
  for (const letter of ["A", "B", "C", "D"]) choices[letter] = question.choices[letter].trim();
  return { category: question.category.trim(), prompt: question.prompt.trim(), choices, correctAnswer: question.correctAnswer };
}

// Import questions saved by the earlier local-only version of the app.
async function importOldQuestions(request, response, studentId) {
  let data;
  try { data = await readJsonBody(request); } catch { sendJson(response, 400, { message: "Saved questions could not be read." }); return; }
  if (!data || typeof data !== "object") { sendJson(response, 400, { message: "The saved question list is not valid." }); return; }
  if (!Array.isArray(data.questions) || data.questions.length > 100) { sendJson(response, 400, { message: "The saved question list is not valid." }); return; }
  let importedCount = 0;
  for (const oldQuestion of data.questions) {
    if (!oldQuestion || typeof oldQuestion !== "object") continue;
    const question = { category: oldQuestion.subject, prompt: oldQuestion.questionText, choices: oldQuestion.choices, correctAnswer: oldQuestion.correctAnswer };
    if (getQuestionError(question)) continue;
    const duplicate = database.prepare("SELECT id FROM questions WHERE student_id = ? AND lower(prompt) = lower(?)").get(studentId, question.prompt.trim());
    if (!duplicate) { insertQuestion(studentId, formatInputQuestion(question)); importedCount += 1; }
  }
  sendJson(response, 200, { importedCount, questions: getQuestionsForStudent(studentId) });
}

// Remove only a question owned by the signed-in student.
function deleteQuestion(response, studentId, questionId) {
  const result = database.prepare("DELETE FROM questions WHERE id = ? AND student_id = ?").run(questionId, studentId);
  if (!result.changes) { sendJson(response, 404, { message: "Question not found." }); return; }
  sendJson(response, 200, { questions: getQuestionsForStudent(studentId) });
}

// Return saved quiz scores and a few simple learning totals.
function getProgress(response, studentId) {
  const summary = database.prepare("SELECT COUNT(*) AS attempts, COALESCE(MAX(percentage), 0) AS best_percentage, COALESCE(SUM(correct_count), 0) AS correct_answers FROM attempts WHERE student_id = ?").get(studentId);
  const attempts = database.prepare("SELECT id, correct_count, total_count, percentage, created_at FROM attempts WHERE student_id = ? ORDER BY created_at DESC LIMIT 10").all(studentId);
  sendJson(response, 200, { summary, attempts });
}

// Score all answers on the server and save the quiz attempt.
async function saveAttempt(request, response, studentId) {
  let data;
  try { data = await readJsonBody(request); } catch { sendJson(response, 400, { message: "Please submit a valid quiz." }); return; }
  if (!data || typeof data !== "object") { sendJson(response, 400, { message: "Please submit a valid quiz." }); return; }
  if (!Array.isArray(data.answers) || data.answers.length < 1 || data.answers.length > 1000) { sendJson(response, 400, { message: "The quiz answer list is not valid." }); return; }
  let correctCount = 0;
  const seenIds = new Set();
  for (const answer of data.answers) {
    if (!answer || seenIds.has(answer.questionId) || !["A", "B", "C", "D"].includes(answer.selectedAnswer)) { sendJson(response, 400, { message: "Please answer each question once." }); return; }
    const question = database.prepare("SELECT correct_answer FROM questions WHERE id = ? AND student_id = ?").get(answer.questionId, studentId);
    if (!question) { sendJson(response, 400, { message: "A quiz question is no longer available." }); return; }
    seenIds.add(answer.questionId);
    if (answer.selectedAnswer === question.correct_answer) correctCount += 1;
  }
  const percentage = Math.round((correctCount / data.answers.length) * 100);
  database.prepare("INSERT INTO attempts (id, student_id, correct_count, total_count, percentage, created_at) VALUES (?, ?, ?, ?, ?, ?)")
    .run(randomUUID(), studentId, correctCount, data.answers.length, percentage, new Date().toISOString());
  sendJson(response, 201, { correctCount, totalCount: data.answers.length, percentage, passed: percentage >= 50 });
}

// Route account and quiz API requests.
async function handleApiRequest(request, response, url) {
  if (!url.pathname.startsWith("/api/")) return false;
  const route = `${request.method} ${url.pathname}`;
  if (["POST", "DELETE"].includes(request.method) && !isSameOriginRequest(request)) { sendJson(response, 403, { message: "This request was blocked." }); return true; }
  if (["POST /api/register", "POST /api/login"].includes(route) && isAuthRateLimited(request)) { sendJson(response, 429, { message: "Too many tries. Wait 15 minutes, then try again." }); return true; }
  if (route === "POST /api/register") { await registerStudent(request, response); return true; }
  if (route === "POST /api/login") { await signInStudent(request, response); return true; }
  if (route === "GET /api/session") { sendJson(response, 200, { student: getSignedInStudent(request) }); return true; }
  if (route === "POST /api/logout") { endSession(request, response); sendJson(response, 200, { message: "Signed out." }); return true; }
  const student = getSignedInStudent(request);
  if (!student) { sendJson(response, 401, { message: "Please sign in to continue." }); return true; }
  if (route === "GET /api/questions") { sendJson(response, 200, { questions: getQuestionsForStudent(student.id) }); return true; }
  if (route === "POST /api/questions") { await addQuestion(request, response, student.id); return true; }
  if (route === "POST /api/questions/import") { await importOldQuestions(request, response, student.id); return true; }
  if (route === "GET /api/progress") { getProgress(response, student.id); return true; }
  if (route === "POST /api/attempts") { await saveAttempt(request, response, student.id); return true; }
  if (request.method === "DELETE" && url.pathname.startsWith("/api/questions/")) { deleteQuestion(response, student.id, url.pathname.split("/").pop()); return true; }
  sendJson(response, 404, { message: "API route not found." });
  return true;
}

// Add browser security headers to every response.
function addSecurityHeaders(response) {
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("X-Frame-Options", "DENY");
  response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  response.setHeader("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'");
}

// Serve only the app files listed here.
function serveStaticFile(request, response, urlPath) {
  if (request.method !== "GET" && request.method !== "HEAD") { sendJson(response, 405, { message: "Method not allowed." }); return; }
  let requestedPath;
  try { requestedPath = decodeURIComponent(urlPath); } catch { response.writeHead(404); response.end("Not found"); return; }
  const staticFiles = {
    "/": { fileName: "index.html", mimeType: "text/html; charset=utf-8" },
    "/style.css": { fileName: "style.css", mimeType: "text/css; charset=utf-8" },
    "/script.js": { fileName: "script.js", mimeType: "text/javascript; charset=utf-8" },
    "/vendor/anime.umd.min.js": { fileName: path.join("vendor", "anime.umd.min.js"), mimeType: "text/javascript; charset=utf-8" }
  };
  const asset = staticFiles[requestedPath];
  if (!asset) { response.writeHead(404); response.end("Not found"); return; }
  fs.readFile(path.join(appFolder, asset.fileName), makeStaticFileResponse(request, response, asset.mimeType));
}

// Return a callback that sends a static file to the browser.
function makeStaticFileResponse(request, response, mimeType) {
  // Send file bytes or a not-found message.
  return function sendFile(error, content) {
    if (error) { response.writeHead(404); response.end("Not found"); return; }
    response.writeHead(200, { "Content-Type": mimeType, "Cache-Control": "no-cache" });
    response.end(request.method === "HEAD" ? undefined : content);
  };
}

// Send each browser request to the API or a local app file.
async function handleBrowserRequest(request, response) {
  addSecurityHeaders(response);
  try {
    const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);
    if (await handleApiRequest(request, response, url)) return;
    serveStaticFile(request, response, url.pathname);
  } catch (error) {
    console.error("Request failed:", error.message);
    if (!response.headersSent) sendJson(response, 500, { message: "Something went wrong. Please try again." });
    else response.end();
  }
}

const server = http.createServer(handleBrowserRequest);

// Start the server when this file is run from the terminal.
function startServer() {
  server.listen(port, "127.0.0.1", showServerAddress);
}

// Print the local address after the server starts.
function showServerAddress() {
  console.log(`Subject Quiz App is running at http://127.0.0.1:${port}`);
  console.log("Press Ctrl+C to stop the server.");
}

if (require.main === module) startServer();
module.exports = { handleApiRequest };
