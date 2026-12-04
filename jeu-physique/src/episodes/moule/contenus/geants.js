/*
  ÎLE « GÉANTS ET MINUSCULES » — LES FICHES DES ÉTAPES DU PRIMAIRE
  ================================================================
  Quatre étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    geants1 « L'échiquier du roi »        : mesurer la force d'un doublement ;
    geants2 « Le petit chiffre en l'air » : lire une puissance ;
    geants3 « Compter les zéros »         : écrire un grand nombre avec une puissance de 10 ;
    geants4 « Le voyage du zoom »         : changer d'ordre de grandeur.

  Le fil de l'île : multiplier encore et encore emmène très vite très loin. On le voit sur
  l'échiquier (on double), on apprend à l'écrire (le petit chiffre), on compte les zéros de
  10, puis on monte un escalier dont chaque marche multiplie par mille.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// L'échiquier de la scène : 8 cases sur 8. Les trois premières cases portent leurs grains,
// la dernière un point d'interrogation.
function echiquier(alt) {
  let sombres = "";
  for (let ligne = 0; ligne < 8; ligne += 1) {
    for (let colonne = 0; colonne < 8; colonne += 1) {
      if ((ligne + colonne) % 2 === 1) sombres += `M${70 + colonne * 20} ${14 + ligne * 20}h20v20h-20Z`;
    }
  }
  return {
    type: "dessin",
    vue: [300, 188],
    alt,
    svg: `
      <rect class="c" x="70" y="14" width="160" height="160"/>
      <path class="q" d="${sombres}"/>
      <text class="gras" x="80" y="29" text-anchor="middle">1</text>
      <text class="gras" x="100" y="29" text-anchor="middle">2</text>
      <text class="gras" x="120" y="29" text-anchor="middle">4</text>
      <text class="gras rouge" x="220" y="169" text-anchor="middle">?</text>
      <text class="petit doux" x="62" y="28" text-anchor="end">case 1</text>
      <text class="petit doux" x="238" y="168">case 64</text>`,
  };
}

// Une rangée de huit cases, avec les grains de chacune. La dernière est mise en couleur.
function rangee(nombres, alt) {
  const cases = nombres.map((nombre, rang) => `
      <rect class="${rang === nombres.length - 1 ? "q" : "c"}" x="${16 + rang * 36}" y="30" width="36" height="36"/>
      <text class="gras" x="${34 + rang * 36}" y="53" text-anchor="middle">${nombre}</text>`).join("");
  return {
    type: "dessin",
    vue: [320, 80],
    alt,
    svg: `<text class="petit doux" x="16" y="20">La première rangée : les grains de chaque case</text>${cases}`,
  };
}

// L'escalier des longueurs : 1 mm, 1 m, 1 km, 1 000 km. « marches » : combien de marches on
// a déjà montées (0 pour la scène, qui pose la question ; 3 pour tout l'escalier).
function escalier(marches, alt) {
  const paliers = [[47, 160, "1 mm"], [122, 120, "1 m"], [197, 80, "1 km"]];
  if (marches === 3) paliers.push([272, 40, "1 000 km"]);
  const dessous = [null, ["1 000 mm"], ["un million", "de mm"], ["un milliard", "de mm"]];
  let textes = paliers.map(([x, y, nom]) => `<text class="gras" x="${x}" y="${y - 8}" text-anchor="middle">${nom}</text>`).join("");
  for (let rang = 1; rang <= marches; rang += 1) {
    const [x, y] = [47 + rang * 75, 160 - rang * 40];
    textes += `<text class="gras rouge" x="${x}" y="${y + 20}" text-anchor="middle">× 1 000</text>`;
    dessous[rang].forEach((ligne, i) => {
      textes += `<text class="petit" x="${x}" y="${y + 36 + i * 13}" text-anchor="middle">${ligne}</text>`;
    });
  }
  if (marches === 0) {
    textes += `<text class="petit" x="122" y="142" text-anchor="middle">1 000 mm</text>`;
    textes += `<text class="gras rouge" x="197" y="104" text-anchor="middle">? mm</text>`;
  }
  const quatrieme = marches === 3
    ? `<rect class="q" x="235" y="40" width="75" height="140"/>`
    : `<path class="d" d="M235 80V40H310V180H235"/>`;
  return {
    type: "dessin",
    vue: [320, 190],
    alt,
    svg: `<polygon class="q" points="10,160 85,160 85,120 160,120 160,80 235,80 235,180 10,180"/>${quatrieme}${textes}`,
  };
}

// Un milliard, chiffre par chiffre, avec le numéro de chaque zéro écrit dessous.
function milliard(alt) {
  const places = [70, 92, 114, 150, 172, 194, 230, 252, 274];
  const zeros = places.map((x) => `
      <text class="gras" x="${x / 1.6}" y="0" text-anchor="middle">0</text>`).join("");
  const numeros = places.map((x, rang) => `
      <text class="petit rouge" x="${x}" y="68" text-anchor="middle">${rang + 1}</text>`).join("");
  return {
    type: "dessin",
    vue: [320, 84],
    alt,
    svg: `<g transform="translate(0 44) scale(1.6)"><text class="gras" x="25" y="0" text-anchor="middle">1</text>${zeros}</g>${numeros}`,
  };
}

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  geants1: {
    accroche: [
      "Un échiquier a 64 cases. Sur la première, on pose 1 grain de riz. Sur la deuxième, 2 grains. Sur la troisième, 4.",
      "On continue ainsi : chaque case reçoit le double de la case d'avant.",
      "Combien de grains faut-il pour la dernière case, la 64e ?",
    ],
    figure: echiquier("Un échiquier de 64 cases. Les trois premières portent 1, 2 et 4 grains. La dernière, en bas à droite, porte un point d'interrogation."),
    pari: {
      reponses: [
        { id: "a", texte: "Environ 128 grains : une poignée" },
        { id: "b", texte: "Environ un million de grains : un gros sac" },
        { id: "c", texte: "Des milliards de milliards de grains" },
      ],
      bonne: "c",
      relectures: {
        a: "128, c'est 64 × 2. Mais doubler à chaque case, ce n'est pas multiplier une seule fois par 2 : la 8e case porte déjà 128 grains, et il reste 56 cases à doubler.",
        b: "Un million, c'est déjà beaucoup. Pourtant il est dépassé dès la 21e case, et il en reste 43 à doubler. La dernière case demande des milliards de milliards de grains.",
        c: "Gagné. À force de doubler, la dernière case demande environ neuf milliards de milliards de grains.",
      },
    },
    gestes: [
      {
        bouton: "Remplir la première rangée",
        figure: rangee([1, 2, 4, 8, 16, 32, 64, 128], "Les huit cases de la première rangée : 1, 2, 4, 8, 16, 32, 64 et 128 grains."),
        texte: "Sur la première rangée, rien d'inquiétant : 1, 2, 4, 8, 16, 32, 64, 128. La 8e case porte 128 grains, une petite poignée.",
      },
      {
        bouton: "Sauter de rangée en rangée",
        figure: {
          type: "tableau",
          entetes: ["Case", "Grains"],
          lignes: [["8", "128"], ["16", "32 768"], ["24", "8 388 608"], ["32", "2 147 483 648"]],
          surligner: [[3, 1]],
          alt: "Un tableau : case 8, 128 grains ; case 16, 32 768 ; case 24, 8 388 608 ; case 32, 2 147 483 648.",
        },
        texte: "Au bout de la deuxième rangée, la case 16 porte déjà 32 768 grains. La case 24 : plus de 8 millions. La case 32 : plus de 2 milliards. Et on n'est qu'à la moitié de l'échiquier.",
      },
      {
        bouton: "Aller jusqu'à la case 64",
        figure: {
          type: "dessin",
          vue: [320, 112],
          alt: "Sur la case 64, la dernière : 9 223 372 036 854 775 808 grains, environ 9 milliards de milliards.",
          svg: `
            <text class="petit doux" x="160" y="22" text-anchor="middle">Sur la case 64, la dernière :</text>
            <rect class="q" x="44" y="34" width="232" height="30" rx="6"/>
            <text class="gras" x="160" y="54" text-anchor="middle">9 223 372 036 854 775 808</text>
            <text x="160" y="84" text-anchor="middle">grains de riz</text>
            <text class="gras rouge" x="160" y="103" text-anchor="middle">environ 9 milliards de milliards</text>`,
        },
        texte: "De la case 1 à la case 64, on a doublé 63 fois. Sur la dernière case, cela donne environ neuf milliards de milliards de grains : un nombre de 19 chiffres.",
      },
    ],
    aRefaire: "Sur une feuille, dessine huit grandes cases. Pose 1 grain de riz (ou une lentille) sur la première, 2 sur la suivante, et double à chaque case. À partir de quelle case les grains débordent-ils ?",
    defis: [
      {
        type: "nombre",
        consigne: "Tu plies une feuille en deux : 2 épaisseurs. Tu la plies encore en deux : 4 épaisseurs. Combien d'épaisseurs après 5 pliages ?",
        attendu: 32,
        unite: "épaisseurs",
        reussi: "Oui : 2, 4, 8, 16, 32. Chaque pliage double le paquet entier.",
        rate: "Écris le nombre d'épaisseurs après chaque pliage : 2, puis 4, puis…",
        indices: {
          "10": "10, c'est 5 × 2 : tu as ajouté 2 épaisseurs à chaque pliage. Mais chaque pliage double tout le paquet : 2, 4, 8…",
          "16": "16, c'est après 4 pliages. Il en reste un : on double encore une fois.",
        },
      },
      {
        type: "choix",
        consigne: "Dans la boîte A, on ajoute 10 billes chaque jour. Dans la boîte B, on met 1 bille le premier jour, puis son contenu double chaque jour. Laquelle contient le plus de billes le 10e jour ?",
        figure: {
          type: "tableau",
          entetes: ["Jour", "1", "2", "3", "4", "5"],
          lignes: [["Boîte A", "10", "20", "30", "40", "50"], ["Boîte B", "1", "2", "4", "8", "16"]],
          alt: "Les cinq premiers jours. Boîte A : 10, 20, 30, 40, 50 billes. Boîte B : 1, 2, 4, 8, 16 billes.",
        },
        reponses: [
          { id: "a", texte: "La boîte A : elle a beaucoup d'avance" },
          { id: "b", texte: "La boîte B : elle finit par passer devant" },
          { id: "c", texte: "Aucune : elles finissent à égalité" },
        ],
        bonne: "b",
        relectures: {
          a: "La boîte A mène pendant sept jours. Mais continue le tableau : le 8e jour, A contient 80 billes et B en contient 128. Le 10e jour : 100 contre 512.",
          b: "Oui. Le 10e jour, A contient 100 billes et B en contient 512. Ajouter fait avancer d'un pas égal ; doubler démarre lentement, puis s'envole.",
          c: "Continue le tableau jour après jour : le 7e jour, 70 contre 64 ; le 8e, 80 contre 128. B passe devant sans jamais être à égalité, et le 10e jour elle a 512 billes contre 100.",
        },
      },
      {
        type: "nombre",
        consigne: "Imagine une mare où la surface couverte par les nénuphars double chaque jour. Le 30e jour, la mare est entièrement couverte. Quel jour était-elle couverte à moitié ?",
        attendu: 29,
        reussi: "Oui, le 29e jour. Quand la surface double chaque jour, la veille du dernier jour elle n'en est qu'à la moitié. Un doublement fait le plus gros du chemin tout à la fin.",
        rate: "La surface double chaque jour. Si la mare est pleine un jour, qu'en était-il la veille ?",
        indices: {
          "15": "15, c'est la moitié de 30 jours. Mais la surface ne grandit pas d'un même morceau chaque jour : elle double. Pense à la veille du 30e jour.",
          "28": "Du 28e au 30e jour, la surface double deux fois. Le 28e jour, la mare n'est donc couverte qu'au quart.",
        },
      },
    ],
    mots: [
      { mot: "Doubler", texte: "Multiplier par 2. En doublant encore et encore à partir de 1, on obtient 1, 2, 4, 8, 16, 32…" },
      { mot: "2⁶³", texte: "Le nombre de grains de la 64e case. Cette écriture courte veut dire : partir de 1 et doubler 63 fois. Cela fait environ neuf milliards de milliards." },
      { mot: "Lent, puis géant", texte: "Un doublement démarre tout doucement, puis il s'emballe : chaque case porte à elle seule plus de grains que toutes les cases d'avant réunies." },
    ],
  },

  // -------------------------------------------------------------------------------------
  geants2: {
    accroche: [
      "Sur une page de cahier, tu lis ceci : un 2 de taille normale, et un petit 5 accroché en haut à droite.",
      "Ce n'est pas une faute : c'est un calcul, écrit en raccourci.",
      "Combien vaut-il ?",
    ],
    figure: {
      type: "dessin",
      vue: [300, 130],
      alt: "Une page de cahier. Au milieu, un grand 2 avec un petit 5 en haut à droite.",
      svg: `
        <rect class="c" x="60" y="10" width="180" height="110" rx="6"/>
        <line class="t fin" opacity="0.25" x1="60" y1="40" x2="240" y2="40"/>
        <line class="t fin" opacity="0.25" x1="60" y1="66" x2="240" y2="66"/>
        <line class="t fin" opacity="0.25" x1="60" y1="92" x2="240" y2="92"/>
        <g transform="translate(128 90) scale(3.2)"><text class="gras" x="0" y="0">2<tspan class="petit rouge" dy="-7">5</tspan></text></g>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "32" },
        { id: "b", texte: "10" },
        { id: "c", texte: "25" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Le petit 5 demande d'écrire cinq fois le 2 et de multiplier : 2 × 2 × 2 × 2 × 2 = 32.",
        b: "10, c'est 2 × 5. Mais le petit 5 ne se multiplie pas avec le 2 : il dit combien de 2 on multiplie entre eux. 2 × 2 × 2 × 2 × 2 = 32.",
        c: "25, c'est le 2 et le 5 lus à la suite. Mais le 5 n'est pas à côté du 2, il est en l'air : il dit combien de 2 on multiplie entre eux. Cela donne 32.",
      },
    },
    gestes: [
      {
        bouton: "Dérouler le raccourci",
        figure: {
          type: "dessin",
          vue: [320, 100],
          alt: "Le 2 avec son petit 5, puis le signe égale, puis 2 × 2 × 2 × 2 × 2. Une accolade sous les cinq 2 dit : cinq fois le 2.",
          svg: `
            <g transform="translate(30 46) scale(1.6)">
              <text class="gras" x="6" y="0">2<tspan class="petit rouge" dy="-6">5</tspan></text>
              <text class="gras" x="36" y="0" text-anchor="middle">=</text>
              <text class="gras" x="56" y="0" text-anchor="middle">2</text>
              <text x="68" y="0" text-anchor="middle">×</text>
              <text class="gras" x="80" y="0" text-anchor="middle">2</text>
              <text x="92" y="0" text-anchor="middle">×</text>
              <text class="gras" x="104" y="0" text-anchor="middle">2</text>
              <text x="116" y="0" text-anchor="middle">×</text>
              <text class="gras" x="128" y="0" text-anchor="middle">2</text>
              <text x="140" y="0" text-anchor="middle">×</text>
              <text class="gras" x="152" y="0" text-anchor="middle">2</text>
            </g>
            <path class="t t-rouge" d="M110 56v8h173v-8"/>
            <text class="gras rouge" x="196" y="84" text-anchor="middle">cinq fois le 2</text>`,
        },
        texte: "Le petit 5 dit combien de fois écrire le 2 : cinq fois, avec un signe × entre chaque. Le raccourci se déroule en 2 × 2 × 2 × 2 × 2.",
      },
      {
        bouton: "Calculer de proche en proche",
        figure: {
          type: "tableau",
          entetes: ["Nombre de 2", "Produit", "Résultat"],
          lignes: [["2", "2 × 2", "4"], ["3", "2 × 2 × 2", "8"], ["4", "2 × 2 × 2 × 2", "16"], ["5", "2 × 2 × 2 × 2 × 2", "32"]],
          surligner: [[3, 2]],
          alt: "Un tableau : deux 2 multipliés donnent 4, trois donnent 8, quatre donnent 16, cinq donnent 32.",
        },
        texte: "On multiplie de proche en proche : 2 × 2 = 4, puis 8, puis 16, puis 32. Le calcul caché sur la page vaut 32.",
      },
      {
        bouton: "Comparer avec 2 × 5",
        figure: {
          type: "tableau",
          entetes: ["On écrit", "On calcule", "On trouve"],
          lignes: [["2 × 5", "2 + 2 + 2 + 2 + 2", "10"], ["2⁵", "2 × 2 × 2 × 2 × 2", "32"]],
          alt: "Deux lignes. 2 × 5 : cinq 2 additionnés, 10. Le 2 avec son petit 5 : cinq 2 multipliés, 32.",
        },
        texte: "Dans les deux cas, il y a cinq fois le 2. Avec 2 × 5, on les additionne : 10. Avec le petit 5 en l'air, on les multiplie : 32. Ce n'est pas du tout le même nombre.",
      },
    ],
    aRefaire: "Avec une calculatrice, tape 2 × 2, puis encore × 2, et encore. À chaque fois, note le résultat avec son petit chiffre : 2², 2³, 2⁴… Jusqu'où vas-tu avant de dépasser 1 000 ?",
    defis: [
      {
        type: "choix",
        consigne: "Quel calcul se cache derrière 3⁴ ?",
        reponses: [
          { id: "a", texte: "3 × 4" },
          { id: "b", texte: "4 × 4 × 4" },
          { id: "c", texte: "3 × 3 × 3 × 3" },
        ],
        bonne: "c",
        relectures: {
          a: "3 × 4, ce serait 3 + 3 + 3 + 3. Le petit 4 dit autre chose : il compte les 3 qu'on multiplie entre eux.",
          b: "Tu as échangé les rôles. Le nombre qu'on répète est celui du bas, le 3. Le petit 4 dit combien de fois l'écrire.",
          c: "Oui : quatre fois le 3, multipliés entre eux. Cela fait 81.",
        },
      },
      {
        type: "nombre",
        consigne: "Combien vaut 4³ ?",
        attendu: 64,
        reussi: "Oui : 4 × 4 = 16, puis 16 × 4 = 64.",
        rate: "Écris le produit en entier : le petit 3 dit combien de 4 il contient. Puis calcule de proche en proche.",
        indices: {
          "12": "12, c'est 4 × 3. Le petit 3 ne se multiplie pas avec le 4 : il dit d'écrire trois 4 et de les multiplier entre eux.",
          "81": "81, c'est 3 × 3 × 3 × 3 : tu as échangé les rôles. Ici, c'est le 4 qu'on écrit trois fois.",
          "16": "16, c'est 4 × 4 : il n'y a que deux 4. Le petit 3 en demande trois.",
        },
      },
      {
        type: "ranger",
        consigne: "Calcule chaque nombre, puis range-les du plus petit au plus grand.",
        elements: [
          { id: "a", texte: "2⁵" },
          { id: "b", texte: "5²" },
          { id: "c", texte: "2 × 5" },
          { id: "d", texte: "3³" },
        ],
        ordre: ["c", "b", "d", "a"],
        reussi: "Oui : 2 × 5 = 10, puis 5² = 25, puis 3³ = 27, puis 2⁵ = 32. Avec le petit chiffre, échanger les deux nombres change tout : 5² et 2⁵ ne valent pas pareil.",
        rate: "Déroule chaque raccourci avant de ranger : 5², c'est 5 × 5, et 2⁵, c'est cinq 2 multipliés entre eux. Aucun des deux ne vaut 2 × 5.",
      },
    ],
    mots: [
      { mot: "Puissance", texte: "2⁵ se lit « 2 puissance 5 ». C'est 2 × 2 × 2 × 2 × 2, soit 32." },
      { mot: "L'exposant", texte: "C'est le nom du petit chiffre en l'air. Il dit combien de fois le nombre du bas est écrit dans le produit." },
      { mot: "Multiplier, pas additionner", texte: "2 × 5 additionne cinq 2 : cela fait 10. 2 puissance 5 multiplie cinq 2 : cela fait 32." },
    ],
  },

  // -------------------------------------------------------------------------------------
  geants3: {
    accroche: [
      "Mille s'écrit 1 000. Un million s'écrit 1 000 000 : on se perd vite dans les zéros.",
      "Il existe une écriture courte. Pour mille, c'est 10³.",
      "Avec la même écriture, comment s'écrit un million ?",
    ],
    figure: {
      type: "tableau",
      entetes: ["En lettres", "En chiffres", "En court"],
      lignes: [["mille", "1 000", "10³"], ["un million", "1 000 000", "?"]],
      surligner: [[1, 2]],
      alt: "Un tableau. Mille : 1 000, et en court 10 avec un petit 3. Un million : 1 000 000, et en court un point d'interrogation.",
    },
    pari: {
      reponses: [
        { id: "a", texte: "10⁷ : un million a sept chiffres" },
        { id: "b", texte: "10⁶ : un million a six zéros" },
        { id: "c", texte: "10⁴ : le million vient après mille" },
      ],
      bonne: "b",
      relectures: {
        a: "Un million a bien sept chiffres. Mais regarde mille : quatre chiffres, et pourtant 10³. Ce qu'on compte, ce sont les zéros : trois pour mille, six pour un million.",
        b: "Gagné. Mille a trois zéros et s'écrit 10³. Un million a six zéros : il s'écrit 10⁶.",
        c: "10⁴, c'est 10 × 10 × 10 × 10 : dix mille. Pour arriver au million, il faut multiplier six 10 entre eux : 10⁶.",
      },
    },
    gestes: [
      {
        bouton: "Dérouler 10³",
        figure: {
          type: "tableau",
          entetes: ["On écrit", "On calcule", "On trouve"],
          lignes: [["10¹", "10", "10"], ["10²", "10 × 10", "100"], ["10³", "10 × 10 × 10", "1 000"]],
          surligner: [[2, 2]],
          alt: "Un tableau : 10 puissance 1 vaut 10 ; 10 puissance 2, c'est 10 × 10, soit 100 ; 10 puissance 3, c'est 10 × 10 × 10, soit 1 000.",
        },
        texte: "10³, c'est trois 10 multipliés entre eux. Chaque multiplication par 10 pose un zéro de plus à droite : 10, 100, 1 000. Trois 10, trois zéros.",
      },
      {
        bouton: "Continuer jusqu'au million",
        figure: {
          type: "tableau",
          entetes: ["On écrit", "On trouve"],
          lignes: [["10⁴", "10 000"], ["10⁵", "100 000"], ["10⁶", "1 000 000"]],
          surligner: [[2, 1]],
          alt: "Un tableau : 10 puissance 4 vaut 10 000 ; 10 puissance 5 vaut 100 000 ; 10 puissance 6 vaut 1 000 000.",
        },
        texte: "Encore trois multiplications par 10, encore trois zéros. Un million a six zéros : c'est 10⁶. Le petit chiffre compte les zéros écrits derrière le 1.",
      },
      {
        bouton: "Compter les zéros d'un milliard",
        figure: milliard("Le nombre 1 000 000 000. Sous chaque zéro, son numéro, de 1 à 9."),
        texte: "Un milliard s'écrit 1 000 000 000. Derrière le 1, on compte neuf zéros. Un milliard, c'est donc 10⁹.",
      },
    ],
    aRefaire: "Écris un 1 au bord d'une longue bande de papier, puis ajoute des zéros un par un. À chaque zéro, dis le nom du nombre à voix haute : dix, cent, mille, dix mille…",
    defis: [
      {
        type: "nombre",
        consigne: "Écris 10⁴ en entier, avec tous ses chiffres.",
        attendu: 10000,
        reussi: "Oui : 10 000, un 1 suivi de quatre zéros. C'est dix mille.",
        rate: "Le petit 4 te dit combien de zéros écrire derrière le 1.",
        indices: {
          "40": "40, c'est 10 × 4. Ici, le petit 4 demande d'écrire quatre 10 et de les multiplier : 10 × 10 × 10 × 10.",
          "100000": "Tu as écrit cinq zéros. Le petit 4 compte les zéros derrière le 1 : il en faut quatre, pas un de plus.",
          "1000": "Trois zéros, c'est 10³. Pour 10⁴, il en faut un de plus.",
        },
      },
      {
        type: "choix",
        consigne: "On multiplie un million par mille : 1 000 000 × 1 000. Comment s'écrit le résultat ?",
        reponses: [
          { id: "a", texte: "10⁹" },
          { id: "b", texte: "10¹⁸" },
          { id: "c", texte: "10⁷" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. Multiplier par mille ajoute trois zéros aux six zéros du million : neuf zéros. 10⁹, c'est un milliard.",
          b: "18, c'est 6 × 3. Mais multiplier par mille ajoute seulement trois zéros à ceux du million : six zéros, plus trois, cela fait neuf.",
          c: "Un seul zéro de plus, c'est multiplier par 10. Multiplier par mille en ajoute trois : six plus trois, neuf zéros.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche toutes les égalités vraies.",
        elements: [
          { id: "a", texte: "10² = 20" },
          { id: "b", texte: "10⁴ = 10 000" },
          { id: "c", texte: "10⁶ = 10 000 000" },
          { id: "d", texte: "10¹ = 10" },
          { id: "e", texte: "10⁵ = 100 000" },
        ],
        bonnes: ["b", "d", "e"],
        reussi: "Oui. 10² vaut 100, pas 20. Et 10⁶ est un 1 suivi de six zéros : dans 10 000 000, il y en a sept.",
        rate: "Pour chaque égalité, compte les zéros derrière le 1 : il en faut autant que le dit le petit chiffre. Et souviens-toi : 10², ce n'est pas 10 × 2.",
      },
    ],
    mots: [
      { mot: "Puissance de 10", texte: "Un produit de plusieurs 10 : 10³ = 10 × 10 × 10 = 1 000. On lit « 10 puissance 3 »." },
      { mot: "L'exposant compte les zéros", texte: "10³ vaut 1 000 : trois zéros. Un million, c'est 10 puissance 6 : six zéros." },
      { mot: "Un milliard", texte: "Mille millions : 1 000 000 000. Neuf zéros, donc 10⁹." },
    ],
  },

  // -------------------------------------------------------------------------------------
  geants4: {
    accroche: [
      "Colle ton œil sur ta règle : entre deux petits traits, il y a 1 mm.",
      "Recule : un grand pas mesure à peu près 1 m, soit 1 000 mm. Recule encore : 1 km, c'est 1 000 m.",
      "Combien de millimètres y a-t-il dans 1 km ?",
    ],
    figure: escalier(0, "Un escalier de trois marches : 1 mm, 1 m, 1 km. Sous le mètre : 1 000 mm. Sous le kilomètre : un point d'interrogation."),
    pari: {
      reponses: [
        { id: "a", texte: "2 000 mm" },
        { id: "b", texte: "100 000 mm" },
        { id: "c", texte: "1 000 000 mm" },
      ],
      bonne: "c",
      relectures: {
        a: "2 000, c'est 1 000 + 1 000. Mais chacun des 1 000 mètres du kilomètre contient lui-même 1 000 mm : il faut mille fois 1 000, donc un million.",
        b: "Presque : il manque un zéro. Mille fois 1 000, c'est un 1 suivi de six zéros : 1 000 000.",
        c: "Gagné. 1 km, c'est 1 000 m, et chaque mètre fait 1 000 mm : mille fois mille, un million.",
      },
    },
    gestes: [
      {
        bouton: "Du millimètre au mètre",
        figure: escalier(1, "L'escalier. La première marche, du millimètre au mètre, multiplie par 1 000 : 1 m, c'est 1 000 mm."),
        texte: "Première marche : du millimètre au mètre, c'est 1 000 fois plus grand. Mille petits écarts de la règle, mis bout à bout, font un grand pas.",
      },
      {
        bouton: "Du mètre au kilomètre",
        figure: escalier(2, "L'escalier. La deuxième marche, du mètre au kilomètre, multiplie encore par 1 000 : 1 km, c'est un million de millimètres."),
        texte: "Deuxième marche : du mètre au kilomètre, encore 1 000 fois plus grand. Deux marches de suite : 1 000 × 1 000, un million. Dans 1 km, il y a 1 000 000 mm.",
      },
      {
        bouton: "Reculer encore d'un cran",
        figure: escalier(3, "L'escalier, avec une marche de plus : 1 000 km. Trois marches qui multiplient chacune par 1 000 : un milliard de millimètres."),
        texte: "Une marche de plus : 1 000 km, un très long voyage. En millimètres : 1 000 × 1 000 × 1 000, un milliard. Trois marches suffisent pour passer du trait de la règle au grand voyage.",
      },
    ],
    aRefaire: "Cherche autour de toi une chose d'environ 1 mm, une chose d'environ 1 m, et un endroit à environ 1 km de chez toi. De l'une à l'autre, il y a chaque fois une marche de mille.",
    defis: [
      {
        type: "nombre",
        consigne: "Pour les masses, c'est le même escalier : 1 g, c'est 1 000 mg, et 1 kg, c'est 1 000 g. Combien de milligrammes y a-t-il dans 1 kg ?",
        attendu: 1000000,
        unite: "mg",
        reussi: "Oui : mille fois mille, un million de milligrammes dans 1 kg.",
        rate: "Il y a deux marches à monter, et chacune multiplie par 1 000.",
        indices: {
          "2000": "2 000, c'est 1 000 + 1 000. Mais chacun des 1 000 grammes contient lui-même 1 000 mg : les marches se multiplient.",
          "1000": "1 000, c'est une seule marche. Du milligramme au kilogramme, il y en a deux.",
          "100000": "Il manque un zéro : mille fois mille, c'est un 1 suivi de six zéros.",
        },
      },
      {
        type: "ranger",
        consigne: "Range ces longueurs, de la plus courte à la plus longue.",
        elements: [
          { id: "a", texte: "2 km" },
          { id: "b", texte: "500 mm" },
          { id: "c", texte: "3 m" },
          { id: "d", texte: "1 000 000 mm" },
        ],
        ordre: ["b", "c", "d", "a"],
        reussi: "Oui : 500 mm, c'est un demi-mètre ; puis 3 m ; puis 1 000 000 mm, qui font 1 km ; puis 2 km.",
        rate: "Ne te fie pas à la taille des nombres : regarde aussi l'unité. Mets tout sur la même marche, par exemple en mètres : 1 000 mm font 1 m.",
      },
      {
        type: "choix",
        consigne: "Du milligramme à la tonne, il y a trois marches de mille : milligramme, gramme, kilogramme, tonne. Combien de milligrammes y a-t-il dans 1 tonne ?",
        reponses: [
          { id: "a", texte: "3 000" },
          { id: "b", texte: "Un milliard" },
          { id: "c", texte: "Un million" },
        ],
        bonne: "b",
        relectures: {
          a: "3 000, c'est 3 × 1 000 : tu as additionné les marches. Elles se multiplient : 1 000 × 1 000 × 1 000.",
          b: "Oui : 1 000 × 1 000 × 1 000. Trois marches de mille, c'est un milliard.",
          c: "Un million, c'est deux marches : du milligramme au kilogramme. Jusqu'à la tonne, il y en a une troisième.",
        },
      },
    ],
    mots: [
      { mot: "Ordre de grandeur", texte: "La taille d'une chose, dite en gros : plutôt 1 mm, 1 m ou 1 km ? On ne cherche pas le nombre exact, on cherche la bonne marche." },
      { mot: "Une marche de mille", texte: "Du millimètre au mètre, du mètre au kilomètre : chaque marche multiplie par 1 000." },
      { mot: "Trois marches", texte: "1 000 × 1 000 × 1 000 : un milliard. Les marches se multiplient, elles ne s'additionnent pas." },
    ],
  },
};
