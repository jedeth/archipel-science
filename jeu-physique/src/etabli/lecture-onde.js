/*
  L'ÉTABLI « DE L'OSCILLATEUR À L'ONDE » : LA LECTURE
  ===================================================
  À partir des réglages (le nombre de masses, le geste de départ ou le vibreur, l'amortissement,
  le rappel), ce module demande au noyau (src/physique/onde.js) une chaîne et son mouvement, la
  fait avancer, et rend ce que l'écran affiche : le récit, la loi, la jauge, les mesures, l'échelle,
  les preuves, et ce qu'il faut pour dessiner.

  C'est la partie « préparer », « écrire » et « avancer » de la page prototype de claude.ai
  (31/12/2026), sortie de la page : les phrases et les arrondis sont les siens.

  CHAQUE VALEUR RENDUE PORTE SON UNITÉ. Les phrases l'écrivent ; les nombres bruts sont rangés
  dans { valeur, unite }, ou dans un objet qui dit son unité (le dessin). Un essai le vérifie.

  LA SIMULATION (« sim ») est une boîte que la vue garde sans l'ouvrir : elle la reçoit de
  preparerLOnde, la rend à avancerLOnde, et la donne à lire. Aucune vue ne calcule un pas.

  Module pur : il n'importe que le noyau, les textes et les formats.
*/
import * as O from "../physique/onde.js";
import { MARCHES, AJOUTS, PASSAGE, LOIS, FREQUENCE } from "./contenu-onde.js";
import { fr, puissance, pourCent, grandeur } from "./ecrire.js";

/** Le film est 20 fois plus lent que le modèle. */
export const RALENTI = grandeur(20, "fois");
/** La durée montrée par la courbe du bas, en secondes. */
export const FENETRE = grandeur(0.4, "s");
/** Sans animation, chaque appui avance le modèle de 0,01 s. */
export const PAS_CALME = grandeur(0.01, "s");

const petitEcart = (x) => x < 1e-9 ? "moins d'un milliardième" : x < 1e-6 ? "moins d'un millionième" : puissance(x, 1);

/**
  Prépare la chaîne et son mouvement de départ.
  Reçoit : { N : le nombre de masses, geste : "pince" | "bosse" | "mode" | "vibreur", p : le numéro du
             mode, f : la fréquence du vibreur (Hz), amorti : "aucun" | "faible" | "fort", rappel : vrai ou faux }.
  Renvoie : la simulation, à l'instant zéro.
*/
export function preparerLOnde(reglages) {
  const gamma = O.AMORTIS[reglages.amorti], wc = reglages.rappel ? 2 * Math.PI * O.COUPURE : 0, ch = O.chaine(reglages.N, { gamma, wc }), N = ch.N;
  if (reglages.geste === "vibreur") {
    const f = reglages.f, w = 2 * Math.PI * f, mur = (t) => O.VIBREUR * Math.sin(w * t);
    const U = O.regimeChaine(ch, f, Math.max(gamma, 1));          // pour choisir la masse à suivre, même sans amortissement
    let suivie = 0; U.forEach((z, j) => { if (O.grandeur(z) > O.grandeur(U[suivie])) suivie = j; });
    const effet = O.ecartVibreur(ch, f), horsDomaine = effet.ecart > O.SEUIL;
    const courbe = [], courbeCorde = [];                           // la courbe de résonance, tous les 0,1 Hz
    for (let i = 0; i <= (FREQUENCE.max - FREQUENCE.min) * 10; i++) { const g = FREQUENCE.min + i / 10; courbe.push(O.gainChaine(ch, g, Math.max(gamma, 0.2))); courbeCorde.push(O.gainCorde(g, Math.max(gamma, 0.2), wc)); }
    return { ch, vibreur: true, f, mur, y: new Array(2 * N).fill(0), t: 0, suivie, effet, horsDomaine, courbe, courbeCorde, alerte: "",
      regime: gamma > 0 ? O.regimeChaine(ch, f) : null, regimeCorde: gamma > 0 ? O.regimeCorde(f, gamma, wc) : null, sommet: 0, sommetEnCours: 0, periodeFinie: 0 };
  }
  let f = O.forme(reglages.geste, Math.min(reglages.p, N)), u0 = ch.x.map(f), repli = false;
  if (Math.max(...u0.map(Math.abs)) < 1e-6) { f = O.forme("pince", 1); u0 = ch.x.map(f); repli = true; }   // une seule masse ne peut pas dessiner la bosse
  const A = O.amplitudes(ch, u0), y = u0.concat(u0.map(() => 0)), r = O.ralentissement(ch, A);
  let suivie = 0; u0.forEach((v, j) => { if (Math.abs(v) > Math.abs(u0[suivie]) + 1e-12) suivie = j; });
  const simple = gamma === 0 && wc === 0, b = simple ? null : O.fourier(f);
  return { ch, vibreur: false, forme: f, u0, A, y, t: 0, E0: O.energie(ch, y), suivie, repli, effet: { sorte: "avance", ecart: r }, horsDomaine: r > O.SEUIL, alerte: "",
    fantome: simple ? (x, t) => O.corde(f, x, t) : (x, t) => O.cordeGenerale(b, x, t, gamma, wc) };
}

