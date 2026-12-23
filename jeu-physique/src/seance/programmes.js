/*
  LES PROGRAMMES DE « MA SÉANCE » : CE QUE CHAQUE CLASSE S'ENTRAÎNE À FAIRE
  =========================================================================
  La séance commune (20 décembre 2026, journal/2026-12-20-seance-commune.md). « Ma séance » ne
  connaissait que les neuf gabarits de vecteurs de seconde. Jérôme veut le même écran pour Côme (2nde),
  Saul (4e) et Lélio (CE2), et une séance à leur niveau : chaque classe a donc son PROGRAMME, une liste
  de gabarits, que l'engin de la séance (seance.js) tire comme il tirait les vecteurs.

  UN PROGRAMME
    cle          son nom, pour toujours (« vecteurs ») : il est écrit dans le journal (« seance-finie ») ;
    nom          ce qu'il entraîne, pour l'élève et pour le parent (« les vecteurs ») ;
    classes      les classes qu'il sert, telles que l'appli les écrit (« 2nde », « 4e », « CE2 ») ;
    competences  les identifiants de ses gabarits, dans l'ordre où on les apprend. Une compétence porte
                 le nom de son gabarit et ne change jamais de nom : la progression de l'enfant la range
                 sous ce nom, avec celles de l'appli, et la page du parent la lit.

  PLUSIEURS PROGRAMMES PAR CLASSE (22 décembre 2026, V2-E·a : l'entraînement de physique). La 2nde
  s'entraîne aux vecteurs ET à la physique : une classe peut être servie par plusieurs programmes,
  dans l'ordre de PROGRAMMES (programmesDeLaClasse). « Aujourd'hui » choisit chaque jour celui qui a
  le plus besoin d'être travaillé (programmeDuJour, dans aujourdhui.js) ; « Ma séance » ouverte sans
  programme désigné mêle ceux de la classe en une seule séance (melangeDesProgrammes).
    selonLesDecouvertes  vrai pour un programme dont un gabarit ne se propose qu'une fois sa notion
                 découverte (le pont découverte → entraînement, gabaritsEntrainables dans
                 aujourdhui.js) ; faux pour les programmes d'avant, qui ne changent pas.

  QUI REÇOIT QUOI
    - une classe servie par des programmes : ces programmes (le premier, pour ce qui n'en veut qu'un) ;
    - une classe connue d'avant la 2nde, sans programme : rien (la séance du jour se fait sans
      entraînement) ; c'était déjà la règle de la tranche E2 : pas de vecteurs avant la 2nde ;
    - une classe inconnue, ou pas de classe : les vecteurs, comme avant (on ne devine pas).

  Logique pure, vérifiée par programmes.test.js.
*/
import { GABARIT_VECTEUR } from "../olympiade/vecteurs.js";
import { GABARIT_QUATRIEME } from "../olympiade/quatrieme.js";
import { GABARIT_CE2 } from "../olympiade/ce2.js";
import { GABARIT_PHYSIQUE_SECONDE } from "../olympiade/physique-seconde.js";
import { GABARIT_LITTERAL_SECONDE } from "../olympiade/litteral-seconde.js";
import { CHAPITRES_DU_MOMENT, chapitreEnCeMoment, chapitresVus } from "../../../commun/chapitres-du-moment.js";

// Un programme figé : ni lui, ni ses listes ne peuvent changer, même par erreur.
// « pave » : le jeu de touches de l'écran, « nombres-exacts » (√, a/b, aⁿ…) ou « chiffres » (le CE2).
// « selonLesDecouvertes » : voir l'en-tête (faux par défaut).
function programme(cle, nom, classes, competences, pave = "nombres-exacts", { selonLesDecouvertes = false, chapitreDe = null, titreDuParcours = null } = {}) {
  const p = { cle, nom, classes: Object.freeze(classes), competences: Object.freeze(competences), pave, selonLesDecouvertes };
  // Un CHAPITRE (23/12/2026, voir plus bas) dit sa classe, et le titre de son chapitre dans le parcours.
  if (chapitreDe !== null) Object.assign(p, { chapitreDe, titreDuParcours });
  return Object.freeze(p);
}

