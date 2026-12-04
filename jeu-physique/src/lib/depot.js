/*
  LE DÉPÔT DU JOURNAL : CE QUE LE JEU CONFIE À L'APPLI DE LA FAMILLE
  ==================================================================
  Le journal du joueur (journal.js) vit dans le navigateur d'UN appareil. Tant qu'il n'est
  que là, un enfant qui change d'appareil repart d'une carte grise, et le parent ne voit
  rien. Depuis le 4 décembre 2026, le jeu DÉPOSE donc le journal chez son hôte, l'appli de
  la famille (voir hote.js), qui en garde un exemplaire par enfant : c'est « la vérité ».

  TROIS RÈGLES, et tout le reste en découle.

    1. QUI JOUE. Un fait noté pendant qu'un compte est connecté porte le nom de ce compte.
       Sinon, il porte le nom de l'enfant à qui l'appareil est RATTACHÉ. Sinon, il ne
       porte pas de nom.

    2. LE DÉPÔT. Quand un élève est connecté, le jeu dépose dans SON journal les faits
       qui portent son nom, quel que soit l'appareil. Un parent ne dépose jamais.

    3. LE RATTACHEMENT. Le jeu demande une fois : « Cet appareil est-il à toi ? ».
       Oui : les faits sans nom de l'appareil deviennent les siens, et l'appareil REÇOIT
       son journal (ce qu'il a fait ailleurs arrive ici). Non : la réponse est retenue,
       et l'appareil ne reçoit rien.

  COMMENT SE PARLENT LE JEU ET L'HÔTE. Deux adresses, à côté de l'adresse de retour :
    - « api/compte » : qui est connecté ? { identifiant, role }. Statut 401 : personne.
    - « api/journal » : le dépôt. Le jeu envoie { faits, depuis } ; l'hôte range les faits
      qu'il ne connaissait pas, et rend { curseur, faits, encore, reparti, lignes }.
        « depuis »  : le rang de la première ligne que l'appareil n'a pas encore lue chez
                      l'hôte, ou null s'il ne veut rien recevoir ;
        « curseur » : le rang où reprendre la prochaine fois ;
        « faits »   : les lignes lues à partir de « depuis » ;
        « encore »  : vrai s'il reste des lignes à lire ;
        « reparti » : vrai si « depuis » dépassait la fin du fichier, donc si l'hôte a
                      perdu des lignes (un fichier remis d'une sauvegarde) ;
        « lignes »  : le nombre de lignes du fichier. Il ne fait que grandir : le voir
                      baisser dit aussi que le fichier a été remis d'une sauvegarde.
      Chaque envoi porte l'en-tête « X-Journal-Compte » : le nom du compte pour qui le jeu
      croit déposer. Si un autre enfant s'est connecté entre-temps dans un autre onglet,
      l'hôte refuse (statut 403, « autre-compte ») au lieu de ranger chez le mauvais enfant.

  CE QUE LE JEU RETIENT, dans une page du stockage (CLE_DU_DEPOT) :
      { version, pour, curseur, lignes, deposes, refus }
        « pour »    : le compte dont la page tient les comptes. Elle n'en suit qu'UN à la
                      fois : si un autre enfant se connecte, on repart d'une page neuve.
                      Rien n'est perdu : l'hôte reconnaît les faits qu'il a déjà.
        « deposes » : les identifiants des faits dont on SAIT qu'ils sont chez l'hôte ;
        « refus »   : les comptes qui ont répondu « Non, cet appareil n'est pas à moi ».
                      Cette liste-là survit au changement de compte.

  QUATRE PRUDENCES.
    - Sans adresse de retour, il n'y a pas d'hôte : aucun appel au réseau (l'APK, ou le
      jeu ouvert seul, ne dépose pas).
    - Tout ce qui vient du réseau est lu avec méfiance : une réponse abîmée compte pour
      une panne, et une panne ne change rien. Le dépôt reprendra la prochaine fois.
    - Un fait envoyé n'est marqué « déposé » qu'après la réponse de l'hôte. Envoyer deux
      fois le même fait est sans danger : l'hôte le reconnaît à son identifiant.
    - Le journal de l'appareil n'est jamais raccourci. Ce que l'hôte rend s'y AJOUTE.

  Logique pure : le stockage, le réseau et le journal sont passés en argument. La partie
  vivante est dans depot.svelte.js. Vérifié par depot.test.js.
*/

