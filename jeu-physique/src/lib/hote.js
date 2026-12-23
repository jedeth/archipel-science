/*
  L'HÔTE : L'APPLI QUI A OUVERT LE JEU
  ====================================
  Le jeu de sciences tourne seul (dans l'APK, ou ouvert directement). Mais il peut aussi
  être ouvert par l'appli de la famille, qui le sert dans son dossier « /jeu-physique/ ».
  Elle lui laisse alors une adresse de retour : « /jeu-physique/?retour=/ » (retour.js).
  Cette appli, on l'appelle ici l'HÔTE.

  Depuis l'île « Les parenthèses » (28 novembre 2026), le jeu apprend deux choses de son
  hôte, et ce fichier est le seul endroit où il les apprend :

    1. LIRE où en est le joueur. L'hôte range son suivi à l'adresse « api/progression »,
       à côté de l'adresse de retour. Le jeu n'y regarde que trois choses :
         - « validees » : les compétences que l'hôte tient pour acquises ;
         - pour les autres, le compte des dernières réponses (« 7 réussites sur 10 ») ;
         - « creature » : le dragon du joueur, son stade (de 0, l'œuf, à 5) et son nom.
           Il se dessine dans le nid de l'île (depuis le 29 novembre 2026). C'est l'hôte
           qui le fait grandir : le jeu ne connaît pas ses règles, il lit le résultat.
       Tout le reste de la réponse est ignoré. Les compétences de « Ma séance » (« vec-milieu »…,
       en minuscules) ne passent pas NOM_DE_COMPETENCE, plus bas ; depuis le 22 décembre 2026
       (V2-E·a), leurs COMPTES sont lus quand même, par leur liste exacte (TOUTES_LES_COMPETENCES,
       jamais un nom inventé) : « Ta séance » choisit sur eux le programme du jour et la compétence
       sur laquelle insister. Avant, elle ne les voyait pas, et insistait toujours sur la première.
       Ce fichier n'écrit jamais chez l'hôte. Depuis le 10 décembre 2026 (tranche E2),
       « Ma séance » y écrit la progression, avec les précautions de l'appli : c'est
       src/seance/chez-l-hote.js, et lui seul.

    2. OUVRIR une étape. Une étape de l'île se joue chez l'hôte, à l'adresse
       « /?geste=IR_CARRE_PLUS&retour=… », où « retour » est l'adresse du jeu lui-même :
       c'est toujours la page qui ouvre qui dit où revenir.

  QUATRE PRUDENCES.
    - Sans adresse de retour, il n'y a pas d'hôte : aucune adresse, aucun appel au réseau.
    - Une adresse de retour qui pourrait mener sur un autre site compte pour « pas d'hôte ».
      retour.js l'a déjà écartée ; ce fichier revérifie, avec la même règle.
    - La réponse de l'hôte est lue avec méfiance. Ce qui est abîmé est laissé de côté ;
      une réponse illisible ne remplace jamais une bonne lecture.
    - La dernière bonne lecture est gardée dans le carnet du navigateur, pour les jours
      sans réseau. Si l'hôte répond que personne n'est connecté, elle est oubliée.

  L'APPAREIL PARTAGÉ. Le carnet du navigateur est le même pour tous ceux qui utilisent
  l'appareil. Deux gardes empêchent qu'un enfant voie la lecture d'un autre.
    - Chez l'hôte : depuis le 28 novembre 2026, il efface la note CLE_DE_LA_LECTURE chaque
      fois qu'un enfant se connecte ou se déconnecte. Lui seul sait quand cela arrive.
    - Ici : un onglet du jeu resté ouvert garde sa lecture en mémoire, et l'effacement de
      la note ne la lui retire pas. surveillerLHote, en bas de ce fichier, y veille : il
      relit la note quand un autre onglet y touche, et repose la question à l'hôte quand
      le joueur revient sur l'onglet.
  Ce qui reste : la note d'un enfant demeure dans le carnet tant qu'il ne s'est pas
  déconnecté, et quelques croisements rares entre deux onglets ne sont pas couverts (ils
  sont écrits dans CARTE-MAQUETTE.md, partie 11). Ce n'est qu'un affichage : aucune
  réussite n'est donnée ni perdue.

  La carte ne tient donc AUCUN second compte : une étape de l'île est dorée parce que
  l'hôte le dit (voir carte/parentheses.js, qui relie les étapes aux compétences).

  Logique pure : le carnet, le réseau, le document et la fenêtre sont passés en argument.
  La partie vivante est dans hote.svelte.js. Vérifié par hote.test.js.
*/

