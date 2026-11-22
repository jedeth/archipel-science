/*
  DEUX MASSES RELIÉES PAR UN PETIT RESSORT
  ========================================
  Le calcul de l'épisode V1 (ligne de la vague). Aucun dessin ici : seulement des nombres,
  vérifiés par couplage.test.js.

  LE MONTAGE. Deux masses égales glissent sans frottement sur une table. Chacune est tenue
  à son mur par un ressort de même raideur. Un troisième ressort, le « lien », les relie.

      mur |~~~~~[ gauche ]~ ~ ~ ~[ droite ]~~~~~| mur
            raideur        lien        raideur

  LES UNITÉS. Tout est en unités du Système international : les masses en kilogrammes, les
  raideurs en newtons par mètre, les écarts en mètres, les temps en secondes. Un écart est
  compté À PARTIR DU REPOS de la masse, et POSITIF VERS LA DROITE.

  L'IDÉE QUI REND LE CALCUL EXACT. Tout mouvement de ces deux masses est la somme de deux
  mouvements simples, qui ne se mélangent jamais :
    - « ensemble »  : les deux masses vont du même côté, du même écart. Le lien n'est ni
                      étiré ni comprimé : chaque masse oscille comme si elle était seule ;
    - « en opposition » : les deux masses s'écartent ou se rapprochent, du même écart. Le
                      milieu du lien ne bouge pas : chaque masse sent son ressort et une
                      MOITIÉ du lien, deux fois plus raide que le lien entier.
  On n'avance donc pas le temps par petits pas : on calcule directement où sont les masses
  à l'instant voulu, avec deux cosinus.

  Le « montage » passé aux fonctions est un objet { masse, raideur, lien }.
*/

// La raideur que sent chaque masse quand elles vont en sens opposés : son ressort, plus
// une moitié du lien (deux fois plus raide que le lien entier).
export function raideurSentie(raideur, lien) {
  return raideur + 2 * lien;
}

// La pulsation du mouvement « ensemble », en radians par seconde : celle d'une masse seule.
// (La pulsation est l'angle dont tourne la flèche tournante de l'épisode 4 en une seconde.)
export function pulsationEnsemble(montage) {
  return Math.sqrt(montage.raideur / montage.masse);
}

// La pulsation du mouvement « en opposition » : la même formule, avec la raideur sentie.
export function pulsationOpposee(montage) {
  return Math.sqrt(raideurSentie(montage.raideur, montage.lien) / montage.masse);
}

// La durée d'un aller-retour quand les deux masses vont du même côté, en secondes.
// C'est la formule de l'épisode 3b : T = 2π × racine(m ÷ k).
export function periodeEnsemble(montage) {
  return 2 * Math.PI / pulsationEnsemble(montage);
}

// La durée d'un aller-retour quand elles vont en sens opposés, en secondes.
export function periodeOpposee(montage) {
  return 2 * Math.PI / pulsationOpposee(montage);
}

// Le nombre d'allers-retours par seconde (la fréquence, en hertz) pour une période donnée.
export function frequence(periode) {
  return 1 / periode;
}

// Où sont les masses, et à quelle vitesse vont-elles, « temps » secondes après le lâcher ?
//   depart  : { gauche, droite }, les écarts au moment du lâcher, en mètres. Les masses
//             sont lâchées SANS VITESSE.
// Rend { gauche, droite, vitesseGauche, vitesseDroite } (mètres, mètres par seconde).
export function etatALInstant(temps, depart, montage) {
  // On découpe le lâcher en ses deux mouvements simples :
  //   la part « ensemble »      : la moyenne des deux écarts ;
  //   la part « en opposition » : la moitié de leur différence.
  // (Vérification : gauche = ensemble + opposition, droite = ensemble − opposition.)
  const partEnsemble = (depart.gauche + depart.droite) / 2;
  const partOpposee = (depart.gauche - depart.droite) / 2;
  const w1 = pulsationEnsemble(montage);
  const w2 = pulsationOpposee(montage);
  // Chaque part oscille à son rythme, comme une masse seule lâchée sans vitesse : un cosinus.
  const ensemble = partEnsemble * Math.cos(w1 * temps);
  const opposee = partOpposee * Math.cos(w2 * temps);
  // Leurs vitesses : la vitesse d'un cosinus est « moins pulsation fois sinus ».
  const vitesseEnsemble = -partEnsemble * w1 * Math.sin(w1 * temps);
  const vitesseOpposee = -partOpposee * w2 * Math.sin(w2 * temps);
  return {
    gauche: ensemble + opposee,
    droite: ensemble - opposee,
    vitesseGauche: vitesseEnsemble + vitesseOpposee,
    vitesseDroite: vitesseEnsemble - vitesseOpposee
  };
}

