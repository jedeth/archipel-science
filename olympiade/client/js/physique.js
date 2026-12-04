// client/js/physique.js — le déroulé d'un problème en étapes (la chute libre, et
// depuis la tranche 15 Pythagore : un moteur commun, un registre de modèles).
//
// Rôle : un exercice de physique (client/donnees/chute_libre.js) est une suite
// d'ÉTAPES. Une étape de LECTURE (quelle loi ? quelle grandeur ? quelle unité ?)
// vérifie qu'on comprend le modèle ; une étape de GESTE (isoler, calculer,
// convertir) vérifie un calcul. Ce module :
//   1. tire un exercice (une situation, une valeur réaliste) et le construit,
//      de façon REJOUABLE : le même tirage redonne le même exercice (l'étape 4
//      du brief, le détour par l'atelier, devra revenir « avec les mêmes valeurs ») ;
//   2. fait de chaque étape un ITEM, comme ceux de l'atelier : les natures
//      (natures.js) le jugent, saisie.js l'affiche. Rien de neuf à l'écran ;
//   3. juge une étape (`jugerEtape`), avec les erreurs du gabarit d'où vient
//      l'étape, et une erreur propre aux valeurs réalistes : ARRONDI ;
//   4. fait avancer l'exercice (`avancer`) : fiche au premier échec de lecture,
//      réponse donnée au second, un second essai pour une valeur trop arrondie,
//      la correction et la suite pour un geste raté (pas de détour : étape 4) ;
//   5. écrit le résultat dans progression.physique et fait le bilan d'une session.
// Tout est pur : pas de DOM, pas d'horloge. interface.js affiche et enregistre.
//
// Pourquoi les étapes ne passent pas par diagnostiquer (erreurs.js) : il prend
// les erreurs dans le gabarit selon le gabarit, alors qu'une étape « calculer »
// tirée d'un gabarit d'isolation (GH_ISOLER_T) a besoin de ses erreurs
// NUMÉRIQUES, et une étape « isoler » de ses erreurs de forme. Chaque étape
// porte donc sa propre table ; le juge est celui des natures.
//
// À lire après gabarits-physique.js et adaptatif.js ; interface.js s'en sert.

import { CHUTE_LIBRE } from '../donnees/chute_libre.js';
import { PYTHAGORE } from '../donnees/pythagore.js';
import { fabriquerItem, REGLAGES } from './gabarits-physique.js';
import { gabaritParId, gesteParCode } from './graphe.js';
import { tirerPythagore, valeursPythagore, figurePythagore } from './problemes-pythagore.js';
import { modeleAccessible } from './classes.js';
import { NATURES, proche } from './natures.js';
import { formaterNombre, arrondirSignificatif } from './formules.js';
import { MESSAGE_CALCUL } from './erreurs.js';

const G = REGLAGES.G_TERRE;

/** Les identifiants des exercices de la chute libre, dans l'ordre du fichier de données. */
export const IDS_EXERCICES = Object.keys(CHUTE_LIBRE.exercices);

/** Le message d'une valeur juste mais trop arrondie (une seule fois par étape). */
export const MESSAGE_ARRONDI = 'C’est le bon ordre de grandeur, mais trop arrondi : donne deux chiffres significatifs.';
/** Le message d'une valeur coupée au lieu d'arrondie (1,2 pour 1,278) : même traitement que trop arrondie. */
export const MESSAGE_TRONQUE = 'Presque : il faut arrondir le dernier chiffre, pas couper les chiffres en trop.';

/**
 * Les tirages écartés : ceux où une erreur prévisible tombe à 2 % de la bonne
 * réponse, et serait donc jugée juste. Pour t ≈ 1 s, t et t² se confondent :
 * E1 avec h = 5 m (2z/g = 1,02 contre t = 1,01), E3 et E4 avec t = 1 s (le
 * carré oublié, g/t au lieu de g·t). L'atelier les écarte de la même façon
 * (« n ≥ 2 »). Relecture du 09/11.
 */
const TIRAGES_ECARTES = {
  E1_TEMPS_DE_CHUTE: ({ h }) => h === 5,
  E3_HAUTEUR: ({ t }) => t === 1,
  E4_VITESSE_APRES_T: ({ t }) => t === 1,
};

// ── Les valeurs d'un exercice ────────────────────────────────────────────────

