/*
  ÉPISODE V1 — LA DÉCLARATION DU CONCEPTEUR
  =========================================
  Ligne de la vague (les ondes mécaniques), premier épisode : « Deux horloges qui
  s'accordent ». Le scénario est dans LIGNES-VAGUE-FEU-SCENARIOS.md, section 3 (et
  LIGNE-ONDES.md, section 6). Ce fichier réunit tout ce que le concepteur a choisi : les
  nombres, les questions, les phrases « ce qu'on admet », et l'origine de chaque valeur.
  Changer un réglage de l'épisode, c'est changer une ligne ici.

  LE MONTAGE (voir src/lib/couplage.js). Deux masses de 100 g sur la table sans frottement
  de l'épisode 5. Chacune tient à son mur par le ressort de 4 N/m. Un petit ressort de
  0,5 N/m les relie.

  LES UNITÉS. À l'écran, les écarts sont en CENTIMÈTRES et les énergies en MILLIJOULES ;
  la bibliothèque calcule en mètres et en joules. Les deux fonctions « enMetres » et
  « situationALInstant » font le passage.

  LES MOTS. Les noms des notions (couplage, battements, en phase, en opposition) attendent
  la trouvaille. Avant, on dit « le petit ressort », « du même côté », « en sens opposés »,
  « le mouvement passe d'une masse à l'autre ».

  LES ORIGINES DES VALEURS :
    - ADMISES   : la masse, les raideurs (ce sont les objets du jeu) ;
    - LUES      : les durées (au chronomètre, ou sur le graphique des énergies) ;
    - CALCULÉES : les périodes (durée ÷ 10), les forces, les énergies, les fréquences.
*/
import { creerValeurLue, creerValeurAdmise, creerValeurCalculee } from "../../lib/valeurs.js";
import { etatALInstant, energies, periodeEnsemble, periodeOpposee, dureeDuPassage, frequence } from "../../lib/couplage.js";

// ---- Le montage ----------------------------------------------------------------------------
export const MASSE = 0.1;                 // en kilogrammes : la masse de 100 g
export const RAIDEUR = 4;                 // en newtons par mètre : le ressort des épisodes précédents
export const LIEN = 0.5;                  // en newtons par mètre : le petit ressort
export const MONTAGE = { masse: MASSE, raideur: RAIDEUR, lien: LIEN };
// Le même montage avant qu'on accroche le petit ressort (étape « dispositif »).
export const MONTAGE_SANS_LIEN = { masse: MASSE, raideur: RAIDEUR, lien: 0 };
// Le montage du défi : un petit ressort deux fois plus raide.
export const LIEN_DU_DEFI = 1;
export const MONTAGE_DU_DEFI = { masse: MASSE, raideur: RAIDEUR, lien: LIEN_DU_DEFI };

// ---- Les écarts que le doigt peut donner ---------------------------------------------------
export const ECART_MAX = 2;               // en centimètres : on n'écarte pas une masse de plus de 2 cm
export const PAS_DE_L_ECART = 0.5;        // la masse se pose par demi-centimètres
export const ECART_DU_LACHER = 2;         // l'écart du pari, en centimètres

// Pose une masse au demi-centimètre le plus proche, sans dépasser les bornes.
export function calerLEcart(centimetres) {
  const arrondi = Math.round(centimetres / PAS_DE_L_ECART) * PAS_DE_L_ECART;
  // « arrondi + 0 » change un éventuel « moins zéro » en zéro (il s'afficherait « -0 »).
  return Math.min(ECART_MAX, Math.max(-ECART_MAX, arrondi)) + 0;
}

// Des centimètres aux mètres.
export function enMetres(centimetres) {
  return centimetres / 100;
}