// L'énergie du montage, partagée en trois parts, en joules.
//   etat : ce que rend etatALInstant.
// Chaque masse a l'énergie de son mouvement (½ m v²) et celle de son ressort (½ k x²) ;
// le lien a celle de son étirement (½ × lien × étirement²). Le total ne change jamais.
export function energies(etat, montage) {
  const gauche = 0.5 * montage.masse * etat.vitesseGauche ** 2 + 0.5 * montage.raideur * etat.gauche ** 2;
  const droite = 0.5 * montage.masse * etat.vitesseDroite ** 2 + 0.5 * montage.raideur * etat.droite ** 2;
  const etirement = etat.droite - etat.gauche;          // de combien le lien est étiré, en mètres
  const lien = 0.5 * montage.lien * etirement ** 2;
  return { gauche: gauche, lien: lien, droite: droite, total: gauche + lien + droite };
}

// Les forces sur les deux masses, en newtons, POSITIVES VERS LA DROITE.
//   gauche, droite : les écarts des deux masses, en mètres.
// Rend, pour chaque masse, la force de son ressort et celle du lien.
export function forces(gauche, droite, montage) {
  const etirement = droite - gauche;                     // positif : le lien est étiré
  return {
    // Un ressort ramène sa masse vers le repos : force opposée à l'écart.
    // (« 0 - … » plutôt que « -… » : on évite ainsi d'écrire un « moins zéro ».)
    ressortGauche: 0 - montage.raideur * gauche,
    ressortDroite: 0 - montage.raideur * droite,
    // Un lien étiré tire la masse de gauche vers la droite, et celle de droite vers la gauche.
    lienGauche: montage.lien * etirement,
    lienDroite: 0 - montage.lien * etirement
  };
}

// Combien de temps faut-il pour que tout le mouvement soit passé d'une masse à l'autre ?
// Les deux mouvements simples partent ensemble ; le mouvement est passé de l'autre côté
// quand ils sont décalés d'un demi-tour (π radians). Sans lien, ils ne se décalent jamais :
// on rend alors Infinity (« jamais »).
export function dureeDuPassage(montage) {
  const decalageParSeconde = pulsationOpposee(montage) - pulsationEnsemble(montage);
  if (decalageParSeconde === 0) { return Infinity; }
  return Math.PI / decalageParSeconde;
}

// De quelle sorte est un lâcher ?
//   "repos"    : aucune masse n'est écartée ;
//   "ensemble" : les deux masses du même côté, du même écart : rien ne s'échange ;
//   "oppose"   : en sens opposés, du même écart : rien ne s'échange non plus ;
//   "melange"  : tout le reste : le mouvement passe d'une masse à l'autre.
// (Les écarts sont comparés à un millionième près, pour ne pas dépendre des miettes de calcul.)
export function sorteDeLacher(gauche, droite) {
  const PRESQUE_RIEN = 1e-6;
  if (Math.abs(gauche) < PRESQUE_RIEN && Math.abs(droite) < PRESQUE_RIEN) { return "repos"; }
  if (Math.abs(gauche - droite) < PRESQUE_RIEN) { return "ensemble"; }
  if (Math.abs(gauche + droite) < PRESQUE_RIEN) { return "oppose"; }
  return "melange";
}
