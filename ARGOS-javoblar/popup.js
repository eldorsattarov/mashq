const on = document.getElementById("on");
chrome.storage.local.get({ enabled: true }, (v) => (on.checked = v.enabled));
on.onchange = () => chrome.storage.local.set({ enabled: on.checked });
const unl = document.getElementById("unl");
chrome.storage.local.get({ unlock: false }, (v) => (unl.checked = v.unlock));
unl.onchange = () => chrome.storage.local.set({ unlock: unl.checked });

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const s = document.getElementById("s");
const out = document.getElementById("out");
s.focus();
s.oninput = () => {
  const res = window.ARGOS.search(s.value, 5).filter((r) => r.score > 0.2);
  out.innerHTML = res.map(({ item, score }) => `
    <div class="r">
      ${item.a ? `<div class="a"><b>${esc(item.a)}</b>${esc(item.t)}</div>` : `<div class="w">Javob bazada yo'q</div>`}
      ${item.c === "Past" ? `<div class="w">⚠ Ishonch past — tekshiring</div>` : ""}
      <div class="q">№${item.n} · ${Math.round(score * 100)}% · ${esc(item.q)}</div>
    </div>`).join("");
};
