(function () {
  const grid = document.getElementById("catalogGrid"),
    form = document.getElementById("catalogFilters");
  const ratingOut = document.getElementById("ratingOut"),
    genreSel = document.getElementById("genreFilter");
  const prev = document.getElementById("prevPage"),
    next = document.getElementById("nextPage"),
    pageInfo = document.getElementById("pageInfo");
  if (ratingOut) {
    const r = document.getElementById("ratingFilter");
    const sync = () => (ratingOut.textContent = r.value);
    r.addEventListener("input", sync);
    sync();
  }
  if (genreSel && Array.isArray(window.MOVIES)) {
    const set = new Set();
    window.MOVIES.forEach((m) => m.genres.forEach((g) => set.add(g)));
    [...set].sort().forEach((g) => {
      const o = document.createElement("option");
      o.value = g;
      o.textContent = g;
      genreSel.appendChild(o);
    });
  }
  let page = 1;
  const per = 24;
  let results = [];
  function filter() {
    const fd = new FormData(form || new HTMLFormElement());
    const q = (fd.get("q") || "").toString().toLowerCase();
    const g = (fd.get("genre") || "").toString();
    const r = parseFloat((fd.get("rating") || "0").toString());
    const s = (fd.get("sort") || "").toString();
    let list = [...(window.MOVIES || [])];
    if (q)
      list = list.filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          (m.desc || "").toLowerCase().includes(q) ||
          m.genres.some((x) => x.toLowerCase().includes(q))
      );
    if (g) list = list.filter((m) => m.genres.includes(g));
    if (r > 0) list = list.filter((m) => m.rating >= r);
    if (s) {
      const [k, d] = s.split("-");
      list.sort((a, b) =>
        k === "title"
          ? d === "asc"
            ? a.title.localeCompare(b.title, "uk")
            : b.title.localeCompare(a.title, "uk")
          : k === "rating"
          ? d === "asc"
            ? a.rating - b.rating
            : b.rating - a.rating
          : k === "duration"
          ? d === "asc"
            ? a.duration - b.duration
            : b.duration - a.duration
          : 0
      );
    }
    results = list;
    page = 1;
    render();
  }
  function render() {
    if (!grid) return;
    grid.innerHTML = "";
    const total = results.length;
    const start = (page - 1) * per,
      end = start + per;
    for (const m of results.slice(start, end)) {
      const el = document.createElement("article");
      el.className = "card";
      el.innerHTML = `
      <img class="poster" src="${m.poster}" alt="Постер ${m.title}"> 
      <div class="body"> <stroFng>${m.title}</strong>
        <div class="meta"><span>${
          m.duration
        } хв</span><span>⭐ ${m.rating.toFixed(1)}</span></div>
        <div class="tags">${m.genres
          .map((g) => `<span class='tag'>${g}</span>`)
          .join("")}</div>
        <p class="muted">${(m.desc || "").slice(0, 120)}${
        (m.desc || "").length > 120 ? "…" : ""
      }</p>
        <div class="actions"><a class="btn btn-primary" href="schedule.html">Купити</a><button class="btn btn-outline" data-save="${
          m.id
        }">♡ Зберегти</button></div>
      </div>`;
      grid.appendChild(el);
    }
    pageInfo &&
      (pageInfo.textContent = `Сторінка ${page} з ${Math.max(
        1,
        Math.ceil(total / per)
      )}`);
    prev && (prev.disabled = page <= 1);
    next && (next.disabled = end >= total);
  }
  form &&
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      filter();
    });
  form && form.addEventListener("reset", () => setTimeout(filter, 0));
  prev &&
    prev.addEventListener("click", () => {
      if (page > 1) {
        page--;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  next &&
    next.addEventListener("click", () => {
      const max = Math.ceil(results.length / per);
      if (page < max) {
        page++;
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  function currentUser() {
    try {
      return (
        JSON.parse(localStorage.getItem("aurora-session") || "{}").email || null
      );
    } catch {
      return null;
    }
  }
  function saveMovie(id) {
    const email = currentUser();
    if (!email) {
      location.href = "auth.html?next=" + encodeURIComponent(location.pathname);
      return;
    }
    const key = `aurora-saved-${email}`;
    const list = JSON.parse(localStorage.getItem(key) || "[]");
    if (!list.includes(id)) list.push(id);
    localStorage.setItem(key, JSON.stringify(list));
  }
  grid &&
    grid.addEventListener("click", (e) => {
      const t = e.target;
      if (t instanceof HTMLElement && t.matches("[data-save]")) {
        const id = parseInt(t.getAttribute("data-save"), 10);
        saveMovie(id);
        t.textContent = "✓ Збережено";
      }
    });
  results = [...(window.MOVIES || [])];
  render();
})();
