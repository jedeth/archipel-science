/*
  LA SONDE : LE SERVEUR EST-IL LÀ ?
  =================================
  La synchro pour un serveur intermittent (PROCHAINE-TRANCHE.md du 20/12/2026 ;
  journal/2026-12-20-synchro-serveur-intermittent.md).

  Le serveur n'est allumé qu'environ un jour par semaine ; les appareils des garçons, eux, ont
  presque toujours du réseau. La synchronisation existe (depot.js), mais elle ne partait que sur
  trois évènements : le retour sur l'onglet, le retour du RÉSEAU DE L'APPAREIL (« online »), et la
  carte à l'écran. Un appareil qui garde son réseau pendant que seul le serveur dort ne voyait donc
  jamais le serveur revenir : la synchro ne tombait juste que par chance.

  Un serveur éteint ne peut prévenir personne. C'est donc l'appli qui le SONDE (GET /api/etat, une
  route publique et minuscule, olympiade/serveur.js) : au lancement, au retour sur l'onglet, au
  retour du réseau, et toutes les quatre minutes tant que l'appli est ouverte et visible. Quand une
  sonde échoue, la suivante recule (1 min, 2, 5, puis 10 au plus) ; dès qu'une réussit, on revient
  aux quatre minutes. Quand le serveur répond, la synchronisation déjà écrite part (si la dernière
  n'a pas abouti), et la version qu'il sert est comparée à celle de l'appli.

  Ce fichier tient les règles, toutes pures : la cadence (delaiAvantLaSonde), la lecture de la
  réponse (lireLEtat, sonder), la comparaison des versions (laVersionDiffere), faut-il relancer la
  synchronisation (laSynchroEstAFaire), et le carnet de la synchro avec sa phrase (« Synchronisé le
  20/12 à 15 h 42 », « Hors ligne depuis le… »). La partie vivante est dans depot.svelte.js.
  Vérifié par sonde.test.js, et le scénario entier par sonde-vivante.test.js.
*/
import { DELAI_DU_RESEAU_MS, adresseDeLEtat, demander } from "./depot.js";

const MINUTE = 60 * 1000;

// Entre deux sondes, quand le serveur répond : quatre minutes. La fenêtre est d'un jour entier :
// une sonde de temps en temps suffit à l'attraper, sans user la batterie ni les données.
export const ENTRE_DEUX_SONDES_MS = 4 * MINUTE;

// Le recul, quand les sondes échouent : après le premier échec, une minute (le serveur a peut-être
// seulement hoqueté) ; puis deux, cinq, et dix au plus.
export const RECUL_MS = [1 * MINUTE, 2 * MINUTE, 5 * MINUTE, 10 * MINUTE];

/**
  Combien attendre avant la prochaine sonde.
  Reçoit : le nombre d'échecs de suite (0 : la dernière sonde a réussi).
  Renvoie : un délai, en millisecondes : 4 min après une réussite ; 1, 2, 5, puis 10 min après 1, 2,
            3, 4 échecs et plus.
*/
export function delaiAvantLaSonde(echecsDeSuite) {
  if (!Number.isInteger(echecsDeSuite) || echecsDeSuite <= 0) return ENTRE_DEUX_SONDES_MS;
  return RECUL_MS[Math.min(echecsDeSuite, RECUL_MS.length) - 1];
}

// Vrai si la valeur est un objet ordinaire : ni null, ni une liste.
function estUnObjet(valeur) {
  return typeof valeur === "object" && valeur !== null && !Array.isArray(valeur);
}

/**
  Vrai si la valeur est une version du jeu : { date, commit }, deux textes non vides (la forme de
  __VERSION_DU_JEU__, vite.config.js).
*/
export function estUneVersion(valeur) {
  return estUnObjet(valeur) && typeof valeur.date === "string" && valeur.date !== ""
    && typeof valeur.commit === "string" && valeur.commit !== "";
}

/**
  Lit la réponse de /api/etat, avec méfiance (une réponse abîmée compte pour une absence).
  Reçoit : le corps de la réponse, lu comme du JSON (ou null).
  Renvoie : { version } (version : { date, commit }, ou null si le serveur ne la dit pas), ou null
            si ce n'est pas la réponse du serveur (« enLigne » doit valoir true).
*/
export function lireLEtat(corps) {
  if (!estUnObjet(corps) || corps.enLigne !== true) return null;
  return { version: estUneVersion(corps.version) ? { date: corps.version.date, commit: corps.version.commit } : null };
}

/**
  SONDE le serveur, une fois.
  Reçoit : { retour (l'adresse de retour vers l'hôte, ou null), chercher (window.fetch),
           delaiMs (DELAI_DU_RESEAU_MS : un serveur éteint échoue au plus tard au bout de ce délai) }.
  Renvoie : une promesse de { version } si le serveur a répondu (voir lireLEtat), ou de null : pas
            d'hôte, pas de réponse à temps, une erreur du relais (le serveur redémarre), une réponse
            qui n'est pas la sienne. Ne lève jamais d'erreur.
*/
export async function sonder({ retour, chercher, delaiMs = DELAI_DU_RESEAU_MS }) {
  const adresse = adresseDeLEtat(retour);
  if (adresse === null) return null;
  try {
    // « no-store » : la réponse du moment, pas une copie gardée par le navigateur.
    const reponse = await demander(chercher, adresse, { cache: "no-store", headers: { Accept: "application/json" } }, delaiMs);
    return reponse.ok ? lireLEtat(reponse.corps) : null;
  } catch {
    return null;
  }
}

