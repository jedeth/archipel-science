/*
  ÎLE « LE SONDAGE » — LES FICHES DES ÉTAPES DU PRIMAIRE ET DE LA SECONDE
  =======================================================================
  Cinq étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    sondage1 « Le sondage de la cantine »            : compter et ranger des réponses ;
    sondage2 « Le partage équitable »                : calculer une moyenne ;
    sondage3 « Celui du milieu »                     : trouver la médiane ;
    sondage4 « Le milliardaire entre dans le café »  : choisir entre moyenne et médiane ;
    sondage5 « Le graphique menteur »                : lire l'axe avant de lire les barres.

  Et une étape de la seconde (9 décembre 2026), jouée dans l'ATELIER DU HASARD (quarante
  échantillons et leur fourchette, src/ateliers/mondes/hasard.js) :
    sondage9 « Cent pièces, cent résultats »        : la fluctuation d'échantillonnage, 1/√n.

  Le fil de l'île : un groupe, des nombres, et un seul nombre ou un seul dessin pour le
  raconter. On compte d'abord, on résume ensuite, et on apprend à se méfier du résumé.
  Le mot « moyenne » n'apparaît qu'à la trouvaille de l'étape 2, le mot « médiane » qu'à
  celle de l'étape 3 : les étapes suivantes s'en servent comme de mots connus.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/
import { departDuCurseur as departDesEchantillons } from "../../../ateliers/mondes/hasard.js";

// L'ATELIER DU HASARD (la seconde) : les quarante échantillons, la glissière de leur taille.
// « depart » : la valeur où le curseur part ; departDesEchantillons (dans hasard.js) la place dans la vue.
function auxEchantillons(donnee, { depart, reglages, objectif, alt }) {
  const { x, y } = departDesEchantillons(donnee, depart);
  const nom = { echantillons: "la taille n" }[donnee.mode];
  const figure = { type: "atelier", monde: "hasard", vue: [320, 280], hasard: donnee, corps: [{ id: "x", forme: "disque", x, y, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const LA_SERIE = { cle: "serie", nom: "La série" };
const LA_PROPORTION = { cle: "proportion", nom: "On compte" };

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
  sondage9: {
    accroche: [
      "Tu lances une pièce 100 fois : 53 faces. Ton voisin : 46. Un troisième : 51.",
      "Chacun a son résultat, et personne ne s'est trompé : c'est la fluctuation.",
      "Avec 10 000 lancers chacun, à quoi faut-il s'attendre ?",
    ],
    figure: auxEchantillons({ mode: "echantillons", proportion: 1, serie: 1 }, { depart: 100, alt: "Quarante échantillons de lancers d'une pièce, un point chacun, placé à sa fréquence de faces, et une bande colorée autour de 0,5. Une glissière choisit la taille des échantillons." }),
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
        figure: auxEchantillons({ mode: "echantillons", proportion: 1, serie: 1 }, { depart: 10, alt: "Les quarante échantillons de dix lancers, très étalés autour de 0,5." }),
        texte: "Chaque point est un échantillon : quarante personnes lancent chacune n fois la pièce. Fais grandir n : le nuage se resserre autour de 0,5. Avec 10 lancers, il s'étale de 0,2 à 0,9 ; avec 10 000, il tient dans un trait.",
      },
      {
        bouton: "La fourchette",
        figure: auxEchantillons({ mode: "echantillons", proportion: 1, serie: 1 }, { depart: 100, alt: "Les échantillons de cent lancers et la fourchette de 0,4 à 0,6." }),
        texte: "La bande colorée va de 0,5 − 1/√n à 0,5 + 1/√n. Pour 100 lancers, de 0,4 à 0,6 ; pour 10 000, de 0,49 à 0,51. Presque tous les points y tombent, environ 95 sur 100. Les rares qui en sortent sont en rouge.",
      },
      {
        bouton: "Relancer",
        figure: auxEchantillons({ mode: "echantillons", proportion: 1, serie: 1 }, { depart: 1000, reglages: [LA_SERIE, LA_PROPORTION], alt: "Les échantillons de mille lancers, avec deux réglages : la série (on relance tout) et ce qu'on compte (les faces d'une pièce, ou les six d'un dé)." }),
        texte: "Change de série : quarante autres personnes refont l'expérience. Les points bougent, la fourchette ne bouge pas : elle ne dépend que de n, même pour les six d'un dé. Pour diviser l'écart par 10, il faut 100 fois plus de lancers.",
      },
    ],
    aRefaire: "Lance une pièce 20 fois et note le nombre de faces. Recommence quatre fois. Tes cinq fréquences restent-elles entre 0,5 − 1/√20 ≈ 0,28 et 0,72 ? Mets ensuite tes 100 lancers ensemble : la fréquence s'approche-t-elle de 0,5 ?",
    defis: [
      {
        type: "atelier",
        consigne: "Choisis une taille d'échantillon qui serre la fourchette à 0,02 près, au plus.",
        figure: auxEchantillons({ mode: "echantillons", proportion: 1, serie: 1 }, { depart: 100, objectif: { corps: "x", mode: "arreter", mesure: { cle: "demi", max: 0.02 } }, alt: "Les quarante échantillons et leur fourchette ; la glissière choisit leur taille, de 10 à 10 000 lancers." }),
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
};
