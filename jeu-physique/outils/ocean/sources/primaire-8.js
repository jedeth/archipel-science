// Les anciennes cartes du primaire, redessinées au cran 2. Lot 8 : la chimie.
{
  const tache = (y, k) => `<rect x="150" y="${y}" width="20" height="16" fill="${k}" opacity=".3"/><ellipse cx="160" cy="${y}" rx="12" ry="7" fill="${k}"/>`;
  const bulles = (pts, plus = "") => P.an("va", "--dy:-8px;--t:1.6s" + plus, pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".55" stroke="#141210" stroke-width="2"/>`).join(""));
  const rang = (i) => (i * 37 + 11) % 64;

  Object.assign(REMONTE, {
    tri: {
      "L'encre qui grimpe":
        P.fond() + P.ombre(160, 172, 80, 6) + P.baton(78, 50, 242, 50, "#f2c230") + P.verre(90, 50, 140, 116, 26) + P.pave(140, 6, 40, 152, "w", 2) +
          `<rect x="142" y="18" width="36" height="138" fill="#9bd0ee" opacity=".22"/><path class="t" d="M146 128H174"/>` + tache(102, "#f2b705") + tache(72, "#e8558a") + tache(30, "#3a86d8") +
          `<circle class="n" cx="160" cy="128" r="6"/><rect x="142" y="140" width="36" height="18" fill="#9bd0ee" opacity=".5"/>` + F.fl(206, 132, 206, 66) + T(274, 96, "l'eau") + T(274, 120, "monte") +
          T(160, 190, "un feutre noir, trois couleurs", "s"),
      "Le verre à étages":
        P.fond() + P.ombre(160, 182, 62, 6) + `<rect x="110" y="46" width="100" height="40" fill="#f2c230"/><rect x="110" y="86" width="100" height="44" fill="#9bd0ee"/>` +
          `<rect x="110" y="46" width="100" height="84" fill="url(#p-lum)"/>` + P.verre(110, 24, 100, 152, 46, "#d1495b") + `<path class="t" d="M110 46H210M110 86H210M110 130H210"/>` +
          T(254, 72, "huile") + T(254, 114, "eau") + T(254, 160, "sirop") + F.fl(84, 46, 84, 170, true) + T(44, 100, "plus", "s") + T(44, 120, "dense", "s"),
    },
    coeur: { "Mille dés":
      P.fond() + [["1", "0"], ["1/2", "5 730"], ["1/4", "11 460"], ["1/8", "17 190"]].map(([part, ans], s) => { const x = 10 + 78 * s;
        return P.pave(x, 38, 68, 68, "w", 6) + Array.from({ length: 64 }, (_, i) => `<circle cx="${x + 6 + 8 * (i % 8)}" cy="${44 + 8 * Math.floor(i / 8)}" r="3" ${rang(i) < 64 / 2 ** s ? `style="fill:var(--k)" stroke="#141210" stroke-width="1"` : `fill="#cfc6b4"`}/>`).join("") +
          T(x + 34, 28, part) + T(x + 34, 130, ans, "s") + (s ? F.fl(x - 12, 72, x + 2, 72, true).replace(/<path class="e"[^>]*>/, "") : ""); }).join("") +
        T(160, 160, "années, pour le carbone 14", "s") + T(160, 184, "la moitié disparaît à chaque étape", "s") },
    chou: { "La potion qui change de couleur":
      P.fond() + T(160, 24, "le même jus de chou") + [[40, "#e8558a", "citron", "un acide"], [130, "#8a4bb8", "rien", "tout seul"], [220, "#2f9e8a", "savon", "une base"]].map(([x, k, nom, sous]) =>
        P.ombre(x + 30, 150, 36, 4) + P.verre(x, 56, 60, 90, 62, k) + T(x + 30, 170, nom) + T(x + 30, 189, sous, "s")).join("") +
        P.boule(70, 44, 6, "o", ` style="stroke-width:2.500"`) + `<circle cx="250" cy="44" r="6" fill="#fff" fill-opacity=".7" stroke="#141210" stroke-width="2.500"/><circle cx="262" cy="38" r="3.500" fill="#fff" fill-opacity=".7" stroke="#141210" stroke-width="2"/>` },
    vite: { "La course des comprimés":
      P.fond() + T(160, 22, "le même comprimé") + P.ombre(90, 164, 50, 5) + P.ombre(230, 164, 50, 5) + P.verre(48, 58, 84, 100, 78) + P.verre(188, 58, 84, 100, 78, "#f4a261") +
        `<ellipse class="w" style="stroke-width:3" cx="90" cy="148" rx="17" ry="5.500"/><ellipse class="w" style="stroke-width:3" cx="230" cy="150" rx="8" ry="3"/>` +
        bulles([[84, 132, 3], [98, 118, 3.5], [88, 100, 3]]) + bulles([[206, 138, 3], [222, 128, 3.5], [238, 136, 3], [254, 126, 3], [212, 112, 3.5], [230, 108, 3], [246, 104, 3.5], [258, 96, 3], [204, 94, 3]], ";--t:.9s") +
        bulles([[218, 142, 2.5], [244, 144, 2.5], [234, 120, 3], [216, 100, 3], [250, 114, 2.5], [226, 92, 2.5]], ";--t:1.2s") +
        [212, 230, 248].map((x, i) => `<path class="an-bat" style="--t:${1.4 + .4 * i}s" d="M${x} 52q-5 -6 0 -11q5 -5 0 -11" fill="none" stroke="#c0622d" stroke-width="3" stroke-linecap="round"/>`).join("") +
        T(90, 186, "eau froide") + T(230, 186, "eau chaude") },
  });
}
