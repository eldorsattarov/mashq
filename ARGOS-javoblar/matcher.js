// Kirill/lotin farqisiz qidiruv: hamma matn lotinga o'giriladi va so'zlarga bo'linadi
(function () {
  const MAP = {
    а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "j", з: "z", и: "i",
    й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t",
    у: "u", ф: "f", х: "x", ц: "s", ч: "ch", ш: "sh", щ: "sh", ъ: "", ь: "", ы: "i",
    э: "e", ю: "yu", я: "ya", ў: "o", қ: "q", ғ: "g", ҳ: "h"
  };

  function normalize(text) {
    let s = (text || "").toLowerCase();
    let r = "";
    for (const ch of s) r += MAP[ch] !== undefined ? MAP[ch] : ch;
    return r
      .replace(/[ʻʼ'`‘’ʹ‗]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function tokens(text) {
    return normalize(text).split(" ").filter((w) => w.length > 1 || /\d/.test(w));
  }

  const CYR = /[а-яёўқғҳ]/i;
  let index = null;
  function build() {
    if (index) return index;
    index = (window.ARGOS_DB || []).map((item) => ({
      item,
      set: new Set(tokens(item.q)),
      opt: new Set(tokens(item.o.join(" "))),
      cyr: CYR.test(item.q)
    }));
    return index;
  }

  // score = savol so'zlarining qanchasi tanlovda bor (asosiy) + tanlovning qanchasi savolda bor
  function search(text, limit = 3) {
    const sel = new Set(tokens(text));
    if (sel.size < 2) return [];
    const selCyr = CYR.test(text);
    const res = [];
    for (const { item, set, opt, cyr } of build()) {
      if (!set.size) continue;
      let inter = 0;
      for (const w of sel) if (set.has(w)) inter++;
      if (!inter) continue;
      const cover = inter / set.size;
      const prec = inter / sel.size;
      let score = cover * 0.6 + prec * 0.4;
      // variantlar ham belgilangan bo'lsa — mos variantli savolni ustun qo'yish
      if (opt.size) {
        let oi = 0;
        for (const w of opt) if (sel.has(w)) oi++;
        score += 0.15 * (oi / opt.size);
        if (oi) score = Math.max(score, cover * 0.6 + Math.min(1, (inter + oi) / sel.size) * 0.4);
      }
      if (cyr === selCyr) score += 0.005;
      res.push({ item, score });
    }
    res.sort((a, b) => b.score - a.score);
    return res.slice(0, limit);
  }

  window.ARGOS = { search, normalize };
})();