/**
  Fait avancer la simulation.
  Reçoit : la simulation et une durée du modèle (s).
  Renvoie : rien ; la simulation a avancé. Si la chaîne dépasse 5 cm, « alerte » dit que le modèle casse.
*/
export function avancerLOnde(sim, duree) {
  if (sim.alerte) return;
  const morceaux = sim.vibreur ? Math.max(1, Math.ceil(duree * sim.f * 40)) : 1;      // avec le vibreur, on relève la hauteur 40 fois par période
  for (let i = 0; i < morceaux; i++) {
    sim.y = O.avancer(sim.ch, sim.y, sim.t, duree / morceaux, sim.vibreur ? sim.mur : null); sim.t += duree / morceaux;
    if (sim.vibreur) { sim.sommetEnCours = Math.max(sim.sommetEnCours, Math.abs(sim.y[sim.suivie])); const n = Math.floor(sim.t * sim.f); if (n > sim.periodeFinie) { sim.periodeFinie = n; sim.sommet = sim.sommetEnCours; sim.sommetEnCours = 0; } }
  }
  let haut = 0; for (let j = 0; j < sim.ch.N; j++) haut = Math.max(haut, Math.abs(sim.y[j]));
  if (haut > O.LIMITE) sim.alerte = "La chaîne dépasse 5 cm : « petits déplacements » n'est plus vrai. Le modèle casse ici.";
}

/**
  Une seconde du modèle d'un coup (le bouton « Sauter 1 s du modèle »).
  Reçoit : la simulation.
  Renvoie : rien ; elle a avancé d'une seconde, ou s'est arrêtée là où le modèle casse.
*/
export function sauterLOnde(sim) { for (let i = 0; i < 20 && !sim.alerte; i++) avancerLOnde(sim, 0.05); }

/** La loi du modèle réglé, et ce que Giac en a tiré : { tex, demontre : [{ tex, dit }] }. */
function loiDe(e) {
  const N = e.N, nu = e.amorti === "aucun" && !e.rappel && e.geste !== "vibreur";
  const plus = (e.rappel ? LOIS.chaine.rappel : "") + (e.amorti !== "aucun" ? LOIS.chaine.amorti : "");
  let tex, demontre;
  if (N === 1 && nu) { tex = LOIS.uneMasse.tex; demontre = [...LOIS.uneMasse.demontre]; }
  else if (N === 2 && nu) { tex = LOIS.deuxMasses.tex; demontre = [...LOIS.deuxMasses.demontre]; }
  else { tex = LOIS.chaine.tex + plus;
    demontre = [[LOIS.chaine.rythmes[0] + (e.rappel ? LOIS.chaine.rythmes[1] : "") + LOIS.chaine.rythmes[2], LOIS.chaine.dit]];
    if (N >= 3 && nu) demontre.push(...PASSAGE); }
  if (e.geste === "vibreur") { tex += LOIS.vibreur.tex; demontre.push(LOIS.vibreur.demontre); }
  if (e.amorti !== "aucun") demontre.push([LOIS.amorti.tex, LOIS.amorti.dit[0] + fr(2 / O.AMORTIS[e.amorti], 3).replace(/,?0+$/, "") + LOIS.amorti.dit[1]]);
  if (e.rappel) demontre.push(...LOIS.rappel);
  return { tex, demontre: demontre.map(([t, dit]) => ({ tex: t, dit })) };
}

