/*
  L'ÉTABLI « LE CANON SUR LA MONTAGNE » : LA LECTURE
  ==================================================
  À partir des quatre réglages (les deux hypothèses, la hauteur de la montagne, la vitesse du tir),
  ce module demande les tirs au noyau (src/physique/canon.js) et rend ce que l'écran affiche : le
  récit, les jauges, les mesures, les preuves, les outils, et ce qu'il faut pour dessiner.

  C'est la partie « calculer » et « écrire » de la page prototype de claude.ai (31/12/2026),
  sortie de la page : les phrases et les arrondis sont les siens.

  CHAQUE VALEUR RENDUE PORTE SON UNITÉ. Les phrases l'écrivent ; les nombres bruts sont rangés
  dans { valeur, unite }, ou dans un objet qui dit son unité (le dessin). Un essai le vérifie.

  Module pur : il n'importe que le noyau, les textes et les formats.
*/
import * as N from "../physique/canon.js";
import { MODELES, OUTILS } from "./contenu-canon.js";
import { fr, enKm, enDuree, puissance, petitEcart, grandeur } from "./ecrire.js";

/** La durée du film d'un tir à l'écran, en secondes. */
export const FILM = grandeur(6, "s");

/**
  Les tirs qu'un réglage demande.
  Reçoit : { sol, pes, h (m), v (m/s) }.
  Renvoie : le tir du modèle choisi, celui du modèle complet, et l'effet de chaque hypothèse.
            Une hypothèse à la fois : on ne change qu'elle dans le modèle complet.
*/
function calculer({ sol, pes, h, v }) {
  const tir = (s, p, tours) => N.tirer({ sol: s, pesanteur: p, hauteur: h, vitesse: v, tours });
  const estComplet = sol === "rond" && pes === "faiblit";
  const mien = tir(sol, pes);
  const complet = estComplet ? mien : tir("rond", "faiblit");
  const effetSol = N.comparer(sol === "plat" && pes === "faiblit" ? mien : tir("plat", "faiblit"), complet);
  const effetPes = N.comparer(tir("rond", "uniforme", 1), complet);
  const horsSol = sol === "plat" && effetSol.ecart > N.SEUIL;
  const horsPes = pes === "uniforme" && effetPes.ecart > N.SEUIL;
  return { mien, complet, estComplet, causes: N.jauges(complet), effetSol, effetPes, horsSol, horsPes, fantomeVisible: !estComplet && (horsSol || horsPes) };
}

/** Ce qui arrive au boulet, en une phrase (sans son début). */
function raconter(tir, pes) {
  if (tir.fin === "sol") return "le boulet retombe à " + enKm(tir.portee) + " du pied de la montagne, après " + enDuree(tir.duree) + ".";
  if (tir.fin === "loin") return "le boulet s'éloigne à plus de 15 rayons terrestres et sort de la scène.";
  if (pes === "faiblit") return "le boulet ne retombe pas : il fait le tour de la Terre en " + enDuree(tir.periode) + ".";
  return "le boulet ne retombe pas, mais son orbite ne se referme pas. Voici trois tours.";
}

/** Les trois cases d'un tir dans le tableau des mesures. */
function ligneMesure(tir) {
  return {
    ou: tir.fin === "sol" ? "à " + enKm(tir.portee) : tir.fin === "loin" ? "il s'éloigne" : "il ne retombe pas",
    duree: tir.fin === "sol" ? enDuree(tir.duree) : tir.fin === "tour" && tir.periode ? enDuree(tir.periode) + " par tour" : "plus de " + enDuree(tir.duree),
    haut: enKm(tir.altitudeMax),
  };
}

/** Les grandeurs d'un tir, avec leurs unités : ce que les essais comparent au noyau. */
function grandeursDuTir(tir) {
  return {
    fin: tir.fin,
    portee: tir.fin === "sol" ? grandeur(tir.portee, "m") : null,
    duree: grandeur(tir.duree, "s"),
    periode: tir.periode ? grandeur(tir.periode, "s") : null,
    altitudeMax: grandeur(tir.altitudeMax, "m"),
  };
}

/** La phrase d'une jauge : de combien l'hypothèse change le résultat. */
const dire = (e) => e.sorte === "nature" ? "change la nature du résultat : l'un retombe, l'autre non."
  : "change " + (e.sorte === "portee" ? "la portée" : "la durée d'un tour") + " de " + fr(100 * e.ecart, e.ecart < 0.1 ? 2 : 0) + " %.";

/** Une jauge : la barre montre l'effet de l'hypothèse sur le résultat ; la phrase en dit la cause. */
function jauge(nom, effet, phrase, cause, faite, hors) {
  return {
    nom,
    barre: grandeur(Math.min(100, 50 * effet.ecart / N.SEUIL), "% de la largeur"),
    ecart: effet.sorte === "nature" ? null : grandeur(100 * effet.ecart, "%"),
    sorte: effet.sorte,
    faite, hors,
    mesure: phrase + " " + dire(effet) + " " + cause,
    etat: !faite ? "Ton modèle ne fait pas cette hypothèse." : hors ? "Hors du domaine : le fantôme apparaît dans la scène." : "Dans le domaine : cette hypothèse suffit.",
  };
}

