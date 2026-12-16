// client/js/stockage.js — où va la progression.
//
// Rôle : la page est servie par le serveur, qui garde un fichier JSON par
// compte. Mais un téléphone perd le réseau : on écrit donc TOUJOURS d'abord
// dans le localStorage du navigateur, puis on envoie au serveur ; si l'envoi
// échoue, on note qu'il est en attente et on réessaie plus tard (au prochain
// enregistrement, ou quand le navigateur signale le retour du réseau).
//
// Trois précautions, nées de la relecture, pour que RIEN ne soit jamais perdu :
//   · chaque compte a sa propre clé locale, et la déconnexion l'efface : un
//     autre compte sur le même téléphone ne voit ni n'écrase la progression ;
//   · chaque envoi dit au serveur quelle version il a lue (sa « base ») ; si le
//     fichier a changé entre-temps, le serveur refuse (409) et rend sa version,
//     et ce module lève ConflitProgression pour que la page la reprenne ;
//   · les envois partent l'un après l'autre, jamais en même temps.
// Une quatrième, née de la relecture de la tâche 12 (tranche 18) :
//   · chaque envoi dit aussi POUR QUEL COMPTE il part. Si la session est passée
//     à un autre enfant (autre onglet, « page précédente »), le serveur refuse
//     (403 « autre-compte ») et la page est prévenue : rien n'est mêlé au
//     compte de l'autre. Le pourquoi est dans compte-de-la-page.js.
//
// Une cinquième, née de la relecture de la tranche E2 (10/12/2026) :
//   · « Ma séance », dans le jeu de sciences, écrit aussi cette progression. Quand
//     deux copies divergent (deux onglets, une copie restée hors ligne, deux
//     appareils), chacune reçoit les réponses de l'autre (reunirReponses, dans
//     adaptatif.js) : au chargement, sur un conflit, et avant chaque envoi (avec
//     la dernière version du serveur que ce module a vue). Avant, la copie la plus
//     récente gagnait tout, et les réponses de l'autre étaient perdues.
//
// Depuis le 09/11, un second stockage, creerStockageApercu : le parent voit
// l'écran d'un enfant avec sa progression, sans jamais rien enregistrer.
//
// `fetch` et `localStorage` sont injectables : les tests tournent en Node,
// sans navigateur, avec des versions factices.

import { creerProgression, reunirValidees, reunirReponses, neuveDepuis } from './adaptatif.js';
import { migrerProgression, aLaFormeDUneProgression, versionLisible } from './migration.js';
import { ENTETE_DU_COMPTE, COMPTE_INCONNU } from './compte-de-la-page.js';

// Vrai pour « {} » : ce que rend le serveur quand le compte n'a pas encore de progression.
function estUnObjetVide(valeur) {
  return typeof valeur === 'object' && valeur !== null && !Array.isArray(valeur) && Object.keys(valeur).length === 0;
}

/** La clé du localStorage où dort la progression d'un compte. */
export function cleLocale(identifiant) {
  return `algebre.progression.${identifiant}`;
}
/**
 * La marque d'avant la route A (tranche H3) : posée quand un envoi avait échoué, pour tout
 * l'appareil. Elle n'est plus posée ; trouvée, elle devient celle du premier compte qui ouvre la page.
 */
export const CLE_ATTENTE = 'algebre.envoiEnAttente';

/**
 * La marque d'un compte : la copie locale de ce compte n'est pas encore partie au serveur.
 * Posée par tout envoi qui n'a pas abouti (pas de réseau, panne, session éteinte, autre compte,
 * conflit), effacée seulement par un envoi réussi de CE compte, ou au chargement quand le serveur
 * a déjà tout. « Ma séance » la lit : tant qu'elle est posée, la séance n'écrit pas au serveur
 * (jeu-physique/src/seance/chez-l-hote.js). Une par compte (relecture de H3) : l'envoi réussi d'un
 * frère ne doit pas faire croire que la copie de Côme est partie, et sa marque à lui ne doit pas
 * bloquer la séance de Côme.
 */
export function cleDeLAttente(identifiant) {
  return `${CLE_ATTENTE}.${identifiant}`;
}