// Où en est le montage, « temps » secondes après le lâcher ? Tout est rendu dans les
// unités de l'écran : les écarts en centimètres, les énergies en millijoules.
//   depart  : { gauche, droite }, les écarts au lâcher, en centimètres.
// Rend { gauche, droite, energies: { gauche, lien, droite, total } }.
export function situationALInstant(temps, depart, montage) {
  const etat = etatALInstant(temps, { gauche: enMetres(depart.gauche), droite: enMetres(depart.droite) }, montage);
  const parts = energies(etat, montage);
  return {
    gauche: etat.gauche * 100,
    droite: etat.droite * 100,
    energies: { gauche: parts.gauche * 1000, lien: parts.lien * 1000, droite: parts.droite * 1000, total: parts.total * 1000 }
  };
}

// ---- Les durées des animations, en secondes ------------------------------------------------
export const DUREE_DE_L_ACCROCHE = 1.6;   // l'accroche s'arrête tôt : elle ne doit pas répondre au pari
export const DUREE_DU_DISPOSITIF = 3;     // trois allers-retours d'une masse seule
export const DUREE_DE_L_ECHANGE = 9;      // un peu plus que l'aller et le retour du mouvement (8,4 s)
export const DUREE_D_UN_ESSAI = 5;        // un essai de lâcher, dans la recherche des deux façons
export const ALLERS_RETOURS = 10;         // le chronomètre compte dix allers-retours

// Les instants remarquables du lâcher du pari.
export const DUREE_DU_PASSAGE = dureeDuPassage(MONTAGE);          // 4,2 s : tout est à droite
export const DUREE_DU_RETOUR = 2 * DUREE_DU_PASSAGE;              // 8,4 s : tout est revenu
// Les mêmes pour le montage du défi.
export const DUREE_DU_PASSAGE_DU_DEFI = dureeDuPassage(MONTAGE_DU_DEFI);    // 2,2 s
export const DUREE_DE_L_ESSAI_DU_DEFI = 4.8;                      // un peu plus que l'aller et le retour (4,4 s)

// ---- Étape 1 : l'accroche ------------------------------------------------------------------
export const REPONSES_DE_L_ACCROCHE = [
  { id: "air", texte: "L'air, que les balanciers remuent" },
  { id: "barre", texte: "La barre qui porte les deux horloges" },
  { id: "hasard", texte: "Rien : c'est un hasard" }
];
export const ADMIS_DE_L_ACCROCHE = [
  "Les horloges de Huygens sont remplacées ici par deux masses sur une table, et la barre par un petit ressort : c'est le même problème, avec les objets que tu connais.",
  "L'animation s'arrête au bout d'un instant : la suite fait l'objet d'un pari."
];

// ---- Étape 2 : le dispositif ---------------------------------------------------------------
export const ADMIS_DU_DISPOSITIF = [
  "Ici, pas de frottement : la table est parfaitement lisse, comme dans l'épisode 5.",
  "Les ressorts ne pèsent rien, et les mouvements restent petits : 2 cm au plus."
];

