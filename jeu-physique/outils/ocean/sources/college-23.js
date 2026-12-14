// Les cartes du collège, lot 23 : trois étapes neuves de la 6e en physique-chimie (15 décembre 2026, au matin), pour
// trois manques du parcours de 6e (programme du cycle 3, colonne « fin de sixième ») : « Le ciel » 14 (le jour et
// l'année, rotation et révolution), « Le grand tri » 15 (trier les matériaux, et leur devenir dans la nature),
// « Le chou rouge » 12 (les pictogrammes de danger, les produits ménagers). Aucune ref. Les faits : la Terre tourne
// sur elle-même en un jour, autour du Soleil en 365 jours et un quart ; à l'équateur, la rotation emporte à environ
// 1 670 km/h (40 075 km en 24 heures), un avion de ligne vole vers 900 km/h ; l'aimant attire le fer et l'acier,
// pas l'aluminium ; les pictogrammes de danger du système général harmonisé de l'ONU, un losange au bord rouge.
// Les formes : le pince-sans-rire au ciel, le défi au tri, la question au chou rouge (ses six cartes ont déjà
// six formes, toutes différentes), libres au collège de chaque île.
const COLLEGE_23 = {};
{
  // Un losange de danger, au bord rouge, centré en (x, y), de demi-diagonale d.
  const losange = (x, y, d) => `<path d="M${x} ${y - d}L${x + d} ${y}L${x} ${y + d}L${x - d} ${y}Z" fill="#fffaf0" stroke="#d62828" stroke-width="7" stroke-linejoin="round"/>`;
  Object.assign(COLLEGE_23, {
    ciel: [
      { t: "Un tour, un jour", c: "Associer le jour à la rotation de la Terre, l'année à sa révolution", v: "pince",
        f: P.fond() + `<path class="d" d="M194 10A170 170 0 0 1 194 190"/>` + F.fl(200, 168, 190, 188) +
          P.boule(50, 100, 30, "o") + P.boule(220, 100, 32, "b") + `<path d="M220 68A32 32 0 0 1 220 132Z" fill="#141210" opacity=".35"/>` +
          `<path class="t" d="M220 58V142"/>` + P.arc(182, 60, 258, 60, -28) +
          T(50, 152, "Soleil", "s") + T(288, 66, "1 jour", "s") + T(250, 186, "1 an", "s") + T(282, 104, "nuit", "s") + T(150, 104, "jour", "s"),
        r: "La Terre tourne sur elle-même, autour de l'axe des pôles, en un jour : c'est la rotation, qui fait le jour et la nuit. Elle tourne autour du Soleil en un an, 365 jours et un quart : c'est la révolution. Le Soleil ne se lève pas : c'est nous qui tournons vers lui.",
        p: "À l'équateur, la rotation de la Terre t'emporte à près de 1 700 km/h, presque deux fois plus vite qu'un avion de ligne. Personne ne t'a jamais demandé d'attacher ta ceinture." },
    ],
    tri: [
      { t: "Ce que l'aimant attrape", c: "Trier des matériaux par leurs propriétés : l'aimant, le courant, la chaleur", v: "defi",
        f: P.fond() + P.ombre(160, 178, 150, 5) + P.pave(14, 150, 292, 16, "g", 8) +
          `<path class="f" d="M116 112V58a44 44 0 0 1 88 0V112h-24V58a20 20 0 0 0-40 0V112Z"/>` + P.pave(116, 96, 24, 16, "g", 2) + P.pave(180, 96, 24, 16, "g", 2) +
          P.pave(138, 114, 44, 32, "w", 4) + `<path class="t" d="M138 124H182M138 136H182"/>` +
          P.pave(244, 104, 32, 46, "g", 6) + P.pave(40, 128, 46, 22, "w", 3) +
          T(160, 192, "l'acier saute, pas l'aluminium", "s") + T(260, 94, "alu", "s") + T(63, 120, "papier", "s") + T(92, 80, "acier", "s"),
        r: "Un aimant attire le fer et l'acier, pas l'aluminium, le cuivre, le verre ou le plastique. Les métaux conduisent le courant et la chaleur ; le verre, le plastique et le bois les arrêtent. Jetés dans la nature, la plupart des matériaux mettent des siècles à disparaître : on les trie pour les recycler.",
        p: "Ce soir, passe un aimant de frigo sur le bac de tri : boîte de conserve, canette, couvercle de bocal, papier d'aluminium. Tous sont des métaux. Combien l'aimant en attrape-t-il ?" },
    ],
    chou: [
      { t: "Les losanges rouges", c: "Lire les pictogrammes de danger des produits ménagers", v: "question",
        f: P.fond() + losange(58, 92, 44) + losange(160, 92, 44) + losange(262, 92, 44) +
          `<path class="n" d="M58 120c-14 0-19-10-15-21c3-8 9-12 7-22c10 6 17 16 15 28c4-2 6-6 6-10c6 10 4 25-13 25Z"/>` +
          `<path class="n" d="M160 70c-13 0-21 8-21 19c0 7 3 11 8 13v8h26v-8c5-2 8-6 8-13c0-11-8-19-21-19Z"/><circle cx="152" cy="89" r="5" fill="#fffaf0"/><circle cx="168" cy="89" r="5" fill="#fffaf0"/><path d="M153 104v5M160 104v5M167 104v5" stroke="#fffaf0" stroke-width="3"/>` +
          `<rect class="n" x="256" y="64" width="12" height="36" rx="5"/><circle class="n" cx="262" cy="113" r="7"/>` +
          T(58, 166, "inflammable", "s") + T(160, 166, "toxique", "s") + T(262, 166, "irritant", "s"),
        r: "Un pictogramme de danger est un losange au bord rouge et un dessin noir : la flamme, inflammable ; la tête de mort, toxique ; la main rongée, corrosif ; le point d'exclamation, nocif ou irritant. Chaque produit reste dans sa bouteille, hors de portée des petits, et on ne mélange jamais deux produits ménagers.",
        p: "Ces losanges sont les mêmes au Japon, au Brésil et en France, sans un seul mot. Pourquoi un dessin plutôt qu'une phrase ? Et chez toi, qui lit l'étiquette avant d'ouvrir la bouteille ?" },
    ],
  });
}

rangerAuCollege(COLLEGE_23);