/**
 * Levée quand le serveur a une version plus récente : elle la transporte.
 * `valideesRendues` : les étapes dorées que la page avait et que le serveur
 * n'a pas encore (tranche 18). Elles sont déjà dans `progressionServeur` ;
 * si la liste n'est pas vide, la page doit renvoyer cette progression pour
 * que le serveur, et donc la carte du jeu, les voie.
 */
export class ConflitProgression extends Error {
  constructor(progressionServeur, valideesRendues = []) {
    super('Le serveur a une progression plus récente.');
    this.progressionServeur = progressionServeur;
    this.valideesRendues = valideesRendues;
  }
}

/**
 * Vrai si l'objet ressemble à une progression qu'on sait lire : la forme
 * (le prédicat de migration.js, le même que celui de la migration) et une
 * version lisible (absente, 1 ou 2). Une version inconnue, venue d'une
 * application plus récente, est refusée : on ne devine pas ce qu'elle
 * contient, et la copie du serveur reste intacte. Tout ce qui passe cette
 * porte ressort de ce module en version 2.
 */
function estProgression(p) {
  return aLaFormeDUneProgression(p) && versionLisible(p);
}

/**
 * Crée le stockage d'un compte.
 * Reçoit : { fetch, localStorage, identifiant, surDeconnexion, surAutreCompte, surEnvoiReussi } (fetch et
 *          localStorage par défaut ceux du navigateur ; identifiant = le compte connecté ;
 *          surDeconnexion = appelée quand le serveur répond 401, session expirée ;
 *          surEnvoiReussi = appelée après chaque envoi accepté (route A, H3) ;
 *          surAutreCompte = appelée quand le serveur refuse un envoi parce que la
 *          session est désormais celle d'un autre compte).
 * Renvoie : { charger, enregistrer, renvoyerSiAttente, oublierLocal, exporter, importer }.
 */