// ---- Étape 3 : l'échauffement --------------------------------------------------------------
// Trois questions, au format du composant partagé src/composants/Echauffement.svelte.
export const QUESTIONS_D_ECHAUFFEMENT = [
  {
    // Question qui sème l'idée : une moitié de ressort est deux fois plus raide.
    situation: "Un ressort s'allonge de 10 cm quand on y suspend une masse. On le coupe en deux moitiés égales, et on suspend la même masse à l'une des moitiés.",
    demande: "De combien cette moitié s'allonge-t-elle ?",
    bonne: "5",
    reponses: [
      { id: "10", texte: "10 cm", commentaire: "Dans le ressort entier, chaque moitié prenait sa part de l'allongement : 5 cm chacune. Seule, une moitié ne s'allonge que de sa part." },
      { id: "20", texte: "20 cm", commentaire: "Un ressort plus court s'allonge moins, pas plus. Dans le ressort entier, chaque moitié s'allongeait de 5 cm." },
      { id: "5", texte: "5 cm", commentaire: "Oui. Dans le ressort entier, chaque moitié s'allongeait déjà de 5 cm sous cette force. Une moitié de ressort est donc deux fois plus raide que le ressort entier. Garde cette idée." }
    ]
  },
  {
    situation: "Une masse de 100 g oscille au bout du ressort de 4 N/m : un aller-retour dure 0,99 s. On remplace ce ressort par un ressort plus raide.",
    demande: "L'aller-retour dure-t-il plus longtemps, ou moins longtemps ?",
    bonne: "moins",
    reponses: [
      { id: "plus", texte: "Plus longtemps", commentaire: "Un ressort plus raide ramène la masse plus fort : elle fait demi-tour plus tôt. Regarde la formule de l'épisode 3b : la raideur est sous la barre de fraction." },
      { id: "pareil", texte: "Autant", commentaire: "La durée dépend de la raideur : c'était la trouvaille de l'épisode 3b. Un ressort plus raide ramène la masse plus fort." },
      { id: "moins", texte: "Moins longtemps", commentaire: "Oui : un ressort plus raide ramène la masse plus fort, elle fait demi-tour plus tôt. Dans la formule de l'épisode 3b, la raideur est sous la barre de fraction." }
    ]
  },
  {
    situation: "On pousse quelqu'un sur une balançoire, par petites poussées.",
    demande: "Quand faut-il pousser pour qu'il monte de plus en plus haut ?",
    bonne: "rythme",
    reponses: [
      { id: "souvent", texte: "Le plus souvent possible", commentaire: "Une poussée donnée quand la balançoire revient vers toi la freine. Il faut attendre le bon moment de chaque aller-retour." },
      { id: "rythme", texte: "Une fois par aller-retour, au rythme de la balançoire", commentaire: "Oui. De petites poussées données au bon rythme s'ajoutent. Un petit ressort qui tire au rythme d'une masse peut donc lui donner beaucoup de mouvement." },
      { id: "hasard", texte: "N'importe quand", commentaire: "Au hasard, une poussée sur deux freinerait la balançoire. Il faut pousser au même moment de chaque aller-retour." }
    ]
  }
];

// ---- Étape 4 : le pari ---------------------------------------------------------------------
export const REPONSES_DU_PARI = [
  { id: "immobile", texte: "Elle reste immobile" },
  { id: "tremble", texte: "Elle se met à trembler un peu" },
  { id: "tout", texte: "Elle finit par prendre tout le mouvement" }
];
export const RAPPEL_DU_PARI = {
  immobile: "Ton pari : la masse de droite reste immobile. L'expérience dit autre chose : elle a pris tout le mouvement.",
  tremble: "Ton pari : la masse de droite tremble un peu. Elle a fait bien plus : elle a pris tout le mouvement.",
  tout: "Ton pari : la masse de droite finit par prendre tout le mouvement. C'est ce que montre l'expérience."
};

// ---- Étape 5 : le mouvement qui passe ------------------------------------------------------
// Une question sur le graphique des énergies, au format des questions d'échauffement.
export const QUESTION_DU_PASSAGE = {
  demande: "À quel instant la masse de gauche a-t-elle donné tout son mouvement ?",
  bonne: "4,2",
  reponses: [
    { id: "2,1", texte: "2,1 s", commentaire: "À 2,1 s, les deux courbes se croisent : les deux masses ont alors autant d'énergie l'une que l'autre. Cherche l'instant où la courbe de gauche touche le bas." },
    { id: "4,2", texte: "4,2 s", commentaire: "Oui : à 4,2 s, la courbe de gauche touche le bas, celle de droite est tout en haut. Ensuite le mouvement fait demi-tour : à 8,4 s, il est revenu à gauche." },
    { id: "8,4", texte: "8,4 s", commentaire: "À 8,4 s, le mouvement est revenu à gauche : la courbe de gauche est de nouveau en haut. Cherche l'instant où elle touche le bas." }
  ]
};
export const ADMIS_DE_L_ECHANGE = [
  "L'énergie d'une masse compte son mouvement et l'étirement de son ressort, comme les deux jauges de l'épisode 5.",
  "Le petit ressort garde lui aussi un peu d'énergie quand il est étiré : au plus 0,10 mJ sur 0,90.",
  "À 4,2 s, il reste à la masse de gauche 3 millièmes de l'énergie : le jeu dit « tout le mouvement est passé »."
];

