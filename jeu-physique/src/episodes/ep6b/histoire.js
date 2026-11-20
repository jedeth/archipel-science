/*
  ÉPISODE 6b — L'HISTOIRE ET SES SOURCES
  ======================================
  SOURCE DE PREMIÈRE MAIN : Galilée, Discorsi e dimostrazioni matematiche intorno a due nuove
  scienze (Leyde, Elzevier, 1638), troisième journée, le pendule au clou (trad. Crew et de
  Salvio, Dover, p. 170-171). La figure de la carte est celle du livre (domaine public).
  Vérifié le 20 novembre 2026 : en 1638, Galilée est « devenu totalement aveugle » (Museo
  Galileo) ; il est assigné à résidence près d'Arcetri, sur les collines de Florence, depuis
  sa condamnation de juin 1633 (Stanford Encyclopedia of Philosophy).
*/

export const ANNEE = 1638;

export const PASTILLES = [
  {
    terme: "potentielle",
    type: 2,
    origine:
      "Rappel de l'épisode 5a : du latin « potentialis », de « potentia », la puissance. Une " +
      "énergie en puissance, qui attend : ici, rangée dans la hauteur. Ne pas la prendre au " +
      "pied de la lettre : ce n'est pas « pas encore de l'énergie », c'est de l'énergie que " +
      "la position garde."
  }
];

export const CLOU = {
  citation:
    "« Imagine que cette page soit un mur vertical, avec un clou planté dedans ; à ce clou " +
    "pend une balle de plomb d'une once ou deux, au bout d'un fil fin de quatre à six pieds. " +
    "[…] Lâchée, la balle remonte jusqu'à presque atteindre l'horizontale CD, un léger manque " +
    "venant de la résistance de l'air et du fil. […] Avec le clou, la montée de la balle " +
    "s'achève toujours exactement sur la ligne CD. Mais si le clou est si bas que le reste du " +
    "fil ne peut atteindre la hauteur de CD, alors le fil saute par-dessus le clou et " +
    "s'enroule autour. »",
  idee:
    "Galilée s'en sert pour rendre plausible une idée qu'il ne sait pas démontrer : la vitesse " +
    "acquise en descendant ne dépend que de la hauteur, pas du chemin. C'est ta formule, " +
    "v = √(2 g h) : pas de chemin dedans, seulement h."
};

export const VRAI_OU_LEGENDE = {
  affirmation: "La balle remonte exactement jusqu'à la ligne CD.",
  reponse: "presque",
  explication:
    "Sans clou, Galilée lui-même écrit « presque » : l'air et le fil freinent la balle. Avec " +
    "les clous, il écrit « exactement », un peu vite. Le jeu le fait, parce qu'il n'a ni air " +
    "ni frottement ; un vrai pendule perd un peu à chaque aller-retour, et ce qui manque est " +
    "parti en chaleur : une autre porte. Autre surprise : sur sa propre figure, le clou F est " +
    "planté sous la ligne. Un vrai fil s'y détendrait avant d'arriver en I, et la balle " +
    "quitterait son arc. La figure est plus belle que l'expérience.",
  commentaires: {
    vrai: "Pas tout à fait.",
    presque: "Presque, en effet.",
    legende: "Pas une légende : l'expérience marche, presque."
  }
};

export const SOURCES = [
  {
    affirmation: "Le pendule au clou, la ligne CD, le fil qui s'enroule autour du clou trop bas.",
    source: "Galilée, Discorsi (Leyde, 1638), 3e journée ; trad. Crew et de Salvio (Dover, p. 170-171), textes en ligne de l'université de Virginie et de Simon Fraser University",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "Galilée totalement aveugle en 1638 ; le livre paraît à Leyde, chez Elzevier ; assigné à résidence depuis sa condamnation de 1633 (à Sienne, puis à Arcetri, près de Florence, à partir de la fin de 1633).",
    source: "Museo Galileo, « The last light (1634-1642) » ; Stanford Encyclopedia of Philosophy, « Galileo Galilei »",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "La figure de la carte.",
    source: "Galilée, Discorsi, 1638 ; Wikimedia Commons, « Pendolointerrotto.png », domaine public (voir CREDITS-IMAGES.md)",
    consulteLe: "20 novembre 2026"
  }
];
