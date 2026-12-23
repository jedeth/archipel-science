/*
  « MA SÉANCE » CHEZ L'HÔTE : LIRE ET ÉCRIRE LA PROGRESSION DE L'APPLI
  ====================================================================
  La tranche E2 du recadrage (10 décembre 2026, conception dans
  olympiade/docs/superpowers/specs/2026-12-10-e2-seance-vecteurs-design.md, § 5).

  Quand l'appli de la famille a ouvert le jeu (l'HÔTE, voir ../lib/hote.js), la séance lit la
  progression de l'élève chez elle, y range ses réponses, et la lui renvoie ENTIÈRE, par la même
  route que l'appli (« api/progression ») et avec les mêmes précautions :
    · l'en-tête X-Progression-Compte dit pour quel compte on écrit. Si la session est passée à
      un autre enfant, l'hôte refuse (403 « autre-compte ») : rien n'est mêlé ;
    · l'en-tête X-Progression-Base dit quelle version on a lue (sa date, « modifieLe »). Si
      elle a changé entre-temps (l'appli ouverte dans un autre onglet), l'hôte refuse (409) et
      rend la sienne. La séance la reprend, y RANGE DE NOUVEAU ses réponses, et renvoie : rien
      n'est perdu, ni de son côté ni de celui de l'appli ;
    · les envois partent l'un après l'autre, jamais deux à la fois.
  La séance ne touche que quatre champs de la progression : la fenêtre de ses neuf compétences,
  l'historique, la série, la date. Tout le reste repart tel qu'il est arrivé.

  RIEN NE SE PERD. Une réponse que l'hôte n'a pas encore acceptée attend dans une liste, écrite
  aussi dans le carnet du navigateur, AU NOM DU COMPTE (cleDesReponses). Elle repart à la réponse
  suivante, ou à la séance suivante. Une réponse déjà rangée chez l'hôte (son accusé s'est perdu
  en route) se reconnaît à sa date et à son gabarit : elle n'est pas rangée deux fois. Deux
  séances ouvertes sur le même appareil n'effacent pas du carnet les réponses l'une de l'autre.
  De son côté, l'appli réunit les réponses des deux copies quand elles ont divergé
  (reunirReponses, dans olympiade/client/js/adaptatif.js, depuis la relecture de E2).

  CE QUE LE PARENT A EFFACÉ NE REVIENT PAS. Quand le parent réinitialise tout ou une compétence,
  le serveur laisse une marque datée dans la progression (« effacements ») ; une remise à neuf
  du compte en laisse une aussi (« neuveDepuis »). Une réponse qui attendait, plus ancienne que
  la marque, n'est pas envoyée : elle a été effacée avec les autres.

  L'HÔTE NE RÉPOND PAS au moment d'ouvrir : on ne sait pas qui joue. La séance se joue, ses
  réponses attendent en mémoire, et on redemande à l'hôte à chaque réponse : dès qu'il nomme un
  élève, elles partent chez lui. « Encore une séance » redemande aussi, après une session
  expirée ou un changement de compte.

  SUR UN APPAREIL RATTACHÉ (route A, tranche H3, 15/12/2026 ; conception
  olympiade/docs/superpowers/specs/2026-12-15-route-a-jeu-hors-ligne-design.md, § 5.7). Quand
  l'hôte ne répond pas, ou que personne n'est connecté (la session s'est éteinte dans le train),
  la séance suit la règle du journal du jeu : le joueur est l'enfant à qui l'appareil est
  rattaché, son PROPRIÉTAIRE. Ses réponses vont dans le carnet à son nom (SANS_RESEAU,
  AU_PROPRIETAIRE), et partent dès que l'hôte le nomme : à une réponse suivante, à la séance
  suivante, ou quand le jeu dépose son journal (envoyerLesReponsesGardees). Pour choisir les
  questions, la séance lit la copie de la progression que garde la page des exercices sur le même
  appareil ; elle ne sert qu'au tirage : ce qui part repart toujours de la version de l'hôte.

  LES EXERCICES FAITS SANS RÉSEAU PARTENT D'ABORD (route A, H3, trouvé au banc le 15/12/2026).
  Tant que la page des exercices a, pour ce compte, une copie qui n'est pas encore partie, la
  séance n'écrit pas au serveur (EXERCICES_D_ABORD) : sa version y deviendrait la plus récente, et
  la page des exercices, en la reprenant, perdrait ce qui n'est pas une réponse (le nom de
  l'application, celui de la créature, les défis) fait sans réseau. Les réponses attendent dans le
  carnet, et partent dès que la page des exercices a envoyé les siennes.

  QUAND RIEN NE S'ENREGISTRE, la séance se joue quand même, et l'écran le dit (messageDeLEtat) :
  sans hôte (l'APK), personne de connecté, un parent, une progression d'une forme que la séance
  ne connaît pas (mieux vaut ne rien écrire que l'abîmer). Ces réponses ne sont données à
  personne ensuite, même si un enfant se connecte.

  Logique pure : le réseau (chercher), le carnet, l'horloge sont passés en argument. La partie
  vivante est dans Seance.svelte. Vérifié par chez-l-hote.test.js.
*/
import { CONFIG } from "../../../commun/adaptatif.js";
import { demander, lireLeCompte, adresseDuCompte } from "../lib/depot.js";
import { lireLeJoueur } from "../lib/journal.js";
import { adresseDeLaProgression } from "../lib/hote.js";
import { estLisible, progressionNeuve, ranger as rangerDans } from "./seance.js";
import { ajouterLesComptes, comptesGardes } from "../lib/devoirs.js";