// ---- Étape 6 : les deux lâchers où rien ne s'échange ---------------------------------------
// Ce que l'écran dit après chaque essai, selon la sorte du lâcher (voir sorteDeLacher).
export const CONSTATS_DES_ESSAIS = {
  melange: "Le mouvement passe d'une masse à l'autre : regarde la jauge. Cherche un lâcher où chaque masse garde le sien.",
  ensemble: "Rien ne s'échange : les deux masses vont du même côté, et le petit ressort n'est jamais étiré. Le chronomètre compte dix allers-retours.",
  oppose: "Rien ne s'échange : les deux masses vont en sens opposés, du même écart. Le chronomètre compte dix allers-retours."
};
export const ADMIS_DES_ESSAIS = [
  "C'est l'application qui chronomètre, au centième de seconde.",
  "Les masses se posent par demi-centimètres : cela aide à trouver deux écarts égaux."
];

// ---- Étape 7 : les flèches -----------------------------------------------------------------
// Trois situations à l'arrêt. Pour chacune : les écarts des deux masses (en centimètres),
// une question, et ce que le dessin montre une fois la bonne réponse trouvée.
export const QUESTIONS_DES_FLECHES = [
  {
    id: "meme",
    depart: { gauche: 2, droite: 2 },
    situation: "Les deux masses sont à 2 cm de leur repos, du même côté. Chaque grand ressort tire sa masse vers son repos : 4 N/m sur 2 cm, soit 0,08 N.",
    demande: "Et le petit ressort : quelle force exerce-t-il ?",
    bonne: "nulle",
    reponses: [
      { id: "droite", texte: "Il les tire vers la droite", commentaire: "Le petit ressort ne tire que s'il est étiré. Compare sa longueur à celle qu'il a au repos : les deux masses ont avancé du même écart." },
      { id: "nulle", texte: "Aucune : il n'est ni étiré ni comprimé", commentaire: "Oui. Les deux masses ont avancé du même écart : le petit ressort a gardé sa longueur. Chaque masse ne sent que son grand ressort, comme si elle était seule. Voilà pourquoi l'aller-retour dure 0,993 s." },
      { id: "gauche", texte: "Il les tire vers la gauche", commentaire: "Le petit ressort ne tire que s'il est étiré. Compare sa longueur à celle qu'il a au repos : les deux masses ont avancé du même écart." }
    ]
  },
  {
    id: "oppose",
    depart: { gauche: -2, droite: 2 },
    situation: "Les deux masses sont écartées l'une de l'autre, de 2 cm chacune. Chaque grand ressort pousse sa masse vers son repos : 0,08 N. Le petit ressort, lui, est étiré de 4 cm.",
    demande: "Avec quelle force le petit ressort (0,5 N/m) tire-t-il chaque masse ?",
    bonne: "0,02",
    reponses: [
      { id: "0,01", texte: "0,01 N", commentaire: "0,01 N, ce serait pour 2 cm d'étirement. Or chaque masse s'est écartée de 2 cm : le petit ressort est étiré de 4 cm." },
      { id: "0,02", texte: "0,02 N", commentaire: "Oui : 0,5 N/m sur 0,04 m, soit 0,02 N. Chaque masse est donc ramenée par 0,08 + 0,02 = 0,10 N." },
      { id: "0,04", texte: "0,04 N", commentaire: "0,04, c'est l'étirement en mètres. La force est la raideur multipliée par l'étirement : 0,5 × 0,04." }
    ]
  },
  {
    id: "raideur",
    depart: { gauche: -2, droite: 2 },
    situation: "En sens opposés, une masse écartée de 2 cm est ramenée par 0,10 N. Tout se passe comme si elle tenait à un seul ressort.",
    demande: "Quelle serait la raideur de ce ressort ?",
    bonne: "5",
    reponses: [
      { id: "4,5", texte: "4,5 N/m", commentaire: "4,5 N/m, c'est 4 + 0,5. Mais calcule : 0,10 N pour 0,02 m. Le petit ressort compte pour plus que 0,5 N/m, parce qu'il s'étire de deux fois l'écart de la masse." },
      { id: "5", texte: "5 N/m", commentaire: "Oui : 0,10 N ÷ 0,02 m = 5 N/m. Le milieu du petit ressort ne bouge pas : chaque masse n'en sent qu'une moitié, et une moitié de ressort est deux fois plus raide. 4 + 2 × 0,5 = 5." },
      { id: "6", texte: "6 N/m", commentaire: "Calcule : 0,10 N pour 0,02 m. La moitié du petit ressort que sent chaque masse vaut 1 N/m, pas 2." }
    ]
  }
];
// Combien de points de dessin vaut un newton, pour la longueur des flèches.
export const POINTS_PAR_NEWTON = 450;

