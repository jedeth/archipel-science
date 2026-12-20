/*
  « MA SÉANCE » : LES TROIS FAÇONS DE RÉPONDRE
  ===========================================
  La tranche E3 du recadrage (11 décembre 2026, conception dans
  olympiade/docs/superpowers/specs/2026-12-10-e3-tuiles-chasse-design.md, validée par Jérôme).

  Un exercice de la séance se répond de l'une de trois façons, que l'ENGIN choisit d'après ce
  que l'élève sait déjà (l'échelle du brief de l'exerciseur, § 7) :
    « trous »   la compétence est fragile : il écrit la réponse dans les cases, avec le clavier
                mathématique (comme depuis la tranche E2) ;
    « tuiles »  elle progresse : il ne tape rien, il touche les nombres de la réponse parmi
                quelques tuiles, dont des nombres faux qui viennent des erreurs connues ;
    « chasse »  elle approche la maîtrise : quatre CALCULS écrits avec les nombres de l'énoncé,
                sans leur résultat, un seul juste ; il touche celui qu'il croit juste. Ensuite,
                chaque calcul faux est nommé.
  Une fois la compétence maîtrisée, l'une des trois au hasard.

  Le choix lui-même n'est pas écrit ici : c'est celui de l'appli de la famille, mis en commun
  dans commun/adaptatif.js (modeSouhaite, modeAdmis, avec les réglages de CONFIG). Ce fichier
  ajoute ce qui est propre aux vecteurs : quelles façons chaque gabarit admet, deux gardes (assez
  de nombres faux pour les tuiles, assez d'erreurs nommées pour la chasse), et la préparation
  et la correction des tuiles et de la chasse. Les trous se corrigent avec Giac
  (jugerDesChamps, dans ../olympiade/gabarits.js) ; les tuiles et la chasse, sans Giac : leurs
  réponses viennent toutes des gabarits, écrites de la même façon.

  LE HASARD. Le choix de la façon se fait avec le hasard de la séance, appelé seulement pour une
  compétence maîtrisée (comme dans l'appli). Les tuiles et les démarches se préparent avec un
  hasard tiré de la graine de l'exercice (hasardDeLExercice) : le même exercice donne toujours
  les mêmes, et la suite de la séance ne dépend pas de leur préparation.

  Logique pure, sans écran : vérifiée par modes.test.js.
*/
import { CONFIG, MODES, modeSouhaite, modeAdmis } from "../../../commun/adaptatif.js";
import { GABARIT_DE_LA_SEANCE } from "./programmes.js";
import { couple, texteDe } from "../olympiade/gabarits.js";
import { latexDUneDemarche, valeurDUneDemarche } from "../olympiade/demarches.js";
import { creerHasard } from "../olympiade/hasard.js";

// Les trois façons de répondre, dans l'ordre de l'échelle : les noms de l'appli, écrits tels
// quels dans la progression (le champ « mode » de chaque réponse).
export const FACONS = MODES;

// Les gabarits qui n'admettent pas les trois façons. La distance répond par un seul nombre :
// choisir un nombre parmi six tuiles serait un QCM, qu'on s'interdit (conception § 2).
const FACONS_RESTREINTES = Object.freeze({ "vec-distance": Object.freeze(["trous", "chasse"]) });

// Le nombre de tuiles fausses qu'il faut au moins : avec une seule, la réponse se devine.
// (Écart à la conception, noté au registre d'exécution : elle ne prévoyait de garde que pour la chasse.)
export const TUILES_MIN_DISTRACTEURS = 2;

// Ce qu'on dit d'une démarche où un nombre a été mal recopié : sous la démarche, puis à l'élève
// qui l'a choisie (conception § 4 ; le « bouche-trou » de l'appli, adapté).
export const NOTE_RECOPIE = "un nombre mal recopié.";
export const MESSAGE_RECOPIE = "Un nombre a été mal recopié : compare chaque nombre avec l'énoncé.";

