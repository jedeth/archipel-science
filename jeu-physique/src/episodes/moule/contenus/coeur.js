/*
  ÎLE « LE CŒUR DE L'ATOME » — LA FICHE DE L'ÉTAPE DU PRIMAIRE
  ============================================================
  Une étape, jouée par le moule (voir MOULE.md, à la racine du dépôt) :
    coeur2 « Mille dés » : lire une demi-vie.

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
};