// ---- Étape 8 : la formule ------------------------------------------------------------------
// Par quoi remplacer k dans la formule de l'épisode 3b ? Trois propositions. Pour chacune :
// son écriture, et la raideur telle que Giac la reçoit (avec ses unités).
export const REMPLACEMENTS = [
  { id: "k+k'", texte: "k + k'", latex: "k + k'", giac: "(4_(N/m))+(0.5_(N/m))" },
  { id: "k+2k'", texte: "k + 2k'", latex: "k + 2k'", giac: "(4_(N/m))+2*(0.5_(N/m))" },
  { id: "2k+k'", texte: "2k + k'", latex: "2k + k'", giac: "2*(4_(N/m))+(0.5_(N/m))" }
];
export const BON_REMPLACEMENT = "k+2k'";
// La commande envoyée à Giac pour calculer la période avec une raideur donnée, en secondes.
export function expressionDeLaPeriode(raideurPourGiac) {
  return "2*pi*sqrt((100_g)/(" + raideurPourGiac + "))";
}
export const ADMIS_DE_LA_FORMULE = [
  "La formule de la période vient de l'épisode 3b ; elle n'est pas redémontrée ici.",
  "Giac calcule avec les unités : si elles ne donnaient pas des secondes, il refuserait."
];

// ---- Étape 9 : le défi ---------------------------------------------------------------------
export const QUESTION_DU_RETOUR = {
  demande: "Au bout de combien de temps la plus rapide a-t-elle pris un aller-retour entier d'avance ?",
  bonne: "8,4",
  reponses: [
    { id: "0,12", texte: "0,12 s", commentaire: "0,1188, c'est l'avance prise en une seconde : une petite part d'aller-retour. Il faut bien plus d'une seconde pour en accumuler un entier." },
    { id: "4,2", texte: "4,2 s", commentaire: "En 4,2 s, l'avance vaut 4,2 × 0,1188 : un demi-aller-retour. C'est l'instant où tout le mouvement est à droite. Pour un aller-retour entier, il faut le double." },
    { id: "8,4", texte: "8,4 s", commentaire: "Oui : 1 ÷ 0,1188 = 8,4 s. C'est la durée que tu as lue sur le graphique : le mouvement va à droite et revient à gauche en 8,4 s." }
  ]
};
export const REPONSES_DU_PARI_DU_DEFI = [
  { id: "vite", texte: "Plus vite" },
  { id: "pareil", texte: "Aussi vite" },
  { id: "lent", texte: "Moins vite" }
];
export const RAPPEL_DU_PARI_DU_DEFI = {
  vite: "Ton pari : plus vite. C'est ce que dit le calcul, et ce que montre l'essai.",
  pareil: "Ton pari : aussi vite. Le calcul et l'essai disent autre chose : presque deux fois plus vite.",
  lent: "Ton pari : moins vite. Le calcul et l'essai disent le contraire : presque deux fois plus vite."
};
export const TEXTE_CHEZ_SOI = "Chez toi : tends une ficelle entre deux dossiers de chaises. Accroches-y deux pendules de même longueur, par exemple deux clés au bout de deux ficelles. Lance l'un des deux, et regarde l'autre.";