/**
 * Les grandeurs qu'un exercice tire de sa donnée : c'est de la physique, donc du
 * code, pas des données. Reçoit : { h } ou { t }. Renvoie : toutes les grandeurs.
 * Les valeurs restent exactes (non arrondies) : c'est le juge qui tolère.
 */
const VALEURS_DERIVEES = {
  E1_TEMPS_DE_CHUTE: ({ h }) => ({ h, t: Math.sqrt((2 * h) / G) }),
  E2_VITESSE_IMPACT: ({ h }) => ({ h, v: Math.sqrt(2 * G * h) }),
  E3_HAUTEUR: ({ t }) => ({ t, h: 0.5 * G * t * t }),
  // La vitesse qu'on affiche avant la conversion : la juste, arrondie à deux
  // chiffres. C'est elle qu'on convertit, pas la réponse de l'élève.
  E4_VITESSE_APRES_T: ({ t }) => ({ t, v: arrondirSignificatif(G * t, REGLAGES.CHIFFRES_SIGNIFICATIFS) }),
};

/**
 * Les coefficients à donner à un gabarit pour qu'il fabrique l'item de l'étape,
 * à partir des grandeurs de l'exercice. Chaque gabarit a ses propres noms
 * (GH_ISOLER_T attend n, la durée ; GH_ISOLER_V attend z, la hauteur…).
 */
const COEFFICIENTS = {
  GH_ISOLER_T: (v) => ({ n: v.t }),
  GH_ISOLER_V: (v) => ({ z: v.h }),
  GH_CHUTE_Z: (v) => ({ n: v.t }),
  GH_VITESSE_T: (v) => ({ n: v.t }),
  GH_IMPACT_KMH: (v) => ({ v: v.v }),
};

/**
 * Remplace {h}, {t}, {v} dans un texte par la valeur, à la française.
 * {h} et {t} sont des données tirées (déjà « rondes ») ; {v} est arrondi à deux chiffres.
 */
function remplir(texte, valeurs) {
  if (typeof texte !== 'string') return texte;
  let rempli = texte;
  // Seulement les grandeurs que l'exercice connaît : E1 n'a pas de v.
  if (valeurs.h !== undefined) rempli = rempli.replaceAll('{h}', formaterNombre(valeurs.h));
  if (valeurs.t !== undefined) rempli = rempli.replaceAll('{t}', formaterNombre(valeurs.t));
  if (valeurs.v !== undefined) rempli = rempli.replaceAll('{v}', formaterNombre(valeurs.v, REGLAGES.CHIFFRES_SIGNIFICATIFS));
  // Toute autre {clé} connue (tranche 15 : les lettres et longueurs de Pythagore) ;
  // une clé inconnue reste telle quelle, pour qu'un test la voie.
  return rempli.replace(/\{(\w+)\}/g, (tout, cle) => {
    const v = valeurs[cle];
    if (typeof v === 'number') return formaterNombre(v);
    return typeof v === 'string' ? v : tout;
  });
}

/** Arrondit au dixième, sans traîne flottante (2,3000000004 → 2,3). */
const auDixieme = (x) => Math.round(x * 10) / 10;

// ── Les modèles (tranche 15) ─────────────────────────────────────────────────
// Le moteur des problèmes est commun ; chaque modèle dit comment tirer un
// exercice, quelles valeurs ses textes citent, quels coefficients donner aux
// gabarits de ses étapes, et quelle figure montrer. La chute libre n'a pas changé ;
// Pythagore vient de problemes-pythagore.js.

const MODELES = {
  chute_libre: {
    donnees: CHUTE_LIBRE,
    tirer: tirerChuteLibre,
    valeurs: (id, tirage) => VALEURS_DERIVEES[id](tirage),
    coefficients: (definition, valeurs) => COEFFICIENTS[definition.gabarit](valeurs),
    situation(exercice, tirage, valeurs) {
      const situation = CHUTE_LIBRE.situations.find((s) => s.id === tirage.situation);
      if (!situation) throw new Error(`Situation inconnue : ${tirage.situation}`);
      return remplir(exercice.donnee === 'h' ? situation.hauteur : situation.duree, valeurs);
    },
    figure: () => null,
  },
  pythagore: {
    donnees: PYTHAGORE,
    tirer: (id, hasard) => construireExercice(id, tirerPythagore(id, hasard)),
    valeurs: valeursPythagore,
    coefficients: (definition, valeurs) => valeurs.coefficients[definition.ref],
    situation: (exercice, tirage, valeurs) => remplir(exercice.enonce, valeurs),
    figure: figurePythagore,
  },
};

