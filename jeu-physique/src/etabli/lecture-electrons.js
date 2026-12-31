/*
  L'ÉTABLI « DES ÉLECTRONS À SCHRÖDINGER » : LA LECTURE
  =====================================================
  Trois scènes, trois lectures. À partir des réglages de chacune, ce module demande au noyau
  (src/physique/electrons.js) les impacts, les lectures du détecteur ou l'onde de matière, et rend
  ce que l'écran affiche : le récit, la légende, la loi, les preuves, l'échelle, et ce qu'il faut
  pour dessiner.

  C'est la partie « préparer », « écrire » et « avancer » de la page prototype de claude.ai
  (31/12/2026), sortie de la page : les phrases et les arrondis sont les siens.

  CHAQUE VALEUR RENDUE PORTE SON UNITÉ. Les phrases l'écrivent ; les nombres bruts sont rangés
  dans { valeur, unite }, ou dans un objet qui dit son unité (le dessin). Un essai le vérifie.

  Module pur : il n'importe que le noyau, les textes et les formats.
*/
import * as Q from "../physique/electrons.js";
import { MARCHES, LOIS, CHOIX } from "./contenu-electrons.js";
import { fr, puissance, pourCent, grandeur } from "./ecrire.js";

const pc = (x, n = 1) => pourCent(x, n);

/** Les bandes où l'on compte les impacts de la scène 1. */
const CASES = 40;
/** Au plus 20 000 impacts gardés ; au plus 8 relevés. */
const PLAFOND_DES_IMPACTS = 20000, PLAFOND_DES_RELEVES = 8;

/** Scène 3, tels que la page les pose : l'énergie de l'électron (eV), son départ (nm), les bords de la barrière (nm). */
export const ENERGIE = grandeur(2, "eV");
export const DEPART_DE_LA_BOSSE = grandeur(1.5, "nm");
export const BARRIERE = { unite: "nm", bords: [3.5125, 3.8125], largeur: 0.3 };
/** Sans animation, chaque appui avance le modèle de 0,25 fs. */
export const PAS_CALME = grandeur(0.25, "fs");
const E0 = ENERGIE.valeur, X0 = DEPART_DE_LA_BOSSE.valeur, MUR = BARRIERE.bords;

/**
  Un tirage au sort qu'on peut rejouer.
  Reçoit : une graine (un entier).
  Renvoie : une fonction qui rend, à chaque appel, un nombre entre 0 et 1.
*/
export function hasard(graine = 20261231) { let g = graine; return () => (g = (g * 16807) % 2147483647) / 2147483647; }

/** L'échelle, selon les marches où l'on est. */
function echelle(ici) {
  const haute = Math.max(...ici);
  return MARCHES.map((m, i) => ({ titre: m.titre, voit: m.voit, outils: m.outils.map(([nom, niveau]) => ({ nom, niveau })),
    etat: ici.includes(i) ? "ici" : i > haute ? "haut" : "", etiquette: ici.includes(i) ? "tu es ici" : i > haute ? "plus haut" : "déjà monté" }));
}
const loiDeLaScene = (s) => ({ dit: LOIS[s].dit, tex: LOIS[s].tex, demontre: LOIS[s].demontre.map(([tex, dit]) => ({ tex, dit })) });

// ---------- Scène 1 : un par un, derrière deux fentes ----------

/**
  Envoie des électrons de plus.
  Reçoit : les impacts déjà tombés, le nombre d'électrons à envoyer, le tirage au sort.
  Renvoie : la nouvelle liste des impacts ([x, y], entre −1 et 1 en largeur), au plus 20 000.
*/
export function envoyer(impacts, n, alea) {
  const tous = impacts.concat(Q.tirer(n, alea));
  return tous.length > PLAFOND_DES_IMPACTS ? tous.slice(-PLAFOND_DES_IMPACTS) : tous;
}

