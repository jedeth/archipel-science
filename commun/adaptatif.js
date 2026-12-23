// commun/adaptatif.js — le cœur de l'engin adaptatif : ce qui décide QUOI faire travailler, et
// SOUS QUELLE FORME, sans rien savoir des exercices eux-mêmes.
//
// D'où il vient. Jusqu'au 10/12/2026, tout l'engin vivait dans l'appli de la famille
// (olympiade/client/js/adaptatif.js). La tranche E1 du recadrage
// (CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md, à la racine du dépôt) en a sorti la partie qui ne
// connaît aucun exercice, pour que le jeu puisse s'en servir aussi : une compétence travaillée
// dans l'appli comptera dans le jeu, et inversement. Conception :
// olympiade/docs/superpowers/specs/2026-12-10-e1-engin-adaptatif-commun-design.md.
//
// Ce qu'il sait faire :
//   - dire où en est une compétence (etatCompetence) : son taux de réussite, si elle est
//     maîtrisée ;
//   - lui donner un poids pour le tirage (poidsCompetence) : lourd si elle est fragile, léger si
//     elle est maîtrisée, mais qui remonte avec les jours sans pratique (le RAPPEL ESPACÉ) ;
//   - tirer au sort selon ces poids (tirerPondere) ;
//   - choisir le mode de saisie sur l'échelle du brief, trous → tuiles → chasse à l'erreur
//     (modeSouhaite, modeAdmis) ;
//   - éviter de reproposer trop tôt le même exercice (gabaritsEspaces, dejaTire) ;
//   - ranger une réponse dans la progression (enregistrerTentative).
//
// Ce qu'il ne sait pas faire, et laisse à celui qui l'appelle : fabriquer un exercice, connaître
// les niveaux ou les gestes, lire l'heure, tirer un nombre au hasard. Ce sont les règles du dossier
// commun (commun/LISEZ-MOI.md) : aucun `import`, pas d'horloge, du calcul pur. Un essai
// (adaptatif.test.js) relit ce fichier pour vérifier qu'il les respecte.
//
// LA PROGRESSION, telle que ce fichier la lit et l'écrit (la forme complète est décrite dans
// olympiade/client/js/adaptatif.js, creerProgression) :
//   progression.competences[code].tentatives : les dernières réponses sur cette compétence, au
//       plus TAILLE_FENETRE ; chacune { juste, code, temps, mode, date, forme, … } ;
//   progression.historique : les derniers items joués, toutes compétences confondues ;
//   progression.serie : le nombre de bonnes réponses d'affilée.
//
// LE HASARD est un objet donné par l'appelant, qui a deux fonctions : `entier(min, max)`, un
// entier entre min et max compris, et `choisir(liste)`, un élément de la liste. Les deux applis
// en ont un (olympiade/client/js/hasard.js, jeu-physique/src/olympiade/hasard.js), à graine,
// pour que les essais tirent toujours la même chose.

/**
 * Les réglages de l'engin. C'est ici qu'on ajuste la maîtrise, le rappel espacé et les modes,
 * pour l'appli comme pour le jeu. (Les réglages du défi, des astéroïdes, du dragon… restent en
 * tête de olympiade/client/js/adaptatif.js : ils ne regardent que l'appli.)
 * L'objet est GELÉ (Object.freeze) : deux applis le lisent, aucune ne doit pouvoir le changer en
 * marche. Pour changer un réglage, on change la valeur écrite ici.
 */
