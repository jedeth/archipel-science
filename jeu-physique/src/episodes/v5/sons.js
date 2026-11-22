/*
  ÉPISODE V5 — LES SONS DE L'ÉPISODE
  ==================================
  Deux sortes de sons, fabriqués par le téléphone :

    1. LE SON DU MICRO. Une note de 440 Hz qui dure, et dont la force suit le niveau lu au
       micro : forte aux endroits forts, presque nulle aux endroits calmes. Le joueur
       l'allume et l'éteint avec un bouton.

    2. LES DEUX CORDES. Deux notes voisines jouées ENSEMBLE pendant quelques secondes. Ici le
       téléphone ne triche pas : il joue vraiment deux sons, et ce sont les deux sons qui,
       en s'ajoutant dans l'air, font les battements que l'on entend.

  Comme dans les épisodes M6 et V4, on utilise le « contexte audio » du navigateur :

      oscillateur  →  volume  →  haut-parleur

  PRUDENCE. Si le téléphone n'a pas de son, ou si le navigateur refuse, les fonctions ne
  font rien : le jeu continue, et tout ce qui compte reste écrit à l'écran.
*/

// Le studio est fabriqué une seule fois, au premier son.
let studio = null;

// Rend le studio, ou null si le téléphone n'en a pas.
function ouvrirLeStudio() {
  const Studio = window.AudioContext || window.webkitAudioContext;
  if (!Studio) { return null; }
  if (studio === null) { studio = new Studio(); }
  // Certains navigateurs endorment le studio tant que le joueur n'a rien touché.
  if (studio.state === "suspended") { studio.resume(); }
  return studio;
}

// Fabrique « le son du micro » : une note qui dure, dont on règle la force.
// Rend trois fonctions : allumer(frequence), regler(force), eteindre().
export function creerSonDuMicro() {
  let oscillateur = null;       // ce qui fabrique la note, ou null si le son est éteint
  let volume = null;            // le réglage de sa force

  // Allume la note. Elle commence sans bruit : c'est « regler » qui lui donne sa force.
  function allumer(frequence) {
    try {
      const lieu = ouvrirLeStudio();
      if (lieu === null || oscillateur !== null) { return; }
      oscillateur = lieu.createOscillator();
      volume = lieu.createGain();
      oscillateur.type = "sine";                    // une vague pure : une seule note, sans rien d'autre
      oscillateur.frequency.value = frequence;
      volume.gain.value = 0;
      oscillateur.connect(volume);
      volume.connect(lieu.destination);
      oscillateur.start();
    } catch (erreur) {
      oscillateur = null;       // pas de son sur ce téléphone : on fait comme s'il était éteint
    }
  }

  // Règle la force du son, de 0 (silence) à 1 (le plus fort).
  function regler(force) {
    if (oscillateur === null || volume === null) { return; }
    try {
      // « setTargetAtTime » fait glisser le volume vers sa nouvelle valeur en quelques
      // centièmes de seconde, au lieu de le changer d'un coup (ce qui ferait un « clac »).
      volume.gain.setTargetAtTime(0.25 * Math.min(1, Math.max(0, force)), studio.currentTime, 0.03);
    } catch (erreur) {
      // Rien à faire : le son reste comme il est.
    }
  }

  // Éteint la note.
  function eteindre() {
    if (oscillateur === null) { return; }
    try {
      oscillateur.stop();
      oscillateur.disconnect();
    } catch (erreur) {
      // Déjà arrêtée : rien à faire.
    }
    oscillateur = null;
    volume = null;
  }

  return { allumer, regler, eteindre };
}

// Joue deux notes ensemble pendant « duree » secondes. Chacune est une vague pure, aussi
// forte que l'autre. Si leurs fréquences sont voisines, on entend des battements.
export function jouerDeuxNotes(premiere, seconde, duree) {
  try {
    const lieu = ouvrirLeStudio();
    if (lieu === null) { return; }
    const debut = lieu.currentTime;
    // « for … of » : on fait la même chose pour chacune des deux fréquences.
    for (const frequence of [premiere, seconde]) {
      const oscillateur = lieu.createOscillator();
      const volume = lieu.createGain();
      oscillateur.type = "sine";
      oscillateur.frequency.value = frequence;
      // Le son naît en cinq centièmes de seconde, tient, puis s'éteint à la fin.
      volume.gain.setValueAtTime(0.0001, debut);
      volume.gain.exponentialRampToValueAtTime(0.15, debut + 0.05);
      volume.gain.setValueAtTime(0.15, debut + duree - 0.1);
      volume.gain.exponentialRampToValueAtTime(0.0001, debut + duree);
      oscillateur.connect(volume);
      volume.connect(lieu.destination);
      oscillateur.start(debut);
      oscillateur.stop(debut + duree + 0.05);
    }
  } catch (erreur) {
    // Pas de son sur ce téléphone : tant pis, le dessin suffit.
  }
}
