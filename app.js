// BrainBuzz Frontend (DB + JWT Integrated Version)
// ================================================
// This file replaces ALL localStorage-based user/login/profile/attempt logic
// with full MongoDB + JWT backend connections.
// ---------------------------------------------------------------
// BACKEND API BASE URL (Change to your Render URL after deploy)
// ---------------------------------------------------------------
const API_BASE = "http://localhost:5000"; // CHANGE TO Render URL when deployed
let AUTH_TOKEN = localStorage.getItem("bb_jwt") || null;

function setToken(t) {
  AUTH_TOKEN = t;
  localStorage.setItem("bb_jwt", t);
}

function clearToken() {
  AUTH_TOKEN = null;
  localStorage.removeItem("bb_jwt");
}

function isLoggedIn() {
  return !!AUTH_TOKEN;
}

function authHeaders() {
  return AUTH_TOKEN ? { Authorization: `Bearer ${AUTH_TOKEN}` } : {};
}

/* ===================== Floating Starfield (same as before) ===================== */
(function () {
  const c = document.getElementById("starfieldCanvas");
  if (!c) return;
  const ctx = c.getContext("2d");
  let w, h, stars = [];

  function resize() {
    w = c.width = innerWidth;
    h = c.height = innerHeight;
    init();
  }

  function init() {
    stars = [];
    const count = Math.round((w * h) / 12000) + 180;
    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        z: Math.random() * 0.8 + 0.2,
        r: Math.random() * 1.6 + 0.2,
        vx: (Math.random() - 0.5) * 0.15,
        vy: (Math.random() - 0.5) * 0.15,
        tw: Math.random() * Math.PI * 2,
      });
    }
  }

  function tick() {
    ctx.clearRect(0, 0, w, h);

    const g = ctx.createRadialGradient(
      w * 0.15,
      h * 0.15,
      0,
      w * 0.6,
      h * 0.6,
      Math.max(w, h)
    );
    g.addColorStop(0, "rgba(56,189,248,0.03)");
    g.addColorStop(1, "rgba(236,72,153,0.00)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    for (const s of stars) {
      s.x += s.vx * s.z;
      s.y += s.vy * s.z;

      if (s.x < 0) s.x = w;
      if (s.x > w) s.x = 0;
      if (s.y < 0) s.y = h;
      if (s.y > h) s.y = 0;

      s.tw += 0.02 + 0.02 * Math.random();
      const a = 0.35 + 0.45 * Math.abs(Math.sin(s.tw));

      ctx.beginPath();
      ctx.fillStyle = `rgba(255,255,255,${a * s.z})`;
      ctx.arc(s.x, s.y, s.r * s.z, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(tick);
  }

  addEventListener("resize", resize);
  resize();
  tick();
})();

/* ===================== ROUTING ===================== */
const sections = [
  "home","features","about","contact","subjectChooser","loginPage","signupPage",
  "profile","quiz","dashboard","leaderboard","rights"
];

function show(id) {
  sections.forEach(s => {
    const el = document.getElementById(s);
    if (el) el.classList.add("hidden");
  });

  const t = document.getElementById(id);
  if (t) t.classList.remove("hidden");

  document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
  document.querySelectorAll(`.nav-btn[data-target="${id}"]`).forEach(b => b.classList.add("active"));

  scrollTo({ top: 0, behavior: "smooth" });
}

/* Logo */
const logoBtn = document.getElementById("logoBtn");
if (logoBtn) logoBtn.onclick = () => show("home");

/* Navigation */
document.querySelectorAll(".toFeatures").forEach(b => b.onclick = () => show("features"));
document.querySelectorAll(".nav-btn").forEach(b => {
  if (b.dataset.target) b.onclick = () => show(b.dataset.target);
});

/* CTA */
const startCTA = document.getElementById("startCTA");
if (startCTA) startCTA.onclick = () => {
  if (isLoggedIn()) show("subjectChooser");
  else show("loginPage");
};

/* ===================== Footer ===================== */
const openPrivacy = document.getElementById("openPrivacy");
if (openPrivacy) openPrivacy.onclick = e => {
  e.preventDefault();
  document.getElementById("privacyModal").style.display = "flex";
};