import { estUnCheminDuSite } from "./retour.js";
import { CARTE_GAGNEE, CLE_DU_JOUEUR, PARCOURS_EFFACE, estUnFait, lireLeJoueur } from "./journal.js";

// La clé du stockage où le jeu retient où en est son dépôt.
export const CLE_DU_DEPOT = "jeu-physique:depot:v1";
export const VERSION_DU_DEPOT = 1;

// Combien de faits au plus dans un envoi : la limite que l'hôte accepte.
export const FAITS_PAR_ENVOI = 200;

// L'en-tête qui dit à l'hôte pour quel compte le jeu croit déposer.
export const ENTETE_DU_JOURNAL = "X-Journal-Compte";

// Combien d'allers et retours au plus dans une synchronisation. Un journal d'enfant tient
// en un ou deux ; ce plafond empêche seulement de tourner sans fin si l'hôte déraille.
export const TOURS_AU_PLUS = 50;

// Le nom d'un compte chez l'hôte : des minuscules, des chiffres, des tirets.
const NOM_DE_COMPTE = /^[a-z0-9_-]{1,32}$/;

// Un site qui n'existe pas, pour faire lire une adresse relative par le lecteur d'adresses
// du langage (voir hote.js).
const SITE_D_ESSAI = "https://site.invalid";

// Vrai si la valeur est un objet ordinaire : ni null, ni une liste.
function estUnObjet(valeur) {
  return typeof valeur === "object" && valeur !== null && !Array.isArray(valeur);
}

// Vrai si la valeur est un rang : 0, 1, 2…
function estUnRang(valeur) {
  return Number.isInteger(valeur) && valeur >= 0;
}

// L'adresse d'un service de l'hôte, à côté de l'adresse de retour (même règle que
// adresseDeLaProgression, dans hote.js). Rend null s'il n'y a pas d'hôte.
function adresseChezLHote(retour, service) {
  if (!estUnCheminDuSite(retour)) return null;
  const chemin = new URL(retour, SITE_D_ESSAI).pathname;
  return chemin.slice(0, chemin.lastIndexOf("/") + 1) + service;
}

/**
  L'adresse où l'hôte dit qui est connecté.
  Reçoit : l'adresse de retour ("/"), ou null.
  Renvoie : "/api/compte", ou null s'il n'y a pas d'hôte.
*/
export function adresseDuCompte(retour) {
  return adresseChezLHote(retour, "api/compte");
}

/**
  L'adresse où l'hôte reçoit le journal.
  Reçoit : l'adresse de retour ("/"), ou null.
  Renvoie : "/api/journal", ou null s'il n'y a pas d'hôte.
*/
export function adresseDuJournal(retour) {
  return adresseChezLHote(retour, "api/journal");
}

/**
  Une page de dépôt neuve.
  Reçoit : le compte qu'elle va suivre (ou rien), et la liste des refus à garder.
  Renvoie : { pour, curseur: 0, lignes: 0, deposes: [], refus }.
*/
export function pageNeuve(pour = null, refus = []) {
  return { pour, curseur: 0, lignes: 0, deposes: [], refus };
}

/**
  Lit la page du dépôt dans le stockage.
  Reçoit : le stockage (window.localStorage), ou null.
  Renvoie : toujours une page utilisable. Une page absente ou abîmée rend une page neuve :
            au pire, le jeu renvoie des faits que l'hôte connaît déjà.
*/
export function lireLaPage(stockage) {
  try {
    const lu = JSON.parse(stockage.getItem(CLE_DU_DEPOT));
    if (!estUnObjet(lu) || lu.version !== VERSION_DU_DEPOT) return pageNeuve();
    const noms = (liste) => [...new Set((Array.isArray(liste) ? liste : []).filter((nom) => typeof nom === "string" && nom !== ""))];
    return {
      pour: typeof lu.pour === "string" && NOM_DE_COMPTE.test(lu.pour) ? lu.pour : null,
      curseur: estUnRang(lu.curseur) ? lu.curseur : 0,
      lignes: estUnRang(lu.lignes) ? lu.lignes : 0,
      deposes: noms(lu.deposes),
      refus: noms(lu.refus).filter((nom) => NOM_DE_COMPTE.test(nom)),
    };
  } catch {
    return pageNeuve();
  }
}