// Les états de la séance, vus de l'hôte. C'est ce que l'écran regarde pour savoir quoi dire.
export const ETATS = Object.freeze({
  OUVERTURE: "ouverture",       // on demande à l'hôte qui est connecté
  ENREGISTRE: "enregistre",     // tout ce qui a été joué est rangé chez l'hôte
  EN_ATTENTE: "en-attente",     // des réponses attendent sur l'appareil (pas de réseau, conflits)
  SANS_HOTE: "sans-hote",       // le jeu tourne seul (l'APK) : rien n'est enregistré
  PERSONNE: "personne",         // personne n'est connecté chez l'hôte : rien n'est enregistré
  PARENT: "parent",             // un parent est connecté : rien n'est enregistré
  INJOIGNABLE: "injoignable",   // l'hôte ne dit pas qui est connecté : on lui redemande à chaque réponse
  SANS_RESEAU: "sans-reseau",   // l'hôte ne répond pas, l'appareil est rattaché : au carnet du propriétaire (route A, H3)
  AU_PROPRIETAIRE: "au-proprietaire", // personne n'est connecté, l'appareil est rattaché : de même (route A, H3)
  EXERCICES_D_ABORD: "exercices-d-abord", // la page des exercices a une copie à envoyer d'abord (route A, H3)
  ILLISIBLE: "illisible",       // la progression a une forme inconnue : on n'y écrit pas
  AUTRE_COMPTE: "autre-compte", // la session est passée à un autre enfant : on n'écrit plus
  DECONNECTE: "deconnecte",     // la session a pris fin : on n'écrit plus
});

// Les états où les réponses sont gardées dans le carnet, au nom du compte.
const GARDE = new Set([ETATS.ENREGISTRE, ETATS.EN_ATTENTE, ETATS.AUTRE_COMPTE, ETATS.DECONNECTE, ETATS.SANS_RESEAU, ETATS.AU_PROPRIETAIRE, ETATS.EXERCICES_D_ABORD]);
// Les états où l'on envoie à l'hôte.
const ENVOIE = new Set([ETATS.ENREGISTRE, ETATS.EN_ATTENTE]);
// Les états où « Encore une séance » redemande à l'hôte qui est connecté : ce qu'il répond a pu
// changer (le réseau est revenu, l'enfant s'est reconnecté, un autre enfant s'est connecté).
const REDEMANDE = new Set([ETATS.INJOIGNABLE, ETATS.PERSONNE, ETATS.DECONNECTE, ETATS.AUTRE_COMPTE, ETATS.ILLISIBLE, ETATS.SANS_RESEAU, ETATS.AU_PROPRIETAIRE, ETATS.EXERCICES_D_ABORD]);
// Les états où chaque réponse redemande à l'hôte qui est connecté : on ne sait pas encore si les
// réponses peuvent partir, et l'hôte peut revenir à tout moment.
const REDEMANDE_A_CHAQUE_REPONSE = new Set([ETATS.INJOIGNABLE, ETATS.SANS_RESEAU, ETATS.AU_PROPRIETAIRE, ETATS.EXERCICES_D_ABORD]);

// Les deux en-têtes de l'appli (olympiade/client/js/compte-de-la-page.js et stockage.js). Un
// essai vérifie que le premier est bien le même des deux côtés.
export const ENTETE_DU_COMPTE = "X-Progression-Compte";
export const ENTETE_DE_LA_BASE = "X-Progression-Base";

// Combien d'envois de suite on tente quand la progression change ailleurs pendant qu'on écrit.
// Au-delà, les réponses attendent la suivante : deux écrivains qui se battent finissent ainsi.
export const ESSAIS_SUR_UN_CONFLIT = 3;

// Combien de réponses on garde au plus sur l'appareil : la longueur de l'historique de l'appli
// (deux cents). Au-delà, les plus anciennes ne seraient de toute façon plus dans l'historique.
export const REPONSES_GARDEES_AU_PLUS = CONFIG.TAILLE_HISTORIQUE;

/*
  La clé du carnet où attendent les réponses d'un compte.
  Reçoit : le compte (« come »). Renvoie : « jeu-physique:seance:v1:come ».
*/
export function cleDesReponses(compte) {
  return `jeu-physique:seance:v1:${compte}`;
}

/*
  La clé du carnet où la page des exercices garde sa copie de la progression d'un compte
  (olympiade/client/js/stockage.js, cleLocale ; un essai les tient ensemble).
  Reçoit : le compte (« come »). Renvoie : « algebre.progression.come ».
*/
export function cleDeLaCopieDesExercices(compte) {
  return `algebre.progression.${compte}`;
}

// La marque d'avant la route A (tranche H3), commune à l'appareil (stockage.js, CLE_ATTENTE).
const MARQUE_D_AVANT = "algebre.envoiEnAttente";