const closePrivacy = document.getElementById("closePrivacy");
if (closePrivacy) closePrivacy.onclick = () => {
  document.getElementById("privacyModal").style.display = "none";
};

const openRights = document.getElementById("openRights");
if (openRights) openRights.onclick = e => {
  e.preventDefault();
  show("rights");
};

/* Year */
const yr = document.getElementById("yr");
if (yr) yr.textContent = new Date().getFullYear();

/* Logo */
const logoImg = document.getElementById("logoImg");
if (logoImg) logoImg.src = "assets/logo.jpg";

/* ===================== AVATAR ===================== */
function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h) + s.charCodeAt(i);
  return Math.abs(h);
}

function cartoonAvatar(username) {
  const h = hashStr(username || "guest");
  const C = document.createElement("canvas");
  C.width = 200;
  C.height = 200;
  const ctx = C.getContext("2d");

  ctx.clearRect(0, 0, 200, 200);

  const bgHue = 28 + (h % 6);
  ctx.fillStyle = `hsl(${bgHue},95%,55%)`;
  ctx.beginPath();
  ctx.arc(100, 100, 95, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffe1c4";
  ctx.beginPath();
  ctx.ellipse(100, 100, 38, 42, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.arc(84, 102, 3, 0, Math.PI * 2);
  ctx.arc(116, 102, 3, 0, Math.PI * 2);
  ctx.fill();

  return C.toDataURL("image/png");
}

function paintAvatarEl(el, username) {
  if (!el) return;
  el.style.backgroundImage = `url(${cartoonAvatar(username)})`;
}

/* ===================== LOGIN ===================== */
const loginForm = document.getElementById("loginForm");
if (loginForm) loginForm.onsubmit = async e => {
  e.preventDefault();

  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  const err = document.getElementById("loginError");

  try {
    const res = await fetch(`${API_BASE}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data = await res.json();
    if (!data.ok) throw new Error(data.error || "Login failed");

    setToken(data.token);
    refreshHeaderAuth();
    loadProfileDB();
    show("subjectChooser");
  } catch (e) {
    err.textContent = e.message;
    err.classList.remove("hidden");
  }
};

/* ===================== SIGNUP ===================== */
const signupForm = document.getElementById("signupForm");
if (signupForm) signupForm.onsubmit = async e => {
  e.preventDefault();

  const u = document.getElementById("signupUsername").value.trim();
  const p = document.getElementById("signupPassword").value;
  const p2 = document.getElementById("signupConfirmPassword").value;
  const err = document.getElementById("signupError");

  if (p !== p2) {
    err.textContent = "Passwords do not match";
    err.classList.remove("hidden");
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/api/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: u, password: p })
    });

    const data = await res.json();
    if (!data.ok) throw new Error(data.error || "Signup failed");

    show("loginPage");
  } catch (e) {
    err.textContent = e.message;
    err.classList.remove("hidden");
  }
};

/* ===================== AUTH NAVIGATION ===================== */
const loginNav = document.getElementById("loginNav");
const signupNav = document.getElementById("signupNav");
const avatarNav = document.getElementById("avatarNav");
const logoutBtn = document.getElementById("logoutBtn");
const avatarBubble = document.getElementById("avatarBubble");

function refreshHeaderAuth() {
  if (!loginNav) return;

  if (isLoggedIn()) {
    loginNav.classList.add("hidden");
    signupNav.classList.add("hidden");
    avatarNav.classList.remove("hidden");
    logoutBtn.classList.remove("hidden");
    paintAvatarEl(avatarBubble, "user");
  } else {
    loginNav.classList.remove("hidden");
    signupNav.classList.remove("hidden");
    avatarNav.classList.add("hidden");
    logoutBtn.classList.add("hidden");
  }
}

if (avatarNav) avatarNav.onclick = () => {
  if (isLoggedIn()) loadProfileDB();
  show("profile");
};

if (logoutBtn) logoutBtn.onclick = () => {
  clearToken();
  refreshHeaderAuth();
  show("home");
};

/* ===================== PROFILE FROM DB ===================== */
async function loadProfileDB() {
  const res = await fetch(`${API_BASE}/api/profile`, {
    headers: authHeaders()
  });

  const p = await res.json();

  document.getElementById("pName").value = p.fullName || "";
  document.getElementById("pEmail").value = p.email || "";
  document.getElementById("pPhone").value = p.phone || "";
  document.getElementById("pClass").value = p.classYear || "";
  document.getElementById("pDob").value = p.dob || "";
  document.getElementById("pAge").value = p.age || "";

  paintAvatarEl(document.getElementById("bigAvatar"), p.username);
}

const profileForm = document.getElementById("profileForm");
if (profileForm) profileForm.onsubmit = async e => {
  e.preventDefault();

  const data = {
    fullName: document.getElementById("pName").value,
    email: document.getElementById("pEmail").value,
    phone: document.getElementById("pPhone").value,
    classYear: document.getElementById("pClass").value,
    dob: document.getElementById("pDob").value,
    age: document.getElementById("pAge").value,
    avatar: ""
  };

  await fetch(`${API_BASE}/api/profile`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify(data)
  });

  alert("Profile saved to DB");
};

/* ===================== QUIZ ENGINE ===================== */
async function startQuiz(subject) {
  const res = await fetch(`${API_BASE}/api/generate-questions?subject=${subject}`);
  currentQuiz = await res.json();

  currentQuestion = 0;
  score = 0;
  incorrect = 0;

  document.getElementById("qTotal").textContent = currentQuiz.length;
  document.getElementById("qIndex").textContent = 1;

  show("quiz");
  loadQuestion();
}

document.querySelectorAll(".subject-card").forEach(card => {
  card.onclick = () => {
    if (!isLoggedIn()) return show("loginPage");
    startQuiz(card.dataset.subject);
  };
});

function selectOption(div, value) {
  clearInterval(timer);

  const q = currentQuiz[currentQuestion];
  const oc = document.getElementById("optionsContainer");

  [...oc.children].forEach(d => d.style.pointerEvents = "none");

  if (value === q.answer) {
    score++;
    div.style.background = "rgba(0,200,0,0.45)";
  } else {
    incorrect++;
    div.style.background = "rgba(200,0,0,0.45)";
  }

  const nextBtn = document.getElementById("nextBtn");
  nextBtn.classList.remove("hidden");
}

function loadQuestion() {
  if (timer) clearInterval(timer);
  timeLeft = 30;

  const q = currentQuiz[currentQuestion];

  document.getElementById("questionText").textContent = q.q;

  const oc = document.getElementById("optionsContainer");
  oc.innerHTML = "";

  q.options.forEach(opt => {
    const d = document.createElement("div");
    d.className = "option-item p-3 mb-2 rounded bg-black border border-gray-700 text-white cursor-pointer";
    d.textContent = opt;
    d.onclick = () => selectOption(d, opt);
    oc.appendChild(d);
  });
}

const nextBtn = document.getElementById("nextBtn");
if (nextBtn) nextBtn.onclick = () => {
  currentQuestion++;
  if (currentQuestion < currentQuiz.length) {
    document.getElementById("qIndex").textContent = currentQuestion + 1;
    loadQuestion();
  } else {
    finishQuiz();
  }
};

/* ===================== SAVE ATTEMPT TO DB ===================== */
async function finishQuiz() {
  const pct = Math.round((score / currentQuiz.length) * 100);

  await fetch(`${API_BASE}/api/attempts`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders() },
    body: JSON.stringify({
      subject: "General",
      scorePct: pct,
      correct: score,
      total: currentQuiz.length
    })
  });

  loadLeaderboard();
  show("leaderboard");
}

/* ===================== LEADERBOARD ===================== */
async function loadLeaderboard() {
  const res = await fetch(`${API_BASE}/api/leaderboard`);
  const rows = await res.json();

  const lb = document.getElementById("lbList");
  lb.innerHTML = "";

  rows.forEach((r, i) => {
    const item = document.createElement("div");
    item.className = "leaderboard-item";
    item.innerHTML = `<div><b>#${i + 1} ${r.username}</b></div>
      <div class="text-sm">Avg: ${r.avg}% | Best: ${r.best}%</div>`;
    lb.appendChild(item);
  });
}

/* ===================== INIT ===================== */
refreshHeaderAuth();
show("home");