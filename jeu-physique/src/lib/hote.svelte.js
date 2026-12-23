/*
  L'HÔTE : LA PARTIE VIVANTE
  ==========================
  Un seul objet, « hote », partagé par toute l'application :
    - la carte et la liste y lisent la dernière LECTURE de l'appli qui a ouvert le jeu,
      pour dorer les étapes de l'île « Les parenthèses » ;
    - App.svelte lui demande l'adresse qui ouvre une étape chez elle.

  Le nom du fichier finit par « .svelte.js » : c'est ce qui autorise $state en dehors
  d'un composant. Grâce à $state, tout écran qui lit hote.lecture se redessine quand une
  nouvelle lecture arrive du réseau.

  Les adresses, la lecture prudente, le carnet et la surveillance sont dans hote.js, qui
  est testé. Ici, on branche : l'adresse de la page, le carnet du navigateur, le réseau,
  le document et la fenêtre.

  Ce fichier porte tout de même UNE règle : le numéro de la question en cours (« question »),
  qui fait jeter une réponse arrivée trop tard. Il n'a pas de test à lui dans « npm test » :
  c'est essais/jouer_parentheses.py qui le vérifie, dans un vrai navigateur (parties 3 et 7).
*/
import { adresseDeRetour } from "./retour.js";
import { adresseDUneEtape, derniereLecture, interrogerLHote, surveillerLHote, valideesLocales, garderDesValidees, avecLesValideesLocales } from "./hote.js";
import { demanderLesDevoirs, devoirsGardes } from "./devoirs.js";

// Le carnet du navigateur. Y accéder peut déjà échouer (certains réglages l'interdisent) :
// dans ce cas on rend null, et le jeu tourne sans mémoire.
function carnet() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

// L'adresse de retour vers l'hôte, lue une fois dans l'adresse de la page. Sans elle
// (dans l'APK, ou le jeu ouvert seul), il n'y a pas d'hôte : null. Une adresse qui
// pourrait mener sur un autre site est refusée par retour.js : pas d'hôte non plus.
const retour = adresseDeRetour(window.location.search);

// La lecture montrée. Au démarrage : la dernière qu'on a gardée, pour que l'île ne
// clignote pas en attendant le réseau. Sans hôte : aucune.
let lecture = $state(retour === null ? null : derniereLecture(carnet()));
// Les compétences validées par la séance, pas encore chez l'hôte (23/12/2026, l'étape se dore tout de suite).
let locales = $state(retour === null ? [] : valideesLocales(carnet()));
// Les devoirs posés par le parent (23/12/2026, ./devoirs.js) : au démarrage, ceux qu'on a gardés.
let devoirs = $state(retour === null ? [] : devoirsGardes(carnet()));

// Le numéro de la dernière question posée à l'hôte. Si deux questions se croisent, seule
// la réponse à la plus récente compte : une réponse plus ancienne, arrivée en retard, n'est
// ni montrée ni écrite dans le carnet (interrogerLHote le vérifie avant d'écrire).
// relireLaNote avance aussi ce numéro, sans poser de question : c'est sa façon de dire
// « ce qui est en route ne vaut plus ».
let question = 0;

// Remplace la lecture montrée par la note du carnet, telle qu'elle est à cet instant.
// Sert quand la note a pu changer sans que cet onglet le sache : un autre onglet l'a
// réécrite, ou l'hôte l'a effacée parce qu'un autre enfant se connecte. Une réponse de
// l'hôte encore en route a été demandée avant ce changement : elle est tenue pour dépassée.
// Sans carnet (un navigateur réglé pour l'interdire), personne n'a pu y laisser ni y
// effacer de note : la lecture montrée reste telle quelle, et rien n'est jeté.
// Ne reçoit rien, ne renvoie rien.
function relireLaNote() {
  const notes = carnet();
  if (notes === null) return;
  question += 1;
  lecture = derniereLecture(notes);
  locales = valideesLocales(notes);
}