export function creerStockage({ fetch = globalThis.fetch, localStorage = globalThis.localStorage, identifiant = COMPTE_INCONNU, surDeconnexion = () => {}, surAutreCompte = () => {}, surEnvoiReussi = () => {} } = {}) {
  const CLE_LOCALE = cleLocale(identifiant);
  const CLE_DE_L_ATTENTE = cleDeLAttente(identifiant);
  // Ce que chaque envoi annonce au serveur : le compte de cette page. Une page
  // qui ne sait pas qui elle montre n'annonce rien (le serveur laisse passer).
  const ANNONCE = identifiant === COMPTE_INCONNU ? {} : { [ENTETE_DU_COMPTE]: identifiant };
  // La version du serveur telle qu'on l'a lue en dernier (son `modifieLe`),
  // ou null si on ne sait pas. C'est ce qu'on annonce à chaque envoi.
  let base = null;
  // Les envois s'enchaînent sur cette promesse : jamais deux en vol.
  let fileDAttente = Promise.resolve();
  // La dernière progression du serveur que ce module a vue (au chargement, ou rendue par
  // un conflit), ou null. Avant chaque envoi, la progression qui part en reçoit les
  // réponses : une page qui n'a pas repris la version du serveur après un conflit
  // (l'écouteur du retour du réseau ne la reprend pas) ne peut plus effacer les réponses
  // rangées ailleurs, par « Ma séance » par exemple (relecture de la tranche E2, I2).
  let connueDuServeur = null;
  // Le serveur a-t-il répondu qu'il n'avait encore rien pour ce compte (« {} ») ? Pas une
  // progression illisible : celle-là, on n'y écrit jamais par-dessus au chargement.
  let serveurVide = false;

  // Une copie indépendante d'une progression (rien de partagé entre les deux).
  const copie = (p) => JSON.parse(JSON.stringify(p));

  // La marque de ce compte (voir cleDeLAttente). Chaque accès est protégé, comme plus bas.
  const marquer = () => { try { localStorage.setItem(CLE_DE_L_ATTENTE, '1'); } catch { /* tant pis */ } };
  const demarquer = () => { try { localStorage.removeItem(CLE_DE_L_ATTENTE); } catch { /* tant pis */ } };
  const estMarque = () => { try { return localStorage.getItem(CLE_DE_L_ATTENTE) === '1'; } catch { return false; } };
  // La marque d'avant H3, commune à l'appareil : elle devient celle de ce compte (le chargement
  // l'effacera si le serveur a déjà tout). Une page qui ne sait pas qui elle montre n'y touche pas.
  if (identifiant !== COMPTE_INCONNU) {
    try {
      if (localStorage.getItem(CLE_ATTENTE) === '1') {
        marquer();
        localStorage.removeItem(CLE_ATTENTE);
      }
    } catch { /* tant pis */ }
  }

  // Chaque accès au localStorage est protégé : il peut lever une erreur en
  // navigation privée ou quand le quota est dépassé. On préfère continuer sans.
  function lireLocal() {
    try {
      const texte = localStorage.getItem(CLE_LOCALE);
      const p = texte ? JSON.parse(texte) : null;
      return estProgression(p) ? migrerProgression(p) : null; // une copie locale d'avant la tranche 7 passe en version 2
    } catch {
      return null;
    }
  }

  function ecrireLocal(p) {
    try { localStorage.setItem(CLE_LOCALE, JSON.stringify(p)); } catch { /* tant pis */ }
  }

  /** Renvoie la progression du serveur, null si vide ou illisible, et note sa version. */
  async function lireServeur() {
    try {
      const reponse = await fetch('/api/progression');
      if (reponse.status === 401) surDeconnexion(); // la session a expiré : la page doit renvoyer à la connexion
      if (!reponse.ok) return null;
      const p = await reponse.json();
      serveurVide = estUnObjetVide(p);
      if (!estProgression(p)) {
        base = ''; // le serveur a répondu : il n'a rien (ou rien de lisible)
        return null;
      }
      base = p.modifieLe ?? '';
      const lue = migrerProgression(p); // le serveur peut encore avoir une version 1 (jamais migré par lui)
      connueDuServeur = copie(lue);
      return lue;
    } catch {
      return null; // injoignable : base reste telle quelle (null si jamais lue)
    }
  }

  /**
   * Envoie au serveur, avec la base et le compte de la page. Renvoie vrai si
   * accepté ; faux (et pose l'attente) si le réseau manque ; faux aussi, sans
   * attente, si la session a expiré ou est passée à un autre compte ; lève
   * ConflitProgression sur un 409.
   */
  async function envoyer(p) {
    // La date qui part, retenue MAINTENANT : la page redate le même objet à
    // chaque réponse. Sur un réseau lent, la réponse suivante arrive avant
    // l'accusé de celle-ci ; relire `p.modifieLe` au retour donnerait alors au
    // serveur une base qu'il n'a jamais reçue, et l'envoi suivant passerait
    // pour un conflit (trouvé par le banc de captures de la tranche 18).
    const dateEnvoyee = p.modifieLe ?? '';
    // Les réponses que le serveur avait et que cette progression n'a pas : elles partent
    // avec elle (voir connueDuServeur). La copie locale les reçoit aussi.
    if (connueDuServeur && reunirReponses(p, connueDuServeur) > 0) ecrireLocal(p);
    let reponse;
    try {
      reponse = await fetch('/api/progression', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'X-Progression-Base': base ?? '', ...ANNONCE },
        body: JSON.stringify(p),
      });
    } catch {
      marquer();
      return false;
    }
    // Tout ce qui suit, sauf le succès, laisse la copie en attente : elle n'est pas partie.
    if (!reponse.ok) marquer();
    if (reponse.status === 403) {
      // La session est celle d'un autre compte : le serveur n'a rien écrit et
      // ne rend rien. Comme pour une session expirée, ce n'est pas une panne :
      // rien à renvoyer sous CETTE session. Ce que la page vient d'enregistrer
      // reste dans la copie locale de son compte ; s'il se reconnecte ici,
      // charger la poussera. Un 403 d'une autre nature tombe plus bas, avec
      // les pannes ordinaires.
      const refus = await reponse.json().catch(() => ({}));
      if (refus?.erreur === 'autre-compte') {
        surAutreCompte();
        return false;
      }
    }
    if (reponse.status === 409) {
      const serveur = await reponse.json();
      base = serveur.modifieLe ?? '';
      // La version du serveur peut dater d'une réinitialisation faite par un
      // vieux conteneur (version 1) : on la migre ICI, une fois pour tous ceux
      // qui reprennent une progression après un conflit (la page de jeu, le
      // défi, l'atelier à venir). Si elle n'a même pas la forme d'une
      // progression, on la rend telle quelle : la page saura dire « illisible ».
      if (!estProgression(serveur)) throw new ConflitProgression(serveur);
      // On reprend la version du serveur, mais une étape dorée ne redevient
      // jamais grise : celles de la progression refusée y sont reportées.
      // Ses réponses aussi (tranche E2) : la réponse que la page vient de donner
      // n'est plus perdue, et ce qui a été rangé ailleurs reste.
      const reprise = migrerProgression(serveur);
      const rendues = reunirValidees(reprise, p);
      reunirReponses(reprise, p);
      connueDuServeur = copie(reprise);
      // La copie locale devient la reprise : si la page est fermée avant de la
      // reprendre, ce n'est pas la progression refusée qu'on retrouvera, plus
      // récente que le serveur, et qui l'aurait écrasé (relecture de E2, I1).
      ecrireLocal(reprise);
      throw new ConflitProgression(reprise, rendues);
    }
    if (reponse.status === 401) {
      // Session expirée : la copie attend (marquée plus haut) ; au retour, charger la poussera.
      surDeconnexion();
      return false;
    }
    if (!reponse.ok) return false;
    base = dateEnvoyee;
    demarquer();
    surEnvoiReussi();
    return true;
  }

  /** Met un envoi dans la file : il partira quand le précédent sera fini. */
  function envoyerEnOrdre(p) {
    const tour = fileDAttente.then(() => envoyer(p));
    fileDAttente = tour.catch(() => {}); // une erreur ne bloque pas la file
    return tour;
  }

  /**
   * Charge la progression : la plus récente du local et du serveur (par
   * `modifieLe`), une neuve si rien n'existe. Si le local est plus récent,
   * c'est qu'un envoi a été manqué : on le pousse au passage.
   * Les étapes dorées (tranche 18) sont réunies avant de choisir : celle des
   * deux copies qu'on écarte ne les emporte pas avec elle. Si le serveur est
   * le plus récent et qu'il lui en manque (validées sans réseau), on les lui
   * envoie tout de suite, parce que la carte du jeu les lit chez lui.
   * Une exception, la remise à neuf d'un compte (outils/compte.js, 04/12/2026) :
   * si le serveur porte une remise à neuf que la copie locale ignore, la copie
   * locale date d'AVANT. Elle ne gagne pas, même plus récente : poussée, elle
   * réécrirait sur le serveur tout ce qui vient d'être effacé. Les comptes des
   * enfants n'ont pas de remise à neuf : pour eux, cette règle ne joue jamais.
   * Depuis la tranche E2, les réponses sont réunies comme les étapes dorées :
   * celle des deux copies qu'on garde reçoit les réponses de l'autre (jouées hors
   * ligne ici, ou rangées par « Ma séance » au serveur), sauf celles qu'une
   * réinitialisation ou une remise à neuf a effacées depuis.
   */
  async function charger() {
    const local = lireLocal();
    const serveur = await lireServeur();
    // Sans copie locale, rien n'attend.
    if (!local) demarquer();
    if (!local && !serveur) return creerProgression();
    if (!serveur) {
      // Route A, H3 : le serveur n'a encore rien pour ce compte, et cet appareil a une copie (faite
      // sans réseau, souvent) : elle part tout de suite. Sinon elle attendait le prochain
      // enregistrement, et « Ma séance » attendait avec elle (jeu-physique/src/seance/chez-l-hote.js).
      if (serveurVide) {
        try { await envoyerEnOrdre(local); } catch { /* un conflit : le prochain enregistrement réglera */ }
      }
      return local;
    }
    if (!local) return serveur;
    const localDAvantLaRemise = neuveDepuis(serveur) > neuveDepuis(local);
    if (!localDAvantLaRemise && (local.modifieLe ?? '') > (serveur.modifieLe ?? '')) {
      reunirValidees(local, serveur); // avant l'envoi : le local ne doit pas effacer une étape validée ailleurs
      reunirReponses(local, serveur); // ni une réponse rangée ailleurs
      try { await envoyerEnOrdre(local); } catch { reunirValidees(serveur, local); reunirReponses(serveur, local); return serveur; }
      return local;
    }
    // Les deux réunions sont faites l'une et l'autre (pas de « || », qui sauterait la seconde).
    const rendues = reunirValidees(serveur, local).length;
    const ajoutees = reunirReponses(serveur, local);
    // Le serveur est le plus récent et la copie n'a rien qu'il n'ait : plus rien n'attend.
    if (rendues + ajoutees === 0) demarquer();
    if (rendues + ajoutees > 0) {
      // Un conflit ici est rare (le serveur vient d'être lu) : on rend la
      // progression réunie, et le prochain enregistrement de la page réglera le reste.
      try { await enregistrer(serveur); } catch { /* voir ci-dessus */ }
    }
    return serveur;
  }

  /** Date, écrit en local, envoie. Renvoie vrai si le serveur a accepté. */
  async function enregistrer(p) {
    p.modifieLe = new Date().toISOString();
    ecrireLocal(p);
    return envoyerEnOrdre(p);
  }

  /** À appeler au retour du réseau : renvoie le local si un envoi attend. */
  async function renvoyerSiAttente() {
    const local = lireLocal();
    if (!estMarque() || !local) return true;
    return envoyerEnOrdre(local);
  }

  /**
   * À la déconnexion : la copie locale de ce compte n'a plus rien à faire ici, SAUF si elle attend
   * d'être envoyée (route A, H3, relecture) : effacée, ce qui a été fait sans réseau serait perdu.
   * Elle reste alors, sous la clé de ce compte, et partira à sa prochaine connexion.
   * Renvoie : vrai si la copie est effacée, faux si elle reste parce qu'elle attend.
   */
  function oublierLocal() {
    if (estMarque() && lireLocal() !== null) return false;
    try {
      localStorage.removeItem(CLE_LOCALE);
      localStorage.removeItem(CLE_DE_L_ATTENTE);
    } catch { /* tant pis */ }
    return true;
  }

  /** Le texte JSON de la progression, lisible, pour le bouton d'export. */
  function exporter(p) {
    return JSON.stringify(p, null, 2);
  }

  /** Relit un export ; lève une erreur si ce n'est pas une progression. */
  function importer(texte) {
    const p = JSON.parse(texte);
    if (!estProgression(p)) throw new Error('Ce fichier n’est pas une progression lisible.');
    return migrerProgression(p); // un export ancien s'importe, et arrive en version 2
  }

  return { charger, enregistrer, renvoyerSiAttente, oublierLocal, exporter, importer };
}

