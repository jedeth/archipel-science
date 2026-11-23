/*
  LA RÉSONANCE : LES CALCULS (station B3, « Pousser au bon rythme »)
  ==================================================================
  Le montage : une masse au bout d'un ressort, dans l'huile. L'autre bout du ressort est
  tenu par un SUPPORT qu'on secoue régulièrement, de part et d'autre de sa place.

  Trois forces agissent sur la masse :
    - le ressort, qui tire selon l'écart entre la masse et le support ;
    - le frottement de l'huile, opposé à la vitesse et proportionnel à elle ;
    - rien d'autre (on néglige la masse du ressort).

  LES GRANDEURS, et leurs unités dans tout ce fichier :
    raideur     k   newtons par mètre (N/m)
    masse       m   kilogrammes (kg)
    frottement  α   kilogrammes par seconde (kg/s) : la force vaut −α × vitesse
    cadence     Ω   radians par seconde (rad/s) : le rythme auquel on secoue le support
    secouage    s0  centimètres (cm) : de combien le support s'écarte de chaque côté
    positions       centimètres (cm), comptées depuis la position de repos de la masse

  Ce fichier donne deux façons d'obtenir le mouvement :
    1. LA FORMULE (la réponse de l'analyse) : amplitudeInstallee, bosse…
    2. LE CALCUL PAR PETITS PAS (la réponse du tableur) : colonneParPetitsPas…
  La station fait comparer les deux.

  Scénario : PARCOURS-ANALYTIQUE-FIL-NUMERIQUE.md, section 5.
  Aucun écran ici : seulement des calculs (voir resonance.test.js).
*/

// La cadence propre du ressort : celle de la masse seule, sans huile et sans secousse.
// Pour le ressort du jeu (4 N/m, 100 g) : 6,32 rad/s.
export function cadencePropre(raideur, masseEnKg) {
  return Math.sqrt(raideur / masseEnKg);
}

// LE FACTEUR DE QUALITÉ : un nombre sans unité, grand quand le frottement est faible.
// Il vaut √(k × m) ÷ α. Avec 0,1 kg/s : 6,3.
export function facteurDeQualite(raideur, masseEnKg, frottement) {
  return Math.sqrt(raideur * masseEnKg) / frottement;
}

// DE COMBIEN DE FOIS la masse bouge plus que le support, une fois le mouvement installé.
//   rapport : la cadence du secouage divisée par la cadence propre ;
//   q       : le facteur de qualité.
// C'est la formule de la scène 3 (les trois flèches), écrite sans unités.
export function reponse(rapport, q) {
  const ressort = 1 - rapport * rapport;        // ce qui reste du rappel une fois l'inertie retirée
  const huile = rapport / q;                    // la part du frottement
  return 1 / Math.sqrt(ressort * ressort + huile * huile);
}

// L'amplitude de la masse (en cm) une fois le mouvement installé, par la formule.
export function amplitudeInstallee(raideur, masseEnKg, frottement, cadence, secouage) {
  const rapport = cadence / cadencePropre(raideur, masseEnKg);
  return secouage * reponse(rapport, facteurDeQualite(raideur, masseEnKg, frottement));
}

// LE RETARD de la masse sur le support, en radians : la masse ne bouge pas en même temps
// que le support, elle le suit avec un décalage (nul à très basse cadence, d'un demi-tour
// à très haute cadence). Math.atan2(y, x) rend l'angle de la flèche (x, y).
export function retardDeLaMasse(raideur, masseEnKg, frottement, cadence) {
  const w0 = cadencePropre(raideur, masseEnKg);
  const amortissement = frottement / masseEnKg;           // 2λ, en « par seconde »
  return Math.atan2(amortissement * cadence, w0 * w0 - cadence * cadence);
}

// Où est la masse à l'instant t (en secondes), une fois le mouvement INSTALLÉ.
// Le support est en secouage × cos(cadence × t).
export function positionInstallee(raideur, masseEnKg, frottement, cadence, secouage, t) {
  const amplitude = amplitudeInstallee(raideur, masseEnKg, frottement, cadence, secouage);
  return amplitude * Math.cos(cadence * t - retardDeLaMasse(raideur, masseEnKg, frottement, cadence));
}

// Où est le support à l'instant t.
export function positionDuSupport(cadence, secouage, t) {
  return secouage * Math.cos(cadence * t);
}

// Où est la masse à l'instant t quand elle PART DU REPOS (immobile, à sa place) et que le
// secouage commence à l'instant 0. Le mouvement est la somme de deux morceaux :
//   - le mouvement installé (ci-dessus), qui dure ;
//   - un mouvement de départ, au rythme de la masse seule, qui s'éteint peu à peu.
// La formule ne vaut que si le frottement est assez faible pour que la masse seule
// oscille (facteur de qualité au-dessus de 0,5). Sinon, on rend le mouvement installé.
export function positionDepuisLeRepos(raideur, masseEnKg, frottement, cadence, secouage, t) {
  const w0 = cadencePropre(raideur, masseEnKg);
  const lambda = frottement / (2 * masseEnKg);                 // la vitesse à laquelle le départ s'éteint
  const installe = positionInstallee(raideur, masseEnKg, frottement, cadence, secouage, t);
  if (lambda >= w0) return installe;
  const wAmorti = Math.sqrt(w0 * w0 - lambda * lambda);        // le rythme de la masse seule, dans l'huile
  const amplitude = amplitudeInstallee(raideur, masseEnKg, frottement, cadence, secouage);
  const retard = retardDeLaMasse(raideur, masseEnKg, frottement, cadence);
  // Les deux nombres a et b sont choisis pour qu'à l'instant 0 la position et la vitesse
  // soient nulles toutes les deux.
  const a = -amplitude * Math.cos(retard);
  const b = (lambda * a - amplitude * cadence * Math.sin(retard)) / wAmorti;
  const depart = Math.exp(-lambda * t) * (a * Math.cos(wAmorti * t) + b * Math.sin(wAmorti * t));
  return installe + depart;
}

