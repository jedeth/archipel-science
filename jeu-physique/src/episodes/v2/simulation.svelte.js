/*
  ÉPISODE V2 — LA FILE QUI VIT À L'ÉCRAN
  ======================================
  Le calcul de la file est dans src/lib/file.js : un pas d'un millième de seconde à la fois.
  Ce fichier-ci fait vivre ce calcul À L'ÉCRAN : à chaque image (environ 60 par seconde), il
  avance la file du temps réellement écoulé, puis publie une « vue » que les scènes dessinent.

  Il sait faire deux choses :
    - POUSSER : le poussoir fait toujours le même geste (une bosse lisse) ; on peut guetter
      le passage du sommet à deux repères, pour chronométrer ;
    - OUVRIR LA MAIN : c'est le doigt du joueur qui tient la première masse.

  Ce fichier s'appelle .svelte.js (et non .js) pour avoir le droit d'utiliser $state.

  IMPORTANT : une scène qui disparaît de l'écran doit ARRÊTER sa simulation (avec onDestroy),
  sinon la boucle continuerait de tourner pour rien.
*/
import { creerFile, unPas, bosse, PAS_DE_CALCUL } from "../../lib/file.js";
import { PLAFOND_D_ECART } from "../../lib/temps.js";

// Quand le doigt lâche la première masse, elle revient doucement à sa place : à chaque pas
// de calcul, son écart est multiplié par ce nombre, un peu plus petit que 1.
// (Math.exp(-pas ÷ 0,2) : l'écart est divisé par 2,7 toutes les 0,2 seconde.)
const RETOUR_DE_LA_MAIN = Math.exp(-PAS_DE_CALCUL / 0.2);