/*
  Les façons de répondre qu'un gabarit admet.
  Reçoit : l'identifiant du gabarit (« vec-milieu »).
  Renvoie : une liste de FACONS, dans l'ordre de l'échelle : celles de FACONS_RESTREINTES, sinon
            celles que le gabarit déclare lui-même (son champ « facons », depuis la séance commune
            du 20 décembre 2026 : une table de multiplication ne se chasse pas), sinon les trois.
*/
export function faconsAdmises(gabarit) {
  return FACONS_RESTREINTES[gabarit] ?? GABARIT_DE_LA_SEANCE[gabarit]?.facons ?? FACONS;
}

/*
  Le hasard propre à un exercice, tiré de sa graine.
  Reçoit : l'exercice (son champ « graine »).
  Renvoie : un hasard à graine (../olympiade/hasard.js). « ^ 0x5bd1e995 » (un « ou exclusif »
            avec un nombre fixe) change la graine : sans cela, ce hasard redonnerait les tirages
            qui ont fabriqué l'exercice, et l'ordre des tuiles suivrait ses coordonnées.
*/
export function hasardDeLExercice(item) {
  return creerHasard((item.graine ^ 0x5bd1e995) >>> 0);
}

// ---- Les tuiles ----

/*
  L'opposée d'une valeur écrite comme les gabarits l'écrivent.
  Reçoit : « 7/2 », « -3 », « 0 ». Renvoie : « -7/2 », « 3 », « 0 » (jamais « -0 »).
*/
export function oppose(valeur) {
  if (valeur === "0") return "0";
  return valeur.startsWith("-") ? valeur.slice(1) : `-${valeur}`;
}

/*
  Les tuiles d'un exercice, avant mélange.
  Reçoit : un exercice dont la réponse est un couple.
  Renvoie : { bonnes, distracteurs } : les deux coordonnées attendues (deux tuiles, même égales),
            puis au plus quatre nombres faux, sans doublon et sans jamais une bonne : d'abord les
            coordonnées des erreurs connues de l'exercice, puis les opposées des bonnes.
*/
function lesTuiles(item) {
  if (item.attendu?.sorte !== "couple") throw new TypeError(`tuiles : « ${item.gabarit} » ne répond pas par un couple`);
  const bonnes = [item.attendu.x, item.attendu.y];
  const distracteurs = [];
  const ajouter = (valeur) => {
    if (distracteurs.length < 4 && !bonnes.includes(valeur) && !distracteurs.includes(valeur)) distracteurs.push(valeur);
  };
  for (const e of item.erreurs ?? []) { ajouter(e.valeur.x); ajouter(e.valeur.y); }
  for (const b of bonnes) ajouter(oppose(b));
  return { bonnes, distracteurs };
}

/*
  Les tuiles d'un exercice, mélangées.
  Reçoit : un exercice dont la réponse est un couple.
  Renvoie : les valeurs des tuiles (« 7/2 », « -3 »…), six au plus, dans un ordre tiré de la
            graine de l'exercice.
*/
export function preparerTuiles(item) {
  const { bonnes, distracteurs } = lesTuiles(item);
  return hasardDeLExercice(item).melanger([...bonnes, ...distracteurs]);
}

/*
  Les tuiles valent-elles pour cet exercice ?
  Reçoit : un exercice.
  Renvoie : vrai si son gabarit les admet et qu'elles ont au moins TUILES_MIN_DISTRACTEURS
            nombres faux.
*/
export function tuilesEligibles(item) {
  if (!faconsAdmises(item.gabarit).includes("tuiles") || item.attendu?.sorte !== "couple") return false;
  return lesTuiles(item).distracteurs.length >= TUILES_MIN_DISTRACTEURS;
}

/*
  Corrige une réponse posée avec les tuiles, sans Giac.
  Reçoit : item   : l'exercice ;
           posees : [x, y], les valeurs des deux tuiles posées, dans l'ordre.
  Renvoie : { verdict: "juste", erreur: null }, ou { verdict: "faux", erreur } avec le code de
            l'erreur connue qui donne cette réponse, ou null (rangé « CALCUL » : un x d'une
            erreur et un y d'une autre, par exemple). Les tuiles viennent toutes du gabarit,
            écrites de la même façon : comparer les textes suffit.
*/
export function jugerTuiles(item, [x, y]) {
  const texte = texteDe(couple(x, y));
  if (texte === texteDe(item.attendu)) return { verdict: "juste", erreur: null };
  const erreur = (item.erreurs ?? []).find((e) => texteDe(e.valeur) === texte);
  return { verdict: "faux", erreur: erreur ? erreur.code : null };
}