export const CONFIG = Object.freeze({
  TAILLE_FENETRE: 10,             // tentatives gardées par compétence (fenêtre glissante)
  SEUIL_MAITRISE: 8,              // réussites sur la fenêtre pleine pour être maîtrisée
  FENETRE_SANS_ERREUR: 5,         // dernières tentatives sans erreur nommée pour être maîtrisée
  POIDS_PLANCHER: 0.1,            // ajouté à (1 − taux) : aucune compétence ne tombe à 0
  POIDS_RAPPEL: 0.1,              // poids d'une compétence maîtrisée (rappel léger)
  ITEMS_PAR_SESSION: 10,          // une session courte
  ESPACEMENT_GABARIT: 5,          // pas le même gabarit dans les N derniers items
  ESPACEMENT_COEFFICIENTS: 20,    // pas les mêmes coefficients dans les N derniers
  TAILLE_HISTORIQUE: 200,         // items gardés dans l'historique
  CHASSE_MIN_ERREURS_NOMMEES: 2,  // erreurs nommées distinctes pour proposer la chasse
  MODE_MIN_TENTATIVES: 3,         // en dessous, toujours les trous
  MODE_TUILES_DES: 0.5,           // taux à partir duquel l'engin propose les tuiles
  MODE_CHASSE_DES: 0.8,           // taux à partir duquel il propose la chasse à l'erreur
  RAPPEL_JOURS: 3,                // tranche de jours sans pratique
  RAPPEL_PAR_PALIER: 0.1,         // poids ajouté par tranche à une compétence maîtrisée
  RAPPEL_MAX: 0.5,                // plafond du poids de rappel
});

/**
 * Les codes d'erreur qui ne sont PAS une « erreur nommée » : une erreur de calcul (CALCUL), ou une
 * réponse fausse sans code. Ils comptent comme des réponses fausses (le taux baisse), mais
 * n'empêchent pas la maîtrise : le brief ne retient contre l'élève que les erreurs qu'on sait
 * nommer (« A − B au lieu de B − A »), pas une faute d'inattention.
 */
export const CODES_GENERIQUES = Object.freeze(['CALCUL', null, undefined]);

/** Les trois modes de saisie, dans l'ordre de l'échelle (du plus guidé au plus rapide). */
export const MODES = Object.freeze(['trous', 'tuiles', 'chasse']);

/** Un jour, en millisecondes (les instants se comptent en millisecondes). */
const JOUR_MS = 86400000;

/**
 * Un instant écrit comme le langage les écrit (toISOString) : « 2026-12-07T08:00:00.000Z ».
 * Les parenthèses de l'expression capturent l'année, le mois, le jour, l'heure, les minutes et
 * les secondes, pour que estUnInstant puisse les vérifier une à une.
 */
const FORME_D_UN_INSTANT = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})\.\d{3}Z$/;

/**
 * Vrai si le texte est un instant qui EXISTE, écrit comme le langage les écrit.
 * C'est la même règle que estUnInstant dans commun/journal.js (un essai le vérifie) ; elle est
 * recopiée ici parce qu'un fichier de ce dossier n'importe rien (règle 2 de commun/LISEZ-MOI.md).
 * Le 30 février a la bonne forme et n'existe pas : Date.parse l'accepterait (il le lit comme le
 * 2 mars). On vérifie donc le calendrier à la main, avec des nombres : le cœur ne fabrique aucun
 * objet Date (règle 3).
 * Reçoit : n'importe quoi. Renvoie : vrai ou faux.
 */
function estUnInstant(texte) {
  if (typeof texte !== 'string') return false;
  const morceaux = FORME_D_UN_INSTANT.exec(texte); // null si la forme ne va pas
  if (!morceaux) return false;
  // morceaux[0] est le texte entier ; morceaux[1] à [6] sont les nombres capturés, en texte.
  const [annee, mois, jour, heure, minute, seconde] = morceaux.slice(1).map(Number);
  // Une année bissextile : divisible par 4, sauf les siècles, sauf tous les 400 ans (2000 l'était).
  const bissextile = (annee % 4 === 0 && annee % 100 !== 0) || annee % 400 === 0;
  // Les jours de chaque mois, de janvier à décembre ; [mois - 1] parce qu'une liste commence à 0.
  const joursDuMois = [31, bissextile ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mois - 1];
  return mois >= 1 && mois <= 12 && jour >= 1 && jour <= joursDuMois && heure <= 23 && minute <= 59 && seconde <= 59;
}

/**
 * L'état d'une compétence.
 * Reçoit : la progression et un code de compétence.
 * Renvoie : { taux, maitrisee, nbTentatives }. Maîtrisée = fenêtre pleine (TAILLE_FENETRE
 * tentatives), au moins SEUIL_MAITRISE réussites, et aucune erreur nommée dans les
 * FENETRE_SANS_ERREUR dernières tentatives.
 */