/**
  Les preuves du calcul, à l'instant montré.
  Reçoit : la simulation.
  Renvoie : [{ origine : "démontré" | "calculé", texte }].
*/
export function preuvesDeLOnde(sim) {
  const { ch, y, t } = sim, preuves = [];
  if (sim.vibreur) {
    if (sim.regime) preuves.push({ origine: "démontré", texte: "Le régime établi a une formule exacte : la masse entourée y oscille de ± " + fr(1000 * O.VIBREUR * O.grandeur(sim.regime[sim.suivie]), 2) + " mm. Sur la dernière période, le calcul pas à pas donne ± " + fr(1000 * sim.sommet, 2) + " mm. Les deux se rejoignent quand le démarrage s'est éteint." });
    else preuves.push({ origine: "calculé", texte: "Sans amortissement, il n'y a pas de régime établi auquel comparer. Le calcul reste le même que pour les gestes libres, où l'écart avec la formule exacte se mesure." });
  } else {
    let pire = 0; for (let j = 1; j <= ch.N; j++) pire = Math.max(pire, Math.abs(y[j - 1] - O.exacte(ch, sim.A, j, t)));
    const reste = O.energie(ch, y) / sim.E0, ecartU = pire / O.HAUT;
    preuves.push(ch.gamma === 0 ? { origine: "démontré", texte: "La loi ne dépend pas de l'heure. Giac en tire une grandeur qui se conserve : l'énergie. Ici " + fr(1000 * sim.E0, 2) + " mJ au départ ; écart relatif à l'instant montré : " + (reste === 1 ? "zéro" : petitEcart(Math.abs(reste - 1))) + "." }
      : { origine: "calculé", texte: "L'amortissement fait fondre l'énergie : " + fr(1000 * sim.E0, 2) + " mJ au départ, il en reste " + pourCent(reste) + " à l'instant montré." });
    preuves.push({ origine: "démontré", texte: "Giac donne la formule exacte du mouvement : la somme des modes" + (ch.gamma > 0 ? ", chacun s'éteignant à son rythme" : "") + ". À l'instant montré, le calcul pas à pas s'en écarte de " + (ecartU === 0 ? "zéro" : petitEcart(ecartU) + " de l'amplitude") + "." });
  }
  preuves.push({ origine: "calculé", texte: "Le calcul pas à pas est le même que pour le canon sur la montagne. Seule la loi a changé." });
  return preuves;
}

