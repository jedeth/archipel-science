/*
  « MA SÉANCE » : LA LOGIQUE
  ==========================
  La tranche E2 du recadrage (10 décembre 2026, conception dans
  olympiade/docs/superpowers/specs/2026-12-10-e2-seance-vecteurs-design.md).

  Une séance, ce sont dix exercices de vecteurs, tapés (jamais en QCM), CHOISIS PAR L'ENGIN :
  il fait revenir ce qui est fragile, laisse reposer ce qui est su, et rappelle ce qu'on n'a pas
  pratiqué depuis des jours. Cet engin n'est pas écrit ici : c'est celui de l'appli de la
  famille, mis en commun le 10 décembre 2026 (tranche E1) dans commun/adaptatif.js, à la racine
  du dépôt. Ce fichier ne lui ajoute que ce qui est propre aux vecteurs.

  LES COMPÉTENCES. Un geste, une compétence, et son nom est celui du gabarit (« vec-milieu »).
  Ces neuf noms sont posés une fois pour toutes : on en AJOUTE, on n'en renomme jamais. Une
  compétence a la même forme que chez l'appli (une fenêtre des dix dernières réponses), et elle
  est rangée dans la même progression : ce qui est travaillé ici compte là-bas, et l'inverse.

  CE QUI N'EST PAS ICI : la lecture et l'écriture chez l'hôte (chez-l-hote.js), l'écran
  (Seance.svelte), la correction par Giac (jugerUneSaisie, dans ../olympiade/gabarits.js).

  Logique pure : l'heure est passée en argument (« maintenant », « date »), le hasard aussi.
  Vérifié par seance.test.js.
*/
import { CONFIG, poidsCompetence, tirerPondere, gabaritsEspaces, dejaTire, enregistrerTentative } from "../../../commun/adaptatif.js";
import { GABARIT_VECTEUR } from "../olympiade/vecteurs.js";
import { fabriquerItem } from "../olympiade/gabarits.js";

// Les neuf compétences de la séance : les gabarits de vecteurs qui admettent la saisie, dans
// l'ordre du chapitre. Les trois autres (deux vecteurs égaux, colinéaires, points alignés) ne
// se jouent qu'en QCM : ils viendront avec la chasse à l'erreur (tranche E3).
// Object.freeze : la liste ne peut plus être changée, même par erreur.
export const COMPETENCES_DE_LA_SEANCE = Object.freeze([
  "vec-coordonnees", "vec-somme", "vec-difference", "vec-produit", "vec-milieu",
  "vec-distance", "vec-gravite", "vec-point", "vec-parallelogramme",
]);

// Les gabarits de ces compétences, dans le même ordre.
export const GABARITS_DE_LA_SEANCE = Object.freeze(COMPETENCES_DE_LA_SEANCE.map((id) => GABARIT_VECTEUR[id]));

// La version de la progression que la séance sait lire et écrire : celle de l'appli.
export const VERSION_DE_LA_PROGRESSION = 2;

// Le mode écrit dans la progression. L'appli appelle « trous » les exercices où l'on tape la
// réponse : c'est ce que fait la séance. Les tuiles et la chasse à l'erreur viendront en E3.
export const MODE_ENREGISTRE = "trous";

// Le code d'une réponse fausse dont l'erreur n'est pas connue, le même que chez l'appli. Il
// compte dans le taux de réussite, mais n'empêche pas la maîtrise : seules les erreurs nommées
// l'empêchent (voir etatCompetence, dans commun/adaptatif.js).
export const CODE_INCONNU = "CALCUL";

// Le nombre d'exercices d'une séance : celui d'une session de l'appli (dix).
export const EXERCICES_PAR_SEANCE = CONFIG.ITEMS_PAR_SESSION;

// Combien d'exercices on fabrique, au plus, pour en trouver un aux nombres neufs (comme l'appli).
export const ESSAIS_POUR_DES_NOMBRES_NEUFS = 30;

