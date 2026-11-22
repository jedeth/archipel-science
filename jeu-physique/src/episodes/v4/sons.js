/*
  ÉPISODE V4 — LES BRUITS DE L'ÉPISODE
  ====================================
  Trois bruits, fabriqués par le téléphone :
    - le TIC-TAC d'une montre (deux petits coups secs), plus ou moins fort ;
    - le COUP d'un canon (un son grave qui s'éteint) ;
    - le TONNERRE (un grondement grave, plus long).

  Comme dans l'épisode M6 (src/episodes/m6/son.js), on utilise le « contexte audio » du
  navigateur : un oscillateur fabrique le son, un réglage de volume le fait naître et
  mourir, puis il va au haut-parleur.

      oscillateur  →  volume  →  haut-parleur

  Ce ne sont pas de vrais bruits enregistrés : c'est dit au joueur.

  PRUDENCE. Si le téléphone n'a pas de son, ou si le navigateur refuse, les fonctions ne
  font rien : le jeu continue, et tout ce qui compte reste écrit à l'écran.
*/

// Le studio est fabriqué une seule fois, au premier bruit.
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

// Joue un son simple.
//   frequence : la hauteur du son, en hertz ;  depart : dans combien de secondes il commence ;
//   duree : combien de temps il met à s'éteindre ;  force : son volume, de 0 à 1 ;
//   forme : la forme de la vague ("sine" : douce ; "triangle" : plus chaude ; "square" : sèche).
function jouer(frequence, depart, duree, force, forme) {
  const lieu = ouvrirLeStudio();
  if (lieu === null || force <= 0) { return; }
  const debut = lieu.currentTime + depart;            // l'heure du studio où le son commence
  const oscillateur = lieu.createOscillator();
  const volume = lieu.createGain();
  oscillateur.type = forme;
  oscillateur.frequency.value = frequence;
  // Le volume naît très vite, puis s'éteint peu à peu. (Il ne part pas de zéro exactement :
  // la fonction « exponentialRamp » ne sait pas partir de zéro.)
  volume.gain.setValueAtTime(0.0001, debut);
  volume.gain.exponentialRampToValueAtTime(Math.max(0.0002, force), debut + 0.01);
  volume.gain.exponentialRampToValueAtTime(0.0001, debut + duree);
  oscillateur.connect(volume);
  volume.connect(lieu.destination);
  oscillateur.start(debut);
  oscillateur.stop(debut + duree + 0.05);
}

// Le tic-tac de la montre : « nombre » fois deux petits coups secs.
//   force : de 0 (on n'entend rien) à 1 (la montre à l'air libre).
export function jouerTicTac(force, nombre = 2) {
  try {
    for (let numero = 0; numero < nombre; numero += 1) {
      jouer(1800, numero * 0.6, 0.05, 0.25 * force, "square");          // tic
      jouer(1400, numero * 0.6 + 0.3, 0.05, 0.25 * force, "square");    // tac
    }
  } catch (erreur) {
    // Pas de son sur ce téléphone : tant pis, le dessin suffit.
  }
}

// Le coup de canon, entendu de loin : un son grave et bref.
export function jouerCoup() {
  try {
    jouer(70, 0, 0.6, 0.4, "triangle");
    jouer(45, 0.02, 0.8, 0.3, "sine");
  } catch (erreur) {
    // Pas de son : rien à faire.
  }
}

// Le tonnerre : deux sons graves qui se suivent et s'éteignent lentement.
export function jouerTonnerre() {
  try {
    jouer(60, 0, 1.4, 0.4, "triangle");
    jouer(40, 0.15, 1.8, 0.3, "sine");
    jouer(52, 0.5, 1.2, 0.2, "triangle");
  } catch (erreur) {
    // Pas de son : rien à faire.
  }
}