// ---- Étape 12 : la porte -------------------------------------------------------------------
export const REPONSES_DE_LA_PORTE = [
  { id: "pres", texte: "Le mouvement reste près de la première" },
  { id: "proche", texte: "Il passe de proche en proche, jusqu'au bout" },
  { id: "toutes", texte: "Toutes se mettent à bouger en même temps" }
];

// ---- Les valeurs, avec leur origine --------------------------------------------------------
// Chaque fonction fabrique une valeur à afficher. Le joueur peut la toucher pour lire d'où
// elle vient (règle du cadrage : « toute valeur affichée a une origine »).

export function creerMasse() {
  return creerValeurAdmise({
    symbole: "m", nom: "masse de chaque masse", nombre: 100, unite: "g",
    detail: "C'est la masse de 100 g des épisodes précédents."
  });
}
export function creerRaideur() {
  return creerValeurAdmise({
    symbole: "k", nom: "raideur de chaque grand ressort", nombre: RAIDEUR, unite: "N/m",
    detail: "C'est le ressort de 4 N/m des épisodes précédents."
  });
}
// La raideur d'un petit ressort : 0,5 N/m dans l'épisode, 1 N/m dans le défi.
export function creerLien(raideurDuLien = LIEN) {
  return creerValeurAdmise({
    symbole: "k'", nom: "raideur du petit ressort", nombre: raideurDuLien, unite: "N/m", decimales: 1,
    detail: "Le petit ressort qui relie les deux masses : un choix du jeu."
  });
}

// La durée du passage du mouvement d'une masse à l'autre, lue sur le graphique des énergies.
export function creerDureeDuPassage(secondes) {
  return creerValeurLue({
    symbole: "t", nom: "durée du passage du mouvement à droite", nombre: Math.round(secondes * 10) / 10, unite: "s", decimales: 1,
    detail: "Lue sur le graphique : l'instant où l'énergie de la masse de gauche touche le bas."
  });
}

// La durée de dix allers-retours, lue au chronomètre.
//   sorte : "ensemble" (du même côté) ou "oppose" (en sens opposés).
export function creerDureeDeDix(sorte, secondes) {
  return creerValeurLue({
    symbole: sorte === "ensemble" ? "10\\,T_1" : "10\\,T_2",
    nom: "durée de dix allers-retours, " + (sorte === "ensemble" ? "du même côté" : "en sens opposés"),
    nombre: Math.round(secondes * 100) / 100, unite: "s", decimales: 2,
    detail: "Lue au chronomètre de l'application, au centième de seconde."
  });
}

// La durée d'un aller-retour : la durée de dix, divisée par dix.
export function creerPeriode(sorte, dureeDeDix) {
  return creerValeurCalculee({
    symbole: sorte === "ensemble" ? "T_1" : "T_2",
    nom: "durée d'un aller-retour, " + (sorte === "ensemble" ? "du même côté" : "en sens opposés"),
    nombre: Math.round(dureeDeDix.nombre * 100) / 1000, unite: "s", decimales: 3,
    operation: "durée de dix allers-retours ÷ 10",
    parents: [dureeDeDix]
  });
}

// Une force : une raideur multipliée par un étirement.
//   symbole : son écriture ; nom : ce qu'elle est ; newtons : sa valeur ; parents : d'où elle vient.
export function creerForce(symbole, nom, newtons, operation, parents) {
  return creerValeurCalculee({
    symbole: symbole, nom: nom, nombre: Math.round(newtons * 100) / 100, unite: "N", decimales: 2,
    operation: operation, parents: parents
  });
}

// La raideur que sent une masse en sens opposés : la force qui la ramène, divisée par son écart.
//   force : la valeur de la force totale (0,10 N), dont celle-ci est calculée.
export function creerRaideurSentie(force) {
  return creerValeurCalculee({
    symbole: "k + 2k'", nom: "raideur sentie par une masse, en sens opposés", nombre: 5, unite: "N/m",
    operation: "force qui ramène la masse ÷ écart : 0,10 N ÷ 0,02 m",
    parents: [force]
  });
}

