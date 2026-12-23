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

  LA FAÇON DE RÉPONDRE (tranche E3, 11 décembre 2026). Chaque exercice tiré porte « facon » :
  « trous » (les cases et le clavier), « tuiles » ou « chasse » (la chasse à l'erreur), choisie
  par l'engin d'après la compétence (choisirLaFacon, dans modes.js), avec ses tuiles ou ses
  quatre démarches déjà prêtes. Elle est écrite avec la réponse, dans le champ « mode » de
  l'appli.

  CE QUI N'EST PAS ICI : la lecture et l'écriture chez l'hôte (chez-l-hote.js), l'écran
  (Seance.svelte), la correction par Giac (jugerUneSaisie, dans ../olympiade/gabarits.js), les
  tuiles et la chasse (modes.js).

  Logique pure : l'heure est passée en argument (« maintenant », « date »), le hasard aussi.
  Vérifié par seance.test.js.
*/
import { CONFIG, poidsCompetence, tirerPondere, gabaritsEspaces, dejaTire, enregistrerTentative, etatCompetence } from "../../../commun/adaptatif.js";
import { VECTEURS, TOUTES_LES_COMPETENCES, GESTES_DE_L_APPLI, GABARIT_DE_LA_SEANCE, gabaritsDuProgramme, programmeDeLaClasse } from "./programmes.js";
import { fabriquerItem } from "../olympiade/gabarits.js";
import { FACONS, choisirLaFacon, preparerTuiles, preparerChasse } from "./modes.js";

// Les neuf compétences de la séance de vecteurs : les gabarits de vecteurs qui admettent la saisie,
// dans l'ordre du chapitre. Les trois autres (deux vecteurs égaux, colinéaires, points alignés) ne
// se jouent qu'en QCM : ils demandent une autre forme de réponse (taper le déterminant, écrire
// le vecteur égal), dans une tranche à part (décidé par Jérôme le 11 décembre 2026, E3 § 9).
// Depuis la séance commune (20 décembre 2026), chaque classe a son programme (programmes.js) ; ces
// deux noms désignent toujours celui des vecteurs, le premier, pour ce qui ne connaît que lui.
export const COMPETENCES_DE_LA_SEANCE = VECTEURS.competences;

// Les gabarits de ces compétences, dans le même ordre.
export const GABARITS_DE_LA_SEANCE = Object.freeze(gabaritsDuProgramme(VECTEURS));

// La version de la progression que la séance sait lire et écrire : celle de l'appli.
export const VERSION_DE_LA_PROGRESSION = 2;

// Le mode écrit dans la progression quand l'exercice ne dit pas sa façon de répondre : « trous »,
// le nom que l'appli donne aux exercices où l'on tape la réponse. C'est le cas des réponses
// gardées sur l'appareil par la tranche E2, d'avant les tuiles et la chasse (tranche E3).
export const MODE_ENREGISTRE = "trous";

// Le code d'une réponse fausse dont l'erreur n'est pas connue, le même que chez l'appli. Il
// compte dans le taux de réussite, mais n'empêche pas la maîtrise : seules les erreurs nommées
// l'empêchent (voir etatCompetence, dans commun/adaptatif.js).
export const CODE_INCONNU = "CALCUL";

// Le nombre d'exercices d'une séance : celui d'une session de l'appli (dix).
export const EXERCICES_PAR_SEANCE = CONFIG.ITEMS_PAR_SESSION;

// Combien d'exercices on fabrique, au plus, pour en trouver un aux nombres neufs (comme l'appli).
export const ESSAIS_POUR_DES_NOMBRES_NEUFS = 30;

/*
  « Ma séance » convient-elle à cette classe ?
  Reçoit : la classe de l'élève, telle que l'appli la donne (« 4e », « 2nde »), ou null si on ne
           la connaît pas (le jeu sans l'appli, un compte sans classe, l'appli qui ne répond pas).
  Renvoie : vrai si la classe a un programme (programmes.js). Depuis la tranche E2 (relecture), les
            vecteurs ne s'ouvrent pas avant la 2nde ; depuis la séance commune (20 décembre 2026),
            une classe d'avant a la séance de son programme, quand elle en a un. Une classe inconnue
            ne cache rien : on ne devine pas, elle a les vecteurs.
*/
export function seanceConvient(classe) {
  return programmeDeLaClasse(classe) !== null;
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
            modification écrite en texte (ou aucune), et si chacune des compétences de la séance,
            tous programmes confondus (programmes.js), est absente ou bien formée. Le reste (le dragon, les compétences de l'appli…)
            n'est pas regardé : la séance n'y touche pas.
  Mieux vaut ne rien écrire que d'abîmer une progression : à faux, la séance se joue sans
  rien enregistrer.
*/
export function estLisible(p) {
  if (!estUnObjet(p) || p.version !== VERSION_DE_LA_PROGRESSION) return false;
  if (!estUnObjet(p.competences) || !Array.isArray(p.historique) || !p.historique.every(estUnObjet)) return false;
  if (p.serie !== undefined && !Number.isInteger(p.serie)) return false;
  if (p.modifieLe !== undefined && p.modifieLe !== null && typeof p.modifieLe !== "string") return false;
  // Les gestes de l'appli que la physique range aussi (V2-E·a, 22/12/2026) : bien formés eux aussi.
  return [...TOUTES_LES_COMPETENCES, ...GESTES_DE_L_APPLI].every((code) => {
    // « hasOwn » : la compétence est-elle écrite dans CET objet ? (Pas « __proto__ » ni ses cousins.)
    if (!Object.hasOwn(p.competences, code)) return true;
    const competence = p.competences[code];
    return estUnObjet(competence) && Array.isArray(competence.tentatives) && competence.tentatives.every(estUnObjet);
  });
}

/*
  Fabrique un exercice d'un gabarit, aux nombres neufs si possible.
  Reçoit : gabarit : un gabarit de la séance ;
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
           maintenant : l'instant présent, en millisecondes (Date.now(), dans l'écran) ;
           programme  : le programme de la classe (programmes.js) ; les vecteurs s'il n'est pas dit ;
           entrainables : les identifiants des gabarits qu'on peut proposer (un Set), ou null pour
                        tous. Le pont découverte → entraînement (22 décembre 2026, V2-E·a) : une
                        notion de physique de 2de ne s'entraîne qu'une fois découverte
                        (gabaritsEntrainables, dans aujourdhui.js). S'il n'en reste aucun, tous ;
           rang       : le numéro de l'exercice dans la séance (0 à 9), ou null. Il ne sert qu'à la
                        séance d'un chapitre de 4e (23/12/2026) : son plan dit si cet exercice est
                        tiré du chapitre du moment ou des rappels.
  Renvoie : l'item, tiré parmi les gabarits du programme. Quatre temps :
    1. on écarte les gestes joués dans les cinq derniers exercices, s'il en reste (la séance
       MÉLANGE les gestes au lieu d'en répéter un) ;
    2. parmi ceux qui restent, on en tire un au poids : fragile, il pèse lourd ; maîtrisé, il
       pèse peu, puis de plus en plus avec les jours sans pratique (le rappel espacé) ;
    3. on fabrique un exercice de ce geste, aux nombres neufs ;
    4. l'engin choisit la façon d'y répondre (item.facon), et on prépare ses tuiles
       (item.tuiles) ou ses quatre démarches (item.propositions) (tranche E3).
*/
export function tirerUnItem(p, hasard, maintenant, programme = VECTEURS, entrainables = null, rang = null) {
  // LA SÉANCE D'UN CHAPITRE (23 décembre 2026, seanceDuChapitre dans programmes.js) : son plan dit, pour
  // chaque exercice, s'il vient du chapitre du moment ou des rappels ; l'engin tire dans ce groupe-là,
  // avec ses règles d'aujourd'hui. Sans plan, ou sans rang, tout le programme, comme avant.
  const groupe = rang !== null ? programme.plan?.[rang] : undefined;
  const ids = groupe !== undefined && programme.groupes?.[groupe]?.length > 0 ? programme.groupes[groupe] : programme.competences;
  const tous = ids.map((id) => GABARIT_DE_LA_SEANCE[id]);
  const permis = entrainables === null ? tous : tous.filter((g) => entrainables.has(g.id));
  const candidats = gabaritsEspaces(permis.length > 0 ? permis : tous, p.historique);
  const gabarit = tirerPondere(hasard, candidats.map((g) => ({ valeur: g, poids: poidsCompetence(p, g.id, maintenant) })));
  const item = itemNeuf(avecLesTirages(gabarit, programme.tirages?.[gabarit.id]), p, hasard);
  // UN GABARIT QUI DONNE SES PROPOSITIONS (23/12/2026, « aff-nature » : proportionnelle, affine, ou ni
  // l'une ni l'autre) : il se répond toujours en choisissant, sur l'écran de la chasse, parmi ses
  // propositions, dans un ordre tiré au sort.
  if (typeof gabarit.propositions === "function") {
    item.facon = "chasse";
    item.propositions = hasard.melanger(gabarit.propositions(item.coefficients));
    return item;
  }
  item.facon = choisirLaFacon(p, item, hasard);
  if (item.facon === "tuiles") item.tuiles = preparerTuiles(item);
  if (item.facon === "chasse") item.propositions = preparerChasse(item).propositions;
  return item;
}

/*
  Un gabarit dont on ne garde que certains tirages (23/12/2026 : une étape de l'île « Les parenthèses »,
  programmes.js). Reçoit : le gabarit, et la condition sur ses coefficients (ou rien).
  Renvoie : le gabarit lui-même sans condition ; sinon une copie dont « tirer » recommence jusqu'à un
            tirage qui la remplit (au plus deux cents fois : après, le dernier, plutôt que rien). Son
            identifiant ne change pas : la réponse se range sous la même compétence.
*/
function avecLesTirages(gabarit, garde) {
  if (typeof garde !== "function") return gabarit;
  return {
    ...gabarit,
    tirer(h) {
      let c = gabarit.tirer(h);
      for (let essai = 0; essai < 200 && !garde(c); essai++) c = gabarit.tirer(h);
      return c;
    },
  };
}

/*
  Range une réponse dans la progression (elle est modifiée sur place).
  Reçoit : p         : la progression ;
           item      : l'exercice joué (un gabarit d'un programme de la séance) ;
           jugement  : ce que la correction a rendu, { verdict, erreur } (jugerUneSaisie) ;
           tempsMs   : le temps de réponse, en millisecondes (jamais montré à l'élève) ;
           date      : la date de la réponse, « 2026-12-10T08:00:00.000Z ».
  Renvoie : la progression.
  Lève une erreur, sans rien écrire, pour une réponse illisible ou une panne de Giac (on ne
  compte pas contre l'élève une faute qui n'est pas la sienne), pour un exercice qui n'est d'aucun
  programme de la séance, ou pour une façon de répondre inconnue.
  La façon de répondre (item.facon) est écrite dans le champ « mode » de la réponse ; un
  exercice qui n'en dit rien (une réponse gardée par la tranche E2) compte comme « trous ».
  LES GESTES DE L'APPLI (22 décembre 2026, V2-E·a) : un gabarit de physique qui continue un gabarit de
  l'ancienne appli (la hauteur de chute, les km/h) dit son geste (« gestes » : G_CARRE, G_UNITES) ; la
  réponse est rangée sous sa compétence ET sous ce geste, en forme « habillée » (des grandeurs
  physiques), comme l'appli range les siennes : la progression se continue d'un côté à l'autre.
*/
export function ranger(p, item, jugement, tempsMs, date) {
  if (jugement.verdict !== "juste" && jugement.verdict !== "faux") {
    throw new TypeError(`ranger : une réponse « ${jugement.verdict} » ne s'enregistre pas`);
  }
  if (!TOUTES_LES_COMPETENCES.includes(item.gabarit)) {
    throw new TypeError(`ranger : « ${item.gabarit} » n'est pas une compétence de la séance`);
  }
  const facon = item.facon ?? MODE_ENREGISTRE;
  if (!FACONS.includes(facon)) {
    throw new TypeError(`ranger : « ${facon} » n'est pas une façon de répondre de la séance`);
  }
  // L'engin écrit « série + 1 » : sans série, cela ferait NaN.
  if (!Number.isInteger(p.serie)) p.serie = 0;
  const juste = jugement.verdict === "juste";
  const gestes = GABARIT_DE_LA_SEANCE[item.gabarit].gestes ?? [];
  const competences = competencesDeLaReponse(item);
  enregistrerTentative(
    p,
    // noterLesCompetences (23/12/2026) : l'historique garde aussi les compétences de la réponse, pour que
    // l'appli sache compter un devoir sur IR_CARRE_PLUS avec une réponse à « lit2-carre-plus ».
    { gabarit: item.gabarit, coefficients: item.coefficients, competences, noterLesCompetences: true, mode: facon, ...(gestes.length > 0 ? { habille: true } : {}) },
    { juste, code: juste ? null : jugement.erreur ?? CODE_INCONNU },
    // Un temps entier et jamais négatif, comme ceux de l'appli.
    Math.max(0, Math.round(tempsMs)),
    date,
  );
  noterValidees(p, competences.slice(1), date);
  return p;
}

/*
  Les compétences sous lesquelles une réponse de la séance est rangée : celle de son gabarit, puis les
  gestes de l'appli qu'il continue (« gestes », la physique), puis les compétences de l'ancienne appli
  (« gestesNus » ; « gestesNusDe » choisit selon l'exercice). L'ALGÈBRE DE SECONDE (23/12/2026,
  ../olympiade/litteral-seconde.js) est rangée en forme NUE : pas de marque « habille », qui veut dire
  « des grandeurs physiques ».
  Reçoit : l'item (son gabarit et ses coefficients). Renvoie : [gabarit, ...gestes, ...nus].
  Lève une erreur pour un gabarit qui n'est pas de la séance. Sert aussi aux devoirs (../lib/devoirs.js).
*/
export function competencesDeLaReponse(item) {
  const gabarit = GABARIT_DE_LA_SEANCE[item.gabarit];
  if (gabarit === undefined) throw new TypeError(`« ${item.gabarit} » n'est pas une compétence de la séance`);
  const nus = typeof gabarit.gestesNusDe === "function" ? gabarit.gestesNusDe(item.coefficients) : gabarit.gestesNus ?? [];
  return [item.gabarit, ...(gabarit.gestes ?? []), ...nus];
}

/*
  LES COMPÉTENCES DE L'ANCIENNE APPLI DEVENUES MAÎTRISÉES (23 décembre 2026) : la séance les note dans
  « validees », comme l'ancienne appli le faisait seule (noterValidees, olympiade/client/js/adaptatif.js).
  C'est ce que lit la carte pour dorer les étapes de l'île « Les parenthèses » : elles se dorent donc
  aussi quand l'élève travaille dans le jeu, sans ouvrir l'ancienne appli.
  Reçoit : la progression (modifiée), les codes rangés avec la réponse, la date de la réponse.
  Un code déjà noté garde sa première date ; « validees » ne fait que grandir (rien ne se perd). Un champ
  abîmé (pas un objet) n'est pas touché : mieux vaut ne rien écrire qu'abîmer.
*/
function noterValidees(p, codes, date) {
  if (codes.length === 0) return;
  if (p.validees === undefined) p.validees = {};
  if (!estUnObjet(p.validees)) return;
  for (const code of codes) {
    if (!Object.hasOwn(p.validees, code) && etatCompetence(p, code).maitrisee) p.validees[code] = date;
  }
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