// Fabrique une simulation.
//   nombre   : le nombre de masses calculées (la file est plus longue que ce qu'on voit,
//              pour que rien ne revienne du bout pendant une mesure) ;
//   visibles : le nombre de masses publiées dans la vue (celles qu'on dessine).
export function creerSimulation(nombre, visibles) {
  let file = creerFile(nombre);

  // La vue : ce que les scènes lisent. $state.raw : on remplace l'objet entier à chaque image.
  //   temps     : le temps de l'expérience, en secondes ;
  //   positions : les écarts des masses visibles ;
  //   sommets   : pour chaque repère, l'instant où le sommet y est passé ;
  //   enMarche  : la simulation tourne-t-elle ?
  let vue = $state.raw({ temps: 0, positions: file.positions.slice(0, visibles), sommets: {}, enMarche: false });

  // ---- Les réglages de l'expérience en cours ---------------------------------------------
  let reglages = { raideur: 1, masse: 1 };   // la raideur et la masse de la file
  let mode = "repos";                         // "poussoir", "main" ou "repos"
  let geste = { duree: 1, hauteur: 0 };       // le geste du poussoir
  let guet = null;                            // les repères guettés, ou null
  let apresLeSecond = Infinity;               // combien de temps continuer après le second repère
  let limite = Infinity;                      // l'instant où s'arrêter de toute façon
  let auBout = null;                          // la fonction à appeler à l'arrêt
  let main = 0;                               // où le doigt tient la première masse
  let tenue = false;                          // le doigt tient-il la première masse ?

  // ---- La boucle des images ----------------------------------------------------------------
  let demande = null;        // le numéro de la prochaine image demandée au navigateur
  let precedent = null;      // l'heure réelle de l'image précédente, en millisecondes
  let reste = 0;             // le temps réel pas encore calculé, en secondes

  function publier(enMarche) {
    // slice(0, visibles) : une COPIE des premières masses (la file, elle, continue de changer).
    // { ...file.sommets } : une copie des instants notés.
    vue = { temps: file.temps, positions: file.positions.slice(0, visibles), sommets: { ...file.sommets }, enMarche: enMarche };
  }

  // Quand le joueur secoue la file à la main, l'expérience n'a pas de fin : une bosse aurait
  // le temps d'aller jusqu'au mur du bout et d'en revenir. Or le jeu dit que « la file
  // continue au-delà du dessin ». On freine donc peu à peu les masses CACHÉES, loin après
  // la dernière masse visible : la bosse s'y éteint, et rien ne revient. Les masses
  // visibles ne sont jamais freinées. (Le poussoir, lui, s'arrête avant tout retour : ses
  // mesures ne passent pas par ce freinage.)
  const DEBUT_DU_FREINAGE = visibles + 3;
  function absorberAuLoin() {
    for (let i = DEBUT_DU_FREINAGE; i < nombre; i += 1) {
      // De 0 (au début de la zone) à 1 (au mur) : le freinage grandit doucement.
      const profondeur = (i - DEBUT_DU_FREINAGE) / (nombre - DEBUT_DU_FREINAGE);
      // Essais du 22 novembre 2026 : avec 200 masses et ce coefficient, il revient moins de
      // 3 % d'une bosse (un point de dessin). Un freinage plus fort renvoie davantage : la
      // bosse « voit » alors le début de la zone comme un mur.
      file.vitesses[i] *= 1 - 0.002 * profondeur * profondeur;
    }
  }

  // L'expérience doit-elle s'arrêter maintenant ?
  function finie() {
    if (file.temps >= limite) { return true; }
    if (guet !== null) {
      const second = guet.reperes[1];
      // Le sommet est passé au second repère depuis assez longtemps.
      if (file.sommets[second] !== undefined && file.temps >= file.sommets[second] + apresLeSecond) { return true; }
    }
    return false;
  }

  // Appelée par le navigateur avant chaque dessin de l'écran.
  function image(maintenant) {
    // Le temps réel écoulé depuis l'image précédente, en secondes, avec les deux garde-fous
    // de temps.js : jamais négatif, jamais plus d'un dixième de seconde (si l'application a
    // été mise en pause, on ne rattrape pas le temps perdu d'un seul coup).
    const ecart = precedent === null ? 0 : Math.min(PLAFOND_D_ECART, Math.max(0, (maintenant - precedent) / 1000));
    precedent = maintenant;
    reste += ecart;

    // On avance par pas entiers d'un millième de seconde ; ce qui reste attend l'image suivante.
    while (reste >= PAS_DE_CALCUL && !finie()) {
      let premiere;
      if (mode === "poussoir") {
        premiere = geste.hauteur * bosse(file.temps + PAS_DE_CALCUL, geste.duree);
      } else {
        if (!tenue) { main = main * RETOUR_DE_LA_MAIN; }
        premiere = main;
      }
      unPas(file, reglages, premiere, guet);
      if (mode === "main") { absorberAuLoin(); }
      reste -= PAS_DE_CALCUL;
    }

    if (finie()) {
      demande = null;
      publier(false);
      if (auBout !== null) { auBout(); }
      return;
    }
    publier(true);
    demande = requestAnimationFrame(image);
  }

  function lancer() {
    precedent = null;
    reste = 0;
    demande = requestAnimationFrame(image);
    publier(true);
  }

  // Arrête la simulation. La file reste telle qu'elle est.
  function arreter() {
    if (demande !== null) {
      cancelAnimationFrame(demande);
      demande = null;
    }
    publier(false);
  }

  // Remet la file au repos.
  function remettreAZero() {
    arreter();
    file = creerFile(nombre);
    publier(false);
  }

  // Lance le poussoir sur une file au repos.
  //   demandeDuJoueur : {
  //     raideur, masse : la file ;
  //     dureeDuGeste, hauteur : le geste du poussoir ;
  //     reperes : (facultatif) [premier, second], les masses où l'on guette le sommet ;
  //     apresLeSecond : (facultatif) le temps à laisser courir après le second repère ;
  //     jusqua : (facultatif) l'instant où s'arrêter de toute façon ;
  //     auBout : (facultatif) la fonction à appeler à l'arrêt }
  function pousser(demandeDuJoueur) {
    remettreAZero();
    reglages = { raideur: demandeDuJoueur.raideur, masse: demandeDuJoueur.masse };
    mode = "poussoir";
    geste = { duree: demandeDuJoueur.dureeDuGeste, hauteur: demandeDuJoueur.hauteur };
    // Le seuil : on ne guette le sommet qu'au-dessus de 30 % de la hauteur du geste.
    guet = demandeDuJoueur.reperes ? { reperes: demandeDuJoueur.reperes, seuil: 0.3 * demandeDuJoueur.hauteur } : null;
    apresLeSecond = demandeDuJoueur.apresLeSecond ?? Infinity;
    limite = demandeDuJoueur.jusqua ?? Infinity;
    auBout = demandeDuJoueur.auBout ?? null;
    lancer();
  }

  // Donne la première masse au doigt du joueur. La simulation tourne jusqu'à « arreter ».
  function ouvrirLaMain(raideur, masse) {
    remettreAZero();
    reglages = { raideur: raideur, masse: masse };
    mode = "main";
    guet = null;
    apresLeSecond = Infinity;
    limite = Infinity;
    auBout = null;
    main = 0;
    tenue = false;
    lancer();
  }

  // Le doigt tient la première masse à cet écart.
  function tenir(ecart) {
    tenue = true;
    main = ecart;
  }

  // Le doigt lâche la première masse : elle revient doucement à sa place.
  function lacher() {
    tenue = false;
  }

  return {
    // « get vue() » : un accesseur. Écrire simulation.vue lit toujours la vue la plus récente.
    get vue() { return vue; },
    pousser, ouvrirLaMain, tenir, lacher, arreter, remettreAZero
  };
}