// ---- La chasse à l'erreur ----

/*
  nombresDeLEnonce(coefficients)
  Reçoit : les coefficients d'un exercice (les nombres tirés), { A: { x: 5, y: 1 }, k: 2 }.
  Renvoie : le chemin de chacun de ses nombres, dans l'ordre : [["A", "x"], ["A", "y"], ["k"]].
*/
function nombresDeLEnonce(coefficients) {
  const chemins = [];
  for (const [cle, valeur] of Object.entries(coefficients)) {
    if (typeof valeur === "number") chemins.push([cle]);
    else if (valeur && typeof valeur === "object") for (const axe of ["x", "y"]) if (typeof valeur[axe] === "number") chemins.push([cle, axe]);
  }
  return chemins;
}

/*
  avecUnNombreDecale(coefficients, chemin, pas)
  Reçoit : les coefficients d'un exercice, le chemin d'un de ses nombres (["A", "y"]) et un
           décalage (+1 ou −1).
  Renvoie : une copie des coefficients où ce nombre est décalé ; l'original ne change pas.
*/
// Le calcul d'une démarche se fait-il ? (Pas de division par zéro, pas de racine d'un négatif.)
function calculPossible(expression) {
  try { valeurDUneDemarche(expression); return true; } catch { return false; }
}

function avecUnNombreDecale(coefficients, chemin, pas) {
  const copie = structuredClone(coefficients);
  if (chemin.length === 1) copie[chemin[0]] += pas;
  else copie[chemin[0]][chemin[1]] += pas;
  return copie;
}

/*
  Les quatre démarches de la chasse.
  Reçoit : un exercice d'un gabarit de la séance (programmes.js).
  Renvoie : { propositions, nbNommees }. Chaque proposition est
              { latex, valeur, juste, code, recopie, note } :
              latex   le calcul montré, sans son résultat ;
              valeur  ce qu'il vaut (pour les essais et le tri des doublons : jamais montré) ;
              juste   vrai pour la bonne démarche ;
              code    le code de l'erreur qu'elle illustre, ou null ;
              recopie vrai pour la bonne démarche avec un nombre de l'énoncé mal recopié ;
              note    ce qu'on en dit après la réponse (la règle, le nom de l'erreur).
            D'abord la juste, puis la démarche de chaque erreur connue de CET exercice (celles
            que fabriquerItem a gardées : une erreur qui redonnerait la bonne réponse n'en est pas
            une), trois au plus ; s'il en manque, une recopie : un nombre de l'énoncé décalé de 1,
            dont la valeur n'est celle d'aucune autre démarche. Jamais deux démarches de même
            écriture ou de même valeur. Mélangées, dans un ordre tiré de la graine de l'exercice.
            « nbNommees » compte les démarches d'erreurs connues.
*/
export function preparerChasse(item) {
  const gabarit = GABARIT_DE_LA_SEANCE[item.gabarit];
  if (typeof gabarit?.demarches !== "function") throw new TypeError(`chasse : « ${item.gabarit} » n'a pas de démarches`);
  const h = hasardDeLExercice(item);
  const demarches = gabarit.demarches(item.coefficients);
  const propositions = [];
  const ecritures = new Set(), valeurs = new Set();
  // Ajoute une démarche si elle est nouvelle (écriture et valeur) et qu'il reste de la place.
  const ajouter = (expression, champs) => {
    const latex = latexDUneDemarche(expression), valeur = texteDe(valeurDUneDemarche(expression));
    if (propositions.length >= 4 || ecritures.has(latex) || valeurs.has(valeur)) return false;
    ecritures.add(latex); valeurs.add(valeur);
    propositions.push({ latex, valeur, ...champs });
    return true;
  };
  ajouter(demarches.juste.expression, { juste: true, code: null, recopie: false, note: demarches.juste.pourquoi });
  for (const e of item.erreurs ?? []) {
    if (demarches[e.code]) ajouter(demarches[e.code].expression, { juste: false, code: e.code, recopie: false, note: demarches[e.code].nom });
  }
  const nbNommees = propositions.length - 1;
  if (propositions.length < 4) {
    // Une recopie : les nombres de l'énoncé dans un ordre tiré au sort, puis +1 ou −1 d'abord.
    const chemins = h.melanger(nombresDeLEnonce(item.coefficients));
    const pas = h.entier(0, 1) === 0 ? [1, -1] : [-1, 1];
    cherche: for (const chemin of chemins) {
      for (const p of pas) {
        const expression = gabarit.demarches(avecUnNombreDecale(item.coefficients, chemin, p)).juste.expression;
        // Un nombre décalé peut rendre le calcul impossible (ax + b = cx + d, de 4e : a − c devient
        // nul, une division par zéro ; la séance commune, 20/12/2026) : ce n'est pas une recopie.
        if (!calculPossible(expression)) continue;
        if (ajouter(expression, { juste: false, code: null, recopie: true, note: NOTE_RECOPIE })) break cherche;
      }
    }
  }
  return { propositions: h.melanger(propositions), nbNommees };
}