/** Les modèles, dans l'ordre d'affichage de l'onglet Problèmes : leurs données. */
export const LISTE_MODELES = Object.values(MODELES).map((m) => m.donnees);

/** Les modèles qu'un élève voit, selon sa classe (classes.js) ; tous sans classe. */
export function modelesAccessibles(classe) {
  return LISTE_MODELES.filter((m) => modeleAccessible(m, classe));
}

/** Les identifiants des exercices d'un modèle, dans l'ordre de son fichier. */
export function idsExercices(idModele) {
  return Object.keys(MODELES[idModele].donnees.exercices);
}

/**
 * Le modèle d'un exercice, par son identifiant (ils sont uniques d'un modèle à
 * l'autre : E1… pour la chute libre, P1… pour Pythagore).
 * Reçoit : l'identifiant. Renvoie : { idModele, modele, exercice } ; lève s'il est inconnu.
 */
export function exerciceParId(id) {
  for (const [idModele, modele] of Object.entries(MODELES)) {
    if (modele.donnees.exercices[id]) return { idModele, modele, exercice: modele.donnees.exercices[id] };
  }
  throw new Error(`Exercice inconnu : ${id}`);
}

/**
 * Tire un exercice : une situation au hasard, puis la donnée dans la plage de
 * cette situation (une hauteur entière en mètres, ou une durée au dixième de
 * seconde, comprise entre les durées de chute de ses hauteurs extrêmes).
 * Reçoit : l'identifiant de l'exercice et le générateur.
 * Renvoie : l'exercice construit (voir construireExercice).
 */
export function tirerExercice(id, hasard) {
  return exerciceParId(id).modele.tirer(id, hasard);
}

/** Le tirage d'un exercice de chute libre (voir tirerExercice). */
function tirerChuteLibre(id, hasard) {
  const exercice = CHUTE_LIBRE.exercices[id];
  const ecarte = TIRAGES_ECARTES[id] ?? (() => false);
  // On tire jusqu'à tomber sur un tirage permis : les tirages écartés sont rares
  // (une valeur sur des dizaines), la boucle s'arrête vite.
  for (;;) {
    const tirage = tirerDonnee(exercice, hasard.choisir(CHUTE_LIBRE.situations), hasard);
    if (!ecarte(tirage)) return construireExercice(id, tirage);
  }
}

/** La donnée d'un exercice dans une situation : { situation, h } ou { situation, t }. */
function tirerDonnee(exercice, situation, hasard) {
  if (exercice.donnee === 'h') return { situation: situation.id, h: hasard.entier(situation.hauteur_min, situation.hauteur_max) };
  // t = √(2h/g) pour chaque bout de la plage ; au moins 0,5 s (en dessous, la
  // chute est trop brève pour un exercice).
  const tMin = Math.max(5, Math.ceil(Math.sqrt((2 * situation.hauteur_min) / G) * 10));
  const tMax = Math.floor(Math.sqrt((2 * situation.hauteur_max) / G) * 10);
  return { situation: situation.id, t: auDixieme(hasard.entier(tMin, tMax) / 10) };
}

/**
 * Construit un exercice depuis son tirage : c'est ce qui le rend rejouable.
 * Reçoit : l'identifiant et le tirage { situation, h } ou { situation, t }.
 * Renvoie : { id, titre, question, tirage, valeurs, situation (le texte),
 *            verification, etapes } ; chaque étape : { cle, type, role?, geste?,
 *            ancre?, item, table, correction, explication? }.
 */
export function construireExercice(id, tirage) {
  const { idModele, modele, exercice } = exerciceParId(id);
  const valeurs = modele.valeurs(id, tirage);
  return {
    id,
    modele: idModele,
    titre: exercice.titre,
    question: remplir(exercice.question, valeurs),
    tirage: { ...tirage },
    valeurs,
    situation: modele.situation(exercice, tirage, valeurs),
    figure: modele.figure(id, tirage, valeurs), // du HTML (un SVG), ou null
    verification: remplir(exercice.verification, valeurs),
    // Une étape « quelle unité ? » (ou la conclusion, qui demande l'unité) plus
    // loin : le calcul d'avant ne doit pas l'écrire à côté de son champ.
    etapes: exercice.etapes.map((definition, i) => construireEtape(id, idModele, definition, valeurs, {
      uniteDemandeeEnsuite: exercice.etapes.slice(i + 1).some((e) => e.code === 'UNITE' || e.code === 'CONCLUSION'),
    })),
  };
}