export function etatCompetence(progression, code) {
  // `?.` et `??` : une compétence jamais travaillée n'a pas d'entrée ; elle a zéro tentative.
  const tentatives = progression.competences[code]?.tentatives ?? [];
  const nb = tentatives.length;
  const reussites = tentatives.filter((t) => t.juste).length;
  const taux = nb === 0 ? 0 : reussites / nb;
  // Les dernières tentatives (slice avec un nombre négatif part de la fin de la liste).
  const recentes = tentatives.slice(-CONFIG.FENETRE_SANS_ERREUR);
  // Une erreur NOMMÉE récente : une réponse fausse dont le code n'est pas générique.
  const erreurNommee = recentes.some((t) => !t.juste && !CODES_GENERIQUES.includes(t.code));
  const maitrisee = nb >= CONFIG.TAILLE_FENETRE && reussites >= CONFIG.SEUIL_MAITRISE && !erreurNommee;
  return { taux, maitrisee, nbTentatives: nb };
}

/**
 * Le nombre de jours écoulés depuis la dernière tentative de la fenêtre.
 * Reçoit : la progression, le code, l'instant présent (en millisecondes).
 * Renvoie : un nombre ≥ 0 ; 0 si aucune tentative n'a de date lisible (fichier retouché à la
 * main) : on ne sait pas, on ne pénalise pas.
 */
function joursSansPratique(progression, code, maintenant) {
  const dates = (progression.competences[code]?.tentatives ?? [])
    .map((t) => Date.parse(t.date))     // lire une date écrite n'est pas lire l'horloge
    .filter(Number.isFinite);           // une date illisible donne NaN : on l'écarte
  if (dates.length === 0) return 0;
  // Math.max(...dates) : `...` étale la liste en autant d'arguments, Math.max en garde le plus
  // grand, c'est-à-dire la date la plus récente. Math.max(0, …) : jamais moins de zéro jour.
  return Math.max(0, (maintenant - Math.max(...dates)) / JOUR_MS);
}

/**
 * Le poids d'une compétence dans le tirage : fort si elle est fragile ; léger si elle est
 * maîtrisée, mais croissant avec le temps sans pratique (rappel espacé, brief § 7), plafonné.
 * Reçoit : la progression, le code, et l'instant présent : un NOMBRE de millisecondes (ce que
 *          rend Date.now()), pas un objet Date. C'est l'appelant qui le donne : le cœur ne lit pas
 *          l'horloge. Il est exigé même pour une compétence fragile, qui ne s'en sert pas : une
 *          erreur d'appel se voit ainsi tout de suite, et pas seulement le jour où la compétence
 *          est maîtrisée.
 * Renvoie : un nombre strictement positif.
 * Exemple : maîtrisée, pratiquée il y a 7 jours → 2 paliers de 3 jours → 0,1 + 2 × 0,1 = 0,3.
 */
export function poidsCompetence(progression, code, maintenant) {
  // Sans instant, le calcul donnerait NaN, et le tirage partirait de travers sans rien dire.
  if (!Number.isFinite(maintenant)) {
    throw new TypeError("poidsCompetence : il faut l'instant présent, en millisecondes, donné par celui qui appelle");
  }
  const { taux, maitrisee } = etatCompetence(progression, code);
  if (!maitrisee) return 1 - taux + CONFIG.POIDS_PLANCHER;
  const paliers = Math.floor(joursSansPratique(progression, code, maintenant) / CONFIG.RAPPEL_JOURS);
  return Math.min(CONFIG.RAPPEL_MAX, CONFIG.POIDS_RAPPEL + CONFIG.RAPPEL_PAR_PALIER * paliers);
}

/**
 * Tire un élément d'une liste pondérée : on place un curseur au hasard entre 0 et la somme des
 * poids, et on avance jusqu'à l'élément qui le contient. Un élément de poids 3 a trois fois plus
 * de chances qu'un élément de poids 1.
 * Reçoit : le hasard, et une liste non vide de { valeur, poids }.
 * Renvoie : la valeur tirée. Le hasard n'est appelé qu'une fois.
 */