/*
  La marque que pose la page des exercices quand la copie d'un compte n'a pas pu partir
  (stockage.js, cleDeLAttente ; un essai les tient ensemble). Une par compte (relecture de H3).
  Reçoit : le compte (« come »). Renvoie : « algebre.envoiEnAttente.come ».
*/
export function cleDesExercicesEnAttente(compte) {
  return `${MARQUE_D_AVANT}.${compte}`;
}

/*
  La page des exercices avait-elle, pour ce compte, une copie qui n'est pas encore partie ?
  Depuis le retrait de l'ancienne appli (23/12/2026), personne ne pose plus cette marque : elle ne reste que
  sur un appareil mis à jour, où la page avait travaillé sans réseau. Le jeu dépose alors la copie lui-même
  (deposerLaCopieDesExercices), au lieu d'attendre une page qui n'existe plus.
  Reçoit : le carnet, le compte. Renvoie : vrai si une copie de ce compte existe ET que sa marque
  est posée (ou la marque d'avant H3, commune : la page des exercices en fera celle du premier
  compte qui l'ouvre). La marque d'un autre compte n'arrête rien.
*/
function lesExercicesAttendent(carnet, compte) {
  try {
    if (carnet.getItem(cleDeLaCopieDesExercices(compte)) === null) return false;
    return carnet.getItem(cleDesExercicesEnAttente(compte)) === "1" || carnet.getItem(MARQUE_D_AVANT) === "1";
  } catch {
    return false;
  }
}

/*
  Oublie la marque « en attente » de la page des exercices pour ce compte (et celle d'avant H3, commune à
  l'appareil, qu'elle aurait donnée au premier compte ouvert). Reçoit : le carnet, le compte.
*/
function oublierLAttenteDesExercices(carnet, compte) {
  try {
    carnet.removeItem(cleDesExercicesEnAttente(compte));
    carnet.removeItem(MARQUE_D_AVANT);
  } catch {
    // Un carnet interdit : rien à oublier.
  }
}

// Ce que l'écran dit, état par état. null : rien à dire, tout va bien.
const MESSAGES = Object.freeze({
  [ETATS.SANS_HOTE]: "Hors de l'appli de la famille, la séance se joue, mais rien n'est enregistré.",
  [ETATS.PERSONNE]: "Personne n'est connecté : la séance se joue, mais rien n'est enregistré.",
  [ETATS.PARENT]: "Tu es connecté en parent : la séance se joue, rien n'est enregistré.",
  [ETATS.INJOIGNABLE]: "L'appli ne répond pas pour l'instant : la séance se joue, et tes réponses partiront si elle répond avant que tu quittes la page.",
  [ETATS.ILLISIBLE]: "Ta progression a une forme que le jeu ne connaît pas : la séance se joue, mais rien n'est enregistré.",
  [ETATS.EN_ATTENTE]: "Tes réponses n'ont pas encore pu partir : elles sont gardées sur cet appareil, et partiront plus tard.",
  [ETATS.EXERCICES_D_ABORD]: "Des exercices faits sans réseau attendent d'être envoyés : ouvre d'abord la page des exercices. Tes réponses de la séance sont gardées sur cet appareil, et partiront ensuite.",
  [ETATS.AUTRE_COMPTE]: "Un autre compte s'est connecté sur cet appareil : tes réponses sont gardées ici, à ton nom. Elles partiront quand tu rouvriras « Ma séance » sous ton nom.",
  [ETATS.DECONNECTE]: "Ta session a pris fin : tes réponses sont gardées sur cet appareil. Elles partiront quand tu rouvriras « Ma séance » après t'être reconnecté.",
});

// Les phrases de la séance du propriétaire : elles le nomment (route A, H3).
const MESSAGES_DU_PROPRIETAIRE = Object.freeze({
  [ETATS.SANS_RESEAU]: (qui) => `Pas de réseau : tes réponses sont gardées sur cet appareil, au nom de ${qui}. Elles partiront au retour du réseau.`,
  [ETATS.AU_PROPRIETAIRE]: (qui) => `Personne n'est connecté. Cet appareil est celui de ${qui} : tes réponses sont gardées ici, et partiront à sa prochaine connexion.`,
});

/*
  La phrase que l'écran affiche pour un état.
  Reçoit : un des ETATS, et le compte de la séance (il sert aux états du propriétaire ; sans lui,
           « son propriétaire »).
  Renvoie : la phrase, ou null quand il n'y a rien à dire.
*/
export function messageDeLEtat(etat, compte = null) {
  if (Object.hasOwn(MESSAGES_DU_PROPRIETAIRE, etat)) return MESSAGES_DU_PROPRIETAIRE[etat](typeof compte === "string" ? compte : "son propriétaire");
  return MESSAGES[etat] ?? null;
}

// Vrai si la valeur est un objet ordinaire : ni null, ni une liste.
function estUnObjet(valeur) {
  return typeof valeur === "object" && valeur !== null && !Array.isArray(valeur);
}

// Une copie profonde d'une progression (elle est faite de JSON : la recopier en JSON suffit).
function copie(valeur) {
  return JSON.parse(JSON.stringify(valeur));
}