/** Construit une étape (lecture ou geste). */
function construireEtape(idExercice, idModele, definition, valeurs, contexte) {
  if (definition.type === 'lecture') return etapeLecture(definition, valeurs);
  return etapeGeste(idExercice, idModele, definition, valeurs, contexte);
}

/**
 * Une étape de lecture : un item « choisir ». Les options gardent l'ordre du
 * fichier : c'est rendreChoix qui les mélange à l'affichage (l'item reste rejouable).
 */
function etapeLecture(definition, valeurs) {
  const bonne = definition.options.find((o) => o.code === null);
  // Les textes acceptent des {clés} (tranche 15 : « [{hyp}] », « en {droit} »).
  const r = (texte) => remplir(texte, valeurs);
  return {
    cle: definition.code,          // 'LOI', 'GRANDEUR', 'UNITE', 'HYPOTENUSE', 'CONCLUSION'…
    type: 'lecture',
    ancre: definition.ancre,       // où la fiche s'ouvre si l'étape est ratée
    explication: r(definition.explication),
    item: {
      sens: 'choisir', mode: 'trous',
      options: definition.options.map((o) => ({ id: o.id, html: r(o.html), code: o.code, message: o.message ? r(o.message) : null })),
      attendu: { choix: bonne.id },
      enonceHtml: r(definition.question),
    },
    table: [],
    // Donnée au second échec seulement : la phrase, puis la réponse.
    correction: [r(definition.explication)],
  };
}

/**
 * Une étape de geste : l'item que le gabarit fabrique pour les grandeurs de
 * l'exercice, avec la question de l'exercice à la place de l'énoncé de
 * l'atelier. Trois rôles :
 *   · isoler : la forme et ses trous, SANS la valeur (elle vient à l'étape
 *     suivante ; un item sans `valeurs` n'a ni champ de calcul ni ligne de
 *     calcul dans sa correction) ;
 *   · calculer, convertir : un nombre. Depuis un gabarit d'isolation, on prend
 *     ses erreurs NUMÉRIQUES ; depuis un gabarit de calcul, ses erreurs tout court.
 * L'item garde l'identifiant du gabarit (l'historique reste lisible par le suivi
 * et la réinitialisation) et porte le modèle et l'exercice, que
 * enregistrerTentative écrit dans la tentative.
 * Si une étape « quelle unité ? » vient après (contexte.uniteDemandeeEnsuite),
 * ni le champ de calcul ni la correction n'écrivent l'unité : ce serait donner
 * la réponse de l'étape suivante (relecture du 09/11).
 */
function etapeGeste(idExercice, idModele, definition, valeurs, { uniteDemandeeEnsuite = false } = {}) {
  // Le gabarit peut être de physique ou de géométrie (tranche 15) : graphe.js les réunit.
  const gabarit = gabaritParId(definition.gabarit);
  const complet = fabriquerItem(gabarit, MODELES[idModele].coefficients(definition, valeurs));
  const commun = { modele: idModele, exercice: idExercice, enonceHtml: remplir(definition.question, valeurs), mode: 'trous' };
  // La clé de l'étape (pour les échecs de la page parent) : son rôle, ou la sienne
  // propre quand un exercice a deux calculs du même rôle (P4 : AC puis AD).
  const etape = { cle: definition.cle ?? definition.role.toUpperCase(), type: 'geste', role: definition.role, geste: definition.geste };

  if (definition.role === 'isoler') {
    const { valeurs: _sansValeurs, ...item } = complet; // pas de calcul dans cette étape
    Object.assign(item, commun);
    return { ...etape, item, table: gabarit.erreursConnues(item), correction: gabarit.correction(item) };
  }

  if (gabarit.sens === 'isoler') {
    // Calculer la grandeur qu'on vient d'isoler : un item « calculer » taillé
    // dans l'isolation complète (avec valeurs), dont il garde les erreurs numériques.
    const item = {
      gabarit: complet.gabarit, famille: complet.famille, competences: complet.competences, habille: complet.habille,
      coefficients: complet.coefficients, tolerance: complet.tolerance, chiffres: complet.chiffres,
      sens: 'calculer', inconnue: complet.inconnue, unite: complet.unites[complet.inconnue], entier: false,
      attendu: { valeur: complet.attendu.valeur }, enonce: null, ...commun,
    };
    const correction = gabarit.correction(complet);
    const unite = item.unite;
    if (uniteDemandeeEnsuite) item.unite = null;
    return { ...etape, item, table: gabarit.erreursNumeriques(complet), correction: avecArrondi(sansUnite(correction, unite, uniteDemandeeEnsuite), item) };
  }

  const item = { ...complet, ...commun };
  const correction = gabarit.correction(item);
  const table = gabarit.erreursConnues(item);
  const unite = item.unite;
  if (uniteDemandeeEnsuite) item.unite = null;
  return { ...etape, item, table, correction: avecArrondi(sansUnite(correction, unite, uniteDemandeeEnsuite), item) };
}

