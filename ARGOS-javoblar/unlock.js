// Matn belgilash/nusxalash taqiqlarini olib tashlash (popupdagi tugma orqali yoqiladi)
(function () {
  if (window.__argosUnlock) return;
  window.__argosUnlock = true;
  let on = false;
  let style = null;
  const EVENTS = ["selectstart", "copy", "cut", "contextmenu", "dragstart"];

  function stop(e) {
    if (on) e.stopImmediatePropagation(); // sayt handlerlariga yetib bormaydi, brauzerning o'z amali ishlayveradi
  }
  EVENTS.forEach((ev) => window.addEventListener(ev, stop, true));

  function apply() {
    if (on) {
      if (!style) {
        style = document.createElement("style");
        style.textContent = "*,*::before,*::after{user-select:text!important;-webkit-user-select:text!important}";
      }
      if (!style.isConnected) (document.head || document.documentElement).appendChild(style);
      for (const t of [document, document.body, document.documentElement]) {
        if (t) t.onselectstart = t.oncopy = t.oncut = t.oncontextmenu = null;
      }
    } else if (style) {
      style.remove();
    }
  }

  try {
    chrome.storage.local.get({ unlock: false }, (v) => { on = v.unlock; apply(); });
    chrome.storage.onChanged.addListener((c) => { if (c.unlock) { on = c.unlock.newValue; apply(); } });
  } catch (e) {}
  document.addEventListener("DOMContentLoaded", apply);
})();
