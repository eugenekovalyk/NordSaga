(function () {
  function getQ(name) {
    const u = new URL(location.href);
    return u.searchParams.get(name);
  }
  function walk(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => {
        const p = n.parentElement?.tagName;
        if (!n.nodeValue || !n.nodeValue.trim())
          return NodeFilter.FILTER_REJECT;
        if (["SCRIPT", "STYLE", "NOSCRIPT"].includes(p))
          return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    const arr = [];
    let cur;
    while ((cur = w.nextNode())) arr.push(cur);
    return arr;
  }
  function clear() {
    document.querySelectorAll("mark[data-aurora]")?.forEach((m) => {
      const p = m.parentNode;
      if (p) {
        p.replaceChild(document.createTextNode(m.textContent || ""), m);
        p.normalize();
      }
    });
  }
  function highlight(term) {
    clear();
    if (!term) return 0;
    const re = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");

    let count = 0;
    for (const node of walk(document.body)) {
      const txt = node.nodeValue || "";
      if (!re.test(txt)) continue;
      const frag = document.createDocumentFragment();
      let last = 0;
      txt.replace(re, (match, off) => {
        frag.appendChild(document.createTextNode(txt.slice(last, off)));
        const mark = document.createElement("mark");
        mark.setAttribute("data-aurora", "");
        mark.textContent = match;
        frag.appendChild(mark);
        last = off + match.length;
        return match;
      });
      frag.appendChild(document.createTextNode(txt.slice(last)));
      node.parentNode.replaceChild(frag, node);
      count++;
    }
    return count;
  }
  const q = getQ("q");
  if (q) {
    setTimeout(() => highlight(q), 150);
  }
  window.AuroraSearch = { highlight, clear };
})();