/**
  Écrit la page du dépôt.
  Reçoit : le stockage, et la page.
  Renvoie : true si c'est écrit, false si le stockage a refusé. Ne lève jamais d'erreur.
*/
export function ecrireLaPage(stockage, page) {
  try {
    stockage.setItem(CLE_DU_DEPOT, JSON.stringify({ version: VERSION_DU_DEPOT, ...page }));
    return true;
  } catch {
    return false;
  }
}

/**
  La page à utiliser pour un compte.
  Reçoit : la page lue, et le compte connecté.
  Renvoie : la même page si elle suivait déjà ce compte ; sinon une page neuve pour lui,
            qui ne garde de l'ancienne que la liste des refus.
*/
export function pagePour(page, compte) {
  return page.pour === compte ? page : pageNeuve(compte, page.refus);
}

/**
  Les faits à déposer chez l'hôte.
  Reçoit : faits   : le journal de l'appareil ;
           compte  : le compte connecté ("lelio") ;
           joueur  : l'enfant à qui l'appareil est rattaché, ou null ;
           deposes : les identifiants des faits déjà chez l'hôte.
  Renvoie : les faits pas encore déposés qui portent le nom du compte ; et, si l'appareil
            est rattaché à ce compte, ceux qui ne portent pas de nom. Les faits d'un autre
            enfant ne partent jamais.
*/
export function aDeposer(faits, compte, joueur, deposes) {
  const dejaLa = new Set(deposes);
  return faits.filter((fait) => !dejaLa.has(fait.id)
    && (fait.qui === compte || (fait.qui === null && joueur === compte)));
}

/**
  Lit la réponse de « api/compte ».
  Reçoit : le corps de la réponse, tel que le réseau le rend.
  Renvoie : { identifiant, role } ; null si le corps n'a pas cette forme.
*/
export function lireLeCompte(corps) {
  if (!estUnObjet(corps)) return null;
  if (typeof corps.identifiant !== "string" || !NOM_DE_COMPTE.test(corps.identifiant)) return null;
  if (corps.role !== "eleve" && corps.role !== "parent") return null;
  return { identifiant: corps.identifiant, role: corps.role };
}

/**
  Lit la réponse de « api/journal ».
  Reçoit : le corps de la réponse, tel que le réseau le rend.
  Renvoie : { curseur, faits, encore, reparti, lignes } ; null si le corps n'a pas cette
            forme. Les faits eux-mêmes sont triés plus loin, par le journal.
*/
export function lireLaReponse(corps) {
  if (!estUnObjet(corps)) return null;
  if (corps.curseur !== null && !estUnRang(corps.curseur)) return null;
  if (!Array.isArray(corps.faits) || !estUnRang(corps.lignes)) return null;
  if (typeof corps.encore !== "boolean" || typeof corps.reparti !== "boolean") return null;
  return { curseur: corps.curseur, faits: corps.faits, encore: corps.encore, reparti: corps.reparti, lignes: corps.lignes };
}

/**
  Le laboratoire doit-il repartir de son premier défi ?
  Le rang du laboratoire n'est pas dans le journal : c'est une note de l'appareil. Quand
  un « Tout effacer » fait AILLEURS arrive ici, il faut la remettre à zéro, sinon le
  laboratoire reprendrait au milieu avec une collection vide.
  Reçoit : faits : le journal réuni, du plus ancien au plus récent ;
           recus : les faits qui viennent d'arriver de l'hôte.
  Renvoie : true si le dernier effacement du journal vient d'arriver, et qu'aucune carte
            n'a été gagnée depuis. Dans tous les autres cas, false : on ne touche à rien.
*/
export function leLaboRepart(faits, recus) {
  // « lastIndexOf » plutôt que « findLastIndex » : les vieux téléphones ne l'ont pas.
  const rang = faits.map((fait) => fait.fait).lastIndexOf(PARCOURS_EFFACE);
  if (rang === -1) return false;
  if (!recus.some((fait) => fait.id === faits[rang].id)) return false;
  return !faits.slice(rang + 1).some((fait) => fait.fait === CARTE_GAGNEE);
}

