/*
  ÎLE « LA BALANCE » — LES FICHES DES ÉTAPES DU PRIMAIRE
  ======================================================
  Deux étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    balance1 « Le sac mystère »                : trouver un nombre caché ;
    balance2 « La même chose des deux côtés »  : résoudre une équation du premier degré.
  Et cinq étapes du collège, à l'atelier (le monde de la balance, src/ateliers/mondes/balance.js) :
    balance3 « Des sacs sur les deux plateaux » : l'inconnue des deux côtés ;
    balance4 « L'énigme en phrases »            : mettre un problème en équation ;
    balance5 « La balance penchée »             : résoudre une inéquation ;
    balance6 « Deux inconnues, deux indices »   : un système de deux équations ;
    balance7 « Deux droites se croisent »       : le résoudre par le dessin.
  Et une étape de la seconde (8 décembre 2026), au même atelier :
    balance8 « Deux solutions, une ou zéro »    : l'équation x² = a.

  Et deux étapes de la seconde (14 décembre 2026), au bout de l'île, pour deux notions qui n'avaient pas
  d'étape, jouées dans le MONDE DE L'ARDOISE (src/ateliers/mondes/ardoise.js) :
    balance10 « Changer de vedette » : exprimer une lettre en fonction des autres (U = R × I).
    balance11 « Le sens qui se retourne » : additionner et multiplier une inégalité.

  Et une étape du collège (15 décembre 2026), au bout de l'île, en dessins et tableaux, pour la
  dernière notion de 4e qui n'avait pas d'étape :
    balance12 « Quel que soit le sac » : une identité, vraie pour tous les x ; le contre-exemple.

  Le fil de l'île : une balance à deux plateaux, des sacs fermés et des billes toutes
  pareilles. Tant qu'on fait la même chose des deux côtés, la balance reste droite. On
  retire, on partage, jusqu'à ce qu'un sac soit seul sur son plateau.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/
import { departDuCurseurDeLAlgebre } from "../../../ateliers/mondes/algebre-et-hasard.js";

// La balance. Chaque plateau se décrit ainsi : { sacs, billes, otees, groupes }.
//   sacs    : le nombre de sacs fermés, marqués d'un point d'interrogation ;
//   billes  : le nombre de billes posées ;
//   otees   : le nombre de billes qu'on vient de retirer, dessinées en pointillé ;
//   groupes : si on le donne, les billes sont rangées en autant de petits tas égaux.
function balance(gauche, droite, alt) {
  const plateau = (centre, { sacs = 0, billes = 0, otees = 0, groupes = 0 }) => {
    let svg = `<line class="t epais" x1="${centre - 70}" y1="112" x2="${centre + 70}" y2="112"/><line class="t" x1="${centre}" y1="112" x2="${centre}" y2="130"/>`;
    const bille = (x, rang, pleine) => `<circle class="${pleine ? "bleu" : "d"}" cx="${x}" cy="${101.5 - rang * 17}" r="7.5"/>`;
    const total = billes + otees;
    const ecart = sacs > 0 && total > 0 ? 6 : 0;
    // Combien de billes par rangée : ce qui tient à côté des sacs, réparti en rangées égales.
    const place = Math.max(1, Math.floor((140 - sacs * 32 - ecart) / 17));
    const rangees = Math.max(1, Math.ceil(total / place));
    const parRangee = groupes > 0 ? 0 : Math.ceil(total / rangees);
    const largeurDesBilles = groupes > 0 ? groupes * 34 + (groupes - 1) * 12 : parRangee * 17;
    let x = centre - (sacs * 32 + ecart + largeurDesBilles) / 2;
    for (let rang = 0; rang < sacs; rang += 1) {
      const milieu = x + 16;
      svg += `<path class="p" d="M${milieu - 13} 110q-6-22 6-32l-3-7h20l-3 7q12 10 6 32Z"/><text class="gras blanc" x="${milieu}" y="103" text-anchor="middle">?</text>`;
      x += 32;
    }
    x += ecart;
    if (groupes > 0) {
      // Des petits tas : deux billes de large, autant de rangées qu'il faut.
      const parTas = billes / groupes;
      for (let tas = 0; tas < groupes; tas += 1) {
        for (let rang = 0; rang < parTas; rang += 1) svg += bille(x + tas * 46 + 8.5 + (rang % 2) * 17, Math.floor(rang / 2), true);
      }
    } else {
      for (let rang = 0; rang < total; rang += 1) svg += bille(x + 8.5 + (rang % parRangee) * 17, Math.floor(rang / parRangee), rang < billes);
    }
    return svg;
  };
  return {
    type: "dessin",
    vue: [320, 112],
    alt,
    // Tout le dessin est remonté de 54 : rien ne se passe au-dessus des sacs.
    svg: `<g transform="translate(0 -54)">` + plateau(82, gauche) + plateau(238, droite)
      + `<line class="t epais" x1="82" y1="130" x2="238" y2="130"/><polygon class="e" points="160,130 146,158 174,158"/><line class="t" x1="126" y1="158" x2="194" y2="158"/></g>`,
  };
}

// ---- L'atelier de la balance (balance3 à balance7) -----------------------------------------
// Un curseur sur une glissière : ce que contient chaque sac, le nombre pensé, le sac bleu, x.
function atelier(donnee, { x = 40, nom = "x", reglages, objectif, alt }) {
  const figure = { type: "atelier", monde: "balance", vue: [320, 280], balance: donnee, corps: [{ id: "x", forme: "disque", x, y: 256, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const LE_CALCUL = { cle: "pesee", nom: "Le calcul" };
const L_ENIGME = { cle: "enigme", nom: "L'énigme" };
const LA_BALANCE = { cle: "inegalite", nom: "La balance" };
const L_ENQUETE = { cle: "enquete", nom: "L'enquête" };
const LES_DROITES = { cle: "croisement", nom: "Les droites" };
// Le quadrillage commence à x = 44 : le curseur y part de zéro.
const ZERO_DU_QUADRILLAGE = 44;

// La glissière du carré (balance8) va de x = −4, à 40 pixels, à x = 4, à 280 pixels : 30 pixels
// par unité. xDuCarre dit où poser le curseur pour une valeur de x.
const xDuCarre = (v) => 40 + (v + 4) * 30;
// Le réglage de l'équation s'ouvre sur x² = 0 (un réglage s'ouvre sur sa première valeur).
const LE_CARRE = { cle: "carre", nom: "Le carré", valeurs: [["x² = 0", 0], ["x² = −4", -4], ["x² = 2", 2], ["x² = 9", 9]].map(([nom, valeur]) => ({ nom, valeur })) };

// ---- L'atelier de l'ardoise (14 décembre 2026, les étapes neuves de seconde) ----------------
// Un curseur sur la glissière du bas, x = 40 + 240 × s ; le monde de l'ardoise (src/ateliers/mondes/ardoise.js).
function surLArdoise(donnee, { x = 40, nom, reglages, objectif, alt }) {
  const figure = { type: "atelier", monde: "ardoise", vue: [320, 280], ardoise: donnee, corps: [{ id: "c", forme: "disque", x, y: 256, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}

// balance12 « Quel que soit le sac » (15 décembre 2026 : la notion d'identité, en 4e). La même balance : deux fois
// un sac et 3 billes contre deux sacs et 6 billes, l'écriture sous chaque plateau. Puis le champ coupé en deux de
// l'île des parenthèses, qui prouve l'égalité pour toutes les longueurs x.
function avecSesEcritures(figure, gauche, droite) {
  return {
    ...figure,
    vue: [320, 140],
    svg: figure.svg + `<text class="gras" x="82" y="132" text-anchor="middle">${gauche}</text><text class="gras" x="238" y="132" text-anchor="middle">${droite}</text>`,
  };
}
const QUEL_QUE_SOIT_LE_SAC = avecSesEcritures(
  balance({ sacs: 2, billes: 6, groupes: 2 }, { sacs: 2, billes: 6 }, "Une balance bien droite. À gauche, deux sacs et deux tas de 3 billes : 2 × (x + 3). À droite, deux sacs et 6 billes : 2x + 6. Tous les sacs contiennent x billes."),
  "2 × (x + 3)", "2x + 6");
const LE_CHAMP_COUPE_EN_DEUX = `<rect class="eau" x="40" y="44" width="160" height="60"/>
      <rect class="jaune" x="200" y="44" width="80" height="60"/>
      <text class="gras" x="120" y="34" text-anchor="middle">x</text>
      <text class="gras" x="240" y="34" text-anchor="middle">3</text>
      <text class="gras" x="26" y="80" text-anchor="middle">2</text>
      <text x="120" y="80" text-anchor="middle">2 × x</text>
      <text x="240" y="80" text-anchor="middle">2 × 3</text>
      <text class="gras" x="160" y="138" text-anchor="middle">2 × (x + 3) = 2x + 6</text>
      <text class="petit doux" x="160" y="160" text-anchor="middle">vrai pour toutes les longueurs x</text>`;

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
  balance1: {
    accroche: [
      "Sur un plateau de la balance, un sac fermé et 3 billes. Sur l'autre plateau, 8 billes.",
      "Toutes les billes sont pareilles, et le sac vide ne pèse presque rien. La balance reste bien droite.",
      "Combien de billes sont cachées dans le sac ?",
    ],
    figure: balance({ sacs: 1, billes: 3 }, { billes: 8 }, "Une balance bien droite. À gauche, un sac fermé et 3 billes. À droite, 8 billes."),
    pari: {
      reponses: [
        { id: "a", texte: "11 billes" },
        { id: "b", texte: "5 billes" },
        { id: "c", texte: "8 billes" },
      ],
      bonne: "b",
      relectures: {
        a: "11, c'est 8 + 3. Mais les 3 billes sont déjà du côté du sac : avec elles, le sac pèse autant que 8 billes. Seul, il en contient donc moins : 5.",
        b: "Gagné. Le sac et 3 billes pèsent autant que 8 billes : le sac en contient 5, car 5 + 3 = 8.",
        c: "Si le sac contenait 8 billes, son plateau en porterait 8 + 3 = 11, et il descendrait. Or la balance est droite : le sac en contient 5.",
      },
    },
    gestes: [
      {
        bouton: "Retirer 3 billes de chaque côté",
        figure: balance({ sacs: 1, otees: 3 }, { billes: 5, otees: 3 }, "La balance, toujours droite. À gauche, le sac seul : ses 3 billes sont retirées. À droite, il reste 5 billes : 3 sont retirées."),
        texte: "On enlève les 3 billes posées à côté du sac. Pour que la balance reste droite, on en enlève aussi 3 sur l'autre plateau. Le même poids en moins des deux côtés : elle ne bouge pas.",
      },
      {
        bouton: "Lire la balance",
        figure: balance({ sacs: 1 }, { billes: 5 }, "La balance, toujours droite. À gauche, le sac seul. À droite, 5 billes."),
        texte: "Le sac est maintenant seul sur son plateau, en face de 5 billes. La balance est toujours droite : le sac contient 5 billes.",
      },
      {
        bouton: "L'écrire en calcul",
        figure: {
          type: "tableau",
          entetes: ["Sur la balance", "En calcul"],
          lignes: [["sac + 3 billes = 8", "? + 3 = 8"], ["on retire 3", "8 − 3 = 5"], ["le sac = 5 billes", "? = 5"]],
          surligner: [[2, 1]],
          alt: "Un tableau. Le sac et 3 billes pèsent 8 billes : ? + 3 = 8. On retire 3 : 8 − 3 = 5. Le sac contient 5 billes.",
        },
        texte: "On cherchait un nombre caché : « ? + 3 = 8 ». À ce nombre, on avait ajouté 3. Pour le retrouver, on défait ce geste : on retire 3. 8 − 3 = 5. On vérifie : 5 + 3 = 8.",
      },
    ],
    aRefaire: "Cache des haricots secs dans ta main fermée, poses-en quelques-uns à côté, et annonce le total à quelqu'un. À lui de trouver ce que cache ta main. Puis échangez les rôles.",
    defis: [
      {
        type: "nombre",
        consigne: "La balance est droite : un sac et 4 billes d'un côté, 10 billes de l'autre. Combien de billes y a-t-il dans le sac ?",
        figure: balance({ sacs: 1, billes: 4 }, { billes: 10 }, "Une balance bien droite. À gauche, un sac fermé et 4 billes. À droite, 10 billes."),
        attendu: 6,
        unite: "billes",
        reussi: "Oui : on retire 4 billes de chaque côté, et le sac reste seul en face de 6 billes.",
        rate: "Que faut-il retirer, des deux côtés, pour que le sac reste seul sur son plateau ?",
        indices: {
          "14": "14, c'est 10 + 4. Mais les 4 billes sont du côté du sac : il faut les retirer des deux plateaux, pas les ajouter.",
          "10": "Le sac n'est pas seul sur son plateau : il y a 4 billes avec lui. C'est ensemble qu'ils pèsent autant que 10 billes.",
        },
      },
      {
        type: "choix",
        consigne: "Un sac et 6 billes font face à 9 billes. Quel geste laisse le sac seul sur son plateau, sans faire pencher la balance ?",
        figure: balance({ sacs: 1, billes: 6 }, { billes: 9 }, "Une balance bien droite. À gauche, un sac fermé et 6 billes. À droite, 9 billes."),
        reponses: [
          { id: "a", texte: "Retirer 6 billes du côté du sac seulement" },
          { id: "b", texte: "Retirer 9 billes de chaque côté" },
          { id: "c", texte: "Retirer 6 billes de chaque côté" },
        ],
        bonne: "c",
        relectures: {
          a: "Le sac serait seul, mais son plateau deviendrait plus léger que l'autre. La balance pencherait, et elle ne dirait plus rien du sac.",
          b: "Du côté du sac, il n'y a que 6 billes posées : on ne peut pas en retirer 9 sans ouvrir le sac.",
          c: "Oui : 6 billes en moins de chaque côté. Le sac reste seul en face de 3 billes, et la balance est toujours droite.",
        },
      },
      {
        type: "nombre",
        consigne: "Sans balance, cette fois. Je pense à un nombre. Je lui retire 4 et je trouve 9. À quel nombre est-ce que je pensais ?",
        attendu: 13,
        reussi: "Oui : 13. On lui avait retiré 4 ; pour défaire ce geste, on ajoute 4. 9 + 4 = 13. On vérifie : 13 − 4 = 9.",
        rate: "On a retiré 4 au nombre caché. Quel geste défait « retirer 4 » ?",
        indices: {
          "5": "5, c'est 9 − 4 : tu as retiré 4 une deuxième fois. Pour défaire « retirer 4 », il faut le geste contraire.",
          "9": "9, c'est ce qu'on trouve après avoir retiré 4. Le nombre de départ était donc plus grand.",
        },
      },
    ],
    mots: [
      { mot: "L'inconnue", texte: "Le nombre caché, celui qu'on cherche. Ici, c'est le nombre de billes du sac." },
      { mot: "Défaire", texte: "Chercher un nombre inconnu, c'est défaire ce qu'on lui a fait. On lui a ajouté 3 ? On retire 3. On lui a retiré 4 ? On ajoute 4." },
      { mot: "De chaque côté", texte: "Le sac et 3 billes pèsent autant que 8 billes : on retire 3 billes de chaque côté. Le sac en contient 5." },
    ],
  },

  // -------------------------------------------------------------------------------------
  balance2: {
    accroche: [
      "Sur un plateau, trois sacs fermés et 2 billes. Sur l'autre, 14 billes. La balance est bien droite.",
      "Les trois sacs cachent tous le même nombre de billes.",
      "Combien de billes y a-t-il dans un seul sac ?",
    ],
    figure: balance({ sacs: 3, billes: 2 }, { billes: 14 }, "Une balance bien droite. À gauche, trois sacs fermés et 2 billes. À droite, 14 billes."),
    pari: {
      reponses: [
        { id: "a", texte: "4 billes" },
        { id: "b", texte: "12 billes" },
        { id: "c", texte: "9 billes" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. On retire 2 billes de chaque côté : trois sacs pour 12 billes. On partage en trois : 4 billes par sac.",
        b: "12, c'est 14 − 2 : tu as bien retiré 2 billes de chaque côté. Mais ces 12 billes font face à trois sacs. Il reste à les partager en trois : 4 par sac.",
        c: "9, c'est 14 − 2 − 3 : tu as retiré tous les nombres que tu voyais. Mais le 3 compte des sacs, pas des billes : on ne le retire pas, on partage en trois. Cela donne 4.",
      },
    },
    gestes: [
      {
        bouton: "Retirer 2 billes de chaque côté",
        figure: balance({ sacs: 3, otees: 2 }, { billes: 12, otees: 2 }, "La balance, toujours droite. À gauche, les trois sacs : leurs 2 billes sont retirées. À droite, il reste 12 billes : 2 sont retirées."),
        texte: "On retire les 2 billes posées à côté des sacs, et 2 billes sur l'autre plateau. La balance reste droite : trois sacs pèsent autant que 12 billes.",
      },
      {
        bouton: "Partager en trois",
        figure: balance({ sacs: 3 }, { billes: 12, groupes: 3 }, "La balance, toujours droite. À gauche, trois sacs. À droite, 12 billes rangées en trois tas de 4."),
        texte: "Trois sacs pareils en face de 12 billes : on fait trois tas égaux, un par sac. 12 ÷ 3 = 4. Chaque sac contient 4 billes. On vérifie : 4 + 4 + 4 + 2 = 14.",
      },
      {
        bouton: "L'écrire avec la lettre x",
        figure: {
          type: "tableau",
          entetes: ["Sur la balance", "À l'écrit"],
          lignes: [["3 sacs + 2 = 14", "3x + 2 = 14"], ["3 sacs = 12", "3x = 12"], ["1 sac = 4", "x = 4"]],
          surligner: [[2, 1]],
          alt: "Un tableau. Trois sacs et 2 billes valent 14 : 3x + 2 = 14. Trois sacs valent 12 : 3x = 12. Un sac vaut 4 : x = 4.",
        },
        texte: "À l'écrit, on appelle x le nombre de billes d'un sac. Trois sacs : 3x. La balance s'écrit 3x + 2 = 14. On retire 2 de chaque côté : 3x = 12. On partage en trois : x = 4.",
      },
    ],
    aRefaire: "Prépare une énigme : trois enveloppes qui cachent le même nombre de haricots secs, et quelques haricots posés à côté. Annonce le total. À un ami de trouver ce que cache une enveloppe, sans l'ouvrir.",
    defis: [
      {
        type: "nombre",
        consigne: "La balance est droite : deux sacs pareils et 3 billes d'un côté, 13 billes de l'autre. Combien de billes y a-t-il dans un sac ?",
        figure: balance({ sacs: 2, billes: 3 }, { billes: 13 }, "Une balance bien droite. À gauche, deux sacs fermés et 3 billes. À droite, 13 billes."),
        attendu: 5,
        unite: "billes",
        reussi: "Oui : on retire 3 billes de chaque côté, il reste deux sacs pour 10 billes. On partage en deux : 5 billes par sac.",
        rate: "Deux gestes, dans l'ordre : d'abord laisser les sacs seuls sur leur plateau, ensuite partager.",
        indices: {
          "10": "10, c'est ce qui reste en face des deux sacs quand on a retiré 3 billes de chaque côté. Il reste à partager en deux.",
          "8": "Tu as retiré le 3 et le 2. Mais le 2 compte des sacs, pas des billes : on ne le retire pas, on partage en deux.",
          "6.5": "Tu as partagé 13 en deux tout de suite. Retire d'abord 3 billes de chaque côté, pour que les sacs soient seuls sur leur plateau.",
        },
      },
      {
        type: "ranger",
        consigne: "Voici les lignes d'un calcul, dans le désordre. Remets-les dans l'ordre, de la première à la dernière.",
        elements: [
          { id: "a", texte: "2x = 14" },
          { id: "b", texte: "On vérifie : 2 × 7 + 6 = 20" },
          { id: "c", texte: "x = 7" },
          { id: "d", texte: "2x + 6 = 20" },
        ],
        ordre: ["d", "a", "c", "b"],
        reussi: "Oui. On part de 2x + 6 = 20. On retire 6 de chaque côté : 2x = 14. On partage en deux : x = 7. Et on vérifie.",
        rate: "Commence par la balance pleine : la ligne où x est le plus entouré. Ensuite, on retire d'abord ce qui est ajouté, puis on partage. La vérification vient à la fin.",
      },
      {
        type: "cocher",
        consigne: "La balance est droite : deux sacs pareils et 4 billes d'un côté, 10 billes de l'autre. Coche tous les gestes qui la laissent droite.",
        figure: balance({ sacs: 2, billes: 4 }, { billes: 10 }, "Une balance bien droite. À gauche, deux sacs fermés et 4 billes. À droite, 10 billes."),
        elements: [
          { id: "a", texte: "Retirer 4 billes de chaque côté" },
          { id: "b", texte: "Retirer 4 billes du côté des sacs seulement" },
          { id: "c", texte: "Ajouter 1 bille de chaque côté" },
          { id: "d", texte: "Retirer 2 billes à gauche et 4 billes à droite" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. Retirer ou ajouter, peu importe : la balance reste droite tant qu'on fait la même chose des deux côtés.",
        rate: "Pour chaque geste, demande-toi : fait-on exactement la même chose sur les deux plateaux ? Et pense qu'on a aussi le droit d'ajouter.",
      },
    ],
    mots: [
      { mot: "Équation", texte: "Une égalité où se cache un nombre inconnu, comme 3x + 2 = 14. C'est une balance bien droite, écrite avec des signes." },
      { mot: "La lettre x", texte: "Le nom qu'on donne au nombre caché. 3x veut dire 3 fois x : trois sacs qui contiennent chacun x billes." },
      { mot: "La même chose des deux côtés", texte: "3x + 2 = 14. On retire 2 de chaque côté : 3x = 12. On partage en trois : x = 4." },
    ],
  },

  // -------------------------------------------------------------------------------------
  balance3: {
    accroche: [
      "Sur un plateau, trois sacs et 2 billes. Sur l'autre, un sac et 10 billes. La balance est bien droite.",
      "Tous les sacs cachent le même nombre de billes. Mais il y en a des deux côtés : impossible de vider un plateau d'un seul geste.",
      "Combien de billes dans chaque sac ?",
    ],
    figure: atelier({ mode: "equation" }, { nom: "x, dans chaque sac", alt: "Une balance : trois sacs et 2 billes à gauche, un sac et 10 billes à droite. Une glissière remplit chaque sac de 0 à 12 billes, et la balance penche ou se redresse." }),
    pari: {
      reponses: [
        { id: "a", texte: "4 billes" },
        { id: "b", texte: "2 billes" },
        { id: "c", texte: "8 billes" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. On ôte un sac de chaque côté : deux sacs et 2 billes pèsent 10 billes. Puis 2 billes de chaque côté : deux sacs pour 8 billes, donc 4 par sac. Mets la glissière sur 4 : la balance se redresse.",
        b: "2, c'est 8 partagé en quatre : tu as ajouté le sac de droite à ceux de gauche. Mais ôter un sac à droite oblige à en ôter un à gauche : il en reste deux, pas quatre. Chaque sac contient 4 billes.",
        c: "8, c'est ce que pèsent deux sacs, une fois ôtés un sac et 2 billes de chaque côté. Il reste à partager entre les deux sacs : 4 billes chacun.",
      },
    },
    gestes: [
      {
        bouton: "Remplir les sacs",
        figure: atelier({ mode: "equation" }, { nom: "x, dans chaque sac", alt: "La balance. Avec 2 billes par sac, la droite descend ; avec 6, la gauche ; avec 4, elle est droite." }),
        texte: "Traîne la glissière : elle met le même nombre de billes dans chaque sac. Avec 2, la gauche pèse 8 et la droite 12 : la droite descend. Avec 6, c'est la gauche. À 4, 14 contre 14 : la balance est droite. 4 est la solution de l'équation.",
      },
      {
        bouton: "Ôter la même chose des deux côtés",
        figure: atelier({ mode: "equation" }, { nom: "x, dans chaque sac", reglages: [LE_CALCUL], alt: "La balance, avec un réglage : au départ, un sac de moins de chaque côté, deux billes de moins, puis partagé en deux." }),
        texte: "Choisis les lignes du calcul une à une. Un sac de moins de chaque côté : 2x + 2 = 10. Deux billes de moins : 2x = 8. Partager en deux : x = 4. À chaque ligne, la balance ne se redresse qu'à 4 : les gestes gardent la solution.",
      },
      {
        bouton: "L'écrire avec x",
        figure: {
          type: "tableau",
          entetes: ["Le geste", "L'équation"],
          lignes: [["au départ", "3x + 2 = x + 10"], ["ôter 1 sac", "2x + 2 = 10"], ["ôter 2 billes", "2x = 8"], ["partager en deux", "x = 4"]],
          surligner: [[3, 1]],
          alt: "Un tableau. Au départ, 3x + 2 = x + 10. On ôte un sac : 2x + 2 = 10. On ôte 2 billes : 2x = 8. On partage en deux : x = 4.",
        },
        texte: "Chaque geste devient une ligne. On ôte d'abord les sacs du plateau qui en a le moins, puis les billes du côté des sacs, et on partage. On vérifie sur la balance du départ : 3 × 4 + 2 = 14 et 4 + 10 = 14.",
      },
    ],
    aRefaire: "Cache le même nombre de haricots secs sous quatre gobelets retournés : trois d'un côté de la table, un de l'autre. Ajoute des haricots visibles pour que les deux côtés en comptent autant, et dis combien tu en as mis de chaque côté. À quelqu'un de trouver ce que cache un gobelet.",
    defis: [
      {
        type: "atelier",
        consigne: "Cinq sacs et 2 billes à gauche, trois sacs et 8 billes à droite. Remplis les sacs pour que la balance soit droite, puis lâche la glissière.",
        figure: atelier({ mode: "equation", pesee: 5 }, { nom: "x, dans chaque sac", objectif: { corps: "x", mode: "arreter", mesure: { cle: "equilibre", min: 1 } }, alt: "La balance : cinq sacs et 2 billes à gauche, trois sacs et 8 billes à droite, et la glissière qui remplit les sacs." }),
        reussi: "Oui : 3 billes par sac. 5 × 3 + 2 = 17 et 3 × 3 + 8 = 17. En calcul, on ôte trois sacs de chaque côté : 2x + 2 = 8, puis 2x = 6, et x = 3.",
        rate: "Ôte de tête trois sacs de chaque côté : il reste deux sacs et 2 billes contre 8 billes. Combien par sac ?",
      },
      {
        type: "nombre",
        consigne: "4x + 1 = x + 16. Combien vaut x ?",
        attendu: 5,
        reussi: "Oui : on ôte x de chaque côté, 3x + 1 = 16 ; puis 1, 3x = 15 ; on partage en trois, x = 5. Vérifie : 21 et 21.",
        rate: "Ôte d'abord un x de chaque côté, puis le 1, puis partage.",
        indices: {
          "3": "3, c'est 15 partagé en cinq : tu as ajouté le x de droite au lieu de l'ôter. 4x − x = 3x : il faut partager en trois.",
          "15": "15, c'est ce que valent trois x. Il reste à partager en trois.",
          "3.75": "Tu as partagé 15 en quatre, comme si le x de droite n'existait pas. Ôte-le des deux côtés : il reste 3x.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. 2x + 9 = 5x + 3 : il y a plus de sacs à droite. Que vaut x ?",
        reponses: [
          { id: "a", texte: "x = 2" },
          { id: "b", texte: "x = 4" },
          { id: "c", texte: "Pas de solution" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. On ôte 2 sacs de chaque côté, ceux du plateau qui en a le moins : 9 = 3x + 3. Puis 3 billes : 6 = 3x. Donc x = 2. Vérifie : 13 et 13.",
          b: "4, c'est (9 + 3) ÷ 3 : tu as ajouté les 3 billes au lieu de les ôter. On ôte 2 sacs de chaque côté, 9 = 3x + 3, puis 3 billes, 6 = 3x : x = 2.",
          c: "Rien n'oblige l'inconnue à finir à gauche. On ôte les 2 sacs du plateau qui en a le moins : 9 = 3x + 3, donc 3x = 6 et x = 2.",
        },
      },
    ],
    mots: [
      { mot: "Une équation", texte: "Une égalité qui cache un nombre, une balance droite écrite avec des signes. 3x + 2 = x + 10 : trois sacs et 2 billes pèsent autant qu'un sac et 10 billes." },
      { mot: "La solution", texte: "Le nombre qui rend l'égalité vraie, celui qui redresse la balance : ici 4, car 3 × 4 + 2 = 14 et 4 + 10 = 14." },
      { mot: "Ôter des sacs", texte: "On peut ôter la même chose des deux côtés, même des sacs : la balance reste droite, la solution ne change pas. On ôte ceux du plateau qui en a le moins." },
    ],
  },

  // -------------------------------------------------------------------------------------
  balance4: {
    accroche: [
      "« Je pense à un nombre. Je le double, j'ajoute 7, et je trouve 25. »",
      "Pas de balance, pas de sac : seulement des phrases. Tu pourrais essayer des nombres au hasard, jusqu'à tomber juste.",
      "Comment écrire l'énigme pour la résoudre à coup sûr ?",
    ],
    figure: atelier({ mode: "phrases" }, { nom: "le nombre pensé", alt: "Deux programmes de calcul : d'un côté, le nombre est doublé puis augmenté de 7 ; de l'autre, 25. Une glissière choisit le nombre pensé, de 0 à 20." }),
    pari: {
      reponses: [
        { id: "a", texte: "2x + 7 = 25, donc x = 9" },
        { id: "b", texte: "2 × (x + 7) = 25" },
        { id: "c", texte: "25 − 7 − 2 = 16" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Le nombre, x ; doublé, 2x ; plus 7, 2x + 7. On ôte 7 des deux côtés : 2x = 18, puis on partage, x = 9. Vérifie avec les phrases : 9, puis 18, puis 25.",
        b: "2 × (x + 7) voudrait dire : j'ajoute 7, puis je double. L'énigme double d'abord. L'ordre des phrases compte : 2x + 7 = 25, et x = 9.",
        c: "Le 2 ne s'ôte pas, il double. On défait les gestes à l'envers : on ôte 7 (25 − 7 = 18), puis on partage en deux (18 ÷ 2 = 9).",
      },
    },
    gestes: [
      {
        bouton: "Essayer des nombres",
        figure: atelier({ mode: "phrases" }, { nom: "le nombre pensé", alt: "Les deux programmes de calcul. Avec 5, on trouve 17 ; avec 12, 31 ; avec 9, 25." }),
        texte: "Traîne la glissière. Avec 5 : 10, puis 17, trop petit. Avec 12 : 24, puis 31, trop grand. À 9 : 18, puis 25. Tâtonner marche ici parce que la réponse est un petit nombre entier. Et si c'était 9,5 ?",
      },
      {
        bouton: "Mettre en équation",
        figure: {
          type: "tableau",
          entetes: ["La phrase", "Le calcul"],
          lignes: [["je pense à un nombre", "x"], ["je le double", "2x"], ["j'ajoute 7", "2x + 7"], ["je trouve 25", "2x + 7 = 25"]],
          surligner: [[3, 1]],
          alt: "Un tableau. Je pense à un nombre : x. Je le double : 2x. J'ajoute 7 : 2x + 7. Je trouve 25 : 2x + 7 = 25.",
        },
        texte: "On choisit l'inconnue, x, le nombre pensé. Chaque phrase devient un morceau de calcul, dans l'ordre. L'équation n'est que l'énigme écrite plus court : deux sacs et 7 billes pèsent autant que 25 billes. On résout, puis on vérifie dans les phrases.",
      },
      {
        bouton: "Une énigme avec x des deux côtés",
        figure: atelier({ mode: "phrases" }, { nom: "le nombre pensé", reglages: [L_ENIGME], alt: "Les deux programmes de calcul, avec un réglage : double + 7, triple + 5, ou dans dix ans." }),
        texte: "Choisis « triple + 5 » : le triple de mon nombre plus 5 égale son double plus 12. 3x + 5 = 2x + 12, des sacs des deux côtés : on ôte 2x, x + 5 = 12, donc x = 7. Puis essaie « dans dix ans », une énigme d'âge.",
      },
    ],
    aRefaire: "Invente une énigme « je pense à un nombre » en trois phrases, et pose-la à quelqu'un de ta famille. Regarde s'il tâtonne ou s'il écrit une équation, et combien de temps il met. Puis échangez les rôles.",
    defis: [
      {
        type: "atelier",
        consigne: "Une énigme d'âge : « Dans dix ans, j'aurai le double de l'âge que j'avais il y a dix ans. » Lâche la glissière sur cet âge.",
        figure: atelier({ mode: "phrases", enigme: 2 }, { nom: "l'âge", objectif: { corps: "x", mode: "arreter", mesure: { cle: "egal", min: 1 } }, alt: "Deux programmes de calcul : l'âge plus 10, et l'âge moins 10 puis doublé. Une glissière choisit l'âge, de 10 à 50 ans." }),
        reussi: "Oui : 30 ans. Dans dix ans, 40 ; il y a dix ans, 20 ; et 40 est bien le double de 20. En équation : x + 10 = 2(x − 10), donc x + 10 = 2x − 20, et x = 30.",
        rate: "L'âge, x. Dans dix ans : x + 10. Il y a dix ans : x − 10. Les deux côtés doivent donner le même nombre.",
      },
      {
        type: "nombre",
        consigne: "« Je pense à un nombre. Je lui ajoute 4, puis je triple le résultat, et je trouve 27. » À quel nombre est-ce que je pense ?",
        attendu: 5,
        reussi: "Oui : 3 × (x + 4) = 27. On défait à l'envers : on partage en trois, x + 4 = 9, puis on ôte 4, x = 5. Vérifie : 5, puis 9, puis 27.",
        rate: "Défais les gestes à l'envers : le dernier fait, le triple, se défait en premier.",
        indices: {
          "9": "9, c'est le nombre avant de tripler. Il reste à défaire « je lui ajoute 4 ».",
          "23": "23, c'est 27 − 4. Mais on défait à l'envers : d'abord le triple (27 ÷ 3 = 9), ensuite l'ajout (9 − 4).",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. « J'ai le triple de l'âge de ma sœur, et à nous deux nous avons 24 ans. » Si ma sœur a x ans, quelle équation ?",
        reponses: [
          { id: "a", texte: "3x = 24" },
          { id: "b", texte: "x + 3x = 24" },
          { id: "c", texte: "x + 3 = 24" },
        ],
        bonne: "b",
        relectures: {
          a: "3x, c'est ton âge seulement. « À nous deux » compte aussi celui de ta sœur : x + 3x = 24, donc 4x = 24, et x = 6.",
          b: "Oui : ta sœur a x ans, toi 3x, et à vous deux x + 3x = 4x = 24. Elle a 6 ans, toi 18. Vérifie : 18, c'est bien le triple de 6.",
          c: "« Le triple », c'est 3 fois, pas 3 de plus. Toi, 3x ; à vous deux, x + 3x = 24 : ta sœur a 6 ans.",
        },
      },
    ],
    mots: [
      { mot: "Mettre en équation", texte: "Choisir l'inconnue, traduire chaque phrase en calcul, résoudre, puis vérifier dans l'énoncé. « Je double et j'ajoute 7, je trouve 25 » : 2x + 7 = 25." },
      { mot: "Vérifier dans les phrases", texte: "Une équation mal écrite a quand même une solution, mais pour une autre énigme. On remet donc la réponse dans les phrases, pas seulement dans l'équation." },
      { mot: "L'énigme du Père Fouras", texte: "« Dans dix ans, j'aurai le double de l'âge que j'avais il y a dix ans. » Au pied de sa tour de Fort Boyard, on écrit x + 10 = 2(x − 10) : 30 ans, avant la fin du sablier." },
    ],
  },

  // -------------------------------------------------------------------------------------
  balance5: {
    accroche: [
      "Deux sacs pareils et 3 billes d'un côté, 11 billes de l'autre. Cette fois, la balance penche : le côté des sacs est le plus léger.",
      "Les deux sacs cachent le même nombre de billes, peut-être aucune.",
      "Combien de billes peut-il y avoir dans un sac ?",
    ],
    figure: atelier({ mode: "penchee" }, { nom: "x, dans chaque sac", alt: "Une balance penchée : deux sacs et 3 billes à gauche, plus légers que 11 billes à droite. Une glissière remplit les sacs ; chaque essai se marque au-dessus d'elle." }),
    pari: {
      reponses: [
        { id: "a", texte: "4 billes, pas une de plus" },
        { id: "b", texte: "0, 1, 2 ou 3 billes" },
        { id: "c", texte: "Moins de 8 billes" },
      ],
      bonne: "b",
      relectures: {
        a: "Avec 4 billes par sac, 2 × 4 + 3 = 11 : la balance serait droite, pas penchée. Il en faut moins : 0, 1, 2 ou 3. Traîne la glissière pour les essayer.",
        b: "Gagné. On ôte 3 billes de chaque côté : 2x < 8. On partage en deux : x < 4. Les nombres de billes qui conviennent sont 0, 1, 2 et 3. Essaie-les tous sur la glissière.",
        c: "8, ce sont les billes en face des deux sacs, une fois les 3 ôtées : 2x < 8. Il reste à partager en deux : x < 4, donc 0, 1, 2 ou 3 billes par sac.",
      },
    },
    gestes: [
      {
        bouton: "Essayer chaque nombre",
        figure: atelier({ mode: "penchee" }, { nom: "x, dans chaque sac", alt: "La balance penchée. Les essais de 0 à 3 se marquent en vert ; à 4, elle est droite ; au-delà, elle penche de l'autre côté." }),
        texte: "Traîne la glissière d'un nombre à l'autre. Chaque essai se marque : vert si la balance penche encore du côté des billes, rouge sinon. 0, 1, 2, 3 : vert. À 4, elle est droite : rouge. Au-delà, elle penche de l'autre côté. Il y a quatre solutions, pas une.",
      },
      {
        bouton: "Résoudre comme une équation",
        figure: {
          type: "tableau",
          entetes: ["Le geste", "L'inéquation"],
          lignes: [["au départ", "2x + 3 < 11"], ["ôter 3 billes", "2x < 8"], ["partager en deux", "x < 4"], ["avec des billes", "0, 1, 2 ou 3"]],
          surligner: [[3, 1]],
          alt: "Un tableau. Au départ : 2x + 3 < 11. On ôte 3 billes : 2x < 8. On partage en deux : x < 4. Avec des billes : 0, 1, 2 ou 3.",
        },
        texte: "Ôter ou partager la même chose des deux côtés ne redresse pas une balance penchée : le signe < reste. 2x + 3 < 11 devient 2x < 8, puis x < 4. Avec des billes : 0, 1, 2 ou 3. Avec tous les nombres, une infinité : 3,9 ou 0,5 aussi.",
      },
      {
        bouton: "Et avec un nombre négatif ?",
        figure: atelier({ mode: "penchee" }, { nom: "x", reglages: [LA_BALANCE], alt: "La balance penchée, avec un réglage : 2x + 3 < 11, 3x + 1 < 14, ou −2x < 6, où deux barres remplacent la balance." }),
        texte: "Choisis −2x < 6. Plus de sacs : x peut être négatif. x = −4 donne 8, trop grand ; x = −2 donne 4, ça va. Les solutions sont x > −3, et non x < −3 : partager par −2, un nombre négatif, retourne le sens.",
      },
    ],
    aRefaire: "Au marché, avec 10 € : un pain à 1,50 €, puis des croissants à 1,20 €. Combien de croissants peux-tu prendre ? Écris 1,2x + 1,5 ≤ 10 (le signe ≤ veut dire « plus petit ou égal »), résous, puis note toutes les solutions, zéro compris.",
    defis: [
      {
        type: "atelier",
        consigne: "3x + 1 < 14. Essaie tous les nombres de billes qui conviennent, pour qu'ils se marquent en vert, puis lâche la glissière sur le plus grand.",
        figure: atelier({ mode: "penchee", inegalite: 2 }, { nom: "x, dans chaque sac", objectif: { corps: "x", mode: "arreter", mesure: [{ cle: "trouvees", min: 5 }, { cle: "x", min: 4, max: 4 }] }, alt: "La balance penchée : trois sacs et 1 bille à gauche, 14 billes à droite. Chaque essai de la glissière se marque." }),
        reussi: "Oui : 0, 1, 2, 3 et 4. Le plus grand, 4 : 3 × 4 + 1 = 13, plus léger que 14 ; avec 5, 16, trop lourd. En calcul : 3x < 13, et x < 13 ÷ 3, à peu près 4,3.",
        rate: "Passe sur chaque nombre de 0 à 4 : les cinq doivent être verts. Puis lâche la glissière sur le plus grand.",
      },
      {
        type: "nombre",
        consigne: "5x + 2 < 30. Combien de nombres entiers, zéro compris, conviennent pour x ?",
        attendu: 6,
        unite: "solutions",
        reussi: "Oui : 5x < 28, donc x < 5,6. Les entiers 0, 1, 2, 3, 4 et 5 conviennent : six solutions.",
        rate: "Ôte 2 des deux côtés, puis partage par 5. Compte ensuite les entiers sous la limite, sans oublier zéro.",
        indices: {
          "5": "Tu as oublié zéro : 5 × 0 + 2 = 2, bien plus petit que 30.",
          "5.6": "5,6 est la limite : x < 5,6. La question demande combien d'entiers sont dessous, zéro compris.",
          "28": "28, c'est la limite de 5x. Partage par 5 : x < 5,6.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Quelles sont les solutions de −2x < 6 ?",
        reponses: [
          { id: "a", texte: "x < −3" },
          { id: "b", texte: "x > −3" },
          { id: "c", texte: "x < 3" },
        ],
        bonne: "b",
        relectures: {
          a: "Essaie x = −4 : −2 × (−4) = 8, et 8 n'est pas plus petit que 6. En partageant par −2, un nombre négatif, il faut retourner le sens : x > −3.",
          b: "Oui. Partager par un nombre négatif retourne le sens : x > −3. Vérifie : avec x = 0, 0 < 6, vrai ; avec x = −4, 8 < 6, faux.",
          c: "Le signe moins de −2 ne disparaît pas. On partage par −2 : 6 ÷ (−2) = −3, et le sens se retourne : x > −3.",
        },
      },
    ],
    mots: [
      { mot: "Une inéquation", texte: "Une balance penchée écrite avec des signes : 2x + 3 < 11. Le signe < se lit « plus petit que ». Elle a souvent beaucoup de solutions, parfois une infinité." },
      { mot: "Garder le sens", texte: "Ajouter, ôter, multiplier ou partager par un nombre positif des deux côtés : la balance penche toujours du même côté. 2x + 3 < 11 devient x < 4." },
      { mot: "Retourner le sens", texte: "Multiplier ou partager par un nombre négatif retourne l'inégalité : −2x < 6 devient x > −3. Vérifie toujours avec un nombre." },
    ],
  },

  // -------------------------------------------------------------------------------------
  balance6: {
    accroche: [
      "Un sac rouge et un sac bleu contiennent 10 billes à eux deux.",
      "Le rouge en a 2 de plus que le bleu. Deux sacs différents : deux nombres inconnus.",
      "Un seul indice suffit-il pour dire ce que cache chaque sac ?",
    ],
    figure: atelier({ mode: "systeme" }, { nom: "le sac bleu", alt: "Deux balances. La première : les deux sacs contre 10 billes. La seconde : le sac rouge contre le sac bleu et 2 billes. Une glissière remplit le sac bleu, le rouge prend le reste." }),
    pari: {
      reponses: [
        { id: "a", texte: "Le premier suffit : 5 et 5" },
        { id: "b", texte: "Il faut les deux : rouge 6, bleu 4" },
        { id: "c", texte: "Rouge 7, bleu 5" },
      ],
      bonne: "b",
      relectures: {
        a: "5 et 5 font bien 10, mais le rouge n'a pas 2 de plus. Le premier indice laisse beaucoup de choix : 9 et 1, 7 et 3, 6 et 4. Seul 6 et 4 obéit aussi au second.",
        b: "Gagné. Le premier indice permet onze partages, de 10 et 0 à 0 et 10. Le second choisit : rouge 6, bleu 4. Deux inconnues demandent deux indices.",
        c: "7 et 5, c'est bien 2 d'écart, mais 12 billes en tout, pas 10. Ce qu'on donne au rouge, il faut le prendre au bleu : 6 et 4.",
      },
    },
    gestes: [
      {
        bouton: "Le premier indice seul",
        figure: atelier({ mode: "systeme" }, { nom: "le sac bleu", alt: "Les deux balances. Quel que soit le sac bleu, la première reste droite." }),
        texte: "Traîne la glissière : elle remplit le sac bleu, et le rouge prend le reste des 10 billes. La première balance reste droite partout : 1 et 9, 3 et 7, 5 et 5. Un seul indice laisse onze partages possibles.",
      },
      {
        bouton: "Le second indice choisit",
        figure: atelier({ mode: "systeme" }, { nom: "le sac bleu", alt: "Les deux balances. La seconde ne se redresse que pour bleu 4, rouge 6." }),
        texte: "Regarde la seconde balance : le rouge contre le bleu et 2 billes. Elle ne se redresse qu'à un seul endroit : bleu 4, rouge 6. Les deux balances droites en même temps, c'est la solution du système : r + b = 10 et r = b + 2.",
      },
      {
        bouton: "Des têtes et des pattes",
        figure: atelier({ mode: "systeme" }, { nom: "le sac bleu", reglages: [L_ENQUETE], alt: "L'enquête, avec un réglage : les deux sacs, ou une cour de 10 ou 12 têtes, poules et lapins. La glissière compte alors les lapins." }),
        texte: "Choisis « 10 têtes » : des poules et des lapins dans une cour, 10 têtes et 28 pattes. La glissière compte les lapins. Les têtes font toujours 10 ; les pattes, 2 par poule et 4 par lapin, ne font 28 qu'avec 4 lapins et 6 poules.",
      },
    ],
    aRefaire: "Prépare dans ta main 7 pièces de 1 € et de 2 €, pour 10 € en tout. Donne à quelqu'un les deux indices, « 7 pièces » et « 10 € », et fais-lui chercher combien il y a de pièces de chaque sorte. Puis essaie avec un seul indice : combien de réponses possibles ?",
    defis: [
      {
        type: "atelier",
        consigne: "Dans une cour, 12 têtes et 34 pattes : des poules et des lapins. Lâche la glissière sur le bon nombre de lapins.",
        figure: atelier({ mode: "systeme", enquete: 3 }, { nom: "les lapins", objectif: { corps: "x", mode: "arreter", mesure: { cle: "second", min: 1 } }, alt: "Une cour de 12 têtes, poules et lapins. Une glissière compte les lapins, et les pattes se comptent." }),
        reussi: "Oui : 5 lapins et 7 poules. 12 têtes, et 5 × 4 + 7 × 2 = 20 + 14 = 34 pattes.",
        rate: "Si tout le monde était poule : 24 pattes. Chaque lapin en ajoute 2. Combien de lapins pour les 10 pattes de plus ?",
      },
      {
        type: "nombre",
        consigne: "Deux nombres ont pour somme 30, et le premier vaut le double du second. Combien vaut le second ?",
        attendu: 10,
        reussi: "Oui : le second, x ; le premier, 2x ; et x + 2x = 3x = 30. Le second vaut 10, le premier 20.",
        rate: "Appelle le second x : le premier vaut 2x. Écris leur somme.",
        indices: {
          "15": "15 et 15 font bien 30, mais le premier doit valoir le double du second.",
          "20": "20, c'est le premier. On demande le second, deux fois plus petit.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un sac rouge et un sac bleu font 12 billes à eux deux. Avec ce seul indice, que peut-on dire ?",
        reponses: [
          { id: "a", texte: "Chacun contient 6 billes" },
          { id: "b", texte: "Il y a plusieurs réponses possibles" },
          { id: "c", texte: "On ne peut rien savoir du tout" },
        ],
        bonne: "b",
        relectures: {
          a: "6 et 6 marche, mais aussi 7 et 5, ou 12 et 0. Rien ne dit que les sacs sont pareils. Pour choisir, il faut un second indice.",
          b: "Oui : treize partages, de 12 et 0 à 0 et 12. Deux inconnues demandent deux indices : un seul ne suffit jamais à choisir.",
          c: "On sait quelque chose : connaître un sac donne l'autre. Mais il reste treize partages possibles : il faut un second indice pour choisir.",
        },
      },
    ],
    mots: [
      { mot: "Un système", texte: "Deux équations à deux inconnues, vraies en même temps : r + b = 10 et r = b + 2. Sa solution est un couple de nombres : rouge 6, bleu 4." },
      { mot: "Remplacer", texte: "Le second indice dit r = b + 2. On le met à la place de r dans le premier : b + 2 + b = 10, donc 2b = 8 et b = 4. Il ne reste qu'une inconnue." },
      { mot: "Têtes et pattes", texte: "Si tout le monde était poule : 20 pattes pour 10 têtes. Les 8 pattes de trop sont celles des lapins, 2 de plus chacun : 4 lapins et 6 poules." },
    ],
  },

  // -------------------------------------------------------------------------------------
  balance7: {
    accroche: [
      "Deux nombres cachés, x et y. Premier indice : y vaut x + 1. Second indice : y vaut 3 − x.",
      "Chaque indice, à lui seul, accepte une infinité de couples. On peut tous les dessiner sur un quadrillage.",
      "Que veut dire le point où les deux dessins se croisent ?",
    ],
    figure: atelier({ mode: "droites" }, { x: ZERO_DU_QUADRILLAGE, alt: "Un quadrillage et deux droites, y = x + 1 et y = 3 − x. Une glissière sous l'axe choisit x ; un point monte sur chaque droite." }),
    pari: {
      reponses: [
        { id: "a", texte: "Le seul couple qui obéit aux deux" },
        { id: "b", texte: "Rien : seul le calcul compte" },
        { id: "c", texte: "L'endroit où x et y sont égaux" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Un point de la première droite obéit au premier indice, un point de la seconde au second. Le point commun obéit aux deux : (1 ; 2), x = 1 et y = 2. Traîne x pour voir les deux points se rejoindre.",
        b: "Le dessin calcule pour toi : chaque point d'une droite est un couple qui obéit à son indice. Là où elles se croisent, le couple obéit aux deux : x = 1, y = 2.",
        c: "Au croisement, ce sont les deux y qui sont égaux, pas x et y : les deux droites passent par le même point. Ici x = 1 et y = 2.",
      },
    },
    gestes: [
      {
        bouton: "Faire monter les deux points",
        figure: atelier({ mode: "droites" }, { x: ZERO_DU_QUADRILLAGE, alt: "Le quadrillage. Pour chaque x, un point sur chaque droite ; à x = 1, ils n'en font plus qu'un, en (1 ; 2)." }),
        texte: "Traîne x. Sur chaque droite, un point donne le y qui obéit à son indice : pour x = 0, 1 d'un côté, 3 de l'autre. L'écart diminue, et à x = 1 les deux points n'en font plus qu'un : (1 ; 2). C'est la solution du système.",
      },
      {
        bouton: "Des droites parallèles",
        figure: atelier({ mode: "droites" }, { x: ZERO_DU_QUADRILLAGE, reglages: [LES_DROITES], alt: "Le quadrillage, avec un réglage : deux droites qui se croisent, deux droites parallèles, ou deux écritures de la même droite." }),
        texte: "Choisis « parallèles » : y = x + 1 et y = x + 3. L'écart reste 2 partout : jamais de point commun, aucune solution. Choisis « confondues » : y = 2x + 2 et y = 2(x + 1) sont la même droite, et chacun de ses points est une solution.",
      },
      {
        bouton: "Les sacs de l'étape d'avant",
        figure: atelier({ mode: "droites", croisement: 4 }, { x: ZERO_DU_QUADRILLAGE, alt: "Le quadrillage de 0 à 10, et les droites y = 10 − x et y = x + 2 : les deux sacs de l'étape d'avant." }),
        texte: "Le sac bleu, x ; le rouge, y. Les deux indices de l'étape d'avant deviennent y = 10 − x et y = x + 2. Les droites se croisent en (4 ; 6) : bleu 4, rouge 6, la réponse des balances. Le dessin et le calcul disent la même chose.",
      },
    ],
    aRefaire: "Sur une feuille à carreaux, trace à la règle la droite des couples dont la somme vaut 8 (0 et 8, 1 et 7, 2 et 6…) et celle des couples où le second vaut le triple du premier. Lis leur point de croisement, puis vérifie-le par le calcul.",
    defis: [
      {
        type: "atelier",
        consigne: "Les droites y = 2x et y = 6 − x se croisent. Lâche la glissière juste sous leur point commun.",
        figure: atelier({ mode: "droites", croisement: 5 }, { x: ZERO_DU_QUADRILLAGE, objectif: { corps: "x", mode: "arreter", mesure: { cle: "croise", min: 1 } }, alt: "Le quadrillage et les droites y = 2x et y = 6 − x, avec la glissière de x." }),
        reussi: "Oui : (2 ; 4). 2 × 2 = 4 et 6 − 2 = 4 : le couple x = 2, y = 4 obéit aux deux indices.",
        rate: "Regarde les deux points sur la même verticale : l'écart entre eux doit tomber à zéro.",
      },
      {
        type: "nombre",
        consigne: "Les droites y = 2x + 1 et y = x + 4 se croisent. Pour quelle valeur de x ?",
        attendu: 3,
        reussi: "Oui : au croisement, les deux y sont égaux. 2x + 1 = x + 4, donc x = 3, et y = 7.",
        rate: "Au croisement, les deux y sont égaux : écris 2x + 1 = x + 4.",
        indices: {
          "7": "7, c'est y, la hauteur du point. On demande x : 2x + 1 = x + 4, donc x = 3.",
          "1": "Tu as ajouté les x au lieu de les ôter. On ôte x des deux côtés : x + 1 = 4, donc x = 3.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Combien de solutions a le système y = 3x + 1 et y = 3x − 2 ?",
        reponses: [
          { id: "a", texte: "Une seule" },
          { id: "b", texte: "Aucune" },
          { id: "c", texte: "Une infinité" },
        ],
        bonne: "b",
        relectures: {
          a: "Deux droites qui ont le même 3x montent pareil : elles sont parallèles, avec un écart de 3 partout. Pas de point commun : aucune solution.",
          b: "Oui : même pente, 3, mais pas le même départ. Les droites sont parallèles, l'écart reste 3 : 3x + 1 = 3x − 2 donnerait 1 = −2, impossible.",
          c: "Une infinité, ce serait la même droite. Ici, au même x, l'une est toujours 3 au-dessus de l'autre : aucune solution.",
        },
      },
    ],
    mots: [
      { mot: "La droite d'un indice", texte: "Tous les couples (x ; y) qui obéissent à y = x + 1 forment une droite : (0 ; 1), (1 ; 2), (2 ; 3) et une infinité d'autres. Un indice, une droite." },
      { mot: "Le point de croisement", texte: "Il obéit aux deux indices à la fois : c'est la solution du système. y = x + 1 et y = 3 − x se croisent en (1 ; 2)." },
      { mot: "Une, aucune, une infinité", texte: "Deux droites se croisent en un point (une solution), sont parallèles (aucune), ou n'en font qu'une (une infinité). Il n'y a pas d'autre cas." },
    ],
  },

  // -------------------------------------------------------------------------------------
  balance8: {
    accroche: [
      "Un nombre multiplié par lui-même donne 9. Tu penses à 3 : 3 × 3 = 9.",
      "Sur la balance, un carré de côté x pèse x², son aire. En face, un carré d'aire 9.",
      "Combien de nombres x redressent la balance ?",
    ],
    figure: atelier({ mode: "carre", carre: 9 }, { x: xDuCarre(1), alt: "Une balance : sur un plateau, un carré de côté x, quadrillé, d'aire x² ; sur l'autre, un carré d'aire 9. Une glissière choisit x, de −4 à 4." }),
    pari: {
      reponses: [
        { id: "a", texte: "Un seul : 3" },
        { id: "b", texte: "Deux : 3 et −3" },
        { id: "c", texte: "Une infinité, avec les décimaux" },
      ],
      bonne: "b",
      relectures: {
        a: "(−3) × (−3) = 9 aussi : moins par moins donne plus. Glisse x jusqu'à −3 : le carré a le même côté, 3, et la même aire, 9. Deux nombres redressent la balance : 3 et −3.",
        b: "Oui. 3 × 3 = 9 et (−3) × (−3) = 9. Le côté d'un carré se mesure sans signe : pour 3 comme pour −3, c'est un carré de 3 sur 3, d'aire 9. Deux solutions.",
        c: "Les décimaux voisins ne marchent pas : 2,5² = 6,25 et 3,5² = 12,25. De chaque côté de zéro, le carré grandit avec son côté : il ne passe qu'une fois par 9. Deux solutions, 3 et −3.",
      },
    },
    gestes: [
      {
        bouton: "Deux côtés pour 9",
        figure: atelier({ mode: "carre", carre: 9 }, { x: xDuCarre(-2), alt: "La balance du carré, x = −2 : un carré de 2 sur 2, d'aire 4, face au carré d'aire 9." }),
        texte: "Traîne x de −4 à 4 : le carré rétrécit jusqu'à rien, puis regrandit. Il pèse 9 deux fois, pour x = −3 et pour x = 3. On écrit : x² = 9 donne x = 3 ou x = −3, c'est-à-dire √9 ou −√9.",
      },
      {
        bouton: "Et pour 0, et pour −4 ?",
        figure: atelier({ mode: "carre", carre: 0 }, { x: xDuCarre(1), reglages: [LE_CARRE], alt: "La balance du carré, avec un réglage de l'équation : x² = 9, x² = 0, x² = −4 ou x² = 2." }),
        texte: "x² = 0 : une seule solution, 0, car seul un carré de côté nul a une aire nulle. x² = −4 : aucune. Un carré n'est jamais négatif, et l'autre plateau attend un poids qui n'existe pas : la balance ne se redresse jamais.",
      },
      {
        bouton: "Et pour 2 ?",
        figure: atelier({ mode: "carre", carre: 2 }, { x: xDuCarre(1), alt: "La balance du carré face à un carré d'aire 2." }),
        texte: "x² = 2 : la balance passe de « trop léger » à 1 à « trop lourd » à 1,5, sans se redresser sur un cran. La solution est entre les deux : √2 ≈ 1,414, et −√2 de l'autre côté. Elle existe, mais son écriture à virgule ne s'arrête pas.",
      },
    ],
    aRefaire: "Avec une calculatrice, cherche √2 sans la touche √, par la méthode qu'on prête à Babylone : pars de 1,5, puis fais la moyenne de 1,5 et de 2 ÷ 1,5. Recommence avec le résultat. Au troisième tour, multiplie ton nombre par lui-même : tu dois trouver presque 2.",
    defis: [
      {
        type: "atelier",
        consigne: "Trouve toutes les solutions de x² = 9 : lâche la glissière sur chaque x qui redresse la balance.",
        figure: atelier({ mode: "carre", carre: 9 }, { x: xDuCarre(0), objectif: { corps: "x", mesure: { cle: "trouvees", min: 2 } }, alt: "La balance du carré face au carré d'aire 9, et la glissière de x." }),
        reussi: "Oui : 3 et −3. (−3)² = 9 comme 3² = 9 : deux solutions, √9 et −√9.",
        rate: "Cherche le côté d'un carré d'aire 9, puis pense à son opposé.",
      },
      {
        type: "nombre",
        consigne: "Une pierre tombe d'une falaise de 44 m. La durée t de sa chute, en secondes, vérifie t² = 2 × 44 ÷ 9,8, soit environ 9. Combien dure la chute ?",
        attendu: 3,
        unite: "s",
        signe: true,
        reussi: "Oui : t² = 9 donne t = 3 ou t = −3. Une durée n'est pas négative : on garde 3 s.",
        rate: "Résous t² = 9, puis garde la solution qui a un sens pour une durée.",
        indices: {
          "-3": "−3 est bien une solution de t² = 9, mais une durée n'est jamais négative. On garde 3 s.",
          "4.5": "Tu as divisé 9 par 2. On cherche le nombre qui, multiplié par lui-même, donne 9 : c'est 3.",
          "9": "9, c'est t². La durée est le nombre dont le carré vaut 9 : 3 s.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Combien de solutions a l'équation x² = −4 ?",
        figure: atelier({ mode: "carre", carre: -4 }, { x: xDuCarre(2), alt: "La balance du carré : en face, une place vide en tirets rouges, marquée −4." }),
        reponses: [
          { id: "a", texte: "Deux : 2 et −2" },
          { id: "b", texte: "Une : −2" },
          { id: "c", texte: "Aucune" },
        ],
        bonne: "c",
        relectures: {
          a: "2² = 4 et (−2)² = 4 aussi : jamais −4. Un nombre multiplié par lui-même donne un résultat positif ou nul. x² = −4 n'a aucune solution.",
          b: "(−2)² = (−2) × (−2) = 4 : moins par moins donne plus. Aucun nombre n'a un carré négatif : x² = −4 n'a pas de solution.",
          c: "Oui. Un carré n'est jamais négatif : x² ≥ 0 pour tout x. L'équation x² = −4 n'a aucune solution, et la balance ne se redresse jamais.",
        },
      },
    ],
    mots: [
      { mot: "L'équation x² = a", texte: "Deux solutions si a > 0, √a et −√a ; une seule si a = 0, x = 0 ; aucune si a < 0." },
      { mot: "La racine carrée", texte: "Pour a positif, √a est le nombre positif dont le carré vaut a : √9 = 3, √2 ≈ 1,414. C'est le côté d'un carré d'aire a." },
      { mot: "Un carré n'est jamais négatif", texte: "x² ≥ 0 pour tout nombre x : (−3)² = 9, 0² = 0. C'est pourquoi x² = −4 n'a pas de solution." },
    ],
  },

  // -------------------------------------------------------------------------------------
  // Étape 10 — « Changer de vedette » (la seconde, 14 décembre 2026 : un talon reçoit son étape)
  balance10: {
    accroche: [
      "Pour une lampe, la loi d'Ohm s'écrit U = R × I : la tension, la résistance, l'intensité.",
      "Tu connais U = 12 V et R = 4 Ω, et c'est I que tu cherches.",
      "Comment faire passer I seule d'un côté du signe égal ?",
    ],
    figure: surLArdoise({ mode: "vedette" }, { nom: "l'étape", alt: "Une balance droite : sur le plateau de gauche, U ; sur celui de droite, R × I. Le compteur écrit l'étape, l'égalité, et ce que vaut chaque côté avec U = 12 et R = 4." }),
    pari: {
      reponses: [
        { id: "a", texte: "On retire R des deux côtés : I = U − R" },
        { id: "b", texte: "On divise les deux côtés par R : I = U ÷ R" },
        { id: "c", texte: "On multiplie les deux côtés par R : I = U × R" },
      ],
      bonne: "b",
      relectures: {
        a: "R n'est pas ajouté à I, il le multiplie : le retirer ne le fait pas partir. Pour défaire « × R », on divise par R, des deux côtés : I = U ÷ R = 12 ÷ 4 = 3 A.",
        b: "Gagné. R multiplie I : on divise les deux côtés par R, et R ÷ R = 1. Il reste U ÷ R = I, soit I = 12 ÷ 4 = 3 A. La balance est restée droite à chaque pas.",
        c: "Multiplier par R ajoute un R au lieu de l'ôter. Pour défaire « × R », on fait l'inverse, diviser par R, des deux côtés : I = U ÷ R = 3 A.",
      },
    },
    gestes: [
      {
        bouton: "Isoler pas à pas",
        figure: surLArdoise({ mode: "vedette" }, { nom: "l'étape", reglages: [{ cle: "formule", nom: "La formule" }], alt: "La balance de la formule, et un réglage pour en choisir une autre : d = v × t, P = U × I, m = ρ × V." }),
        texte: "Glisse le curseur : on divise les deux côtés par R, R ÷ R = 1, et on lit à l'envers. À chaque cran, les deux plateaux valent le même nombre : la balance reste droite. Essaie avec d = v × t : t = d ÷ v.",
      },
      {
        bouton: "Une lettre enfermée",
        figure: { type: "tableau", entetes: ["on fait", "il reste"], lignes: [["la formule", "P = 2 × (L + l)"], ["÷ 2 des deux côtés", "P ÷ 2 = L + l"], ["− l des deux côtés", "P ÷ 2 − l = L"]], alt: "Un tableau. Le périmètre d'un rectangle, P = 2 × (L + l). On divise les deux côtés par 2 : P ÷ 2 = L + l. On retire l des deux côtés : P ÷ 2 − l = L." },
        texte: "Quand la lettre est enfermée, on défait les opérations dans l'ordre inverse : d'abord la dernière faite. Pour P = 2 × (L + l), on divise par 2, puis on retire l. Avec P = 30 et l = 5 : L = 15 − 5 = 10.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Isole t dans la formule d = v × t : arrête le curseur quand t est seul.",
        figure: surLArdoise({ mode: "vedette", formule: 2 }, { nom: "l'étape", objectif: { corps: "c", mode: "arreter", mesure: { cle: "isolee", min: 1, max: 1 } }, alt: "La balance de d = v × t, à la première étape." }),
        reussi: "Oui : t = d ÷ v. Avec d = 150 km et v = 100 km/h, t = 1,5 h, une heure et demie.",
        rate: "v multiplie t : divise les deux côtés par v, simplifie, puis lis à l'envers.",
      },
      {
        type: "nombre",
        consigne: "Une bouilloire a une puissance P = 2 300 W sous une tension U = 230 V. Avec P = U × I, quelle intensité I la traverse ?",
        attendu: 10,
        unite: "A",
        reussi: "Oui : I = P ÷ U = 2 300 ÷ 230 = 10 A.",
        rate: "Isole I : divise les deux côtés de P = U × I par U.",
        indices: {
          "529000": "Tu as multiplié P par U. Pour isoler I, on divise : I = P ÷ U.",
          "0.1": "Tu as divisé U par P : c'est l'inverse, I = P ÷ U.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. De m = ρ × V, un élève tire ρ = V ÷ m. Qu'en dis-tu ?",
        reponses: [
          { id: "a", texte: "C'est juste : on a divisé par V" },
          { id: "b", texte: "Faux : ρ = m ÷ V" },
          { id: "c", texte: "Faux : ρ = m × V" },
        ],
        bonne: "b",
        relectures: {
          a: "Diviser par V les deux côtés de m = ρ × V donne m ÷ V = ρ : c'est m qu'on divise par V. Vérifie : 27 g d'aluminium pour 10 cm³, ρ = 2,7 g/cm³, et non 0,37.",
          b: "Oui : on divise les deux côtés par V, m ÷ V = ρ. Vérification : 27 g pour 10 cm³, 27 ÷ 10 = 2,7 g/cm³, la masse volumique de l'aluminium.",
          c: "m × V ne défait pas « × V », il en ajoute un. On divise par V : ρ = m ÷ V = 27 ÷ 10 = 2,7 g/cm³.",
        },
      },
    ],
    mots: [
      { mot: "Isoler une lettre", texte: "La laisser seule d'un côté du signe égal, en faisant la même chose des deux côtés à chaque pas." },
      { mot: "Défaire une opération", texte: "On défait « × R » en divisant par R, « + l » en retirant l : l'opération inverse, des deux côtés." },
      { mot: "Vérifier", texte: "Remplacer les lettres par des nombres connus : les deux côtés doivent toujours valoir autant." },
    ],
  },

  // -------------------------------------------------------------------------------------
  // Étape 11 — « Le sens qui se retourne » (la seconde, 14 décembre 2026 : un talon reçoit son étape)
  balance11: {
    accroche: [
      "2 est plus petit que 5 : 2 < 5.",
      "Multiplie les deux nombres par 3 : 6 < 15, l'ordre tient.",
      "Et si tu les multiplies par −2 ?",
    ],
    figure: surLArdoise({ mode: "retourne" }, { x: 200, nom: "le facteur", alt: "Deux droites graduées de −15 à 15 : en haut, 2 et 5 ; en bas, leurs produits par le facteur, reliés à eux par des pointillés. Le compteur écrit l'inégalité, le facteur et le sens." }),
    pari: {
      reponses: [
        { id: "a", texte: "−4 < −10 : le sens reste" },
        { id: "b", texte: "−4 > −10 : le sens se retourne" },
        { id: "c", texte: "On ne peut pas savoir" },
      ],
      bonne: "b",
      relectures: {
        a: "Sur la droite graduée, −10 est bien plus à gauche que −4 : −10 est le plus petit. Donc −4 > −10. Multiplier par un nombre négatif retourne le sens.",
        b: "Gagné. −2 × 2 = −4 et −2 × 5 = −10, et −10 est plus à gauche : −4 > −10. Le facteur négatif envoie chaque nombre de l'autre côté de zéro, en miroir : l'ordre s'inverse.",
        c: "On peut : −2 × 2 = −4, −2 × 5 = −10, et −10 < −4. Donc −4 > −10 : multiplier par un nombre négatif retourne toujours le sens.",
      },
    },
    gestes: [
      {
        bouton: "Faire varier le facteur",
        figure: surLArdoise({ mode: "retourne" }, { x: 200, nom: "le facteur", reglages: [{ cle: "inegalite", nom: "L'inégalité" }], alt: "Les deux droites graduées, et un réglage pour choisir l'inégalité : 2 < 5, −1 < 3 ou −4 < −2." }),
        texte: "Glisse le facteur de −3 à 3. Tant qu'il est positif, les pointillés ne se croisent pas : l'ordre tient. Dès qu'il passe sous zéro, ils se croisent : le sens se retourne. À zéro, les deux images se confondent.",
      },
      {
        bouton: "Ajouter, multiplier",
        figure: { type: "tableau", entetes: ["on fait", "2 < 5 devient", "le sens"], lignes: [["+ 4", "6 < 9", "gardé"], ["− 7", "−5 < −2", "gardé"], ["× 3", "6 < 15", "gardé"], ["× (−1)", "−2 > −5", "retourné"], ["÷ (−2)", "−1 > −2,5", "retourné"]], alt: "Un tableau. 2 < 5 : plus 4, 6 < 9 ; moins 7, −5 < −2 ; fois 3, 6 < 15 ; fois −1, −2 > −5 ; divisé par −2, −1 > −2,5." },
        texte: "Ajouter ou retrancher un même nombre fait glisser les deux côtés ensemble : le sens ne change jamais. Multiplier ou diviser par un nombre positif : il reste. Par un nombre négatif : il se retourne.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Trouve un facteur qui retourne le sens de −1 < 3, et arrête le curseur dessus.",
        figure: surLArdoise({ mode: "retourne", inegalite: 2 }, { x: 200, nom: "le facteur", objectif: { corps: "c", mode: "arreter", mesure: { cle: "sens", min: -1, max: -1 } }, alt: "Les deux droites graduées, avec −1 et 3 en haut ; le facteur part de 1." }),
        reussi: "Oui : tout facteur négatif retourne le sens. Par exemple, fois −2 : 2 > −6.",
        rate: "Le sens se retourne quand le facteur est négatif : glisse le curseur à gauche de zéro.",
      },
      {
        type: "nombre",
        consigne: "Résous −3x < 12. La réponse s'écrit x > a : quel est le nombre a ?",
        attendu: -4,
        reussi: "Oui : on divise les deux côtés par −3, un nombre négatif, et le sens se retourne : x > −4.",
        rate: "Divise les deux côtés par −3, sans oublier de retourner le sens.",
        indices: {
          "4": "12 ÷ (−3) = −4 : attention au signe.",
          "-36": "On divise par −3, on ne multiplie pas : 12 ÷ (−3) = −4.",
        },
      },
      {
        type: "cocher",
        consigne: "Le piège. a et b sont deux nombres, avec a < b. Coche les inégalités toujours vraies.",
        elements: [
          { id: "a", texte: "a + 10 < b + 10" },
          { id: "b", texte: "−a < −b" },
          { id: "c", texte: "a − 3 < b − 3" },
          { id: "d", texte: "a ÷ 2 < b ÷ 2" },
          { id: "e", texte: "a² < b²" },
        ],
        bonnes: ["a", "c", "d"],
        reussi: "Oui. Ajouter, retrancher, diviser par 2 gardent le sens. Prendre l'opposé, c'est multiplier par −1 : −a > −b. Et a² < b² est faux : −5 < 1, mais 25 > 1.",
        rate: "Ajouter, retrancher ou diviser par un positif gardent le sens ; −a et −b, c'est multiplier par −1. Et les carrés ? Essaie a = −5 et b = 1.",
      },
    ],
    mots: [
      { mot: "Ajouter le même nombre", texte: "Les deux côtés glissent ensemble sur la droite graduée : le sens de l'inégalité ne change pas." },
      { mot: "Multiplier par un négatif", texte: "Chaque nombre passe de l'autre côté de zéro, en miroir : l'ordre s'inverse, < devient >." },
      { mot: "Diviser par un négatif", texte: "C'est multiplier par son inverse, négatif lui aussi : le sens se retourne de même." },
    ],
  },

  // -------------------------------------------------------------------------------------
  balance12: {
    accroche: [
      "Tous les sacs contiennent le même nombre de billes, x. Personne ne sait combien.",
      "À gauche, deux fois un sac et 3 billes : 2 × (x + 3). À droite, deux sacs et 6 billes : 2x + 6.",
      "La balance restera-t-elle droite, quel que soit le nombre de billes dans les sacs ?",
    ],
    figure: QUEL_QUE_SOIT_LE_SAC,
    pari: {
      reponses: [
        { id: "a", texte: "Oui, pour tous les x : c'est le même contenu, rangé autrement" },
        { id: "b", texte: "Pour un seul x, comme dans une équation" },
        { id: "c", texte: "On ne peut pas savoir sans ouvrir les sacs" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Des deux côtés, il y a deux sacs et 6 billes, rangés autrement. Quel que soit x, la balance reste droite : 2 × (x + 3) = 2x + 6 est vraie pour tous les nombres. C'est une identité.",
        b: "Dans une équation, la balance n'est droite que pour le bon contenu du sac. Ici, des deux côtés, il y a deux sacs et 6 billes : quel que soit x, elle reste droite. C'est une identité.",
        c: "Pas besoin de les ouvrir : des deux côtés, il y a deux sacs et 6 billes, rangés autrement. Quel que soit x, la balance reste droite. C'est une identité.",
      },
    },
    gestes: [
      {
        bouton: "Essayer des nombres",
        figure: {
          type: "tableau",
          entetes: ["x", "2 × (x + 3)", "2x + 6"],
          lignes: [["0", "6", "6"], ["1", "8", "8"], ["5", "16", "16"], ["10", "26", "26"]],
          surligner: [[3, 1], [3, 2]],
          alt: "Un tableau. Pour x = 0, 1, 5 et 10, les deux écritures donnent le même nombre : 6, 8, 16 et 26.",
        },
        texte: "Pour 0, 1, 5 et 10, les deux côtés donnent le même nombre. Mais essayer ne suffit pas : il y a une infinité de nombres, on ne peut pas tous les essayer. Il faut une preuve qui marche pour n'importe quel x.",
      },
      {
        bouton: "Le prouver pour tous les x",
        figure: {
          type: "dessin",
          vue: [320, 172],
          alt: "Un champ de largeur 2 et de longueur x + 3, coupé en deux : une parcelle de 2 sur x, une parcelle de 2 sur 3. Donc 2 × (x + 3) = 2x + 6, pour toutes les longueurs x.",
          svg: LE_CHAMP_COUPE_EN_DEUX,
        },
        texte: "Le champ de 2 sur x + 3 se compte d'un coup, 2 × (x + 3), ou parcelle par parcelle, 2 × x + 2 × 3 = 2x + 6. C'est la distributivité : elle marche pour n'importe quel x. Une égalité vraie pour toutes les valeurs de la lettre s'appelle une identité.",
      },
      {
        bouton: "Chercher un contre-exemple",
        figure: {
          type: "tableau",
          entetes: ["x", "x + x", "x × x"],
          lignes: [["0", "0", "0"], ["2", "4", "4"], ["3", "6", "9"], ["10", "20", "100"]],
          surligner: [[2, 1], [2, 2]],
          alt: "Un tableau. Pour x = 0 et x = 2, x + x et x × x donnent le même nombre. Pour x = 3 : 6 et 9. Pour x = 10 : 20 et 100.",
        },
        texte: "x + x = x × x marche pour 0 et pour 2. Mais pour 3 : 6 d'un côté, 9 de l'autre. Un seul contre-exemple suffit : ce n'est pas une identité. C'est une équation, vraie seulement pour 0 et 2, ses solutions.",
      },
    ],
    aRefaire: "Avec quelqu'un, une feuille, un crayon et une calculatrice : chacun écrit une égalité avec une lettre, vraie pour tous les nombres ou non, comme 3 × (x + 1) = 3x + 1. L'autre cherche un contre-exemple, ou dit pourquoi il n'y en a pas. Puis vous échangez.",
    defis: [
      {
        type: "choix",
        consigne: "Laquelle de ces égalités est une identité, vraie pour tous les nombres x ?",
        reponses: [
          { id: "a", texte: "3 × (x + 1) = 3x + 1" },
          { id: "b", texte: "3 × (x + 1) = 3x + 3" },
          { id: "c", texte: "x + 3 = 3x" },
        ],
        bonne: "b",
        relectures: {
          a: "Essaie x = 0 : 3 × 1 = 3 d'un côté, 1 de l'autre. Un contre-exemple : ce n'est pas une identité. Le 1 aussi doit être multiplié par 3 : 3x + 3.",
          b: "Oui. Par la distributivité, 3 × (x + 1) = 3 × x + 3 × 1 = 3x + 3, pour n'importe quel x. C'est une identité.",
          c: "Essaie x = 0 : 3 d'un côté, 0 de l'autre. Un contre-exemple : ce n'est pas une identité. Elle n'est vraie que pour x = 1,5 : c'est une équation.",
        },
      },
      {
        type: "nombre",
        consigne: "Tom affirme que 2 × (x + 5) = 2x + 5 pour tous les nombres. Pour le contredire, calcule 2 × (x + 5) quand x = 1.",
        attendu: 12,
        reussi: "Oui : 2 × (1 + 5) = 2 × 6 = 12, alors que 2 × 1 + 5 = 7. 12 n'est pas 7 : x = 1 est un contre-exemple, l'égalité de Tom n'est pas une identité. La bonne : 2 × (x + 5) = 2x + 10.",
        rate: "Remplace x par 1, calcule d'abord la parenthèse, 1 + 5, puis multiplie par 2.",
        indices: {
          "7": "7, c'est 2 × 1 + 5 : l'autre côté de l'égalité. Calcule d'abord la parenthèse : 1 + 5 = 6, puis 2 × 6.",
          "10": "Tu as multiplié 2 × 1 × 5. Mais dans la parenthèse, c'est 1 + 5 : on ajoute, puis on multiplie par 2.",
          "8": "Tu as ajouté le 2 au lieu de le multiplier : 2 × (1 + 5) = 2 × 6.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Sami essaie 5 × x = x + 4 avec x = 1 : les deux côtés valent 5. Il conclut que l'égalité est vraie pour tous les nombres. A-t-il raison ?",
        reponses: [
          { id: "a", texte: "Oui : il a vérifié, et ça marche" },
          { id: "b", texte: "Non : un essai qui marche ne prouve rien ; avec x = 2, 10 contre 6" },
          { id: "c", texte: "Non : une égalité avec une lettre ne marche jamais pour tous" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est le piège. Un essai qui marche ne prouve rien : avec x = 2, 5 × 2 = 10 d'un côté, 2 + 4 = 6 de l'autre. Un contre-exemple suffit : ce n'est pas une identité, seulement une équation, vraie pour x = 1.",
          b: "Oui. Avec x = 2 : 10 d'un côté, 6 de l'autre. Un seul contre-exemple suffit à réfuter. Vraie pour x = 1 seulement, c'est une équation, pas une identité.",
          c: "Certaines le sont, par la distributivité : 2 × (x + 3) = 2x + 6. Ce sont les identités. Mais celle de Sami ne l'est pas : avec x = 2, 10 contre 6, un contre-exemple.",
        },
      },
    ],
    mots: [
      { mot: "Une identité", texte: "Une égalité vraie pour toutes les valeurs de la lettre : 2 × (x + 3) = 2x + 6. On la prouve par le calcul, pas en essayant des nombres." },
      { mot: "Un contre-exemple", texte: "Une valeur de la lettre pour laquelle les deux côtés diffèrent. Un seul suffit à montrer qu'une égalité n'est pas une identité." },
      { mot: "Une équation", texte: "Une égalité qui n'est vraie que pour certaines valeurs, ses solutions : x + x = x × x, vraie pour 0 et 2 seulement." },
    ],
  },
  // -------------------------------------------------------------------------------------
  // Étape 9 (première, P3, 19 décembre 2026) : la somme et le produit des racines, mode « racines » du monde de la balance.
  balance9: {
    accroche: [
      "Je pense à deux nombres. Leur somme vaut 10, leur produit vaut 21.",
      "Tu peux tâtonner : 2 et 8 ? 4 et 6 ?",
      "Existe-t-il une méthode qui les démasque à tous les coups, même quand ils ne tombent pas juste ?",
    ],
    figure: dansLAlgebre("balance", { mode: "racines" }, { cran: 40, nom: "le premier nombre", alt: "À gauche, un rectangle de côtés 2 et 8. À droite, la courbe en bosse du produit x (10 − x), et une droite violette à la hauteur 21." }),
    pari: {
      reponses: [
        { id: "a", texte: "Non : on tâtonne, et parfois on ne trouve pas" },
        { id: "b", texte: "Oui : ce sont les solutions de X² − 10X + 21 = 0" },
        { id: "c", texte: "Oui : on divise 21 par 10" },
      ],
      bonne: "b",
      relectures: {
        a: "Tâtonner marche pour 3 et 7, pas pour une somme 5 et un produit 5. La méthode existe : les deux nombres sont les solutions de X² − SX + P = 0, une équation du second degré.",
        b: "Gagné. Si x + y = 10 et xy = 21, alors x(10 − x) = 21, soit x² − 10x + 21 = 0. Δ = 100 − 84 = 16, et les solutions sont 3 et 7. Ça marche même quand elles ne tombent pas juste.",
        c: "21 ÷ 10 = 2,1 ne donne aucun des deux nombres. Si l'un vaut x, l'autre vaut 10 − x, et x(10 − x) = 21 : c'est l'équation x² − 10x + 21 = 0, de solutions 3 et 7.",
      },
    },
    gestes: [
      {
        bouton: "Tâtonner",
        figure: dansLAlgebre("balance", { mode: "racines" }, { cran: 40, nom: "le premier nombre", alt: "Le rectangle de côtés x et 10 − x, et la courbe du produit ; le curseur choisit x de 0 à 10." }),
        texte: "Choisis le premier nombre x ; l'autre vaut 10 − x, pour que la somme fasse 10. Le rectangle de côtés x et 10 − x a pour aire leur produit. 2 et 8 : 16. 4 et 6 : 24. Entre les deux, 3 et 7 : 21.",
      },
      {
        bouton: "L'équation",
        figure: dansLAlgebre("balance", { mode: "racines" }, { cran: 60, nom: "le premier nombre", alt: "Le rectangle de côtés 3 et 7, et le point de la courbe posé sur la droite violette du 21." }),
        texte: "Le produit x(10 − x) doit valoir 21 : x² − 10x + 21 = 0. Sur la courbe du produit, ce sont les deux points où elle coupe la droite y = 21. Le discriminant Δ = 10² − 4 × 21 = 16 donne x = (10 ± 4) ÷ 2 : 3 ou 7.",
      },
      {
        bouton: "Quand ça ne tombe pas juste",
        figure: dansLAlgebre("balance", { mode: "racines", couple: 1 }, { cran: 40, nom: "le premier nombre", reglages: [{ cle: "couple", nom: "Somme et produit" }], alt: "Le rectangle et la courbe du produit, avec un réglage de la somme et du produit : 10 et 21, 7 et 12, 6 et 10, 5 et 5." }),
        texte: "Somme 5, produit 5 : Δ = 25 − 20 = 5, les nombres sont (5 ± √5) ÷ 2, environ 1,38 et 3,62. Somme 6, produit 10 : Δ = −4, aucun couple. Le produit d'une somme 6 ne dépasse jamais 3 × 3 = 9.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Somme 7, produit 12 : amène le curseur sur l'un des deux nombres.",
        figure: dansLAlgebre("balance", { mode: "racines", couple: 2 }, { nom: "le premier nombre", objectif: { corps: "c", mode: "arreter", mesure: { cle: "ecart", max: 0.001 } }, alt: "Le rectangle et la courbe du produit x (7 − x), la droite violette à la hauteur 12." }),
        reussi: "Oui : 3 et 4. Δ = 49 − 48 = 1, et (7 ± 1) ÷ 2 donne 4 et 3. D'un côté ou de l'autre, c'est le même couple.",
        rate: "Promène le curseur : le produit du compteur doit valoir 12. La courbe touche alors la droite violette.",
      },
      {
        type: "nombre",
        consigne: "Deux nombres ont pour somme 12 et pour produit 35. Quel est le plus grand ?",
        attendu: 7,
        reussi: "Oui : X² − 12X + 35 = 0, Δ = 144 − 140 = 4, X = (12 ± 2) ÷ 2, soit 5 et 7.",
        rate: "Écris l'équation X² − 12X + 35 = 0, calcule Δ, puis les deux solutions.",
        indices: {
          "5": "5 est le plus petit des deux : 5 + 7 = 12 et 5 × 7 = 35.",
          "6": "6 et 6 font bien 12, mais leur produit vaut 36, pas 35. Écris X² − 12X + 35 = 0 : Δ = 144 − 140 = 4.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Deux nombres ont pour somme 4 et pour produit 5. Un élève écrit l'équation X² + 4X + 5 = 0. A-t-il raison ?",
        reponses: [
          { id: "a", texte: "Oui : on écrit la somme et le produit, dans l'ordre" },
          { id: "b", texte: "Non : c'est X² − 4X + 5 = 0, et elle n'a pas de solution" },
          { id: "c", texte: "Non : c'est X² − 5X + 4 = 0" },
        ],
        bonne: "b",
        relectures: {
          a: "Le signe compte : si x et y sont les nombres, (X − x)(X − y) = X² − (x + y)X + xy. La somme vient avec un moins : X² − 4X + 5 = 0. Et Δ = 16 − 20 = −4 : aucun couple n'existe.",
          b: "Oui. La somme vient avec un moins : X² − 4X + 5 = 0. Δ = 16 − 20 = −4 : aucun couple de réels n'a pour somme 4 et pour produit 5. Le produit d'une somme 4 ne dépasse jamais 2 × 2 = 4.",
          c: "Somme et produit ont échangé leurs places : X² − 5X + 4 = 0 cherche une somme 5 et un produit 4 (ce sont 1 et 4). Ici : X² − 4X + 5 = 0, et Δ = −4, pas de solution.",
        },
      },
    ],
    mots: [
      { mot: "Somme et produit", texte: "Deux nombres de somme S et de produit P sont les solutions de X² − SX + P = 0. La somme vient avec un moins." },
      { mot: "Le discriminant décide", texte: "Δ = S² − 4P. Positif : deux nombres ; nul : deux fois le même ; négatif : aucun." },
      { mot: "Dans l'autre sens", texte: "Les racines x₁ et x₂ de ax² + bx + c vérifient x₁ + x₂ = −b ÷ a et x₁x₂ = c ÷ a : on vérifie une solution sans tout refaire." },
    ],
  },
};
