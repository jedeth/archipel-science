// Les cartes du collège, lot 22 : quatre étapes neuves de la 6e (15 décembre 2026, au matin), pour quatre manques du
// parcours de 6e (programme du cycle 3 de 2025) : « Les parts du gâteau » 9 (les décimaux) et 10 (la fraction-quotient),
// « Les briques » 9 (la division euclidienne et les durées), « Géants et minuscules » 11 (les grands nombres). Aucune
// ref. Les faits : La Disme de Simon Stevin, 1585 ; le mètre et le système décimal adoptés en France en 1795 ; la
// environ 8,2 milliards d'habitants sur Terre en 2025 (ONU). Les formes :
// l'histoire et la pique aux parts, la voix aux briques (la seule forme que l'île n'avait pas : à neuf cartes, aucune ne se répète), le chiffre aux géants.
const COLLEGE_22 = {};
{
  // Une grille de cent cases (11 points de côté), « colonnes » colonnes coloriées, et « extra » cases de plus.
  const dix = (x, y, colonnes, extra, couleur) => {
    let lignes = "";
    for (let k = 1; k < 10; k++) lignes += `M${x + 11 * k} ${y}V${y + 110}M${x} ${y + 11 * k}H${x + 110}`;
    return `<rect class="w" x="${x}" y="${y}" width="110" height="110"/>` +
      (colonnes ? `<rect x="${x}" y="${y}" width="${11 * colonnes}" height="110" style="fill:${couleur}"/>` : "") +
      (extra ? `<rect x="${x + 11 * colonnes}" y="${y}" width="11" height="${11 * extra}" style="fill:${couleur}"/>` : "") +
      `<path d="${lignes}" fill="none" stroke="#141210" stroke-opacity=".35" stroke-width="1"/>` +
      `<rect x="${x}" y="${y}" width="110" height="110" fill="none" stroke="#141210" stroke-width="2.5"/>`;
  };
  Object.assign(COLLEGE_22, {
    parts: [
      { t: "Dix parts, cent parts", c: "Passer d'une fraction décimale à un nombre décimal", v: "histoire",
        f: P.fond() + dix(22, 30, 3, 0, "var(--k)") + dix(188, 30, 2, 5, "#f2b705") +
          T(160, 92, ">", "G") + T(77, 168, "3/10 = 0,3", "s") + T(243, 168, "25/100 = 0,25", "s") + T(160, 194, "0,3 = 0,30 : trente centièmes", "s"),
        r: "3/10 s'écrit 0,3 ; 25/100 s'écrit 0,25. Après la virgule, le premier chiffre compte les dixièmes, le deuxième les centièmes. 0,3 = 0,30 : trente centièmes, plus que vingt-cinq. On compare chiffre à chiffre, rang par rang.",
        p: "En 1585, Simon Stevin publie La Disme : écrire les dixièmes, les centièmes, les millièmes comme on écrit les unités. Il annonce que les monnaies et les mesures suivront. La France l'a fait deux siècles plus tard, avec le mètre." },
      { t: "Sept tiers", c: "Comprendre une fraction comme un quotient", v: "pique",
        f: P.fond() + `<path class="e" d="M30 118H290" style="stroke-width:3"/>` +
          `<path class="e" d="M30 106V130M110 106V130M190 106V130M270 106V130" style="stroke-width:3"/>` +
          `<path class="g" d="M56.7 110V126M83.3 110V126M136.7 110V126M163.3 110V126M216.7 110V126M243.3 110V126" style="stroke-width:2"/>` +
          `<circle class="o" cx="216.7" cy="118" r="8"/>` +
          T(30, 152, "0", "s") + T(110, 152, "1", "s") + T(190, 152, "2", "s") + T(270, 152, "3", "s") +
          T(216, 92, "7/3", "G") + T(160, 40, "7 ÷ 3 = 7/3") + T(160, 186, "3 × 7/3 = 7", "s"),
        r: "7/3 est le nombre qui, multiplié par 3, donne 7 : le résultat exact de 7 ÷ 3. Il vaut 2 + 1/3, entre 2 et 3. Sa division ne s'arrête jamais (2,333…) : 7/3 n'est pas un nombre décimal, mais c'est bien un nombre.",
        p: "1/3 = 0,33 ? Multiplie par 3 : 0,99. Il manque un centième. Avec 0,333, il manque un millième. Un tiers n'a pas d'écriture décimale exacte : aucune calculatrice ne l'écrira jamais en entier." },
    ],
    briques: [
      { t: "Deux cents minutes", c: "Utiliser la division euclidienne pour convertir une durée", v: "voix",
        f: P.fond() + `<path class="e" d="M120 36V112M120 66H196" style="stroke-width:3"/>` +
          T(80, 60, "200", "G") + T(158, 58, "60", "G") + T(158, 96, "3", "G") + T(80, 96, "− 180", "s") + T(80, 132, "20", "G") +
          T(80, 160, "reste", "s") + T(158, 124, "quotient", "s") +
          `<circle class="w" cx="252" cy="96" r="46"/><path class="e" d="M252 96V60M252 96L284 116" style="stroke-width:4"/><circle class="e" cx="252" cy="96" r="4"/>` +
          T(252, 172, "3 h 20 min", "s"),
        r: "200 = 60 × 3 + 20 : dans 200 minutes, il y a 3 heures pleines, et il reste 20 minutes. 200 min = 3 h 20 min. Le quotient compte les heures, le reste les minutes : le reste est toujours plus petit que 60.",
        p: "« Je suis le reste. Dans 200 minutes, je suis les 20 qui ne font pas une heure ; dans 150 œufs, les 6 qui réclament une boîte de plus. On m'oublie, et le film finit après minuit. Je suis toujours plus petit que le diviseur. »" },
    ],
    geants: [
      { t: "Huit milliards", c: "Lire et écrire les grands nombres entiers", v: "chiffre",
        f: P.fond() + [["8", "milliards"], ["200", "millions"], ["000", "milliers"], ["000", "unités"]].map(([chiffres, classe], i) =>
          P.pave(18 + 74 * i, 56, 64, 54, i ? "w" : "o", 5) + T(50 + 74 * i, 92, chiffres, "G") + T(50 + 74 * i, i % 2 ? 152 : 132, classe, "s")).join("") +
          T(160, 34, "huit milliards deux cents millions", "s") + T(160, 186, "par trois, depuis la droite", "s"),
        r: "On groupe les chiffres par trois, en partant de la droite : unités, milliers, millions, milliards. 8 200 000 000 se lit « huit milliards deux cents millions ». Un milliard, c'est mille millions.",
        p: "8 200 000 000 : les habitants de la Terre en 2025, environ. Écrit sans espaces, 8200000000, personne ne le lit du premier coup. Les espaces sont là pour les yeux." },
    ],
  });
}

rangerAuCollege(COLLEGE_22);