/**
  LA SYNCHRONISATION : demander qui joue, déposer, recevoir.
  Reçoit, dans un seul objet :
    retour   : l'adresse de retour vers l'hôte ("/"), ou null ;
    stockage : le stockage du navigateur, ou null ;
    chercher : la fonction du réseau (window.fetch) ;
    journal  : trois gestes sur le journal de l'appareil :
                 faits()           rend la liste des faits du moment ;
                 recevoir(faits)   ajoute ceux qu'il n'a pas, et rend ces nouveaux-là ;
                 direQuiJoue(nom)  retient le compte connecté (null : personne) ;
    complet  : true (l'ordinaire) pour tout faire ; false pour s'arrêter après « qui
               joue », quand le joueur est au milieu d'un épisode.
  Renvoie : { etat, compte, role, joueur, question, recus }
    etat : "sans-hote"    : pas d'hôte, rien n'a été tenté ;
           "injoignable"  : pas de réseau, ou une réponse illisible ; rien n'a changé ;
           "personne"     : personne n'est connecté ;
           "parent"       : un parent est connecté, il ne dépose pas ;
           "eleve"        : un élève est connecté, et l'on s'est arrêté là (complet: false) ;
           "autre-compte" : l'hôte dit qu'un autre compte est connecté maintenant ;
           "depose"       : tout est déposé, et reçu si l'appareil est rattaché.
    compte, role : le compte connecté et son rôle, ou null ;
    joueur       : l'enfant à qui l'appareil est rattaché, ou null ;
    question     : true s'il faut demander « Cet appareil est-il à toi ? » ;
    recus        : les faits nouveaux arrivés de l'hôte (même si la suite a échoué).
  Ne lève jamais d'erreur.
*/
export async function synchroniser({ retour, stockage, chercher, journal, complet = true }) {
  const joueur = lireLeJoueur(stockage);
  const recus = [];
  // Fabrique le résultat : ce qui change d'un cas à l'autre, sur un fond commun.
  const rendre = (etat, plus = {}) => ({ etat, compte: null, role: null, joueur, question: false, recus, ...plus });

  const ouEstLeCompte = adresseDuCompte(retour);
  const ouEstLeJournal = adresseDuJournal(retour);
  if (ouEstLeCompte === null || ouEstLeJournal === null) return rendre("sans-hote");

  // 1. QUI JOUE ?
  let connecte = null;
  try {
    // « no-store » : on veut la réponse du moment, pas une copie gardée par le navigateur.
    const reponse = await chercher(ouEstLeCompte, { cache: "no-store", headers: { Accept: "application/json" } });
    if (reponse.status === 401) {
      journal.direQuiJoue(null);
      return rendre("personne");
    }
    if (reponse.ok) connecte = lireLeCompte(await reponse.json());
  } catch {
    // Pas de réseau, ou une réponse qui n'est pas du JSON : même suite que pour une panne.
  }
  // Une panne ne dit pas que le joueur est parti : on garde le nom qu'on connaissait.
  if (connecte === null) return rendre("injoignable");

  const { identifiant: compte, role } = connecte;
  journal.direQuiJoue(compte);
  if (role === "parent") return rendre("parent", { compte, role });

  let page = pagePour(lireLaPage(stockage), compte);
  const sien = joueur === compte;
  const question = joueur === null && !page.refus.includes(compte);
  const connu = { compte, role, question };
  if (!complet) return rendre("eleve", connu);

  // 2. DÉPOSER, ET RECEVOIR SI L'APPAREIL EST LE SIEN. Un tour = un envoi et sa réponse.
  let encore = false;
  for (let tour = 0; tour < TOURS_AU_PLUS; tour += 1) {
    const lot = aDeposer(journal.faits(), compte, joueur, page.deposes).slice(0, FAITS_PAR_ENVOI);
    const depuis = sien ? page.curseur : null;
    // Rien à envoyer : on ne continue que s'il y a quelque chose à lire. Au premier tour,
    // un appareil rattaché demande toujours ; ensuite, seulement si l'hôte a dit « encore ».
    const aLire = depuis !== null && (tour === 0 || encore);
    if (lot.length === 0 && !aLire) break;

    let lue = null;
    try {
      const reponse = await chercher(ouEstLeJournal, {
        method: "POST",
        cache: "no-store",
        headers: { Accept: "application/json", "Content-Type": "application/json", [ENTETE_DU_JOURNAL]: compte },
        body: JSON.stringify({ faits: lot, depuis }),
      });
      if (reponse.status === 401) {
        journal.direQuiJoue(null);
        return rendre("personne");
      }
      if (reponse.status === 403) {
        const refus = await reponse.json();
        // Un autre enfant s'est connecté dans un autre onglet : on ne sait plus qui joue
        // ici. La prochaine synchronisation reposera la question à l'hôte.
        if (refus?.erreur === "autre-compte") return rendre("autre-compte", connu);
      }
      if (reponse.ok) lue = lireLaReponse(await reponse.json());
    } catch {
      // Même suite que pour une panne.
    }
    if (lue === null) return rendre("injoignable", connu);

    // L'hôte a répondu : tout le lot est traité. Même un fait qu'il aurait refusé est
    // marqué déposé : le renvoyer ne changerait pas sa réponse.
    recus.push(...journal.recevoir(lue.faits));
    // Le fichier de l'hôte a-t-il été remis d'une sauvegarde ? Alors on ne sait plus ce
    // qu'il a gardé : on oublie la liste des déposés, et les tours suivants renverront tout.
    const remis = lue.reparti || lue.lignes < page.lignes;
    const ici = new Set(journal.faits().map((fait) => fait.id));
    const chezLHote = [
      ...(remis ? [] : page.deposes),
      ...lot.map((fait) => fait.id),
      ...lue.faits.filter(estUnFait).map((fait) => fait.id),
    ];
    page = {
      ...page,
      // On ne retient que les identifiants de faits que l'appareil a vraiment.
      deposes: [...new Set(chezLHote)].filter((id) => ici.has(id)),
      curseur: lue.curseur ?? page.curseur,
      lignes: lue.lignes,
    };
    ecrireLaPage(stockage, page);
    encore = lue.encore;
  }
  return rendre("depose", connu);
}

