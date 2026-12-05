// Les cartes du collège, lot 9 : l'archipel des Réactions (5 décembre 2026, dans la nuit). Cinq cartes, une par étape « C »
// des deux îles déjà dans le jeu : « Le chou rouge » 4, « Vite ou jamais » 1. « La douzaine du chimiste », « La rouille et la
// pile » et « Les chaînes de carbone » n'ont pas de carte du primaire : elles restent dans la brume. « Le laboratoire » a
// ses cartes du Chimiodex, hors océan. Kit de dessin du primaire (P). Une ref (Alien), règle d'OCEAN.md § 5.
const COLLEGE_9 = {};
{
  // La couleur du papier pH : rouge à 0, vert à 7, violet à 14
  const teinte = (ph) => `hsl(${Math.round(ph * 19)} 70% 52%)`;
  // Des bulles qui montent dans un verre
  const bulles = (pts) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#fff" stroke="#141210" stroke-width="1.5"/>`).join("");

  Object.assign(COLLEGE_9, {
    chou: [
      { t: "L'échelle de 0 à 14", c: "Lire le pH d'une solution", v: "histoire",
        f: P.fond() + Array.from({ length: 14 }, (_, k) => `<rect x="${20 + 20 * k}" y="82" width="20" height="38" fill="${teinte(k + .5)}"/>`).join("") + `<rect class="w" style="fill:none" x="20" y="82" width="280" height="38"/>` +
          [[60, "citron"], [160, "eau"], [220, "savon"], [280, "javel"]].map(([x, s]) => `<path class="t" d="M${x} 72V82"/>` + T(x, 64, s, "s")).join("") +
          T(20, 144, "0", "s") + T(160, 144, "7", "s") + T(300, 144, "14", "s") + T(70, 176, "acide", "s") + T(160, 176, "neutre", "s") + T(250, 176, "basique", "s"),
        r: "Le pH dit si une solution est acide ou basique : 7 pour l'eau pure, moins de 7 pour un acide (citron 2, vinaigre 3, estomac 1 à 3), plus de 7 pour une base (bicarbonate 8, savon 10, javel 13). On le mesure avec un papier indicateur ou un pH-mètre. Les valeurs courantes vont de 0 à 14.",
        p: "Le pH est né dans une brasserie. En 1909, à Copenhague, le chimiste de Carlsberg, Søren Sørensen, voulait surveiller l'acidité de la bière, vers pH 4, et il a inventé l'échelle. Les chimistes du monde entier s'en servent depuis, sans toujours savoir qui remercier." },
      { t: "Diluer ne suffit pas", c: "Prévoir l'effet d'une dilution sur le pH", v: "absurde",
        f: P.fond() + P.verre(30, 60, 60, 100, 70, "#e85d8a") + P.verre(130, 60, 60, 100, 70, "#f0a3bd") + P.verre(230, 60, 60, 100, 70, "#f8dbe6") + F.fl(94, 110, 126, 110, true) + F.fl(194, 110, 226, 110, true) +
          T(60, 184, "pH 3", "s") + T(160, 184, "pH 5", "s") + T(260, 184, "pH 6,9", "s") + T(110, 44, "× 100 d'eau", "s") + T(210, 44, "× 100 d'eau", "s"),
        r: "Diluer un acide avec de l'eau fait monter son pH, d'une unité à chaque fois qu'on le dilue dix fois : pH 3, puis 4, puis 5… Il se rapproche de 7 sans jamais le dépasser : l'eau pure est à 7, et on ne peut pas être plus dilué que de l'eau. Une base, elle, descend vers 7. Pour passer de l'autre côté, il faut l'autre camp.",
        p: "Un verre de vinaigre versé dans une piscine olympique est encore un acide, de justesse. Dans toute la Méditerranée, encore, d'un cheveu. Pour en faire une base, il faudrait du savon, pas de l'eau : personne n'a jamais rempli un trou en creusant moins." },
      { t: "Le duel", c: "Comprendre qu'un acide et une base se neutralisent", v: "voix",
        f: P.fond() + P.verre(30, 30, 56, 60, 40, "#e85d8a") + P.verre(234, 30, 56, 60, 40, "#2a9d8f") + F.fl(92, 76, 128, 110, true) + F.fl(228, 76, 192, 110, true) + P.verre(120, 100, 80, 80, 60, "#8e3fb5") +
          T(58, 112, "acide", "s") + T(262, 112, "base", "s") + T(160, 196, "sel + eau : pH 7", "s"),
        r: "Mélangés dans les bonnes proportions, un acide et une base s'annulent : il reste de l'eau et un sel, à pH 7. Acide chlorhydrique et soude donnent du sel de table et de l'eau. Avec le bicarbonate, l'acide produit en plus un gaz, le CO₂ : c'est la mousse du vinaigre sur le bicarbonate. Trop d'un côté, et le mélange reste de ce côté.",
        p: "« Je suis l'acide de ton estomac. Après la raclette, on m'a envoyé un comprimé de bicarbonate. Nous nous sommes battus en duel, et il est resté de l'eau, un peu de sel, et un rot. Le rot, c'est le gaz. Les deux camps ont perdu, l'estomac a gagné. »" },
      { t: "L'acide qui ronge", c: "Savoir ce qu'un acide fait à un métal et au calcaire", v: "pique", ref: "Alien",
        f: P.fond() + T(160, 30, "ça mousse : un gaz s'échappe", "s") + P.verre(60, 46, 100, 124, 96, "#f8dbe6") + `<path class="g" d="M84 160l10-26 30-6 24 12 4 20z"/>` + bulles([[96, 112], [118, 92], [136, 118], [108, 70], [128, 140]]) +
          P.verre(196, 46, 80, 124, 96, "#f8dbe6") + `<path class="e" style="stroke-width:6" d="M236 72V156"/>` + bulles([[224, 120], [248, 98], [226, 86], [250, 134]]) + T(110, 190, "craie + acide", "s") + T(236, 190, "fer + acide", "s"),
        r: "Un acide attaque certains métaux : sur le zinc ou le fer, ça mousse, et le gaz qui s'échappe est du dihydrogène. Sur le calcaire, la craie ou une coquille d'œuf, ça mousse aussi, mais le gaz est du CO₂. C'est pour ça que les pluies acides rongent les statues et qu'un œuf dans le vinaigre perd sa coquille en deux jours. Le cuivre et l'or, eux, résistent à l'acide chlorhydrique.",
        p: "Dans Alien, le sang de la bête traverse trois ponts du vaisseau en quelques secondes. L'acide de ton estomac, pH 2, met toute une nuit pour venir à bout d'un morceau de poulet et ne traverse rien : la paroi se refait tous les trois jours. Le film exagère un peu ; ton estomac, pas du tout." },
    ],
    vite: [
      { t: "Chaud ou froid dans la main", c: "Reconnaître une réaction qui chauffe et une qui refroidit", v: "defi",
        f: P.fond() + P.verre(30, 70, 76, 100, 60, "#eee6d8") + P.thermo(118, 50, 150, 70, "#d1495b") + T(68, 190, "plâtre + eau", "s") + T(118, 36, "chaud", "s") +
          P.verre(184, 70, 76, 100, 60, "#f8dbe6") + bulles([[204, 140], [222, 124], [240, 146], [212, 110], [246, 118]]) + P.thermo(272, 50, 150, 130, "#2b78c5") + T(222, 190, "vinaigre + bicarbonate", "s") + T(272, 36, "froid", "s"),
        r: "Beaucoup de réactions libèrent de la chaleur : une bougie qui brûle, le plâtre qui prend, la chaufferette qui rouille dans la main. D'autres en absorbent et refroidissent leur verre : le vinaigre sur le bicarbonate, le sel qui se dissout dans l'eau. On dit exothermique et endothermique. La chaleur est un produit, ou un ingrédient.",
        p: "Prends deux verres et touche-les de la main avant et après. Dans le premier, du vinaigre sur deux cuillères de bicarbonate : le verre refroidit. Dans le second, du plâtre et un peu d'eau : au bout de dix minutes, il chauffe, et le plâtre est pris. Tes mains sont un thermomètre qui ne tombe jamais en panne." },
    ],
  });
}

rangerAuCollege(COLLEGE_9);