/*
  La chasse vaut-elle pour cet exercice ?
  Reçoit : un exercice.
  Renvoie : vrai si son gabarit a des démarches, qu'au moins CHASSE_MIN_ERREURS_NOMMEES erreurs
            nommées restent pour CET exercice (certains tirages en perdent une : x et y
            échangés quand x = y), et que les quatre démarches ont pu se faire.
*/
export function chasseEligible(item) {
  if (typeof GABARIT_DE_LA_SEANCE[item.gabarit]?.demarches !== "function") return false;
  const { propositions, nbNommees } = preparerChasse(item);
  return nbNommees >= CONFIG.CHASSE_MIN_ERREURS_NOMMEES && propositions.length === 4;
}

/*
  Corrige le choix d'une démarche.
  Reçoit : item   : l'exercice, avec ses propositions (item.propositions, posées au tirage) ;
           indice : le rang de la démarche choisie.
  Renvoie : { verdict: "juste", erreur: null } ;
            { verdict: "faux", erreur: code, message } pour une erreur nommée ;
            { verdict: "faux", erreur: null, message: MESSAGE_RECOPIE } pour la recopie (rangée
            « CALCUL »).
  Le message d'une erreur nommée (tranche E4, point M4 laissé par E3) : l'élève a CHOISI ce
  calcul, il ne l'a pas fait. Le message habituel lui dirait « Tu as calculé A − B » ; on prend
  donc le message de chasse de l'erreur (« Ce calcul fait A − B… », écrit dans vecteurs.js) quand
  elle en a un, et son message habituel sinon (il ne dit pas « tu »). La séance affiche ce
  message en priorité (Seance.svelte) ; les cases et les tuiles gardent le leur (messageDe).
*/
export function jugerChasse(item, indice) {
  const p = item.propositions?.[indice];
  if (!p) throw new TypeError(`chasse : pas de démarche n° ${indice}`);
  if (p.juste) return { verdict: "juste", erreur: null };
  if (p.recopie) return { verdict: "faux", erreur: null, message: MESSAGE_RECOPIE };
  // L'erreur de l'exercice qui porte ce code ; `?.` et `??` : sans elle, pas de message.
  const erreur = (item.erreurs ?? []).find((e) => e.code === p.code);
  return { verdict: "faux", erreur: p.code, message: erreur?.chasse ?? erreur?.message ?? null };
}

// ---- Le choix ----

/*
  La façon de répondre à un exercice.
  Reçoit : p      : la progression ;
           item   : l'exercice tiré ;
           hasard : le hasard de la séance (appelé seulement pour une compétence maîtrisée).
  Renvoie : « trous », « tuiles » ou « chasse ». L'échelle du cœur commun d'abord (modeSouhaite),
            puis les façons admises par le gabarit (modeAdmis descend l'échelle), puis les deux
            gardes : la chasse sans assez d'erreurs nommées descend aux tuiles, les tuiles sans
            assez de nombres faux descendent aux trous.
*/
export function choisirLaFacon(p, item, hasard) {
  const admises = faconsAdmises(item.gabarit);
  let facon = modeAdmis(admises, modeSouhaite(p, [item.gabarit], hasard));
  if (facon === "chasse" && !chasseEligible(item)) facon = modeAdmis(admises, "tuiles");
  if (facon === "tuiles" && !tuilesEligibles(item)) facon = "trous";
  return facon;
}
