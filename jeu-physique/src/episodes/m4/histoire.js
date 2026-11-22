/*
  ÉPISODE M4 — L'HISTOIRE ET SES SOURCES
  ======================================
  Règle du cadrage : aucune anecdote n'entre dans le jeu sans avoir été lue sur une source.
  Ce fichier garde, pour chaque fait de l'épisode, la source et le jour où elle a été lue.

  COMMENT CES FAITS ONT ÉTÉ LUS le 22 novembre 2026 : par une recherche en ligne, sur les
  extraits des pages citées plus bas, et non sur les pages entières.

  APOLLONIUS DE PERGE. Né à Perge, en Asie Mineure, vers 240 avant notre ère ; mort vers
  190. Ses contemporains l'appelaient « le grand géomètre ». Il a vécu un temps à
  Alexandrie. On sait très peu de chose de sa vie.

  LES CONIQUES. Huit livres. Les quatre premiers nous sont parvenus en grec ; les trois
  suivants, seulement dans une traduction arabe du IXe siècle ; le huitième est perdu.

  LES NOMS. Avant Apollonius, on disait « section du cône à angle droit », « à angle
  obtus », « à angle aigu ». Archimède emploie encore ces noms. Les mots parabole, ellipse
  et hyperbole viennent d'une méthode de la géométrie grecque, « l'application des aires »,
  qui a trois cas : l'application exacte (parabolê), avec un excès (huperbolê), avec un
  manque (elleipsis).
    QUI LES A DONNÉS ? La plupart des sources lues disent : Apollonius. Mais l'archive
    MacTutor rapporte qu'un historien, G. J. Toomer, a soutenu, d'après un texte de Dioclès
    retrouvé en arabe dans les années 1970, que « parabole » et « hyperbole » sont plus
    anciens qu'Apollonius.
    DÉSACCORD AVEC LE SCÉNARIO : LIGNE-MESURE.md (6.4) donne « probablement vrai, selon
    Toomer ». Ce que j'ai lu le 22 novembre va dans l'autre sens pour deux des trois noms.
    Le jeu dit donc : « on les attribue d'ordinaire à Apollonius ; un historien pense que
    deux d'entre eux sont plus anciens ». À VALIDER par Jérôme.

  MÉNECHME (vers 380-320 avant notre ère) : il aurait découvert ces courbes en cherchant
  à doubler un cube.

  LES ÉTYMOLOGIES ont été relevées le 19 novembre 2026 dans le Trésor de la langue
  française et le dictionnaire de l'Académie (LIGNE-MESURE.md, section 11).

  CE QUI N'EST PAS DANS L'ÉPISODE : Galilée et la parabole des projectiles (date à
  vérifier), les sphères de Dandelin (date à vérifier), les jonctions avec les épisodes de
  l'oscillateur (LIGNE-MESURE.md, 6.3).
*/

// Le lieu et la date, pour l'accroche. « vers » : la date n'est connue qu'à peu près.
export const LIEU = "Perge, puis Alexandrie";
export const DATE = "vers 200 avant notre ère";

// Les sources des faits de la première partie de l'épisode.
export const SOURCES = [
  {
    affirmation: "Apollonius naît à Perge vers 240 avant notre ère et meurt vers 190 ; ses contemporains l'appelaient « le grand géomètre ».",
    source: "Encyclopædia Britannica, « Apollonius of Perga »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "On sait très peu de chose de la vie d'Apollonius ; il a vécu un temps à Alexandrie.",
    source: "G. J. Toomer, « Apollonius of Perga », Dictionary of Scientific Biography (copie de l'archive MacTutor)",
    consulteLe: "22 novembre 2026"
  }
];

// Les pastilles : d'où viennent les mots de la trouvaille.
export const PASTILLES = [
  { terme: "Parabole", origine: "Du grec parabolê, « comparaison, rapprochement » ; de paraballein, « jeter le long de ». En géométrie depuis 1555 en français." },
  { terme: "Ellipse", origine: "Du grec elleipsis, « manque » ; de elleipein, « laisser de côté ». En géométrie depuis 1690 en français." },
  { terme: "Hyperbole", origine: "Du grec huperbolê, « action de lancer par-dessus, excès ». En mathématiques depuis 1637 en français, chez Descartes." }
];

