/*
  ÎLE « LE CŒUR DE L'ATOME » — LES FICHES DU PRIMAIRE ET DU COLLÈGE
  =================================================================
  Une étape, jouée par le moule (voir MOULE.md, à la racine du dépôt) :
    coeur2 « Mille dés » : lire une demi-vie.
  Et deux étapes du collège (10 décembre 2026), jouées dans l'ATELIER DE LA MATIÈRE (ATELIER.md
  § 3 septies, src/ateliers/mondes/matiere.js) :
    coeur1 « La plaque dans le tiroir » : la découverte de la radioactivité (Becquerel, 1896) ;
    coeur3 « Poussières d'étoiles »     : où les atomes ont été fabriqués (le cœur d'une étoile).
  Les étapes 4 à 10 sont du lycée : pas de fiche.

  Le fil de l'étape : un jeu de dés où, à chaque tour, la moitié de ce qui reste s'en va.
  Personne ne peut dire quand un dé sortira, mais on sait prévoir ce que fait le tas entier.
  Les noyaux font pareil : c'est seulement dans les gestes qu'on passe des dés aux atomes.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// La table couverte de dés : quatre rangées de douze, chacun un peu de travers.
// « marque » : le rang du dé colorié en rouge (ou −1 pour aucun), « legende » : le texte du bas.
function table(marque, legende, alt) {
  let des = "";
  for (let rang = 0; rang < 48; rang += 1) {
    const x = 23 + (rang % 12) * 23;
    const y = 12 + Math.floor(rang / 12) * 23;
    const angle = ((rang * 7) % 21) - 10;
    des += `<g transform="rotate(${angle} ${x + 7} ${y + 7})"><rect class="${rang === marque ? "rouge" : "c"}" x="${x}" y="${y}" width="14" height="14" rx="3"/><circle class="e" cx="${x + 7}" cy="${y + 7}" r="1.8"/></g>`;
  }
  return {
    type: "dessin",
    vue: [320, 138],
    alt,
    svg: `${des}<text class="gras${marque < 0 ? "" : " rouge"}" x="160" y="124" text-anchor="middle">${legende}</text>`,
  };
}

// ---- L'atelier de la matière (coeur1, coeur3) --------------------------------------------
// Un curseur qu'on traîne (les jours dans le tiroir, la chaleur au cœur d'une étoile), un
// compteur qui écrit les mesures : voir ATELIER.md § 3 septies et src/ateliers/mondes/matiere.js.
function paillasse({ matiere, curseur, reglages, objectif, alt }) {
  const figure = { type: "atelier", monde: "matiere", vue: [320, 280], matiere, corps: [curseur], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const JOURS = { id: "j", forme: "disque", x: 40, y: 256, r: 11, classe: "p", nom: "les jours" };
const SELS = { cle: "sel", nom: "Le sel" };
const LUMIERES = { cle: "lumiere", nom: "La plaque" };
const ETOILES = { cle: "etoile", nom: "L'étoile" };
// De la supernova à la Terre (coeur3) : une étoile qui explose, un nuage de poussière, le Soleil et la Terre.
const POUSSIERES = {
  type: "dessin",
  vue: [320, 170],
  alt: "À gauche, une étoile qui explose en rayons ; au milieu, un nuage de poussières ; à droite, le Soleil et la petite Terre. Des flèches vont de l'un à l'autre.",
  svg: `<circle class="jaune" cx="48" cy="78" r="15"/>
      <path class="t t-rouge" d="M48 54V40M48 102V116M24 78H10M72 78H86M31 61L22 52M65 61L74 52M31 95L22 104M65 95L74 104"/>
      <path class="t epais" d="M96 78H122M114 70L122 78L114 86"/>
      ${[[150, 66], [162, 84], [176, 70], [186, 90], [170, 100], [196, 74], [146, 92], [182, 58]].map(([x, y]) => `<circle class="gris" cx="${x}" cy="${y}" r="4"/>`).join("")}
      <path class="t epais" d="M210 78H236M228 70L236 78L228 86"/>
      <circle class="jaune" cx="262" cy="70" r="13"/>
      <circle class="bleu" cx="294" cy="94" r="6"/>
      <text class="petit doux" x="48" y="142" text-anchor="middle">une supernova</text>
      <text class="petit doux" x="170" y="142" text-anchor="middle">un nuage</text>
      <text class="petit doux" x="276" y="142" text-anchor="middle">le Soleil, la Terre</text>
      <text class="gras" x="160" y="24" text-anchor="middle">il y a 4,6 milliards d'années</text>`,
};

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  coeur2: {
    accroche: [
      "Mille dés sont posés sur une grande table.",
      "À chaque tour, on lance tous les dés qui restent. Ceux qui tombent sur un nombre pair sortent du jeu : au premier tour, il en sort environ 500, la moitié.",
      "Combien de tours faut-il, en tout, pour qu'il ne reste presque plus de dés ?",
    ],
    figure: table(-1, "1 000 dés sur la table", "Une table couverte de dés, tous pareils. Il y en a mille."),
    pari: {
      reponses: [
        { id: "a", texte: "Deux tours : une moitié, puis l'autre moitié" },
        { id: "b", texte: "Une dizaine de tours" },
        { id: "c", texte: "Impossible à dire : c'est le hasard qui décide" },
      ],
      bonne: "b",
      relectures: {
        a: "Au deuxième tour, on ne lance que les 500 dés qui restent, et la moitié seulement sort : il en reste encore 250 environ. Il faut une dizaine de tours pour vider la table.",
        b: "Gagné. À chaque tour, il ne sort que la moitié de ce qui reste : il reste 500 dés, puis 250, puis 125, et ainsi de suite. Il faut une dizaine de tours.",
        c: "Pour un seul dé, c'est vrai : impossible de dire quand il sortira. Mais pour mille dés, on peut prévoir : environ la moitié sort à chaque tour, et il faut une dizaine de tours.",
      },
    },
    gestes: [
      {
        bouton: "Jouer sept tours",
        figure: {
          type: "barres",
          barres: [
            { nom: "Départ", valeur: 1000 },
            { nom: "Tour 1", valeur: 500 },
            { nom: "Tour 2", valeur: 250 },
            { nom: "Tour 3", valeur: 125 },
            { nom: "Tour 4", valeur: 63 },
            { nom: "Tour 5", valeur: 31 },
            { nom: "Tour 6", valeur: 16 },
            { nom: "Tour 7", valeur: 8 },
          ],
          alt: "Huit barres : le nombre de dés qui restent. Au départ 1 000, puis 500, 250, 125, 63, 31, 16 et 8 après le septième tour. Chaque barre fait la moitié de la précédente.",
        },
        texte: "Tour 1 : il reste environ 500 dés. Tour 2 : la moitié de ces 500 sort, il en reste 250. Puis 125, 63, 31, 16, 8. À chaque tour, c'est la moitié de ce qui reste qui s'en va, pas la moitié du départ. Encore trois tours, et il ne reste qu'un dé ou deux.",
      },
      {
        bouton: "Suivre un seul dé",
        figure: table(17, "Ce dé-là : à quel tour sortira-t-il ?", "La même table couverte de dés. Un seul dé est colorié en rouge, au milieu des autres."),
        texte: "Tu colories un dé en rouge. À chaque tour, il a une chance sur deux de sortir. Il peut partir dès le premier tour, ou tenir dix tours : personne ne peut le dire d'avance. Pour un dé, on ne sait rien. Pour le tas entier, on sait : la moitié sort à chaque tour.",
      },
      {
        bouton: "Passer des dés aux atomes",
        figure: {
          type: "barres",
          barres: [
            { nom: "Départ", valeur: 1000 },
            { nom: "5 730 ans", valeur: 500 },
            { nom: "11 460 ans", valeur: 250 },
            { nom: "17 190 ans", valeur: 125 },
          ],
          unite: "milliards",
          alt: "Quatre barres, en milliards de noyaux : sur 1 000 milliards de noyaux de carbone 14 au départ, il en reste environ 500 après 5 730 ans, 250 après 11 460 ans, 125 après 17 190 ans.",
        },
        texte: "Au centre de chaque atome, il y a un noyau. Certains noyaux, comme celui du carbone 14, finissent par se désintégrer : ils se transforment. Personne ne peut dire quand. Mais sur 1 000 milliards de noyaux, la moitié a disparu au bout d'un temps fixe : 5 730 ans. Puis la moitié du reste.",
      },
    ],
    aRefaire: "Prends 20 pièces de monnaie. Lance-les toutes, retire celles qui tombent sur pile, relance les autres, et note à chaque tour combien il en reste. Rejoue la partie : les nombres changent un peu, mais il en part chaque fois à peu près la moitié.",
    defis: [
      {
        type: "nombre",
        consigne: "Un autre jeu : 800 dés sur la table. À chaque tour, la moitié des dés qui restent sort du jeu. Combien en reste-t-il, à peu près, après 2 tours ?",
        attendu: 200,
        unite: "dés",
        reussi: "Oui : la moitié de 800, c'est 400. Puis la moitié de 400, c'est 200.",
        rate: "Fais-le un tour à la fois. Combien de dés reste-t-il après le premier tour ? C'est eux qu'on relance au deuxième.",
        indices: {
          "400": "400, c'est ce qui reste après un seul tour. On relance ces 400 dés : la moitié sort encore.",
          "0": "Au deuxième tour, ce n'est pas « l'autre moitié » du départ qui sort : c'est la moitié des 400 dés qui restent.",
        },
      },
      {
        type: "choix",
        consigne: "Un dé a tenu 5 tours de suite sans sortir. On le relance pour le 6e tour. Que peut-on dire ?",
        reponses: [
          { id: "a", texte: "Il a une chance sur deux de sortir, comme à chaque tour" },
          { id: "b", texte: "Il va sûrement sortir : sa chance est usée" },
          { id: "c", texte: "Il ne sortira plus : c'est un dé chanceux" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. Le dé ne se souvient de rien : à chaque lancer, il a une chance sur deux de tomber sur un nombre pair.",
          b: "Un dé n'a pas de mémoire : il ne sait pas qu'il a déjà tenu 5 tours. À chaque lancer, il repart de zéro.",
          c: "Un dé n'a pas de mémoire, et pas de chance à lui non plus. Au 6e tour, il peut sortir comme n'importe quel autre.",
        },
      },
      {
        type: "cocher",
        consigne: "Une boîte fermée contient des milliards de noyaux de carbone 14. La moitié disparaît en 5 730 ans. Coche tout ce qui est vrai.",
        elements: [
          { id: "a", texte: "Après 5 730 ans, il en reste la moitié" },
          { id: "b", texte: "Après 11 460 ans, il n'en reste plus aucun" },
          { id: "c", texte: "Après 11 460 ans, il en reste un quart" },
          { id: "d", texte: "On peut dire d'avance quel noyau partira le premier" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. Après 5 730 ans, la moitié. Après 5 730 ans de plus, la moitié de cette moitié : un quart. Et personne ne peut dire quel noyau partira le premier.",
        rate: "Attention au piège : pendant les 5 730 ans suivants, ce n'est pas « l'autre moitié » qui part. Pense aux dés : que reste-t-il après deux tours ?",
      },
    ],
    mots: [
      { mot: "Le noyau", texte: "Le centre d'un atome. Certains noyaux, comme celui du carbone 14, finissent par se désintégrer : ils se transforment." },
      { mot: "La demi-vie", texte: "Le temps fixe au bout duquel la moitié des noyaux a disparu. Pour le carbone 14 : 5 730 ans." },
      { mot: "Le hasard et le grand nombre", texte: "Personne ne peut dire quand un noyau va se désintégrer. Mais sur des milliards, la moitié disparaît en un temps fixe." },
    ],
  },

  // =====================================================================================
  // LES ÉTAPES DU COLLÈGE : la paillasse et l'étoile
  // =====================================================================================
  coeur1: {
    accroche: [
      "Une plaque photo emballée dans du papier noir, un cristal de sel d'uranium posé dessus, le tout au fond d'un tiroir.",
      "Aucune lumière n'entre. Quand on la développe, elle porte pourtant une tache.",
      "Qui a dessiné dans le noir ?",
    ],
    figure: paillasse({ matiere: { mode: "plaque" }, curseur: JOURS, alt: "À gauche, dans un tiroir sombre, une plaque emballée de noir, un sel jaune et une croix de cuivre posés dessus. À droite, la plaque développée. En bas, une glissière : les jours." }),
    pari: {
      reponses: [
        { id: "a", texte: "Le sel lui-même : il envoie des rayons" },
        { id: "b", texte: "Un peu de lumière glissée dans le tiroir" },
        { id: "c", texte: "Le soleil de la veille, gardé dans le cristal" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Le sel d'uranium envoie des rayons invisibles, tout seul, dans le noir, et ils traversent le papier. Laisse passer les jours pour le voir.",
        b: "Le tiroir est noir, le papier aussi : aucune lumière n'arrive à la plaque. Quelque chose d'autre la traverse. Laisse passer les jours.",
        c: "C'est ce que Becquerel croyait d'abord ! Mais la plaque noircit pareil sans aucun soleil. Laisse passer les jours, puis compare.",
      },
    },
    gestes: [
      {
        bouton: "Attendre dans le noir",
        figure: paillasse({ matiere: { mode: "plaque" }, curseur: JOURS, alt: "La même paillasse. Jour après jour, la plaque développée noircit, sauf sous la croix de cuivre, qui reste blanche." }),
        texte: "Traîne les jours : la plaque noircit sous le sel d'uranium, dans le noir complet, et la croix de cuivre posée entre les deux y laisse son ombre blanche. Quelque chose sort du sel, traverse le papier noir, mais pas le cuivre. En 1896, Henri Becquerel développe ainsi une plaque oubliée dans un tiroir.",
      },
      {
        bouton: "Comparer",
        figure: paillasse({ matiere: { mode: "plaque" }, curseur: JOURS, reglages: [SELS, LUMIERES], alt: "La paillasse, avec deux réglages : le sel d'uranium ou de cuisine, le tiroir ou le soleil." }),
        texte: "Au soleil ou dans le noir, la plaque noircit pareil : ce n'est pas la lumière du jour que le sel aurait gardée. Avec du sel de cuisine, rien. C'est l'uranium qui rayonne, tout seul, sans arrêt. Marie Curie appellera cela la radioactivité.",
      },
    ],
    aRefaire: "Pas d'uranium à la maison, et c'est tant mieux. Refais plutôt le principe avec la lumière : pose une clé sur une feuille de papier de couleur, au soleil derrière une fenêtre, pendant une semaine. Enlève la clé : son ombre est restée dessinée.",
    defis: [
      {
        type: "atelier",
        consigne: "Noircis la plaque à plus de 75 %, sans une seule minute de soleil. Lâche la glissière.",
        figure: paillasse({
          matiere: { mode: "plaque" }, curseur: JOURS, reglages: [SELS, LUMIERES],
          objectif: { corps: "j", mode: "arreter", reglages: { sel: 1, lumiere: 0 }, mesure: { cle: "noirci", min: 75 } },
          alt: "La paillasse de la plaque, la glissière des jours et les deux réglages.",
        }),
        reussi: "Oui : trois jours de tiroir sous l'uranium suffisent. Pas besoin de soleil : l'uranium rayonne tout seul, c'est ce que Becquerel a compris le 1ᵉʳ mars 1896.",
        rate: "Il faut le sel d'uranium, le tiroir, et assez de jours.",
      },
      {
        type: "nombre",
        consigne: "Becquerel range sa plaque le 26 février 1896 et la développe le 1ᵉʳ mars. Combien de jours est-elle restée dans le tiroir ? Attention, 1896 est bissextile.",
        attendu: 4,
        unite: "jours",
        reussi: "Oui : du 26 février au 1ᵉʳ mars, il y a le 27, le 28, le 29, puis le 1ᵉʳ : quatre jours. Une année bissextile a un 29 février.",
        rate: "Compte les nuits une à une : du 26 au 27, au 28, au 29 février (1896 est bissextile), puis au 1ᵉʳ mars.",
        indices: {
          "3": "Tu as oublié le 29 février : 1896 est une année bissextile.",
          "5": "Compte les nuits plutôt que les jours écrits : du 26 au 27, au 28, au 29, au 1ᵉʳ mars.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. On chauffe le sel d'uranium, on le dissout dans l'eau, on le broie en poudre. Rayonne-t-il encore ?",
        reponses: [
          { id: "a", texte: "Non : on a détruit ce qui rayonnait" },
          { id: "b", texte: "Oui, autant qu'avant" },
          { id: "c", texte: "Seulement si on le remet au soleil" },
        ],
        bonne: "b",
        relectures: {
          a: "Rien de tout cela ne touche ce qui rayonne : le cœur des atomes d'uranium. Chauffé, dissous ou broyé, il rayonne autant.",
          b: "Oui. C'est ce que Marie Curie a montré : le rayonnement vient du cœur de chaque atome d'uranium, que ni la chaleur, ni l'eau, ni le pilon ne touchent.",
          c: "Le soleil n'y est pour rien : l'uranium rayonne dans le noir le plus complet. Et chauffé, dissous ou broyé, il rayonne autant.",
        },
      },
    ],
    mots: [
      { mot: "La radioactivité", texte: "Certains atomes, comme l'uranium, envoient des rayons tout seuls, sans arrêt. La chaleur, l'eau, la lumière n'y changent rien." },
      { mot: "Becquerel et les Curie", texte: "1896 : Becquerel découvre les rayons de l'uranium. 1898 : Marie et Pierre Curie trouvent le polonium et le radium, et le mot. Prix Nobel 1903, pour eux trois." },
      { mot: "Un rayon qui traverse", texte: "Le papier noir ne l'arrête pas, le cuivre si. Ce rayon invisible passe là où la lumière est arrêtée." },
    ],
  },

  // -------------------------------------------------------------------------------------
  coeur3: {
    accroche: [
      "Le fer de ton sang, le calcium de tes os, l'or d'une bague : ces atomes sont bien plus vieux que la Terre.",
      "Ils n'ont pas toujours existé : au tout début, l'univers n'avait presque que de l'hydrogène et de l'hélium.",
      "Où les autres ont-ils été fabriqués ?",
    ],
    figure: paillasse({ matiere: { mode: "etoile" }, curseur: { ...JOURS, nom: "la chaleur" }, alt: "Dans le ciel noir, une étoile vue en coupe, comme un oignon ; à côté, la liste de ses couches. En bas, une glissière : la température au cœur, de 10 millions à 3 milliards de degrés." }),
    pari: {
      reponses: [
        { id: "a", texte: "Au cœur des étoiles, qui collent les petits noyaux" },
        { id: "b", texte: "Dans le sol de la Terre, sous la pression" },
        { id: "c", texte: "Ils ont toujours existé" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Au cœur des étoiles, il fait assez chaud pour coller des petits noyaux en plus gros. Chauffe le cœur pour voir naître les atomes.",
        b: "La Terre n'est pas assez chaude pour fabriquer des atomes : il faut des millions de degrés. C'est au cœur des étoiles que ça se passe. Chauffe-le.",
        c: "Seuls l'hydrogène et l'hélium datent du début. Les autres ont été fabriqués plus tard, au cœur des étoiles. Chauffe-le pour voir.",
      },
    },
    gestes: [
      {
        bouton: "Chauffer le cœur",
        figure: paillasse({ matiere: { mode: "etoile" }, curseur: { ...JOURS, nom: "la chaleur" }, alt: "Le Soleil en coupe. À 15 millions de degrés, une couche d'hélium apparaît au centre ; vers 100 millions, du carbone et de l'oxygène." }),
        texte: "Traîne la température du cœur : à 15 millions de degrés, l'hydrogène se colle en hélium, ce que fait le Soleil aujourd'hui. Vers 100 millions, l'hélium se colle en carbone et en oxygène. Le Soleil n'ira jamais plus loin : il finira en naine blanche de carbone.",
      },
      {
        bouton: "Prendre une géante",
        figure: paillasse({ matiere: { mode: "etoile" }, curseur: { ...JOURS, nom: "la chaleur" }, reglages: [ETOILES], alt: "L'étoile, avec un réglage : le Soleil ou une géante. La géante empile ses couches jusqu'au fer, puis explose." }),
        texte: "Une étoile vingt fois plus lourde que le Soleil chauffe bien plus : néon, magnésium, silicium, et enfin du fer au cœur, à 3 milliards de degrés. Le fer ne donne plus d'énergie en fusionnant : le cœur s'effondre, et l'étoile explose en supernova, semant ses atomes dans l'espace.",
      },
      {
        bouton: "Remonter jusqu'à toi",
        figure: POUSSIERES,
        texte: "Ces poussières ont formé de nouveaux nuages, puis le Soleil et la Terre, il y a 4,6 milliards d'années. Le carbone de tes cellules et le fer de ton sang viennent d'étoiles mortes avant le Soleil. L'or vient de collisions d'étoiles éteintes, plus rares encore.",
      },
    ],
    aRefaire: "Sur un paquet de lentilles ou de riz, cherche dans le tableau des valeurs nutritives le fer, le calcium ou le magnésium. Chacun de ces atomes a été fabriqué au cœur d'une étoile, il y a plus de cinq milliards d'années.",
    defis: [
      {
        type: "atelier",
        consigne: "Fabrique du fer.",
        figure: paillasse({
          matiere: { mode: "etoile" }, curseur: { ...JOURS, nom: "la chaleur" }, reglages: [ETOILES],
          objectif: { corps: "j", mode: "passer", mesure: { cle: "paliers", min: 5 } },
          alt: "L'étoile en coupe, la glissière de la température et le réglage de l'étoile.",
        }),
        reussi: "Oui : seule une géante chauffe assez son cœur pour aller jusqu'au fer, à 3 milliards de degrés. Après le fer, plus rien à gagner : elle explose, et ses atomes partent dans l'espace.",
        rate: "Le Soleil ne chauffe pas assez. Prends une géante, et monte la température jusqu'au bout.",
      },
      {
        type: "nombre",
        consigne: "Le Soleil a 4,6 milliards d'années ; l'univers, 13,8 milliards. Quel âge avait l'univers à la naissance du Soleil, en milliards d'années ?",
        attendu: 9.2,
        tolerance: 0.05,
        unite: "milliards",
        reussi: "Oui : 13,8 − 4,6 = 9,2 milliards d'années. Bien des étoiles avaient eu le temps de naître, de fabriquer leurs atomes et d'exploser avant lui.",
        rate: "Le Soleil est né longtemps après le début de l'univers : cherche l'écart entre les deux âges.",
        indices: {
          "18.4": "Tu as additionné. Le Soleil est né après le début de l'univers : soustrais son âge.",
          "3": "Tu as divisé. Cherche l'écart entre les deux âges : une soustraction.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. À la fin de sa vie, quand il aura brûlé tout son hydrogène, le Soleil fabriquera-t-il de l'or ?",
        reponses: [
          { id: "a", texte: "Oui, tout au bout de sa vie" },
          { id: "b", texte: "Non : il s'arrêtera au carbone et à l'oxygène" },
          { id: "c", texte: "Oui, en explosant" },
        ],
        bonne: "b",
        relectures: {
          a: "Le Soleil n'est pas assez lourd : son cœur ne dépassera jamais 100 millions de degrés. Il s'arrêtera au carbone et à l'oxygène. Pour l'or, il faut des étoiles éteintes qui se percutent.",
          b: "Oui. Trop léger pour chauffer davantage, il finira en naine blanche de carbone et d'oxygène, sans exploser. L'or naît de collisions d'étoiles éteintes, bien plus violentes.",
          c: "Le Soleil n'explosera pas : il est trop léger pour une supernova. Il finira doucement, en naine blanche de carbone et d'oxygène.",
        },
      },
    ],
    mots: [
      { mot: "La fusion", texte: "Au cœur des étoiles, des petits noyaux se collent en plus gros : l'hydrogène en hélium, l'hélium en carbone… jusqu'au fer pour les plus grosses." },
      { mot: "La supernova", texte: "Une étoile géante dont le cœur de fer s'effondre explose, et disperse dans l'espace les atomes qu'elle a fabriqués." },
      { mot: "Poussières d'étoiles", texte: "L'hydrogène et l'hélium datent des premières minutes de l'univers. Tous les autres atomes de ton corps ont été fabriqués dans des étoiles mortes avant le Soleil." },
    ],
  },
};