// Les vecteurs de seconde : les neuf gabarits qui admettent la saisie, dans l'ordre du chapitre
// (tranche E2, 10 décembre 2026). Les trois autres (deux vecteurs égaux, colinéaires, points alignés)
// ne se jouent qu'en QCM.
export const VECTEURS = programme("vecteurs", "les vecteurs", ["2nde", "1re", "Tle"], [
  "vec-coordonnees", "vec-somme", "vec-difference", "vec-produit", "vec-milieu",
  "vec-distance", "vec-gravite", "vec-point", "vec-parallelogramme",
]);

// Le calcul de 4e (Saul), choisi par Jérôme le 20 décembre 2026 : les puissances ; le calcul littéral et
// les équations ; Pythagore et les proportions (../olympiade/quatrieme.js). La 3e le reprend.
export const QUATRIEME = programme("quatrieme", "le calcul de 4e", ["4e", "3e"], [
  "pui-valeur", "pui-dix-negatif", "pui-produit", "pui-quotient", "pui-scientifique",
  "lit-valeur", "lit-reduire", "lit-developper", "eq-premier-degre", "eq-deux-membres",
  "pyth-hypotenuse", "pyth-cote", "prop-quatrieme", "prop-pourcentage",
]);

// Le calcul du CE2 (Lélio), choisi par Jérôme le 20 décembre 2026 : les tables et le calcul mental ;
// les opérations ; la numération ; les petits problèmes (../olympiade/ce2.js). Le pavé de chiffres.
// Le même jour, Jérôme l'a donné aussi au CM1 et au CM2, puis l'a nommé « la course aux maths » (il
// avait d'abord pris le nom de « calcul du CE2 », puis « du primaire ») ; sa clé reste « ce2 », on
// ne la renomme pas.
export const CE2 = programme("ce2", "la course aux maths", ["CE2", "CM1", "CM2"], [
  "ce2-table", "ce2-double", "ce2-moitie", "ce2-complement-100",
  "ce2-addition", "ce2-soustraction", "ce2-multiplication",
  "ce2-ecrire-nombre", "ce2-dizaines",
  "ce2-probleme-groupes", "ce2-probleme-partage", "ce2-probleme-ecart",
], "chiffres");

// La physique de 2nde (Côme), le 22 décembre 2026 (V2-E·a, ../olympiade/physique-seconde.js) : onze
// gabarits, dans l'ordre des chapitres du parcours de physique-chimie de seconde. La 2nde seulement pour
// l'instant : la première et les autres classes viendront après (PROCHAINE-TRANCHE.md du 22/12).
export const PHYSIQUE_SECONDE = programme("physique-2nde", "la physique de 2nde", ["2nde"], [
  "phy-fusion", "phy-vitesse-moyenne", "phy-kmh-ms", "phy-poids", "phy-chute-hauteur",
  "phy-frequence", "phy-echo", "phy-snell", "phy-noeuds", "phy-mailles", "phy-ohm",
], "nombres-exacts", { selonLesDecouvertes: true });