/**
  Tout ce que l'écran du canon affiche pour un réglage.
  Reçoit : { sol : "plat" | "rond", pes : "uniforme" | "faiblit", h : la hauteur de la montagne (m),
             v : la vitesse du tir (m/s) }.
  Renvoie : { modele, vitesseDite, recit, recitFantome, fantomeVisible, estComplet, jauges, mesures,
              preuves, outils, casse, histoire, grandeurs, dessin }.
*/
export function lireLeCanon(reglages) {
  const { sol, pes, h, v } = reglages;
  const cle = sol + "-" + pes, M = MODELES[cle], tirs = calculer(reglages), { mien, complet } = tirs, c = tirs.causes;
  // Les mesures : une colonne pour le modèle choisi, une pour le modèle complet (vide quand c'est le même).
  const a = ligneMesure(mien), b = ligneMesure(complet);
  const mesures = {
    colonnes: ["", "Ton modèle", tirs.estComplet ? "" : "Le modèle complet"],
    lignes: [["Où il retombe", a.ou, b.ou], ["Durée du vol", a.duree, b.duree], ["Point le plus haut", a.haut, b.haut]]
      .map(([nom, x, y]) => [nom, x, tirs.estComplet ? "" : y]),
  };
  // Les preuves : la symétrie (démontrée par Giac), puis ce qui se vérifie sur ce tir (calculé).
  const echelle = v * v / 2 + N.G0 * h;      // l'énergie en jeu, pour comparer l'écart à quelque chose
  const ecartE = Math.abs(mien.energie[1] - mien.energie[0]) / echelle;
  const g = mien.garde, ecartG = Math.abs(g.valeurs[1] / g.valeurs[0] - 1);
  const preuves = [
    { origine: "démontré", texte: M.symetrie },
    { origine: "calculé", texte: "Vérifié sur ce tir : " + g.nom + " vaut " + (g.unite === "m/s" ? fr(g.valeurs[0]) : puissance(g.valeurs[0])) + " " + g.unite + " au départ. À l'arrivée, l'écart relatif est de " + (ecartG === 0 ? "zéro" : petitEcart(ecartG)) + "." },
    { origine: "calculé", texte: "L'énergie par kilogramme se conserve aussi : " + fr(mien.energie[0] / 1e6, 3) + " MJ/kg au départ, écart relatif à l'arrivée : " + (ecartE === 0 ? "zéro" : petitEcart(ecartE)) + "." },
  ];
  const x = N.exact({ sol, pesanteur: pes, hauteur: h, vitesse: v });
  if (x && x.sorte === "parabole") { const d = Math.abs(mien.portee - x.portee); preuves.push({ origine: "démontré", texte: "La formule exacte donne une portée de " + fr(x.portee / 1000, 3) + " km. Le calcul pas à pas s'en écarte de " + (d < 1e-3 ? "moins d'un millimètre" : fr(d, 3) + " m") + "." }); }
  else if (x && x.sorte === "ellipse" && !x.touche && mien.periode) { const d = Math.abs(mien.periode - x.periode); preuves.push({ origine: "démontré", texte: "La troisième loi de Kepler donne un tour en " + enDuree(x.periode) + ". Le calcul pas à pas s'en écarte de " + (d < 1e-3 ? "moins d'un millième de seconde" : fr(d, 3) + " s") + "." }); }
  else preuves.push({ origine: "calculé", texte: "Ce tir n'a pas de formule exacte simple : la preuve, ce sont les deux grandeurs conservées." });
  const montres = tirs.fantomeVisible ? [complet, mien] : [mien];
  return {
    modele: { cle, nom: M.nom, energie: M.energie, loi: M.loi, demontre: M.demontre.map(([tex, dit]) => ({ tex, dit })) },
    vitesseDite: fr(v / 1000, 1) + " km/s",
    recit: "Avec ton modèle, " + raconter(mien, pes),
    recitFantome: tirs.fantomeVisible ? "Le modèle complet dit : " + raconter(complet, "faiblit") : "",
    fantomeVisible: tirs.fantomeVisible,
    estComplet: tirs.estComplet,
    jauges: [
      jauge("Le sol est-il plat ?", tirs.effetSol, "Supposer le sol plat", c.verticale >= 360 ? "Pendant ce vol, la verticale fait plus d'un tour complet." : "Pendant ce vol, la verticale tourne de " + fr(c.verticale, 2) + "°.", sol === "plat", tirs.horsSol),
      jauge("La pesanteur est-elle la même partout ?", tirs.effetPes, "Supposer la pesanteur partout la même", "Elle faiblit de " + fr(100 * c.pesanteur, 2) + " % entre le sol et le point le plus haut.", pes === "uniforme", tirs.horsPes),
    ],
    mesures, preuves,
    outils: OUTILS.filter(([pour]) => pour.includes(cle)).map(([, nom, niveau]) => ({ nom, niveau })),
    casse: M.casse,
    histoire: M.histoire || "",
    grandeurs: { mien: grandeursDuTir(mien), complet: grandeursDuTir(complet) },
    // Le dessin : la Terre, la montagne et les trajectoires. Chaque point est [x, y, t].
    dessin: {
      unite: "m, m, s",
      rayon: N.R, hauteur: h, solPlat: sol === "plat",
      trajets: montres.map((t) => ({ fantome: t !== mien, fin: t.fin, points: t.points })),
      dureeMax: Math.max(mien.duree, tirs.fantomeVisible ? complet.duree : 0),
    },
  };
}

/**
  L'horloge du film, pendant qu'un tir se joue.
  Reçoit : l'instant du modèle (s) et la durée du vol montré (s).
  Renvoie : la phrase sous la scène.
*/
export function horlogeDuCanon(instant, dureeMax) {
  return "Temps écoulé dans le modèle : " + enDuree(instant) + ". Le film est accéléré " + fr(Math.max(1, dureeMax / FILM.valeur)) + " fois.";
}

/** La phrase qui remplace le film quand le joueur a demandé moins d'animations. */
export function dureeDuVol(dureeMax) {
  return "Durée du vol dans le modèle : " + enDuree(dureeMax) + ".";
}
