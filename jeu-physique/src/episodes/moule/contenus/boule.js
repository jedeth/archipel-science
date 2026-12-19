/*
  ÎLE « LA BOULE DE NEIGE » — LES FICHES DU PRIMAIRE ET DU COLLÈGE
  ===============================================================
  Une étape, jouée par le moule (voir MOULE.md, à la racine du dépôt) :
    boule1 « La rumeur » : voir un nombre doubler, et doubler encore.
  Puis trois étapes du collège (14 décembre 2026), en dessins et tableaux :
    boule2 « Les intérêts des intérêts »         : reconnaître une croissance exponentielle ;
    boule3 « Le temps qui double »               : le temps de doublement, la règle de 70 ;
    boule4 « La moitié, toujours la moitié »     : la décroissance, la demi-vie.

  Le fil de l'île : ce qui double à chaque tour démarre doucement, puis s'emballe. On le
  voit ici sur un secret qui court dans une école.

  LA FAÇON DE COMPTER, la même dans toute la fiche : au tour 1, un seul élève apprend le
  secret ; à chaque tour suivant, le nombre de NOUVEAUX double (1, 2, 4, 8, 16…). Après le
  tour n, il y a donc en tout 2 × 2 × … × 2 (n fois) moins 1 élèves au courant : 1 023 après
  dix tours, 32 767 après quinze.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/
import { departDuCurseurDeLAlgebre } from "../../../ateliers/mondes/algebre-et-hasard.js";

// ---- Le collège (14 décembre 2026) : boule2 à boule4 --------------------------------------
// LES NOMBRES, tous recalculés : 100 € à 10 % par an font 110, 121, 133,10, 146,41, 161,05,
// 177,16, 194,87, 214,36 € (le double passé entre 7 et 8 ans), et 1 744,94 € au bout de trente ans
// (400 € avec 10 € de plus par an). La règle de 70 : 1,07¹⁰ ≈ 1,97 ; 1,02³⁵ ≈ 2,00 ; 1,01⁷⁰ ≈ 2,01 ;
// 1,1⁷ ≈ 1,95. Mille fois plus à + 10 % toutes les dix minutes : 2¹⁰ = 1 024, dix doublements de
// 70 minutes, 700 minutes ; au calcul exact, 72,5 périodes, un peu plus de 12 heures. Les mille
// pièces : simulées dix mille fois par Claude Code le 14 décembre 2026 (graine 2026), la table se
// vide en 11,3 lancers en moyenne, entre 9 et 14 lancers neuf fois sur dix. La caféine : la
// demi-vie de 5 heures de la carte.

// Une courbe tracée par points : « valeur » donne la hauteur, en pixels, pour une abscisse x.
function courbe(classe, de, a, pas, xEnPx, yEnPx) {
  const points = [];
  for (let x = de; x <= a + 1e-9; x += pas) points.push(`${xEnPx(x).toFixed(1)},${yEnPx(x).toFixed(1)}`);
  return `<polyline class="${classe}" points="${points.join(" ")}"/>`;
}

// Le compte à 10 % par an, contre le compte à 10 € par an, sur trente ans.
const xAns = (n) => 44 + (n * 250) / 30;
const yEuros = (v) => 170 - (v * 150) / 1800;
const TRENTE_ANS = {
  type: "dessin",
  vue: [320, 200],
  alt: "Deux courbes sur trente ans, à partir de 100 €. Avec 10 € de plus par an, une droite qui monte doucement jusqu'à 400 €. Avec 10 % par an, une courbe qui part doucement puis décolle, jusqu'à 1 745 €.",
  svg: '<path class="t" d="M44 18V170H300"/>'
    + courbe("t t-bleu epais", 0, 30, 1, xAns, (n) => yEuros(100 + 10 * n))
    + courbe("t t-rouge epais", 0, 30, 1, xAns, (n) => yEuros(100 * 1.1 ** n))
    + '<text class="rouge gras petit" x="268" y="30" text-anchor="end">10 % par an : 1 745 €</text>'
    + '<text class="bleu gras petit" x="296" y="162" text-anchor="end">10 € par an : 400 €</text>'
    + '<text class="petit" x="44" y="186" text-anchor="middle">0</text><text class="petit" x="294" y="186" text-anchor="middle">30 ans</text>'
    + '<text class="petit" x="38" y="165" text-anchor="end">100</text>',
};

// Trois boîtes de culture : 100, 200, puis 400 bactéries. Les points sont un portrait : un point pour
// vingt-cinq bactéries, posés en spirale.
function boiteDeCulture(x, nombre, haut, bas) {
  let svg = `<ellipse class="c" cx="${x}" cy="66" rx="44" ry="40"/>`;
  for (let k = 0; k < nombre; k += 1) {
    const r = 6 + 30 * Math.sqrt((k + 0.5) / nombre), angle = k * 2.39996;
    svg += `<circle class="p" cx="${(x + r * Math.cos(angle)).toFixed(1)}" cy="${(66 + r * 0.9 * Math.sin(angle)).toFixed(1)}" r="2.6"/>`;
  }
  return svg + `<text class="gras" x="${x}" y="128" text-anchor="middle">${haut}</text><text class="petit doux" x="${x}" y="144" text-anchor="middle">${bas}</text>`;
}
const LES_BOITES = {
  type: "dessin",
  vue: [330, 152],
  alt: "Trois boîtes de culture. À 0 minute, 100 bactéries. À 20 minutes, 200. Puis 400, à un moment marqué d'un point d'interrogation.",
  svg: boiteDeCulture(56, 4, "100", "0 min") + boiteDeCulture(165, 8, "200", "20 min") + boiteDeCulture(274, 16, "400", "? min"),
};

// Les mille pièces sur la table : un portrait, quarante pièces dessinées.
const LES_PIECES = {
  type: "dessin",
  vue: [300, 150],
  alt: "Une table couverte de pièces, rangées en désordre : mille pièces.",
  svg: '<rect class="q" x="20" y="20" width="260" height="104" rx="6"/>'
    + Array.from({ length: 40 }, (_, k) => {
      const x = 38 + (k % 10) * 25 + (Math.floor(k / 10) % 2) * 9, y = 36 + Math.floor(k / 10) * 24;
      return `<circle class="jaune" cx="${x}" cy="${y}" r="9"/><circle class="t" cx="${x}" cy="${y}" r="9"/>`;
    }).join("")
    + '<text class="gras" x="150" y="143" text-anchor="middle">1 000 pièces</text>',
};

// La caféine d'un café bu à 16 h : la moitié en 5 heures, le quart en 10.
const xHeures = (t) => 48 + t * 10;
const yPart = (p) => 160 - p * 1.3;
const LA_CAFEINE = {
  type: "dessin",
  vue: [320, 200],
  alt: "La part de caféine dans le corps, d'un café bu à 16 h : 100 %, puis 50 % à 21 h, 25 % à 2 h du matin, 12,5 % à 7 h. Une courbe qui descend de moins en moins vite, sans toucher zéro.",
  svg: '<path class="t" d="M48 20V160H300"/>'
    + `<path class="d" d="M48 ${yPart(50)}H${xHeures(5)}V160M48 ${yPart(25)}H${xHeures(10)}V160"/>`
    + courbe("t t-rouge epais", 0, 25, 0.5, xHeures, (t) => yPart(100 * 0.5 ** (t / 5)))
    + [0, 5, 10, 15].map((t) => `<circle class="rouge" cx="${xHeures(t)}" cy="${yPart(100 * 0.5 ** (t / 5)).toFixed(1)}" r="4"/>`).join("")
    + [["16 h", 0], ["21 h", 5], ["2 h", 10], ["7 h", 15]].map(([h, t]) => `<text class="petit" x="${xHeures(t)}" y="176" text-anchor="middle">${h}</text>`).join("")
    + [["100 %", 100], ["50 %", 50], ["25 %", 25]].map(([p, v]) => `<text class="petit" x="42" y="${yPart(v) + 4}" text-anchor="end">${p}</text>`).join("")
    + `<text class="petit doux" x="${xHeures(2.5)}" y="192" text-anchor="middle">5 h</text><text class="petit doux" x="${xHeures(7.5)}" y="192" text-anchor="middle">5 h</text>`,
};

// ---- L'atelier de la première (P3, 19 décembre 2026) ---------------------------------------------
// Un mode d'algebre-et-hasard.js, branché sur le monde de l'île (src/ateliers/mondes/) ; le curseur part au
// cran « cran » de la glissière du bas (departDuCurseurDeLAlgebre le place).
function dansLAlgebre(monde, donnee, { cran = 0, nom, reglages, objectif, alt }) {
  const { x, y } = departDuCurseurDeLAlgebre(donnee, cran);
  const figure = { type: "atelier", monde, vue: [320, 280], [monde]: donnee, corps: [{ id: "c", forme: "disque", x, y, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  boule1: {
    accroche: [
      "Une école de 1 000 élèves. Au tour 1, un élève apprend un secret. Au tour 2, il le répète à deux élèves.",
      "Au tour 3, ces deux-là le répètent chacun à deux autres. Et ainsi de suite : à chaque tour, chaque nouveau le répète à deux élèves qui ne le savaient pas.",
      "Au bout de combien de tours toute l'école est-elle au courant ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 176],
      alt: "Un arbre de ronds. Tour 1 : un rond. Tour 2 : deux ronds reliés au premier. Tour 3 : quatre ronds, deux sous chacun des précédents. Et ainsi de suite.",
      svg: `<path class="t" d="M170 26L110 78M170 26L230 78M110 78L80 130M110 78L140 130M230 78L200 130M230 78L260 130"/>
        <circle class="rouge" cx="170" cy="26" r="11"/>
        <circle class="p" cx="110" cy="78" r="11"/>
        <circle class="p" cx="230" cy="78" r="11"/>
        <circle class="q" cx="80" cy="130" r="11"/>
        <circle class="q" cx="140" cy="130" r="11"/>
        <circle class="q" cx="200" cy="130" r="11"/>
        <circle class="q" cx="260" cy="130" r="11"/>
        <text class="gras" x="12" y="31">tour 1</text>
        <text class="gras" x="12" y="83">tour 2</text>
        <text class="gras" x="12" y="135">tour 3</text>
        <text class="petit doux" x="170" y="164" text-anchor="middle">et ainsi de suite</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Environ 500 tours : deux élèves de plus à chaque tour" },
        { id: "b", texte: "Environ 100 tours : ça va vite, mais 1 000 élèves, c'est beaucoup" },
        { id: "c", texte: "10 tours seulement" },
      ],
      bonne: "c",
      relectures: {
        a: "Ce serait vrai si deux élèves seulement l'apprenaient à chaque tour. Mais regarde le dessin : 2 nouveaux, puis 4. Chaque nouveau parle à son tour, et le nombre de bavards grandit.",
        b: "Tu sens que ça va plus vite que deux par deux, et c'est vrai. Mais c'est encore bien plus rapide : à chaque tour, il y a deux fois plus de nouveaux qu'au tour d'avant.",
        c: "Gagné. Le nombre de nouveaux double à chaque tour : 1, 2, 4, 8, 16… Dix tours suffisent pour toute l'école.",
      },
    },
    gestes: [
      {
        bouton: "Jouer les cinq premiers tours",
        figure: {
          type: "tableau",
          entetes: ["Tour", "Nouveaux", "En tout"],
          lignes: [["1", "1", "1"], ["2", "2", "3"], ["3", "4", "7"], ["4", "8", "15"], ["5", "16", "31"]],
          alt: "Un tableau des cinq premiers tours. Nouveaux : 1, 2, 4, 8, 16. En tout : 1, 3, 7, 15, 31.",
        },
        texte: "Les nouveaux : 1, 2, 4, 8, 16. À chaque tour, deux fois plus qu'au tour d'avant. Pourtant, après cinq tours, 31 élèves seulement sont au courant, sur 1 000. Ça démarre doucement.",
      },
      {
        bouton: "Continuer jusqu'au tour 10",
        figure: {
          type: "barres",
          barres: [
            { nom: "tour 5", valeur: 16 },
            { nom: "tour 6", valeur: 32 },
            { nom: "tour 7", valeur: 64 },
            { nom: "tour 8", valeur: 128 },
            { nom: "tour 9", valeur: 256 },
            { nom: "tour 10", valeur: 512, classe: "rouge" },
          ],
          alt: "Six barres, les nouveaux du tour 5 au tour 10 : 16, 32, 64, 128, 256, 512. Chaque barre est deux fois plus haute que la précédente.",
        },
        texte: "Les nouveaux de chaque tour : 32, 64, 128, 256. Après neuf tours, 511 élèves savent : à peine plus de la moitié de l'école. Le dixième tour pourrait en prévenir 512, et il n'en reste que 489. Toute l'école est au courant.",
      },
      {
        bouton: "Et dans une ville entière ?",
        figure: {
          type: "tableau",
          entetes: ["Tour", "En tout"],
          lignes: [["10", "1 023"], ["11", "2 047"], ["12", "4 095"], ["13", "8 191"], ["14", "16 383"], ["15", "32 767"]],
          surligner: [[5, 1]],
          alt: "Un tableau du tour 10 au tour 15. En tout : 1 023, puis 2 047, 4 095, 8 191, 16 383 et 32 767 personnes.",
        },
        texte: "Dans une grande ville, le secret court encore. Si chacun le répète à deux personnes, le nombre de nouveaux continue de doubler à chaque tour. En quinze tours, plus de 30 000 personnes sont au courant.",
      },
    ],
    aRefaire: "Plie une feuille de papier en deux, puis encore en deux, et encore. Après chaque pli, compte les épaisseurs : 2, 4, 8, 16… Au bout de combien de plis n'arrives-tu plus à plier ?",
    defis: [
      {
        type: "cocher",
        consigne: "Coche les suites où chaque nombre est le double du précédent.",
        elements: [
          { id: "a", texte: "3, 6, 12, 24" },
          { id: "b", texte: "2, 4, 6, 8" },
          { id: "c", texte: "5, 10, 20, 40" },
          { id: "d", texte: "10, 20, 30, 40" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. Dans 3, 6, 12, 24 et dans 5, 10, 20, 40, on multiplie par 2 à chaque pas. Dans les deux autres, on ajoute toujours le même nombre : 2, ou 10.",
        rate: "Regarde comment on passe d'un nombre au suivant, jusqu'au bout de la suite : en ajoutant toujours le même nombre, ou en multipliant par 2 ?",
      },
      {
        type: "choix",
        consigne: "Le pot A reçoit 10 billes chaque jour. Le pot B reçoit 1 bille le premier jour, puis chaque jour le double de la veille. Après 10 jours, quel pot contient le plus de billes ?",
        figure: {
          type: "tableau",
          entetes: ["Jour", "A reçoit", "B reçoit"],
          lignes: [["1", "10", "1"], ["2", "10", "2"], ["3", "10", "4"], ["4", "10", "8"]],
          alt: "Un tableau des quatre premiers jours. Le pot A reçoit 10 billes chaque jour. Le pot B reçoit 1, puis 2, puis 4, puis 8 billes.",
        },
        reponses: [
          { id: "a", texte: "Le pot A, et de loin : il a pris trop d'avance" },
          { id: "b", texte: "Le pot B, et de loin" },
          { id: "c", texte: "Ils en contiennent à peu près autant" },
        ],
        bonne: "b",
        relectures: {
          a: "Au début, oui : après 3 jours, A contient 30 billes et B seulement 7. Mais B double chaque jour. Calcule ce que B reçoit le dixième jour, à lui seul.",
          b: "Oui. A contient 10 × 10 = 100 billes. B en contient 1 + 2 + 4 + … + 512 = 1 023. Le dixième jour, B reçoit 512 billes d'un seul coup.",
          c: "A contient 100 billes après 10 jours. Pour B, continue la colonne du tableau : 1, 2, 4, 8, 16… Que reçoit-il le dixième jour ?",
        },
      },
      {
        type: "nombre",
        consigne: "Imagine une plante d'eau qui double chaque jour la surface qu'elle couvre sur une mare. Le jour 10, elle couvre toute la mare. Quel jour en couvrait-elle la moitié ? Réponds par le numéro du jour.",
        attendu: 9,
        reussi: "Oui, le jour 9. Si la surface double chaque jour, la veille du jour où tout est couvert, la moitié seulement l'était. Quand ça double, tout se joue à la fin.",
        rate: "Pars de la fin et remonte le temps. Si la surface double d'un jour au suivant, que valait-elle le jour d'avant ?",
        indices: {
          "5": "La moitié du temps ne donne pas la moitié de la mare : la plante ne gagne pas la même surface chaque jour. Pars de la fin : que couvrait-elle la veille du jour 10 ?",
          "8": "Le jour 8, la plante doit encore doubler deux fois pour tout couvrir : elle n'occupe donc qu'un quart de la mare.",
        },
      },
    ],
    mots: [
      { mot: "Doubler", texte: "Multiplier par 2. Si chacun répète le secret à deux personnes, le nombre de nouveaux double à chaque tour : 1, 2, 4, 8, 16…" },
      { mot: "Une croissance qui s'emballe", texte: "Elle démarre doucement, puis elle explose : en quinze tours, plus de 30 000 personnes." },
      { mot: "Ajouter ou multiplier", texte: "Ajouter 2 à chaque pas : 2, 4, 6, 8, 10. Multiplier par 2 à chaque pas : 2, 4, 8, 16, 32. Les deux suites commencent pareil, puis la seconde s'envole." },
    ],
  },
  // ---- Étape 2 (collège, 14 décembre 2026) : les intérêts composés ----------------------------
  boule2: {
    accroche: [
      "Tu places 100 € à la banque. Chaque année, elle ajoute 10 % de ce qu'il y a sur le compte.",
      "La première année, elle ajoute 10 € : tu as 110 €.",
      "La deuxième année, ajoute-t-elle encore 10 € ?",
    ],
    figure: {
      type: "tableau",
      entetes: ["l'année", "sur le compte", "ajouté"],
      lignes: [["au départ", "100 €", "rien"], ["1", "110 €", "10 €"], ["2", "?", "?"]],
      surligner: [[2, 2]],
      alt: "Un tableau. Au départ, 100 € sur le compte. Après un an, 110 €, la banque a ajouté 10 €. Après deux ans : un point d'interrogation.",
    },
    pari: {
      reponses: [
        { id: "a", texte: "Oui, 10 € chaque année : 10 % de 100 €" },
        { id: "b", texte: "Un peu plus : 10 % de 110 €" },
        { id: "c", texte: "Un peu moins : il y a plus d'argent à gérer" },
      ],
      bonne: "b",
      relectures: {
        a: "La banque prend 10 % de ce qu'il y a sur le compte, et il y a maintenant 110 € : elle ajoute 11 €. Les 10 € de la première année rapportent eux aussi.",
        b: "Gagné. 10 % de 110 €, c'est 11 € : tu as 121 €. Les 10 € gagnés la première année rapportent à leur tour : les intérêts rapportent des intérêts.",
        c: "Le pourcentage ne change pas, et il s'applique à plus d'argent : 10 % de 110 €, c'est 11 €, un peu plus que 10 €.",
      },
    },
    gestes: [
      {
        bouton: "Suivre huit ans",
        figure: {
          type: "tableau",
          entetes: ["l'année", "sur le compte", "ajouté"],
          lignes: [["1", "110,00 €", "10,00 €"], ["2", "121,00 €", "11,00 €"], ["3", "133,10 €", "12,10 €"], ["4", "146,41 €", "13,31 €"], ["5", "161,05 €", "14,64 €"], ["6", "177,16 €", "16,11 €"], ["7", "194,87 €", "17,72 €"], ["8", "214,36 €", "19,49 €"]],
          surligner: [[6, 1], [7, 1]],
          alt: "Le compte année après année : 110 €, 121 €, 133,10 €, 146,41 €, 161,05 €, 177,16 €, 194,87 €, puis 214,36 € la huitième année. La banque ajoute de plus en plus.",
        },
        texte: "Chaque année, la banque ajoute 10 % de ce qu'il y a, et il y a de plus en plus : 10 €, puis 11 €, puis 12,10 €… Chaque année, le compte est multiplié par 1,1. Les 100 € ont doublé entre la septième et la huitième année, pas au bout de dix.",
      },
      {
        bouton: "Laisser trente ans",
        figure: TRENTE_ANS,
        texte: "Avec 10 € de plus chaque année, on aurait 400 € au bout de trente ans : une droite. Avec 10 % par an, 1 744,94 € : la courbe part doucement, puis décolle. Multiplier par le même nombre à chaque période, c'est une croissance exponentielle.",
      },
    ],
    aRefaire: "Avec une calculatrice : tape 100, puis × 1,1 et « = ». Sur beaucoup de calculatrices, chaque nouvel appui sur « = » refait « × 1,1 » : une année de plus. Combien d'appuis pour dépasser 200 ? Et pour dépasser 1 000 ?",
    defis: [
      {
        type: "nombre",
        consigne: "100 € placés à 10 % par an. Combien y a-t-il sur le compte au bout de 3 ans, en euros ?",
        attendu: 133.1,
        unite: "€",
        reussi: "Oui : 100, puis 110, puis 121, puis 121 × 1,1 = 133,10 €. Chaque année, on multiplie par 1,1.",
        rate: "Chaque année, le compte est multiplié par 1,1 : 100 × 1,1, puis encore × 1,1, puis encore × 1,1.",
        indices: {
          "130": "Tu as ajouté 10 € trois fois. Mais la banque ajoute 10 % de ce qu'il y a, et il y a de plus en plus.",
          "121": "C'est au bout de 2 ans. Encore une année : 121 × 1,1.",
          "133": "Presque : le compte tient aussi les centimes. 121 × 1,1, c'est 133 € et 10 centimes.",
        },
      },
      {
        type: "choix",
        consigne: "Une ville de 50 000 habitants grandit de 2 % par an. Que fait sa population ?",
        reponses: [
          { id: "a", texte: "Elle gagne 1 000 habitants chaque année, toujours" },
          { id: "b", texte: "Elle est multipliée par 1,02 chaque année" },
          { id: "c", texte: "Elle double en 50 ans tout juste" },
        ],
        bonne: "b",
        relectures: {
          a: "La première année, oui : 2 % de 50 000. Mais l'année suivante, c'est 2 % de 51 000, un peu plus. Les nouveaux habitants comptent aussi.",
          b: "Oui : + 2 %, c'est × 1,02. Elle gagne un peu plus d'habitants chaque année, puisqu'elle en a de plus en plus.",
          c: "50 fois 2 %, cela ferait 100 % si on ajoutait toujours la même chose. Mais on ajoute de plus en plus : elle double plus tôt, vers 35 ans.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. À 10 % par an, Inès pense que ses 100 € auront doublé en 10 ans : « 10 fois 10 %, ça fait 100 %. » Quand auront-ils doublé ?",
        reponses: [
          { id: "a", texte: "En 10 ans tout juste : elle a raison" },
          { id: "b", texte: "Jamais : 10 %, c'est trop peu" },
          { id: "c", texte: "Avant 8 ans : les intérêts rapportent aussi" },
        ],
        bonne: "c",
        relectures: {
          a: "Son calcul ajoute toujours 10 € : il oublie que les intérêts rapportent à leur tour. Le compte passe 200 € entre 7 et 8 ans, et vaut 259,37 € à 10 ans.",
          b: "Le compte grandit chaque année, et de plus en plus : il passe 200 € entre 7 et 8 ans. Et il ne s'arrête pas là.",
          c: "Oui : 194,87 € au bout de 7 ans, 214,36 € au bout de 8. Les intérêts des intérêts font gagner plus de deux ans.",
        },
      },
    ],
    mots: [
      { mot: "Une croissance exponentielle", texte: "Une grandeur multipliée par le même nombre à chaque période. + 10 % par an, c'est × 1,1 chaque année : la courbe part doucement, puis décolle." },
      { mot: "Les intérêts composés", texte: "Les intérêts s'ajoutent au compte et rapportent à leur tour l'année suivante : les intérêts des intérêts." },
      { mot: "Le coefficient multiplicateur", texte: "Le nombre par lequel on multiplie à chaque période : 1,1 pour + 10 %, 1,02 pour + 2 %." },
    ],
  },

  // ---- Étape 3 (collège, 14 décembre 2026) : le temps de doublement ---------------------------
  boule3: {
    accroche: [
      "Une colonie de bactéries, dans une boîte de culture, passe de 100 à 200 bactéries en vingt minutes.",
      "Elle grandit toujours au même rythme : chaque bactérie se divise en deux, encore et encore.",
      "Combien de temps lui faut-il pour passer de 200 à 400 ?",
    ],
    figure: LES_BOITES,
    pari: {
      reponses: [
        { id: "a", texte: "Quarante minutes : il y a plus de bactéries à fabriquer" },
        { id: "b", texte: "Dix minutes : plus elles sont nombreuses, plus ça va vite" },
        { id: "c", texte: "Vingt minutes, comme avant" },
      ],
      bonne: "c",
      relectures: {
        a: "Il y a plus de bactéries à fabriquer, mais aussi deux fois plus de bactéries qui se divisent. Les deux s'équilibrent : vingt minutes, comme avant.",
        b: "Plus nombreuses, elles fabriquent plus de bactéries à la minute, c'est vrai ; mais il en faut aussi plus pour doubler. Il faut vingt minutes, comme avant.",
        c: "Gagné. Doubler prend toujours le même temps : de 100 à 200, de 200 à 400, d'un million à deux millions. C'est le temps de doublement.",
      },
    },
    gestes: [
      {
        bouton: "Laisser tourner le chronomètre",
        figure: {
          type: "tableau",
          entetes: ["le temps", "les bactéries"],
          lignes: [["0 min", "100"], ["20 min", "200"], ["40 min", "400"], ["1 h", "800"], ["1 h 20 min", "1 600"], ["1 h 40 min", "3 200"], ["2 h", "6 400"]],
          surligner: [[2, 1]],
          alt: "Un tableau, toutes les vingt minutes : 100, 200, 400, 800, 1 600, 3 200, puis 6 400 bactéries au bout de deux heures.",
        },
        texte: "Toutes les vingt minutes, le nombre double, qu'il y ait 100 bactéries ou un million. Chaque bactérie se divise au même rythme, sans s'occuper des autres. Ce temps qui ne change pas, c'est le temps de doublement.",
      },
      {
        bouton: "Le raccourci",
        figure: {
          type: "tableau",
          entetes: ["la hausse", "70 ÷ p", "à la calculatrice"],
          lignes: [["+ 1 % par jour", "70 jours", "× 2,01"], ["+ 2 % par an", "35 ans", "× 2,00"], ["+ 7 % par an", "10 ans", "× 1,97"], ["+ 10 % par an", "7 ans", "× 1,95"]],
          alt: "Un tableau. + 1 % par jour : 70 jours, la calculatrice donne × 2,01. + 2 % par an : 35 ans, × 2,00. + 7 % par an : 10 ans, × 1,97. + 10 % par an : 7 ans, × 1,95.",
        },
        texte: "Pour une hausse de p % par période, le temps de doublement vaut à peu près 70 ÷ p périodes : c'est la règle de 70. + 7 % par an : 10 ans. + 2 % : 35 ans. La calculatrice confirme : on tombe tout près de × 2.",
      },
    ],
    aRefaire: "Avec une calculatrice : tape 1, puis × 1,07 et « = », puis appuie encore neuf fois sur « = » : dix années à + 7 %. Lis le résultat : la règle de 70 dit presque 2. Recommence avec × 1,02 et trente-cinq appuis en tout.",
    defis: [
      {
        type: "choix",
        consigne: "Une somme grandit de 2 % par an. En combien de temps double-t-elle, à peu près ?",
        reponses: [
          { id: "a", texte: "En 50 ans" },
          { id: "b", texte: "En 35 ans" },
          { id: "c", texte: "En 2 ans" },
        ],
        bonne: "b",
        relectures: {
          a: "50 fois 2 %, c'est vrai si on ajoutait toujours la même chose. Mais la hausse porte sur une somme qui grandit : 70 ÷ 2 = 35 ans.",
          b: "Oui : la règle de 70 donne 70 ÷ 2 = 35 ans. À la calculatrice, 1,02 multiplié 35 fois par lui-même fait 2,00.",
          c: "Il faudrait + 100 % par an pour doubler en un an. À + 2 %, la règle de 70 donne 70 ÷ 2 = 35 ans.",
        },
      },
      {
        type: "nombre",
        consigne: "Des bactéries grossissent de 10 % toutes les dix minutes. En combien d'heures, à peu près, seront-elles mille fois plus nombreuses ? Indice : mille, c'est à peu près dix doublements.",
        attendu: 12,
        tolerance: 1,
        unite: "heures",
        reussi: "Oui : 70 ÷ 10 = 7, donc 7 fois dix minutes, 70 minutes pour doubler. Dix doublements (2¹⁰ = 1 024) : 700 minutes, près de 12 heures.",
        rate: "Cherche d'abord le temps d'un doublement avec la règle de 70, puis multiplie par dix doublements, et passe en heures.",
        indices: {
          "7": "7, c'est le nombre de périodes de dix minutes pour un seul doublement. Il en faut dix.",
          "70": "70 minutes, c'est un seul doublement. Il en faut dix, puis passe en heures.",
          "700": "700 minutes, c'est juste : passe-les en heures.",
          "100": "Mille fois plus ne veut pas dire mille fois le temps : compte les doublements.",
        },
      },
      {
        type: "nombre",
        consigne: "Le piège. La population d'une ville double tous les 25 ans. En combien d'années est-elle multipliée par 8 ?",
        attendu: 75,
        unite: "ans",
        reussi: "Oui : 2 × 2 × 2 = 8, trois doublements de 25 ans, 75 ans. Multiplier par 8 ne prend pas 8 fois le temps d'un doublement.",
        rate: "Combien de doublements faut-il pour multiplier par 8 ? Chacun prend 25 ans.",
        indices: {
          "200": "Multiplier par 8 ne prend pas 8 fois le temps d'un doublement : 2 × 2 × 2 = 8, trois doublements.",
          "100": "Quatre doublements font × 16. Pour × 8, il en faut un de moins.",
          "50": "Deux doublements font × 4 seulement. Il en faut un de plus.",
        },
      },
    ],
    mots: [
      { mot: "Le temps de doublement", texte: "Le temps pour qu'une grandeur en croissance exponentielle double. Il est toujours le même : de 100 à 200, comme de 200 à 400." },
      { mot: "La règle de 70", texte: "Pour + p % par période, le temps de doublement vaut à peu près 70 ÷ p périodes. Elle marche parce qu'un nombre du lycée, ln 2, vaut environ 0,69." },
      { mot: "Dix doublements", texte: "Doubler dix fois, c'est multiplier par 2¹⁰ = 1 024 : à peu près mille. Vingt doublements, à peu près un million." },
    ],
  },

  // ---- Étape 4 (collège, 14 décembre 2026) : la demi-vie ----------------------------------------
  boule4: {
    accroche: [
      "Mille pièces sur la table. Tu les lances toutes, et tu retires celles qui tombent sur face.",
      "Tu relances celles qui restent, tu retires encore les faces. Et ainsi de suite.",
      "Au bout de combien de lancers la table sera-t-elle vide ?",
    ],
    figure: LES_PIECES,
    pari: {
      reponses: [
        { id: "a", texte: "Une dizaine de lancers, à peu près" },
        { id: "b", texte: "Deux : une moitié, puis l'autre moitié" },
        { id: "c", texte: "Jamais : il en restera toujours la moitié" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. À chaque lancer, il reste à peu près la moitié : 500, 250, 125… Il faut une dizaine de moitiés pour passer de mille à une seule pièce, puis à zéro.",
        b: "Le deuxième lancer ne retire pas « l'autre moitié » : il retire la moitié de ce qui reste, 250 pièces. Il en reste 250, puis 125, et ainsi de suite.",
        c: "Ce serait vrai avec une quantité qu'on peut couper sans fin. Mais les pièces ne se coupent pas : quand il n'en reste que quelques-unes, toutes finissent par tomber sur face.",
      },
    },
    gestes: [
      {
        bouton: "Lancer, retirer, relancer",
        figure: {
          type: "barres",
          barres: [{ nom: "départ", valeur: 1000 }, { nom: "1", valeur: 500 }, { nom: "2", valeur: 250 }, { nom: "3", valeur: 125 }, { nom: "4", valeur: 62 }, { nom: "5", valeur: 31 }, { nom: "6", valeur: 16 }, { nom: "7", valeur: 8, classe: "rouge" }],
          alt: "Des barres : les pièces qui restent après chaque lancer, à peu près. 1 000 au départ, puis 500, 250, 125, 62, 31, 16, et 8 après le septième lancer.",
        },
        texte: "À chaque lancer, il reste à peu près la moitié : 500, 250, 125, 62, 31, 16, 8, 4, 2, 1. Un ordinateur a simulé l'expérience dix mille fois : la table s'est vidée en 11 lancers en moyenne, neuf fois sur dix entre 9 et 14.",
      },
      {
        bouton: "La caféine d'un café",
        figure: LA_CAFEINE,
        texte: "La caféine d'un café fait pareil dans ton corps : elle se divise par deux en cinq heures environ. Un café à 16 h, la moitié reste à 21 h, le quart à 2 h du matin. Ce temps fixe, c'est la demi-vie. La courbe s'approche de zéro sans l'atteindre.",
      },
    ],
    aRefaire: "Prends trente pièces de monnaie. Lance-les sur la table, retire celles qui tombent sur face, compte celles qui restent, et relance. Note les nombres. Combien de lancers pour vider la table ? Recommence deux fois : est-ce toujours le même nombre ?",
    defis: [
      {
        type: "nombre",
        consigne: "Un café bu à 16 h. La caféine se divise par deux toutes les 5 heures. Quelle part en reste-t-il à 2 h du matin, en pourcentage ?",
        attendu: 25,
        unite: "%",
        reussi: "Oui : de 16 h à 2 h, dix heures, deux demi-vies. La moitié à 21 h, puis la moitié de la moitié à 2 h : 25 %.",
        rate: "Compte combien de fois cinq heures il y a de 16 h à 2 h du matin, et divise par deux autant de fois.",
        indices: {
          "50": "À 21 h, il en reste la moitié. Encore cinq heures jusqu'à 2 h : la moitié de la moitié.",
          "0": "La caféine ne disparaît pas d'un coup : elle se divise par deux toutes les 5 heures.",
          "75": "Il en est parti les trois quarts. On demande ce qui reste.",
          "20": "On ne retire pas 40 % en deux fois : on divise par deux, puis encore par deux.",
        },
      },
      {
        type: "choix",
        consigne: "Un médicament perd la moitié de sa dose dans le sang toutes les 6 heures. Au bout de 24 heures, quelle part en reste-t-il ?",
        reponses: [
          { id: "a", texte: "La moitié" },
          { id: "b", texte: "Un seizième" },
          { id: "c", texte: "Rien du tout" },
        ],
        bonne: "b",
        relectures: {
          a: "La moitié, c'est au bout de 6 heures seulement. En 24 heures, il y a quatre fois 6 heures : quatre moitiés de suite.",
          b: "Oui : quatre demi-vies, donc ½ × ½ × ½ × ½, un seizième. C'est peu, mais ce n'est pas rien.",
          c: "Chaque demi-vie n'enlève que la moitié de ce qui reste : en 24 heures, quatre moitiés de suite, il reste un seizième.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Une grandeur se divise par deux toutes les 5 heures. Au bout de 10 heures, a-t-elle disparu ?",
        reponses: [
          { id: "a", texte: "Oui : une moitié, puis l'autre moitié" },
          { id: "b", texte: "Non : il en reste le quart" },
          { id: "c", texte: "Presque : il en reste un dixième" },
        ],
        bonne: "b",
        relectures: {
          a: "La deuxième demi-vie n'enlève pas « l'autre moitié » : elle enlève la moitié de ce qui reste. Il en reste le quart.",
          b: "Oui. La moitié en 5 heures, puis la moitié de la moitié : le quart. Puis le huitième, le seizième… sans jamais tomber tout à fait à zéro.",
          c: "On divise par deux, pas par dix : au bout de deux demi-vies, il reste ½ × ½, le quart.",
        },
      },
    ],
    mots: [
      { mot: "Une décroissance exponentielle", texte: "Une grandeur multipliée à chaque période par le même nombre plus petit que 1 : × 0,5 toutes les 5 heures, pour la caféine." },
      { mot: "La demi-vie", texte: "Le temps pour perdre la moitié. Il est toujours le même : de 100 % à 50 %, puis de 50 % à 25 %." },
      { mot: "Jamais tout à fait zéro", texte: "La moitié, le quart, le huitième… la courbe s'approche de zéro sans l'atteindre. Des pièces, elles, finissent par manquer : on ne coupe pas une pièce." },
    ],
  },
  // -------------------------------------------------------------------------------------
  // Étape 5 (première, P3, 19 décembre 2026) : la fonction exponentielle, mode « propre » du monde de la pente.
  boule5: {
    accroche: [
      "Imagine une courbe qui obéit à une seule règle : en chaque point, elle monte aussi fort qu'elle est haute.",
      "Elle part de la hauteur 1, en x = 0. On la trace pas à pas, en suivant sa pente.",
      "À quoi ressemble-t-elle ?",
    ],
    figure: dansLAlgebre("pente", { mode: "propre", vraie: 0 }, { nom: "l'abscisse x", alt: "Un repère : x de 0 à 2, la hauteur de 0 à 8. Un seul point, en x = 0 à la hauteur 1, et un petit trait violet qui montre sa pente." }),
    pari: {
      reponses: [
        { id: "a", texte: "Une droite : elle monte toujours de la même façon" },
        { id: "b", texte: "Une courbe qui grimpe de plus en plus vite" },
        { id: "c", texte: "Une courbe qui s'aplatit en montant" },
      ],
      bonne: "b",
      relectures: {
        a: "Elle monterait toujours de la même façon si sa pente restait 1. Mais la pente vaut la hauteur : en montant, la courbe devient plus raide, et plus raide encore. Elle grimpe de plus en plus vite.",
        b: "Gagné. Plus elle est haute, plus elle grimpe ; et plus elle grimpe, plus elle est haute. En x = 1, elle vaut déjà e ≈ 2,72 ; en x = 2, plus de 7. C'est la fonction exponentielle.",
        c: "Elle s'aplatirait si sa pente diminuait. Ici la pente vaut la hauteur, qui augmente : la courbe se redresse à mesure qu'elle monte, elle ne s'aplatit jamais.",
      },
    },
    gestes: [
      {
        bouton: "Tracer pas à pas",
        figure: dansLAlgebre("pente", { mode: "propre", vraie: 0 }, { nom: "l'abscisse x", alt: "Le repère, et le tracé qui avance avec le curseur, par pas de 1 : un segment droit par pas, de la pente de son point de départ." }),
        texte: "Avance x. Au départ, hauteur 1, donc pente 1 : on avance d'un pas en montant de 1. On arrive à 2, la pente devient 2 : le pas suivant monte de 2. Avec des pas de 1, la courbe vaut 2 en x = 1, et 4 en x = 2.",
      },
      {
        bouton: "Des pas plus fins",
        figure: dansLAlgebre("pente", { mode: "propre", finesse: 1 }, { nom: "l'abscisse x", reglages: [{ cle: "finesse", nom: "Le pas" }], alt: "Le repère, la vraie courbe en pointillés gris, et le tracé pas à pas, avec un réglage du pas : 1, 0,5 ou 0,1." }),
        texte: "Avec des pas de 0,5, on corrige la pente plus souvent : 2,25 en x = 1. Avec des pas de 0,1 : 2,59. Plus le pas est fin, plus on colle à la vraie courbe, en pointillés, dont la hauteur en 1 vaut e ≈ 2,718.",
      },
      {
        bouton: "La règle",
        figure: dansLAlgebre("pente", { mode: "propre", finesse: 10 }, { cran: 20, nom: "l'abscisse x", alt: "Le tracé par pas de 0,1, mené jusqu'en x = 2, collé à la vraie courbe en pointillés." }),
        texte: "Cette courbe est celle de la fonction exponentielle, notée exp ou eˣ. Elle est égale à sa dérivée, exp′ = exp, et exp(0) = 1. Elle reste positive, et elle croît : sa pente, égale à sa hauteur, est toujours positive.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Choisis le pas le plus fin, puis amène le tracé en x = 1 et lis sa hauteur.",
        figure: dansLAlgebre("pente", { mode: "propre", finesse: 1 }, { nom: "l'abscisse x", reglages: [{ cle: "finesse", nom: "Le pas" }], objectif: { corps: "c", mode: "arreter", reglages: { finesse: 10 }, mesure: { cle: "x", min: 0.99, max: 1.01 } }, alt: "Le repère et le tracé pas à pas, avec le réglage du pas ; il s'ouvre sur le pas de 1." }),
        reussi: "Oui : 2,59 avec des pas de 0,1, contre 2 avec des pas de 1. La vraie hauteur, celle des pas infiniment fins, est e ≈ 2,718.",
        rate: "Choisis « pas de 0,1 » dans le réglage, puis avance x jusqu'à 1,0.",
      },
      {
        type: "nombre",
        consigne: "Trace la courbe avec des pas de 0,5, en partant de la hauteur 1 en x = 0. Quelle hauteur atteint-elle en x = 1 ?",
        attendu: 2.25,
        reussi: "Oui : de 1, on monte de 0,5 × 1 = 0,5, on est à 1,5 ; puis de 0,5 × 1,5 = 0,75 : 2,25. Chaque pas multiplie la hauteur par 1,5.",
        rate: "Deux pas de 0,5. À chaque pas, monte de 0,5 fois la hauteur où tu es.",
        indices: {
          "1.5": "1,5, c'est la hauteur en x = 0,5. Encore un pas : la pente vaut 1,5, on monte de 0,5 × 1,5 = 0,75.",
          "2": "2, c'est avec des pas de 1. Avec des pas de 0,5, on corrige la pente à mi-chemin : 1, puis 1,5, puis 2,25.",
          "2.72": "e ≈ 2,72 est la vraie hauteur, celle des pas infiniment fins. Avec des pas de 0,5, on n'y est pas encore.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. La courbe vaut e ≈ 2,72 en x = 1. Un élève en déduit qu'elle vaut 2 × 2,72 ≈ 5,44 en x = 2. A-t-il raison ?",
        reponses: [
          { id: "a", texte: "Oui : deux fois plus loin, deux fois plus haut" },
          { id: "b", texte: "Non : elle vaut e × e ≈ 7,39" },
          { id: "c", texte: "Non : elle vaut 2,72 + 1 = 3,72" },
        ],
        bonne: "b",
        relectures: {
          a: "Deux fois plus haut, ce serait une droite. Ici la pente grandit avec la hauteur : de x = 1 à x = 2, la courbe refait le chemin de 0 à 1, en partant de 2,72 au lieu de 1. Elle multiplie encore par e : 7,39.",
          b: "Oui. Entre 0 et 1, la hauteur est multipliée par e. Entre 1 et 2, encore par e : e² ≈ 7,39. L'exponentielle change les additions en multiplications : exp(a + b) = exp(a) × exp(b).",
          c: "Ajouter 1 à chaque unité, ce serait monter avec une pente fixe. Ici la pente vaut la hauteur : entre 1 et 2, la hauteur est multipliée par e, comme entre 0 et 1. e² ≈ 7,39.",
        },
      },
    ],
    mots: [
      { mot: "La fonction exponentielle", texte: "La seule fonction égale à sa dérivée qui vaut 1 en 0 : exp′ = exp et exp(0) = 1. On la note aussi eˣ." },
      { mot: "Le nombre e", texte: "La hauteur de la courbe en x = 1 : e ≈ 2,718. Les tracés aux pas de plus en plus fins s'en approchent : 2, 2,25, 2,59…" },
      { mot: "Pas à pas", texte: "Suivre la pente à petits pas pour tracer une courbe, c'est la méthode d'Euler. Plus le pas est fin, plus le tracé est juste." },
    ],
  },
};