/*
  LES CHAPITRES DE 4e (23 décembre 2026, l'entraînement de 4e, lot 1 : PROCHAINE-TRANCHE.md partie A ;
  ENTRAINEMENT-4E-MATHS.md § 2). Mêler les quatorze compétences du calcul de 4e (puis bien plus) noie
  l'élève : l'entraînement suit la classe, UN CHAPITRE À LA FOIS. Le parent dit, sur sa page, le chapitre
  que la classe étudie « en ce moment » et ceux qu'elle a « vus » (commun/chapitres-du-moment.js, où sont
  écrits les clés et les noms) ; la séance prend alors 7 exercices du chapitre et 3 rappels des chapitres
  vus (seanceDuChapitre, plus bas). Sans chapitre en ce moment, rien ne change : la 4e garde « quatrieme ».
  Un chapitre est un programme comme les autres (ses compétences sont rangées dans la même progression),
  mais il ne sert sa classe que si le parent l'a choisi : programmesDeLaClasse ne le donne pas. Une
  compétence peut donc être dans deux programmes (« pui-valeur » : « quatrieme » et « 4e-puissances »).
  Le chapitre choisi est ouvert en entier (pas de pont découverte → entraînement : la classe l'a enseigné).
*/
const COMPETENCES_DES_CHAPITRES = {
  "4e-puissances": ["pui-valeur", "pui-base-negative", "pui-petits-exposants", "pui-dix-negatif", "pui-produit", "pui-quotient", "pui-puissance", "pui-prefixe", "pui-scientifique", "pui-sci-ecrire"],
  "4e-litteral": ["lit-valeur", "lit-reduire", "lit-developper"],
  "4e-equations": ["eq-premier-degre", "eq-deux-membres"],
  "4e-proportions": ["prop-quatrieme", "prop-pourcentage"],
  "4e-triangles": ["pyth-hypotenuse", "pyth-cote", "pyth-reciproque"],
  // La seconde (23/12/2026) : le calcul littéral (../olympiade/litteral-seconde.js), puis les vecteurs et la
  // physique, avec les compétences de leurs programmes.
  "2nde-litteral": ["lit2-double", "lit2-carre-plus", "lit2-carre-moins", "lit2-difference", "lit2-facteur", "lit2-facteur-groupe", "lit2-factoriser-identite", "lit2-produit-nul"],
  "2nde-vecteurs": [
    "vec-coordonnees", "vec-somme", "vec-difference", "vec-produit", "vec-milieu",
    "vec-distance", "vec-gravite", "vec-point", "vec-parallelogramme",
  ],
  "2nde-physique": [
    "phy-fusion", "phy-vitesse-moyenne", "phy-kmh-ms", "phy-poids", "phy-chute-hauteur",
    "phy-frequence", "phy-echo", "phy-snell", "phy-noeuds", "phy-mailles", "phy-ohm",
  ],
};
// Le titre du chapitre du parcours de 4e (../parcours/quatrieme-maths.js) que chacun suit : « Aujourd'hui »
// y prend la découverte du jour, quand c'est le jour des maths.
const TITRES_DU_PARCOURS = {
  "4e-puissances": "Les puissances", "4e-litteral": "Le calcul littéral", "4e-equations": "Les équations",
  "4e-proportions": "La proportionnalité", "4e-triangles": "Pythagore, Thalès et le cosinus",
  "2nde-litteral": "Le calcul littéral",
};
export const CHAPITRES = Object.freeze(CHAPITRES_DU_MOMENT.map((c) => programme(c.cle, c.nom, [c.classe], COMPETENCES_DES_CHAPITRES[c.cle], "nombres-exacts", { chapitreDe: c.classe, titreDuParcours: TITRES_DU_PARCOURS[c.cle] ?? null })));

// Tous les programmes. On en ajoute ; on n'en renomme jamais un. L'ordre compte : c'est celui des
// programmes d'une classe (les vecteurs avant la physique, pour la 2nde). Les chapitres viennent après.
export const PROGRAMMES = Object.freeze([VECTEURS, QUATRIEME, CE2, PHYSIQUE_SECONDE, ...CHAPITRES]);

// Les gabarits de tous les programmes, par identifiant.
const TOUS_LES_GABARITS = { ...GABARIT_VECTEUR, ...GABARIT_QUATRIEME, ...GABARIT_CE2, ...GABARIT_PHYSIQUE_SECONDE, ...GABARIT_LITTERAL_SECONDE };
export const GABARIT_DE_LA_SEANCE = Object.freeze(Object.fromEntries(
  PROGRAMMES.flatMap((p) => p.competences.map((id) => [id, TOUS_LES_GABARITS[id]])),
));

// Toutes les compétences de la séance, programme après programme, chacune une seule fois (depuis le
// 23/12/2026, une compétence peut être dans un programme et dans un chapitre).
export const TOUTES_LES_COMPETENCES = Object.freeze([...new Set(PROGRAMMES.flatMap((p) => p.competences))]);

// Les gestes de l'appli de la famille que des gabarits de la séance travaillent aussi (« gestes », dans
// ../olympiade/physique-seconde.js : G_CARRE, G_UNITES) : une réponse y est rangée en plus.
// Depuis le 23/12/2026, aussi les « gestesNus » de l'algèbre de seconde (rangés en forme nue).
export const GESTES_DE_L_APPLI = Object.freeze([...new Set(TOUTES_LES_COMPETENCES.flatMap((id) => [...(GABARIT_DE_LA_SEANCE[id].gestes ?? []), ...(GABARIT_DE_LA_SEANCE[id].gestesNus ?? [])]))]);

