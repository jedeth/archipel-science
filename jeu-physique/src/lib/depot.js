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

  SEPT PRUDENCES. Les trois dernières viennent de la relecture du 4 décembre 2026.
    - Sans adresse de retour, il n'y a pas d'hôte : aucun appel au réseau (l'APK, ou le
      jeu ouvert seul, ne dépose pas).
    - Tout ce qui vient du réseau est lu avec méfiance : une réponse abîmée compte pour
      une panne, et une panne ne change rien. Le dépôt reprendra la prochaine fois.
    - Un fait envoyé n'est marqué « déposé » qu'après la réponse de l'hôte. Envoyer deux
      fois le même fait est sans danger : l'hôte le reconnaît à son identifiant.
    - Le journal de l'appareil n'est jamais raccourci. Ce que l'hôte rend s'y AJOUTE.
    - Une demande qui ne reçoit pas de réponse est ABANDONNÉE après un délai
      (DELAI_DU_RESEAU_MS). Sans cela, une connexion à moitié morte bloquerait toutes
      les synchronisations suivantes jusqu'à la fermeture de l'onglet.
    - Pendant qu'une demande est en route, le joueur peut toucher un bouton (« Non »,
      « Ce n'est pas mon appareil »). La synchronisation RELIT donc le stockage avant
      d'y écrire et avant de conclure : elle n'écrase pas une réponse plus récente.
    - Le rang de lecture chez l'hôte (« curseur ») n'avance que si les faits reçus sont
      vraiment ÉCRITS sur l'appareil. Sinon ils seraient perdus : l'hôte ne les rendrait
      plus, et l'appareil ne les aurait pas.

  Logique pure : le stockage, le réseau et le journal sont passés en argument. La partie
  vivante est dans depot.svelte.js. Vérifié par depot.test.js.
*/

import { estUnCheminDuSite } from "./retour.js";
import { CARTE_GAGNEE, CLE_DU_JOUEUR, PARCOURS_EFFACE, depuisLeDernierEffacement, estUnFait, lireLeJoueur } from "./journal.js";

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

// Combien de temps on attend une réponse de l'hôte, en millisecondes. Quinze secondes :
// bien plus qu'il n'en faut sur un réseau lent, bien moins que la patience d'un enfant.
export const DELAI_DU_RESEAU_MS = 15000;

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
  L'adresse où l'hôte dit s'il est là, et quelle version du jeu il sert (la synchro pour un
  serveur intermittent, 20/12/2026 ; voir sonde.js).
  Reçoit : l'adresse de retour ("/"), ou null.
  Renvoie : "/api/etat", ou null s'il n'y a pas d'hôte.
