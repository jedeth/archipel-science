/*
  ÎLE « LA LETTRE EN MORCEAUX » — LA FICHE DE L'ÉTAPE DU PRIMAIRE
  ===============================================================
  Une étape, jouée par le moule (voir MOULE.md, à la racine du dépôt) :
    paquet1 « Deux boîtes et un fil » : voir de quoi est fait un réseau.

  Le fil de l'étape : un message ne passe d'une machine à une autre que s'il a un chemin.
  Deux machines, un lien, un message ; puis d'autres machines, et le message passe de
  proche en proche.

  Ce fichier ne contient que des données : des textes, des nombres, des listes, et quelques
  petites fonctions qui évitent de répéter un dessin. contenus.test.js relit chaque fiche.
*/

// Un ordinateur de la scène : une grande boîte blanche posée sur la table.
const ordinateur = (x) => `<rect class="c" x="${x}" y="40" width="70" height="48" rx="5"/>`;

// La table où sont posés les deux ordinateurs.
const TABLE = '<line class="t epais" x1="20" y1="90" x2="300" y2="90"/>';

// Le message : une enveloppe rouge, dont (x, y) est le coin en haut à gauche.
const enveloppe = (x, y) =>
  `<rect class="rouge" x="${x}" y="${y}" width="28" height="20" rx="2"/>` +
  `<polyline class="t" points="${x},${y} ${x + 14},${y + 11} ${x + 28},${y}"/>`;

// Les deux ordinateurs sur leur table, avec ce qu'on ajoute par-dessus.
const deuxOrdinateurs = (plus) => TABLE + plus + ordinateur(40) + ordinateur(210) + `
  <text class="petit" x="75" y="110" text-anchor="middle">le premier</text>
  <text class="petit" x="245" y="110" text-anchor="middle">le second</text>`;

// Une machine d'un réseau : une petite boîte blanche et sa lettre.
const boite = ([x, y], nom) =>
  `<rect class="c" x="${x}" y="${y}" width="40" height="28" rx="4"/>` +
  `<text class="gras" x="${x + 20}" y="${y + 19}" text-anchor="middle">${nom}</text>`;

// Un fil entre deux boîtes, tracé de centre à centre : les boîtes se dessinent après, par-dessus.
const fil = ([x1, y1], [x2, y2], classe = "t") =>
  `<line class="${classe}" x1="${x1 + 20}" y1="${y1 + 14}" x2="${x2 + 20}" y2="${y2 + 14}"/>`;

// Les cinq machines du deuxième geste.
const CINQ = { A: [16, 56], B: [100, 14], C: [100, 98], D: [184, 56], E: [264, 56] };

// Les six machines du deuxième défi.
const SIX = { A: [16, 22], B: [96, 22], C: [176, 22], F: [256, 22], D: [56, 92], E: [136, 92] };