// Les classes d'avant la 2nde (tranche E2, relecture) : les vecteurs y sont hors programme, et
// « Ma séance » ne s'y ouvre pas (la porte n'apparaît pas). Saul est en 4e, Lélio en CM2. Même
// règle que l'onglet Physique de l'appli (olympiade/client/js/classes.js : la chute libre
// commence en 2nde). Une classe inconnue ne cache rien : on ne devine pas.
const CLASSES_AVANT_LES_VECTEURS = new Set(["CM1", "CM2", "6e", "5e", "4e", "3e"]);

/*
  « Ma séance » convient-elle à cette classe ?
  Reçoit : la classe de l'élève, telle que l'appli la donne (« 4e », « 2nde »), ou null si on ne
           la connaît pas (le jeu sans l'appli, un compte sans classe, l'appli qui ne répond pas).
  Renvoie : faux pour une classe d'avant la 2nde, vrai sinon.
*/
export function seanceConvient(classe) {
  return !CLASSES_AVANT_LES_VECTEURS.has(classe);
}

// Vrai si la valeur est un objet ordinaire : ni null, ni une liste.
function estUnObjet(valeur) {
  return typeof valeur === "object" && valeur !== null && !Array.isArray(valeur);
}

/*
  Une progression neuve, pour un élève qui n'en a pas encore.
  Reçoit : rien.
  Renvoie : la forme minimale que l'appli sait compléter à sa prochaine ouverture (elle ajoute
            elle-même le dragon, les niveaux, les étapes dorées : voir olympiade/client/js/migration.js).
*/
export function progressionNeuve() {
  return { version: VERSION_DE_LA_PROGRESSION, modifieLe: null, serie: 0, competences: {}, historique: [] };
}

/*
  La séance sait-elle lire cette progression, et y ranger ses réponses sans rien abîmer ?
  Reçoit : n'importe quoi (la réponse de l'hôte).
  Renvoie : vrai si c'est une progression de version 2 avec des compétences (un objet), un
            historique (une liste d'objets), une série entière (ou pas de série), une date de
            modification écrite en texte (ou aucune), et si chacune des neuf compétences de la
            séance est absente ou bien formée. Le reste (le dragon, les compétences de l'appli…)
            n'est pas regardé : la séance n'y touche pas.
  Mieux vaut ne rien écrire que d'abîmer une progression : à faux, la séance se joue sans
  rien enregistrer.
*/
export function estLisible(p) {
  if (!estUnObjet(p) || p.version !== VERSION_DE_LA_PROGRESSION) return false;
  if (!estUnObjet(p.competences) || !Array.isArray(p.historique) || !p.historique.every(estUnObjet)) return false;
  if (p.serie !== undefined && !Number.isInteger(p.serie)) return false;
  if (p.modifieLe !== undefined && p.modifieLe !== null && typeof p.modifieLe !== "string") return false;
  return COMPETENCES_DE_LA_SEANCE.every((code) => {
    // « hasOwn » : la compétence est-elle écrite dans CET objet ? (Pas « __proto__ » ni ses cousins.)
    if (!Object.hasOwn(p.competences, code)) return true;
    const competence = p.competences[code];
    return estUnObjet(competence) && Array.isArray(competence.tentatives) && competence.tentatives.every(estUnObjet);
  });
}

/*
  Fabrique un exercice d'un gabarit, aux nombres neufs si possible.
  Reçoit : gabarit : un des neuf gabarits ;
           p       : la progression (son historique) ;
           hasard  : le hasard à graine de la séance (../olympiade/hasard.js).
  Renvoie : l'item, en saisie. On en fabrique jusqu'à trente : le premier dont les nombres ne
            sont pas ceux d'un des vingt derniers exercices (dejaTire). Si les trente y sont, le
            dernier : mieux vaut un exercice déjà vu que pas d'exercice.
*/
export function itemNeuf(gabarit, p, hasard) {
  let item = null;
  for (let essai = 0; essai < ESSAIS_POUR_DES_NOMBRES_NEUFS; essai++) {
    // 4294967295 : le plus grand entier sur 32 bits, comme pour les graines de l'Olympiade.
    item = fabriquerItem(gabarit, hasard.entier(1, 4294967295), "saisie");
    if (!dejaTire(p.historique, item)) return item;
  }
  return item;
}

