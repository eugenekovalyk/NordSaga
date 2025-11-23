(function () {
  const form = document.getElementById("contactForm");
  if (!form) return;
  const sel = document.getElementById("movie");
  if (Array.isArray(window.MOVIES))
    for (const m of window.MOVIES) {
      const o = document.createElement("option");
      o.value = m.title;
      o.textContent = m.title;
      sel.appendChild(o);
    }
  const date = document.getElementById("date");
  const t = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  date.min = `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`;
  const map = {
    name: { valueMissing: "Вкажіть ім’я" },
    email: { valueMissing: "Вкажіть email", typeMismatch: "Невірний email" },
    phone: {
      valueMissing: "Вкажіть телефон",
      patternMismatch: "Формат: +380 (XX) XXX-XX-XX",
    },
    movie: { valueMissing: "Оберіть фільм" },
    date: { valueMissing: "Оберіть дату" },
    time: { valueMissing: "Оберіть час" },
    tickets: {
      valueMissing: "Вкажіть кількість",
      rangeUnderflow: "Мінімум 1",
      rangeOverflow: "Максимум 10",
    },
    policy: { valueMissing: "Потрібна згода" },
  };
  function showErr(i) {
    const b = form.querySelector(`.error[data-for="${i.name}"]`);
    if (!b) return;
    let msg = "";
    const v = i.validity;
    for (const k in v) {
      if (v[k] && map[i.name]?.[k]) {
        msg = map[i.name][k];
        break;
      }
    }
    b.textContent = msg;
  }
  form.addEventListener("input", (e) => {
    const t = e.target;
    if (
      t instanceof HTMLInputElement ||
      t instanceof HTMLTextAreaElement ||
      t instanceof HTMLSelectElement
    )
      showErr(t);
  });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = form.checkValidity();
    const d = form.date.value,
      tm = form.time.value;
    if (d && tm) {
      const dt = new Date(`${d}T${tm}`);
      if (dt < new Date()) {
        ok = false;
        form.querySelector('.error[data-for="time"]').textContent =
          "Час у минулому";
      }
    }
    if (!ok) {
      form.querySelectorAll("input,select,textarea").forEach(showErr);
      return;
    }
    const data = Object.fromEntries(new FormData(form).entries());
    const store = JSON.parse(localStorage.getItem("aurora-submits") || "[]");
    store.push({ ...data, ts: Date.now() });
    localStorage.setItem("aurora-submits", JSON.stringify(store));
    const dlg = document.getElementById("formDialog");
    dlg?.showModal?.();
    form.reset();
  });
})();