import { estUnCheminDuSite } from "./retour.js";
import { TOUTES_LES_COMPETENCES } from "../seance/programmes.js";

// La clé du carnet du navigateur où l'on garde la dernière lecture.
export const CLE_DE_LA_LECTURE = "jeu-physique:hote:v1";

// Combien de réponses on compte, au plus, pour une compétence : les dix dernières. C'est
// aussi la fenêtre que l'hôte regarde pour juger une compétence acquise. Ici, ce nombre ne
// décide de rien : il sert seulement à écrire « 7 réussites sur tes 10 dernières réponses ».
export const FENETRE = 10;

// Un site qui n'existe pas, pour faire lire une adresse relative par le lecteur d'adresses
// du langage (« .invalid » ne mène nulle part, c'est sa raison d'être).
const SITE_D_ESSAI = "https://site.invalid";

// Le nom d'une compétence chez l'hôte : des capitales, des chiffres, des tirets bas
// (« IR_CARRE_PLUS »). Tout autre nom est écarté, « __proto__ » et « constructor » compris.
const NOM_DE_COMPETENCE = /^[A-Z][A-Z0-9_]{0,39}$/;

// Les compétences de « Ma séance », dont on lit aussi les comptes (pas les « validees », que l'hôte
// tient pour ses gestes à lui). Une liste fermée : un nom qui n'y est pas est écarté.
const COMPETENCES_DE_LA_SEANCE = new Set(TOUTES_LES_COMPETENCES);
// Un nom dont on peut lire le compte : un geste de l'hôte, ou une compétence de la séance.
const nomDUnCompte = (nom) => NOM_DE_COMPETENCE.test(nom) || COMPETENCES_DE_LA_SEANCE.has(nom);

// Le début d'une date comme l'hôte en écrit : « 2026-11-20 », suivi ou non de l'heure.
const DEBUT_DE_DATE = /^\d{4}-\d{2}-\d{2}/;

// Combien de noms de compétences on retient, au plus, dans une réponse. L'hôte en a une
// dizaine ; une réponse qui en porterait des milliers n'est pas la sienne, et on ne veut
// pas la recopier dans le carnet.
export const NOMS_AU_PLUS = 200;

// Le dragon du joueur a six stades chez l'hôte, numérotés de 0 (l'œuf) à 5 (le dragon
// accompli). Les dessins sont dans carte/dragon.js.
export const DERNIER_STADE = 5;

// La longueur du nom d'un dragon, au plus : celle que l'hôte accepte lui-même.
const LETTRES_DU_NOM_AU_PLUS = 24;

// Les signes qui ne se voient pas : retour à la ligne, tabulation, et les autres codes de
// commande du clavier (du n° 0 au n° 31, et le n° 127).
const SIGNES_INVISIBLES = /[\u0000-\u001f\u007f]/g;

// Vrai si la valeur est un objet ordinaire : ni null, ni une liste.
function estUnObjet(valeur) {
  return typeof valeur === "object" && valeur !== null && !Array.isArray(valeur);
}

/**
  L'adresse où l'hôte range le suivi du joueur.
  Reçoit : l'adresse de retour ("/"), ou null.
  Renvoie : "/api/progression" ; null s'il n'y a pas d'hôte, ou si l'adresse de retour
            n'est pas un chemin de ce site (elle est revérifiée ici : voir retour.js).
  On ne garde de l'adresse de retour que son dossier : ni le nom de la page, ni ce qui
  suit le « ? ».
*/
export function adresseDeLaProgression(retour) {
  if (!estUnCheminDuSite(retour)) return null;
  const chemin = new URL(retour, SITE_D_ESSAI).pathname;
  return chemin.slice(0, chemin.lastIndexOf("/") + 1) + "api/progression";
}