// L'énergie totale du montage, calculée par l'application à partir du lâcher.
export function creerEnergieTotale(millijoules) {
  return creerValeurCalculee({
    symbole: "E", nom: "énergie totale du montage", nombre: Math.round(millijoules * 100) / 100, unite: "mJ", decimales: 2,
    operation: "énergie des deux masses et des trois ressorts, calculée par l'application à chaque image",
    parents: [creerMasse(), creerRaideur(), creerLien()]
  });
}

// Une période calculée par la formule (Giac), pour la comparer à celle du chronomètre.
//   sousLaBarre   : ce qu'on a mis à la place de k, écrit en texte : "k", "k + 2k'"…
//   raideurDuLien : la raideur du petit ressort utilisée, ou null s'il ne compte pas.
export function creerPeriodeParFormule(secondes, sousLaBarre, raideurDuLien) {
  const parents = [creerMasse(), creerRaideur()];
  if (raideurDuLien !== null) { parents.push(creerLien(raideurDuLien)); }
  return creerValeurCalculee({
    symbole: "T", nom: "durée d'un aller-retour donnée par la formule", nombre: Math.round(secondes * 1000) / 1000, unite: "s", decimales: 3,
    operation: "2π × racine de m ÷ (" + sousLaBarre + "), calculé par Giac avec les unités",
    parents: parents
  });
}

// Une fréquence : le nombre d'allers-retours par seconde, 1 ÷ la durée d'un aller-retour.
// Elle est calculée à partir de la durée que donne la formule, et écrite avec quatre
// décimales : c'est ce qu'il faut pour que la différence de deux fréquences ait un sens.
//   symbole : "f_1" (du même côté) ou "f_2" (en sens opposés) ;
//   hertz   : sa valeur ; raideurDuLien : null si le petit ressort ne compte pas.
export function creerFrequence(symbole, hertz, raideurDuLien) {
  const parents = [creerMasse(), creerRaideur()];
  if (raideurDuLien !== null) { parents.push(creerLien(raideurDuLien)); }
  return creerValeurCalculee({
    symbole: symbole, nom: "nombre d'allers-retours par seconde", nombre: Math.round(hertz * 10000) / 10000, unite: "Hz", decimales: 4,
    operation: "1 ÷ durée d'un aller-retour, la durée étant celle de la formule",
    parents: parents
  });
}

// L'écart de deux fréquences : de combien la façon rapide prend d'avance chaque seconde.
export function creerEcartDesFrequences(rapide, lente) {
  return creerValeurCalculee({
    symbole: "f_2 - f_1", nom: "avance prise chaque seconde par la façon la plus rapide",
    nombre: Math.round((rapide.nombre - lente.nombre) * 10000) / 10000, unite: "Hz", decimales: 4,
    operation: "différence des deux nombres d'allers-retours par seconde",
    parents: [rapide, lente]
  });
}

// La durée du va-et-vient du mouvement : le temps de prendre un aller-retour entier d'avance.
export function creerDureeDuVaEtVient(ecart) {
  return creerValeurCalculee({
    symbole: "t", nom: "durée de l'aller et du retour du mouvement", nombre: Math.round(100 / ecart.nombre) / 100, unite: "s", decimales: 2,
    operation: "1 ÷ avance prise chaque seconde",
    parents: [ecart]
  });
}

// Les deux périodes que le chronomètre doit donner (pour les textes et pour les tests).
export const PERIODE_ENSEMBLE = periodeEnsemble(MONTAGE);       // 0,993 s
export const PERIODE_OPPOSEE = periodeOpposee(MONTAGE);         // 0,889 s
// Les nombres d'allers-retours par seconde des deux façons d'osciller (pour le défi).
export const FREQUENCE_ENSEMBLE = frequence(PERIODE_ENSEMBLE);          // 1,0066 Hz
export const FREQUENCE_OPPOSEE = frequence(PERIODE_OPPOSEE);            // 1,1254 Hz
export const FREQUENCE_OPPOSEE_DU_DEFI = frequence(periodeOpposee(MONTAGE_DU_DEFI));   // 1,2328 Hz
