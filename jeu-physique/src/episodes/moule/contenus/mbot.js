/*
  ÎLE « LE ROBOT QUI SORT DE L'ÉCRAN » — LA FICHE DE L'ÉTAPE DU PRIMAIRE
  =======================================================================
  Une étape, jouée par le moule (voir MOULE.md, à la racine du dépôt) :
    mbot1 « Avancer, tourner » : piloter un robot à deux roues.

  L'enfant n'a pas encore le robot entre les mains : tout se joue à l'écran, sur un robot
  dessiné vu de dessus. Il n'y a donc pas de « à refaire chez toi ».

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/

// Le robot vu de dessus, posé en (cx, cy). angle : 0, il regarde vers le haut de l'écran ;
// 90, vers la droite. Ses deux « yeux » marquent l'avant ; les deux petits blocs gris sont
// les moteurs, un contre chaque roue. Les centres des roues sont à 20 de part et d'autre.
function robot(cx, cy, angle = 0, taille = 1, opacite = 1) {
  return `
      <g transform="translate(${cx},${cy}) rotate(${angle}) scale(${taille})" opacity="${opacite}">
        <rect class="q" x="-16" y="-22" width="32" height="44" rx="6"/>
        <rect class="gris" x="-14" y="-7" width="8" height="14"/>
        <rect class="gris" x="6" y="-7" width="8" height="14"/>
        <rect class="e" x="-24" y="-12" width="8" height="24" rx="2"/>
        <rect class="e" x="16" y="-12" width="8" height="24" rx="2"/>
        <circle class="c" cx="-7" cy="-15" r="3"/>
        <circle class="c" cx="7" cy="-15" r="3"/>
      </g>`;
}

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  mbot1: {
    accroche: [
      "Voici un robot vu de dessus. Il a deux roues, et un moteur pour chacune : on règle la vitesse de chaque roue séparément.",
      "Il n'a pas de volant : ses roues restent toujours droites, elles ne s'orientent pas comme les roues avant d'une voiture.",
      "Comment lui faire prendre un virage vers la droite ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 160],
      alt: "Un robot vu de dessus : un corps, une roue de chaque côté, un petit moteur contre chaque roue, et deux yeux à l'avant.",
      svg: `
      <text class="petit doux" x="160" y="24" text-anchor="middle">avant</text>
      <path class="t fin" d="M160 50V32M155 39L160 32L165 39"/>
      ${robot(160, 94, 0, 1.6)}
      <text class="gras" x="112" y="98" text-anchor="end">roue gauche</text>
      <text class="gras" x="208" y="98">roue droite</text>
      <text class="petit doux" x="160" y="150" text-anchor="middle">un moteur pour chaque roue</text>`,
    },
    pari: {
      reponses: [
        { id: "a", texte: "Impossible : sans volant, il ne peut aller que tout droit" },
        { id: "b", texte: "La roue droite doit aller plus vite que la gauche" },
        { id: "c", texte: "La roue gauche doit aller plus vite que la droite" },
      ],
      bonne: "c",
      relectures: {
        a: "Il n'a pas besoin de volant. Ses deux roues ont chacune leur moteur : il suffit qu'elles n'aillent pas à la même vitesse pour que le robot tourne.",
        b: "On croit souvent que le robot tourne du côté de la roue la plus rapide. C'est le contraire : la roue rapide passe par l'extérieur du virage. Si la roue droite va plus vite, le robot tourne à gauche.",
        c: "Gagné. La roue gauche va plus vite : elle passe par l'extérieur du virage, et le robot tourne vers la droite.",
      },
    },
    gestes: [
      {
        bouton: "Régler les deux roues sur 50",
        figure: {
          type: "dessin",
          vue: [320, 200],
          alt: "Le robot est parti du bas et a avancé vers le haut. Ses deux roues ont laissé deux traces droites, de la même longueur.",
          svg: `
      ${robot(160, 160, 0, 1, 0.35)}
      <path class="t t-bleu" d="M140 160V62"/>
      <path class="t t-rouge" d="M180 160V62"/>
      ${robot(160, 62)}
      <text class="petit bleu" x="128" y="116" text-anchor="end">roue gauche : 50</text>
      <text class="petit rouge" x="192" y="116">roue droite : 50</text>
      <text class="petit doux" x="160" y="195" text-anchor="middle">départ</text>`,
        },
        texte: "Les deux roues vont à la même vitesse : dans le même temps, elles parcourent le même chemin. Aucune ne prend de l'avance sur l'autre : le robot va tout droit.",
      },
      {
        bouton: "Gauche sur 60, droite sur 30",
        figure: {
          type: "dessin",
          vue: [320, 200],
          alt: "Le robot est parti du bas et a tourné vers la droite. La trace de la roue gauche est un grand arc, celle de la roue droite un petit arc, deux fois plus court, à l'intérieur du virage.",
          svg: `
      ${robot(140, 160, 0, 1, 0.35)}
      <path class="t t-bleu" d="M120 160A80 80 0 0 1 200 80"/>
      <path class="t t-rouge" d="M160 160A40 40 0 0 1 200 120"/>
      ${robot(200, 100, 90)}
      <text class="petit bleu" x="124" y="100" text-anchor="end">roue gauche : 60</text>
      <text class="petit rouge" x="176" y="150">roue droite : 30</text>
      <text class="petit doux" x="140" y="195" text-anchor="middle">départ</text>`,
        },
        texte: "La roue gauche va deux fois plus vite : dans le même temps, elle parcourt deux fois plus de chemin. Elle passe par l'extérieur du virage, la roue droite par l'intérieur. Le robot tourne vers la droite : du côté de la roue la plus lente.",
      },
      {
        bouton: "Une roue en avant, l'autre en arrière",
        figure: {
          type: "dessin",
          vue: [320, 150],
          alt: "Le robot reste au même endroit. Une flèche vers l'avant longe sa roue gauche, une flèche vers l'arrière longe sa roue droite, et une flèche courbe au-dessus montre qu'il tourne sur lui-même.",
          svg: `
      <path class="t fin" d="M138 51.9A44 44 0 0 1 182 51.9M173.1 51.4L182 51.9L177.1 44.4"/>
      ${robot(160, 90)}
      <path class="t t-bleu" d="M128 106V74M123 81L128 74L133 81"/>
      <path class="t t-rouge" d="M192 74V106M187 99L192 106L197 99"/>
      <text class="petit bleu" x="118" y="94" text-anchor="end">avance à 50</text>
      <text class="petit rouge" x="202" y="94">recule à 50</text>
      <text class="petit doux" x="160" y="140" text-anchor="middle">il reste sur place</text>`,
        },
        texte: "La roue gauche avance à 50, la roue droite recule à 50. Le robot ne va nulle part : il pivote sur place. Il tourne sur lui-même, autour du point situé entre ses deux roues.",
      },
    ],
    defis: [
      {
        type: "cocher",
        consigne: "Coche les réglages avec lesquels le robot va tout droit.",
        elements: [
          { id: "a", texte: "Roue gauche 30, roue droite 30" },
          { id: "b", texte: "Roue gauche 50, roue droite 20" },
          { id: "c", texte: "Roue gauche 80, roue droite 80" },
          { id: "d", texte: "Roue gauche 40, roue droite 45" },
        ],
        bonnes: ["a", "c"],
        reussi: "Oui. Dès que les deux roues vont à la même vitesse, lentement ou vite, le robot va droit. Avec 40 et 45, il tourne doucement.",
        rate: "Pas tout à fait. Le robot va droit quand aucune roue ne prend de l'avance sur l'autre. Compare les deux nombres de chaque réglage.",
      },
      {
        type: "nombre",
        consigne: "Les deux roues vont à la même vitesse : le robot avance tout droit, de 15 cm chaque seconde. Les moteurs tournent pendant 4 secondes. De combien de centimètres le robot avance-t-il ?",
        attendu: 60,
        unite: "cm",
        reussi: "Oui : 4 × 15 = 60. Le robot avance de 60 cm.",
        rate: "Il avance de 15 cm pendant la première seconde, encore de 15 cm pendant la deuxième, et ainsi de suite.",
        indices: {
          "19": "Tu as ajouté 15 et 4. Le robot avance de 15 cm à chaque seconde, et il y a 4 secondes.",
          "15": "15 cm, c'est le chemin d'une seule seconde. Les moteurs tournent pendant 4 secondes.",
        },
      },
      {
        type: "choix",
        consigne: "Le robot avance vers un mur. Pour l'éviter, il doit tourner vers la gauche. Quel réglage choisis-tu ?",
        figure: {
          type: "dessin",
          vue: [320, 150],
          alt: "Le robot vu de dessus avance vers le haut. Devant lui, un mur barre le chemin.",
          svg: `
      <rect class="gris" x="70" y="18" width="180" height="12"/>
      <text class="petit doux" x="258" y="28">mur</text>
      <path class="d" d="M160 74V38"/>
      ${robot(160, 104)}`,
        },
        reponses: [
          { id: "a", texte: "Roue gauche 60, roue droite 20" },
          { id: "b", texte: "Roue gauche 20, roue droite 60" },
          { id: "c", texte: "Roue gauche 40, roue droite 40" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est le piège. La roue la plus rapide passe par l'extérieur du virage : avec la roue gauche à 60, le robot tourne vers la droite. Pour aller à gauche, c'est la roue droite qui doit aller plus vite.",
          b: "Oui. La roue droite va plus vite : elle passe par l'extérieur du virage, et le robot tourne du côté de la roue lente, vers la gauche.",
          c: "Avec la même vitesse des deux côtés, le robot va tout droit : il fonce dans le mur.",
        },
      },
    ],
    mots: [
      { mot: "Deux roues, deux moteurs", texte: "Le robot a deux roues et un moteur pour chacune. Pour le piloter, on règle la vitesse de chaque roue." },
      { mot: "Aller droit, tourner", texte: "Même vitesse des deux côtés : il va droit. Une roue plus rapide : il tourne, du côté de la roue la plus lente." },
      { mot: "Pivoter sur place", texte: "Une roue en avant, l'autre en arrière, à la même vitesse : le robot tourne sur lui-même sans avancer." },
    ],
  },
};