/**
 * Le stockage de l'APERÇU : le parent voit l'écran d'un élève (« voir comme
 * Côme », depuis la page parent) sans rien changer à sa progression.
 * Il lit la progression de l'élève par la route réservée au parent, et ne
 * l'enregistre JAMAIS : ni sur le serveur (un PUT /api/progression écrirait
 * dans le fichier du PARENT, puisque la session est la sienne), ni dans le
 * localStorage. Tout ce que le parent fait en aperçu vit en mémoire et
 * disparaît quand il quitte la page.
 * Reçoit : { fetch, eleve, oublierLocal } — eleve : l'identifiant de l'élève ;
 *          oublierLocal : ce que fait la déconnexion (celle du compte parent).
 * Renvoie : le même contrat que creerStockage, plus apercu: l'identifiant.
 */
export function creerStockageApercu({ fetch = globalThis.fetch, eleve, oublierLocal = () => {} } = {}) {
  async function charger() {
    try {
      const reponse = await fetch(`/api/parent/progression/${encodeURIComponent(eleve)}`);
      if (reponse.ok) {
        const p = await reponse.json();
        if (estProgression(p)) return migrerProgression(p);
      }
    } catch { /* hors ligne : une progression neuve, l'aperçu reste possible */ }
    return creerProgression(); // un élève qui n'a jamais joué : l'écran d'un premier lancement
  }
  return {
    charger,
    enregistrer: async () => true,        // rien ne part : c'est tout l'intérêt
    renvoyerSiAttente: async () => true,
    oublierLocal,
    exporter: (p) => JSON.stringify(p, null, 2),
    importer(texte) {
      const p = JSON.parse(texte);
      if (!estProgression(p)) throw new Error('Ce fichier n’est pas une progression lisible.');
      return migrerProgression(p);
    },
    apercu: eleve,
  };
}
