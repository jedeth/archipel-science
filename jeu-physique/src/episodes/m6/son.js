/*
  ÉPISODE M6 — FAIRE ENTENDRE UNE NOTE
  ====================================
  Le monocorde du jeu n'a pas de vraie corde. Quand le joueur la pince, le téléphone joue
  un son à la bonne fréquence : le joueur entend la note monter quand la corde raccourcit.

  Le navigateur fournit pour cela un « contexte audio » (AudioContext), une sorte de petit
  studio : on y branche un oscillateur (qui fabrique le son) sur un réglage de volume, puis
  sur le haut-parleur.

      oscillateur  →  volume  →  haut-parleur

  Le son est un son simple (une vague régulière), qui s'éteint en moins d'une seconde, comme
  une corde pincée. Ce n'est pas le son d'une vraie corde : c'est dit au joueur.

  PRUDENCE. Si le téléphone n'a pas de son, ou si le navigateur refuse, la fonction ne fait
  rien : le jeu continue, et la fréquence reste affichée.
*/

// Le studio : on n'en crée qu'un, la première fois qu'on en a besoin.
let studio = null;

// Joue une note.
//   frequence : en hertz ;  duree : en secondes.
// Rend true si le son a été lancé, false sinon.
export function jouerNote(frequence, duree = 0.9) {
  try {
    // Certains navigateurs anciens appellent le studio « webkitAudioContext ».
    const Studio = window.AudioContext || window.webkitAudioContext;
    if (!Studio) { return false; }
    if (studio === null) { studio = new Studio(); }
    // Un navigateur met le studio en pause tant que le joueur n'a rien touché : on le réveille.
    if (studio.state === "suspended") { studio.resume(); }

    const maintenant = studio.currentTime;                 // l'heure du studio, en secondes
    const oscillateur = studio.createOscillator();
    const volume = studio.createGain();
    oscillateur.type = "triangle";                         // une vague en triangle : plus chaude qu'une vague pure
    oscillateur.frequency.value = frequence;

    // Le volume monte très vite, puis s'éteint doucement, comme une corde pincée.
    volume.gain.setValueAtTime(0.0001, maintenant);
    volume.gain.exponentialRampToValueAtTime(0.3, maintenant + 0.01);
    volume.gain.exponentialRampToValueAtTime(0.0001, maintenant + duree);

    // On branche : oscillateur → volume → haut-parleur, puis on joue.
    oscillateur.connect(volume);
    volume.connect(studio.destination);
    oscillateur.start(maintenant);
    oscillateur.stop(maintenant + duree + 0.05);
    return true;
  } catch (erreur) {
    // Pas de son : le jeu continue sans lui.
    return false;
  }
}
