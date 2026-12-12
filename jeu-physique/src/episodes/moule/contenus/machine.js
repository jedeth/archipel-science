/*
  ÎLE « LA MACHINE TOUTE NUE » — LA FICHE DE L'ÉTAPE DU PRIMAIRE
  ==============================================================
  Une étape, jouée par le moule (voir MOULE.md, à la racine du dépôt) :
    machine1 « Ouvert, fermé » : le bit, ce qui n'a que deux états.

  Le fil de l'île : sous l'écran, il n'y a que des interrupteurs. Ici, chaque interrupteur
  est celui d'une lampe de poche, et l'on compte les messages qu'on peut envoyer avec.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// Une lampe vue de face : un disque jaune cerné si elle est allumée, blanc si elle est éteinte.
function lampe(allumee, cx, cy, rayon) {
  if (!allumee) return `<circle class="c" cx="${cx}" cy="${cy}" r="${rayon}"/>`;
  return `<circle class="jaune" cx="${cx}" cy="${cy}" r="${rayon}"/><circle class="t" cx="${cx}" cy="${cy}" r="${rayon}"/>`;
}

// Tous les messages qu'on peut envoyer, numérotés, quatre par colonne. Chaque message est
// une suite de « 1 » (lampe allumée) et de « 0 » (lampe éteinte) : "101".
function messages(codes, alt) {
  const rangees = Math.min(4, codes.length);
  const colonnes = Math.ceil(codes.length / 4);
  const bloc = 22 + codes[0].length * 24;
  const gauche = Math.round((320 - colonnes * bloc - (colonnes - 1) * 40) / 2);
  let svg = "";
  codes.forEach((code, rang) => {
    const x0 = gauche + Math.floor(rang / 4) * (bloc + 40);
    const cy = 16 + (rang % 4) * 26;
    svg += `<text class="petit doux" x="${x0 + 8}" y="${cy + 4}" text-anchor="middle">${rang + 1}</text>`;
    [...code].forEach((etat, place) => {
      svg += lampe(etat === "1", x0 + 34 + place * 24, cy, 9);
    });
  });
  return { type: "dessin", vue: [320, 10 + rangees * 26], alt, svg };
}

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  machine1: {
    accroche: [
      "Le soir, tu envoies des messages à ta voisine d'en face avec des lampes de poche posées sur le rebord de ta fenêtre.",
      "Chaque lampe est allumée ou éteinte. Vous avez un code : chaque façon de les allumer veut dire quelque chose.",
      "Avec trois lampes, combien de messages différents peux-tu envoyer ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 70],
      alt: "Trois lampes de poche alignées sur un rebord de fenêtre, vues de face : la première allumée, la deuxième éteinte, la troisième allumée.",
      svg:
        `<line class="t epais" x1="80" y1="44" x2="240" y2="44"/>` +
        lampe(true, 115, 28, 13) +
        lampe(false, 160, 28, 13) +
        lampe(true, 205, 28, 13) +
        `<text class="petit doux" x="115" y="60" text-anchor="middle">allumée</text>` +
        `<text class="petit doux" x="160" y="60" text-anchor="middle">éteinte</text>` +
        `<text class="petit doux" x="205" y="60" text-anchor="middle">allumée</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "8" },
        { id: "b", texte: "6 : deux messages par lampe" },
        { id: "c", texte: "4 : aucune, une, deux ou trois lampes allumées" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné : 8 messages. Et avec une quatrième lampe, il y en aurait le double.",
        b: "2 + 2 + 2 = 6, ce serait juste si l'on regardait les lampes une par une. Mais on les regarde ensemble : pour chaque état de la première, la deuxième en a deux, et la troisième aussi. 2 × 2 × 2 = 8.",
        c: "Tu as compté combien de lampes brillent : 0, 1, 2 ou 3. Mais « seule la première brille » et « seule la dernière brille » sont deux messages différents. Ce qui compte, c'est lesquelles brillent : 8 messages.",
      },
    },
    gestes: [
      {
        bouton: "Essayer avec une seule lampe",
        figure: messages(["1", "0"], "Deux messages numérotés. Message 1 : la lampe allumée. Message 2 : la lampe éteinte."),
        texte: "Une lampe : allumée ou éteinte. Deux messages possibles, pas un de plus. C'est son interrupteur qui décide : fermé, il laisse passer le courant de la pile et la lampe brille. Ouvert, il coupe le courant et la lampe s'éteint.",
      },
      {
        bouton: "Ajouter une deuxième lampe",
        figure: messages(["11", "10", "01", "00"], "Quatre messages numérotés, de deux lampes chacun : allumée allumée, allumée éteinte, éteinte allumée, éteinte éteinte."),
        texte: "Chacun des deux messages d'avant se dédouble : la nouvelle lampe est allumée, ou bien éteinte. 2 × 2 = 4 messages.",
      },
      {
        bouton: "Ajouter une troisième lampe",
        figure: messages(
          ["111", "110", "101", "100", "011", "010", "001", "000"],
          "Huit messages numérotés, de trois lampes chacun, tous différents : de « tout allumé » à « tout éteint ».",
        ),
        texte: "Chacun des 4 messages se dédouble encore : 4 × 2 = 8 messages. « Tout éteint » compte aussi : c'est un message comme les autres. Chaque lampe ajoutée double le nombre de messages.",
      },
    ],
    aRefaire: "Avec trois lampes de poche à piles, ou trois doigts levés ou baissés, invente un code de huit messages avec quelqu'un. Écrivez-le sur un papier, puis envoyez-vous des messages d'un bout à l'autre de la pièce.",
    defis: [
      {
        type: "cocher",
        consigne: "Coche ce qui n'a que deux états possibles, comme la lampe allumée ou éteinte.",
        elements: [
          { id: "a", texte: "Un dé à six faces, lancé sur la table" },
          { id: "b", texte: "Une pièce posée sur la table : pile ou face" },
          { id: "c", texte: "Un feu tricolore : vert, orange ou rouge" },
          { id: "d", texte: "Une case : cochée ou vide" },
          { id: "e", texte: "Une réponse : oui ou non" },
        ],
        bonnes: ["b", "d", "e"],
        reussi: "Oui : pile ou face, cochée ou vide, oui ou non. Deux états, comme la lampe. Le dé en a six et le feu tricolore trois : une seule lampe ne suffirait pas à les dire.",
        rate: "Pour chaque ligne, compte les états possibles. Ne coche que celles qui en ont exactement deux.",
      },
      {
        type: "nombre",
        consigne: "Tu veux pouvoir envoyer les dix chiffres, de 0 à 9 : il te faut au moins 10 messages différents. Combien de lampes dois-tu aligner, au minimum ?",
        figure: {
          type: "tableau",
          entetes: ["Lampes", "Messages"],
          lignes: [["1", "2"], ["2", "4"], ["3", "8"]],
          alt: "Un tableau : avec 1 lampe, 2 messages. Avec 2 lampes, 4 messages. Avec 3 lampes, 8 messages.",
        },
        attendu: 4,
        unite: "lampes",
        reussi: "Oui. Trois lampes ne donnent que 8 messages : pas assez. Quatre lampes en donnent 16 : il en reste même 6 pour autre chose.",
        rate: "Continue le tableau : combien de messages avec une lampe de plus ? Arrête-toi dès qu'il y en a au moins 10.",
        indices: {
          "3": "Trois lampes donnent 8 messages : il en manque 2 pour les dix chiffres. Que se passe-t-il avec une lampe de plus ?",
          "5": "Cinq lampes suffisent, mais on demande le minimum. Avec une lampe de moins, combien de messages ?",
          "10": "Pas besoin d'une lampe par chiffre : des lampes regardées ensemble font bien plus de messages que leur nombre. Continue le tableau.",
        },
      },
      {
        type: "nombre",
        consigne: "Avec 7 lampes, on peut envoyer 128 messages différents. On ajoute une 8e lampe. Combien de messages différents maintenant ?",
        attendu: 256,
        unite: "messages",
        reussi: "Oui : 128 × 2 = 256. La huitième lampe, à elle seule, double tout.",
        rate: "Pense à ce que la nouvelle lampe fait à chacun des 128 messages d'avant.",
        indices: {
          "130": "Tu as ajouté 2. Mais la nouvelle lampe n'apporte pas 2 messages de plus : chacun des 128 messages existe maintenant en deux versions, nouvelle lampe allumée ou éteinte.",
          "129": "Une lampe de plus ne donne pas un seul message de plus. Chacun des 128 messages existe maintenant en deux versions : nouvelle lampe allumée, ou éteinte.",
          "136": "Tu as ajouté 8. Mais la nouvelle lampe ne s'ajoute pas : elle dédouble chacun des 128 messages d'avant.",
        },
      },
    ],
    mots: [
      { mot: "Un bit", texte: "Un bit, c'est un interrupteur : ouvert ou fermé. Deux états, pas un de plus. Chaque lampe de la fenêtre était un bit." },
      { mot: "0 ou 1", texte: "Les deux états d'un bit s'écrivent avec deux chiffres : 0 et 1. Si 1 veut dire « allumée » et 0 « éteinte », le message « allumée, éteinte, allumée » s'écrit 101." },
      { mot: "Chaque bit double", texte: "Avec un seul bit, on dit deux choses. Avec deux, quatre. Avec trois, huit. Chaque bit ajouté double le nombre de messages." },
    ],
  },
};