// Pourquoi ces trois mots : la méthode grecque d'où ils viennent.
export const TROIS_MOTS = "Ces trois mots viennent d'une même méthode des géomètres grecs, qui comparait des aires : l'aire tombe juste (parabolê), elle dépasse (huperbolê), ou il en manque (elleipsis).";

// La carte du livre.
export const CONIQUES = {
  titre: "Les Coniques, d'Apollonius",
  texte: "Huit livres sur les courbes qu'on obtient en coupant un cône. Apollonius y coupe n'importe quel cône, penché ou non, et tire les trois courbes d'un même cône, comme ta lampe.",
  parvenus: "Les quatre premiers livres nous sont parvenus en grec. Les trois suivants ne sont connus que par une traduction arabe du IXe siècle. Le huitième est perdu."
};

// Les cartes « vrai ou faux ? ».
export const VRAI_OU_FAUX = [
  {
    id: "parole",
    affirmation: "« Parabole » et « parole » sont le même mot.",
    reponse: "vrai",
    verdict: "C'est vrai.",
    explication: "Les deux viennent du latin parabola, « comparaison », pris au grec parabolê. La parabole des récits compare ; celle des géomètres comparait deux aires. C'est la réponse à la question du début."
  },
  {
    id: "archimede",
    affirmation: "Archimède appelait déjà cette courbe « parabole ».",
    reponse: "faux",
    verdict: "C'est faux.",
    explication: "Archimède, plus âgé qu'Apollonius, dit encore « section du cône à angle droit ». Les anciens noms décrivaient le cône qu'on coupait, pas la courbe."
  }
];

export const BONUS = {
  titre: "Bonus : qui a donné ces noms ?",
  texte: "On les attribue d'ordinaire à Apollonius. Mais un historien, G. J. Toomer, a soutenu, d'après un texte grec retrouvé en arabe, que « parabole » et « hyperbole » sont plus anciens que lui. La question reste ouverte.",
  suite: "Les courbes, elles, sont plus vieilles que leurs noms : Ménechme les aurait trouvées plus d'un siècle avant, en cherchant à construire un cube deux fois plus gros qu'un autre."
};

// Les sources de la carte souvenir.
export const SOURCES_DE_LA_CARTE = [
  {
    affirmation: "Les Coniques comptent huit livres : I à IV conservés en grec, V à VII dans une traduction arabe du IXe siècle, le VIII perdu.",
    source: "Encyclopædia Britannica, « Apollonius of Perga »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Avant Apollonius, on coupait des cônes droits ; lui coupe des cônes quelconques, et reconnaît les trois courbes dans un même cône.",
    source: "Encyclopædia Britannica, « Apollonius of Perga » (édition pour les élèves)",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Avant Apollonius, les trois courbes s'appelaient « section du cône à angle droit, obtus, aigu » ; Archimède emploie encore ces noms.",
    source: "G. J. Toomer, « Apollonius of Perga », Dictionary of Scientific Biography (copie de l'archive MacTutor)",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Les trois noms viennent de l'application des aires : exacte, avec excès, avec manque.",
    source: "T. L. Heath, texte sur les mathématiques grecques reproduit sur ellopos.net",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Selon G. J. Toomer, « parabole » et « hyperbole » seraient plus anciens qu'Apollonius.",
    source: "Archive MacTutor, université de St Andrews, « Menaechmus »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Ménechme (vers 380-320 avant notre ère) aurait découvert ces courbes en cherchant à doubler le cube.",
    source: "Archive MacTutor, « Menaechmus » ; Encyclopædia Britannica, « Menaechmus »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "« Parabole » et « parole » viennent du même mot latin ; les étymologies de parabole, ellipse et hyperbole.",
    source: "Trésor de la langue française et dictionnaire de l'Académie (CNRTL), relevé du 19 novembre 2026 (LIGNE-MESURE.md, section 11)",
    consulteLe: "19 novembre 2026"
  }
];