/**
  L'adresse qui ouvre chez l'hôte l'atelier d'une compétence.
  Reçoit : retour : l'adresse de retour vers l'hôte ("/"), ou null ;
           geste  : le nom de la compétence chez l'hôte ("IR_CARRE_PLUS") ;
           ici    : l'adresse du jeu, où l'hôte ramènera ("/jeu-physique/?retour=/").
  Renvoie : "/?geste=IR_CARRE_PLUS&retour=%2Fjeu-physique%2F%3Fretour%3D%2F" ; null s'il
            n'y a pas d'hôte, pas de geste, ou si l'adresse de retour n'est pas un chemin
            de ce site.
  L'adresse du jeu est glissée dans « retour », signes compris (« %2F » est un « / ») :
  l'hôte la retrouve telle quelle en la lisant.
*/
export function adresseDUneEtape(retour, geste, ici) {
  if (!estUnCheminDuSite(retour) || typeof geste !== "string" || geste === "") return null;
  const adresse = new URL(retour, SITE_D_ESSAI);
  adresse.searchParams.set("geste", geste);
  adresse.searchParams.set("retour", ici);
  return adresse.pathname + adresse.search;
}

/**
  Lit le dragon du joueur, avec méfiance. Sert deux fois : pour la réponse de l'hôte, et
  pour la note relue dans le carnet du navigateur.
  Reçoit : ce qui est écrit dans « creature » (n'importe quoi).
  Renvoie : toujours un objet { stade, nom } :
              stade : un entier de 0 (l'œuf) à DERNIER_STADE. Un entier plus grand vaut
                      DERNIER_STADE, comme chez l'hôte : si le dragon gagne un jour un
                      stade, un jeu resté ancien montre un dragon accompli, pas un œuf.
                      Tout le reste (négatif, pas entier, pas un nombre) redevient 0 ;
              nom   : le nom donné par le joueur ("Braise"), nettoyé, ou null s'il n'en
                      a pas donné.
  Le nom reste un simple texte. Les écrans l'écrivent comme tel, jamais comme du code.
*/
export function lireLaCreature(valeur) {
  if (!estUnObjet(valeur)) return { stade: 0, nom: null };
  const stade = Number.isInteger(valeur.stade) && valeur.stade >= 0 ? Math.min(valeur.stade, DERNIER_STADE) : 0;
  let nom = null;
  if (typeof valeur.nom === "string") {
    // On retire les signes invisibles (retour à la ligne, tabulation…), puis les espaces
    // du bord, et l'on coupe à la longueur que l'hôte accepte lui-même.
    const propre = valeur.nom.replace(SIGNES_INVISIBLES, "").trim().slice(0, LETTRES_DU_NOM_AU_PLUS).trim();
    if (propre !== "") nom = propre;
  }
  return { stade, nom };
}

// L'EN-TÊTE DES CARTES (16/12/2026, PROCHAINE-TRANCHE.md de 20 h 15, réponse 5, tranche M4b) :
// ce que le parent a choisi d'écrire en tête des briques de son enfant, rangé par l'appli dans la
// progression, clé « enTeteDesCartes ». Une valeur inconnue, ou pas de valeur : « classe ».
// Les quatre valeurs sont écrites une fois, dans commun/en-tete-des-cartes.js.
import { EN_TETES_DES_CARTES as REGLAGES, lireLEnTeteDesCartes } from "../../../commun/en-tete-des-cartes.js";
// Le chapitre du moment (23/12/2026) : les clés et les états sont écrits une fois, dans commun/chapitres-du-moment.js.
import { lireLesChapitres } from "../../../commun/chapitres-du-moment.js";
export const EN_TETES_DES_CARTES = REGLAGES.map((e) => e.valeur);
export const lireLEnTete = lireLEnTeteDesCartes;