/*
  Une réponse gardée peut-elle être rangée ?
  Reçoit : n'importe quoi (une entrée du carnet, ou ce que l'écran donne).
  Renvoie : vrai si elle a la forme { item: { gabarit, coefficients, facon }, jugement, tempsMs,
            date } (« facon » peut manquer : une réponse gardée par la tranche E2) et si la ranger
            dans une progression neuve réussit (gabarit de la séance, verdict juste ou faux, date
            qui existe, façon de répondre connue). Une entrée abîmée du carnet est laissée de côté.
*/
function estUneReponseValable(r) {
  if (!estUnObjet(r) || !estUnObjet(r.item) || !estUnObjet(r.jugement) || !Number.isFinite(r.tempsMs)) return false;
  try {
    rangerDans(progressionNeuve(), r.item, r.jugement, r.tempsMs, r.date);
    return true;
  } catch {
    return false;
  }
}

/*
  Cette réponse est-elle déjà dans la progression ?
  Reçoit : la progression, la réponse gardée.
  Renvoie : vrai si l'historique a une ligne de la même date et du même gabarit. C'est le cas
            quand l'hôte a rangé la réponse mais que son accusé s'est perdu : on la retrouve
            dans la version qu'il rend, et on ne la range pas une seconde fois.
*/
function dejaRangee(p, r) {
  return p.historique.some((t) => t.date === r.date && t.gabarit === r.item.gabarit);
}

/*
  Cette réponse a-t-elle été effacée par le parent, ou par une remise à neuf du compte ?
  Reçoit : la progression (telle que l'hôte l'a rendue), la réponse gardée.
  Renvoie : vrai si la réponse est plus ancienne qu'une marque de la progression : « tout »
            ou sa compétence dans « effacements » (écrits par la réinitialisation du serveur),
            ou « neuveDepuis » (la remise à neuf). Les dates ISO se comparent comme du texte.
            Une marque abîmée (pas un texte) ne compte pas.
*/
function effacee(p, r) {
  const marques = estUnObjet(p.effacements) ? p.effacements : {};
  const parCompetence = estUnObjet(marques.competences) && Object.hasOwn(marques.competences, r.item.gabarit) ? marques.competences[r.item.gabarit] : null;
  return [marques.tout, parCompetence, p.neuveDepuis].some((marque) => typeof marque === "string" && r.date < marque);
}

// Vrai si la réponse n'a plus à partir : déjà rangée chez l'hôte, ou effacée depuis.
function plusAEnvoyer(p, r) {
  return dejaRangee(p, r) || effacee(p, r);
}

/*
  Range dans la progression les réponses qui n'y sont pas encore (elle est modifiée sur place).
  Reçoit : la progression, la liste des réponses gardées. Renvoie : rien.
*/
function appliquer(p, reponses) {
  for (const r of reponses) if (!plusAEnvoyer(p, r)) rangerDans(p, r.item, r.jugement, r.tempsMs, r.date);
}

/*
  Réunit deux listes de réponses gardées, sans doublon.
  Reçoit : deux listes. Renvoie : une liste neuve, triée par date, où une réponse (même date,
           même gabarit) n'apparaît qu'une fois, et qui en garde au plus REPONSES_GARDEES_AU_PLUS
           (les plus récentes).
*/
function reunirLesListes(une, autre) {
  const vues = new Set();
  const reunie = [];
  for (const r of [...une, ...autre]) {
    const cle = `${r.date}|${r.item.gabarit}`;
    if (vues.has(cle)) continue;
    vues.add(cle);
    reunie.push(r);
  }
  // Le tri du langage est « stable » : deux réponses de même date gardent leur ordre.
  reunie.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return reunie.slice(-REPONSES_GARDEES_AU_PLUS);
}

/*
  La date d'un envoi : l'instant présent, mais jamais avant la version qu'on remplace.
  Reçoit : instant : l'heure de l'appareil, écrite en texte ; avant : la date de la version lue
           ("" s'il n'y en a pas).
  Renvoie : instant s'il est plus récent ; sinon, une milliseconde après « avant ». L'horloge
            d'un téléphone peut retarder sur celle du serveur, qui date ses réinitialisations : la
            progression ne doit jamais paraître plus vieille après une réponse qu'avant.
*/
function dateApres(instant, avant) {
  const avantEnMs = Date.parse(avant);
  if (!Number.isFinite(avantEnMs) || instant > avant) return instant;
  return new Date(avantEnMs + 1).toISOString();
}