// En combien de secondes le mouvement de départ est-il divisé par 2,718… (le nombre e) ?
// Avec 0,1 kg/s et 100 g : 2 secondes.
export function dureeDExtinction(masseEnKg, frottement) {
  return (2 * masseEnKg) / frottement;
}

// LA BOSSE de la courbe de résonance : la cadence où la masse répond le plus, et la
// hauteur atteinte (en nombre de fois le secouage). Rend { cadence, hauteur }, ou null
// s'il n'y a pas de bosse : c'est le cas dès que le facteur de qualité descend à
// 1 ÷ √2 = 0,707 (la masse ne bouge alors jamais plus que le support).
export function bosse(raideur, masseEnKg, frottement) {
  const q = facteurDeQualite(raideur, masseEnKg, frottement);
  if (q <= Math.SQRT1_2) return null;                          // Math.SQRT1_2 vaut 1 ÷ √2
  return {
    cadence: cadencePropre(raideur, masseEnKg) * Math.sqrt(1 - 1 / (2 * q * q)),
    hauteur: q / Math.sqrt(1 - 1 / (4 * q * q)),
  };
}

// Le frottement à partir duquel la bosse disparaît : √(2 × k × m). Pour le ressort du
// jeu : 0,894 kg/s.
export function frottementSansBosse(raideur, masseEnKg) {
  return Math.sqrt(2 * raideur * masseEnKg);
}

// ---- LE CALCUL PAR PETITS PAS ------------------------------------------------------------------
// La règle « image suivante » de la station, celle que le joueur écrit dans le tableur.
// On écrit la loi du mouvement avec trois images qui se suivent. La vitesse à l'image
// présente est prise entre l'image d'avant et l'image d'après : l'image suivante figure
// alors des deux côtés de l'égalité, et il faut l'isoler. Il vient :
//
//   suivante = ( 2 × presente − (1 − c) × avant − a × (presente − support) ) ÷ (1 + c)
//
// avec  a = (k ÷ m) × pas²   et   c = α × pas ÷ (2 × m).
// Pour le ressort du jeu, 0,1 kg/s et un pas de 0,05 s : a = 0,1 et c = 0,025.
export function coefficientsDeLaRegle(raideur, masseEnKg, frottement, pas) {
  return {
    a: (raideur / masseEnKg) * pas * pas,
    c: (frottement * pas) / (2 * masseEnKg),
  };
}

// La colonne du tableur : les positions de la masse, image par image, à partir du repos.
//   reglages : { raideur, masseEnKg, frottement, cadence, secouage, pas, nombre }
// Les deux premières images sont données : la masse est à sa place (0), puis elle a à
// peine bougé (la moitié de ce que donnerait la règle, comme pour un lâcher sans vitesse).
export function colonneParPetitsPas({ raideur, masseEnKg, frottement, cadence, secouage, pas, nombre }) {
  const { a, c } = coefficientsDeLaRegle(raideur, masseEnKg, frottement, pas);
  const positions = [0, (a * secouage) / 2];
  while (positions.length < nombre) {
    const n = positions.length - 1;                         // le numéro de l'image présente
    const presente = positions[n];
    const avant = positions[n - 1];
    const support = positionDuSupport(cadence, secouage, n * pas);
    positions.push((2 * presente - (1 - c) * avant - a * (presente - support)) / (1 + c));
  }
  return positions.slice(0, nombre);
}

// L'amplitude que donne le calcul par petits pas, une fois le mouvement installé : on
// avance pendant « duree » secondes, et on relève le plus grand écart du dernier tiers.
// C'est ce que l'application refait, cadence après cadence, dans la scène 2.
export function amplitudeParPetitsPas({ raideur, masseEnKg, frottement, cadence, secouage, pas, duree = 30 }) {
  const nombre = Math.round(duree / pas);
  const positions = colonneParPetitsPas({ raideur, masseEnKg, frottement, cadence, secouage, pas, nombre });
  const dernierTiers = positions.slice(Math.floor((2 * nombre) / 3));
  return Math.max(...dernierTiers.map((position) => Math.abs(position)));
}

// ---- LE SUPPORT TENU À LA MAIN (l'accroche) ---------------------------------------------------
// Dans l'accroche, c'est le joueur qui bouge le support, comme il veut. On ne connaît donc
// pas de formule : on avance par tout petits pas, à partir de l'état présent.
//   etat    : { position, vitesse } de la masse (cm et cm/s) ;
//   support : où est le support en ce moment (cm) ;
//   duree   : le temps à faire passer (secondes).
// Rend le nouvel état. On découpe la durée en pas d'un millième de seconde au plus.
export function avancerLaMasse(etat, support, duree, raideur, masseEnKg, frottement) {
  let { position, vitesse } = etat;
  const pas = 0.001;
  // Math.ceil arrondit vers le haut : on fait assez de pas pour couvrir toute la durée.
  const nombre = Math.max(1, Math.ceil(duree / pas));
  const petit = duree / nombre;
  for (let i = 0; i < nombre; i = i + 1) {
    // Le changement de vitesse en une seconde : la force divisée par la masse.
    const changement = (-raideur * (position - support) - frottement * vitesse) / masseEnKg;
    vitesse = vitesse + changement * petit;       // la vitesse d'abord…
    position = position + vitesse * petit;        // …puis la position, avec la vitesse nouvelle
  }
  return { position, vitesse };
}