// Les classes que l'école connaît avant la 2nde : sans programme, elles n'ont pas d'entraînement
// (et jamais les vecteurs). Les mêmes que l'appli (olympiade/client/js/classes.js).
const CLASSES_D_AVANT_LA_SECONDE = new Set(["CP", "CE1", "CE2", "CM1", "CM2", "6e", "5e", "4e", "3e"]);

/*
  Les programmes d'une classe (22 décembre 2026 : il peut y en avoir plusieurs).
  Reçoit : la classe de l'élève telle que l'appli la donne (« 4e », « 2nde »), ou null.
  Renvoie : les programmes qui la servent, dans l'ordre de PROGRAMMES (la 2nde : les vecteurs, puis la
            physique) ; [] pour une classe d'avant la 2nde qui n'en a pas ; [les vecteurs] pour une
            classe inconnue ou absente (on ne devine pas).
*/
export function programmesDeLaClasse(classe) {
  // Les chapitres n'y sont pas : ils ne servent leur classe que choisis par le parent (seanceDuChapitre).
  const siens = PROGRAMMES.filter((p) => p.classes.includes(classe) && p.chapitreDe === undefined);
  if (siens.length > 0) return siens;
  return CLASSES_D_AVANT_LA_SECONDE.has(classe) ? [] : [VECTEURS];
}

/*
  Le premier programme d'une classe, pour ce qui n'en connaît qu'un (seanceConvient, les essais d'avant).
  Reçoit : la classe, ou null. Renvoie : le premier de programmesDeLaClasse, ou null s'il n'y en a pas.
*/
export function programmeDeLaClasse(classe) {
  return programmesDeLaClasse(classe)[0] ?? null;
}

// Un programme par sa clé (« physique-2nde »), ou null s'il n'existe pas.
export function programmeParCle(cle) {
  return PROGRAMMES.find((p) => p.cle === cle) ?? null;
}

/*
  Plusieurs programmes mêlés en une seule séance (« Ma séance » ouverte sans programme désigné).
  Reçoit : une liste de programmes (non vide).
  Renvoie : le programme lui-même s'il est seul ; sinon un programme de séance, figé, qui n'est pas
            dans PROGRAMMES : sa clé joint les leurs (« vecteurs+physique-2nde », c'est elle que le
            journal écrit au bilan, et programmesDuFait la relit), son nom aussi (« les vecteurs et la
            physique de 2nde »), ses compétences sont les leurs à la suite, et « programmes » les donne.
            Le pavé des chiffres seulement si tous l'ont.
*/
export function melangeDesProgrammes(programmes) {
  if (programmes.length === 1) return programmes[0];
  return Object.freeze({
    cle: programmes.map((p) => p.cle).join("+"),
    nom: programmes.map((p) => p.nom).join(" et "),
    classes: Object.freeze([]),
    competences: Object.freeze(programmes.flatMap((p) => p.competences)),
    pave: programmes.every((p) => p.pave === "chiffres") ? "chiffres" : "nombres-exacts",
    selonLesDecouvertes: false,
    programmes: Object.freeze([...programmes]),
  });
}

/*
  Les clés des programmes d'une séance finie, lues dans le journal.
  Reçoit : le « sur » d'un fait « seance-finie » (« vecteurs:7/10 », « vecteurs+physique-2nde:9/10 »).
  Renvoie : les clés, [« vecteurs »] ou [« vecteurs », « physique-2nde »] ; [] pour un texte illisible.
*/
export function programmesDuFait(sur) {
  if (typeof sur !== "string" || !sur.includes(":")) return [];
  return sur.slice(0, sur.indexOf(":")).split("+").filter((cle) => cle !== "");
}

// Les gabarits d'un programme, dans son ordre.
export function gabaritsDuProgramme(p) {
  return p.competences.map((id) => GABARIT_DE_LA_SEANCE[id]);
}