/*
  Crée la séance, vue de l'hôte.
  Reçoit : chercher     : la fonction du réseau (window.fetch, ou un faux hôte dans les essais) ;
           carnet       : le carnet du navigateur (window.localStorage, ou un faux) ;
           retour       : l'adresse de retour vers l'hôte (« / »), ou null s'il n'y a pas d'hôte ;
           horloge      : rend l'instant présent écrit en texte (la date de chaque envoi) ;
           surChangement: appelée avec le nouvel état, à chaque changement d'état ;
           connu : rend le compte que le jeu a appris de l'hôte pendant cette visite,
             { compte, role }, ou null (lib/depot.svelte.js, depot.vue). Relecture de H3 : quand
             l'hôte ne répond plus, c'est ce compte qui joue, pas le propriétaire de l'appareil.
  Renvoie : {
    ouvrir()   demande qui est connecté et lit sa progression ; renvoie (promesse) l'état ;
    vue()      la progression à jour, réponses en attente comprises : c'est elle qui sert au
               tirage de l'exercice suivant (une copie : la modifier ne change rien) ;
    ranger(r)  range une réponse { item, jugement, tempsMs, date } et l'envoie ; renvoie une
               promesse, tenue quand l'envoi est fini (réussi ou non) ;
    relancer() renvoie ce qui attend (pour « Encore une séance ») ; si l'hôte ne répondait pas,
               si la session a pris fin ou changé de compte, lui redemande d'abord qui joue ;
    etat, compte : l'état, et le compte de l'élève (null s'il n'est pas connu).
  }
*/
export function creerLaSeanceChezLHote({ chercher, carnet, retour, horloge = () => new Date().toISOString(), surChangement = () => {}, connu = () => null }) {
  const adresseCompte = adresseDuCompte(retour);
  const adresseProgression = adresseDeLaProgression(retour);
  let etat = ETATS.OUVERTURE;
  let compte = null;
  // La classe de l'élève, quand l'hôte la donne (« 4e », « CE2 ») : la séance tire dans le programme de
  // cette classe (programmes.js, la séance commune du 20 décembre 2026). null sinon.
  let classe = null;
  // La dernière version lisible de la progression de l'hôte, ou null tant qu'on ne l'a pas lue.
  let base = null;
  // Sans l'hôte, sur un appareil rattaché : la copie que garde la page des exercices, pour le
  // tirage seulement (route A, H3), ou null.
  let baseLocale = null;
  // Sa date (« modifieLe »), telle que l'hôte la compare : "" s'il n'en a pas.
  let dateDeLaBase = "";
  // Les réponses que l'hôte n'a pas encore acceptées, de la plus ancienne à la plus récente.
  let enAttente = [];
  // Les travaux (ouvrir, envoyer) s'enchaînent sur cette promesse : jamais deux à la fois.
  let file = Promise.resolve();

  // Change d'état, et prévient l'écran si l'état a vraiment changé.
  function changer(nouvelEtat) {
    if (nouvelEtat === etat) return;
    etat = nouvelEtat;
    surChangement(etat);
  }

  // Met un travail dans la file : il commencera quand le précédent sera fini. Une erreur ne
  // bloque pas la file.
  function enFile(travail) {
    const tour = file.then(travail);
    file = tour.catch(() => {});
    return tour;
  }

  // Les réponses qui attendent dans le carnet, pour ce compte, sans les abîmées.
  function lireLeCarnet(qui) {
    try {
      const liste = JSON.parse(carnet.getItem(cleDesReponses(qui)) ?? "[]");
      return Array.isArray(liste) ? liste.filter(estUneReponseValable).slice(-REPONSES_GARDEES_AU_PLUS) : [];
    } catch {
      return []; // un carnet illisible ou absent : rien n'attend
    }
  }

  // Écrit dans le carnet les réponses qui attendent, si cet état les garde. Celles qu'une autre
  // séance ouverte sur cet appareil y a laissées restent, tant qu'elles ne sont pas chez l'hôte
  // (d'après la dernière version lue) : on ne les efface pas en écrivant les nôtres.
  function ecrireLeCarnet() {
    if (compte === null || !GARDE.has(etat)) return;
    const dAilleurs = lireLeCarnet(compte).filter((r) => base === null || !plusAEnvoyer(base, r));
    const liste = reunirLesListes(dAilleurs, enAttente);
    try {
      if (liste.length === 0) carnet.removeItem(cleDesReponses(compte));
      else carnet.setItem(cleDesReponses(compte), JSON.stringify(liste));
    } catch {
      // Un carnet plein ou refusé : les réponses restent en mémoire, et partiront quand même.
    }
  }

  /*
    LA SÉANCE GARDE SA COPIE (23/12/2026, le retrait de l'ancienne appli). Ouverte sans réseau, la séance part
    de la copie de la progression gardée sur l'appareil ; c'était la page des exercices qui l'écrivait. Elle
    n'existe plus : la séance écrit elle-même la progression qu'elle vient de lire ou d'envoyer, sous la même
    clé. Jamais par-dessus une copie de la page des exercices encore en attente : celle-là doit d'abord partir.
  */
  function garderLaCopie(p) {
    if (compte === null || lesExercicesAttendent(carnet, compte)) return;
    try {
      // Une marque de ce compte sans copie à envoyer est périmée : elle ferait déposer la copie qu'on écrit.
      // (La marque commune d'avant H3, elle, peut viser la copie d'un autre compte : on n'y touche pas.)
      carnet.removeItem(cleDesExercicesEnAttente(compte));
      carnet.setItem(cleDeLaCopieDesExercices(compte), JSON.stringify(p));
    } catch { /* un carnet plein : la séance hors ligne repartira d'une progression neuve */ }
  }

  /*
    Dépose chez l'hôte la copie que la page des exercices a laissée en attente (23/12/2026) ; le serveur la
    réunit avec la sienne (route « api/progression/copie-de-l-appli », olympiade/serveur.js). Ensuite, la
    marque est oubliée et la copie devient la progression réunie.
    Renvoie (promesse) : vrai si elle est partie (ou qu'il n'y avait rien de lisible à envoyer), faux sinon
    (pas de réseau, hôte en panne, session finie) : elle attend, et repartira à la prochaine ouverture.
  */
  async function deposerLaCopieDesExercices() {
    const copieDesExercices = lireLaCopieDesExercices(compte);
    if (copieDesExercices === null) { oublierLAttenteDesExercices(carnet, compte); return true; }
    let reponse;
    try {
      reponse = await demander(chercher, `${adresseProgression}/copie-de-l-appli`, {
        method: "POST",
        headers: { "Content-Type": "application/json", [ENTETE_DU_COMPTE]: compte },
        body: JSON.stringify(copieDesExercices),
      });
    } catch {
      return false;
    }
    if (!reponse.ok) return false;
    oublierLAttenteDesExercices(carnet, compte);
    if (reponse.corps !== null && estLisible(reponse.corps)) garderLaCopie(reponse.corps);
    return true;
  }

  // La copie de la progression gardée sur l'appareil pour ce compte (par la séance, ou, avant le retrait,
  // par la page des exercices), si la séance sait la lire ; sinon null.
  function lireLaCopieDesExercices(qui) {
    try {
      const lue = JSON.parse(carnet.getItem(cleDeLaCopieDesExercices(qui)) ?? "null");
      return estLisible(lue) ? lue : null;
    } catch {
      return null;
    }
  }

  // La progression à jour : la base (ou, sans l'hôte, la copie des exercices, ou une neuve), plus
  // les réponses en attente.
  function vue() {
    const p = copie(base ?? baseLocale ?? progressionNeuve());
    appliquer(p, enAttente);
    // Le compte des devoirs tenu par le jeu (23/12/2026, ../lib/devoirs.js) part avec la progression.
    ajouterLesComptes(p, comptesGardes(carnet));
    return p;
  }

  /*
    Lit la progression chez l'hôte.
    Renvoie (promesse) : « lue » (la base est posée), « illisible », « deconnecte » ou « panne ».
  */
  async function lireLaBase() {
    let reponse;
    try {
      reponse = await demander(chercher, adresseProgression);
    } catch {
      return "panne";
    }
    if (reponse.status === 401) return "deconnecte";
    if (!reponse.ok || reponse.corps === null) return "panne";
    // L'hôte répond {} quand l'élève n'a pas encore de progression : on part d'une neuve.
    if (estUnObjet(reponse.corps) && Object.keys(reponse.corps).length === 0) {
      base = progressionNeuve();
      dateDeLaBase = "";
      return "lue";
    }
    if (!estLisible(reponse.corps)) return "illisible";
    base = reponse.corps;
    dateDeLaBase = base.modifieLe ?? "";
    // La séance garde sa copie (23/12/2026) : ouverte plus tard sans réseau, elle repartira d'ici.
    garderLaCopie(base);
    return "lue";
  }

  /*
    Envoie à l'hôte les réponses qui attendent, jusqu'à ce qu'il n'en reste plus, ou qu'il faille
    s'arrêter (réseau, conflits répétés, refus). Change l'état en conséquence.
  */
  async function envoyer() {
    let conflits = 0;
    while (enAttente.length > 0) {
      // Les réponses qui partent : celles qui arriveront pendant l'envoi attendront le suivant.
      const parties = new Set(enAttente);
      const corps = vue();
      corps.modifieLe = dateApres(horloge(), dateDeLaBase);
      let reponse;
      try {
        reponse = await demander(chercher, adresseProgression, {
          method: "PUT",
          headers: { "Content-Type": "application/json", [ENTETE_DU_COMPTE]: compte, [ENTETE_DE_LA_BASE]: dateDeLaBase },
          body: JSON.stringify(corps),
        });
      } catch {
        // Pas de réseau, ou l'hôte n'a pas répondu à temps : les réponses attendent.
        changer(ETATS.EN_ATTENTE);
        return;
      }
      if (reponse.ok) {
        // Accepté : ce qui est parti devient la base, et la copie gardée sur l'appareil (23/12/2026).
        base = corps;
        dateDeLaBase = corps.modifieLe;
        garderLaCopie(corps);
        enAttente = enAttente.filter((r) => !parties.has(r));
        ecrireLeCarnet();
        continue;
      }
      if (reponse.status === 409) {
        // La progression a changé ailleurs : on reprend la version de l'hôte, et on recommence.
        if (!estLisible(reponse.corps)) {
          changer(ETATS.ILLISIBLE);
          return;
        }
        base = reponse.corps;
        dateDeLaBase = base.modifieLe ?? "";
        // Une réponse déjà rangée chez l'hôte (son accusé s'était perdu), ou effacée depuis par le
        // parent, n'attend plus.
        enAttente = enAttente.filter((r) => !plusAEnvoyer(base, r));
        ecrireLeCarnet();
        conflits += 1;
        if (conflits >= ESSAIS_SUR_UN_CONFLIT) {
          changer(enAttente.length > 0 ? ETATS.EN_ATTENTE : ETATS.ENREGISTRE);
          return;
        }
        continue;
      }
      if (reponse.status === 403 && reponse.corps?.erreur === "autre-compte") {
        changer(ETATS.AUTRE_COMPTE);
        return;
      }
      if (reponse.status === 401) {
        changer(ETATS.DECONNECTE);
        return;
      }
      // Toute autre réponse (une panne de l'hôte) : on réessaiera à la réponse suivante.
      changer(ETATS.EN_ATTENTE);
      return;
    }
    changer(ETATS.ENREGISTRE);
  }

  // Le compte connu du jeu pendant cette visite, vérifié comme ce que dit l'hôte : { identifiant,
  // role } ou null.
  function lireLeConnu() {
    try {
      const lu = connu();
      if (lu === null || typeof lu !== "object") return null;
      return lireLeCompte({ identifiant: lu.compte, role: lu.role });
    } catch {
      return null;
    }
  }

  // Lit la base si on ne l'a pas encore, puis envoie ce qui attend.
  async function synchroniser() {
    if (!ENVOIE.has(etat)) return;
    // La copie de l'ancienne page des exercices part toujours avant nos réponses (23/12/2026) : écrire
    // d'abord rendrait la version du serveur plus récente, et la copie perdrait, à la réunion, ce qui n'est
    // pas une réponse (le nom de l'application, celui de la créature, les défis).
    if (compte !== null && lesExercicesAttendent(carnet, compte) && !(await deposerLaCopieDesExercices())) return changer(ETATS.EN_ATTENTE);
    if (base === null) {
      const lu = await lireLaBase();
      if (lu === "panne") return changer(ETATS.EN_ATTENTE);
      if (lu === "deconnecte") return changer(ETATS.DECONNECTE);
      if (lu === "illisible") return changer(ETATS.ILLISIBLE);
    }
    await envoyer();
  }

  // Demande qui est connecté, lit sa progression, et renvoie ce qui attendait dans le carnet.
  // Sert aussi à redemander (voir REDEMANDE et ranger) : tout ce qu'on savait de l'hôte est oublié.
  async function ouvrirMaintenant() {
    // Les réponses jouées avant qu'on sache qui joue (l'hôte ne répondait pas, ou ne s'était pas
    // encore prononcé) : c'était bien le joueur de cette page, elles iront au compte que l'hôte
    // nommera. Celles d'un compte connu sont déjà dans son carnet ; celles jouées sans personne
    // de connecté, ou dans une progression illisible, ne vont à personne.
    const sansCompte = compte === null && (etat === ETATS.INJOIGNABLE || etat === ETATS.OUVERTURE);
    // Celles d'un compte connu sont dans son carnet ; on les garde aussi en mémoire, au cas où le
    // carnet aurait refusé de les écrire (plein) : elles iront à ce compte, et à lui seul.
    const memoire = GARDE.has(etat) && compte !== null ? { compte, reponses: enAttente } : null;
    enAttente = sansCompte ? enAttente : [];
    compte = null;
    classe = null;
    base = null;
    baseLocale = null;
    dateDeLaBase = "";
    // Les réponses qui attendent pour ce compte : son carnet, ce qui attendait déjà, et ce que la
    // séance gardait en mémoire pour lui.
    const reprendre = (qui) => reunirLesListes(lireLeCarnet(qui), memoire?.compte === qui ? reunirLesListes(memoire.reponses, enAttente) : enAttente);
    if (adresseCompte === null || adresseProgression === null) {
      changer(ETATS.SANS_HOTE);
      return etat;
    }
    let qui = null;
    let personne = false;
    try {
      const reponse = await demander(chercher, adresseCompte);
      if (reponse.status === 401) personne = true;
      else if (reponse.ok) qui = lireLeCompte(reponse.corps);
    } catch {
      // Pas de réseau : qui reste null.
    }
    // L'hôte ne répond pas, mais le jeu sait qui était connecté pendant cette visite : la règle du
    // journal, « une panne ne dit pas que le joueur est parti » (relecture de H3). Un élève connu
    // garde ses réponses à son nom ; un parent connu, comme en ligne, n'enregistre rien.
    const dejaConnu = qui === null && !personne ? lireLeConnu() : null;
    if (dejaConnu !== null && dejaConnu.role !== "eleve") {
      changer(ETATS.PARENT);
      return etat;
    }
    if (dejaConnu !== null) {
      compte = dejaConnu.identifiant;
      enAttente = reprendre(compte);
      baseLocale = lireLaCopieDesExercices(compte);
      changer(ETATS.SANS_RESEAU);
      ecrireLeCarnet();
      return etat;
    }
    if (qui === null) {
      // Personne, ou pas de réponse. Sur un appareil rattaché, la séance est celle de son
      // propriétaire (route A, H3) ; sinon, comme avant.
      const proprietaire = lireLeJoueur(carnet);
      if (proprietaire === null) {
        changer(personne ? ETATS.PERSONNE : ETATS.INJOIGNABLE);
        return etat;
      }
      compte = proprietaire;
      enAttente = reprendre(proprietaire);
      baseLocale = lireLaCopieDesExercices(proprietaire);
      changer(personne ? ETATS.AU_PROPRIETAIRE : ETATS.SANS_RESEAU);
      ecrireLeCarnet();
      return etat;
    }
    if (qui.role !== "eleve") {
      changer(ETATS.PARENT);
      return etat;
    }
    compte = qui.identifiant;
    classe = qui.classe ?? null;
    enAttente = reprendre(compte);
    if (lesExercicesAttendent(carnet, compte) && !(await deposerLaCopieDesExercices())) {
      // Les exercices faits sans réseau par l'ancienne page partent d'abord : le jeu les dépose lui-même
      // depuis le retrait (23/12/2026). Pas encore partis : on garde nos réponses, on n'écrit pas.
      baseLocale = lireLaCopieDesExercices(compte);
      changer(ETATS.EN_ATTENTE);
      ecrireLeCarnet();
      return etat;
    }
    const lu = await lireLaBase();
    if (lu === "illisible") changer(ETATS.ILLISIBLE);
    else if (lu === "deconnecte") changer(ETATS.DECONNECTE);
    else if (lu === "panne") changer(ETATS.EN_ATTENTE);
    else {
      // Ce qui est déjà chez l'hôte, ou que le parent a effacé depuis, ne part pas.
      enAttente = enAttente.filter((r) => !plusAEnvoyer(base, r));
      // L'état d'abord : c'est lui qui dit que les réponses se gardent dans le carnet, et l'envoi
      // doit pouvoir effacer celles qui sont parties.
      changer(enAttente.length > 0 ? ETATS.EN_ATTENTE : ETATS.ENREGISTRE);
    }
    // Les réponses ont désormais un compte : elles vont dans son carnet (si cet état les garde).
    ecrireLeCarnet();
    if (lu === "lue") await envoyer();
    return etat;
  }

  /*
    Range une réponse, la garde, et l'envoie.
    Reçoit : { item, jugement, tempsMs, date } : l'exercice joué (on n'en garde que le gabarit,
             les nombres tirés et la façon d'y répondre, « facon », depuis la tranche E3), ce
             que la correction a rendu, le temps de réponse, la date.
    Renvoie : une promesse, tenue quand l'envoi est fini.
    Lève une erreur pour une réponse qui ne s'enregistre pas (illisible, panne de Giac) : l'écran
    ne doit pas en donner.
  */
  function ranger({ item, jugement, tempsMs, date }) {
    const gardee = {
      // La façon de répondre n'est gardée que si l'exercice la dit (toujours, depuis E3).
      item: { gabarit: item.gabarit, coefficients: item.coefficients, ...(item.facon === undefined ? {} : { facon: item.facon }) },
      jugement: { verdict: jugement.verdict, erreur: jugement.erreur ?? null },
      tempsMs,
      date,
    };
    if (!estUneReponseValable(gardee)) throw new TypeError(`ranger : cette réponse ne s'enregistre pas (${jugement.verdict}, ${item.gabarit})`);
    enAttente.push(gardee);
    if (enAttente.length > REPONSES_GARDEES_AU_PLUS) enAttente.splice(0, enAttente.length - REPONSES_GARDEES_AU_PLUS);
    ecrireLeCarnet();
    // Si l'hôte ne répondait pas, ou que personne n'était connecté, on lui redemande qui joue :
    // s'il nomme le joueur, tout part.
    return enFile(() => (REDEMANDE_A_CHAQUE_REPONSE.has(etat) ? ouvrirMaintenant() : synchroniser()));
  }

  return {
    ouvrir: () => enFile(ouvrirMaintenant),
    vue,
    ranger,
    relancer: () => enFile(() => (REDEMANDE.has(etat) ? ouvrirMaintenant() : synchroniser())),
    get etat() { return etat; },
    get compte() { return compte; },
    get classe() { return classe; },
  };
}