/**
  Lit la réponse de l'hôte, avec méfiance.
  Reçoit : ce que l'hôte a répondu, déjà déplié du JSON (n'importe quoi).
  Renvoie : une LECTURE, { validees, comptes, creature } :
              validees : la liste des compétences acquises, ["DIST", "SIGNE"] ;
              comptes  : pour chaque compétence qui a des réponses, combien de justes
                         parmi les dernières : { DOUBLE: { justes: 3, sur: 4 } } ;
              creature : le dragon du joueur, { stade: 2, nom: "Braise" } (voir
                         lireLaCreature). Sans dragon dans la réponse : un œuf sans nom ;
              enTeteDesCartes : "classe", "cycle", "les-deux" ou "rien" (lireLEnTete).
            Renvoie null si la réponse n'est pas un objet : elle est abîmée.
  Un objet vide est une vraie réponse : celle d'un compte tout neuf.
*/
export function lireLaReponse(corps) {
  if (!estUnObjet(corps)) return null;

  // Les compétences validées : l'hôte note pour chacune la date du jour où il l'a jugée
  // acquise ("2026-11-20T10:00:00.000Z"). Ce qui n'a pas la forme d'une date ne valide rien.
  const validees = [];
  if (estUnObjet(corps.validees)) {
    for (const [nom, date] of Object.entries(corps.validees)) {
      if (validees.length >= NOMS_AU_PLUS) break;
      if (NOM_DE_COMPETENCE.test(nom) && typeof date === "string" && DEBUT_DE_DATE.test(date)) validees.push(nom);
    }
  }

  // Le compte des dernières réponses, compétence par compétence.
  const comptes = [];
  if (estUnObjet(corps.competences)) {
    for (const [nom, suivi] of Object.entries(corps.competences)) {
      if (comptes.length >= NOMS_AU_PLUS) break;
      if (!nomDUnCompte(nom) || !estUnObjet(suivi) || !Array.isArray(suivi.tentatives)) continue;
      const dernieres = suivi.tentatives.slice(-FENETRE);
      if (dernieres.length === 0) continue;
      const justes = dernieres.filter((reponse) => estUnObjet(reponse) && reponse.juste === true).length;
      comptes.push([nom, { justes, sur: dernieres.length }]);
    }
  }
  return { validees, comptes: Object.fromEntries(comptes), creature: lireLaCreature(corps.creature), enTeteDesCartes: lireLEnTete(corps.enTeteDesCartes), ...reglagesDuParent(corps) };
}

/**
  Les réglages du parent qui voyagent avec la lecture : des drapeaux, présents seulement quand
  ils valent true (une lecture sans eux est la même qu'avant).
    montrerEnPreparation  les étapes en préparation ouvertes à l'enfant (17 décembre 2026) ;
    lectureAVoixHaute     le 🔊 des consignes (21 décembre 2026, V2-J) : comme le reste de la
                          lecture, il est gardé dans le carnet, et marche donc sans réseau ;
    chapitresDuMoment     le chapitre que la classe étudie et ceux qu'elle a vus (23 décembre 2026,
                          l'entraînement de 4e) : { « 4e-puissances » : « en-ce-moment », … }, relu par
                          lireLesChapitres (une clé ou un état inconnu est ignoré) ; présent seulement
                          s'il n'est pas vide. Gardé dans le carnet comme le reste.
  Reçoit : la réponse de l'hôte, ou la note du carnet. Renvoie : un objet, vide ou avec ces drapeaux.
*/
function reglagesDuParent(source) {
  return {
    ...(source.montrerEnPreparation === true ? { montrerEnPreparation: true } : {}),
    ...(source.lectureAVoixHaute === true ? { lectureAVoixHaute: true } : {}),
    ...(Object.keys(lireLesChapitres(source.chapitresDuMoment)).length > 0 ? { chapitresDuMoment: lireLesChapitres(source.chapitresDuMoment) } : {}),
  };
}

