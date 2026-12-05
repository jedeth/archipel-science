// Les cartes du collège, lot 8 : l'archipel de La Matière (5 décembre 2026, dans la nuit). Sept cartes, une par étape « C »
// des deux îles déjà dans le jeu : « Le grand tri » 5, « Le cœur de l'atome » 2. « Le grand tableau » n'a pas de carte du
// primaire : il reste dans la brume, ses six étapes du collège attendent. « L'eau » a ses épisodes à elle, hors océan.
// Le récit de Becquerel (coeur1) suit les comptes rendus relus le 5 décembre : plaque et uranium rangés dans un tiroir fin
// février 1896, ciel couvert, plaque développée le 1er mars, note à l'Académie le 2 mars.
// Kit de dessin du primaire (P). Deux refs (Harry Potter, Apollo 13), règle d'OCEAN.md § 5.
const COLLEGE_8 = {};
{
  // Une petite flamme, pointe en haut
  const flamme = (cx, base, h) => `<path class="o" d="M${cx} ${base}q${-h * .4} ${-h * .5} 0 ${-h}q${h * .4} ${h * .5} 0 ${h}z"/>`;
  // Un plateau de balance suspendu à une poutre
  const plateau = (cx, y) => `<path class="t" d="M${cx} ${y - 30}V${y}"/><path class="w" d="M${cx - 42} ${y}H${cx + 42}Q${cx} ${y + 30} ${cx - 42} ${y}Z"/>`;
  // Un rayon de lumière jaune autour d'une étoile
  const rayon = (cx, cy, r0, r1_, deg) => { const [x0, y0] = P.pt(cx, cy, r0, deg), [x1, y1] = P.pt(cx, cy, r1_, deg); return `<path d="M${x0} ${y0}L${x1} ${y1}" fill="none" stroke="#f2b705" stroke-width="5" stroke-linecap="round"/>`; };
  // Une case de légende : un carré de couleur et son texte
  const legende = (y, cls, texte) => `<rect class="${cls}" x="190" y="${y - 14}" width="16" height="16"/>` + P.tg(216, y, texte, "s");

  Object.assign(COLLEGE_8, {
    tri: [
      { t: "Faire bouillir pour trier", c: "Séparer un liquide d'un mélange par distillation", v: "voix",
        f: P.fond() + P.verre(40, 50, 70, 90, 46) + F.ronds([[60, 132], [76, 134], [91, 131]], 3, "w") + `<path class="e" d="M44 146H106"/>` + flamme(75, 178, 30) +
          `<path class="e" d="M75 50V28H204V110"/>` + P.verre(176, 112, 56, 58, 22) + T(140, 58, "100 °C", "s") + T(262, 70, "la vapeur", "s") + T(262, 90, "refroidit", "s") +
          T(75, 194, "le sel reste", "s") + T(204, 190, "eau douce", "s"),
        r: "Chaque liquide pur bout à sa température : l'eau à 100 °C, l'alcool à 78 °C. On chauffe le mélange : le liquide qui bout en premier part en vapeur, un tube froid la condense, on le récupère pur. Le sel, lui, ne s'évapore pas : l'eau de mer distillée est douce. C'est la distillation ; elle dessale l'eau de mer, fabrique les alcools forts et raffine le pétrole.",
        p: "« Je suis l'eau de mer. On m'a chauffée, je suis partie en vapeur, j'ai traversé un tube froid, et me voilà douce dans un verre. Le sel est resté au fond de la casserole. Il n'avait pas de billet. »" },
      { t: "Trop, c'est trop", c: "Savoir qu'un liquide ne dissout pas sans limite", v: "chiffre",
        f: P.fond() + P.verre(46, 56, 80, 110, 88) + P.verre(194, 56, 80, 110, 88) + `<path class="w" d="M200 160Q234 136 268 160Z"/>` + T(86, 44, "300 g de sel", "s") + T(234, 44, "400 g de sel", "s") +
          T(160, 104, "1 L", "s") + T(160, 128, "au plus", "s") + T(160, 148, "360 g", "s") + T(86, 190, "tout dissous", "s") + T(234, 190, "40 g au fond", "s"),
        r: "Un litre d'eau dissout environ 360 g de sel ; au-delà, la solution est saturée et le reste se dépose au fond. Cette limite, la solubilité, dépend du solide et de la température : le sucre se dissout bien mieux que le sel, et presque tout se dissout mieux à chaud. Pour un gaz, c'est l'inverse : le CO₂ reste mieux dans une boisson froide.",
        p: "Un litre d'eau bouillante dissout près de 5 kg de sucre : le sirop existe pour ça. La mer Morte, elle, est presque saturée en sel, dix fois plus salée que l'océan : on y flotte assis, en lisant le journal. Les photos sont vraies." },
      { t: "Sirop léger, sirop corsé", c: "Calculer une concentration en masse", v: "annonce",
        f: P.fond() + P.verre(50, 92, 60, 78, 56, "#7cc47f") + P.verre(150, 42, 80, 128, 106, "#7cc47f") + T(96, 36, "même couleur", "s") + T(80, 190, "20 g, 0,5 L", "s") + T(190, 190, "40 g, 1 L", "s") +
          T(276, 86, "même", "s") + T(276, 106, "sirop", "s") + T(276, 146, "40 g/L"),
        r: "La concentration en masse, c'est la masse de ce qui est dissous divisée par le volume de la solution : 20 g de sucre dans 0,5 L, c'est 40 g/L. Deux verres du même sirop ont la même concentration, pas la même quantité de sucre. Ajouter de l'eau dilue : la masse de sucre ne change pas, la concentration baisse.",
        p: "Petite annonce. Sirop de menthe, 600 g de sucre par litre, cherche eau fraîche pour union durable. Un volume de sirop pour sept d'eau, pas un de plus : 75 g/L à l'arrivée, le soda en met 100. En dessous, ça pique ; au-dessus, c'est de l'eau verte." },
      { t: "La balance du percepteur", c: "Savoir que la masse se conserve dans une transformation", v: "histoire", ref: "Harry Potter",
        f: P.fond() + `<path class="e" d="M50 110H270M160 110V176"/><path class="g" d="M160 150L136 180H184Z"/>` + plateau(70, 140) + plateau(250, 140) +
          P.pave(50, 94, 40, 46, "w", 4) + `<rect class="o" x="66" y="116" width="8" height="22"/>` + flamme(70, 114, 12) + P.pave(200, 110, 24, 30, "g", 3) + P.pave(230, 120, 18, 20, "g", 3) +
          T(160, 36, "bocal fermé : même masse après", "s") + T(160, 194, "rien ne se perd, rien ne se crée", "s"),
        r: "Dans une transformation chimique, les atomes changent de partenaires, mais aucun n'apparaît ni ne disparaît : la masse totale avant est la masse totale après. Une bougie qui brûle semble s'évanouir ; en comptant l'air qu'elle consomme et les gaz qu'elle produit, le compte y est. Fermez le bocal et pesez : rien ne bouge.",
        p: "Lavoisier était percepteur d'impôts avant d'être chimiste, et il pesait tout, avant, après, à la fraction de gramme. En 1789, il écrit la règle : rien ne se perd, rien ne se crée. Même la magie s'y plie : chez Harry Potter, la loi de Gamp interdit de faire apparaître de la nourriture à partir de rien. Lavoisier aurait approuvé." },
      { t: "L'air n'est pas un seul gaz", c: "Connaître la composition de l'air", v: "question", ref: "Apollo 13",
        f: P.fond() + P.sect(104, 100, 68, 0, 280.8, "b") + P.sect(104, 100, 68, 280.8, 356.4, "o") + P.sect(104, 100, 68, 356.4, 360, "g") +
          legende(72, "b", "N₂  78 %") + legende(104, "o", "O₂  21 %") + legende(136, "g", "Ar  1 %") + legende(168, "w", "CO₂  0,04 %") + T(104, 190, "l'air : un mélange", "s"),
        r: "L'air est un mélange : environ 78 % de diazote, 21 % de dioxygène, 1 % d'argon, 0,04 % de dioxyde de carbone, et une vapeur d'eau qui varie. Seul le dioxygène sert à respirer et à brûler. Dans une pièce fermée, on ne manque pas d'oxygène d'abord : c'est le CO₂ qu'on expire qui devient gênant bien avant.",
        p: "Dans Apollo 13, trois astronautes dans un module prévu pour deux : l'oxygène ne manquait pas, c'est leur propre CO₂ qui montait. Ils ont fait entrer un filtre carré dans un trou rond avec du carton, un sac plastique et du ruban adhésif. Et dans ta chambre fermée toute une nuit, lequel des deux gaz change le plus ?" },
    ],
    coeur: [
      { t: "La plaque dans le tiroir", c: "Savoir comment la radioactivité a été découverte", v: "histoire",
        f: P.fond() + `<ellipse class="w" cx="60" cy="42" rx="34" ry="14"/><ellipse class="w" cx="88" cy="34" rx="22" ry="12"/>` + T(70, 76, "ciel couvert", "s") + T(272, 50, "1896", "s") +
          P.pave(140, 66, 100, 64, "w", 3) + `<path class="n" opacity=".5" d="M184 72h12v8h8v8h-8v8h-12v-8h-8v-8h8z"/>` + F.ronds([[160, 84], [168, 94], [214, 92]], 4, "o") +
          P.pave(120, 104, 180, 68, "g", 4, ` style="fill:#c98f4e"`) + F.ronds([[210, 138]], 6, "n") + T(200, 192, "l'uranium marque la plaque", "s"),
        r: "En 1896, Henri Becquerel cherche si des sels d'uranium exposés au soleil émettent des rayons qui traversent du papier noir et marquent une plaque photo. Le ciel de Paris se couvre : il range plaque et uranium dans un tiroir. Le 1ᵉʳ mars, il développe quand même : l'image est là, nette. L'uranium rayonne tout seul, sans soleil. Marie Curie nommera ça la radioactivité.",
        p: "Becquerel a fait la plus grande découverte de sa vie en ne faisant rien : il a laissé l'expérience dans un tiroir. Deux ans plus tard, Marie et Pierre Curie trouvaient deux éléments nouveaux dans des tonnes de minerai, et un mot pour tout ça. Prix Nobel 1903 : eux trois." },
      { t: "Poussières d'étoiles", c: "Savoir où les atomes ont été fabriqués", v: "voix",
        f: P.fond("nuit") + `<circle cx="80" cy="84" r="60" fill="url(#p-halo)"/>` + [0, 45, 90, 135, 180, 225, 270, 315].map((d) => rayon(80, 84, 34, 56, d)).join("") + P.boule(80, 84, 26, "o") +
          [[150, 70], [168, 108], [188, 86], [162, 136], [202, 128], [216, 64], [232, 104]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`).join("") + P.bonhomme(276, 172, 70, "w") +
          T(80, 156, "une étoile a fabriqué", "s W") + T(80, 176, "le fer, puis explosé", "s W") + T(192, 40, "poussière", "s W") + T(192, 58, "d'étoile", "s W") + T(276, 194, "nous", "s W"),
        r: "L'hydrogène et l'hélium datent des premières minutes de l'univers. Tous les autres atomes ont été fabriqués au cœur des étoiles, en collant des petits noyaux pour en faire de gros : carbone, oxygène, fer. Quand une grosse étoile explose, elle les disperse : le Soleil, la Terre et nous sommes faits de cette poussière. L'or et l'uranium viennent de collisions d'étoiles éteintes.",
        p: "« Je suis un atome de fer de ton sang. Je suis né dans une étoile qui a brillé des millions d'années, puis explosé bien avant le Soleil. J'ai attendu dans un nuage, dans une roche, dans un épinard. Je ne suis pas pressé : je ne vieillis pas. »" },
    ],
  });
}

rangerAuCollege(COLLEGE_8);
