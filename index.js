const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(".")); // serve frontend

const db = new sqlite3.Database("library.db");

// CREATE TABLES + DEFAULT USER
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users(
      id INTEGER PRIMARY KEY,
      username TEXT,
      password TEXT
    )
  `);

  // Force insert fresh user (no IGNORE)
  db.run("DELETE FROM users"); 
  db.run("INSERT INTO users(username, password) VALUES (?,?)", ["payal", "123"]);

  db.run(`
    CREATE TABLE IF NOT EXISTS students(
      id INTEGER PRIMARY KEY,
      name TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS books(
      id INTEGER PRIMARY KEY,
      title TEXT
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS issues(
      id INTEGER PRIMARY KEY,
      student_id INTEGER,
      book_id INTEGER,
      issue_date TEXT,
      return_date TEXT
    )
  `);
});

// LOGIN
app.post("/login", (req, res) => {
  let { username, password } = req.body;

  username = username.trim();
  password = password.trim();

  console.log("Login attempt:", username, password);

  db.get(
    "SELECT * FROM users WHERE username=? AND password=?",
    [username, password],
    (err, row) => {
      if (err) {
        console.log(err);
        return res.json({ success: false });
      }

      if (row) {
        console.log("Login success ✅");
        res.json({ success: true });
      } else {
        console.log("Login failed ❌");
        res.json({ success: false });
      }
    }
  );
});

// ADD STUDENT
app.post("/addStudent", (req, res) => {
  db.run("INSERT INTO students(name) VALUES(?)", [req.body.name], function(err) {
    if (err) return res.json({ success: false });
    res.json({ success: true, id: this.lastID });
  });
});

// ADD BOOK
app.post("/addBook", (req, res) => {
  db.run("INSERT INTO books(title) VALUES(?)", [req.body.title], function(err) {
    if (err) return res.json({ success: false });
    res.json({ success: true, id: this.lastID });
  });
});

// ISSUE BOOK
app.post("/issueBook", (req, res) => {
  const { student_id, book_id } = req.body;

  db.run(
    "INSERT INTO issues(student_id, book_id, issue_date) VALUES(?,?,date('now'))",
    [student_id, book_id],
    function(err) {
      if (err) return res.json({ success: false });
      res.json({ success: true });
    }
  );
});

// RETURN BOOK
app.post("/returnBook", (req, res) => {
  db.run(
    "UPDATE issues SET return_date=date('now') WHERE id=?",
    [req.body.issue_id],
    function(err) {
      if (err) return res.json({ success: false });
      res.json({ success: true });
    }
  );
});

// DASHBOARD
app.get("/dashboard", (req, res) => {
  let data = {};

  db.get("SELECT COUNT(*) as total FROM students", [], (e, r) => {
    data.students = r.total;

    db.get("SELECT COUNT(*) as total FROM books", [], (e, r) => {
      data.books = r.total;

      db.get(
        "SELECT COUNT(*) as total FROM issues WHERE return_date IS NULL",
        [],
        (e, r) => {
          data.issued = r.total;
          data.available = data.books - data.issued;
          res.json(data);
        }
      );
    });
  });
});

// GET STUDENTS
app.get("/students", (req, res) => {
  db.all("SELECT * FROM students ORDER BY id DESC", [], (err, rows) => {
    res.json(rows);
  });
});

// GET BOOKS
app.get("/books", (req, res) => {
  db.all("SELECT * FROM books ORDER BY id DESC", [], (err, rows) => {
    res.json(rows);
  });
});

// GET ISSUES
app.get("/issues", (req, res) => {
  db.all(`
    SELECT i.id, s.name, b.title, i.issue_date, i.return_date
    FROM issues i
    JOIN students s ON i.student_id = s.id
    JOIN books b ON i.book_id = b.id
    ORDER BY i.id DESC
  `, [], (err, rows) => {
    res.json(rows);
  });
});

// START SERVER
const PORT = 3000;
app.listen(PORT, () => {
  console.log("Server running on http://localhost:3000");
});