/**
  Retient qu'un compte a répondu « Non » (ou « Ce n'est pas mon appareil »).
  Reçoit : le stockage, et le compte. Renvoie : true si c'est écrit.
*/
export function retenirLeRefus(stockage, compte) {
  const page = lireLaPage(stockage);
  if (page.refus.includes(compte)) return true;
  return ecrireLaPage(stockage, { ...page, refus: [...page.refus, compte] });
}

/**
  Oublie le refus d'un compte : il vient de répondre « Oui ».
  Reçoit : le stockage, et le compte. Renvoie : true si c'est écrit.
*/
export function oublierLeRefus(stockage, compte) {
  const page = lireLaPage(stockage);
  if (!page.refus.includes(compte)) return true;
  return ecrireLaPage(stockage, { ...page, refus: page.refus.filter((nom) => nom !== compte) });
}

/**
  RATTACHE l'appareil à un compte : il a répondu « Oui, c'est le mien ».
  Reçoit : le stockage, et le compte ("lelio").
  Renvoie : true si c'est écrit. À partir de là, les faits sans nom de l'appareil partent
            dans son journal, et l'appareil reçoit ce qu'il a fait ailleurs.
*/
export function rattacher(stockage, compte) {
  if (!NOM_DE_COMPTE.test(compte)) return false;
  try {
    stockage.setItem(CLE_DU_JOUEUR, compte);
  } catch {
    return false;
  }
  oublierLeRefus(stockage, compte);
  return true;
}

/**
  DÉTACHE l'appareil : « Ce n'est pas mon appareil ».
  Reçoit : le stockage, et le compte qui le dit.
  Renvoie : true si l'appareil n'est plus rattaché à ce compte. S'il était rattaché à un
            AUTRE enfant, rien ne change : on ne détache pas l'appareil d'un autre.
  Ce qui est déjà déposé le reste : la vérité ne se raccourcit pas.
*/
export function detacher(stockage, compte) {
  const joueur = lireLeJoueur(stockage);
  if (joueur !== null && joueur !== compte) return false;
  try {
    stockage.removeItem(CLE_DU_JOUEUR);
  } catch {
    return false;
  }
  retenirLeRefus(stockage, compte);
  return true;
}