/**
  Ce que la scène 1 affiche.
  Reçoit : les impacts, et le modèle choisi ("bille" ou "onde").
  Renvoie : { legende, recit, loi, preuves, casse, histoire, echelle, grandeurs, dessin }.
*/
export function lireLaScene1(impacts, modele) {
  const n = impacts.length, compte = new Array(CASES).fill(0); impacts.forEach(([x]) => compte[Math.min(CASES - 1, Math.floor((x + 1) / 2 * CASES))]++);
  const f = modele === "bille" ? Q.loiBille : Q.loiOnde, milieux = Array.from({ length: CASES }, (_, i) => f(-1 + (i + 0.5) * 2 / CASES));
  const somme = milieux.reduce((a, b) => a + b, 0), prevu = milieux.map((p) => p / somme);
  let ecart = 0; if (n > 0) { for (let i = 0; i < CASES; i++) ecart += Math.abs(compte[i] / n - prevu[i]); ecart /= 2; }
  const courbe = []; if (n > 0) for (let i = 0; i <= 200; i++) { const x = -1 + i / 100; courbe.push([x, n * f(x) / somme]); }
  return {
    legende: [["", "les impacts, comptés par bandes"], ["f", modele === "bille" ? "ce que prévoit ta bille" : "ce que prévoit ton onde"]],
    recit: n === 0 ? "Aucun électron pour l'instant." : n < 200 ? fr(n) + (n > 1 ? " électrons envoyés. Chacun a fait un seul point." : " électron envoyé. Il a fait un seul point.") + " Il en faut au moins 200 pour comparer avec un modèle."
      : fr(n) + " électrons. Ta prévision range mal " + pc(ecart, 0) + " des impacts." + (modele === "bille" ? " La bille ne prévoit pas les bandes vides." : " Ce qui reste est le hasard du tirage : il fond quand on envoie plus d'électrons."),
    loi: loiDeLaScene(0),
    preuves: [
      { origine: "mesuré", texte: "Mesuré : rien sur cet écran. Les impacts sont fabriqués par la page." },
      { origine: "mesuré", texte: "Ce que l'expérience réelle a montré : les franges se construisent même quand les électrons passent un à la fois. Ils ne se gênent donc pas entre eux." },
    ],
    casse: LOIS[0].casse, histoire: LOIS[0].histoire, echelle: echelle([0]),
    grandeurs: { envoyes: grandeur(n, "électrons"), malRanges: n >= 200 ? grandeur(100 * ecart, "%") : null },
    dessin: { unite: "impacts par bande ; les positions vont de −1 à 1 sur la largeur de l'écran", impacts, bandes: compte, prevu: courbe,
      sommet: Math.max(1, ...compte, n * Math.max(...milieux) / somme) },
  };
}

// ---------- Scène 2 : le cristal de nickel ----------

/**
  Note ce que le détecteur lit, à cette tension et à cet angle.
  Reçoit : les lectures déjà faites ({ tension : { angle : graduations } }), la tension (V), l'angle (°).
  Renvoie : les lectures, avec celle-ci en plus.
*/
export function noterLaLecture(lectures, V, theta) {
  return { ...lectures, [V]: { ...(lectures[V] || {}), [theta]: Q.courant(V, theta) } };
}

/**
  Relève un maximum : un seul relevé par tension, les huit derniers.
  Reçoit : les relevés ([{ V, theta }]), la tension (V), l'angle (°).
  Renvoie : la nouvelle liste.
*/
export function relever(releves, V, theta) {
  return releves.filter((r) => r.V !== V).concat([{ V, theta }]).slice(-PLAFOND_DES_RELEVES);
}

const lambdaDuReleve = (theta) => Q.D * Math.sin(theta * Math.PI / 180);