*/
export function adresseDeLEtat(retour) {
  return adresseChezLHote(retour, "api/etat");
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
  Renvoie : { identifiant, role }, et aussi { classe } quand l'hôte la donne (« 4e », « 2nde ») ;
            null si le corps n'a pas cette forme.
  La classe (tranche E2) : « Ma séance », des vecteurs de 2nde, ne s'ouvre pas aux classes
  d'avant (seanceConvient, dans ../seance/seance.js). Elle n'est gardée que si elle a une
  forme sage : quelques lettres et chiffres, sans espace.
*/
export function lireLeCompte(corps) {
  if (!estUnObjet(corps)) return null;
  if (typeof corps.identifiant !== "string" || !NOM_DE_COMPTE.test(corps.identifiant)) return null;
  if (corps.role !== "eleve" && corps.role !== "parent") return null;
  const compte = { identifiant: corps.identifiant, role: corps.role };
  if (typeof corps.classe === "string" && /^[A-Za-z0-9]{1,8}$/.test(corps.classe)) compte.classe = corps.classe;
  return compte;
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
  DEMANDE quelque chose à l'hôte, sans jamais attendre plus que le délai.
  « fetch » n'a pas de délai à lui : sur une connexion à moitié morte, il peut attendre
  des minutes. On fait donc la course entre la demande et un minuteur. Si le minuteur
  gagne, on COUPE la demande (AbortController) et l'on compte une panne.
  Reçoit : chercher : la fonction du réseau (window.fetch) ;
           adresse  : l'adresse à demander ;
           options  : les options de fetch (méthode, en-têtes, corps) ;
           delaiMs  : le délai, en millisecondes.
  Renvoie : une promesse de { status, ok, corps }. « corps » est la réponse lue comme du
            JSON, ou null si elle n'en est pas.
  Lève une erreur s'il n'y a pas de réseau, ou si le délai est dépassé.
*/
export async function demander(chercher, adresse, options = {}, delaiMs = DELAI_DU_RESEAU_MS) {
  // Le coupeur. Un très vieux navigateur n'en a pas : la demande n'est alors pas coupée,
  // mais on cesse tout de même de l'attendre.
  const coupeur = typeof AbortController === "function" ? new AbortController() : null;
  let minuteur = null;
  const tropTard = new Promise((tenir, rejeter) => {
    minuteur = setTimeout(() => {
      coupeur?.abort();
      rejeter(new Error("L'hôte n'a pas répondu à temps."));
    }, delaiMs);
  });
  // La demande et la lecture de sa réponse : le délai couvre les deux.
  const echange = (async () => {
    const reponse = await chercher(adresse, coupeur === null ? options : { ...options, signal: coupeur.signal });
    let corps = null;
    try {
      corps = await reponse.json();
    } catch {
      // Une réponse qui n'est pas du JSON : on rend null, l'appelant décidera.
    }
    return { status: reponse.status, ok: reponse.ok, corps };
  })();
  // Si le minuteur gagne, la demande coupée échouera plus tard, sans personne pour
  // l'écouter : ce « catch » vide évite que le navigateur ne s'en plaigne.
  echange.catch(() => {});
  try {
    return await Promise.race([echange, tropTard]);
  } finally {
    clearTimeout(minuteur);
  }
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
  // Ce qui compte depuis l'effacement : une carte recopiée de l'ancienne mémoire (une reprise)
  // n'y est pas (commun/journal.js, depuisLeDernierEffacement, 20/12/2026).
  return !depuisLeDernierEffacement(faits).some((fait) => fait.fait === CARTE_GAGNEE);
}

/**
  LA SYNCHRONISATION : demander qui joue, déposer, recevoir.
  Reçoit, dans un seul objet :
    retour   : l'adresse de retour vers l'hôte ("/"), ou null ;
    stockage : le stockage du navigateur, ou null ;
    chercher : la fonction du réseau (window.fetch) ;
    journal  : trois gestes sur le journal de l'appareil, et un quatrième facultatif :
                 faits()           rend la liste des faits du moment ;
                 recevoir(faits)   ajoute ceux qu'il n'a pas, et rend ces nouveaux-là ;
                 direQuiJoue(nom)  retient le compte connecté (null : personne) ;
                 garde()           dit si le journal a pu être écrit sur l'appareil
                                   (absent : on fait comme si oui) ;
    complet  : true (l'ordinaire) pour tout faire ; false pour s'arrêter après « qui
               joue », quand le joueur est au milieu d'un épisode ;
    recevoir : true (l'ordinaire) ; false pour déposer sans rien recevoir : le retour du
               réseau au milieu d'une étape (route A, H3). Les faits partent, la carte ne
               change pas dans le dos du joueur, et le rang de lecture ne bouge pas ;
    delaiMs  : combien de temps attendre une réponse (DELAI_DU_RESEAU_MS par défaut).
  Renvoie : { etat, compte, role, classe, joueur, question, recus }
    etat : "sans-hote"    : pas d'hôte, rien n'a été tenté ;
           "injoignable"  : pas de réseau, ou une réponse illisible ; rien n'a changé ;
           "personne"     : personne n'est connecté ;
           "parent"       : un parent est connecté, il ne dépose pas ;
           "eleve"        : un élève est connecté, et l'on s'est arrêté là (complet: false) ;
           "autre-compte" : l'hôte dit qu'un autre compte est connecté maintenant ;
           "depose"       : tout est déposé, et reçu si l'appareil est rattaché.
    compte, role : le compte connecté et son rôle, ou null ;
    classe       : la classe de l'élève connecté (« 4e »), si l'hôte l'a dite, ou null ;
    joueur       : l'enfant à qui l'appareil est rattaché, ou null, RELU À LA FIN : le
                   joueur a pu toucher un bouton pendant que l'hôte répondait ;
    question     : true s'il faut demander « Cet appareil est-il à toi ? » (relu de même) ;
    recus        : les faits nouveaux arrivés de l'hôte (même si la suite a échoué).
  Ne lève jamais d'erreur.
*/
export async function synchroniser({ retour, stockage, chercher, journal, complet = true, recevoir = true, delaiMs = DELAI_DU_RESEAU_MS }) {
  const recus = [];
  // Faut-il poser la question à ce compte ? Oui si l'appareil n'est à personne, et que ce
  // compte n'a pas déjà répondu « Non ». Les deux sont relus dans le stockage à chaque fois.
  const faitQuestion = (compte) => lireLeJoueur(stockage) === null && !lireLaPage(stockage).refus.includes(compte);
  // Fabrique le résultat : ce qui change d'un cas à l'autre, sur un fond commun. Le joueur
  // de l'appareil est relu AU MOMENT DE RENDRE, pas au début : entre les deux, l'hôte a
  // pris son temps, et le joueur a pu toucher « Ce n'est pas mon appareil ».
  // La classe de l'élève connecté, quand l'hôte l'a dite (tranche E2), ou null.
  let classe = null;
  const rendre = (etat, plus = {}) => ({
    etat, compte: null, role: null, classe, joueur: lireLeJoueur(stockage), question: false, recus, ...plus,
  });
  // Le même, pour un élève dont on connaît le compte : la question est relue elle aussi.
  const rendreEleve = (etat, compte, role) => rendre(etat, { compte, role, question: faitQuestion(compte) });

  const ouEstLeCompte = adresseDuCompte(retour);
  const ouEstLeJournal = adresseDuJournal(retour);
  if (ouEstLeCompte === null || ouEstLeJournal === null) return rendre("sans-hote");

  // 1. QUI JOUE ?
  let connecte = null;
  try {
    // « no-store » : on veut la réponse du moment, pas une copie gardée par le navigateur.
    const reponse = await demander(chercher, ouEstLeCompte, { cache: "no-store", headers: { Accept: "application/json" } }, delaiMs);
    if (reponse.status === 401) {
      // PERSONNE N'EST CONNECTÉ (la session s'est éteinte, ou quelqu'un s'est déconnecté).
      // L'appareil compte de nouveau pour l'enfant à qui il est rattaché, ou pour
      // personne. On ne garde PAS le nom du compte qui était connecté : on ne sait plus
      // qui tient l'appareil, et un fait perdu vaut mieux qu'un fait rangé chez le
      // mauvais enfant.
      journal.direQuiJoue(null);
      return rendre("personne");
    }
    if (reponse.ok) connecte = lireLeCompte(reponse.corps);
  } catch {
    // Pas de réseau, ou pas de réponse à temps : même suite que pour une panne.
  }
  // Une panne ne dit pas que le joueur est parti : on garde le nom qu'on connaissait.
  if (connecte === null) return rendre("injoignable");

  const { identifiant: compte, role } = connecte;
  classe = connecte.classe ?? null;
  journal.direQuiJoue(compte);
  if (role === "parent") return rendre("parent", { compte, role });

  if (!complet) return rendreEleve("eleve", compte, role);

  // 2. DÉPOSER, ET RECEVOIR SI L'APPAREIL EST LE SIEN. Un tour = un envoi et sa réponse.
  let page = pagePour(lireLaPage(stockage), compte);
  let encore = false;
  for (let tour = 0; tour < TOURS_AU_PLUS; tour += 1) {
    // À qui est l'appareil ? Relu à chaque tour : s'il vient d'être détaché, on cesse
    // aussitôt de recevoir, et les faits sans nom ne partent plus.
    const joueur = lireLeJoueur(stockage);
    const lot = aDeposer(journal.faits(), compte, joueur, page.deposes).slice(0, FAITS_PAR_ENVOI);
    const depuis = recevoir && joueur === compte ? page.curseur : null;
    // Rien à envoyer : on ne continue que s'il y a quelque chose à lire. Au premier tour,
    // un appareil rattaché demande toujours ; ensuite, seulement si l'hôte a dit « encore ».
    const aLire = depuis !== null && (tour === 0 || encore);
    if (lot.length === 0 && !aLire) break;

    let lue = null;
    try {
      const reponse = await demander(chercher, ouEstLeJournal, {
        method: "POST",
        cache: "no-store",
        headers: { Accept: "application/json", "Content-Type": "application/json", [ENTETE_DU_JOURNAL]: compte },
        body: JSON.stringify({ faits: lot, depuis }),
      }, delaiMs);
      if (reponse.status === 401) {
        journal.direQuiJoue(null);        // même règle qu'à l'étape 1
        return rendre("personne");
      }
      // Un autre enfant s'est connecté dans un autre onglet : on ne sait plus qui joue
      // ici. La prochaine synchronisation reposera la question à l'hôte.
      if (reponse.status === 403 && reponse.corps?.erreur === "autre-compte") {
        return rendreEleve("autre-compte", compte, role);
      }
      if (reponse.ok) lue = lireLaReponse(reponse.corps);
    } catch {
      // Même suite que pour une panne.
    }
    if (lue === null) return rendreEleve("injoignable", compte, role);

    // L'hôte a répondu : tout le lot est traité. Même un fait qu'il aurait refusé est
    // marqué déposé : le renvoyer ne changerait pas sa réponse.
    recus.push(...journal.recevoir(lue.faits));
    // Les faits reçus sont-ils ÉCRITS sur l'appareil ? Si le stockage a refusé, ils ne
    // vivent que le temps de la visite : le curseur ne doit pas avancer, sinon l'hôte ne
    // les rendrait plus jamais à cet appareil.
    const garde = typeof journal.garde === "function" ? journal.garde() : true;
    // Le fichier de l'hôte a-t-il été remis d'une sauvegarde ? Alors on ne sait plus ce
    // qu'il a gardé : on oublie la liste des déposés, et les tours suivants renverront tout.
    const remis = lue.reparti || lue.lignes < page.lignes;
    const ici = new Set(journal.faits().map((fait) => fait.id));
    const chezLHote = [
      ...(remis ? [] : page.deposes),
      ...lot.map((fait) => fait.id),
      ...(garde ? lue.faits.filter(estUnFait).map((fait) => fait.id) : []),
    ];
    page = {
      ...page,
      // On ne retient que les identifiants de faits que l'appareil a vraiment.
      deposes: [...new Set(chezLHote)].filter((id) => ici.has(id)),
      curseur: garde ? (lue.curseur ?? page.curseur) : page.curseur,
      lignes: lue.lignes,
      // Les refus sont RELUS dans le stockage juste avant d'écrire : pendant que l'hôte
      // répondait, le joueur a pu toucher « Non ». Sans cela, cette page, lue avant sa
      // réponse, l'effacerait.
      refus: lireLaPage(stockage).refus,
    };
    ecrireLaPage(stockage, page);
    // Un journal qui ne s'écrit pas : inutile de lire la suite, on s'arrête là.
    if (!garde) break;
    encore = lue.encore;
  }
  return rendreEleve("depose", compte, role);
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
             « Ce n'est pas mon appareil », "connecter" pour offrir « Me connecter » (personne
             n'est connecté, et le serveur l'a dit : le réseau est là ; route A, H3), ou null.
*/
export function phraseDuDepot(vue) {
  const rien = { texte: null, bouton: null };
  if (!estUnObjet(vue)) return rien;
  const { etat, compte, joueur } = vue;
  const dire = (texte, bouton = null) => ({ texte, bouton });
  if (etat === "personne") {
    return dire(typeof joueur === "string"
      ? `Personne n'est connecté. Cet appareil est celui de ${joueur} : ce qui se fait ici entrera dans son compte à sa prochaine connexion.`
      : "Personne n'est connecté : ton parcours reste sur cet appareil pour l'instant.", "connecter");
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