/**
  SURVEILLE les moments où il faut redemander à l'hôte qui joue. Un onglet resté ouvert
  ne sait pas, tout seul, que le compte a changé à côté (voir surveillerLHote, hote.js).
  Trois signaux du navigateur le lui apprennent :
    1. « visibilitychange » : le joueur revient sur l'onglet ;
    2. « pageshow » avec « persisted » : le navigateur ressort la page de sa réserve
       (bouton « page précédente ») ;
    3. « storage » : un AUTRE onglet vient de rattacher ou de détacher l'appareil (la clé
       du joueur), ou de vider tout le stockage (« key » vaut alors null).
  On n'écoute PAS la page du dépôt : chaque onglet la réécrit en synchronisant, et deux
  onglets se réveilleraient l'un l'autre sans fin.
  Reçoit un objet :
    document : le document de la page ;
    fenetre  : la fenêtre de la page ;
    auRetour : fonction sans argument, appelée à chacun de ces signaux.
  Renvoie : une fonction sans argument, qui arrête la surveillance.
*/
export function surveillerLeRetour({ document, fenetre, auRetour }) {
  // Signal 1. L'onglet vient de passer devant ou derrière : seul « devant » nous intéresse.
  const quandLOngletChange = () => {
    if (document.visibilityState === "visible") auRetour();
  };
  // Signal 2. « persisted » vaut vrai quand la page ressort de la réserve.
  const quandLaPageRessort = (evenement) => {
    if (evenement.persisted) auRetour();
  };
  // Signal 3. « key » est la clé touchée par l'autre onglet, ou null s'il a tout vidé.
  const quandLeStockageChange = (evenement) => {
    if (evenement.key === CLE_DU_JOUEUR || evenement.key === null) auRetour();
  };
  document.addEventListener("visibilitychange", quandLOngletChange);
  fenetre.addEventListener("pageshow", quandLaPageRessort);
  fenetre.addEventListener("storage", quandLeStockageChange);
  return () => {
    document.removeEventListener("visibilitychange", quandLOngletChange);
    fenetre.removeEventListener("pageshow", quandLaPageRessort);
    fenetre.removeEventListener("storage", quandLeStockageChange);
  };
}

/**
  LA PHRASE qui dit au joueur où va son parcours, en bas de la liste des épisodes.
  Reçoit : ce que la dernière synchronisation a appris, { etat, compte, joueur }
           (voir synchroniser ; « attente » est l'état d'avant la première réponse).
  Renvoie : { texte, bouton }
    texte  : la phrase à écrire, ou null s'il n'y a rien à dire (pas d'hôte, ou pas
             encore de réponse) ;
    bouton : "rattacher" pour offrir « C'est mon appareil », "detacher" pour offrir
             « Ce n'est pas mon appareil », ou null.
*/
export function phraseDuDepot(vue) {
  const rien = { texte: null, bouton: null };
  if (!estUnObjet(vue)) return rien;
  const { etat, compte, joueur } = vue;
  const dire = (texte, bouton = null) => ({ texte, bouton });
  if (etat === "personne") {
    return dire(typeof joueur === "string"
      ? `Personne n'est connecté. Cet appareil est celui de ${joueur} : ce qui se fait ici entrera dans son compte à sa prochaine connexion.`
      : "Personne n'est connecté : ton parcours reste sur cet appareil pour l'instant.");
  }
  if (etat === "parent") return dire("Compte parent : rien n'est gardé dans le compte d'un enfant.");
  if (etat === "injoignable") return dire("Pas de réseau : ton parcours reste sur cet appareil, le dépôt reprendra tout seul.");
  if (etat === "autre-compte") return dire("Le compte connecté vient de changer.");
  if ((etat === "eleve" || etat === "depose") && typeof compte === "string") {
    if (joueur === compte) return dire(`Ton parcours est gardé dans le compte ${compte}. Cet appareil est le tien.`, "detacher");
    const ici = `Ce que tu fais ici, connecté, est gardé dans le compte ${compte}.`;
    if (typeof joueur === "string") return dire(`${ici} Cet appareil est celui de ${joueur}.`);
    return dire(ici, "rattacher");
  }
  return rien;
}
