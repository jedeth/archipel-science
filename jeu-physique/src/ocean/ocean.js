/*
  L'OCÉAN DES NOTIONS
  ===================
  Le jeu grandit : après les sept premières îles, des dizaines d'autres sont prévues. Pour
  s'y retrouver, on les range comme sur une carte marine :

      l'océan  →  quatre MERS  →  des ARCHIPELS  →  des ÎLES  →  des étapes.

  Ce fichier répond aux questions de l'écran « L'océan » (Ocean.svelte) :
    - quelles mers, quels archipels, quelles îles ?
    - quelles étapes sur cette île, et lesquelles sont construites ?
    - quelles cartes à collectionner, et lesquelles sont gagnées ?

  D'OÙ VIENNENT LES DONNÉES ?
    - catalogue.js et cartes.js sont fabriqués à partir de l'ébauche « L'océan des notions »
      (voir outils/ocean/fabriquer.mjs). Ils décrivent les îles en préparation.
    - carte/episodes.js décrit les îles qui sont déjà sur la carte du jeu. Pour celles-là,
      c'est lui qui fait foi : ses étapes sont celles qu'on joue vraiment.

  UNE ÎLE « EN PRÉPARATION » a son nom, son idée, ses étapes et ses cartes, mais rien ne s'y
  joue encore. UNE ÎLE « DANS LA BRUME » n'est qu'un nombre : on sait qu'elle viendra.

  UNE CARTE EST GAGNÉE quand son étape est traversée. C'est la seule règle. Tant qu'une
  étape n'est pas construite, sa carte attend, de dos.
*/
import { MERS, ARCHIPELS, ILES } from "./catalogue.js";
import { CARTES, FORMES } from "./cartes.js";
import { LIGNES } from "../carte/episodes.js";
import { estEnConstruction, estCachee } from "../carte/chantiers.js";

// Pour trouver une île ou un archipel par sa clé : ILE.parts, ARCHIPEL.nombres.
export const ILE = Object.fromEntries(ILES.map((ile) => [ile.cle, ile]));
export const ARCHIPEL = Object.fromEntries(ARCHIPELS.map((a) => [a.cle, a]));

// Ce que veut dire la lettre du niveau d'une étape.
export const NIVEAUX = {
  P: "dès le primaire",
  C: "collège",
  L: "lycée",
  X: "terminale experte",
  U1: "bac + 1",
  U2: "bac + 2",
  U3: "bac + 3",
};

export const NOMBRE_DE_CARTES = CARTES.length;

// Les étapes d'une île déjà sur la carte du jeu, telles que le jeu les connaît ; sinon null.
function ligneDuJeu(cle) {
  return LIGNES.find((ligne) => ligne.cle === cle) ?? null;
}

/**
 * Cette île est-elle déjà sur la carte du jeu ?
 * Reçoit : la clé de l'île ("air", "parts").
 * Renvoie : true ou false.
 */
export function estDansLeJeu(cle) {
  return ligneDuJeu(cle) !== null;
}

/**
 * Joue-t-on déjà sur cette île ? Ce n'est pas la même question que estDansLeJeu : une île
 * peut être dessinée sur la carte alors que toutes ses étapes sont encore en construction
 * (les six îles des Nombres et trois îles des Formes, le 2 décembre 2026). L'étoile dorée
 * de l'océan veut dire « on y joue » : elle suit donc cette fonction-ci.
 * Reçoit : la clé de l'île ("air", "parts").
 * Renvoie : true si au moins une de ses étapes se joue.
 */
export function onYJoue(cle) {
  return etapesDeLIle(cle).some((etape) => etape.construite);
}

/**
 * Le mot qui dit où en est une île, sur sa pastille d'état.
 * Reçoit : la clé de l'île.
 * Renvoie : "jouable"      si on y joue déjà ;
 *           "dessinee"     si elle est sur la carte du jeu, sans étape à jouer ;
 *           "preparation"  si elle n'existe encore que dans l'océan.
 */
export function etatDeLIle(cle) {
  if (onYJoue(cle)) return "jouable";
  return estDansLeJeu(cle) ? "dessinee" : "preparation";
}

// Ce que l'écran écrit pour chaque état.
export const NOMS_DES_ETATS = {
  jouable: "Sur la carte",
  dessinee: "Sur la carte, en construction",
  preparation: "En préparation",
};

/**
 * Les étapes d'une île, dans l'ordre du sentier.
 * Reçoit : la clé de l'île.
 * Renvoie : une liste de
 *   { nom, numero, etiquette, titre, notion, niveau, construite }
 *   nom        : le nom de l'étape dans le jeu ("air1", "parts3") ;
 *   numero     : son rang sur le sentier, écrit ("1", "2"…) ;
 *   etiquette  : le nom que le jeu lui donne quand il ne dit pas simplement « Étape 4 »
 *                ("Épisode 3, suite", "Épisode M2"), sinon null ;
 *   notion     : ce qu'on y apprend, ou null si l'ébauche ne le dit pas ;
 *   niveau     : "P", "C", "L"… ou null si l'ébauche ne le dit pas ;
 *   construite : true si l'étape se joue aujourd'hui.
 */