/**
 * Ôte l'unité à la fin des lignes d'une correction (« = 2,748 s » → « = 2,748 »),
 * quand l'étape suivante la demande. Reçoit : les lignes, l'unité, et s'il faut
 * l'ôter. Renvoie : les lignes.
 */
function sansUnite(lignes, unite, oter) {
  if (!oter || !unite) return lignes;
  return lignes.map((l) => (l.endsWith(` ${unite}`) ? l.slice(0, -unite.length - 1) : l));
}

/**
 * Ajoute la ligne de l'arrondi à une correction, juste après le calcul : avant
 * la lucarne s'il y en a une (elle reste la dernière ligne, comme à l'atelier).
 */
function avecArrondi(lignes, item) {
  // Seulement pour un calcul décimal de physique : un choix (« quelle égalité ? »)
  // ou un entier de géométrie (tranche 15) n'a pas de « chiffres significatifs ».
  if (item.sens !== 'calculer' || item.entier || typeof item.decimales === 'number') return lignes;
  const fin = lignes.length > 0 && lignes[lignes.length - 1].startsWith('Lucarne') ? lignes.length - 1 : lignes.length;
  return [...lignes.slice(0, fin), ligneArrondi(item), ...lignes.slice(fin)];
}

/** La dernière ligne d'une correction de calcul : le résultat à deux chiffres, avec son unité si on peut la dire. */
function ligneArrondi(item) {
  const n = REGLAGES.CHIFFRES_SIGNIFICATIFS;
  return `À ${n} chiffres significatifs : ${item.inconnue} ≈ ${formaterNombre(item.attendu.valeur, n)}${item.unite ? ` ${item.unite}` : ''}.`;
}

// ── Juger une étape ──────────────────────────────────────────────────────────

/** La bonne réponse d'une étape, au format d'une réponse d'élève. */
export function reponseJusteEtape(etape) {
  return NATURES[etape.item.sens].reponseJuste(etape.item);
}

/**
 * Coupe un nombre à n chiffres significatifs, sans arrondir : 1,278 → 1,2.
 * C'est ce que fait l'élève qui recopie sa calculatrice en s'arrêtant.
 */
function tronquerSignificatif(x, n) {
  if (x === 0) return 0;
  const pas = 10 ** (Math.floor(Math.log10(Math.abs(x))) - n + 1);
  // + 1e-9 : 12,78 / 0,1 vaut parfois 127,79999… en flottant.
  return Number((Math.trunc(x / pas + 1e-9) * pas).toPrecision(n));
}

/**
 * Le message si une valeur est la bonne mal arrondie, sinon null :
 *   · trop arrondie : la valeur juste arrondie à UN chiffre (3 pour 2,75) ;
 *   · coupée : la valeur juste coupée à deux chiffres (1,2 pour 1,278).
 * Une valeur que la tolérance ou l'arrondi à deux chiffres acceptent n'est
 * jamais mal arrondie : elle est juste.
 */
function malArrondie(item, valeur) {
  if (item.entier) return null;
  const ref = item.attendu.valeur;
  if (proche(valeur, ref, item.tolerance, item.chiffres)) return null;
  if (valeur === arrondirSignificatif(ref, 1)) return MESSAGE_ARRONDI;
  if (valeur === tronquerSignificatif(ref, item.chiffres ?? REGLAGES.CHIFFRES_SIGNIFICATIFS)) return MESSAGE_TRONQUE;
  return null;
}