/**
  Faut-il cacher les étapes en préparation (17 décembre 2026, correctif C) ?
  Reçoit : present, vrai si une appli a ouvert le jeu (un enfant y est connecté) ; la lecture de l'hôte.
  Renvoie : true pour un enfant à qui le parent n'a pas ouvert ces étapes ; false sans hôte (le jeu
  ouvert seul, le parent) ou quand le réglage « montrerEnPreparation » est coché.
*/
export function cacherLesEtapesEnPreparation(present, lecture) {
  return present === true && lecture?.montrerEnPreparation !== true;
}

/**
  Garde une lecture dans le carnet du navigateur, pour les jours sans réseau.
  Reçoit : le carnet (window.localStorage, ou rien) et une lecture. Ne renvoie rien.
  Un carnet absent, plein ou interdit n'est pas une panne : la lecture n'est pas gardée.
*/
export function garderLaLecture(stockage, lecture) {
  try {
    stockage.setItem(CLE_DE_LA_LECTURE, JSON.stringify({ version: 1, ...lecture }));
  } catch {
    // Pas de carnet : tant pis.
  }
}

/**
  Relit la dernière lecture gardée.
  Reçoit : le carnet du navigateur (ou rien).
  Renvoie : une lecture { validees, comptes, creature }, ou null s'il n'y en a pas ou si
            la note est abîmée. Chaque morceau est revérifié : le carnet est un simple
            texte, que n'importe qui peut avoir retouché.
  Une note écrite avant le 29 novembre 2026 n'a pas de dragon : elle se lit quand même,
  avec un œuf sans nom, le temps que l'hôte réponde.
*/
export function derniereLecture(stockage) {
  let note;
  try {
    note = JSON.parse(stockage.getItem(CLE_DE_LA_LECTURE));
  } catch {
    return null;
  }
  if (!estUnObjet(note) || note.version !== 1 || !Array.isArray(note.validees) || !estUnObjet(note.comptes)) return null;

  const validees = note.validees.filter((nom) => typeof nom === "string" && NOM_DE_COMPETENCE.test(nom));
  const comptes = Object.entries(note.comptes).filter(([nom, compte]) =>
    nomDUnCompte(nom) && estUnObjet(compte) &&
    Number.isInteger(compte.justes) && Number.isInteger(compte.sur) &&
    compte.sur >= 1 && compte.sur <= FENETRE && compte.justes >= 0 && compte.justes <= compte.sur,
  ).map(([nom, compte]) => [nom, { justes: compte.justes, sur: compte.sur }]);
  return { validees, comptes: Object.fromEntries(comptes), creature: lireLaCreature(note.creature), enTeteDesCartes: lireLEnTete(note.enTeteDesCartes), ...reglagesDuParent(note) };
}

/*
  LES ÉTAPES DORÉES TOUT DE SUITE (23 décembre 2026, PROCHAINE-TRANCHE.md § 2). Quand une série de l'île fait
  passer sa compétence au seuil, la séance la note dans « validees » (../seance/seance.js) ; mais la carte
  lisait les étapes dorées chez l'hôte seulement, et, hors ligne, l'étape attendait le retour du réseau.
  Les compétences validées par la séance sont donc gardées aussi dans le carnet (CLE_DES_VALIDEES_LOCALES),
  et la lecture montrée les ajoute aux siennes : l'étape se dore aussitôt. Quand l'hôte les a à son tour, elles
  sortent du carnet. Une étape dorée ne se dédore pas : on ne fait qu'ajouter.
  Même préfixe que la lecture : l'appli efface la note à chaque connexion et déconnexion.
*/
export const CLE_DES_VALIDEES_LOCALES = "jeu-physique:hote:validees-locales:v1";

// Les compétences validées par la séance, pas encore chez l'hôte ([] s'il n'y en a pas, ou si la note est abîmée).
export function valideesLocales(stockage) {
  try {
    const note = JSON.parse(stockage.getItem(CLE_DES_VALIDEES_LOCALES));
    return Array.isArray(note) ? note.filter((nom) => typeof nom === "string" && NOM_DE_COMPETENCE.test(nom)) : [];
  } catch {
    return [];
  }
}