export function etapesDeLIle(cle) {
  const prevues = ILE[cle].etapes;   // null pour les six premières îles du jeu
  const ligne = ligneDuJeu(cle);
  if (ligne !== null) {
    // L'île est sur la carte : on lit ses étapes dans le jeu. Si l'ébauche les décrit
    // aussi (c'est le cas de l'île de l'air), on lui emprunte la notion et le niveau.
    return ligne.episodes.map((episode, i) => ({
      nom: episode.id,
      numero: String(i + 1),
      etiquette: episode.numero === "Étape " + (i + 1) ? null : episode.numero,
      titre: episode.titre,
      notion: prevues?.[i]?.notion ?? null,
      niveau: prevues?.[i]?.niveau ?? null,
      construite: !estEnConstruction(episode.id),
    }));
  }
  return prevues.map((etape, i) => ({
    nom: cle + (i + 1),
    numero: String(i + 1),
    etiquette: null,
    titre: etape.titre,
    notion: etape.notion,
    niveau: etape.niveau,
    construite: false,
  }));
}

/**
 * Les cartes à collectionner d'une île, dans l'ordre de ses étapes.
 * Reçoit : la clé de l'île.
 * Renvoie : une liste de cartes (voir cartes.js). Vide pour une île sans carte.
 */
export function cartesDeLIle(cle) {
  return CARTES.filter((carte) => carte.ile === cle);
}

/**
 * La carte d'une étape.
 * Reçoit : le nom de l'étape ("parts2").
 * Renvoie : la carte, ou null si cette étape n'en a pas.
 */
export function carteDeLEtape(nom) {
  return CARTES.find((carte) => carte.etape === nom) ?? null;
}

/**
 * La forme d'humour d'une carte : le titre de la case du verso et sa couleur.
 * Reçoit : une carte.
 * Renvoie : { nom, rubrique, fond }.
 */
export function formeDeLaCarte(carte) {
  return FORMES[carte.forme];
}

/**
 * Les cartes gagnées.
 * Reçoit : la liste des étapes traversées (progression.traverses).
 * Renvoie : la liste des noms d'étapes dont la carte est gagnée.
 */
export function cartesGagnees(traverses) {
  return CARTES.filter((carte) => traverses.includes(carte.etape)).map((carte) => carte.etape);
}

/**
 * Le bilan d'un groupe d'îles : de quoi écrire « 6 îles, 26 cartes, 2 gagnées ».
 * Reçoit : une liste de clés d'îles, et la liste des étapes traversées.
 * Renvoie : { iles, dansLeJeu, etapes, construites, cartes, gagnees }.
 */
export function bilanDesIles(cles, traverses = []) {
  const bilan = { iles: cles.length, dansLeJeu: 0, etapes: 0, construites: 0, cartes: 0, gagnees: 0 };
  for (const cle of cles) {
    if (estDansLeJeu(cle)) bilan.dansLeJeu += 1;
    const etapes = etapesDeLIle(cle);
    bilan.etapes += etapes.length;
    bilan.construites += etapes.filter((e) => e.construite).length;
    const cartes = cartesDeLIle(cle);
    bilan.cartes += cartes.length;
    bilan.gagnees += cartes.filter((c) => traverses.includes(c.etape)).length;
  }
  return bilan;
}

/**
 * Les archipels d'une mer, du nord-ouest au sud-est (l'ordre de l'ébauche).
 * Reçoit : la clé de la mer ("ecole").
 * Renvoie : la liste de ses archipels.
 */
export function archipelsDeLaMer(mer) {
  return ARCHIPELS.filter((a) => a.mer === mer);
}

/**
 * Les mers, avec ce qu'il faut pour les dessiner.
 * Renvoie : une liste de
 *   { cle, nom, sous, ouverte, archipels, iles, brume }
 *   ouverte : true si au moins une île de cette mer est préparée ;
 *   iles    : les clés de ses îles préparées ;
 *   brume   : le nombre de ses îles qui ne le sont pas encore.
 */
export function mersDeLOcean() {
  return MERS.map((mer) => {
    const archipels = archipelsDeLaMer(mer.cle);
    const iles = archipels.flatMap((a) => a.iles);
    const brume = archipels.reduce((somme, a) => somme + a.brume, 0);
    return { ...mer, ouverte: iles.length > 0, archipels, iles, brume };
  });
}

/**
 * DEUX OCÉANS (22 décembre 2026, MER-INTERIEURE-PRO-TECHNO.md, décision de Jérôme) : l'océan des notions fondamentales (les
 * quatre mers du programme général) et l'océan des notions appliquées (le pro, la techno, le BTS), qui tient pour l'instant
 * dans une seule « mer » (catalogue.js, ocean: "applique"). Celui-ci ne s'ouvre aux enfants qu'île par île : on ne le montre
 * que si l'une de ses étapes du jeu n'est pas cachée (chantiers.js : le parent le voit toujours, un enfant après validation).
 * Reçoit : une mer de mersDeLOcean(). Renvoie : true si on la montre.
 */
