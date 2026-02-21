import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("eduflow.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT CHECK(role IN ('student', 'instructor')) NOT NULL
  );

  CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    thumbnail TEXT,
    category TEXT,
    price_type TEXT CHECK(price_type IN ('free', 'paid')) NOT NULL,
    instructor_id INTEGER NOT NULL,
    FOREIGN KEY (instructor_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS lessons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    content TEXT,
    video_url TEXT,
    order_index INTEGER NOT NULL,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS enrollments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    course_id INTEGER NOT NULL,
    enrolled_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, course_id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (course_id) REFERENCES courses(id)
  );

  CREATE TABLE IF NOT EXISTS progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    lesson_id INTEGER NOT NULL,
    completed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, lesson_id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (lesson_id) REFERENCES lessons(id)
  );
`);

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key";

app.use(express.json());
app.use(cookieParser());

// Auth Middleware
const authenticate = (req: any, res: any, next: any) => {
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ error: "Unauthorized" });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
};

// --- API Routes ---

// Auth
app.post("/api/auth/register", async (req, res) => {
  const { email, password, name, role } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const stmt = db.prepare("INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)");
    const info = stmt.run(email, hashedPassword, name, role);
    const token = jwt.sign({ id: info.lastInsertRowid, email, role, name }, JWT_SECRET);
    res.cookie("token", token, { httpOnly: true, secure: true, sameSite: "none" });
    res.json({ user: { id: info.lastInsertRowid, email, role, name } });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const user: any = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  const token = jwt.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, JWT_SECRET);
  res.cookie("token", token, { httpOnly: true, secure: true, sameSite: "none" });
  res.json({ user: { id: user.id, email: user.email, role: user.role, name: user.name } });
});

app.post("/api/auth/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out" });
});

app.get("/api/auth/me", authenticate, (req: any, res) => {
  res.json({ user: req.user });
});

// Courses
app.get("/api/courses", (req, res) => {
  const courses = db.prepare(`
    SELECT courses.*, users.name as instructor_name 
    FROM courses 
    JOIN users ON courses.instructor_id = users.id
  `).all();
  res.json(courses);
});

app.get("/api/courses/:id", (req, res) => {
  const course = db.prepare(`
    SELECT courses.*, users.name as instructor_name 
    FROM courses 
    JOIN users ON courses.instructor_id = users.id
    WHERE courses.id = ?
  `).get(req.params.id);
  
  if (!course) return res.status(404).json({ error: "Course not found" });
  
  const lessons = db.prepare("SELECT * FROM lessons WHERE course_id = ? ORDER BY order_index ASC").all(req.params.id);
  res.json({ ...course, lessons });
});

// Instructor Routes
app.post("/api/instructor/courses", authenticate, (req: any, res) => {
  if (req.user.role !== "instructor") return res.status(403).json({ error: "Forbidden" });
  const { title, description, thumbnail, category, price_type } = req.body;
  const stmt = db.prepare("INSERT INTO courses (title, description, thumbnail, category, price_type, instructor_id) VALUES (?, ?, ?, ?, ?, ?)");
  const info = stmt.run(title, description, thumbnail, category, price_type, req.user.id);
  res.json({ id: info.lastInsertRowid });
});

app.get("/api/instructor/courses", authenticate, (req: any, res) => {
  if (req.user.role !== "instructor") return res.status(403).json({ error: "Forbidden" });
  const courses = db.prepare(`
    SELECT courses.*, (SELECT COUNT(*) FROM enrollments WHERE course_id = courses.id) as student_count
    FROM courses 
    WHERE instructor_id = ?
  `).all(req.user.id);
  res.json(courses);
});

app.put("/api/instructor/courses/:id", authenticate, (req: any, res) => {
  if (req.user.role !== "instructor") return res.status(403).json({ error: "Forbidden" });
  const { title, description, thumbnail, category, price_type } = req.body;
  const stmt = db.prepare("UPDATE courses SET title = ?, description = ?, thumbnail = ?, category = ?, price_type = ? WHERE id = ? AND instructor_id = ?");
  stmt.run(title, description, thumbnail, category, price_type, req.params.id, req.user.id);
  res.json({ message: "Course updated" });
});

app.delete("/api/instructor/courses/:id", authenticate, (req: any, res) => {
  if (req.user.role !== "instructor") return res.status(403).json({ error: "Forbidden" });
  const stmt = db.prepare("DELETE FROM courses WHERE id = ? AND instructor_id = ?");
  stmt.run(req.params.id, req.user.id);
  res.json({ message: "Course deleted" });
});

app.post("/api/instructor/courses/:id/lessons", authenticate, (req: any, res) => {
  if (req.user.role !== "instructor") return res.status(403).json({ error: "Forbidden" });
  const { title, content, video_url, order_index } = req.body;
  const stmt = db.prepare("INSERT INTO lessons (course_id, title, content, video_url, order_index) VALUES (?, ?, ?, ?, ?)");
  stmt.run(req.params.id, title, content, video_url, order_index);
  res.json({ message: "Lesson added" });
});

// Student Routes
app.post("/api/student/enroll", authenticate, (req: any, res) => {
  const { course_id } = req.body;
  try {
    const stmt = db.prepare("INSERT INTO enrollments (user_id, course_id) VALUES (?, ?)");
    stmt.run(req.user.id, course_id);
    res.json({ message: "Enrolled successfully" });
  } catch (err: any) {
    res.status(400).json({ error: "Already enrolled or error" });
  }
});

app.get("/api/student/my-courses", authenticate, (req: any, res) => {
  const courses = db.prepare(`
    SELECT courses.*, users.name as instructor_name 
    FROM enrollments 
    JOIN courses ON enrollments.course_id = courses.id
    JOIN users ON courses.instructor_id = users.id
    WHERE enrollments.user_id = ?
  `).all(req.user.id);
  res.json(courses);
});

app.get("/api/student/progress/:courseId", authenticate, (req: any, res) => {
  const completed = db.prepare(`
    SELECT lesson_id FROM progress 
    WHERE user_id = ? AND lesson_id IN (SELECT id FROM lessons WHERE course_id = ?)
  `).all(req.user.id, req.params.courseId);
  res.json(completed.map((c: any) => c.lesson_id));
});

app.post("/api/student/progress", authenticate, (req: any, res) => {
  const { lesson_id } = req.body;
  try {
    const stmt = db.prepare("INSERT INTO progress (user_id, lesson_id) VALUES (?, ?)");
    stmt.run(req.user.id, lesson_id);
    res.json({ message: "Progress updated" });
  } catch (err: any) {
    res.status(400).json({ error: "Already completed or error" });
  }
});

// --- Vite Middleware ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