/**
 * Juge la réponse à une étape.
 * Reçoit : l'étape et la réponse (au format de la nature de son item).
 * Renvoie : { juste: true, remarque? } ou { juste: false, code, message, correction }.
 *   · une lecture ratée n'a pas de correction ici : avancer() la donne au
 *     second échec seulement (au premier, on rouvre la fiche, pas la réponse) ;
 *   · une valeur mal arrondie (trop, ou coupée) rend ARRONDI, mais APRÈS la
 *     table : si elle tombe aussi sur une erreur connue (« 1 » pour 1,43 s,
 *     quand l'oubli du 2 donne 1,01), on nomme l'erreur, qui en dit plus
 *     (relecture du 09/11). Seul un CALCUL anonyme devient ARRONDI.
 */
export function jugerEtape(etape, reponse) {
  const { item } = etape;
  const v = NATURES[item.sens].juger(item, reponse, { table: etape.table, tableNumerique: [] });
  if (v.juste) return v;
  if (v.code === 'CALCUL' && item.sens === 'calculer' && typeof reponse.valeur === 'number') {
    const message = malArrondie(item, reponse.valeur);
    if (message) return { juste: false, code: 'ARRONDI', message, correction: [] };
  }
  return { juste: false, code: v.code, message: v.message ?? MESSAGE_CALCUL, correction: etape.type === 'lecture' ? [] : etape.correction };
}

// ── Le déroulé d'un exercice ─────────────────────────────────────────────────

/**
 * Commence le déroulé d'un exercice.
 * Renvoie : { exercice, index (l'étape en cours), essais (échecs déjà subis
 *            sur cette étape), fini, journal (une entrée par étape terminée) }.
 */
export function creerDeroule(exercice) {
  // detours : les détours faits pendant cet exercice (routage.js) ; detourFait :
  // l'étape où l'on revient d'un détour (on n'y en refait jamais un second).
  // arrondi : un second essai pour valeur trop arrondie a déjà été donné sur cette
  // étape ; un compteur à part d'essais, pour que « je retente » ne le consomme pas.
  return { exercice, index: 0, essais: 0, arrondi: false, fini: false, journal: [], detours: [], detourFait: null };
}

/**
 * Fait avancer l'exercice d'après le verdict de l'étape en cours. Modifie le
 * déroulé et dit à l'écran quoi faire.
 * Reçoit : le déroulé, le verdict de jugerEtape, et { gesteMaitrise } : vrai si le
 *          geste de l'étape est maîtrisé (fenêtre glissante). Par défaut vrai :
 *          sans détour, c'est le comportement de la tranche 10.
 * Renvoie : { action, verdict, enregistrer, ancre?, geste? } :
 *   action 'suivant'   : l'étape est finie (juste, ou geste raté avec sa correction) ;
 *   action 'fiche'     : lecture ratée une première fois : ouvrir la fiche à
 *                        `ancre`, puis retenter la même étape ;
 *   action 'donnee'    : lecture ratée une seconde fois : la réponse est donnée
 *                        (verdict.correction), l'étape compte échouée, on continue ;
 *   action 'reessayer' : valeur trop arrondie, une première fois : même étape ;
 *   action 'proposer'  : geste raté, non maîtrisé, première fois : l'erreur nommée
 *                        SANS la correction, et le choix « on s'entraîne et on
 *                        revient » ou « je retente » (même étape) ;
 *   action 'detour'    : geste raté après « je retente » : le détour s'impose
 *                        (`geste` dit lequel ; routage.js prend la suite) ;
 *   enregistrer        : vrai si l'essai entre dans la fenêtre du geste (une
 *                        étape de geste jugée sur le fond ; jamais une lecture,
 *                        jamais un simple arrondi).
 */