export function tirerPondere(hasard, liste) {
  const total = liste.reduce((s, e) => s + e.poids, 0);
  // Un entier entre 0 et un million, ramené entre 0 et 1, puis à l'échelle des poids.
  let curseur = (hasard.entier(0, 1000000) / 1000000) * total;
  for (const e of liste) {
    curseur -= e.poids;
    if (curseur <= 0) return e.valeur;
  }
  return liste.at(-1).valeur; // un reste d'arrondi : le dernier élément
}

/**
 * Le mode de saisie que l'échelle du brief (§ 7) souhaite pour un item, avant de savoir si l'item
 * l'admet : compétence faible → trous ; en progrès → tuiles ; proche de la maîtrise → chasse à
 * l'erreur ; maîtrisée → au hasard. Quand l'item entraîne plusieurs compétences, la plus faible
 * décide (à taux égal, la première de la liste).
 * Reçoit : la progression, la liste (non vide) des codes de compétence de l'item, le hasard.
 * Renvoie : 'trous' | 'tuiles' | 'chasse'.
 * Le hasard n'est appelé QUE pour une compétence maîtrisée : l'appli tire ses exercices avec un
 * hasard à graine, et un appel de plus changerait tous les tirages qui suivent.
 */
export function modeSouhaite(progression, codes, hasard) {
  if (codes.length === 0) throw new TypeError("modeSouhaite : l'item n'entraîne aucune compétence");
  const etats = codes.map((c) => etatCompetence(progression, c));
  // La plus faible : on garde la première rencontrée en cas d'égalité (`<` strict).
  const faible = etats.reduce((a, b) => (b.taux < a.taux ? b : a));
  if (faible.maitrisee) return hasard.choisir(MODES);
  if (faible.nbTentatives < CONFIG.MODE_MIN_TENTATIVES || faible.taux < CONFIG.MODE_TUILES_DES) return 'trous';
  if (faible.taux < CONFIG.MODE_CHASSE_DES) return 'tuiles';
  return 'chasse';
}

/**
 * Le mode le plus proche, vers le bas, parmi ceux qu'un item admet : chasse → tuiles → trous.
 * Un exercice qui n'admet pas les tuiles (une équation, par exemple) reçoit des trous à leur place.
 * Reçoit : la liste des modes que l'item admet (ses `modes`, ou MODES s'il n'en dit rien), et le
 *          mode souhaité.
 * Renvoie : un mode admis. Si aucun mode admis n'est au-dessous du mode souhaité, le premier
 *           mode admis.
 */
export function modeAdmis(admis, mode) {
  let i = MODES.indexOf(mode);
  while (i > 0 && !admis.includes(MODES[i])) i--; // on descend l'échelle jusqu'à un mode admis
  return admis.includes(MODES[i]) ? MODES[i] : admis[0];
}

/**
 * Les gabarits qu'on peut proposer sans répéter un exercice trop récent : on écarte ceux joués
 * dans les ESPACEMENT_GABARIT derniers items.
 * Reçoit : la liste des gabarits candidats (chacun a un `id`), et l'historique (chaque entrée a
 *          un `gabarit`, l'id du gabarit joué).
 * Renvoie : les candidats non récents ; s'il n'en reste aucun, tous les candidats : mieux vaut une
 *           répétition que rien.
 */
export function gabaritsEspaces(candidats, historique) {
  const recents = historique.slice(-CONFIG.ESPACEMENT_GABARIT).map((t) => t.gabarit);
  const espaces = candidats.filter((g) => !recents.includes(g.id));
  return espaces.length > 0 ? espaces : candidats;
}

/**
 * Cet item a-t-il déjà été tiré récemment, avec les mêmes nombres ? On regarde les
 * ESPACEMENT_COEFFICIENTS derniers items de l'historique.
 * Reçoit : l'historique, et l'item tiré ({ gabarit, coefficients }).
 * Renvoie : vrai si le même gabarit avec les mêmes coefficients y figure. L'appelant retire alors
 *           un autre item (l'appli essaie jusqu'à 30 fois).
 * Les coefficients sont comparés par leur écriture JSON : { a: 2, b: 3 } et { a: 2, b: 3 } sont
 * deux objets différents, mais ils s'écrivent pareil.
 */