export const hote = {
  // Vrai si une appli a ouvert le jeu : c'est chez elle que se joue l'île des parenthèses.
  get present() {
    return retour !== null;
  },

  // La dernière lecture de l'hôte, { validees, comptes, creature }, ou null (voir hote.js). Ses étapes dorées
  // sont augmentées de celles que la séance vient de valider (23/12/2026), même hors ligne.
  get lecture() {
    return avecLesValideesLocales(lecture, locales);
  },

  // La séance a validé des compétences (« validees » de sa progression, 23/12/2026) : l'étape se dore tout de
  // suite. Reçoit : les noms des compétences validées.
  noterDesValidees(noms) {
    if (retour === null) return;
    locales = garderDesValidees(carnet(), noms, lecture);
  },

  // Vrai si le parent a allumé pour cet enfant la lecture des consignes à voix haute (V2-J,
  // 21 décembre 2026) : le 🔊 de BoutonLire.svelte. Lu dans la lecture, donc gardé dans le carnet
  // et valable sans réseau. Faux sans hôte (le jeu ouvert seul, l'APK) : le réglage est par enfant.
  get lectureAVoixHaute() {
    return lecture?.lectureAVoixHaute === true;
  },

  // Le chapitre du moment et les chapitres vus en classe, réglés par le parent (23 décembre 2026,
  // l'entraînement de 4e) : { « 4e-puissances » : « en-ce-moment », … }, ou {} sans réglage ni hôte.
  // Lu dans la lecture : gardé dans le carnet, valable sans réseau.
  get chapitresDuMoment() {
    return lecture?.chapitresDuMoment ?? {};
  },

  // Les devoirs posés par le parent (23 décembre 2026, les devoirs dans le jeu : ./devoirs.js), lus avec
  // la lecture, gardés dans le carnet, valables sans réseau ; [] sans hôte.
  get devoirs() {
    return devoirs;
  },

  // Demande à l'hôte où en est le joueur. Ne casse jamais : sans réseau, la lecture
  // gardée reste ; si personne n'est connecté, il n'y a plus de lecture.
  // À appeler chaque fois que la carte s'affiche, et quand le joueur revient sur la page.
  async interroger() {
    if (retour === null) return;
    const rang = ++question;
    const resultat = await interrogerLHote(
      retour, carnet(),
      (adresse, options) => window.fetch(adresse, options),
      () => rang === question,
    );
    if (resultat.etat !== "depassee") lecture = resultat.lecture;
    // L'hôte a lu : celles qu'il a maintenant sortent du carnet ; personne de connecté : on les oublie.
    if (resultat.etat === "lue") locales = garderDesValidees(carnet(), [], lecture);
    if (resultat.etat === "refusee") locales = garderDesValidees(carnet(), [], { validees: locales });
    // Les devoirs, dans la foulée (23/12/2026). Une réponse dépassée n'est pas montrée.
    const lus = await demanderLesDevoirs(retour, carnet(), (adresse, options) => window.fetch(adresse, options));
    if (rang === question) devoirs = lus.devoirs;
  },

  // Veille sur l'onglet tant que le jeu est ouvert : relit la note quand un autre onglet
  // y touche, repose la question quand le joueur revient (voir surveillerLHote, hote.js).
  // Renvoie la fonction qui arrête la surveillance. Sans hôte : rien n'est écouté.
  surveiller() {
    if (retour === null) return () => {};
    return surveillerLHote({
      document: window.document,
      fenetre: window,
      relire: relireLaNote,
      interroger: () => hote.interroger(),
    });
  },

  // L'adresse qui ouvre chez l'hôte l'atelier d'une compétence ("IR_CARRE_PLUS"), avec
  // l'adresse de cette page pour y revenir. Sans hôte : null.
  // On ne garde pas ce qui suit le « # » de l'adresse : au retour, le jeu s'ouvre sur la carte.
  adresseDeLEtape(geste) {
    return adresseDUneEtape(retour, geste, window.location.pathname + window.location.search);
  },
};
