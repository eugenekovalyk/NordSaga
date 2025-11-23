(function () {
  const root = document.documentElement,
    btn = document.getElementById("themeToggle");
  const saved = localStorage.getItem("aurora-theme");
  if (saved === "light") root.setAttribute("data-theme", "light");
  if (btn) {
    const isLight = () => root.getAttribute("data-theme") === "light";
    const set = () => btn.setAttribute("aria-pressed", String(isLight()));
    set();
    btn.addEventListener("click", () => {
      if (isLight()) {
        root.removeAttribute("data-theme");
        localStorage.setItem("aurora-theme", "dark");
      } else {
        root.setAttribute("data-theme", "light");
        localStorage.setItem("aurora-theme", "light");
      }
      set();
    });
  }
  const form = document.getElementById("headerSearchForm");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = new FormData(form).get("q")?.toString().trim() || "";
      if (q) location.href = `movies.html?q=${encodeURIComponent(q)}`;
    });
  }
  // Today carousel
  const wrap = document.getElementById("todayCarousel");
  if (wrap && Array.isArray(window.MOVIES)) {
    const top = [...window.MOVIES]
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 12);
    for (const m of top) {
      const card = document.createElement("article");
      card.className = "card";
      card.innerHTML = `
      <img class="poster" src="${m.poster}" alt="Постер ${m.title}">
      <div class="body"><strong>${m.title}</strong><div class="meta"><span>${
        m.duration
      } хв</span><span>⭐ ${m.rating.toFixed(
        1
      )}</span></div><div class="tags">${m.genres
        .map((g) => `<span class='tag'>${g}</span>`)
        .join(
          ""
        )}</div><div><a class="btn btn-primary" href="schedule.html">Купити</a></div></div>`;
      wrap.appendChild(card);
    }
  }
})();
