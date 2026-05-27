// LOGIN
function login() {
  let username = document.getElementById("user").value;
  let password = document.getElementById("pass").value;

  if (username === "" || password === "") {
    alert("Enter username & password");
    return;
  }

  let btn = document.querySelector("button");
  btn.innerText = "Logging in...";
  btn.disabled = true;

  fetch("/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  })
  .then(r => r.json())
  .then(d => {
    if (d.success) {
      document.getElementById("loginPage").style.display = "none";

      let dash = document.getElementById("dashboard");
      dash.style.display = "flex";

      showDashboard(); // 🔥 IMPORTANT
    } else {
      alert("Invalid credentials ❌");
      btn.innerText = "Login";
      btn.disabled = false;
    }
  })
  .catch(() => {
    alert("Server error ❌");
    btn.innerText = "Login";
    btn.disabled = false;
  });
}


// SIDEBAR
function toggleSidebar() {
  document.querySelector(".sidebar").classList.toggle("open");
}


// HIDE ALL SECTIONS
function hideAll() {
  document.querySelector(".hero").style.display = "none";
  document.querySelector(".cards").style.display = "none";
  document.getElementById("recentTxBox").style.display = "none";
  document.getElementById("booksSection").style.display = "none";
  document.getElementById("membersSection").style.display = "none";
  document.getElementById("transactionSection").style.display = "none";
}


// DASHBOARD
function showDashboard() {
  hideAll();
  document.querySelector(".hero").style.display = "flex";
  document.querySelector(".cards").style.display = "flex";
  document.getElementById("recentTxBox").style.display = "block";
  document.getElementById("pageTitle").innerText = "Dashboard";

  loadDashboard();
}

function loadDashboard() {
  fetch("/dashboard")
  .then(r => r.json())
  .then(d => {
    document.getElementById("totalBooks").innerText = d.books;
    document.getElementById("availableBooks").innerText = d.available;
    document.getElementById("issuedBooks").innerText = d.issued;
    document.getElementById("totalMembers").innerText = d.students;

    loadTransactions();
  })
  .catch(() => alert("Server not responding ❌"));
}


// BOOKS
function showBooks() {
  hideAll();
  document.getElementById("booksSection").style.display = "block";
  document.getElementById("pageTitle").innerText = "Books";
  loadBooks();
}

function loadBooks() {
  fetch("/books")
  .then(r => r.json())
  .then(data => {
    let table = document.getElementById("booksTable");

    if (data.length === 0) {
      table.innerHTML = `<tr><td colspan="2">No books found</td></tr>`;
      return;
    }

    table.innerHTML = data.map(b => `
      <tr>
        <td>${b.id}</td>
        <td>${b.title}</td>
      </tr>
    `).join("");
  });
}

function addBook() {
  let title = document.getElementById("bookTitle").value;

  if (!title) return alert("Enter book title");

  fetch("/addBook", {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({ title })
  })
  .then(() => {
    document.getElementById("bookTitle").value = "";
    loadBooks();
  });
}


// MEMBERS
function showMembers() {
  hideAll();
  document.getElementById("membersSection").style.display = "block";
  document.getElementById("pageTitle").innerText = "Members";
  loadMembers();
}

function loadMembers() {
  fetch("/students")
  .then(r => r.json())
  .then(data => {
    let table = document.getElementById("membersTable");

    if (data.length === 0) {
      table.innerHTML = `<tr><td colspan="2">No members found</td></tr>`;
      return;
    }

    table.innerHTML = data.map(m => `
      <tr>
        <td>${m.id}</td>
        <td>${m.name}</td>
      </tr>
    `).join("");
  });
}

function addMember() {
  let name = document.getElementById("memberName").value;

  if (!name) return alert("Enter member name");

  fetch("/addStudent", {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({ name })
  })
  .then(() => {
    document.getElementById("memberName").value = "";
    loadMembers();
  });
}


// TRANSACTIONS
function showTransactions() {
  hideAll();
  document.getElementById("transactionSection").style.display = "block";
  document.getElementById("pageTitle").innerText = "Transactions";
  loadIssues();
}

function loadTransactions() {
  fetch("/issues")
  .then(r => r.json())
  .then(data => {
    let table = document.getElementById("tableData");

    table.innerHTML = data.map(t => `
      <tr>
        <td>${t.name}</td>
        <td>${t.title}</td>
        <td>${t.issue_date}</td>
        <td>${t.return_date ? "Returned" : "Pending"}</td>
      </tr>
    `).join("");
  });
}

function loadIssues() {
  fetch("/issues")
  .then(r => r.json())
  .then(data => {
    let table = document.getElementById("issuesTable");

    table.innerHTML = data.map(t => `
      <tr>
        <td>${t.id}</td>
        <td>${t.name}</td>
        <td>${t.title}</td>
        <td>${t.issue_date}</td>
        <td>${t.return_date ? "Returned" : "Pending"}</td>
        <td>
          ${!t.return_date ? `<button onclick="returnBook(${t.id})">Return</button>` : ""}
        </td>
      </tr>
    `).join("");
  });
}

function issueBook() {
  let student_id = document.getElementById("sid").value;
  let book_id = document.getElementById("bid").value;

  if (!student_id || !book_id) return alert("Enter both IDs");

  fetch("/issueBook", {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({ student_id, book_id })
  })
  .then(() => loadIssues());
}

function returnBook(id) {
  fetch("/returnBook", {
    method: "POST",
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({ issue_id: id })
  })
  .then(() => loadIssues());
}


// DARK MODE
function toggleDarkMode() {
  document.body.classList.toggle("dark");
}