/**
  Le serveur sert-il une autre version que celle de l'appli ?
  Reçoit : la version du serveur et celle de l'appli (__VERSION_DU_JEU__), { date, commit } ou null.
  Renvoie : true seulement si les deux sont connues et diffèrent. On ne cherche pas laquelle est la
            plus récente (la date n'a ni année ni heure) : le serveur dit la vérité, et une version
            retirée (un retour arrière) doit aussi descendre sur les appareils.
*/
export function laVersionDiffere(serveur, appli) {
  if (!estUneVersion(serveur) || !estUneVersion(appli)) return false;
  return serveur.date !== appli.date || serveur.commit !== appli.commit;
}

/**
  Quand une sonde réussit, faut-il lancer la synchronisation ?
  Reçoit : l'état de la dernière synchronisation (depot.vue.etat : voir synchroniser, depot.js).
  Renvoie : false si elle a abouti (« depose »), ou s'il n'y a rien à synchroniser (« parent »,
            « sans-hote ») ; true sinon : pas encore de réponse, une panne, personne de connecté…
  Pourquoi pas à chaque sonde : chaque synchronisation passe par la session, et la fait glisser. Un
  onglet laissé ouvert et visible garderait alors la session d'un enfant ouverte sans fin, contre la
  règle d'une heure sans activité (demande de Jérôme). Tant que le serveur reste allumé, les
  déclencheurs d'avant (la carte, le retour sur l'onglet, le réseau) suivent comme avant.
*/
export function laSynchroEstAFaire(etat) {
  return etat !== "depose" && etat !== "parent" && etat !== "sans-hote";
}

/*
  LE CARNET DE LA SYNCHRO, une page du stockage de l'appareil : { reussie, horsLigne }.
    « reussie »   : quand la dernière synchronisation a abouti (le journal déposé), ou null ;
    « horsLigne » : depuis quand le serveur ne répond plus (le premier échec depuis le dernier
                    contact), ou null s'il répondait au dernier essai.
  Deux dates ISO. L'appareil les garde d'une visite à l'autre : ouvert une semaine plus tard, le jeu
  sait encore dire depuis quand il n'a pas vu le serveur.
*/
export const CLE_DE_LA_SYNCHRO = "jeu-physique:synchro:v1";

// Vrai si la valeur est une date ISO lisible.
function estUneDate(valeur) {
  return typeof valeur === "string" && !Number.isNaN(Date.parse(valeur));
}

/** Un carnet vide : rien n'est encore arrivé. */
export function carnetVide() {
  return { reussie: null, horsLigne: null };
}

/**
  Lit le carnet de la synchro.
  Reçoit : le stockage du navigateur, ou null. Renvoie : { reussie, horsLigne } ; un carnet vide si
           le stockage manque, refuse, ou garde une page abîmée.
*/
export function lireLeCarnetDeSynchro(stockage) {
  try {
    const page = JSON.parse(stockage?.getItem(CLE_DE_LA_SYNCHRO) ?? "null");
    if (!estUnObjet(page)) return carnetVide();
    return {
      reussie: estUneDate(page.reussie) ? page.reussie : null,
      horsLigne: estUneDate(page.horsLigne) ? page.horsLigne : null,
    };
  } catch {
    return carnetVide();
  }
}

/**
  Écrit le carnet de la synchro.
  Reçoit : le stockage (ou null), et le carnet. Renvoie : true si c'est écrit.
*/
export function ecrireLeCarnetDeSynchro(stockage, carnet) {
  try {
    if (!stockage) return false;
    stockage.setItem(CLE_DE_LA_SYNCHRO, JSON.stringify({ reussie: carnet.reussie, horsLigne: carnet.horsLigne }));
    return true;
  } catch {
    return false;
  }
}

/**
  Note un contact avec le serveur, ou son absence.
  Reçoit : le carnet ; { joint (le serveur a répondu), synchronise (la synchronisation a abouti) } ;
           maintenant (une date ISO).
  Renvoie : le carnet neuf. Sans réponse, « horsLigne » garde la date du PREMIER échec ; une réponse
            l'efface. Seule une synchronisation aboutie change « reussie ».
*/
export function noterLeContact(carnet, { joint, synchronise = false }, maintenant) {
  if (!joint) return { reussie: carnet.reussie, horsLigne: carnet.horsLigne ?? maintenant };
  return { reussie: synchronise ? maintenant : carnet.reussie, horsLigne: null };
}

/**
  Une date du carnet, dite simplement, à l'heure de l'appareil : « 20/12 à 15 h 42 ».
  Reçoit : une date ISO. Renvoie : le texte, ou null si la date est illisible.
*/
export function dateDeLaSynchro(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  const deux = (nombre) => String(nombre).padStart(2, "0");
  return `${deux(date.getDate())}/${deux(date.getMonth() + 1)} à ${date.getHours()} h ${deux(date.getMinutes())}`;
}

/**
  LA PHRASE DE LA SYNCHRO, discrète, tout en bas de l'accueil : pour que Jérôme voie que ça marche.
  Un état lisible, sans score, sans chrono, sans alerte.
  Reçoit : { carnet ({ reussie, horsLigne }), etat (depot.vue.etat) }.
  Renvoie : la phrase, ou null (rien à dire : pas d'hôte, un compte parent, ou rien encore).
*/
export function phraseDeLaSynchro({ carnet, etat }) {
  if (etat === "sans-hote" || etat === "parent") return null;
  const { reussie, horsLigne } = carnet ?? carnetVide();
  const derniere = reussie !== null ? ` Dernière synchronisation le ${dateDeLaSynchro(reussie)}.` : "";
  if (horsLigne !== null) return `Hors ligne depuis le ${dateDeLaSynchro(horsLigne)}.${derniere}`;
  if (etat === "personne") return `Le serveur répond, mais personne n'est connecté : la synchronisation attend une connexion.${derniere}`;
  if (reussie !== null) return `Synchronisé le ${dateDeLaSynchro(reussie)}.`;
  return null;
}
