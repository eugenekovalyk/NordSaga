(function () {
  function currentUserEmail() {
    try {
      return (
        JSON.parse(localStorage.getItem("aurora-session") || "{}").email || null
      );
    } catch {
      return null;
    }
  }
  function addOrder(email, order) {
    const key = `aurora-orders-${email}`;
    const list = JSON.parse(localStorage.getItem(key) || "[]");
    list.push(order);
    localStorage.setItem(key, JSON.stringify(list));
  }
  const tabs = document.getElementById("weekTabs");
  const wrap = document.getElementById("daySchedule");
  if (!tabs || !wrap || !Array.isArray(window.MOVIES)) return;
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    return {
      date: d,
      label: d.toLocaleDateString("uk-UA", {
        weekday: "short",
        day: "2-digit",
        month: "2-digit",
      }),
    };
  });
  let active = 0;
  function renderTabs() {
    tabs.innerHTML = "";
    days.forEach((d, i) => {
      const b = document.createElement("button");
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", String(i === active));
      b.textContent = d.label;
      b.addEventListener("click", () => {
        active = i;
        renderTabs();
        renderDay();
      });
      tabs.appendChild(b);
    });
  }
  function times() {
    const c = 3 + Math.floor(Math.random() * 3);
    const out = [];
    for (let i = 0; i < c; i++) {
      const h = 10 + Math.floor(Math.random() * 13);
      const m = Math.random() < 0.5 ? "00" : "30";
      out.push(`${String(h).padStart(2, "0")}:${m}`);
    }
    return [...new Set(out)].sort();
  }
  function renderDay() {
    wrap.innerHTML = "";
    const list = [...window.MOVIES]
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 18);
    for (const m of list) {
      const box = document.createElement("div");
      box.className = "movie";
      const t = times();
      box.innerHTML = `
        <div>
          <div class="fw-600">${m.title}</div>
          <div class="muted">${m.genres.join(", ")} • ${
        m.duration
      } хв • ⭐ ${m.rating.toFixed(1)}</div>
        </div>
        <div class="times">${t
          .map(
            (x) =>
              `<button class='time' data-time='${x}' aria-label='Сеанс о ${x}'>${x}</button>`
          )
          .join("")} <button class='btn btn-outline' data-save='${
        m.id
      }'>♡ Зберегти</button></div>`;
      box.querySelectorAll(".time").forEach((btn) => {
        btn.addEventListener("click", () =>
          openSeats(m, btn.getAttribute("data-time"))
        );
      });
      wrap.appendChild(box);
    }
  }
  const modal = document.getElementById("seatModal");
  const grid = document.getElementById("seatGrid");
  const cnt = document.getElementById("seatCount");
  const totalEl = document.getElementById("seatTotal");
  const confirmBtn = document.getElementById("seatConfirm");
  function openSeats(movie, time) {
    grid.innerHTML = "";
    const rows = 10,
      cols = 15;
    const selected = new Set();
    const occupied = new Set();
    for (let i = 0; i < rows * cols * 0.2; i++) {
      occupied.add(Math.floor(Math.random() * rows * cols));
    }
    function price(idx) {
      const r = Math.floor(idx / cols);
      return 80 + (rows - 1 - r) * 10;
    }
    for (let i = 0; i < rows * cols; i++) {
      const b = document.createElement("button");
      b.className = "seat";
      b.setAttribute("role", "checkbox");
      b.setAttribute("aria-checked", "false");
      if (occupied.has(i)) b.disabled = true;
      b.title = `Ряд ${Math.floor(i / cols) + 1}, місце ${(i % cols) + 1}`;
      b.addEventListener("click", () => {
        if (b.disabled) return;
        const id = i;
        if (selected.has(id)) {
          selected.delete(id);
          b.setAttribute("aria-checked", "false");
        } else {
          selected.add(id);
          b.setAttribute("aria-checked", "true");
        }
        update();
      });
      grid.appendChild(b);
    }
    function update() {
      cnt.textContent = String(selected.size);
      let sum = 0;
      selected.forEach((id) => (sum += price(id)));
      totalEl.textContent = `${sum} ₴`;
    }
    modal
      .querySelectorAll("[data-close]")
      .forEach((x) => x.addEventListener("click", close));
    confirmBtn.onclick = () => {
      const email = currentUserEmail();
      if (!email) {
        location.href =
          "auth.html?next=" + encodeURIComponent(location.pathname);
        return;
      }
      const seatsArr = Array.from(selected)
        .map((id) => {
          const row = Math.floor(id / cols) + 1,
            seat = (id % cols) + 1;
          return { row, seat, label: `Р${row}-М${seat}`, price: price(id) };
        })
        .sort((a, b) => (a.row === b.row ? a.seat - b.seat : a.row - b.row));
      const tickets = seatsArr.length;
      let total = 0;
      seatsArr.forEach((s) => (total += s.price));
      const dayObj = days[active];
      const order = {
        id: "ORD-" + Date.now().toString(36).toUpperCase(),
        ts: Date.now(),
        movieId: movie.id,
        title: movie.title,
        dateISO: dayObj.date.toISOString(),
        dateLabel: dayObj.label,
        time,
        tickets,
        total,
        seats: seatsArr,
      };
      addOrder(email, order);
      alert(
        `Заброньовано ${tickets} місць на ${movie.title} ${dayObj.label} о ${time}. Сума: ${total} ₴`
      );
      close();
    };
    modal.hidden = false;
  }
  function close() {
    modal.hidden = true;
  }
  wrap &&
    wrap.addEventListener("click", (e) => {
      const t = e.target;
      if (t instanceof HTMLElement && t.matches("[data-save]")) {
        const email = currentUserEmail();
        if (!email) {
          location.href =
            "auth.html?next=" + encodeURIComponent(location.pathname);
          return;
        }
        const key = `aurora-saved-${email}`;
        const list = JSON.parse(localStorage.getItem(key) || "[]");
        const id = parseInt(t.getAttribute("data-save"), 10);
        if (!list.includes(id)) list.push(id);
        localStorage.setItem(key, JSON.stringify(list));
        t.textContent = "✓ Збережено";
      }
    });
  renderTabs();
  renderDay();
})();
