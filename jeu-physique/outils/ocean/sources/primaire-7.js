// Les anciennes cartes du primaire, redessinées au cran 2. Lot 7 : la physique.
{
  const fill = (k) => ` style="fill:${k}"`;
  const etoiles = (pts) => pts.map(([x, y, r], i) => `<circle class="an-bat" style="--t:${1.6 + (i % 4) * .5}s" cx="${x}" cy="${y}" r="${r || 1.5}" fill="#fff"/>`).join("");
  const marteau = (cx, y) => `<rect x="${cx - 4}" y="${y + 12}" width="8" height="38" rx="2" fill="url(#p-bois)" stroke="#141210" stroke-width="3"/><rect x="${cx - 17}" y="${y}" width="34" height="15" rx="3" fill="url(#p-metal)" stroke="#141210" stroke-width="3"/>`;
  const plume = (cx, y) => `<path d="M${cx} ${y + 50}Q${cx - 17} ${y + 24} ${cx} ${y}Q${cx + 17} ${y + 24} ${cx} ${y + 50}Z" fill="#fffaf0" stroke="#141210" stroke-width="3" stroke-linejoin="round"/><path class="t" d="M${cx} ${y + 6}V${y + 58}M${cx} ${y + 22}l-7 -6M${cx} ${y + 32}l7 -6M${cx} ${y + 40}l-6 -5"/>`;
  const fer = (x, y) => `<path d="M${x - 5} ${y + 7}V${y}a5 5 0 0 1 10 0V${y + 7}" fill="none" stroke="#141210" stroke-width="5.500" stroke-linecap="round"/><path d="M${x - 5} ${y + 7}V${y}a5 5 0 0 1 10 0V${y + 7}" fill="none" stroke="#aeb4bd" stroke-width="2.500" stroke-linecap="round"/>`;
  const vapeur = (x, y) => [0, 12, 24].map((d, i) => `<path class="an-bat" style="--t:${1.4 + .4 * i}s" d="M${x + d} ${y}q-6 -7 0 -14q6 -7 0 -14" fill="none" stroke="#8a8f98" stroke-width="3" stroke-linecap="round"/>`).join("");
  const aimant = (x, y, w, h) => P.ombre(x + w / 2, y + h + 8, w / 2, 4) + P.pave(x, y, w / 2, h, "w", 3, fill("#d1495b")) + P.pave(x + w / 2, y, w / 2, h, "w", 3, fill("#3f7fd0")) +
    T(x + w / 4, y + h / 2 + 7, "N", "W") + T(x + 3 * w / 4, y + h / 2 + 7, "S", "W");
  const grille = (cx, cy) => `<path d="M${cx - 6} ${cy - 6}L${cx + 6} ${cy + 6}M${cx + 6} ${cy - 6}L${cx - 6} ${cy + 6}" fill="none" stroke="#d1495b" stroke-width="4" stroke-linecap="round"/>`;
  // La Terre d'Ératosthène : le centre, le rayon, l'angle entre les deux villes (grossi pour le dessin)
  const O = [118, 190], R = 140, ANG = -25;
  const alex = P.pt(O[0], O[1], R, ANG), pointe = P.pt(O[0], O[1], R + 44, ANG), pied = [pointe[0], r1(O[1] - Math.sqrt(R * R - (pointe[0] - O[0]) ** 2))];
  const rayonSoleil = (x, y) => `<path d="M${x} -4V${y}" fill="none" stroke="#e98a15" stroke-width="3.500" stroke-linecap="round"/>`;
  const ARC_EN_CIEL = ["#e63946", "#f4873a", "#f2c230", "#2fae6b", "#3a86d8", "#4b4fc4", "#9b4fc4"];

  Object.assign(REMONTE, {
    chute: { "Le marteau et la plume":
      P.fond("nuit") + etoiles([[24, 22, 1.5], [66, 50, 1], [150, 18, 2], [196, 44, 1], [236, 16, 1.5], [304, 70, 1], [20, 96, 1], [160, 70, 1]]) +
        `<circle cx="276" cy="36" r="17" fill="url(#p-terre)" stroke="#141210" stroke-width="2.500"/><path d="M268 28q6 -3 10 2q-2 6 -8 4zM278 40q6 -2 8 3q-4 5 -8 1z" fill="#6bbf7a" opacity=".9"/>` +
        `<path d="M0 158Q80 146 160 154Q240 162 320 150V200H0Z" fill="#b9b4a8" stroke="#141210" stroke-width="4"/><ellipse cx="60" cy="178" rx="20" ry="5" fill="#8f8a7e"/><ellipse cx="258" cy="182" rx="26" ry="6" fill="#8f8a7e"/><ellipse cx="170" cy="170" rx="10" ry="3" fill="#8f8a7e"/>` +
        `<g opacity=".22" transform="translate(0 -62)">${marteau(96, 78)}${plume(224, 78)}</g><g opacity=".45" transform="translate(0 -34)">${marteau(96, 78)}${plume(224, 78)}</g>` + marteau(96, 78) + plume(224, 78) +
        `<path d="M118 128H206" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="7 7" stroke-linecap="round"/>` + T(160, 116, "ensemble", "s W") + T(160, 190, "Lune, 1971", "s") },
    pousser: { "Soulever le monde":
      P.fond() + T(150, 30, "20 × 3 = 60 × 1") + P.ombre(232, 156, 46, 5) + `<path d="M232 110L212 152H252Z" fill="url(#p-metal)" stroke="#141210" stroke-width="4" stroke-linejoin="round"/>` +
        P.baton(40, 104, 304, 104) + P.boule(58, 80, 16, "o") + T(58, 86, "20", "s") +
        `<circle cx="290" cy="70" r="26" fill="url(#p-terre)" stroke="#141210" stroke-width="4"/><path d="M276 56q9 -6 16 2q-2 10 -12 8zM290 80q10 -4 14 4q-6 8 -14 2z" fill="#6bbf7a" opacity=".9"/>` + T(290, 77, "60", "W") +
        `<path class="t" d="M58 160V172M232 160V172M290 160V172M58 166H290"/>` + T(145, 188, "3 pas", "s") + T(261, 188, "1 pas", "s") },
    ciel: { "L'ombre du bâton":
      P.fond("ciel") + [14].map((x) => `<path d="M${x} -4V${r1(O[1] - Math.sqrt(Math.max(0, R * R - (x - O[0]) ** 2)))}" fill="none" stroke="#f2b705" stroke-width="2.500" stroke-dasharray="5 7" opacity=".9"/>`).join("") +
        `<circle cx="${O[0]}" cy="${O[1]}" r="${R}" fill="url(#p-terre)" stroke="#141210" stroke-width="4"/>` +
        `<path d="M${alex[0]} ${alex[1]}L${O[0]} ${O[1]}V${O[1] - R}" fill="none" stroke="#fff" stroke-width="2.500" stroke-dasharray="6 6"/>` + P.arcde(O[0], O[1], R, ANG, 0, "a") +
        `<path d="M${P.pt(O[0], O[1], 46, ANG).join(" ")}A46 46 0 0 1 ${O[0]} ${O[1] - 46}" fill="none" stroke="#fff" stroke-width="2.500"/>` + T(72, 150, "7,2°", "s W") +
        rayonSoleil(pointe[0], pied[1]) + rayonSoleil(O[0], O[1] - R) + `<rect class="n" x="${O[0] - 7}" y="${O[1] - R - 2}" width="14" height="10" rx="2"/>` +
        `<path d="M${alex[0]} ${alex[1]}L${pied[0]} ${pied[1]}" fill="none" stroke="#141210" stroke-width="6" stroke-linecap="round"/>` + `<path d="M${alex[0]} ${alex[1]}L${pointe[0]} ${pointe[1]}" fill="none" stroke="#141210" stroke-width="9" stroke-linecap="round"/><path d="M${alex[0]} ${alex[1]}L${pointe[0]} ${pointe[1]}" fill="none" stroke="#c98f4e" stroke-width="4.500" stroke-linecap="round"/>` +
        T(92, 36, "800 km", "s") + T(162, 42, "le puits", "s") + T(256, 38, "7,2°", "X") + T(256, 62, "un 50ᵉ de tour", "s") +
        T(180, 152, "le tour :", "s W") + T(180, 174, "40 000 km", "s W") + T(268, 86, "angle grossi", "s") },
    air: {
      "Le bidon qui se froisse":
        P.fond() + P.ombre(74, 156, 40, 5) + P.ombre(236, 156, 40, 5) + vapeur(62, 44) +
          `<rect x="62" y="48" width="24" height="12" rx="2" fill="url(#p-metal)" stroke="#141210" stroke-width="3"/><rect x="44" y="58" width="60" height="94" rx="8" fill="url(#p-metal)" stroke="#141210" stroke-width="4"/><path d="M52 68V142" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>` +
          F.fl(120, 105, 162, 105, true) +
          `<path d="M206 60L262 56L246 90L266 116L250 152H208L224 120L200 92Z" fill="url(#p-metal)" stroke="#141210" stroke-width="4" stroke-linejoin="round"/><path class="t" d="M224 120L246 132M246 90L222 100M228 62L236 86"/>` +
          `<rect x="222" y="44" width="24" height="14" rx="2" fill="#d1495b" stroke="#141210" stroke-width="3"/>` +
          F.fl(170, 98, 196, 98) + F.fl(300, 82, 272, 88) + F.fl(300, 132, 272, 128) + T(74, 182, "plein de vapeur", "s") + T(236, 182, "bouché, refroidi", "s"),
      "Seize chevaux":
        P.fond() + `<path d="M118 92H24M202 92H296" fill="none" stroke="#141210" stroke-width="7" stroke-linecap="round"/><path d="M118 92H24M202 92H296" fill="none" stroke="#c98f4e" stroke-width="3.500" stroke-dasharray="6 3"/>` +
          P.ombre(160, 142, 44, 5) + P.sect(157, 92, 40, 180, 360, "w", fill("#c9793a")) + P.sect(163, 92, 40, 0, 180, "w", fill("#c9793a")) + `<circle cx="160" cy="92" r="43" fill="url(#p-boule)"/>` +
          `<circle class="e" style="stroke-width:3" cx="114" cy="92" r="5"/><circle class="e" style="stroke-width:3" cx="206" cy="92" r="5"/>` +
          `<path class="n" d="M12 92L28 83V101ZM308 92L292 83V101Z"/>` + F.fl(160, 8, 160, 46) + F.fl(160, 176, 160, 138) + T(192, 28, "l'air", "s") + T(192, 170, "l'air", "s") +
          T(68, 74, "8 chevaux", "s") + T(252, 74, "8 chevaux", "s") + Array.from({ length: 8 }, (_, i) => fer(40 + 18 * (i % 4), 108 + 18 * Math.floor(i / 4)) + fer(226 + 18 * (i % 4), 108 + 18 * Math.floor(i / 4))).join(""),
      "Eurêka":
        P.fond() + P.ombre(160, 176, 108, 6) + P.verre(60, 42, 200, 128, 90) + P.pave(130, 56, 60, 50, "o", 4) + `<rect x="132" y="80" width="56" height="24" fill="#3f95cf" opacity=".35"/><path class="t" d="M60 80H130M190 80H260"/>` +
          `<path class="d" d="M64 92H112"/>` + T(32, 97, "avant", "s") + F.fl(160, 10, 160, 52, true) + F.fl(160, 154, 160, 112) + T(206, 30, "poids") + T(214, 146, "poussée"),
    },
    chaud: { "L'eau qui refuse de chauffer":
      P.fond() + `<path class="e" d="M60 16V164H308"/>` + T(30, 136, "0 °C", "s") + T(28, 56, "100 °C", "s") +
        `<path d="M90 130H160M250 50H302" fill="none" stroke="#ffe66b" stroke-width="18" stroke-linecap="round" opacity=".75"/>` +
        `<path class="a" d="M62 150L90 130H160L250 50H302"/>` + P.pave(100, 100, 17, 17, "b", 4, ` style="stroke-width:3"`) + P.pave(122, 103, 17, 17, "b", 4, ` style="stroke-width:3"`) +
        T(130, 90, "la glace fond", "s") + T(262, 34, "l'eau bout", "s") + T(190, 186, "temps de chauffe", "s") },
    circuit: { "La guirlande de Noël":
      P.fond() + `<rect class="e" x="16" y="62" width="130" height="68" rx="6"/>` + [46, 81, 116].map((x) => P.ampoule(x, 43, 13, false)).join("") + grille(81, 43) + P.pile(58, 120, 46, 20) +
        T(81, 162, "en série :", "s") + T(81, 182, "tout s'éteint", "s") +
        `<path class="e" d="M300 40H180V130H300M236 40V130M268 40V130M300 40V130"/>` + P.ampoule(236, 85, 12, true) + P.ampoule(268, 85, 12, false) + grille(268, 85) + P.ampoule(300, 85, 12, true) + P.pile(184, 120, 40, 20) +
        T(244, 162, "en dérivation :", "s") + T(244, 182, "le reste brille", "s") },
    aimant: { "L'aimant cassé":
      P.fond() + aimant(90, 18, 140, 38) + `<path d="M160 12l-5 9l9 8l-9 9l9 8l-4 8" fill="none" stroke="#fffaf0" stroke-width="3" stroke-linejoin="round"/>` + F.fl(160, 68, 160, 98, true) +
        aimant(36, 106, 104, 36) + aimant(180, 106, 104, 36) + T(160, 180, "toujours deux pôles") },
    rayon: {
      "La paille cassée":
        P.fond() + P.ombre(160, 186, 70, 6) + P.verre(100, 30, 120, 150, 100) + P.baton(156, 82, 126, 168, "#e8505b") + `<rect x="102" y="80" width="116" height="94" fill="#9bd0ee" opacity=".4"/>` +
          P.baton(198, 8, 172, 80, "#e8505b") + `<path class="t" d="M100 80H220"/>` + T(264, 60, "air") + T(264, 134, "eau"),
      "Sept couleurs dans le blanc":
        P.fond("nuit") + `<path d="M8 128L139 90" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" opacity=".22"/><path d="M8 128L139 90L181 92" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` +
          ARC_EN_CIEL.map((k, i) => `<path d="M181 92L314 ${108 + 12 * i}" fill="none" stroke="${k}" stroke-width="6" stroke-linecap="round"/>`).join("") +
          `<path d="M160 28L116 152H204Z" fill="#cfe6f5" fill-opacity=".38" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M158 44L128 132" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>` +
          T(58, 94, "blanc", "s W") + T(284, 92, "rouge", "s W") + T(246, 186, "violet", "s W"),
    },
  });
}
