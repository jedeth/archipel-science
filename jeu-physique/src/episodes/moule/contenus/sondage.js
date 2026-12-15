/*
  ÎLE « LE SONDAGE » : LES FICHES DES ÉTAPES DU PRIMAIRE, DU COLLÈGE ET DE LA SECONDE
  ===================================================================================
  Cinq étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    sondage1 « Le sondage de la cantine »            : compter et ranger des réponses ;
    sondage2 « Le partage équitable »                : calculer une moyenne ;
    sondage3 « Celui du milieu »                     : trouver la médiane ;
    sondage4 « Le milliardaire entre dans le café »  : choisir entre moyenne et médiane ;
    sondage5 « Le graphique menteur »                : lire l'axe avant de lire les barres.

  Deux étapes du collège (14 décembre 2026), qui manquaient au parcours de maths de la seconde
  (chapitre « Les statistiques »). Chacune a son mode dans l'ATELIER DU HASARD :
    sondage6 « Serrés ou éparpillés »                : étendue, quartiles, écart-type ;
    sondage7 « Les deux courbes qui montent »        : une corrélation n'est pas une cause.
  Les quartiles y sont ceux du collège et du lycée : Q1 est la plus petite valeur de la série
  telle qu'au moins un quart des valeurs lui soient inférieures ou égales (Q3 : au moins les
  trois quarts). L'écart-type est celui de la série elle-même : on divise par n.

  Et une étape de la seconde (9 décembre 2026), jouée dans l'ATELIER DU HASARD (quarante
  échantillons et leur fourchette, src/ateliers/mondes/hasard.js) :
    sondage9 « Cent pièces, cent résultats »        : la fluctuation d'échantillonnage, 1/√n.

  Et une étape de la seconde (14 décembre 2026), au bout de l'île, pour une notion qui n'avait pas
  d'étape, jouée dans le MONDE DE L'ARDOISE (src/ateliers/mondes/ardoise.js) :
    sondage10 « Les notes qui pèsent plus » : la moyenne pondérée, la linéarité de la moyenne.
  Et une étape du collège (15 décembre 2026), au bout de l'île, en dessins et tableau, le dernier manque du
  parcours de 3e en maths :
    sondage11 « Des classes de même largeur » : l'histogramme, des classes de même amplitude.

  Le fil de l'île : un groupe, des nombres, et un seul nombre ou un seul dessin pour le
  raconter. On compte d'abord, on résume ensuite, et on apprend à se méfier du résumé.
  Le mot « moyenne » n'apparaît qu'à la trouvaille de l'étape 2, le mot « médiane » qu'à
  celle de l'étape 3 : les étapes suivantes s'en servent comme de mots connus.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/
import { departDuCurseur as departDuHasard, NOTES_DES_CLASSES, NOTE_DE_DEPART } from "../../../ateliers/mondes/hasard.js";

// L'ATELIER DU HASARD : les quarante échantillons et la glissière de leur taille (la seconde),
// les notes d'une classe et la note cerclée, la plage et sa manette (le collège).
// « depart » : la valeur où le curseur part ; departDuHasard (dans hasard.js) la place dans la vue.
function auHasard(donnee, { depart, reglages, objectif, alt }) {
  const { x, y } = departDuHasard(donnee, depart);
  const nom = { echantillons: "la taille n", dispersion: "la note cerclée", correlation: "la manette" }[donnee.mode];
  const figure = { type: "atelier", monde: "hasard", vue: [320, 280], hasard: donnee, corps: [{ id: "x", forme: "disque", x, y, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const LA_SERIE = { cle: "serie", nom: "La série" };
const LA_PROPORTION = { cle: "proportion", nom: "On compte" };
const LA_CLASSE = { cle: "classe", nom: "La classe" };
const LA_MANETTE = { cle: "manette", nom: "On change" };

// Arrondit une coordonnée au dixième, pour des dessins courts à relire.
const n = (x) => Math.round(x * 10) / 10;

// La classe vue de face : 24 têtes en quatre rangées. Celles du fond crient, les autres se taisent.
function laClasse() {
  let svg = "";
  for (let rang = 0; rang < 4; rang += 1) {
    for (let i = 0; i < 6; i += 1) svg += `<circle class="${rang === 0 ? "p" : "c"}" cx="${26 + i * 28}" cy="${32 + rang * 30}" r="10"/>`;
  }
  svg += `<text class="gras rouge" x="190" y="37">« Compote ! »</text>`;
  svg += `<text class="petit doux" x="190" y="90">18 élèves</text><text class="petit doux" x="190" y="104">ne disent rien</text>`;
  return {
    type: "dessin",
    vue: [300, 146],
    alt: "Une classe de 24 élèves, en quatre rangées de six. Les six du fond crient « Compote ! ». Les dix-huit autres ne disent rien.",
    svg,
  };
}

// Une feuille de comptage : une ligne par réponse, un bâton par élève, et le cinquième
// bâton barre les quatre premiers. « lignes » : [["Fruit", 11], …].
function batons(lignes, alt) {
  let svg = "";
  lignes.forEach(([nom, nombre], rang) => {
    const y = 16 + rang * 38;
    svg += `<text class="gras" x="14" y="${y + 16}">${nom}</text>`;
    for (let i = 0; i < nombre; i += 1) {
      const x0 = 104 + Math.floor(i / 5) * 54;
      const dans = i % 5;
      if (dans < 4) svg += `<line class="t" x1="${x0 + dans * 9}" y1="${y}" x2="${x0 + dans * 9}" y2="${y + 22}"/>`;
      else svg += `<line class="t t-accent" x1="${x0 - 6}" y1="${y + 18}" x2="${x0 + 33}" y2="${y + 4}"/>`;
    }
  });
  return { type: "dessin", vue: [300, 16 + lignes.length * 38], alt, svg };
}

// Des tas de billes posés sur une table. « tas » : [{ x, nombre, parRang, texte }].
// « parRang » : le nombre de billes côte à côte (1 : une pile toute droite).
function billes(tas, alt) {
  const rangs = Math.max(...tas.map((t) => Math.ceil(t.nombre / (t.parRang ?? 1))));
  const sol = 14 + rangs * 15;
  let svg = `<line class="t" x1="20" y1="${sol + 1}" x2="280" y2="${sol + 1}"/>`;
  for (const t of tas) {
    const parRang = t.parRang ?? 1;
    for (let i = 0; i < t.nombre; i += 1) {
      const cx = t.x + ((i % parRang) - (parRang - 1) / 2) * 16;
      const cy = sol - 7 - Math.floor(i / parRang) * 15;
      svg += `<circle class="p" cx="${n(cx)}" cy="${cy}" r="7"/>`;
    }
    svg += `<text class="gras" x="${t.x}" y="${sol + 22}" text-anchor="middle">${t.texte}</text>`;
  }
  return { type: "dessin", vue: [300, sol + 32], alt, svg };
}

// Un diagramme en barres dessiné à la main, dont l'axe commence où l'on veut.
// « de » : le nombre écrit en bas de l'axe ; « pas » : l'écart entre deux crans ; « crans » :
// le nombre de crans au-dessus du bas ; « barres » : [{ nom, valeur, classe }] ;
// « alerte » : écrit en rouge le nombre du bas de l'axe.
function graphique({ de, pas, crans, barres, alt, alerte = false }) {
  const bas = 150;
  const cran = 120 / crans;
  let svg = "";
  for (let i = 0; i <= crans; i += 1) {
    const y = n(bas - i * cran);
    if (i > 0) svg += `<line class="d" x1="62" y1="${y}" x2="284" y2="${y}"/>`;
    svg += `<text class="${i === 0 && alerte ? "gras rouge" : "petit"}" x="54" y="${y + 4}" text-anchor="end">${de + i * pas}</text>`;
  }
  const place = 222 / barres.length;
  barres.forEach((barre, rang) => {
    const hauteur = n(((barre.valeur - de) / pas) * cran);
    const x = n(62 + rang * place + (place - 56) / 2);
    svg += `<rect class="${barre.classe ?? "p"}" x="${x}" y="${n(bas - hauteur)}" width="56" height="${hauteur}"/>`;
    svg += `<text class="gras" x="${x + 28}" y="${bas + 18}" text-anchor="middle">${barre.nom}</text>`;
  });
  svg += `<line class="t" x1="62" y1="16" x2="62" y2="${bas}"/><line class="t" x1="62" y1="${bas}" x2="288" y2="${bas}"/>`;
  return { type: "dessin", vue: [300, 178], alt, svg };
}

// Le graphique du journal de l'école : mêmes voix, mais un axe qui commence à 46.
function graphiqueDuJournal(alerte, alt) {
  return graphique({
    de: 46, pas: 2, crans: 3, alerte, alt,
    barres: [{ nom: "Zoo", valeur: 48, classe: "q" }, { nom: "Piscine", valeur: 52 }],
  });
}

// ---- L'étape 6 (collège) : les notes de deux classes ------------------------------------------
// Les douze notes de chaque classe, rangées : les onze notes fixes de l'atelier du hasard, et la
// note cerclée, à 12. Même moyenne, 12 ; la classe A va de 10 à 14, la classe B de 4 à 20.
const NOTES_A = [...NOTES_DES_CLASSES[1].notes, NOTE_DE_DEPART].sort((a, b) => a - b);
const NOTES_B = [...NOTES_DES_CLASSES[2].notes, NOTE_DE_DEPART].sort((a, b) => a - b);
// Sur la ligne des notes, de 0 à 20 : 13 points de dessin par point de note.
const xNote = (v) => 30 + 13 * v;

// Une ligne de notes à la hauteur « y » : l'axe, un trait et un nombre tous les 5 points, et un
// point par élève, empilés quand plusieurs élèves ont la même note.
function ligneDeNotes(notes, y) {
  let traits = "";
  for (let v = 0; v <= 20; v += 5) traits += `M${xNote(v)} ${y}v5`;
  let svg = `<path class="t fin" d="M30 ${y}H290${traits}"/>`;
  for (let v = 0; v <= 20; v += 5) svg += `<text class="petit" x="${xNote(v)}" y="${y + 17}" text-anchor="middle">${v}</text>`;
  const piles = {};
  for (const v of notes) {
    const etage = piles[v] ?? 0;
    piles[v] = etage + 1;
    svg += `<circle class="p" cx="${xNote(v)}" cy="${y - 7 - 12 * etage}" r="5.5"/>`;
  }
  return svg;
}

// Les deux classes l'une sous l'autre, et leur moyenne commune en pointillés. « etendues » :
// un crochet rouge sous chaque ligne, de la plus petite note à la plus grande.
function deuxClasses({ etendues = false, alt }) {
  let svg = `<path class="d" d="M${xNote(12)} 24V178"/><text class="petit" x="${xNote(12)}" y="18" text-anchor="middle">moyenne 12</text>`;
  svg += `<text class="gras" x="30" y="68">classe A</text>` + ligneDeNotes(NOTES_A, 92);
  svg += `<text class="gras" x="30" y="146">classe B</text>` + ligneDeNotes(NOTES_B, 176);
  if (etendues) {
    svg += `<path class="t t-rouge" d="M${xNote(10)} 118v10M${xNote(14)} 118v10M${xNote(10)} 123H${xNote(14)}"/>`;
    svg += `<text class="petit gras rouge" x="${xNote(10) - 8}" y="127" text-anchor="end">14 − 10 = 4</text>`;
    svg += `<path class="t t-rouge" d="M${xNote(4)} 202v10M${xNote(20)} 202v10M${xNote(4)} 207H${xNote(20)}"/>`;
    svg += `<text class="petit gras rouge" x="${xNote(12)}" y="226" text-anchor="middle">20 − 4 = 16</text>`;
  }
  return { type: "dessin", vue: [300, etendues ? 236 : 204], alt, svg };
}

// Les douze notes d'une classe dans douze cases, en quatre paquets de trois. Q1, la dernière note
// du premier paquet, et Q3, la dernière du troisième, sont en couleur. « y » : le haut des cases.
function paquetsDeNotes(nom, notes, y) {
  let svg = `<text class="gras" x="6" y="${y - 8}">${nom}</text>`;
  notes.forEach((v, rang) => {
    const x = 6 + Math.floor(rang / 3) * 74 + (rang % 3) * 22, quartile = rang === 2 || rang === 8;
    svg += `<rect class="${quartile ? "p" : "c"}" x="${x}" y="${y}" width="20" height="22" rx="3"/>`;
    svg += `<text class="${quartile ? "gras blanc" : "gras"}" x="${x + 10}" y="${y + 16}" text-anchor="middle">${v}</text>`;
    if (quartile) svg += `<text class="petit gras" x="${x + 10}" y="${y + 36}" text-anchor="middle">${rang === 2 ? "Q1" : "Q3"}</text>`;
  });
  return svg;
}

// ---- L'étape 7 (collège) : les deux courbes qui montent ----------------------------------------
// Un graphique mois par mois, de janvier à décembre, sans nombres sur l'axe : seule compte la
// forme des courbes. Les hauteurs, de 0 à 100, donnent une allure ; ce ne sont pas des mesures.
const MOIS = ["J", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];
const ALLURES = {
  glaces: [10, 12, 20, 35, 55, 80, 100, 95, 60, 30, 15, 12],
  coups: [2, 3, 8, 20, 40, 70, 95, 90, 45, 15, 4, 2],
  soleil: [18, 26, 40, 54, 66, 78, 86, 80, 62, 42, 26, 18],
};
const xMois = (rang) => 52 + 21 * rang;
const yAllure = (v) => n(164 - 1.2 * v);
const courbe = (valeurs, classe) => `<polyline class="${classe}" points="${valeurs.map((v, rang) => xMois(rang) + " " + yAllure(v)).join(" ")}"/>`;

// Les glaces vendues et les coups de soleil, et leur légende. « soleil » : la troisième courbe,
// en pointillés.
function courbesDeLEte({ soleil = false, alt }) {
  let svg = `<path class="t" d="M40 24V164H290"/>`;
  MOIS.forEach((mois, rang) => { svg += `<text class="petit" x="${xMois(rang)}" y="180" text-anchor="middle">${mois}</text>`; });
  svg += courbe(ALLURES.glaces, "t t-bleu epais") + courbe(ALLURES.coups, "t t-rouge epais");
  svg += `<path class="t t-bleu epais" d="M50 32h18"/><text class="petit" x="74" y="36">glaces vendues</text>`;
  svg += `<path class="t t-rouge epais" d="M50 50h18"/><text class="petit" x="74" y="54">coups de soleil</text>`;
  if (soleil) {
    svg += courbe(ALLURES.soleil, "d t-accent epais");
    svg += `<path class="d t-accent epais" d="M50 68h18"/><text class="petit" x="74" y="72">soleil</text>`;
  }
  return { type: "dessin", vue: [300, 192], alt, svg };
}

// ---- L'atelier de l'ardoise (14 décembre 2026, les étapes neuves de seconde) ----------------
// Un curseur sur la glissière du bas, x = 40 + 240 × s ; le monde de l'ardoise (src/ateliers/mondes/ardoise.js).
function surLArdoise(donnee, { x = 40, nom, reglages, objectif, alt }) {
  const figure = { type: "atelier", monde: "ardoise", vue: [320, 280], ardoise: donnee, corps: [{ id: "c", forme: "disque", x, y: 256, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}

// sondage11 « Des classes de même largeur » (15 décembre 2026 : l'histogramme, en 3e). Trente tailles d'élèves, en cm ;
// rangées par classes de 5 cm, de 145 à 175 : 2, 5, 8, 9, 4, 2 ; par classes de 10 cm, de 140 à 180 : 2, 13, 13, 2.
const TRENTE_TAILLES = [163, 153, 160, 174, 155, 171, 156, 148, 158, 156, 169, 163, 168, 159, 164, 166, 162, 154, 160, 167, 161, 157, 151, 161, 150, 149, 162, 158, 152, 157];
const LES_TRENTE_TAILLES = [0, 10, 20].map((debut, rang) => `<text x="160" y="${32 + 30 * rang}" text-anchor="middle">${TRENTE_TAILLES.slice(debut, debut + 10).join("   ")}</text>`).join("")
  + `<text class="petit doux" x="160" y="112" text-anchor="middle">trente tailles, en cm</text>`;
// Un histogramme : des barres collées, de même largeur, de « depart » cm par pas de « pas » cm ; 240 pixels pour 30 ou
// 40 cm, 8 pixels par élève en hauteur.
function histogramme(effectifs, depart, pas) {
  const largeur = 240 / effectifs.length;
  const barres = effectifs.map((n, k) => `<rect class="bleu" x="${40 + largeur * k}" y="${150 - 8 * n}" width="${largeur}" height="${8 * n}"/>`
    + `<text class="petit" x="${40 + largeur * (k + 0.5)}" y="${144 - 8 * n}" text-anchor="middle">${n}</text>`).join("");
  const bornes = effectifs.map((_, k) => k).concat(effectifs.length).map((k) => `<text class="petit" x="${40 + largeur * k}" y="168" text-anchor="middle">${depart + pas * k}</text>`).join("");
  return barres + `<path class="t" d="M30 150H290"/>` + bornes + `<text class="petit doux" x="160" y="188" text-anchor="middle">taille en cm, par classes de ${pas} cm</text>`;
}

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  sondage1: {
    accroche: [
      "La cantine veut connaître le dessert préféré de la classe : fruit, yaourt ou compote.",
      "Au fond, six élèves crient « Compote ! » très fort. Les dix-huit autres ne disent rien.",
      "Quel dessert la classe préfère-t-elle ?",
    ],
    figure: laClasse(),
    pari: {
      reponses: [
        { id: "a", texte: "La compote : c'est elle qu'on entend le plus" },
        { id: "b", texte: "On ne peut pas encore le savoir" },
        { id: "c", texte: "Aucun : chacun a son goût à lui" },
      ],
      bonne: "b",
      relectures: {
        a: "Six élèves qui crient font plus de bruit que dix-huit qui se taisent. Mais le bruit ne compte pas les avis : une fois tout le monde interrogé, la compote n'a que 6 voix sur 24.",
        b: "Gagné. Tant qu'on n'a pas demandé aux dix-huit autres, on ne sait rien. Une fois les 24 réponses comptées, c'est le fruit qui arrive en tête.",
        c: "Chacun a bien son goût à lui. Mais en comptant toutes les réponses, on voit quand même un dessert passer devant les autres : le fruit, avec 11 voix.",
      },
    },
    gestes: [
      {
        bouton: "Poser la question à chacun",
        figure: batons([["Fruit", 11], ["Yaourt", 7], ["Compote", 6]], "Une feuille de comptage. Fruit : onze bâtons. Yaourt : sept bâtons. Compote : six bâtons. Les bâtons sont groupés par cinq."),
        texte: "On pose la même question aux 24 élèves, l'un après l'autre : « Quel dessert préfères-tu ? » Chacun répond une seule fois. On trace un bâton par réponse. Le cinquième bâton barre les quatre premiers : les paquets de cinq se comptent vite.",
      },
      {
        bouton: "Compter les bâtons",
        figure: {
          type: "tableau",
          entetes: ["Dessert", "Élèves"],
          lignes: [["Fruit", "11"], ["Yaourt", "7"], ["Compote", "6"], ["En tout", "24"]],
          alt: "Un tableau : fruit, 11 élèves ; yaourt, 7 élèves ; compote, 6 élèves ; en tout, 24 élèves.",
        },
        texte: "On compte les bâtons et on range les nombres dans un tableau : 11 pour le fruit, 7 pour le yaourt, 6 pour la compote. 11 + 7 + 6 = 24 : personne n'a été oublié.",
      },
      {
        bouton: "Dessiner les barres",
        figure: {
          type: "barres",
          barres: [{ nom: "Fruit", valeur: 11 }, { nom: "Yaourt", valeur: 7, classe: "q" }, { nom: "Compote", valeur: 6, classe: "q" }],
          unite: "élèves",
          alt: "Trois barres : fruit, 11 élèves, la plus haute ; yaourt, 7 élèves ; compote, 6 élèves, la plus basse.",
        },
        texte: "Chaque barre monte jusqu'à son nombre. D'un coup d'œil, on voit que le fruit arrive en tête. La compote, qui faisait le plus de bruit, est dernière.",
      },
    ],
    aRefaire: "Pose la même question à dix personnes autour de toi : « Quelle saison préfères-tu ? » Trace un bâton par réponse, compte, puis dessine une barre par saison.",
    defis: [
      {
        type: "choix",
        consigne: "On a demandé à chaque élève d'une classe son sport préféré. Quel sport arrive en tête ?",
        figure: {
          type: "barres",
          barres: [{ nom: "Foot", valeur: 8 }, { nom: "Natation", valeur: 10 }, { nom: "Danse", valeur: 5 }, { nom: "Vélo", valeur: 3 }],
          alt: "Quatre barres : foot 8, natation 10, danse 5, vélo 3.",
        },
        reponses: [{ id: "a", texte: "Le foot" }, { id: "b", texte: "La danse" }, { id: "c", texte: "La natation" }],
        bonne: "c",
        relectures: {
          a: "Le foot a une haute barre, mais pas la plus haute : 8 élèves. Cherche la barre qui monte encore plus haut.",
          b: "La danse a 5 élèves. Deux barres montent plus haut qu'elle. Laquelle est la plus haute de toutes ?",
          c: "Oui. La barre de la natation est la plus haute : 10 élèves l'ont choisie.",
        },
      },
      {
        type: "nombre",
        consigne: "Chaque élève a donné son animal préféré, une seule fois. Combien d'élèves ont répondu ?",
        figure: {
          type: "tableau",
          entetes: ["Animal", "Élèves"],
          lignes: [["Chat", "9"], ["Chien", "8"], ["Lapin", "6"], ["Poisson", "3"]],
          alt: "Un tableau : chat, 9 élèves ; chien, 8 élèves ; lapin, 6 élèves ; poisson, 3 élèves.",
        },
        attendu: 26,
        unite: "élèves",
        reussi: "Oui : 9 + 8 + 6 + 3 = 26. Chaque élève est compté une fois, dans une seule ligne.",
        rate: "Chaque élève est dans une seule ligne du tableau. Pour les avoir tous, il faut réunir les quatre lignes.",
        indices: {
          "9": "9, c'est le nombre d'élèves qui ont choisi le chat. On cherche tous ceux qui ont répondu, quel que soit leur animal.",
          "4": "4, c'est le nombre d'animaux proposés. On cherche le nombre d'élèves : réunis les quatre lignes.",
        },
      },
      {
        type: "cocher",
        consigne: "Tu veux connaître le jeu préféré de ta classe. Coche tout ce qui fait une bonne enquête.",
        elements: [
          { id: "a", texte: "Poser la même question à chaque élève" },
          { id: "b", texte: "Demander seulement à ses trois meilleurs amis" },
          { id: "c", texte: "Tracer un bâton par réponse, puis compter" },
          { id: "d", texte: "Écouter ceux qui répondent le plus fort" },
          { id: "e", texte: "Changer de question d'un élève à l'autre" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. La même question pour tous, et chaque réponse comptée une fois. Trois amis ou quelques voix fortes ne disent pas ce que pense toute la classe.",
        rate: "Pas tout à fait. Demande-toi, pour chaque ligne : est-ce que tous les élèves sont entendus, et est-ce qu'ils répondent tous à la même question ?",
      },
    ],
    mots: [
      { mot: "Le sondage", texte: "Une enquête : on pose la même question à chaque personne d'un groupe, puis on compte les réponses pour savoir ce que le groupe pense." },
      { mot: "Le tableau", texte: "Il range les réponses : une ligne par choix, et à côté le nombre de personnes qui l'ont donné." },
      { mot: "Le diagramme en barres", texte: "Un dessin des mêmes nombres : une barre par choix, d'autant plus haute que le nombre est grand." },
    ],
  },

  // -------------------------------------------------------------------------------------
  sondage2: {
    accroche: [
      "Trois amis ont gagné des billes à la kermesse : 2 pour le premier, 9 pour le deuxième, 4 pour le troisième.",
      "Ils veulent que chacun reparte avec le même nombre de billes.",
      "Combien de billes chacun aura-t-il ?",
    ],
    figure: billes([{ x: 70, nombre: 2, texte: "2" }, { x: 150, nombre: 9, texte: "9" }, { x: 230, nombre: 4, texte: "4" }], "Trois piles de billes : une pile de 2, une pile de 9 et une pile de 4."),
    pari: {
      reponses: [
        { id: "a", texte: "4 billes, comme celui du milieu" },
        { id: "b", texte: "Impossible : il restera des billes" },
        { id: "c", texte: "5 billes" },
      ],
      bonne: "c",
      relectures: {
        a: "4 est bien le nombre du milieu quand on range 2, 4 et 9. Mais si chacun prend 4 billes, cela fait 12 : il en reste 3 sur la table. En les partageant aussi, chacun arrive à 5.",
        b: "On pourrait le craindre. Mais ici le compte tombe juste : il y a 15 billes en tout, et 15 partagé en trois donne 5 chacun, sans reste.",
        c: "Gagné. 2 + 9 + 4 = 15 billes en tout, et 15 partagé en trois donne 5 chacun.",
      },
    },
    gestes: [
      {
        bouton: "Tout mettre en commun",
        figure: billes([{ x: 150, nombre: 15, parRang: 5, texte: "15 billes en tout" }], "Un seul tas de 15 billes, en trois rangées de cinq."),
        texte: "Les trois amis versent leurs billes dans un seul tas. On compte : 2 + 9 + 4 = 15 billes.",
      },
      {
        bouton: "Partager en trois parts égales",
        figure: billes([{ x: 70, nombre: 5, texte: "5" }, { x: 150, nombre: 5, texte: "5" }, { x: 230, nombre: 5, texte: "5" }], "Trois piles de billes de la même hauteur : 5 billes chacune."),
        texte: "On distribue les 15 billes, une par une, à tour de rôle. 15 partagé en 3, cela fait 5. Chacun repart avec 5 billes, et le total n'a pas changé : 5 + 5 + 5 = 15.",
      },
    ],
    aRefaire: "Prends trois poignées de pâtes crues et compte chacune. Mets tout en commun, puis partage en trois tas égaux. S'il reste une ou deux pâtes, mets-les de côté.",
    defis: [
      {
        type: "nombre",
        consigne: "Quatre amis ont 1, 3, 4 et 12 images. Ils mettent tout en commun, puis partagent en parts égales. Combien d'images pour chacun ?",
        attendu: 5,
        unite: "images",
        reussi: "Oui : 1 + 3 + 4 + 12 = 20 images, et 20 partagé en quatre donne 5 chacun.",
        rate: "Deux temps : d'abord le total des images, ensuite le partage entre les quatre amis.",
        indices: {
          "20": "20, c'est le total des images. Il reste à le partager entre les quatre amis.",
          "4": "4, c'est le nombre d'amis. Cherche d'abord le total des images, puis partage-le en quatre.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche chaque groupe où le partage équitable donne 6 à chacun.",
        elements: [
          { id: "a", texte: "Deux amis : 5 et 7" },
          { id: "b", texte: "Trois amis : 2, 6 et 10" },
          { id: "c", texte: "Trois amis : 1, 2 et 6" },
          { id: "d", texte: "Deux amis : 0 et 12" },
          { id: "e", texte: "Trois amis : 6, 7 et 8" },
        ],
        bonnes: ["a", "b", "d"],
        reussi: "Oui. 5 + 7 = 12, à deux cela fait 6. 2 + 6 + 10 = 18, à trois cela fait 6. Et 0 + 12 = 12, à deux : 6 aussi. Celui qui n'a rien compte quand même dans le partage.",
        rate: "Pour chaque groupe, cherche le total, puis partage-le entre les amis. Attention : celui qui a 0 est quand même un ami à servir.",
      },
      {
        type: "choix",
        consigne: "Trois enfants ont 1, 2 et 9 autocollants. Ils partagent tout équitablement. Combien chacun en aura-t-il ?",
        reponses: [
          { id: "a", texte: "2, le nombre du milieu" },
          { id: "b", texte: "5, à mi-chemin entre 1 et 9" },
          { id: "c", texte: "4" },
        ],
        bonne: "c",
        relectures: {
          a: "2 est au milieu quand on range 1, 2 et 9. Mais si chacun prend 2 autocollants, il en reste 6 à distribuer. Compte le total, puis partage-le en trois.",
          b: "5 est à mi-chemin entre le plus petit et le plus grand. Mais c'est le total qui compte : à 5 chacun, il faudrait 15 autocollants, et il n'y en a pas autant.",
          c: "Oui : 1 + 2 + 9 = 12, et 12 partagé en trois donne 4. Personne n'avait 4 au départ : le partage équitable peut donner un nombre que personne n'avait.",
        },
      },
    ],
    mots: [
      { mot: "La moyenne", texte: "Le nombre que chacun aurait si on mettait tout en commun et qu'on partageait en parts égales. La moyenne de 2, 9 et 4 est 5." },
      { mot: "Additionner, puis diviser", texte: "Pour la calculer, on additionne toutes les valeurs, puis on divise par leur nombre : 2 + 9 + 4 = 15, et 15 ÷ 3 = 5." },
      { mot: "Un nombre de partage", texte: "La moyenne n'est pas toujours une des valeurs de départ. Avec 1, 2 et 9, elle vaut 4, et personne n'avait 4." },
    ],
  },

  // -------------------------------------------------------------------------------------
  sondage3: {
    accroche: [
      "Cinq amis lancent le ballon le plus loin possible. Sur la feuille, dans l'ordre de passage : 7 m, 3 m, 13 m, 5 m et 2 m.",
      "On cherche le lancer du milieu : ni parmi les plus longs, ni parmi les plus courts.",
      "Lequel est-ce ?",
    ],
    figure: {
      type: "tableau",
      entetes: ["1er", "2e", "3e", "4e", "5e"],
      lignes: [["7 m", "3 m", "13 m", "5 m", "2 m"]],
      alt: "Les cinq lancers dans l'ordre de passage : 7 mètres, 3 mètres, 13 mètres, 5 mètres, 2 mètres.",
    },
    pari: {
      reponses: [
        { id: "a", texte: "Le lancer de 5 m" },
        { id: "b", texte: "Le lancer de 13 m : il est au milieu de la feuille" },
        { id: "c", texte: "6 m : la moyenne des cinq lancers" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Une fois les lancers rangés, 2, 3, 5, 7, 13, celui de 5 m est au milieu : deux lancers plus courts, deux plus longs.",
        b: "13 m est au milieu de la feuille parce que cet ami est passé en troisième. Mais c'est le plus long lancer de tous. En rangeant les lancers par longueur, celui du milieu est 5 m.",
        c: "6 m, c'est bien la moyenne : 30 m en tout, partagés en cinq. Mais personne n'a lancé à 6 m, et il y a trois lancers plus courts pour deux plus longs. Celui du milieu, c'est 5 m.",
      },
    },
    gestes: [
      {
        bouton: "Ranger du plus court au plus long",
        figure: {
          type: "tableau",
          lignes: [["2 m", "3 m", "5 m", "7 m", "13 m"]],
          alt: "Les cinq lancers rangés du plus court au plus long : 2, 3, 5, 7 et 13 mètres.",
        },
        texte: "L'ordre de passage ne dit rien de la longueur des lancers. On les range donc du plus court au plus long : 2 m, 3 m, 5 m, 7 m, 13 m.",
      },
      {
        bouton: "Chercher celui du milieu",
        figure: {
          type: "tableau",
          lignes: [["2 m", "3 m", "5 m", "7 m", "13 m"]],
          surligner: [[0, 2]],
          alt: "Les cinq lancers rangés. Celui de 5 mètres, à la troisième place, est surligné : deux lancers avant lui, deux après.",
        },
        texte: "Le lancer de 5 m est au milieu de la file : deux lancers sont plus courts, deux sont plus longs. Autant avant qu'après. Le 13 m, lui, était au milieu de la feuille, mais il se retrouve tout au bout.",
      },
    ],
    aRefaire: "Prends cinq crayons de longueurs différentes. Range-les du plus court au plus long. Celui du milieu a deux crayons plus courts que lui, et deux plus longs.",
    defis: [
      {
        type: "nombre",
        consigne: "Voici les pointures de sept enfants, déjà rangées. Quelle pointure est au milieu ?",
        figure: {
          type: "tableau",
          lignes: [["30", "31", "33", "34", "35", "36", "38"]],
          alt: "Sept pointures rangées de la plus petite à la plus grande : 30, 31, 33, 34, 35, 36 et 38.",
        },
        attendu: 34,
        reussi: "Oui : 34. Trois pointures avant elle, trois après.",
        rate: "Cherche la pointure qui a autant de voisines à sa gauche qu'à sa droite.",
        indices: {
          "35": "Compte de chaque côté : avant 35, il y a quatre pointures, et après, seulement deux. Il en faut autant des deux côtés.",
          "33": "Compte de chaque côté : avant 33, il y a deux pointures, et après, quatre. Il en faut autant des deux côtés.",
        },
      },
      {
        type: "ranger",
        consigne: "Cinq enfants se mesurent. Range leurs tailles de la plus petite à la plus grande : celle du milieu sera à la troisième place.",
        elements: [
          { id: "a", texte: "1,42 m" },
          { id: "b", texte: "1,28 m" },
          { id: "c", texte: "1,50 m" },
          { id: "d", texte: "1,35 m" },
          { id: "e", texte: "1,31 m" },
        ],
        ordre: ["b", "e", "d", "a", "c"],
        reussi: "Oui : 1,28 m, 1,31 m, 1,35 m, 1,42 m, 1,50 m. La taille du milieu est 1,35 m : deux enfants sont plus petits, deux sont plus grands.",
        rate: "Pas tout à fait. Toutes les tailles commencent par 1 mètre : compare les centimètres, 42, 28, 50, 35 et 31.",
      },
      {
        type: "choix",
        consigne: "Cinq élèves ont fait une dictée notée sur 10. Le tableau les donne dans l'ordre de l'alphabet. Qui a la note du milieu ?",
        figure: {
          type: "tableau",
          entetes: ["Élève", "Note"],
          lignes: [["Ana", "9"], ["Bilal", "4"], ["Chloé", "2"], ["Dan", "7"], ["Eva", "6"]],
          alt: "Un tableau de notes sur 10, par ordre alphabétique : Ana 9, Bilal 4, Chloé 2, Dan 7, Eva 6.",
        },
        reponses: [{ id: "a", texte: "Chloé" }, { id: "b", texte: "Dan" }, { id: "c", texte: "Eva" }],
        bonne: "c",
        relectures: {
          a: "Chloé est au milieu du tableau, mais c'est l'alphabet qui l'a placée là. Elle a la plus petite note des cinq. Range d'abord les notes de la plus petite à la plus grande.",
          b: "Dan a 7. Trois notes sont plus petites que la sienne, et une seule est plus grande : il n'est pas au milieu. Range les cinq notes et compte de chaque côté.",
          c: "Oui. Les notes rangées donnent 2, 4, 6, 7, 9. Le 6 d'Eva est au milieu : deux notes avant, deux après. Sa place dans le tableau ne compte pas.",
        },
      },
    ],
    mots: [
      { mot: "La médiane", texte: "La valeur du milieu, une fois toutes les valeurs rangées de la plus petite à la plus grande. Il y en a autant avant qu'après." },
      { mot: "Ranger d'abord", texte: "L'ordre dans lequel les valeurs sont écrites ne compte pas. On les range toujours avant de chercher celle du milieu." },
      { mot: "Médiane et moyenne", texte: "Ce sont deux nombres différents. Pour 2, 3, 5, 7 et 13, la médiane est 5 et la moyenne est 6." },
    ],
  },

  // -------------------------------------------------------------------------------------
  sondage4: {
    accroche: [
      "Dans un café, neuf clients ont chacun 2 000 € à la banque.",
      "Un dixième client pousse la porte : un milliardaire, qui possède 1 000 000 000 €.",
      "Un journaliste calcule ce que possède un client du café, en moyenne. Quel nombre va-t-il trouver ?",
    ],
    figure: {
      type: "tableau",
      entetes: ["Dans le café", "À la banque"],
      lignes: [["9 clients", "2 000 € chacun"], ["1 milliardaire", "1 000 000 000 €"]],
      alt: "Un tableau : neuf clients ont 2 000 euros chacun, un milliardaire a un milliard d'euros.",
    },
    pari: {
      reponses: [
        { id: "a", texte: "Environ 2 000 € : un seul client ne change presque rien" },
        { id: "b", texte: "Un milliard d'euros : c'est le plus riche qui compte" },
        { id: "c", texte: "Plus de cent millions d'euros" },
      ],
      bonne: "c",
      relectures: {
        a: "Un seul client sur dix, cela semble peu. Mais son milliard est mis en commun avec le reste, puis partagé en dix : la moyenne grimpe à 100 001 800 €. Avant son arrivée, elle était de 2 000 €.",
        b: "Un milliard, c'est ce que possède le plus riche, pas la moyenne. Pour la moyenne, on met tout en commun et on partage en dix : cela fait un peu plus de cent millions d'euros.",
        c: "Gagné. Le total dépasse un milliard, et on le partage en dix : la moyenne vaut 100 001 800 €, plus de cent millions.",
      },
    },
    gestes: [
      {
        bouton: "Calculer la moyenne",
        figure: {
          type: "tableau",
          lignes: [["9 fois 2 000 €", "18 000 €"], ["Le milliardaire", "1 000 000 000 €"], ["En tout", "1 000 018 000 €"], ["Partagé en 10", "100 001 800 €"]],
          surligner: [[3, 1]],
          alt: "Le calcul de la moyenne : 18 000 euros plus un milliard font 1 000 018 000 euros ; partagés en dix, cela fait 100 001 800 euros.",
        },
        texte: "On met tout en commun : 18 000 € pour les neuf clients, plus un milliard. On partage en dix : 100 001 800 €. La moyenne dépasse cent millions d'euros. Pourtant, neuf clients sur dix n'ont toujours que 2 000 €.",
      },
      {
        bouton: "Chercher la médiane",
        figure: {
          type: "dessin",
          vue: [300, 110],
          alt: "Dix clients rangés du moins riche au plus riche. Les neuf premiers ont 2 000 euros, le dixième un milliard. Le cinquième et le sixième, au milieu, sont en rouge.",
          svg: `
            <circle class="c" cx="24" cy="50" r="10"/>
            <circle class="c" cx="52" cy="50" r="10"/>
            <circle class="c" cx="80" cy="50" r="10"/>
            <circle class="c" cx="108" cy="50" r="10"/>
            <circle class="rouge" cx="136" cy="50" r="10"/>
            <circle class="rouge" cx="164" cy="50" r="10"/>
            <circle class="c" cx="192" cy="50" r="10"/>
            <circle class="c" cx="220" cy="50" r="10"/>
            <circle class="c" cx="248" cy="50" r="10"/>
            <circle class="p" cx="276" cy="50" r="10"/>
            <text class="gras rouge" x="150" y="26" text-anchor="middle">le milieu</text>
            <text class="petit gras" x="292" y="26" text-anchor="end">1 milliard</text>
            <path class="t fin" d="M14 68v6h244v-6"/>
            <text class="petit" x="136" y="92" text-anchor="middle">2 000 € chacun</text>`,
        },
        texte: "On range les dix fortunes de la plus petite à la plus grande. Avec dix valeurs, il y en a deux au milieu : la 5e et la 6e. Elles valent toutes les deux 2 000 €. La médiane reste à 2 000 € : le milliardaire, tout au bout, ne la fait pas bouger.",
      },
      {
        bouton: "Comparer les deux nombres",
        figure: null,
        texte: "La moyenne a bondi, la médiane n'a pas bougé. Ici, c'est la médiane qui ressemble le plus aux clients du café : neuf sur dix ont 2 000 €.",
      },
    ],
    aRefaire: "Écris l'argent de poche de cinq enfants inventés : 2 €, 2 €, 3 €, 3 € et 90 €. Calcule la moyenne, cherche la médiane, et demande-toi laquelle ressemble le plus au groupe.",
    defis: [
      {
        type: "nombre",
        consigne: "Cinq pêcheurs rentrent au port. Quatre ont pris 1 poisson chacun. Le cinquième en a pris 46. Quelle est la moyenne ?",
        attendu: 10,
        unite: "poissons",
        reussi: "Oui : 4 + 46 = 50 poissons en tout, et 50 partagé en cinq donne 10. Pourtant, aucun pêcheur n'a pris 10 poissons.",
        rate: "Pour la moyenne, on met tous les poissons en commun, puis on partage entre les cinq pêcheurs.",
        indices: {
          "1": "1 poisson, c'est la médiane : la valeur du milieu. Pour la moyenne, mets tous les poissons en commun, puis partage en cinq.",
          "50": "50, c'est le total des poissons. Il reste à le partager entre les cinq pêcheurs.",
        },
      },
      {
        type: "choix",
        consigne: "Sept amis reçoivent chaque semaine 2 €, 2 €, 3 €, 3 €, 3 €, 4 € et 60 €. La moyenne est 11 €, la médiane 3 €. Quel nombre décrit le mieux ce que reçoit un ami du groupe ?",
        reponses: [
          { id: "a", texte: "11 €, la moyenne" },
          { id: "b", texte: "3 €, la médiane" },
          { id: "c", texte: "60 €, le plus gros montant" },
        ],
        bonne: "b",
        relectures: {
          a: "11 €, c'est bien la moyenne : 77 € partagés en sept. Mais six amis sur sept reçoivent 4 € ou moins. C'est le 60 € qui tire la moyenne vers le haut.",
          b: "Oui. Six amis sur sept reçoivent entre 2 € et 4 € : la médiane, 3 €, leur ressemble. La moyenne est tirée vers le haut par le seul ami qui reçoit 60 €.",
          c: "60 €, c'est ce que reçoit un seul ami, le mieux servi. Les six autres ont 4 € ou moins. Cherche le nombre qui ressemble à la plupart d'entre eux.",
        },
      },
      {
        type: "cocher",
        consigne: "Dans un village de 100 habitants, 99 gagnent 1 500 € par mois. Le dernier, un champion, gagne 1 000 000 € par mois. Coche les phrases vraies.",
        elements: [
          { id: "a", texte: "La médiane est 1 500 €" },
          { id: "b", texte: "La moyenne reste proche de 1 500 €" },
          { id: "c", texte: "La moyenne dépasse 10 000 €" },
          { id: "d", texte: "La plupart des habitants gagnent plus que la moyenne" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. Le champion est seul, mais son million partagé en cent fait déjà 10 000 € par habitant : la moyenne vaut 11 485 €. La médiane, elle, reste à 1 500 €, comme 99 habitants sur 100.",
        rate: "Le champion est seul sur cent. Mais partage son million entre les 100 habitants : combien cela fait-il pour chacun ? Compare avec 1 500 €.",
      },
    ],
    mots: [
      { mot: "La moyenne s'emballe", texte: "Une seule valeur énorme suffit à tirer la moyenne très loin. Avec le milliardaire, elle dépasse cent millions d'euros." },
      { mot: "La médiane résiste", texte: "Elle ne regarde que le milieu de la file. Une valeur énorme, tout au bout, ne la fait pas bouger : elle reste à 2 000 €." },
      { mot: "Choisir son nombre", texte: "Quand quelques valeurs sont très loin des autres, la médiane décrit mieux le groupe que la moyenne." },
    ],
  },

  // -------------------------------------------------------------------------------------
  sondage5: {
    accroche: [
      "Cent élèves ont voté pour la sortie de fin d'année : le zoo ou la piscine.",
      "Le journal de l'école publie ce graphique, sous le titre « La piscine écrase le zoo ! ».",
      "La piscine a-t-elle vraiment écrasé le zoo ?",
    ],
    figure: graphiqueDuJournal(false, "Un diagramme en barres. L'axe est gradué de 46 à 52. La barre du zoo monte jusqu'à 48, celle de la piscine jusqu'à 52 : elle est trois fois plus haute."),
    pari: {
      reponses: [
        { id: "a", texte: "Non : elle gagne de justesse, 52 voix à 48" },
        { id: "b", texte: "Oui : elle a trois fois plus de voix" },
        { id: "c", texte: "Oui : le zoo n'a presque aucune voix" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. L'axe commence à 46, pas à 0 : la piscine a 52 voix, le zoo 48. Quatre voix d'écart sur cent, c'est une victoire de justesse.",
        b: "La barre de la piscine est bien trois fois plus haute. Mais l'axe commence à 46 : les barres sont coupées. Les vrais nombres sont 52 et 48, et 52 est loin d'être le triple de 48.",
        c: "La barre du zoo est toute petite parce que l'axe commence à 46 : il lui manque ses 46 premières voix. Le zoo en a 48, presque la moitié des cent votants.",
      },
    },
    gestes: [
      {
        bouton: "Lire l'axe",
        figure: graphiqueDuJournal(true, "Le même diagramme. Le nombre du bas de l'axe, 46, est écrit en rouge : l'axe ne commence pas à zéro."),
        texte: "L'axe ne part pas de 0 : il commence à 46. Chaque barre a perdu son bas. Celle du zoo s'arrête en face de 48, celle de la piscine en face de 52. Au-dessus de 46, l'une monte de 2 et l'autre de 6 : trois fois plus.",
      },
      {
        bouton: "Redessiner à partir de zéro",
        figure: {
          type: "barres",
          barres: [{ nom: "Zoo", valeur: 48, classe: "q" }, { nom: "Piscine", valeur: 52 }],
          unite: "voix",
          alt: "Le diagramme redessiné à partir de zéro : zoo 48 voix, piscine 52 voix. Les deux barres ont presque la même hauteur.",
        },
        texte: "Mêmes nombres, 48 et 52, mais cette fois les barres partent de 0. Elles ont presque la même hauteur. C'est le choix de l'axe qui faisait paraître une barre trois fois plus haute que l'autre.",
      },
    ],
    aRefaire: "Dans un journal ou une publicité, cherche un graphique en barres. Regarde d'abord où commence son axe : à 0, ou plus haut ?",
    defis: [
      {
        type: "nombre",
        consigne: "Une bibliothèque compte les livres prêtés. Combien de livres ont été prêtés lundi ?",
        figure: graphique({
          de: 20, pas: 5, crans: 3,
          barres: [{ nom: "Lundi", valeur: 25, classe: "q" }, { nom: "Mardi", valeur: 35 }],
          alt: "Un diagramme en barres dont l'axe est gradué de 20 à 35, de 5 en 5. La barre de lundi s'arrête en face de 25, celle de mardi en face de 35.",
        }),
        attendu: 25,
        unite: "livres",
        reussi: "Oui : la barre de lundi s'arrête en face de 25. L'axe commence à 20 : la barre est courte, mais le nombre ne l'est pas.",
        rate: "Suis du doigt le haut de la barre de lundi jusqu'à l'axe, et lis le nombre écrit en face.",
        indices: {
          "5": "5, c'est ce que la barre dépasse au-dessus du bas du graphique. Mais le bas n'est pas à 0 : regarde le nombre écrit tout en bas de l'axe.",
          "1": "Tu as compté un cran. Lis plutôt le nombre écrit sur l'axe, en face du haut de la barre.",
        },
      },
      {
        type: "nombre",
        consigne: "Deux marchands ont vendu 92 et 98 glaces. Sur ce graphique, la barre de Léa paraît combien de fois plus haute que celle de Tom ?",
        figure: graphique({
          de: 90, pas: 2, crans: 4,
          barres: [{ nom: "Tom", valeur: 92, classe: "q" }, { nom: "Léa", valeur: 98 }],
          alt: "Un diagramme en barres dont l'axe est gradué de 90 à 98, de 2 en 2. La barre de Tom s'arrête à 92, celle de Léa à 98.",
        }),
        attendu: 4,
        unite: "fois",
        reussi: "Oui. Au-dessus de 90, la barre de Tom monte de 2 et celle de Léa de 8 : quatre fois plus haute. Pourtant Léa n'a vendu que 6 glaces de plus, sur presque cent.",
        rate: "Compte les crans que chaque barre monte au-dessus du bas du graphique, puis compare.",
        indices: {
          "6": "6, c'est l'écart entre les deux ventes. On cherche autre chose : la hauteur de chaque barre sur le dessin, l'une comparée à l'autre.",
          "1": "Ce serait vrai avec un axe qui part de 0 : 92 et 98 sont presque égaux. Mais ici l'axe commence à 90. Compte les crans de chaque barre.",
        },
      },
      {
        type: "choix",
        consigne: "Regarde bien ce graphique avant de répondre. Y a-t-il vraiment deux fois plus de chats que de chiens ?",
        figure: graphique({
          de: 0, pas: 10, crans: 3,
          barres: [{ nom: "Chiens", valeur: 10, classe: "q" }, { nom: "Chats", valeur: 20 }],
          alt: "Un diagramme en barres dont l'axe est gradué de 0 à 30, de 10 en 10. La barre des chiens s'arrête à 10, celle des chats à 20.",
        }),
        reponses: [
          { id: "a", texte: "Non : une barre deux fois plus haute, c'est encore un piège" },
          { id: "b", texte: "Oui : l'axe part de 0, les hauteurs disent vrai" },
          { id: "c", texte: "On ne peut pas le savoir avec un graphique" },
        ],
        bonne: "b",
        relectures: {
          a: "Regarde l'axe : cette fois, il part de 0. Les barres sont entières : 20 chats, 10 chiens, et 20 est bien le double de 10. Un graphique ne trompe pas toujours : c'est son axe qui le dit.",
          b: "Oui. L'axe part de 0, les barres sont entières : 20 chats pour 10 chiens, le double. Tu as lu l'axe avant de lire les barres.",
          c: "On peut le savoir, à condition de lire l'axe. Ici il part de 0 et donne les nombres : 20 chats, 10 chiens. Compare-les.",
        },
      },
    ],
    mots: [
      { mot: "L'axe", texte: "La ligne graduée sur le côté du graphique. C'est elle qui donne la valeur de chaque barre : on la lit en premier." },
      { mot: "L'axe tronqué", texte: "Un axe coupé : il ne commence pas à 0. Les barres perdent leur bas, et un petit écart paraît énorme. Avec un axe qui commence à 46, 52 semble le triple de 48." },
      { mot: "Les nombres avant les barres", texte: "Avant de croire la hauteur des barres, on compare les nombres : 52 contre 48, c'est quatre de plus, pas trois fois plus." },
    ],
  },

  // -------------------------------------------------------------------------------------
  // Le collège (14 décembre 2026). Les douze notes de chaque classe : voir NOTES_A et NOTES_B.
  // Classe A : moyenne 12, étendue 4, Q1 = 11, Q3 = 13, écart-type √(14/12) ≈ 1,08.
  // Classe B : moyenne 12, étendue 16, Q1 = 7, Q3 = 15, écart-type √(302/12) ≈ 5,02.
  // Recalculés par hasard-college.test.js.
  sondage6: {
    accroche: [
      "Deux classes ont passé le même contrôle, noté sur 20. Leur moyenne est la même : 12.",
      "Dans la classe A, toutes les notes vont de 10 à 14. Dans la classe B, il y a des 4 et des 20.",
      "Quel deuxième nombre donner, à côté de la moyenne, pour raconter cette différence ?",
    ],
    figure: deuxClasses({ alt: "Les douze notes de chaque classe, un point par élève, sur une ligne de 0 à 20. Classe A : de 10 à 14, serrées. Classe B : de 4 à 20, éparpillées. Même moyenne : 12." }),
    pari: {
      reponses: [
        { id: "a", texte: "La médiane, la note du milieu" },
        { id: "b", texte: "Aucun : même moyenne, mêmes classes" },
        { id: "c", texte: "L'écart entre la note la plus basse et la plus haute" },
      ],
      bonne: "c",
      relectures: {
        a: "Bonne idée quand quelques notes tirent la moyenne. Mais ici, la médiane vaut 12 dans les deux classes : elle ne voit pas que les notes de la classe B partent de 4 et montent jusqu'à 20.",
        b: "La moyenne dit où se trouve le centre, pas comment les notes se répartissent autour. Dans la classe A, personne n'a moins de 10 ; dans la classe B, quelqu'un a 4. Même centre, classes très différentes.",
        c: "Gagné. De 10 à 14, l'écart est de 4 points ; de 4 à 20, il est de 16 points. Ce nombre dit si les notes sont serrées ou éparpillées. Les gestes en montrent deux autres, plus fins.",
      },
    },
    gestes: [
      {
        bouton: "Mesurer l'étendue",
        figure: deuxClasses({ etendues: true, alt: "Les deux classes, avec sous chacune un crochet rouge de la plus petite note à la plus grande : 14 − 10 = 4 pour la classe A, 20 − 4 = 16 pour la classe B." }),
        texte: "La plus grande note moins la plus petite : 14 − 10 = 4 dans la classe A, 20 − 4 = 16 dans la classe B. C'est l'étendue. Elle ne regarde que les deux notes du bout : une seule note très basse, ou très haute, suffit à l'étirer.",
      },
      {
        bouton: "Couper en quatre paquets",
        figure: {
          type: "dessin",
          vue: [300, 152],
          alt: "Les douze notes de chaque classe, rangées dans douze cases, en quatre paquets de trois. En couleur : Q1 = 11 et Q3 = 13 pour la classe A, Q1 = 7 et Q3 = 15 pour la classe B.",
          svg: paquetsDeNotes("classe A", NOTES_A, 26) + paquetsDeNotes("classe B", NOTES_B, 98),
        },
        texte: "Range les 12 notes et coupe-les en quatre paquets de trois. Le premier quartile, Q1, est la dernière note du premier paquet ; le troisième quartile, Q3, la dernière du troisième. Classe A : 11 et 13. Classe B : 7 et 15. Les deux paquets du milieu tiennent entre Q1 et Q3.",
      },
      {
        bouton: "Calculer l'écart-type",
        figure: auHasard({ mode: "dispersion", classe: 1 }, { depart: 12, reglages: [LA_CLASSE], alt: "L'atelier des notes : les douze notes d'une classe sur une ligne de 0 à 20, la bande d'un écart-type autour de la moyenne, Q1, Q3 et l'étendue. Une glissière déplace une note." }),
        texte: "L'écart-type mesure de combien les notes s'écartent de la moyenne. Chaque écart à 12 est élevé au carré : −2 et 2 donnent 4, le signe s'oublie, comme avec la valeur absolue. On fait la moyenne des carrés, puis on en prend la racine carrée. Classe A : 1,1. Classe B : 5,0. Bouge la note cerclée.",
      },
    ],
    aRefaire: "Lance deux dés douze fois et note chaque somme. Range tes douze sommes, puis calcule leur étendue. Coupe-les en quatre paquets de trois : Q1 est la dernière somme du premier paquet, Q3 la dernière du troisième.",
    defis: [
      {
        type: "atelier",
        consigne: "Dans la classe A, ne bouge que la note cerclée, et fais passer l'étendue de 4 à 8.",
        figure: auHasard({ mode: "dispersion", classe: 1 }, { depart: 12, objectif: { corps: "x", mode: "arreter", mesure: { cle: "etendue", min: 8, max: 8 } }, alt: "L'atelier des notes de la classe A : la note cerclée part de 12, et la glissière la déplace de 0 à 20." }),
        reussi: "Oui : à 6 ou à 18, une seule note étire l'étendue jusqu'à 8. Regarde Q1 et Q3 : ils n'ont pas bougé, 11 et 13. L'étendue ne voit que les deux notes du bout ; les quartiles, eux, résistent.",
        rate: "Éloigne la note cerclée des autres, vers le bas ou vers le haut, et lis l'étendue sur la deuxième ligne du compteur.",
      },
      {
        type: "nombre",
        consigne: "Huit élèves ont eu ces notes, rangées : 6, 8, 9, 11, 12, 14, 15, 19. Quel est le troisième quartile, Q3 ?",
        attendu: 14,
        reussi: "Oui. Quatre paquets de deux : 6 et 8, 9 et 11, 12 et 14, 15 et 19. Q3 est la dernière note du troisième paquet : 14. Au moins les trois quarts des notes, 6 sur 8, valent 14 ou moins.",
        rate: "Coupe la liste en quatre paquets égaux, puis prends la dernière note du troisième paquet.",
        indices: {
          "14.5": "14,5 est le milieu entre 14 et 15 : une autre façon de compter, celle de certaines calculatrices. Ici, Q3 est une note de la liste : la plus petite qui laisse au moins les trois quarts des notes en dessous d'elle ou à égalité.",
          "6": "6 est la plus petite note, et c'est aussi le rang de Q3 : les trois quarts de 8 notes, c'est 6 notes. Q3 est la note qui se trouve à ce rang : la 6e de la liste.",
          "8": "8, c'est le premier quartile, Q1 : la dernière note du premier paquet. On cherche Q3, la dernière du troisième.",
          "11.5": "11,5 est la médiane, entre la 4e et la 5e note. Q3 va plus loin : il laisse au moins les trois quarts des notes en dessous de lui.",
          "13": "13, c'est l'étendue : 19 − 6. On cherche Q3, la dernière note du troisième paquet.",
          "15": "15 est la 7e note, la première du dernier paquet. Q3 est la dernière du troisième : une note plus tôt.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Une classe a 12 de moyenne au contrôle, sur 20, et un écart-type de 7. Que peut-on dire de ses notes ?",
        reponses: [
          { id: "a", texte: "La plupart des élèves ont autour de 12" },
          { id: "b", texte: "Elles sont loin de 12, d'un côté ou de l'autre" },
          { id: "c", texte: "Personne n'a moins de 5, puisque 12 − 7 = 5" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est ce que la moyenne seule laisse croire. Mais un écart-type de 7, sur 20, c'est énorme : en gros, les notes sont à 7 points de la moyenne, au-dessus ou en dessous. Il se peut même que personne n'ait 12.",
          b: "Oui. Un écart-type de 7, sur 20, c'est énorme : les notes sont éparpillées loin de 12. Six élèves à 5 et six à 19, par exemple : moyenne 12, écart-type 7, et personne à 12.",
          c: "12 − 7 = 5, c'est tentant. Mais l'écart-type n'est pas une limite : c'est un écart typique, et des notes peuvent aller bien plus loin. Dans la classe B, l'écart-type vaut 5, et pourtant quelqu'un a 4, à 8 points de 12.",
        },
      },
    ],
    mots: [
      { mot: "L'étendue", texte: "La plus grande valeur moins la plus petite. Classe A : 14 − 10 = 4 ; classe B : 20 − 4 = 16. Une seule valeur extrême suffit à la changer." },
      { mot: "Les quartiles", texte: "Les valeurs qui coupent la série rangée en quatre paquets égaux. Q1 est la plus petite valeur qui laisse au moins un quart des valeurs en dessous d'elle ou à égalité ; Q3, au moins les trois quarts." },
      { mot: "L'écart-type", texte: "Il mesure cet éparpillement autour de la moyenne. Un petit écart-type : les valeurs sont serrées autour de la moyenne. Classe A : environ 1 ; classe B : environ 5." },
    ],
  },

  // -------------------------------------------------------------------------------------
  // La plage de l'atelier (hasard.js, mode « correlation ») : 20 + 25 glaces par heure de
  // soleil, 2 coups de soleil par heure. De 4 h à 10 h : 150 glaces et 12 coups de soleil de
  // plus. Avec la manette des glaces, le soleil reste à 4 h, et les coups de soleil à 8.
  sondage7: {
    accroche: [
      "Sur une plage, on compte chaque mois les glaces vendues et les coups de soleil.",
      "Sur le graphique, les deux courbes grimpent ensemble au printemps et culminent en été, main dans la main.",
      "Les glaces donnent-elles des coups de soleil ?",
    ],
    figure: courbesDeLEte({ alt: "Un graphique mois par mois, de janvier à décembre, et deux courbes : les glaces vendues et les coups de soleil. Basses l'hiver, elles montent ensemble et culminent en juillet." }),
    pari: {
      reponses: [
        { id: "a", texte: "Non : autre chose les fait monter toutes les deux" },
        { id: "b", texte: "Oui : les deux courbes montent en même temps" },
        { id: "c", texte: "Non : ce sont les coups de soleil qui font vendre des glaces" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Ni les glaces ni les coups de soleil ne poussent l'autre : quelque chose d'autre, qui monte aussi en été, tire les deux courbes. Les gestes vont le trouver.",
        b: "C'est la première idée qui vient : deux courbes qui montent ensemble, l'une doit pousser l'autre. Pourtant, une glace mangée à l'ombre ne brûle pas la peau. Les deux montent ensemble pour une autre raison.",
        c: "C'est le même raisonnement, à l'envers. Deux courbes qui montent ensemble ne disent pas qui pousse qui, ni même si l'une pousse l'autre. Ici, ni l'une ni l'autre : autre chose les fait monter toutes les deux.",
      },
    },
    gestes: [
      {
        bouton: "Ajouter le soleil",
        figure: courbesDeLEte({ soleil: true, alt: "Le même graphique, avec une troisième courbe en pointillés : le soleil. Elle monte au printemps, culmine en été et redescend, comme les deux autres." }),
        texte: "Ajoute le soleil, mois par mois : sa courbe monte au printemps, culmine en été et redescend, comme les deux autres. Le soleil donne envie de glaces, et il brûle la peau : c'est lui qui tire les deux courbes. Deux quantités qui montent ensemble, on dit qu'elles sont corrélées.",
      },
      {
        bouton: "Faire l'expérience",
        figure: auHasard({ mode: "correlation", manette: 1 }, { depart: 4, reglages: [LA_MANETTE], alt: "Une plage imaginaire, simulée : le soleil, et deux barres, les glaces vendues et les coups de soleil. Deux manettes : les glaces, ou le soleil." }),
        texte: "Une plage imaginaire, simulée par l'ordinateur. Avec la manette des glaces, on vend plus ou moins de glaces sans toucher au soleil ; avec celle du soleil, on ne change que le soleil. Laquelle fait bouger les coups de soleil ? Ne changer qu'une seule chose à la fois : c'est une expérience.",
      },
      {
        bouton: "Glaces et noyades",
        figure: null,
        texte: "Même piège, en plus grave : chaque été, les ventes de glaces et les noyades montent ensemble. Interdire les glaces ne sauverait personne : c'est le soleil qui fait les deux, en donnant envie de glaces et de baignade. Une corrélation ne prouve pas que l'une cause l'autre.",
      },
    ],
    aRefaire: "Sème des lentilles dans deux pots de yaourt : même terre, même eau, même nombre de graines. Ne change qu'une chose : un pot près d'une fenêtre, l'autre dans un placard de la même pièce. Au bout d'une semaine, compare les pousses. Si elles diffèrent, c'est la lumière, la seule chose que tu as changée.",
    defis: [
      {
        type: "atelier",
        consigne: "Une seule des deux manettes fait passer les coups de soleil à 20 ou plus. Trouve-la, et fais-le.",
        figure: auHasard({ mode: "correlation", manette: 1 }, { depart: 4, reglages: [LA_MANETTE], objectif: { corps: "x", mode: "arreter", mesure: { cle: "coups", min: 20 } }, alt: "La plage imaginaire : le soleil, les glaces vendues, les coups de soleil, et les deux manettes." }),
        reussi: "Oui : seule la manette du soleil fait monter les coups de soleil, ici à partir de 10 h de soleil. Celle des glaces fait vendre plus de glaces, mais les coups de soleil restent à 8 : les glaces n'en sont pas la cause.",
        rate: "Essaie les deux manettes, l'une après l'autre, et regarde la dernière ligne du compteur : les coups de soleil.",
      },
      {
        type: "choix",
        consigne: "Chez les enfants de 6 à 11 ans, ceux qui ont les plus grands pieds lisent souvent le mieux. Que faut-il en conclure ?",
        reponses: [
          { id: "a", texte: "Que de grands pieds aident à bien lire" },
          { id: "b", texte: "Rien sur une cause : l'âge fait grandir les deux" },
          { id: "c", texte: "Que c'est un pur hasard" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est la conclusion trop rapide. Chausser grand n'apprend pas à lire. Les deux montent ensemble parce qu'ils suivent l'âge : à 11 ans, on a de plus grands pieds et on lit mieux qu'à 6 ans.",
          b: "Oui. La pointure et la lecture sont corrélées, mais aucune ne cause l'autre : une troisième quantité, l'âge, tire les deux. C'est le soleil des glaces et des coups de soleil.",
          c: "Ce n'est pas un hasard : il y a bien une raison, mais elle ne vient ni des pieds ni de la lecture. Elle vient de l'âge : en grandissant, on chausse plus grand et on lit mieux.",
        },
      },
      {
        type: "nombre",
        consigne: "Le piège. Sur la plage de l'atelier, passer de 4 h à 10 h de soleil fait vendre 150 glaces de plus et donne 12 coups de soleil de plus. Et 150 glaces de plus, sans changer le soleil ?",
        attendu: 0,
        unite: "coups de soleil",
        reussi: "Oui : aucun. Sans soleil en plus, les coups de soleil ne bougent pas, même avec 150 glaces de plus. Les 12 coups de soleil venaient du soleil, qui faisait aussi vendre les glaces.",
        rate: "Rejoue l'atelier avec la manette des glaces : quand on ne change que les glaces, les coups de soleil bougent-ils ?",
        indices: {
          "12": "12, c'est ce qu'ajoutait le soleil, qui faisait monter les deux à la fois. Ici, seules les glaces changent : rejoue l'atelier avec leur manette, et regarde les coups de soleil.",
          "20": "20, c'est le nombre de coups de soleil avec 10 h de soleil. Ici, le soleil ne change pas : il reste à 4 h.",
          "150": "150, ce sont les glaces vendues en plus. On demande les coups de soleil en plus.",
        },
      },
    ],
    mots: [
      { mot: "Corrélées", texte: "Deux quantités qui montent ensemble sont corrélées : les ventes de glaces et les noyades, chaque été ; la pointure et la lecture, chez les enfants." },
      { mot: "Une troisième qui tire les deux", texte: "Une corrélation ne prouve pas que l'une cause l'autre : une troisième quantité peut tirer les deux. L'été, c'est le soleil ; chez les enfants, c'est l'âge." },
      { mot: "L'expérience qui prouve", texte: "Pour prouver une cause, il faut une expérience où l'on ne change qu'une seule chose, et regarder si l'autre bouge." },
    ],
  },

  // -------------------------------------------------------------------------------------
  sondage9: {
    accroche: [
      "Tu lances une pièce 100 fois : 53 faces. Ton voisin : 46. Un troisième : 51.",
      "Chacun a son résultat, et personne ne s'est trompé : c'est la fluctuation.",
      "Avec 10 000 lancers chacun, à quoi faut-il s'attendre ?",
    ],
    figure: auHasard({ mode: "echantillons", proportion: 1, serie: 1 }, { depart: 100, alt: "Quarante échantillons de lancers d'une pièce, un point chacun, placé à sa fréquence de faces, et une bande colorée autour de 0,5. Une glissière choisit la taille des échantillons." }),
    pari: {
      reponses: [
        { id: "a", texte: "Des fréquences plus dispersées : plus de lancers, plus de hasard" },
        { id: "b", texte: "Des fréquences toutes proches de 0,5, à 0,01 près le plus souvent" },
        { id: "c", texte: "Exactement 5 000 faces chacun" },
      ],
      bonne: "b",
      relectures: {
        a: "C'est l'inverse : le nombre de faces s'écarte davantage de la moitié, mais la fréquence se resserre autour de 0,5. Avec 10 000 lancers, elle reste presque toujours entre 0,49 et 0,51.",
        b: "Oui. Pour des échantillons de taille n, la fréquence reste à moins de 1/√n de 0,5 dans environ 95 % des cas. Pour n = 10 000, 1/√n = 0,01 : de 0,49 à 0,51.",
        c: "Pile 5 000, c'est très rare : la fréquence fluctue toujours un peu. Mais de moins en moins : avec 10 000 lancers, elle reste presque toujours à 0,01 de 0,5.",
      },
    },
    gestes: [
      {
        bouton: "Agrandir les échantillons",
        figure: auHasard({ mode: "echantillons", proportion: 1, serie: 1 }, { depart: 10, alt: "Les quarante échantillons de dix lancers, très étalés autour de 0,5." }),
        texte: "Chaque point est un échantillon : quarante personnes lancent chacune n fois la pièce. Fais grandir n : le nuage se resserre autour de 0,5. Avec 10 lancers, il s'étale de 0,2 à 0,9 ; avec 10 000, il tient dans un trait.",
      },
      {
        bouton: "La fourchette",
        figure: auHasard({ mode: "echantillons", proportion: 1, serie: 1 }, { depart: 100, alt: "Les échantillons de cent lancers et la fourchette de 0,4 à 0,6." }),
        texte: "La bande colorée va de 0,5 − 1/√n à 0,5 + 1/√n. Pour 100 lancers, de 0,4 à 0,6 ; pour 10 000, de 0,49 à 0,51. Presque tous les points y tombent, environ 95 sur 100. Les rares qui en sortent sont en rouge.",
      },
      {
        bouton: "Relancer",
        figure: auHasard({ mode: "echantillons", proportion: 1, serie: 1 }, { depart: 1000, reglages: [LA_SERIE, LA_PROPORTION], alt: "Les échantillons de mille lancers, avec deux réglages : la série (on relance tout) et ce qu'on compte (les faces d'une pièce, ou les six d'un dé)." }),
        texte: "Change de série : quarante autres personnes refont l'expérience. Les points bougent, la fourchette ne bouge pas : elle ne dépend que de n, même pour les six d'un dé. Pour diviser l'écart par 10, il faut 100 fois plus de lancers.",
      },
    ],
    aRefaire: "Lance une pièce 20 fois et note le nombre de faces. Recommence quatre fois. Tes cinq fréquences restent-elles entre 0,5 − 1/√20 ≈ 0,28 et 0,72 ? Mets ensuite tes 100 lancers ensemble : la fréquence s'approche-t-elle de 0,5 ?",
    defis: [
      {
        type: "atelier",
        consigne: "Choisis une taille d'échantillon qui serre la fourchette à 0,02 près, au plus.",
        figure: auHasard({ mode: "echantillons", proportion: 1, serie: 1 }, { depart: 100, objectif: { corps: "x", mode: "arreter", mesure: { cle: "demi", max: 0.02 } }, alt: "Les quarante échantillons et leur fourchette ; la glissière choisit leur taille, de 10 à 10 000 lancers." }),
        reussi: "Oui. 1/√n ≤ 0,02 demande au moins 2 500 lancers : à 2 000, 1/√2 000 ≈ 0,022, pas encore ; à 5 000, 1/√5 000 ≈ 0,014.",
        rate: "Fais grandir n et lis la deuxième ligne du compteur : le nombre après « ± » doit passer sous 0,02.",
      },
      {
        type: "nombre",
        consigne: "Un sondage interroge 1 000 personnes. À combien près sa fréquence est-elle fiable, dans 95 % des cas ? Réponds au centième.",
        attendu: 0.03,
        tolerance: 0.005,
        reussi: "Oui : 1/√1 000 ≈ 0,03, soit 3 points. Un sondage de 1 000 personnes qui annonce 52 % veut dire : entre 49 % et 55 %.",
        rate: "Calcule 1/√n, avec n = 1 000.",
        indices: {
          "0.001": "1/1 000 oublie la racine : la fourchette, c'est 1/√1 000 ≈ 0,03.",
          "0.1": "0,1, c'est pour 100 personnes. Pour 1 000 : 1/√1 000 ≈ 0,03.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Ta pièce donne 58 faces sur 100 lancers. Est-elle truquée ?",
        reponses: [
          { id: "a", texte: "Oui : 0,58, c'est loin de 0,5" },
          { id: "b", texte: "On ne peut pas le dire : 0,58 est dans [0,4 ; 0,6]" },
          { id: "c", texte: "Non : une pièce ne peut pas être truquée" },
        ],
        bonne: "b",
        relectures: {
          a: "Pour 100 lancers, la fourchette va de 0,4 à 0,6 : une pièce honnête y tombe environ 95 fois sur 100. 0,58 y est. Rien ne permet de l'accuser ; il faudrait beaucoup plus de lancers.",
          b: "Oui. 1/√100 = 0,1 : une pièce honnête donne une fréquence entre 0,4 et 0,6 dans environ 95 % des cas. 0,58 y est. Sur 10 000 lancers, 0,58 serait très suspect : la fourchette serait [0,49 ; 0,51].",
          c: "Une pièce peut être truquée, mais ces 100 lancers ne le prouvent pas : 0,58 reste dans la fourchette [0,4 ; 0,6]. Sur 10 000 lancers, 0,58 serait un vrai signal.",
        },
      },
    ],
    mots: [
      { mot: "La fluctuation d'échantillonnage", texte: "D'un échantillon à l'autre, la fréquence observée change, même quand rien ne change dans l'expérience." },
      { mot: "La fourchette", texte: "Pour des échantillons de taille n, la fréquence reste à moins de 1/√n de la proportion p dans environ 95 % des cas." },
      { mot: "Cent fois plus", texte: "Diviser l'écart par 10 demande 100 fois plus de lancers, car √100 = 10." },
    ],
  },

  // -------------------------------------------------------------------------------------
  // Étape 10 — « Les notes qui pèsent plus » (la seconde, 14 décembre 2026 : un talon reçoit son étape)
  sondage10: {
    accroche: [
      "Léa a 16 en maths, 10 en français et 7 en anglais : (16 + 10 + 7) ÷ 3 = 11 de moyenne.",
      "Mais les maths ont le coefficient 2 : elles comptent deux fois.",
      "Que devient sa moyenne ?",
    ],
    figure: surLArdoise({ mode: "coefficients" }, { x: 100, nom: "le coefficient", alt: "Une règle graduée de 0 à 20 : deux jetons en couleur à 16, un jeton blanc à 10 et un à 7 ; un triangle dessous, au point d'équilibre. Le compteur écrit les notes, le coefficient et les deux moyennes." }),
    pari: {
      reponses: [
        { id: "a", texte: "Elle reste 11 : les notes n'ont pas changé" },
        { id: "b", texte: "Elle monte à 12,25" },
        { id: "c", texte: "Elle monte à 22 : le 16 compte double" },
      ],
      bonne: "b",
      relectures: {
        a: "Les notes n'ont pas changé, mais leur poids si : le 16 compte deux fois. (2 × 16 + 10 + 7) ÷ 4 = 49 ÷ 4 = 12,25. La moyenne glisse vers la note qui pèse le plus.",
        b: "Gagné. On compte le 16 deux fois et on divise par 4, la somme des coefficients : (2 × 16 + 10 + 7) ÷ 4 = 12,25. Sur la règle, le point d'équilibre glisse vers les deux jetons.",
        c: "Une moyenne reste entre la plus petite et la plus grande note : jamais 22. Le 16 compte deux fois, mais on divise aussi par 4 coefficients : 49 ÷ 4 = 12,25.",
      },
    },
    gestes: [
      {
        bouton: "Changer le coefficient",
        figure: surLArdoise({ mode: "coefficients" }, { x: 100, nom: "le coefficient", reglages: [{ cle: "bulletin", nom: "Le bulletin" }], alt: "La règle des notes, et un réglage pour choisir le bulletin : Léa, Hugo ou Inès." }),
        texte: "Glisse le coefficient des maths de 1 à 5 : les jetons s'empilent et le point d'équilibre glisse vers 16, sans jamais l'atteindre. Le bulletin de Hugo, faible en maths, descend ; celui d'Inès, 12 partout, ne bouge pas.",
      },
      {
        bouton: "Tout décaler d'un coup",
        figure: { type: "tableau", entetes: ["", "maths", "français", "anglais", "moyenne"], lignes: [["les notes", "16", "10", "7", "12,25"], ["+ 2 partout", "18", "12", "9", "14,25"], ["× 2 partout", "32", "20", "14", "24,5"]], alt: "Un tableau, maths de coefficient 2. Les notes 16, 10, 7 : moyenne 12,25. Plus 2 partout : 18, 12, 9, moyenne 14,25. Fois 2 partout : 32, 20, 14, moyenne 24,5." },
        texte: "Ajoute 2 points à chaque note : la moyenne gagne 2 points. Double chaque note : elle double. La moyenne suit ces changements sans qu'on refasse le calcul : c'est la linéarité de la moyenne.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Hugo a 6 en maths, 14 en français et 13 en anglais. Trouve le coefficient des maths qui fait tomber sa moyenne à 9.",
        figure: surLArdoise({ mode: "coefficients", bulletin: 2 }, { nom: "le coefficient", objectif: { corps: "c", mode: "arreter", mesure: { cle: "ponderee", min: 8.99, max: 9.01 } }, alt: "La règle des notes de Hugo : 6, 14 et 13 ; le coefficient des maths part de 1." }),
        reussi: "Oui : coefficient 3, (3 × 6 + 14 + 13) ÷ 5 = 45 ÷ 5 = 9.",
        rate: "Plus le coefficient des maths monte, plus la moyenne descend vers 6 : essaie 3.",
      },
      {
        type: "nombre",
        consigne: "Ce trimestre : 12 à un devoir de coefficient 1, et 15 à un devoir de coefficient 3. Quelle est la moyenne ?",
        attendu: 14.25,
        reussi: "Oui : (12 + 3 × 15) ÷ 4 = 57 ÷ 4 = 14,25.",
        rate: "Compte le 15 trois fois, et divise par la somme des coefficients, 1 + 3 = 4.",
        indices: {
          "13.5": "Ça, c'est la moyenne sans coefficient. Le 15 compte trois fois.",
          "19": "Divise par la somme des coefficients, 4, et non par 3 : 57 ÷ 4.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. La moyenne d'une classe à un devoir est 11. Le professeur ajoute 1,5 point à chaque copie. Quelle est la nouvelle moyenne ?",
        reponses: [
          { id: "a", texte: "12,5" },
          { id: "b", texte: "11 : la moyenne ne change pas" },
          { id: "c", texte: "On ne peut pas savoir sans les notes" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui : ajouter 1,5 à chaque note ajoute 1,5 à la moyenne, sans refaire le calcul. La moyenne est linéaire.",
          b: "Chaque copie a gagné 1,5 point : la somme a gagné 1,5 fois le nombre de copies, et la moyenne 1,5. Elle passe à 12,5.",
          c: "Pas besoin des notes : ajouter 1,5 partout ajoute 1,5 à la moyenne. 11 + 1,5 = 12,5. C'est la linéarité de la moyenne.",
        },
      },
    ],
    mots: [
      { mot: "La moyenne pondérée", texte: "Chaque valeur compte autant de fois que son coefficient ; on divise par la somme des coefficients." },
      { mot: "Le coefficient", texte: "Le poids d'une valeur : avec le coefficient 2, elle compte comme deux valeurs égales." },
      { mot: "La linéarité", texte: "Ajouter un même nombre à toutes les valeurs l'ajoute à la moyenne ; les multiplier toutes la multiplie." },
    ],
  },
  sondage11: {
    accroche: [
      "On a mesuré les trente élèves de deux classes de 3e, au centimètre près.",
      "Presque toutes les tailles sont différentes : un diagramme en bâtons aurait trente bâtons hauts de 1 ou 2.",
      "Comment voir d'un coup d'œil où se trouvent la plupart des élèves ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 124],
      alt: "Trente tailles d'élèves en centimètres, sur trois lignes, entre 148 et 174 : 163, 153, 160, 174, 155, 171, et ainsi de suite.",
      svg: LES_TRENTE_TAILLES,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Un bâton par taille, de 148 à 174" },
        { id: "b", texte: "Regrouper les tailles en classes de même largeur" },
        { id: "c", texte: "Ne garder que la moyenne" },
      ],
      bonne: "b",
      relectures: {
        a: "Vingt-sept bâtons, presque tous hauts de 1 : on ne voit rien. Il faut regrouper les tailles voisines en classes de même largeur, de 5 cm par exemple, et compter les élèves de chaque classe.",
        b: "Gagné. On range les tailles en classes de même largeur, de 145 à moins de 150, de 150 à moins de 155… On compte les élèves de chaque classe, et on dessine une barre par classe : un histogramme.",
        c: "La moyenne dit où est le milieu, pas comment les tailles se répartissent : sont-elles serrées, éparpillées ? Pour le voir, on les range en classes de même largeur, et on compte.",
      },
    },
    gestes: [
      {
        bouton: "Ranger dans des classes",
        figure: {
          type: "tableau",
          entetes: ["taille (cm)", "effectif"],
          lignes: [["145 à moins de 150", "2"], ["150 à moins de 155", "5"], ["155 à moins de 160", "8"], ["160 à moins de 165", "9"], ["165 à moins de 170", "4"], ["170 à moins de 175", "2"]],
          surligner: [[3, 1]],
          alt: "Un tableau. De 145 à moins de 150 cm : 2 élèves ; de 150 à 155 : 5 ; de 155 à 160 : 8 ; de 160 à 165 : 9 ; de 165 à 170 : 4 ; de 170 à 175 : 2. En tout, 30.",
        },
        texte: "Six classes, toutes larges de 5 cm. Chaque taille va dans une seule classe : 160 cm va dans « 160 à moins de 165 », pas dans celle d'avant. L'effectif d'une classe, c'est le nombre d'élèves qui y tombent. Le total fait 30 : personne n'est oublié.",
      },
      {
        bouton: "Dessiner l'histogramme",
        figure: {
          type: "dessin",
          vue: [320, 200],
          alt: "Un histogramme : six barres collées, de même largeur, de 145 à 175 cm. Leurs hauteurs : 2, 5, 8, 9, 4, 2. La plus haute est celle de 160 à 165 cm.",
          svg: histogramme([2, 5, 8, 9, 4, 2], 145, 5),
        },
        texte: "Une barre par classe, collées les unes aux autres : les tailles se suivent sans trou. La hauteur d'une barre, c'est l'effectif. On voit d'un coup d'œil une bosse au milieu : la plupart des élèves mesurent de 155 à 165 cm, peu sont très petits ou très grands.",
      },
      {
        bouton: "Changer la largeur des classes",
        figure: {
          type: "dessin",
          vue: [320, 200],
          alt: "Les mêmes trente tailles, par classes de 10 cm, de 140 à 180 : quatre barres collées, de hauteurs 2, 13, 13, 2.",
          svg: histogramme([2, 13, 13, 2], 140, 10),
        },
        texte: "Les mêmes tailles, par classes de 10 cm : quatre barres, la bosse se voit encore, mais plus grossièrement. Par classes de 1 cm, on aurait vingt-sept barres maigres. On choisit la largeur ; mais toutes les classes ont la même, sinon les hauteurs ne se comparent plus.",
      },
    ],
    aRefaire: "Avec une règle, mesure la longueur de la main de dix personnes, du poignet au bout du majeur, au millimètre. Range-les en classes de 1 cm (de 16 à moins de 17 cm, et ainsi de suite) et dessine l'histogramme : des barres collées, de même largeur.",
    defis: [
      {
        type: "nombre",
        consigne: "D'après le tableau des classes de 5 cm, combien d'élèves mesurent de 155 cm à moins de 165 cm ?",
        attendu: 17,
        unite: "élèves",
        reussi: "Oui : deux classes, 8 + 9 = 17 élèves, plus de la moitié des trente. C'est la bosse de l'histogramme.",
        rate: "De 155 à moins de 165, il y a deux classes de 5 cm : additionne leurs effectifs.",
        indices: {
          "8": "C'est la classe de 155 à moins de 160. Celle de 160 à moins de 165 compte aussi : 8 + 9.",
          "9": "C'est la classe de 160 à moins de 165. Celle de 155 à moins de 160 compte aussi : 8 + 9.",
          "21": "Tu as ajouté la classe de 165 à 170. On s'arrête à moins de 165 : 8 + 9.",
        },
      },
      {
        type: "choix",
        consigne: "Mia mesure exactement 160 cm. Dans quelle classe la range-t-on ?",
        reponses: [
          { id: "a", texte: "155 à moins de 160" },
          { id: "b", texte: "160 à moins de 165" },
          { id: "c", texte: "Dans les deux, puisqu'elle est sur la limite" },
        ],
        bonne: "b",
        relectures: {
          a: "« Moins de 160 » exclut 160 : Mia n'y entre pas. Elle va dans la classe qui commence à 160, « 160 à moins de 165 ».",
          b: "Oui. Une classe garde sa borne de gauche et laisse celle de droite à la suivante : 160 va dans « 160 à moins de 165 ». Chaque élève n'est compté qu'une fois.",
          c: "Elle serait comptée deux fois, et le total ne ferait plus 30. Chaque taille va dans une seule classe : celle qui commence à 160.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Noé range les mêmes tailles en trois classes : 145 à 155 (7 élèves), 155 à 170 (21 élèves), 170 à 175 (2). Sa barre du milieu est trois fois plus haute que la première. Les tailles y sont-elles trois fois plus fréquentes ?",
        reponses: [
          { id: "a", texte: "Oui : 21, c'est trois fois 7" },
          { id: "b", texte: "Non : sa classe du milieu est plus large" },
          { id: "c", texte: "Non : il fallait ranger les élèves par ordre alphabétique" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est le piège. Sa classe du milieu fait 15 cm, la première 10 : elle ramasse plus d'élèves parce qu'elle est plus large. Par centimètre : 21 ÷ 15 = 1,4 contre 7 ÷ 10 = 0,7. Deux fois plus, pas trois.",
          b: "Oui. 15 cm contre 10 : la barre du milieu ramasse plus parce qu'elle est plus large. Par centimètre, 1,4 contre 0,7 : deux fois plus, pas trois. C'est pourquoi on prend des classes de même largeur.",
          c: "L'ordre des noms ne dit rien des tailles. Le problème est ailleurs : sa classe du milieu fait 15 cm, la première 10. Plus large, elle ramasse plus d'élèves : les hauteurs ne se comparent plus.",
        },
      },
    ],
    mots: [
      { mot: "Une classe", texte: "Un intervalle de valeurs, comme « 160 à moins de 165 cm ». Il garde sa borne de gauche et laisse celle de droite à la classe suivante." },
      { mot: "L'effectif", texte: "Le nombre de valeurs qui tombent dans une classe : 9 élèves mesurent de 160 à moins de 165 cm." },
      { mot: "L'histogramme", texte: "Une barre par classe, collées les unes aux autres, haute de l'effectif. Avec des classes de même largeur, on compare les hauteurs d'un coup d'œil." },
    ],
  },
};
