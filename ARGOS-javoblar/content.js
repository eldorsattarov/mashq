(function () {
  if (window.__argosLoaded) return;
  window.__argosLoaded = true;

  let enabled = true;
  let minScore = 0.45;
  try {
    chrome.storage.local.get({ enabled: true }, (v) => (enabled = v.enabled));
    chrome.storage.onChanged.addListener((c) => {
      if (c.enabled) enabled = c.enabled.newValue;
      if (!enabled) hide();
    });
  } catch (e) {}

  const host = document.createElement("div");
  host.style.cssText = "all:initial;position:absolute;top:0;left:0;z-index:2147483647;";
  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = `
  <style>
    .box{position:absolute;width:380px;max-width:calc(100vw - 24px);background:#fff;color:#1f2328;
      font:14px/1.45 -apple-system,Segoe UI,Roboto,Arial,sans-serif;border-radius:12px;
      box-shadow:0 10px 30px rgba(0,0,0,.22);border:1px solid #d0d7de;overflow:hidden;display:none}
    .head{display:flex;align-items:center;justify-content:space-between;padding:8px 12px;background:#f6f8fa;border-bottom:1px solid #d0d7de;font-size:12px;color:#57606a}
    .x{cursor:pointer;border:0;background:none;font-size:18px;line-height:1;color:#57606a;padding:0 2px}
    .ans{padding:12px;background:#dafbe1;border-bottom:1px solid #b7e4c2}
    .ans b{display:inline-block;min-width:26px;height:26px;line-height:26px;text-align:center;border-radius:6px;background:#1a7f37;color:#fff;margin-right:8px}
    .ans span{font-weight:600;font-size:15px}
    .warn{background:#fff8c5;border-bottom:1px solid #eac54f;padding:6px 12px;font-size:12px}
    .none{background:#ffebe9;padding:10px 12px}
    .q{padding:8px 12px 4px;font-size:12px;color:#57606a}
    ul{list-style:none;margin:0;padding:4px 12px 10px}
    li{padding:3px 6px;border-radius:5px;font-size:13px}
    li.ok{background:#dafbe1;font-weight:600}
    .alt{border-top:1px solid #d0d7de;padding:6px 12px;font-size:12px;color:#57606a;cursor:pointer}
    .alt:hover{background:#f6f8fa}
  </style>
  <div class="box"></div>`;
  const box = root.querySelector(".box");

  function esc(s) {
    return String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  }

  function render(results, idx) {
    const { item, score } = results[idx];
    let html = `<div class="head"><span>ARGOS · №${item.n} · moslik ${Math.round(Math.min(score, 1) * 100)}%</span><button class="x" title="Yopish">×</button></div>`;
    if (item.c === "Javobsiz" || !item.a) {
      html += `<div class="none">Bu savolning javobi bazada yo'q.</div>`;
    } else {
      html += `<div class="ans"><b>${esc(item.a)}</b><span>${esc(item.t)}</span></div>`;
      if (item.c === "Past") html += `<div class="warn">⚠ Ishonch past — rasmiy manbada tekshiring</div>`;
    }
    html += `<div class="q">${esc(item.q)}</div><ul>`;
    for (const o of item.o) {
      const ok = item.a && o.trim().startsWith(item.a + ")");
      html += `<li class="${ok ? "ok" : ""}">${esc(o)}</li>`;
    }
    html += `</ul>`;
    results.forEach((r, i) => {
      if (i !== idx && r.score >= minScore - 0.1)
        html += `<div class="alt" data-i="${i}"><b>${esc(r.item.a || "?")}) ${esc(r.item.t || "javob yo'q")}</b> — o'xshash savol (${Math.round(Math.min(r.score, 1) * 100)}%): ${esc(r.item.q.slice(0, 80))}…</div>`;
    });
    box.innerHTML = html;
    box.querySelector(".x").onclick = hide;
    box.querySelectorAll(".alt").forEach((el) => (el.onclick = (e) => { e.stopPropagation(); render(results, +el.dataset.i); }));
  }

  function show(results, rect) {
    if (!host.isConnected) document.documentElement.appendChild(host);
    render(results, 0);
    box.style.display = "block";
    const w = box.offsetWidth, h = box.offsetHeight;
    let left = rect.left + window.scrollX;
    left = Math.max(window.scrollX + 12, Math.min(left, window.scrollX + document.documentElement.clientWidth - w - 12));
    let top = rect.bottom + window.scrollY + 8;
    if (rect.bottom + h + 8 > window.innerHeight && rect.top - h - 8 > 0) top = rect.top + window.scrollY - h - 8;
    box.style.left = left + "px";
    box.style.top = top + "px";
  }

  function hide() {
    box.style.display = "none";
  }

  document.addEventListener("mouseup", (e) => {
    if (!enabled || e.composedPath().includes(host)) return;
    setTimeout(() => {
      const sel = window.getSelection();
      const text = sel ? sel.toString().trim() : "";
      if (text.length < 12 || !sel.rangeCount) return;
      const results = window.ARGOS.search(text, 3);
      if (!results.length || results[0].score < minScore) return;
      show(results, sel.getRangeAt(0).getBoundingClientRect());
    }, 10);
  });

  document.addEventListener("mousedown", (e) => {
    if (!e.composedPath().includes(host)) hide();
  });
  document.addEventListener("keydown", (e) => e.key === "Escape" && hide());
})();