/**
  Tout ce que l'écran de l'onde écrit pour un réglage (ce qui ne change pas pendant le film).
  Reçoit : la simulation et ses réglages.
  Renvoie : { modeDit, modeMoins, modePlus, frequenceDite, fantomeMontre, legendeFantome, titreTrace, recit,
              fiche, loi, jauge, mesures, echelle, ajouts, casse, grandeurs }.
*/
export function lireLOnde(sim, reglages) {
  const { ch } = sim, N = ch.N, vib = sim.vibreur, gamma = ch.gamma, e = sim.effet;
  const p = Math.min(reglages.p, N), fantomeMontre = sim.horsDomaine && (!vib || gamma > 0);
  let recit = sim.repli ? "Une seule masse ne peut pas dessiner une bosse : elle est écartée, comme pour une corde pincée." : "";
  const gain = vib && sim.regime ? Math.max(...sim.regime.map(O.grandeur)) : null;
  if (vib) recit = "Le vibreur monte et descend de " + fr(1000 * O.VIBREUR) + " mm, " + fr(reglages.f, 1) + " fois par seconde. " + (gain === null ? "Sans amortissement, il n'y a pas de régime établi : le démarrage ne s'éteint jamais."
    : "En régime établi, la chaîne monte jusqu'à " + fr(1000 * O.VIBREUR * gain, 1) + " mm : " + fr(gain, 1) + " fois le vibreur.");
  const hz = (w) => fr(w / 2 / Math.PI, 2) + " Hz";
  const lignes = [["Note du premier mode", hz(ch.pulsations[0]), hz(O.pulsationCorde(1, ch.wc))], ["Note la plus aiguë", fr(ch.pulsations[N - 1] / 2 / Math.PI, 1) + " Hz", "aucune limite"]];
  if (reglages.rappel) lignes.push(["Coupure : plus grave, l'onde n'entre pas", fr(O.COUPURE, 1) + " Hz", fr(O.COUPURE, 1) + " Hz"]);
  lignes.push(["Équations à résoudre", N === 1 ? "1 équation différentielle" : N + " équations différentielles", "1 équation aux dérivées partielles"]);
  // L'échelle : où l'on est, ce qui est déjà monté, ce qui est plus haut.
  const ici = N === 1 ? [0] : N === 2 ? [1] : [2, sim.horsDomaine ? 4 : 3], plusHaute = Math.max(...ici);
  const enService = { amorti: reglages.amorti !== "aucun", vibreur: reglages.geste === "vibreur", rappel: reglages.rappel };
  const marche = (m, etat, etiquette) => ({ titre: m.titre, voit: m.voit, outils: m.outils.map(([nom, niveau]) => ({ nom, niveau })), etat, etiquette });
  return {
    modeDit: "mode n° " + p + " sur " + N, modeMoins: p > 1, modePlus: p < Math.min(N, 6),
    frequenceDite: fr(reglages.f, 1) + " Hz",
    fantomeMontre,
    legendeFantome: vib ? "le fantôme : la corde continue, en régime établi" : "le fantôme : la corde continue",
    titreTrace: vib ? "La courbe de résonance : la plus grande hauteur de la chaîne, comparée à celle du vibreur, selon la fréquence." : "La masse entourée, au cours du temps :",
    recit,
    fiche: (N === 1 ? "Une masse de " : N + " masses de ") + fr(1000 * ch.m, 1) + " g" + (N === 1 ? ", à " : ", espacées de ") + fr(100 * ch.a, 1) + " cm" + (N === 1 ? " de chaque mur" : "") + ". Raideur entre voisines : k = " + fr(ch.k) + " N/m."
      + (reglages.rappel ? " Raideur de rappel : κ = " + fr(ch.m * ch.wc * ch.wc, 1) + " N/m." : "") + (gamma > 0 ? " Frottement : β = " + fr(1000 * ch.m * gamma, 1) + " g/s." : ""),
    loi: loiDe(reglages),
    jauge: {
      barre: grandeur(Math.min(100, 50 * e.ecart / O.SEUIL), "% de la largeur"),
      // Quand la chaîne ne laisse plus passer l'onde, il n'y a pas d'écart à chiffrer : la phrase le dit en mots.
      ecart: Number.isFinite(e.ecart) ? grandeur(100 * e.ecart, "%") : null,
      sorte: e.sorte, hors: sim.horsDomaine,
      mesure: !vib ? (N <= 2 ? "Ta chaîne bat en moyenne " + pourCent(e.ecart) + " moins vite que la corde continue."
          : "Dans ta chaîne, les ondes de ce mouvement avancent en moyenne " + pourCent(e.ecart) + " moins vite que dans la corde continue. Les plus courtes sont les plus ralenties.")
        : e.sorte === "avance" ? "À " + fr(reglages.f, 1) + " Hz, l'onde avance " + pourCent(e.ecart) + " moins vite dans ta chaîne que dans la corde continue."
        : e.sorte === "eteint" ? "À " + fr(reglages.f, 1) + " Hz, on est sous la coupure : l'onde s'éteint. La distance d'extinction diffère de " + pourCent(e.ecart) + " entre ta chaîne et la corde continue."
        : "À " + fr(reglages.f, 1) + " Hz, ta chaîne ne laisse plus passer l'onde : c'est plus aigu que sa note la plus haute. La corde continue, elle, la laisse passer.",
      etat: sim.horsDomaine ? "Non : la corde continue se sépare de ta chaîne." + (fantomeMontre ? " Elle apparaît en fantôme." : "") : "Oui : à moins de 1\u00a0% près, une seule équation suffit.",
    },
    mesures: { colonnes: ["", "Ta chaîne", "La corde continue"], lignes },
    echelle: MARCHES.map((m, i) => marche(m, ici.includes(i) ? "ici" : i > plusHaute ? "haut" : "", ici.includes(i) ? "tu es ici" : i > plusHaute ? "plus haut" : "déjà monté")),
    ajouts: AJOUTS.map((m) => marche(m, enService[m.ajout] ? "ici" : "haut", enService[m.ajout] ? "en service" : "à essayer")),
    casse: vib && gamma === 0 ? "Sans amortissement, rien n'arrête la chaîne quand le vibreur tombe sur une de ses notes : elle monte sans fin. Le modèle casse dès qu'elle dépasse 5 cm, parce que « petits déplacements » n'est plus vrai."
      : vib && e.sorte === "eteint" ? "Sous la coupure, l'onde n'avance plus : elle s'éteint en s'éloignant du vibreur. Rien n'est perdu pour autant : sans amortissement, aucune énergie ne serait dépensée. C'est un mur que l'onde ne traverse pas, mais dans lequel elle entre un peu."
      : vib ? "À chaque note de la chaîne, la réponse grimpe : c'est la résonance. L'amortissement fixe la hauteur du pic. Entre deux notes, la chaîne ne suit presque pas."
      : N === 1 ? "Une seule masse ne peut pas porter une onde : rien ne voyage. Ajoute des masses."
      : N === 2 ? "Deux masses, deux rythmes. Mais rien ne voyage encore d'un mur à l'autre. Ajoute des masses."
      : sim.horsDomaine ? "Dans ta chaîne, les ondes courtes avancent moins vite que les longues : la forme se défait. La corde continue ne sait pas le prévoir."
      : "Ton mouvement est fait d'ondes longues : la chaîne se comporte comme une corde continue. Pour la faire casser, enlève des masses ou lance un mode plus élevé.",
    grandeurs: {
      premierMode: grandeur(ch.pulsations[0] / 2 / Math.PI, "Hz"),
      plusAigu: grandeur(ch.pulsations[N - 1] / 2 / Math.PI, "Hz"),
      premierModeDeLaCorde: grandeur(O.pulsationCorde(1, ch.wc) / 2 / Math.PI, "Hz"),
      gain: gain === null ? null : grandeur(gain, "fois le vibreur"),
    },
  };
}