export function avancer(deroule, verdict, { gesteMaitrise = true } = {}) {
  if (deroule.fini) throw new Error('L’exercice est déjà fini.');
  const etape = deroule.exercice.etapes[deroule.index];
  const premier = deroule.essais === 0 && !deroule.arrondi; // du premier coup : ni échec ni arrondi avant

  if (etape.type === 'lecture') {
    if (verdict.juste) return terminer(deroule, { cle: etape.cle, type: 'lecture', reussie: true, premier, code: null }, { action: 'suivant', verdict, enregistrer: false });
    if (premier) {
      deroule.essais++;
      return { action: 'fiche', verdict, enregistrer: false, ancre: etape.ancre };
    }
    const reponse = etape.item.options.find((o) => o.id === etape.item.attendu.choix).html;
    const donne = { ...verdict, correction: [etape.explication, `La réponse : ${reponse}.`] };
    return terminer(deroule, { cle: etape.cle, type: 'lecture', reussie: false, premier: false, code: verdict.code }, { action: 'donnee', verdict: donne, enregistrer: false });
  }

  if (verdict.code === 'ARRONDI') {
    if (!deroule.arrondi) {
      deroule.arrondi = true;
      return { action: 'reessayer', verdict, enregistrer: false };
    }
    // Trop arrondi deux fois : la correction, et on continue, sans rien
    // inscrire dans la fenêtre du geste (le geste, lui, était su).
    const corrige = { ...verdict, correction: etape.correction };
    return terminer(deroule, { cle: etape.cle, type: 'geste', geste: etape.geste, reussie: false, premier: false, code: 'ARRONDI' }, { action: 'suivant', verdict: corrige, enregistrer: false });
  }

  // On revient d'un détour sur cette étape : quoi qu'il arrive, on n'en refait pas.
  const retour = deroule.detourFait === deroule.index;
  if (!verdict.juste && !gesteMaitrise && !retour) {
    // Retenter ne doit pas être recopier : ni la correction, ni un message qui
    // donnerait la réponse (relecture du 16/11 : « …c'est en C », « 9 + 16 »). On
    // nomme seulement l'erreur, avec le libellé général du registre des gestes.
    const sansCorrection = { ...verdict, correction: [], message: messageSansReponse(etape, verdict) };
    if (deroule.essais === 0) { // un arrondi avant ne compte pas : le choix reste offert
      deroule.essais++;
      return { action: 'proposer', verdict: sansCorrection, enregistrer: true, geste: etape.geste };
    }
    return { action: 'detour', verdict: sansCorrection, enregistrer: true, geste: etape.geste };
  }
  const resultat = verdict.juste ? 'reussi' : 'echoue';
  if (retour) deroule.detours[deroule.detours.length - 1].resultat = resultat;
  return terminer(
    deroule,
    { cle: etape.cle, type: 'geste', geste: etape.geste, reussie: verdict.juste, premier: premier && !retour, code: verdict.juste ? null : verdict.code },
    // retourDetour : l'étape où l'on revenait d'un détour vient d'être jugée ;
    // l'écran l'inscrit tout de suite (inscrireResultatDetour).
    { action: 'suivant', verdict, enregistrer: true, ...(retour ? { retourDetour: resultat } : {}) },
  );
}

/**
 * Le message d'une étape de geste ratée quand on propose le détour : il nomme
 * l'erreur sans donner la réponse. Pour un choix, juste « ce n'est pas la bonne
 * réponse » (toute explication désignerait la bonne option) ; pour un calcul, le
 * libellé général de l'erreur dans le registre des gestes, sans les valeurs de l'exercice.
 */
function messageSansReponse(etape, verdict) {
  if (etape.item.sens === 'choisir') return 'Ce n’est pas la bonne réponse.';
  const libelle = gesteParCode(etape.geste).erreurs?.[verdict.code];
  return libelle ?? 'Ce n’est pas le bon résultat.';
}

/** Clôt l'étape en cours : une ligne au journal, l'étape suivante, fini s'il n'y en a plus. */
function terminer(deroule, ligne, resultat) {
  deroule.journal.push(ligne);
  deroule.index++;
  deroule.essais = 0;
  deroule.arrondi = false;
  deroule.fini = deroule.index >= deroule.exercice.etapes.length;
  return resultat;
}

// ── La session et la progression ─────────────────────────────────────────────

/**
 * L'ordre des exercices d'une session : chacun une fois, mélangés (mélange de
 * Fisher-Yates : on tire au hasard qui va en dernière place, puis en avant-dernière…).
 * Reçoit : le générateur. Renvoie : une liste d'identifiants.
 */
export function ordreSession(hasard, idModele = 'chute_libre') {
  const ordre = idsExercices(idModele);
  for (let i = ordre.length - 1; i > 0; i--) {
    const j = hasard.entier(0, i);
    [ordre[i], ordre[j]] = [ordre[j], ordre[i]];
  }
  return ordre;
}

/** Vrai si un exercice fini l'a été sans faute : chaque étape réussie du premier coup. */
const sansFaute = (deroule) => deroule.journal.every((l) => l.reussie && l.premier);

/**
 * Écrit un exercice fini dans progression.physique.exercices (créé au besoin) :
 * une tentative de plus, un « sans faute » s'il y a lieu, et chaque étape
 * échouée comptée sous sa clé (LOI, GRANDEUR, ISOLER, CALCULER…). Les essais
 * des gestes, eux, sont déjà dans leurs fenêtres (enregistrerTentative).
 * Reçoit : la progression et le déroulé fini. Renvoie : la progression.
 */
