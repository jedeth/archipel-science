/*
  L'HORLOGE D'UNE EXPÉRIENCE
  ==========================
  Fait avancer le temps d'une expérience, image après image, tant qu'elle est en marche.
  Une scène fabrique son horloge, la démarre quand le joueur lâche la masse, et lit à
  chaque image « horloge.etat.temps » pour savoir où dessiner la masse.

  COMMENT ÇA MARCHE. Le navigateur propose la fonction requestAnimationFrame : « appelle
  ma fonction juste avant de redessiner l'écran ». En se redemandant elle-même à chaque
  fois, notre fonction "image" est appelée environ 60 fois par seconde. À chaque appel,
  elle mesure le temps réellement écoulé depuis l'appel précédent et l'ajoute au temps de
  l'expérience (voir temps.js pour les deux garde-fous).

  Ce fichier s'appelle .svelte.js (et non .js) pour avoir le droit d'utiliser $state.

  IMPORTANT : une scène qui disparaît de l'écran doit ARRÊTER son horloge, sinon la boucle
  continuerait de tourner pour rien. Chaque scène le fait avec onDestroy.
*/
import { avancerLeTemps } from "./temps.js";

// Fabrique une horloge. Rend un objet :
//   etat          : { temps, enMarche }, surveillé par Svelte ;
//   demarrer(…)   : lance l'horloge à partir de zéro ;
//   arreter()     : arrête l'horloge, en gardant le temps atteint ;
//   remettreAZero : arrête l'horloge et remet le temps à zéro.
export function creerHorloge() {
  // $state : dès que le temps change, tout ce qui l'utilise à l'écran se redessine.
  const etat = $state({ temps: 0, enMarche: false });

  let precedent = null;       // l'heure réelle de l'image précédente, en millisecondes
  let demande = null;         // le numéro de la prochaine image demandée au navigateur
  let limite = Infinity;      // l'instant où la mesure s'arrête, en secondes
  let auBout = null;          // la fonction à appeler quand la limite est atteinte

  // Appelée par le navigateur avant chaque dessin de l'écran.
  //   maintenant : l'heure réelle, en millisecondes, fournie par le navigateur.
  function image(maintenant) {
    if (!etat.enMarche) { return; }

    // Le temps réel écoulé depuis l'image précédente, converti en secondes.
    // À la toute première image, il n'y a pas d'image précédente : l'écart est nul.
    const ecart = precedent === null ? 0 : (maintenant - precedent) / 1000;
    precedent = maintenant;

    const etape = avancerLeTemps(etat.temps, ecart, limite);
    etat.temps = etape.temps;

    if (etape.fini) {
      // La limite est atteinte : on s'arrête, puis on prévient la scène.
      etat.enMarche = false;
      demande = null;
      if (auBout !== null) { auBout(); }
      return;
    }
    // On demande à être rappelé pour l'image suivante.
    demande = requestAnimationFrame(image);
  }

  // Lance l'horloge.
  //   reglages.depuis : le temps de départ, en secondes (sans lui : zéro). Il sert à
  //                     reprendre après un arrêt sur image ;
  //   reglages.jusqua : l'instant où s'arrêter, en secondes (sans lui : jamais) ;
  //   reglages.auBout : la fonction à appeler à l'arrêt.
  function demarrer(reglages = {}) {
    arreter();
    etat.temps = reglages.depuis ?? 0;
    limite = reglages.jusqua ?? Infinity;
    auBout = reglages.auBout ?? null;
    precedent = null;
    etat.enMarche = true;
    demande = requestAnimationFrame(image);
  }

  // Arrête l'horloge. Le temps atteint est gardé.
  function arreter() {
    etat.enMarche = false;
    if (demande !== null) {
      // On annule l'image qui avait été demandée au navigateur.
      cancelAnimationFrame(demande);
      demande = null;
    }
  }

  // Arrête l'horloge et remet le temps à zéro.
  function remettreAZero() {
    arreter();
    etat.temps = 0;
  }

  return { etat, demarrer, arreter, remettreAZero };
}