/**
  Ce que la scène 2 affiche.
  Reçoit : { V : la tension (V), theta : l'angle du détecteur (°), releves, lectures }.
  Renvoie : { tensionDite, angleDit, legende, recit, releves, sousCourbe, loi, preuves, casse, histoire, echelle, grandeurs, dessin }.
*/
export function lireLaScene2({ V, theta, releves, lectures }) {
  const lu = Q.courant(V, theta), aj = releves.length ? Q.ajuster(releves) : null, h27 = Q.ajuster([{ V: 54, theta: 50 }]).h, lus = lectures[V] || {};
  const fond = []; for (let t = 20; t <= 85; t++) fond.push([t, Q.fond(t)]);
  return {
    tensionDite: V + " V", angleDit: theta + "°",
    legende: [["", "ce que lit le détecteur"], ["f", "ce que prévoit la bille : pas de bosse"], ["m", "mesuré en 1927"]],
    recit: "À " + V + " V et " + theta + "°, le détecteur lit " + fr(lu) + " graduations. La bille en prévoit " + fr(Q.fond(theta)) + ".",
    releves: releves.map((x) => x.V + " V : maximum à " + x.theta + "°, donc λ = 0,215 nm × sin " + x.theta + "° = " + fr(lambdaDuReleve(x.theta), 3) + " nm"),
    sousCourbe: !aj ? "Courbe du bas : la longueur d'onde de chaque relevé, selon 1/√V. Elle est vide tant que tu n'as rien relevé."
      : "Tes " + releves.length + " relevé" + (releves.length > 1 ? "s s'alignent" : " donne") + " sur λ = " + fr(aj.pente, 3) + " nm / √V. On en tire h = " + puissance(aj.h) + " J·s. Valeur admise : 6,63 × 10⁻³⁴ J·s.",
    loi: loiDeLaScene(1),
    preuves: [
      { origine: "mesuré", texte: "Mesuré en 1927 : à 54 V, le maximum est à 50°. On en tire λ = 0,165 nm et h = " + puissance(h27) + " J·s." },
      { origine: "démontré", texte: "Démontré par Giac : la formule de de Broglie donne 0,167 nm à 54 V, soit un maximum à 50,9°. L'écart avec la mesure est de 1,3\u00a0%." },
      { origine: "calculé", texte: "Les lectures de ton détecteur sont fabriquées par la page. Elles t'apprennent le geste ; c'est la mesure de 1927 qui fait foi." },
    ],
    casse: LOIS[1].casse, histoire: LOIS[1].histoire, echelle: echelle([1, 2]),
    grandeurs: {
      longueurDOnde: grandeur(Q.longueurDOnde(V), "nm"),
      angleDuMaximum: Q.angleDuPic(V) === null ? null : grandeur(Q.angleDuPic(V), "°"),
      ecartAvec1927: grandeur(100 * (Q.longueurDOnde(54) / lambdaDuReleve(50) - 1), "%"),
      lu: grandeur(lu, "graduations"),
      h: aj ? grandeur(aj.h, "J·s") : null,
    },
    dessin: {
      // Le montage, et les lectures déjà faites à cette tension, selon l'angle.
      montage: { unite: "° pour les angles, graduations pour les lectures", theta, V, min: 20, max: 85, plafond: 75, fond,
        lus: Object.keys(lus).map((t) => [Number(t), lus[t]]), mesure1927: V === 54 ? 50 : null, titre: "lectures à " + V + " V, de 20° à 85°", detecteur: "détecteur, " + theta + "°" },
      // La courbe du bas : la longueur d'onde de chaque relevé selon 1/√V.
      courbe: { unite: "1/√V en abscisse, nm en ordonnée", abscisses: [0.07, 0.18], ordonnees: [0.08, 0.22], pente: aj ? aj.pente : null,
        points: releves.map((r) => [1 / Math.sqrt(r.V), lambdaDuReleve(r.theta)]), point1927: [1 / Math.sqrt(54), lambdaDuReleve(50)] },
    },
  };
}

// ---------- Scène 3 : l'onde de matière ----------

