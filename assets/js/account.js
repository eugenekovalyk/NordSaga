(function () {
  const raw = (
    location.pathname.replace(/\/$/, "").split("/").pop() || ""
  ).toLowerCase();
  const here = raw.replace(/\.html$/, "");
  if (here !== "account") return;
  const grid = document.getElementById("savedGrid");
  const userBox = document.getElementById("accountUser");
  const logout = document.getElementById("logoutBtn");
  const session = JSON.parse(localStorage.getItem("aurora-session") || "{}");
  if (!session.email) {
    location.href = "auth.html?next=" + encodeURIComponent(location.pathname);
    return;
  }
  userBox && (userBox.textContent = `Ви увійшли як ${session.email}`);
  const keySaved = `aurora-saved-${session.email}`;
  const saved = JSON.parse(localStorage.getItem(keySaved) || "[]");
  const byId = new Map((window.MOVIES || []).map((m) => [m.id, m]));
  function renderSaved() {
    if (!grid) return;
    grid.innerHTML = "";
    if (saved.length === 0) {
      grid.innerHTML =
        '<div class="muted">Поки що тут порожньо. Додайте фільми з Афіші.</div>';
      return;
    }
    saved.forEach((id) => {
      const m = byId.get(id);
      if (!m) return;
      const el = document.createElement("article");
      el.className = "card";
      el.innerHTML = `<img class="poster" src="${m.poster}" alt="Постер ${
        m.title
      }"><div class="body"><strong>${m.title}</strong><div class="meta"><span>${
        m.duration
      } хв</span><span>⭐ ${m.rating.toFixed(
        1
      )}</span></div><div class="tags">${(m.genres || [])
        .map((g) => `<span class='tag'>${g}</span>`)
        .join("")}</div><div class="actions"><button class="btn" data-remove="${
        m.id
      }">Видалити</button></div></div>`;
      grid.appendChild(el);
    });
  }
  grid &&
    grid.addEventListener("click", (e) => {
      const t = e.target;
      if (t instanceof HTMLElement && t.matches("[data-remove]")) {
        const id = parseInt(t.getAttribute("data-remove"), 10);
        const idx = saved.indexOf(id);
        if (idx > -1) {
          saved.splice(idx, 1);
          localStorage.setItem(keySaved, JSON.stringify(saved));
          renderSaved();
        }
      }
    });
  logout &&
    logout.addEventListener("click", () => {
      localStorage.removeItem("aurora-session");
      location.href = "index.html";
    });

  // Orders
  const ordersWrap = document.getElementById("ordersList");
  function renderOrders() {
    if (!ordersWrap) return;
    const keyO = `aurora-orders-${session.email}`;
    const orders = JSON.parse(localStorage.getItem(keyO) || "[]").sort(
      (a, b) => b.ts - a.ts
    );
    ordersWrap.innerHTML = "";
    if (orders.length === 0) {
      ordersWrap.innerHTML = '<div class="muted">Покупок поки немає.</div>';
      return;
    }
    for (const o of orders) {
      const m = byId.get(o.movieId);
      const poster = m?.poster || "assets/img/posters/placeholder.png";
      const seatsHtml = (o.seats || [])
        .map((s) => `<span class="seat-chip">${s.label}</span>`)
        .join("");
      const el = document.createElement("article");
      el.className = "order-card";
      el.innerHTML = `
        <img class="poster" src="${poster}" alt="Постер ${o.title}">
        <div>
          <div class="order-head"><div class="order-title">${
            o.title
          }</div><div class="muted">${new Date(o.ts).toLocaleString(
        "uk-UA"
      )}</div></div>
          <div class="order-meta">
            <span class="chip">Код: ${o.id}</span>
            <span class="chip">Квитків: ${o.tickets}</span>
            <span class="chip">Сума: ${o.total} ₴</span>
            <span class="chip">Сеанс: ${o.dateLabel || ""} ${
        o.time || ""
      }</span>
          </div>
          <div class="order-seats">${seatsHtml}</div>
          <div class="order-actions"><a class="btn btn-outline" href="schedule.html">Купити ще</a></div>
        </div>`;
      ordersWrap.appendChild(el);
    }
  }
  renderSaved();
  renderOrders();
})();