export function dejaTire(historique, item) {
  const ecriture = JSON.stringify(item.coefficients);
  return historique
    .slice(-CONFIG.ESPACEMENT_COEFFICIENTS)
    .some((t) => t.gabarit === item.gabarit && JSON.stringify(t.coefficients) === ecriture);
}

/**
 * Range une réponse dans la progression (la progression est modifiée sur place).
 * Reçoit : la progression ;
 *          l'item joué : { gabarit, coefficients, competences, mode }, et pour un item de
 *            physique `habille` (forme habillée : des grandeurs comme z, g, t au lieu de x, k, a),
 *            `modele` et `exercice` ;
 *          le diagnostic : { juste, code } (le code de l'erreur nommée, s'il y en a une) ;
 *          le temps de réponse, en millisecondes ;
 *          la date de la réponse, écrite comme le langage les écrit (« 2026-12-07T08:00:00.000Z »),
 *            et qui existe (pas de 30 février) : c'est l'appelant qui la donne (dans l'appli :
 *            new Date().toISOString()).
 * Renvoie : la progression.
 * Ce qu'il fait : ajoute la réponse à la fenêtre de CHAQUE compétence de l'item (en gardant les
 * TAILLE_FENETRE dernières), à l'historique (en gardant les TAILLE_HISTORIQUE derniers), et met
 * la série à jour (+1 si juste, 0 sinon).
 */
export function enregistrerTentative(progression, item, diagnostic, tempsMs, date) {
  // On vérifie AVANT d'écrire quoi que ce soit : une date absente ne doit rien laisser à moitié.
  if (!estUnInstant(date)) {
    throw new TypeError("enregistrerTentative : il faut la date de la réponse, écrite comme « 2026-12-07T08:00:00.000Z », donnée par celui qui appelle");
  }
  // La FORME du geste, nue (lettres : x, k, a…) ou habillée (grandeurs physiques : z, g, t…), et,
  // pour un item joué dans un exercice de physique, le modèle et l'exercice. L'algèbre est
  // toujours nue.
  const contexte = { forme: item.habille ? 'habillee' : 'nue' };
  if (item.modele) contexte.modele = item.modele;
  if (item.exercice) contexte.exercice = item.exercice;
  // `...contexte` recopie les champs du contexte dans l'objet qu'on fabrique.
  const tentative = { juste: diagnostic.juste, code: diagnostic.juste ? null : diagnostic.code, temps: tempsMs, mode: item.mode, date, ...contexte };
  for (const code of item.competences) {
    // `??=` : on crée l'entrée de la compétence si elle n'existe pas encore.
    progression.competences[code] ??= { tentatives: [] };
    const liste = progression.competences[code].tentatives;
    liste.push(tentative);
    // splice(0, n) retire les n plus anciennes : la fenêtre garde les plus récentes.
    if (liste.length > CONFIG.TAILLE_FENETRE) liste.splice(0, liste.length - CONFIG.TAILLE_FENETRE);
  }
  // Les compétences de la réponse, dans la ligne d'historique (23/12/2026, les devoirs dans le jeu) : une
  // réponse du jeu (« lit2-carre-plus ») n'est pas un gabarit de l'appli, et l'appli ne saurait pas, sans
  // elles, qu'elle travaille IR_CARRE_PLUS (commun/devoirs.js). Seulement si l'item le demande : les
  // réponses de l'appli s'écrivent comme avant.
  const competences = item.noterLesCompetences === true ? { competences: [...item.competences] } : {};
  progression.historique.push({ gabarit: item.gabarit, coefficients: item.coefficients, juste: tentative.juste, code: tentative.code, temps: tempsMs, date, ...contexte, ...competences });
  if (progression.historique.length > CONFIG.TAILLE_HISTORIQUE) {
    progression.historique.splice(0, progression.historique.length - CONFIG.TAILLE_HISTORIQUE);
  }
  progression.serie = diagnostic.juste ? progression.serie + 1 : 0;
  return progression;
}