// Toutes les boîtes d'un réseau, avec leur lettre.
const boites = (machines) => Object.entries(machines).map(([nom, place]) => boite(place, nom)).join("");

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  paquet1: {
    accroche: [
      "Deux ordinateurs sont posés côte à côte sur une table. Aucun câble ne va de l'un à l'autre. Le Wi-Fi et le Bluetooth sont coupés.",
      "Tu écris un message sur le premier, et tu appuies sur « Envoyer ».",
      "Le message peut-il s'afficher sur le second ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 122],
      alt: "Deux ordinateurs posés sur une table, à quelques centimètres l'un de l'autre. Une enveloppe rouge, le message, est sur le premier. Entre les deux, rien, sauf un point d'interrogation.",
      svg: deuxOrdinateurs("") + enveloppe(61, 54) + `
        <text class="gras rouge" x="160" y="72" text-anchor="middle">?</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Oui : ils sont assez près l'un de l'autre" },
        { id: "b", texte: "Non : rien ne va de l'un à l'autre" },
        { id: "c", texte: "Oui : les ordinateurs sont tous reliés d'office" },
      ],
      bonne: "b",
      relectures: {
        a: "Être tout près ne suffit pas. Sans fil et sans ondes, le message n'a aucun chemin pour sortir du premier ordinateur : il y reste.",
        b: "Gagné. Le message n'a aucun chemin pour passer : il reste enfermé dans le premier ordinateur.",
        c: "Un ordinateur n'est relié à rien tant qu'on ne l'a pas branché ou connecté. Ici, ni câble ni ondes : le message reste dans le premier.",
      },
    },
    gestes: [
      {
        bouton: "Brancher un fil",
        figure: {
          type: "dessin",
          vue: [320, 122],
          alt: "Les deux ordinateurs sont maintenant reliés par un fil. L'enveloppe rouge voyage sur le fil, du premier vers le second.",
          svg: deuxOrdinateurs('<line class="t epais" x1="75" y1="64" x2="245" y2="64"/>') + enveloppe(146, 54),
        },
        texte: "On branche un câble entre les deux ordinateurs. Cette fois le message a un chemin : il part sur le fil et s'affiche sur le second. Deux machines, un fil, un message qui voyage : il ne manquait que le fil.",
      },
      {
        bouton: "Ajouter des machines",
        figure: {
          type: "dessin",
          vue: [320, 140],
          alt: "Cinq machines, de A à E, reliées par cinq fils : A avec B, A avec C, B avec D, C avec D, D avec E. Aucun fil ne va de A à E. Le chemin du message est tracé en rouge : de A à B, de B à D, de D à E.",
          svg: fil(CINQ.A, CINQ.C) + fil(CINQ.C, CINQ.D)
            + fil(CINQ.A, CINQ.B, "t t-rouge epais") + fil(CINQ.B, CINQ.D, "t t-rouge epais") + fil(CINQ.D, CINQ.E, "t t-rouge epais")
            + boites(CINQ),
        },
        texte: "Voici cinq machines et cinq fils. Aucun fil ne va tout droit de A à E. Pourtant un message de A arrive bien à E : il passe de machine en machine, par B puis par D. Pas besoin d'un fil entre chaque machine et toutes les autres.",
      },
      {
        bouton: "Voir beaucoup plus grand",
        texte: "Continue ainsi avec des milliards de machines sur toute la Terre : ordinateurs, téléphones, tablettes. Elles sont reliées par des câbles ou par des ondes, et les messages y passent de proche en proche. C'est ainsi qu'est fait Internet.",
      },
    ],
    aRefaire: "Fabrique un téléphone à ficelle. Avec un adulte, perce le fond de deux pots de yaourt vides, puis relie-les par une longue ficelle nouée à l'intérieur. Tends bien la ficelle : l'un parle dans son pot, l'autre écoute dans le sien. Ensuite, lâche la ficelle et réessaie : que devient le message ?",
    defis: [
      {
        type: "choix",
        consigne: "Deux téléphones sont posés l'un sur l'autre. Ils sont tous les deux en mode avion : toutes leurs ondes sont coupées. Aucun câble non plus. Une photo peut-elle passer de l'un à l'autre ?",
        reponses: [
          { id: "a", texte: "Oui : ils se touchent" },
          { id: "b", texte: "Oui, mais très lentement" },
          { id: "c", texte: "Non : rien ne les relie" },
        ],
        bonne: "c",
        relectures: {
          a: "Se toucher ne suffit pas : la photo ne traverse pas les coques. Il lui faut un chemin, un câble ou des ondes. Ici, tout est coupé.",
          b: "La vitesse n'y change rien : sans chemin, la photo ne part pas du tout. Cherche ce qui pourrait la porter d'un téléphone à l'autre.",
          c: "Oui. Ni câble ni ondes : la photo reste dans le premier téléphone. Il suffirait de brancher un câble ou de rallumer les ondes pour lui ouvrir un chemin.",
        },
      },
      {
        type: "nombre",
        consigne: "Six machines sont reliées par des fils. Un message part de A et doit arriver à F en traversant le moins de fils possible. Combien de fils traverse-t-il ?",
        figure: {
          type: "dessin",
          vue: [320, 134],
          alt: "Six machines. En haut, de gauche à droite : A, B, C et F, reliées par trois fils, A avec B, B avec C, C avec F. En bas : D et E. Trois autres fils relient A avec D, D avec E, E avec C.",
          svg: fil(SIX.A, SIX.B) + fil(SIX.B, SIX.C) + fil(SIX.C, SIX.F)
            + fil(SIX.A, SIX.D) + fil(SIX.D, SIX.E) + fil(SIX.E, SIX.C)
            + boites(SIX),
        },
        attendu: 3,
        unite: "fils",
        reussi: "Oui : de A à B, de B à C, de C à F. Trois fils, et le message est arrivé, alors qu'aucun fil ne va tout droit de A à F.",
        rate: "Suis les fils du doigt en partant de A. Deux chemins mènent à F : compte les fils du plus court, un fil entre deux machines voisines.",
        indices: {
          "4": "Si tu es passé par D et E, c'est un détour : cherche plus court par le haut. Si tu as compté les machines, compte plutôt les fils entre elles.",
          "2": "Tu as compté les machines traversées, B et C. Compte plutôt les fils : il y en a un entre deux machines voisines.",
        },
      },
      {
        type: "cocher",
        consigne: "Coche toutes les phrases vraies.",
        elements: [
          { id: "a", texte: "Internet relie des milliards de machines entre elles" },
          { id: "b", texte: "Internet est un seul ordinateur géant" },
          { id: "c", texte: "Un message peut voyager par un fil, ou par des ondes" },
          { id: "d", texte: "Deux machines proches peuvent s'écrire sans rien pour les relier" },
          { id: "e", texte: "Il faut un fil direct entre deux machines pour qu'elles s'écrivent" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. Internet n'est pas une machine géante : ce sont des milliards de machines reliées, par des fils ou par des ondes. Et un message y passe de machine en machine, sans fil direct.",
        rate: "Attention au piège : repense aux cinq machines de tout à l'heure. Fallait-il un fil entre A et E ? Et que devenait le message quand rien ne reliait les deux ordinateurs ?",
      },
    ],
    mots: [
      { mot: "Un réseau", texte: "Au moins deux machines, un lien entre elles, et des messages qui voyagent dessus. Sans lien, pas de réseau : chaque machine reste seule." },
      { mot: "Le lien", texte: "Ce qui relie deux machines et porte leurs messages : un fil, ou des ondes comme celles du Wi-Fi." },
      { mot: "Internet", texte: "La même idée, avec des milliards de machines sur toute la Terre. Les messages y voyagent de proche en proche, d'une machine à la suivante." },
    ],
  },
};