/**
  Prépare l'onde de matière.
  Reçoit : le décor ("libre", "barriere" ou "puits") et le choix fait dans ce décor (voir CHOIX).
  Renvoie : la simulation, à l'instant zéro. Le puits est une chaîne de 39 cases ; les deux autres, de 320.
*/
export function preparerLaScene3(decor, choix) {
  const d = decor, c = choix; let sim;
  if (d === "puits") { const ch = Q.chaine(39, 0.025), n = c === "12" ? 1 : Number(c); sim = { d, c, ch, y: Q.etatPropre(ch, n, c === "12" ? 2 : 0), t: 0, fin: Infinity, n, melange: c === "12" }; }
  else { const V0 = d === "barriere" ? Number(c) : 0, sigma = d === "libre" ? (c === "etroite" ? 0.2 : 0.4) : 0.4, ch = Q.chaine(320, 0.025, (x) => x > MUR[0] && x < MUR[1] ? V0 : 0);
    sim = { d, c, ch, y: Q.paquet(ch, X0, sigma, Q.nombreDOnde(E0)), t: 0, fin: d === "barriere" ? 5.5 : 3.5, sigma, V0 }; }
  sim.E = Q.energie(sim.ch, sim.y); sim.debut = Q.centreEtLargeur(sim.ch, sim.y);
  return sim;
}

/** Le film est-il au bout ? (Le puits n'a pas de fin : l'état tourne jusqu'à « Au départ ».) */
export const estFinie = (sim) => sim.t >= sim.fin - 1e-9;

/**
  Fait avancer l'onde.
  Reçoit : la simulation et une durée du modèle (fs).
  Renvoie : vrai si elle peut encore avancer, faux si le film est au bout.
*/
export function avancerLaScene3(sim, duree) {
  duree = Math.min(duree, sim.fin - sim.t);
  if (duree <= 0) return false;
  sim.y = Q.avancer(sim.ch, sim.y, duree); sim.t += duree;
  return !estFinie(sim);
}

/** Où est la bille du modèle de départ à l'instant t ? Elle va tout droit, et rebondit sur une barrière plus haute que son énergie. */
function bille(sim, t) { const v = Q.vitesse(E0), x = X0 + v * t; if (sim.d !== "barriere" || sim.V0 < E0 || x < MUR[0]) return x; return MUR[0] - (x - MUR[0]); }

