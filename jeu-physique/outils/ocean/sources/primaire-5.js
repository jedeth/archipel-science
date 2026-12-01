// Les cartes « dès le primaire », lot 5 : la matière, les réactions, les machines et le code.
{
  const fill = (k) => ` style="fill:${k}"`;
  const etats = [
    ["solide", "rangés", [0, 1, 2].flatMap((j) => [0, 1, 2].map((i) => [24 + 18 * i, 126 - 18 * j]))],
    ["liquide", "serrés", [[12, 126], [31, 125], [50, 127], [69, 125], [21, 109], [41, 108], [61, 110], [32, 92], [53, 93]]],
    ["gaz", "éparpillés", [[14, 50], [40, 62], [70, 48], [24, 84], [58, 92], [72, 120], [16, 118], [44, 116], [62, 70]]],
  ];
  const pesee = (x, niveau, dedans) => P.ombre(x + 55, 182, 60, 5) + P.pave(x, 150, 110, 30, "g", 6) + `<rect class="n" x="${x + 24}" y="157" width="62" height="18" rx="3"/>` + T(x + 55, 171, "250 g", "s W") +
    P.pave(x + 6, 143, 98, 7, "w", 2) + dedans + P.verre(x + 30, 66, 50, 76, niveau);
  const boiteDeConserve = `<rect x="36" y="78" width="48" height="48" fill="url(#p-metal)" stroke="#141210" stroke-width="4"/><path class="t" d="M50 78V126M62 78V126M74 78V126"/><ellipse cx="36" cy="102" rx="8" ry="24" fill="#3a3632" stroke="#141210" stroke-width="4"/>`;
  const code = (x, y, t, k = "#e6e1cf") => `<text x="${x}" y="${y}" style="text-anchor:start;font:700 15px ui-monospace,Menlo,Consolas,monospace;fill:${k}">${t}</text>`;
  const chaine = (t) => `<tspan style="fill:#b8e986">&quot;${t}&quot;</tspan>`;
  const mbot = (cx) => `<rect class="n" x="${cx - 30}" y="92" width="10" height="36" rx="3"/><rect class="n" x="${cx + 20}" y="92" width="10" height="36" rx="3"/>` + P.pave(cx - 20, 84, 40, 52, "f", 8) +
    `<circle class="w" style="stroke-width:2.5" cx="${cx - 8}" cy="96" r="5"/><circle class="w" style="stroke-width:2.5" cx="${cx + 8}" cy="96" r="5"/>`;
  const bande = (y, depuis, cls, txt) => Array.from({ length: 10 }, (_, i) => `<rect class="${cls}" style="stroke-width:2.5" x="${20 + 28 * i}" y="${y}" width="28" height="28"/>` + T(34 + 28 * i, y + 21, String.fromCharCode(65 + depuis + i), txt)).join("");
  const mot = (x, m, cls, txt) => [...m].map((l, i) => P.pave(x + 30 * i, 112, 30, 32, cls, 4) + T(x + 15 + 30 * i, 136, l, txt)).join("");

  Object.assign(PRIMAIRE, {
    tri: [
      { t: "Solide, liquide, gaz", c: "Reconnaître les trois états de la matière", v: "voix",
        f: P.fond() + etats.map(([nom, mot2, grains], k) => { const bx = 18 + 100 * k;
            return P.pave(bx, 36, 84, 100, "w", 8) + grains.map(([x, y], i) => k === 2 ? P.an("va", `--dx:${[7, -6, 5, -7, 6][i % 5]}px;--dy:${[-6, 7, 6, -5][i % 4]}px;--t:${r1(1.1 + .25 * (i % 4))}s`, P.boule(bx + x, y, 8)) : P.boule(bx + x, y, 8)).join("") +
              T(bx + 42, 162, nom) + T(bx + 42, 184, mot2, "s"); }).join(""),
        r: "La matière existe sous trois états. Solide : les grains sont rangés et serrés. Liquide : serrés, mais ils glissent. Gaz : éloignés, ils filent dans tous les sens.",
        p: "Nous sommes les grains de l'eau. Dans le glaçon, nous restons en rang. Dans le verre, nous glissons les uns sur les autres. Dans la vapeur, chacun file de son côté. On change de danse, pas de danseurs." },
      { t: "Le glaçon ne pèse pas moins", c: "Vérifier que la masse ne change pas", v: "question",
        f: P.fond() + pesee(24, 0, P.pave(58, 121, 20, 20, "b", 4) + P.pave(80, 121, 20, 20, "b", 4) + P.pave(69, 100, 20, 20, "b", 4)) + pesee(186, 36, "") + F.fl(142, 104, 178, 104, true) +
          T(79, 46, "des glaçons", "s") + T(241, 46, "ils ont fondu", "s"),
        r: "Quand un glaçon fond, il change d'état, mais aucun grain ne s'ajoute ni ne se perd. Sa masse reste exactement la même.",
        p: "Même masse, mais pas même place : l'eau prend plus de place gelée que liquide. Est-ce pour cela que le glaçon flotte ?" },
      { t: "Où est passé le sucre ?", c: "Comprendre ce que veut dire dissoudre", v: "defi",
        f: P.fond() + P.ombre(62, 148, 40, 5) + P.ombre(254, 148, 40, 5) + P.ombre(154, 124, 18, 4) + P.verre(30, 56, 64, 88, 62) + T(118, 112, "+", "G") + P.pave(140, 92, 28, 28, "w", 4) + T(196, 112, "=", "G") + P.verre(222, 56, 64, 88, 64) +
          [[236, 100], [252, 118], [268, 96], [244, 130], [272, 126], [258, 104]].map(([x, y], i) => `<circle class="an-bat" style="--o:.15;--t:${r1(1.2 + .3 * i)}s" cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join("") +
          T(62, 174, "200 g") + T(154, 174, "5 g") + T(254, 174, "205 g") + T(160, 32, "dissous, pas disparu", "s"),
        r: "Le sucre dans l'eau ne disparaît pas : il se dissout, en grains trop petits pour être vus. La balance le prouve : 200 g d'eau et 5 g de sucre font 205 g. On dit « se dissout », pas « fond ».",
        p: "Dissous une cuillerée de sucre dans un fond d'eau. Goûte, puis laisse la soucoupe trois jours près du radiateur. Que reste-t-il quand l'eau est partie ?" },
      { t: "Le café et le filtre", c: "Séparer un liquide de ses morceaux", v: "pince",
        f: P.fond() + P.ombre(162, 188, 50, 4) + `<path class="w" d="M108 36H212L170 100V120H150V100Z"/><path d="M116 48H204L193.500 64H126.500Z" fill="#a8703e"/><path d="M126.500 64H193.500L171 98H149Z" fill="#4a2e17"/><path class="e" style="fill:none" d="M108 36H212L170 100V120H150V100Z"/>` +
          P.lum("M108 36H212L170 100V120H150V100Z") + [0, 1].map((i) => P.an("va", `--dy:20px;--t:${.8 + .5 * i}s`, `<circle cx="${156 + 8 * i}" cy="${126 + 4 * i}" r="3" fill="#4a2e17"/>`)).join("") +
          `<path class="e" d="M198 158q20 0 16 14q-4 10 -18 8"/><path class="w" d="M122 150H198V168Q198 186 180 186H140Q122 186 122 168Z"/><path d="M126 154H194V161H126Z" fill="#4a2e17"/>` +
          P.tg(210, 76, "le marc reste", "s") + T(62, 166, "le café", "s") + T(62, 186, "passe", "s") + P.tg(222, 30, "le filtre", "s"),
        r: "Filtrer sépare un liquide des morceaux solides qu'il transporte : le liquide traverse les trous du filtre, les morceaux restent. Laisser reposer pour qu'ils tombent au fond, c'est décanter.",
        p: "Le filtre à café fait un travail honnête : il laisse passer tout ce qu'on voulait boire, et garde pour lui ce dont personne ne voulait." },
    ],
    chou: [
      { t: "Le citron et le savon", c: "Trier acide, neutre et basique", v: "defi",
        f: P.fond() + [["citron", "#d81e4a"], ["vinaigre", "#cc2b6c"], ["eau", "#6a52c4"], ["bicarbonate", "#3778c1"], ["savon", "#1f9e8a"]].map(([nom, k], i) =>
            P.ombre(43 + 58 * i, 132, 26, 4) + P.verre(22 + 58 * i, 56, 42, 72, 52, k) + T(43 + 58 * i, i % 2 ? 174 : 152, nom, "s")).join("") +
          T(52, 36, "acide", "s") + T(160, 36, "neutre", "s") + T(266, 36, "basique", "s") + `<path class="t" d="M84 31H124M196 31H228"/>`,
        r: "Le jus de chou rouge change de couleur selon ce qu'on y verse : rouge ou rose avec un acide, violet quand c'est neutre, bleu ou vert avec une base. C'est un indicateur.",
        p: "Avec un adulte : fais bouillir trois feuilles de chou rouge, garde le jus violet, verse-le dans cinq verres. Ajoute citron, vinaigre, eau, bicarbonate, savon. Cinq couleurs. On regarde, on ne goûte rien." },
    ],
    paquet: [
      { t: "Deux boîtes et un fil", c: "Voir de quoi est fait un réseau", v: "histoire",
        f: P.fond() + `<path class="e" style="stroke-width:2.500;stroke:#8a6a3a" d="M84 102H236"/>` + boiteDeConserve + `<g transform="translate(320 0) scale(-1 1)">${boiteDeConserve}</g>` +
          P.an("va", "--dx:90px;--t:2.8s", `<rect class="w" x="98" y="88" width="36" height="26" rx="3"/><path class="t" d="M98 90L116 104L134 90"/>`) +
          T(60, 152, "une machine", "s") + T(260, 152, "une machine", "s") + T(160, 134, "un lien", "s") + T(160, 68, "un message", "s") + T(160, 186, "le plus petit réseau du monde", "s"),
        r: "Un réseau, c'est au moins deux machines, un lien entre elles et des messages qui voyagent dessus. Internet, c'est la même idée avec des milliards de machines.",
        p: "Le 29 octobre 1969, deux ordinateurs américains sont reliés pour la première fois. Le premier message devait être « LOGIN ». Tout a planté après deux lettres. Le premier mot d'Internet est donc « LO »." },
    ],
    cadenas: [
      { t: "Le message secret", c: "Coder un message en décalant l'alphabet", v: "histoire",
        f: P.fond() + bande(34, 0, "w", "") + bande(62, 3, "f", "W") + mot(22, "CHAT", "w", "") + mot(178, "FKDW", "f", "W") + F.fl(146, 128, 174, 128, true) +
          T(160, 22, "chaque lettre avance de 3", "s") + T(160, 178, "la clé : 3"),
        r: "Pour coder un message, on remplace chaque lettre par celle qui se trouve trois rangs plus loin dans l'alphabet. Pour le lire, on recule de trois. Le nombre de rangs est la clé.",
        p: "Jules César codait ainsi ses lettres, il y a plus de 2 000 ans. Le défaut de son code : il n'existe que 25 décalages possibles. Un espion patient les essaie tous avant le dîner." },
    ],
    machine: [
      { t: "Ouvert, fermé", c: "Comprendre ce qu'est un bit", v: "chiffre",
        f: P.fond() + [[80, 1], [160, 0], [240, 1]].map(([x, b]) => P.ampoule(x, 62, 24, !!b) + T(x, 144, b, "X")).join("") + T(160, 180, "3 bits : 8 messages possibles", "s"),
        r: "Un bit, c'est un interrupteur : ouvert ou fermé, 0 ou 1. Avec un seul, on dit deux choses. Avec trois, huit. Chaque bit ajouté double le nombre de messages.",
        p: "Une seule photo de téléphone, c'est plusieurs dizaines de millions de bits. Autant d'interrupteurs, tous bien rangés, pour un chat qui bâille." },
    ],
    python: [
      { t: "La recette", c: "Écrire des instructions dans l'ordre", v: "absurde",
        f: P.fond() + `<rect x="20" y="20" width="280" height="78" rx="8" fill="#1f2430" stroke="#141210" stroke-width="4"/>` + code(34, 52, "1", "#7d8590") + code(58, 52, `print(${chaine("3, 2, 1")})`) + code(34, 80, "2", "#7d8590") + code(58, 80, `print(${chaine("Partez !")})`) +
          T(258, 86, "le code", "s W") + F.fl(160, 101, 160, 125, true) + P.pave(20, 128, 280, 60, "w", 8) + code(36, 153, "3, 2, 1", "#141210") + code(36, 177, "Partez !", "#141210") + T(252, 166, "à l'écran", "s"),
        r: "Un programme est une recette : des instructions écrites l'une sous l'autre, que l'ordinateur exécute dans l'ordre, de haut en bas, sans en sauter une.",
        p: "Inverse les deux lignes : Python annonce « Partez ! », puis compte « 3, 2, 1 ». Il ne trouve pas ça bizarre. Il ne trouve jamais rien bizarre." },
    ],
    mbot: [
      { t: "Avancer, tourner", c: "Piloter un robot à deux roues", v: "pince",
        f: P.fond() + [52, 160, 268].map((x) => P.ombre(x, 140, 34, 5) + mbot(x)).join("") + F.fl(12, 132, 12, 84) + F.fl(92, 132, 92, 84) + F.fl(120, 132, 120, 76) + F.fl(200, 132, 200, 110) + F.fl(228, 132, 228, 84) + F.fl(308, 88, 308, 136) +
          T(52, 168, "tout droit", "s") + T(160, 168, "il tourne", "s") + T(268, 168, "il pivote", "s") + T(160, 36, "deux roues, deux moteurs", "s"),
        r: "Le robot a deux roues et un moteur pour chacune. Même vitesse des deux côtés : il va droit. Une roue plus rapide : il tourne. Une en avant, l'autre en arrière : il pivote sur place.",
        p: "Deux roues, deux moteurs, pas de volant. Pour tourner, le robot fait comme un char d'assaut : un côté plus vite que l'autre. C'est moins élégant qu'une voiture, et ça ne rate jamais un créneau." },
    ],
  });
}