export function enregistrerExercice(progression, deroule) {
  progression.physique ??= {};
  progression.physique.exercices ??= {};
  const fiche = (progression.physique.exercices[deroule.exercice.id] ??= { tentatives: 0, sans_faute: 0, echecs: {} });
  fiche.tentatives++;
  if (sansFaute(deroule)) fiche.sans_faute++;
  for (const ligne of deroule.journal.filter((l) => !l.reussie)) fiche.echecs[ligne.cle] = (fiche.echecs[ligne.cle] ?? 0) + 1;
  // Les détours ne sont PAS comptés ici : ils le sont dès le retour
  // (inscrireDetour) et dès l'étape jugée (inscrireResultatDetour), pour qu'une
  // fermeture avant la fin de l'exercice ne les efface pas (relecture du 09/11).
  return progression;
}

/** La fiche d'un exercice dans progression.physique, créée au besoin. */
function ficheExercice(progression, idExercice) {
  progression.physique ??= {};
  progression.physique.exercices ??= {};
  return (progression.physique.exercices[idExercice] ??= { tentatives: 0, sans_faute: 0, echecs: {} });
}

/** Les compteurs de détours d'un exercice, créés au besoin. */
function compteursDetours(progression, idExercice) {
  return (ficheExercice(progression, idExercice).detours ??= { declenches: 0, reussis: 0, echoues: 0, partiels: 0, items: 0 });
}

/**
 * Inscrit un détour au moment du retour (tranche 11), pour la page parent :
 * un détour de plus, ses items, partiel ou non ; et, tous exercices confondus,
 * un détour de plus pour ce geste.
 * Reçoit : la progression, l'exercice, et le détour ({ geste, items, partiel }).
 */
export function inscrireDetour(progression, idExercice, detour) {
  const c = compteursDetours(progression, idExercice);
  c.declenches++;
  c.items += detour.items;
  if (detour.partiel) c.partiels++;
  progression.physique.detours_par_geste ??= {};
  progression.physique.detours_par_geste[detour.geste] = (progression.physique.detours_par_geste[detour.geste] ?? 0) + 1;
}

/** Inscrit le résultat de l'étape où l'on revenait d'un détour : 'reussi' ou 'echoue'. */
export function inscrireResultatDetour(progression, idExercice, resultat) {
  const c = compteursDetours(progression, idExercice);
  if (resultat === 'reussi') c.reussis++;
  if (resultat === 'echoue') c.echoues++;
}

/**
 * Note la première lecture de la fiche, pour ne la montrer d'office qu'une fois.
 * Reçoit : la progression et la date du jour (« 2026-11-09 »).
 * Renvoie : vrai si c'était la première fois (il faut la montrer).
 */
export function marquerFicheVue(progression, date, idModele = 'chute_libre') {
  progression.physique ??= {};
  // La chute libre garde son champ d'origine (fiche_vue_le) ; les autres modèles,
  // depuis la tranche 15, une date chacun dans fiches_vues.
  if (idModele === 'chute_libre') {
    if (progression.physique.fiche_vue_le) return false;
    progression.physique.fiche_vue_le = date;
    return true;
  }
  progression.physique.fiches_vues ??= {};
  if (progression.physique.fiches_vues[idModele]) return false;
  progression.physique.fiches_vues[idModele] = date;
  return true;
}

/**
 * Le bilan d'une session de physique.
 * Reçoit : les déroulés finis. Renvoie : { sansFaute, phrase, geste } — le geste
 * dont les étapes ont le plus échoué (sans compter ARRONDI), ou
 * null s'il n'y en a aucun ; à égalité, le premier rencontré.
 */
export function bilanPhysique(deroules) {
  const nb = deroules.filter(sansFaute).length;
  const echecs = {};
  for (const d of deroules) {
    // Un arrondi raté deux fois n'accuse pas le geste : il était su.
    for (const l of d.journal) if (l.type === 'geste' && !l.reussie && l.code !== 'ARRONDI') echecs[l.geste] = (echecs[l.geste] ?? 0) + 1;
  }
  let geste = null;
  for (const [code, n] of Object.entries(echecs)) if (geste === null || n > echecs[geste]) geste = code;
  const s = nb > 1 ? 's' : '';
  return { sansFaute: nb, phrase: `${nb} exercice${s} sur ${deroules.length} sans faute.`, geste };
}