/**
  Ce que la scène 3 affiche, à l'instant montré.
  Reçoit : la simulation.
  Renvoie : { nomDuChoix, options, legende, recit, loi, preuves, casse, histoire, echelle, grandeurs }.
*/
export function lireLaScene3(sim) {
  const d = sim.d, ch = sim.ch, m = Q.centreEtLargeur(ch, sim.y), norme = Q.norme(ch, sim.y), En = Q.energie(ch, sim.y);
  const heure = "Temps du modèle : " + fr(sim.t, 2) + " fs. Une seconde d'écran vaut une femtoseconde. ";
  const legende = [["", "où l'électron peut tomber : |ψ|²"]]; if (d !== "puits") legende.push(["f", "le fantôme : la bille"]);
  const preuves = [], grandeurs = { temps: grandeur(sim.t, "fs"), energie: grandeur(En, "eV"), norme: grandeur(norme, "sans unité : la somme de |ψ|²") };
  let recit, casse, ici;
  if (d === "libre") {
    recit = heure + "Centre de la bosse : " + fr(m.centre, 2) + " nm. Largeur : " + fr(m.largeur, 2) + " nm.";
    preuves.push({ origine: "démontré", texte: "La vitesse de groupe ħk/m vaut " + fr(1000 * Q.vitesse(E0)) + " km/s : la bille devrait être à " + fr(sim.debut.centre + Q.vitesse(E0) * sim.t, 2) + " nm. La bosse est à " + fr(m.centre, 2) + " nm." },
      { origine: "démontré", texte: "La formule exacte de l'étalement donne une largeur de " + fr(Q.largeurExacte(sim.sigma, sim.t), 3) + " nm. Le calcul pas à pas donne " + fr(m.largeur, 3) + " nm. Le petit écart vient des 320 cases : une chaîne ralentit les ondes courtes." });
    casse = LOIS[2].casse.libre; ici = [3, 4, 5];
    grandeurs.centre = grandeur(m.centre, "nm"); grandeurs.largeur = grandeur(m.largeur, "nm");
  } else if (d === "barriere") {
    const passe = Q.partADroite(ch, sim.y, MUR[1]), prevu = Q.transmissionBosse(Q.nombreDOnde(E0), sim.sigma, sim.V0, BARRIERE.largeur);
    recit = heure + "Part de l'onde passée de l'autre côté : " + pc(passe) + ".";
    preuves.push({ origine: "démontré", texte: "La formule exacte, moyennée sur les énergies de la bosse, prévoit " + pc(prevu) + " de passage. Le calcul pas à pas en est à " + pc(passe) + (sim.t < sim.fin ? " : laisse le film aller au bout." : ".") },
      { origine: "démontré", texte: sim.V0 > E0 ? "La bille, elle, rebondit toujours : son énergie (2 eV) est plus petite que la barrière (" + fr(sim.V0, 1) + " eV)." : "La bille passe toujours. L'onde, elle, est en partie renvoyée." });
    casse = sim.V0 > E0 ? LOIS[2].casse.tunnel : LOIS[2].casse.dessus; ici = [5, 6];
    grandeurs.passe = grandeur(100 * passe, "%"); grandeurs.prevu = grandeur(100 * prevu, "%");
  } else {
    const n = sim.n; recit = heure + (sim.melange ? "Deux notes ensemble : la bosse va et vient." : "Une seule note : la carte des impacts ne bouge pas. Seule l'onde tourne, en trait fin.");
    preuves.push({ origine: "démontré", texte: sim.melange ? "Les deux niveaux diffèrent de " + fr(Q.niveau(2, 1) - Q.niveau(1, 1), 3) + " eV. La bosse doit donc aller et venir en " + fr(4.135667696 / (Q.niveau(2, 1) - Q.niveau(1, 1)), 2) + " fs : chronomètre-la. C'est à cette fréquence qu'un atome émet sa lumière."
      : "La formule exacte du niveau " + n + " : " + n * n + " × h²/(8mL²) = " + fr(Q.niveau(n, 1), 3) + " eV. Le calcul pas à pas trouve " + fr(En, 3) + " eV." });
    casse = LOIS[2].casse.puits; ici = [5, 6];
  }
  preuves.push({ origine: "calculé", texte: "La somme de |ψ|² doit rester égale à 1 : écart de " + (Math.abs(norme - 1) < 1e-9 ? "moins d'un milliardième" : puissance(Math.abs(norme - 1), 1)) + ". L'énergie moyenne : " + fr(En, 3) + " eV, pour " + fr(sim.E, 3) + " eV au départ." },
    { origine: "calculé", texte: "Le calcul pas à pas est le même que pour le canon et pour la corde. Seule la loi a changé." });
  return { nomDuChoix: CHOIX[d].nom, options: CHOIX[d].options, legende, recit, loi: loiDeLaScene(2), preuves, casse, histoire: LOIS[2].histoire, echelle: echelle(ici), grandeurs };
}

/**
  Ce qu'il faut pour dessiner la scène 3, à l'instant montré.
  Reçoit : la simulation.
  Renvoie : { unite, longueur, x, densite, reelle, echelle, barriere, bille, … } : la vue n'a plus qu'à placer.
*/
export function dessinDeLaScene3(sim) {
  const ch = sim.ch, longueur = (ch.N + 1) * ch.a, densite = new Array(ch.N), reelle = new Array(ch.N); let sommet = 0;
  for (let j = 0; j < ch.N; j++) { densite[j] = Q.densite(ch, sim.y, j); reelle[j] = sim.y[j]; if (densite[j] > sommet) sommet = densite[j]; }
  const echelleDuDessin = sim.d === "puits" ? 3.4 : Math.max(1.05, sim.sommetDepart || (sim.sommetDepart = sommet));
  const xb = sim.d === "puits" ? null : bille(sim, sim.t);
  return { unite: "nm en abscisse ; |ψ|² en 1/nm ; ψ en 1/√nm", longueur, x: ch.x, densite, reelle, echelle: echelleDuDessin,
    barriere: sim.d === "barriere" ? { bords: MUR, titre: "barrière de " + fr(sim.V0, 1) + " eV" } : null,
    bille: xb !== null && xb > 0 && xb < longueur ? xb : null,
    longueurDite: fr(longueur, 0) + " nm", note: "trait fin : la partie réelle de ψ" };
}