// Le programme d'une compétence, ou null si elle n'est d'aucun programme. Depuis le 23/12/2026, une
// compétence peut être dans plusieurs (un programme et un chapitre) : c'est le PREMIER, dans l'ordre de
// PROGRAMMES, celui d'avant les chapitres (« pui-valeur » : « quatrieme ») ; ceux qui lisent sa classe
// (l'arcade, les titres du parent) voient donc la même chose qu'avant. Tous : programmesDuGabarit.
export function programmeDuGabarit(id) {
  return PROGRAMMES.find((p) => p.competences.includes(id)) ?? null;
}

// Tous les programmes d'une compétence, dans l'ordre de PROGRAMMES ([] si elle n'est d'aucun).
export function programmesDuGabarit(id) {
  return PROGRAMMES.filter((p) => p.competences.includes(id));
}

// Une séance qui a des rappels : 7 exercices du chapitre, 3 rappels.
export const EXERCICES_DU_CHAPITRE = 7;
export const RAPPELS_PAR_SEANCE = 3;

/*
  LA SÉANCE D'UN CHAPITRE : 7 exercices du chapitre du moment, 3 rappels des chapitres vus en classe.
  Reçoit : la classe de l'élève (« 4e ») ; le réglage du parent (chapitresDuMoment, lu par l'hôte :
           { « 4e-puissances » : « en-ce-moment », « 4e-triangles » : « vu » }) ; le hasard de la séance
           (../olympiade/hasard.js), ou null (les rappels tombent alors aux exercices 3, 6 et 9).
  Renvoie : null s'il n'y a pas de chapitre en ce moment pour cette classe (la séance d'avant, sans
            changement) ; sinon un programme de séance, figé, qui n'est pas dans PROGRAMMES :
              cle, nom, pave   ceux du chapitre (c'est sa clé que le journal écrit au bilan) ;
              competences      celles du chapitre, puis celles des rappels (chacune une fois) ;
              chapitre         le chapitre ; rappels : les chapitres vus (sans le chapitre du moment) ;
              plan             dix cases, « chapitre » ou « rappel », une par exercice : un rappel dans
                               chaque tiers de la séance (aux exercices 2 à 4, 5 à 7, 8 à 10), jamais tous
                               à la fin ; sans chapitre vu (ou sans compétence de rappel), dix « chapitre » ;
              groupes          { chapitre: [ids], rappel: [ids] } : les compétences de chaque sorte.
  L'engin choisit dans chaque groupe avec ses règles d'aujourd'hui (tirerUnItem, seance.js : poids,
  espacement, nombres neufs).
*/
export function seanceDuChapitre(classe, chapitres, hasard = null) {
  const cle = chapitreEnCeMoment(chapitres);
  const chapitre = CHAPITRES.find((c) => c.cle === cle && c.chapitreDe === classe) ?? null;
  if (chapitre === null) return null;
  const rappels = chapitresVus(chapitres).map((v) => CHAPITRES.find((c) => c.cle === v && c.chapitreDe === classe)).filter((c) => c && c !== chapitre);
  const deRappel = [...new Set(rappels.flatMap((c) => c.competences))].filter((id) => !chapitre.competences.includes(id));
  // Un rappel par tiers : un exercice parmi 2 à 4, un parmi 5 à 7, un parmi 8 à 10 (rangs 1-3, 4-6, 7-9).
  const places = deRappel.length === 0 ? [] : hasard === null ? [2, 5, 8] : [hasard.entier(1, 3), hasard.entier(4, 6), hasard.entier(7, 9)];
  const plan = Array.from({ length: EXERCICES_DU_CHAPITRE + RAPPELS_PAR_SEANCE }, (_, rang) => (places.includes(rang) ? "rappel" : "chapitre"));
  return Object.freeze({
    cle: chapitre.cle, nom: chapitre.nom, classes: Object.freeze([]), pave: chapitre.pave, selonLesDecouvertes: false,
    competences: Object.freeze([...chapitre.competences, ...deRappel]),
    chapitre, rappels: Object.freeze(rappels), plan: Object.freeze(plan),
    groupes: Object.freeze({ chapitre: chapitre.competences, rappel: Object.freeze(deRappel) }),
  });
}