/*
  Garde les compétences validées par la séance, moins celles que l'hôte a déjà.
  Reçoit : le carnet, les compétences (« IR_CARRE_PLUS »…), et la lecture de l'hôte (ou null).
  Renvoie : la liste gardée. Un carnet absent ou plein n'est pas une panne.
*/
export function garderDesValidees(stockage, noms, lecture) {
  const chezLHote = new Set(lecture?.validees ?? []);
  const liste = [...new Set([...valideesLocales(stockage), ...noms])].filter((nom) => typeof nom === "string" && NOM_DE_COMPETENCE.test(nom) && !chezLHote.has(nom));
  try {
    if (liste.length === 0) stockage.removeItem(CLE_DES_VALIDEES_LOCALES);
    else stockage.setItem(CLE_DES_VALIDEES_LOCALES, JSON.stringify(liste));
  } catch {
    // Pas de carnet : l'étape se dorera au retour du réseau.
  }
  return liste;
}

/*
  La lecture montrée : celle de l'hôte, ses étapes dorées augmentées de celles que la séance a validées.
  Reçoit : la lecture (ou null), la liste locale. Renvoie : la lecture (la même si rien n'est à ajouter),
           ou null sans lecture.
*/
export function avecLesValideesLocales(lecture, locales) {
  if (lecture === null || locales.length === 0) return lecture;
  return { ...lecture, validees: [...new Set([...lecture.validees, ...locales])] };
}

/**
  Oublie la lecture gardée. Reçoit : le carnet du navigateur (ou rien). Ne renvoie rien.
*/
export function oublierLaLecture(stockage) {
  try {
    stockage.removeItem(CLE_DE_LA_LECTURE);
  } catch {
    // Pas de carnet : rien à oublier.
  }
}

/**
  Demande à l'hôte où en est le joueur.
  Reçoit : retour         : l'adresse de retour vers l'hôte, ou null ;
           stockage       : le carnet du navigateur (ou rien) ;
           chercher       : la fonction qui appelle le réseau (fetch, ou une fausse pour
                            les essais) ;
           encoreAttendue : une fonction qui dit, une fois la réponse arrivée, si on
                            l'attend toujours. Elle répond non quand une question plus
                            récente a été posée entre-temps. Par défaut : toujours oui.
  Renvoie (plus tard : c'est une promesse, elle ne casse jamais) { etat, lecture } :
    "sans-hote"   : pas d'adresse de retour, ou une adresse qui mènerait ailleurs. Aucun
                    appel, lecture null.
    "lue"         : l'hôte a répondu. Sa lecture est rendue, et gardée dans le carnet.
    "refusee"     : l'hôte répond que personne n'est connecté. Lecture null, et la lecture
                    gardée est oubliée.
    "injoignable" : pas de réseau, panne, réponse illisible. On rend la dernière lecture
                    gardée (ou null s'il n'y en a pas).
    "depassee"    : la réponse n'est plus attendue. Lecture null, à ne pas montrer ; le
                    carnet n'est ni écrit ni vidé.
*/
export async function interrogerLHote(retour, stockage, chercher, encoreAttendue = () => true) {
  const adresse = adresseDeLaProgression(retour);
  if (adresse === null) return { etat: "sans-hote", lecture: null };
  const DEPASSEE = { etat: "depassee", lecture: null };
  try {
    // « no-store » : on veut la réponse du moment, pas une copie gardée par le navigateur.
    const reponse = await chercher(adresse, { cache: "no-store", headers: { Accept: "application/json" } });
    if (reponse.status === 401 || reponse.status === 403) {
      if (!encoreAttendue()) return DEPASSEE;
      oublierLaLecture(stockage);
      return { etat: "refusee", lecture: null };
    }
    if (reponse.ok) {
      // Déplier la réponse prend encore un instant : on ne demande qu'ensuite si elle est
      // toujours attendue, juste avant d'écrire.
      const lecture = lireLaReponse(await reponse.json());
      if (!encoreAttendue()) return DEPASSEE;
      if (lecture !== null) {
        garderLaLecture(stockage, lecture);
        return { etat: "lue", lecture };
      }
    }
  } catch {
    // Pas de réseau, ou une réponse qui n'est pas du JSON : même suite que pour une panne.
  }
  if (!encoreAttendue()) return DEPASSEE;
  return { etat: "injoignable", lecture: derniereLecture(stockage) };
}