/*
  Tire l'exercice suivant de la séance.
  Reçoit : p          : la progression (elle n'est pas modifiée) ;
           hasard     : le hasard à graine de la séance ;
           maintenant : l'instant présent, en millisecondes (Date.now(), dans l'écran).
  Renvoie : l'item. Trois temps :
    1. on écarte les gestes joués dans les cinq derniers exercices, s'il en reste (la séance
       MÉLANGE les gestes au lieu d'en répéter un) ;
    2. parmi ceux qui restent, on en tire un au poids : fragile, il pèse lourd ; maîtrisé, il
       pèse peu, puis de plus en plus avec les jours sans pratique (le rappel espacé) ;
    3. on fabrique un exercice de ce geste, aux nombres neufs.
*/
export function tirerUnItem(p, hasard, maintenant) {
  const candidats = gabaritsEspaces(GABARITS_DE_LA_SEANCE, p.historique);
  const gabarit = tirerPondere(hasard, candidats.map((g) => ({ valeur: g, poids: poidsCompetence(p, g.id, maintenant) })));
  return itemNeuf(gabarit, p, hasard);
}

/*
  Range une réponse dans la progression (elle est modifiée sur place).
  Reçoit : p         : la progression ;
           item      : l'exercice joué (un des neuf gabarits) ;
           jugement  : ce que la correction a rendu, { verdict, erreur } (jugerUneSaisie) ;
           tempsMs   : le temps de réponse, en millisecondes (jamais montré à l'élève) ;
           date      : la date de la réponse, « 2026-12-10T08:00:00.000Z ».
  Renvoie : la progression.
  Lève une erreur, sans rien écrire, pour une réponse illisible ou une panne de Giac (on ne
  compte pas contre l'élève une faute qui n'est pas la sienne), ou pour un exercice qui n'est
  pas d'un des neuf gabarits.
*/
export function ranger(p, item, jugement, tempsMs, date) {
  if (jugement.verdict !== "juste" && jugement.verdict !== "faux") {
    throw new TypeError(`ranger : une réponse « ${jugement.verdict} » ne s'enregistre pas`);
  }
  if (!COMPETENCES_DE_LA_SEANCE.includes(item.gabarit)) {
    throw new TypeError(`ranger : « ${item.gabarit} » n'est pas une compétence de la séance`);
  }
  // L'engin écrit « série + 1 » : sans série, cela ferait NaN.
  if (!Number.isInteger(p.serie)) p.serie = 0;
  const juste = jugement.verdict === "juste";
  return enregistrerTentative(
    p,
    { gabarit: item.gabarit, coefficients: item.coefficients, competences: [item.gabarit], mode: MODE_ENREGISTRE },
    { juste, code: juste ? null : jugement.erreur ?? CODE_INCONNU },
    // Un temps entier et jamais négatif, comme ceux de l'appli.
    Math.max(0, Math.round(tempsMs)),
    date,
  );
}

/*
  Le geste à retravailler, pour le bilan.
  Reçoit : resultats  : les réponses rangées de la séance, [{ gabarit, nom, juste, erreur }] ;
           p          : la progression, réponses de la séance comprises ;
           maintenant : l'instant présent, en millisecondes.
  Renvoie : { gabarit, nom } du geste raté pendant la séance que l'engin poussera le plus à la
            prochaine (le poids le plus fort ; à égalité, le premier raté) ; null si tout est juste.
*/
export function gesteARetravailler(resultats, p, maintenant) {
  let retenu = null;
  let poidsRetenu = -Infinity;
  for (const r of resultats) {
    if (r.juste) continue;
    const poids = poidsCompetence(p, r.gabarit, maintenant);
    if (poids > poidsRetenu) {
      retenu = { gabarit: r.gabarit, nom: r.nom };
      poidsRetenu = poids;
    }
  }
  return retenu;
}