export function merMontree(mer) {
  if (mer.ocean !== "applique") return true;
  return mer.iles.some((cle) => estDansLeJeu(cle) && ILE[cle].etapes.some((_, i) => !estCachee(cle + (i + 1))));
}

/**
 * Écrit un nombre et son nom, accordé : « 1 île », « 6 îles ».
 * Reçoit : le nombre, le nom au singulier, et le nom au pluriel s'il n'est pas « singulier + s ».
 * Renvoie : le texte.
 */
export function compter(nombre, singulier, pluriel = singulier + "s") {
  return nombre + " " + (nombre > 1 ? pluriel : singulier);
}

/**
 * Mélange deux couleurs, comme deux pots de peinture.
 * Reçoit : deux couleurs écrites "#rrggbb", et la part de la première (de 0 à 1).
 * Renvoie : la couleur du mélange, écrite "#rrggbb".
 * Sert à foncer la couleur d'une île pour y écrire : melanger("#e08a1a", "#141210", 0.72).
 */
export function melanger(couleur, autre, part) {
  // "#e08a1a" → [224, 138, 26] : trois nombres de 0 à 255, écrits en base 16 deux chiffres par deux.
  const composantes = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const a = composantes(couleur);
  const b = composantes(autre);
  return "#" + a.map((valeur, i) => Math.round(valeur * part + b[i] * (1 - part)).toString(16).padStart(2, "0")).join("");
}

// Ce qu'on construira sur une île en préparation : la suite de la phrase « Ce sera… ».
export const FAMILLES = {
  atelier: "un atelier, où l'on manipule",
  serie: "des séries d'exercices",
  mini: "un petit jeu nouveau",
};

// Les matières, pour l'étiquette d'un archipel.
export const CHAMPS = { maths: "Maths", physique: "Physique", chimie: "Chimie", info: "Informatique" };

/*
  OÙ EST-ON DANS L'OCÉAN ?
  L'écran montre un « lieu ». Il y en a cinq sortes :
      { niveau: "ocean" }                    les quatre mers ;
      { niveau: "mer", cle: "ecole" }        une mer et ses archipels ;
      { niveau: "archipel", cle: "nombres" } un archipel et ses îles ;
      { niveau: "ile", cle: "parts" }        la fiche d'une île ;
      { niveau: "cartes" }                   la planche de relecture : toutes les cartes de face.
*/
export const L_OCEAN = { niveau: "ocean" };

/**
 * Lit le lieu demandé à la fin de l'adresse de la page.
 * Reçoit : les mots qui suivent « #ocean- », coupés aux tirets.
 *          « #ocean-ile-parts » donne ["ile", "parts"] ; « #ocean » donne [].
 * Renvoie : un lieu. Une demande qu'on ne comprend pas mène à l'océan entier.
 */
export function lieuDeDepart(mots) {
  const [niveau, cle] = mots;
  if (niveau === "cartes") return { niveau: "cartes" };
  if (niveau === "mer" && MERS.some((mer) => mer.cle === cle)) return { niveau, cle };
  if (niveau === "archipel" && Object.hasOwn(ARCHIPEL, cle ?? "")) return { niveau, cle };
  if (niveau === "ile" && Object.hasOwn(ILE, cle ?? "")) return { niveau, cle };
  return L_OCEAN;
}

/**
 * Le chemin qui mène à un lieu, depuis l'océan : de quoi écrire
 * « L'océan › La mer d'école › Les Nombres › Les parts du gâteau ».
 * Reçoit : un lieu.
 * Renvoie : une liste de { nom, lieu }, le lieu lui-même en dernier.
 */
export function filDuLieu(lieu) {
  const fil = [{ nom: "L'océan", lieu: L_OCEAN }];
  if (lieu.niveau === "ocean") return fil;
  if (lieu.niveau === "cartes") return [...fil, { nom: "Toutes les cartes", lieu }];
  // On retrouve l'île, l'archipel et la mer du lieu, selon ce qu'il désigne.
  const ile = lieu.niveau === "ile" ? ILE[lieu.cle] : null;
  const archipel = ile !== null ? ARCHIPEL[ile.archipel] : lieu.niveau === "archipel" ? ARCHIPEL[lieu.cle] : null;
  const mer = MERS.find((m) => m.cle === (archipel !== null ? archipel.mer : lieu.cle));
  fil.push({ nom: mer.nom, lieu: { niveau: "mer", cle: mer.cle } });
  if (archipel !== null) fil.push({ nom: archipel.nom, lieu: { niveau: "archipel", cle: archipel.cle } });
  if (ile !== null) fil.push({ nom: ile.nom, lieu: { niveau: "ile", cle: ile.cle } });
  return fil;
}