/**
  Surveille ce qui peut rendre périmée la lecture qu'un onglet du jeu garde en mémoire.
  Un onglet resté ouvert ne sait pas, tout seul, que le compte a changé à côté : un autre
  enfant s'est connecté dans un autre onglet, ou le joueur vient de finir une série
  d'exercices. Trois signaux du navigateur le lui apprennent.

    1. « visibilitychange » : le joueur revient sur l'onglet. On relit la note du carnet
       (l'hôte l'a peut-être effacée), puis on repose la question à l'hôte.
    2. « pageshow » avec « persisted » : le navigateur ressort la page de sa réserve,
       telle qu'elle était (bouton « page précédente »). Même suite.
    3. « storage » : un AUTRE onglet vient de toucher au carnet. Le navigateur ne prévient
       jamais l'onglet qui a écrit lui-même. Si c'est la note de la lecture (ou tout le
       carnet, « key » vaut alors null), on la relit. On ne repose pas la question à cet
       instant : l'hôte efface la note juste AVANT de fermer la session, la réponse
       pourrait encore être celle de l'enfant qui part. La question sera reposée quand le
       joueur reviendra sur l'onglet, ou quand la carte s'affichera de nouveau.

  Reçoit un objet :
    document   : le document de la page (on y écoute « visibilitychange », on y lit
                 « visibilityState ») ;
    fenetre    : la fenêtre de la page (on y écoute « pageshow » et « storage ») ;
    relire     : fonction sans argument. Remplace la lecture en mémoire par la note du
                 carnet, et tient pour dépassée toute réponse encore en route ;
    interroger : fonction sans argument. Repose la question à l'hôte.
  Renvoie : une fonction sans argument, qui arrête la surveillance (plus personne n'écoute).
*/
export function surveillerLHote({ document, fenetre, relire, interroger }) {
  // Le joueur est de retour : la note d'abord (tout de suite), l'hôte ensuite (un instant).
  // Ne reçoit rien, ne renvoie rien.
  const auRetour = () => {
    relire();
    interroger();
  };
  // Signal 1. L'onglet vient de passer devant ou derrière : seul « devant » nous intéresse.
  // Ne reçoit rien, ne renvoie rien.
  const quandLOngletChange = () => {
    if (document.visibilityState === "visible") auRetour();
  };
  // Signal 2. Reçoit : l'événement « pageshow » ; « persisted » y vaut vrai quand la page
  // ressort de la réserve, faux quand elle vient d'être chargée. Ne renvoie rien.
  const quandLaPageRessort = (evenement) => {
    if (evenement.persisted) auRetour();
  };
  // Signal 3. Reçoit : l'événement « storage » ; « key » y est la clé touchée par l'autre
  // onglet, ou null s'il a vidé tout le carnet. Ne renvoie rien.
  const quandLeCarnetChange = (evenement) => {
    if (evenement.key === CLE_DE_LA_LECTURE || evenement.key === null) relire();
  };
  document.addEventListener("visibilitychange", quandLOngletChange);
  fenetre.addEventListener("pageshow", quandLaPageRessort);
  fenetre.addEventListener("storage", quandLeCarnetChange);
  return () => {
    document.removeEventListener("visibilitychange", quandLOngletChange);
    fenetre.removeEventListener("pageshow", quandLaPageRessort);
    fenetre.removeEventListener("storage", quandLeCarnetChange);
  };
}
