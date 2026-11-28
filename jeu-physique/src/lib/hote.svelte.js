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

  Les adresses, la lecture prudente et le carnet sont dans hote.js, qui est testé. Ici, on
  ne fait que brancher : l'adresse de la page, le carnet du navigateur, le réseau.
*/
import { adresseDeRetour } from "./retour.js";
import { adresseDUneEtape, derniereLecture, interrogerLHote } from "./hote.js";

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

// Le numéro de la dernière question posée à l'hôte. Si deux questions se croisent, seule
// la réponse à la plus récente compte : une réponse plus ancienne, arrivée en retard, n'est
// ni montrée ni écrite dans le carnet (interrogerLHote le vérifie avant d'écrire).
let question = 0;

export const hote = {
  // Vrai si une appli a ouvert le jeu : c'est chez elle que se joue l'île des parenthèses.
  get present() {
    return retour !== null;
  },

  // La dernière lecture de l'hôte, { validees, comptes }, ou null (voir hote.js).
  get lecture() {
    return lecture;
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
  },

  // L'adresse qui ouvre chez l'hôte l'atelier d'une compétence ("IR_CARRE_PLUS"), avec
  // l'adresse de cette page pour y revenir. Sans hôte : null.
  // On ne garde pas ce qui suit le « # » de l'adresse : au retour, le jeu s'ouvre sur la carte.
  adresseDeLEtape(geste) {
    return adresseDUneEtape(retour, geste, window.location.pathname + window.location.search);
  },
};
