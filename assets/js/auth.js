(function () {
  const R = document.getElementById("registerForm"),
    L = document.getElementById("loginForm");
  const url = new URL(location.href);
  let next = url.searchParams.get("next") || "account.html";
  try {
    next = decodeURIComponent(next);
  } catch (e) {}
  if (!/^(\/|[^:\/\\]+$)/.test(next)) {
    next = "account.html";
  }
  async function sha256(m) {
    const buf = new TextEncoder().encode(m);
    const h = await crypto.subtle.digest("SHA-256", buf);
    return Array.from(new Uint8Array(h))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  function users() {
    try {
      return JSON.parse(localStorage.getItem("aurora-users") || "{}");
    } catch {
      return {};
    }
  }
  function saveUsers(db) {
    localStorage.setItem("aurora-users", JSON.stringify(db));
  }
  R &&
    R.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(R);
      const name = fd.get("name").toString().trim();
      const email = fd.get("email").toString().trim().toLowerCase();
      const p1 = fd.get("password").toString();
      const p2 = fd.get("password2").toString();
      if (p1 !== p2) {
        alert("Паролі не співпадають");
        return;
      }
      const db = users();
      if (db[email]) {
        alert("Користувач з таким email вже існує");
        return;
      }
      const salt = Math.random().toString(36).slice(2);
      const hash = await sha256(p1 + ":" + salt);
      db[email] = { name, email, salt, hash, createdAt: Date.now() };
      saveUsers(db);
      localStorage.setItem("aurora-session", JSON.stringify({ email }));
      location.href = next;
    });
  L &&
    L.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(L);
      const email = fd.get("email").toString().trim().toLowerCase();
      const pw = fd.get("password").toString();
      const db = users();
      const u = db[email];
      if (!u) {
        alert("Користувача не знайдено");
        return;
      }
      const hash = await sha256(pw + ":" + u.salt);
      if (hash !== u.hash) {
        alert("Невірний пароль");
        return;
      }
      localStorage.setItem("aurora-session", JSON.stringify({ email }));
      location.href = next;
    });
})();