/**
  L'horloge du modèle, sous la scène.
  Reçoit : la simulation.
  Renvoie : la phrase, ou l'alerte si le modèle a cassé.
*/
export function horlogeDeLOnde(sim) {
  return sim.alerte || "Temps du modèle : " + fr(sim.t, 3) + " s. Le film est ralenti " + RALENTI.valeur + " fois. Les hauteurs sont grossies 10 fois.";
}

/**
  Ce qu'il faut pour dessiner la scène et la courbe du bas, à l'instant montré.
  Reçoit : la simulation.
  Renvoie : { scene : { unite : "m", … }, resonance : { … } ou trace : { … } }. Les courbes sont déjà
            calculées, point par point : la vue n'a plus qu'à les placer.
*/
export function dessinDeLOnde(sim) {
  const { ch, y, t, suivie } = sim, N = ch.N, vib = sim.vibreur, w = vib ? 2 * Math.PI * sim.f : 0;
  const fantome = !sim.horsDomaine ? null : !vib ? (x) => sim.fantome(x, t) : sim.regimeCorde ? (x) => { const z = sim.regimeCorde(x); return O.VIBREUR * (z[0] * Math.sin(w * t) + z[1] * Math.cos(w * t)); } : null;
  const courbeFantome = []; if (fantome) for (let i = 0; i <= 160; i++) { const x = O.L * i / 160; courbeFantome.push([x, fantome(x)]); }
  const scene = { unite: "m", longueur: O.L, vibreur: vib, mur: vib ? sim.mur(t) : 0, x: ch.x, u: Array.from({ length: N }, (_, j) => y[j]), suivie, fantome: fantome ? courbeFantome : null };
  if (vib) return { scene, resonance: { unite: "Hz, fois le vibreur", min: FREQUENCE.min, max: FREQUENCE.max, chaine: sim.courbe, corde: sim.horsDomaine ? sim.courbeCorde : null, f: sim.f } };
  // La masse entourée au cours du temps, par les formules exactes.
  const debut = Math.floor(t / FENETRE.valeur) * FENETRE.valeur, chaine = [], corde = [];
  for (let i = 0; i <= 240; i++) { const s = debut + FENETRE.valeur * i / 240; chaine.push([s, O.exacte(ch, sim.A, suivie + 1, s)]); if (sim.horsDomaine) corde.push([s, sim.fantome(ch.x[suivie], s)]); }
  return { scene, trace: { unite: "s, m", debut, fin: debut + FENETRE.valeur, haut: O.HAUT, t, chaine, corde: sim.horsDomaine ? corde : null, debutDit: fr(debut, 1) + " s", finDite: fr(debut + FENETRE.valeur, 1) + " s" } };
}