/*
  ENVOIE les réponses de « Ma séance » qui attendent dans le carnet d'un compte, sans que la
  séance soit ouverte (route A, H3). Le jeu l'appelle quand il vient de déposer le journal d'un
  élève connecté : ce qui a été joué sans réseau part aussi, sans attendre la séance suivante.
  Reçoit : { chercher, carnet, retour, compte (l'élève connecté), horloge (facultative) }.
  Renvoie : une promesse de l'état de la séance après l'envoi, ou de null si rien n'attendait
            (aucun appel au réseau alors). L'hôte redit qui est connecté : si c'est un autre
            compte, rien ne part chez lui, et les réponses attendent.
*/
export async function envoyerLesReponsesGardees({ chercher, carnet, retour, compte, horloge }) {
  if (typeof compte !== "string") return null;
  let liste;
  try {
    liste = JSON.parse(carnet.getItem(cleDesReponses(compte)) ?? "[]");
  } catch {
    return null;
  }
  // Rien n'attend, ni dans la séance, ni dans la copie de l'ancienne page des exercices (23/12/2026) : rien à faire.
  if ((!Array.isArray(liste) || liste.length === 0) && !lesExercicesAttendent(carnet, compte)) return null;
  const seance = creerLaSeanceChezLHote({ chercher, carnet, retour, ...(horloge ? { horloge } : {}) });
  return seance.ouvrir();
}
