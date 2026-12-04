/*
  ÎLE « LA BOULE DE NEIGE » — LA FICHE DE L'ÉTAPE DU PRIMAIRE
  ===========================================================
  Une étape, jouée par le moule (voir MOULE.md, à la racine du dépôt) :
    boule1 « La rumeur » : voir un nombre doubler, et doubler encore.

  Le fil de l'île : ce qui double à chaque tour démarre doucement, puis s'emballe. On le
  voit ici sur un secret qui court dans une école.

  LA FAÇON DE COMPTER, la même dans toute la fiche : au tour 1, un seul élève apprend le
  secret ; à chaque tour suivant, le nombre de NOUVEAUX double (1, 2, 4, 8, 16…). Après le
  tour n, il y a donc en tout 2 × 2 × … × 2 (n fois) moins 1 élèves au courant : 1 023 après
  dix tours, 32 767 après quinze.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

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
};
