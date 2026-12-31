/*
  LES JEUX DES MÉTIERS (première) : le montage qui se maintient, le tableau électrique, l'œil et son
  verre, le triangle du feu. Le moule d'un jeu est dit dans outils.js.
*/
const ON = "#1d5fbf", OFF = "#8a7f69";

// ---- Le montage : Marche, Arrêt, et le moteur qui se maintient -----------------------------------
// moteur = secteur ET (Marche OU moteur) ET NON Arrêt. Un bouton ne vaut 1 que tant qu'on appuie.
/** Les cinq valeurs du montage : m (Marche), a (Arrêt), na (NON Arrêt), o (la sortie de OU), k (le moteur). */
export function montage(secteur, tenues, moteurAvant) {
  const m = secteur && tenues.includes("m") ? 1 : 0, a = secteur && tenues.includes("a") ? 1 : 0, na = secteur && !a ? 1 : 0;
  const k = (m || moteurAvant) && na ? 1 : 0;
  return { m, a, na, o: m || k ? 1 : 0, k };
}
const autoMaintien = {
  titre: "Un montage à faire jouer : deux boutons, trois portes logiques, un moteur.",
  touches: [{ cle: "m", nom: "Marche", tenue: true }, { cle: "a", nom: "Arrêt", tenue: true }, { cle: "c", nom: "Secteur", bascule: true }],
  depart: () => ({ secteur: 1, moteur: 0, dejaTourne: false, tenues: [] }),
  tenir(etat, tenues) {
    const moteur = montage(etat.secteur, tenues, etat.moteur).k;
    return { ...etat, tenues, moteur, dejaTourne: etat.dejaTourne || moteur === 1 };
  },
  faire(etat, choix) {
    return choix === "c" ? this.tenir({ ...etat, secteur: etat.secteur ? 0 : 1 }, etat.tenues) : etat;
  },
  voir(etat) {
    const v = montage(etat.secteur, etat.tenues, etat.moteur), coupe = !etat.secteur;
    const phrase = coupe ? "Plus de courant : le moteur s'arrête, et il oublie qu'il tournait."
      : v.a && v.m ? "Les deux boutons à la fois : c'est Arrêt qui gagne."
      : v.a ? "Arrêt vaut 1, donc NON donne 0, et ET ne passe plus : le moteur s'arrête."
      : v.k && v.m ? "Marche vaut 1 : le moteur démarre. Relâche, pour voir."
      : v.k ? "Marche est revenue à 0, mais le moteur tourne : sa propre sortie revient dans OU."
      : etat.dejaTourne ? "Le moteur est arrêté. Il attend un nouvel appui sur Marche."
      : "Appuie sur Marche, puis relâche.";
    return {
      phrase,
      presses: { c: etat.secteur === 1 },
      poses: [
        ["[data-fil]", (d) => ({ style: { stroke: v[d.fil] ? ON : OFF, "stroke-width": v[d.fil] ? "5" : "3" } })],
        ["[data-val]", (d) => ({ texte: String(v[d.val]), style: { fill: v[d.val] ? ON : OFF } })],
        ["[data-porte]", (d) => ({ style: { fill: v[d.porte] ? "#f2b705" : "#fffaf0" } })],
        ["[data-bouton]", (d) => ({ attr: { r: etat.tenues.includes(d.bouton) ? "13" : "17" } })],
        ["[data-rotor]", { classe: { "en-marche": v.k === 1 } }],
        ["[data-courant]", { style: { fill: etat.secteur ? ON : "#cfc6b4" } }],
        ["[data-curseur]", { attr: { cx: etat.secteur ? "251" : "235" } }],
      ],
    };
  },
};

// ---- Le tableau électrique : quatre situations, et ce qui coupe, ou ne coupe pas -------------------
export const SITUATIONS = {
  normal: { part: "2,00", revient: "2,00", coupe: null, dit: "Tout ce qui part revient : personne ne coupe, et la lampe brille." },
  court: { part: "500", revient: "500", coupe: "disjoncteur", dit: "Les deux fils se touchent : le courant est énorme. Le disjoncteur coupe." },
  fuite: { part: "2,00", revient: "1,96", coupe: "differentiel", dit: "Il manque 40 mA au retour : ils passent par la personne, vers la terre. C'est plus que 30 : le différentiel coupe." },
  deux: { part: "2,10", revient: "2,10", coupe: null, dit: "Danger : 100 mA traversent le corps, mais tout revient. Ni le disjoncteur ni le différentiel ne coupent." },
};
/** Le temps qu'un appareil met à couper, à l'écran, en secondes : assez pour voir le défaut avant. */
export const DELAI_DE_COUPURE = 1.6;
const tableau = {
  titre: "Un tableau électrique : quatre situations à essayer.",
  saut: DELAI_DE_COUPURE + 0.1,   // un peu plus : une somme de soixantièmes tombe parfois un cheveu avant le compte
  choix: Object.keys(SITUATIONS),
  depart: () => ({ cas: "normal", coupe: false, t: 0, enMarche: false, neuf: true }),
  faire: (etat, n) => (n in SITUATIONS ? { cas: n, coupe: false, t: 0, enMarche: SITUATIONS[n].coupe !== null, neuf: false } : etat),
  avancer(etat, s) {
    const t = etat.t + s;
    return t >= DELAI_DE_COUPURE ? { ...etat, t, coupe: true, enMarche: false } : { ...etat, t };
  },
  voir(etat) {
    const s = SITUATIONS[etat.cas], ouvert = etat.coupe ? s.coupe : null;
    return {
      phrase: etat.neuf ? "Touche une situation, et regarde qui coupe." : s.dit,
      presses: Object.fromEntries(Object.keys(SITUATIONS).map((n) => [n, n === etat.cas])),
      poses: [
        ["[data-cas]", (d) => ({ style: { display: d.cas === etat.cas ? "" : "none" } })],
        ["[data-levier]", (d) => ({ attr: { transform: d.levier === ouvert ? "rotate(-32 " + (ouvert === "disjoncteur" ? 60 : 134) + " 46)" : null } })],
        ['[data-lu="part"]', { texte: "part : " + (etat.coupe ? "0" : s.part) + " A" }],
        ['[data-lu="revient"]', { texte: "revient : " + (etat.coupe ? "0" : s.revient) + " A" }],
        ["[data-lampe]", { style: { fill: etat.cas !== "court" && !etat.coupe ? "#f2b705" : "#cfc6b4" } }],
      ],
    };
  },
};

// ---- L'œil et son verre : trois yeux, trois verres, et l'endroit où les rayons se rejoignent --------
// Où se rejoignent les rayons, sur l'axe : la rétine est en 266, le cristallin en 186.
export const FOYER = { normal: { aucun: 266, div: 296, conv: 246 }, myope: { aucun: 240, div: 266, conv: 224 }, hyper: { aucun: 300, div: 340, conv: 266 } };
export const RETINE = 266;
const DIT_DE_L_OEIL = {
  normal: { aucun: "L'œil normal : l'image d'un objet lointain tombe sur la rétine. C'est net.", div: "Un verre dont cet œil n'a pas besoin : l'image recule derrière la rétine.", conv: "Un verre dont cet œil n'a pas besoin : l'image se forme avant la rétine." },
  myope: { aucun: "L'œil myope converge trop : l'image se forme avant la rétine. Quel verre la fera reculer ?", div: "Le verre divergent écarte un peu les rayons : l'image recule jusqu'à la rétine. C'est net.", conv: "Pire : le verre convergent resserre encore les rayons, et l'image avance." },
  hyper: { aucun: "L'œil hypermétrope ne converge pas assez : l'image se formerait derrière la rétine. Quel verre la ramènera ?", div: "Pire : le verre divergent écarte les rayons, et l'image recule encore.", conv: "Le verre convergent resserre les rayons : l'image avance jusqu'à la rétine. C'est net." },
};
const oeil = {
  titre: "Un œil et un verre à choisir : la lumière vient de très loin.",
  choix: ["normal", "myope", "hyper", "aucun", "div", "conv"],
  depart: () => ({ oeil: "myope", verre: "aucun" }),
  faire: (etat, q) => (q in FOYER ? { ...etat, oeil: q } : q in FOYER.normal ? { ...etat, verre: q } : etat),
  voir({ oeil, verre }) {
    const foyer = FOYER[oeil][verre], h = verre === "div" ? 22 : verre === "conv" ? 14 : 18, k = 1 - 80 / (foyer - 186), net = foyer === RETINE;
    return {
      phrase: DIT_DE_L_OEIL[oeil][verre],
      presses: Object.fromEntries(this.choix.map((n) => [n, n === oeil || n === verre])),
      poses: [
        ["[data-lentille]", (d) => ({ style: { display: d.lentille === verre ? "" : "none" } })],
        ["[data-rayon]", (d) => { const u = Number(d.rayon); return { attr: { d: "M10 " + (68 + 18 * u) + "H110L186 " + (68 + h * u) + "L266 " + (68 + h * u * k).toFixed(1) } }; }],
        ["[data-vue]", { texte: net ? "net" : "flou", style: { fill: net ? "#0b6e4f" : "#c62828" } }],
      ],
    };
  },
};

// ---- Le triangle du feu : on retire un côté, le feu s'éteint -----------------------------------------
const SANS = {
  combustible: "Plus rien à brûler : on a coupé le gaz, ou éloigné ce qui brûle. Le feu s'éteint.",
  comburant: "Plus d'air : c'est le couvercle sur la casserole. Le feu s'éteint.",
  chaleur: "Plus assez de chaleur : c'est l'eau sur du bois ou du papier. Jamais sur de l'huile en feu.",
};
const feu = {
  titre: "Le triangle du feu : trois côtés à retirer ou à remettre.",
  choix: Object.keys(SANS),
  depart: () => ({ combustible: true, comburant: true, chaleur: true }),
  faire: (etat, q) => (q in SANS ? { ...etat, [q]: !etat[q] } : etat),
  voir(etat) {
    const absents = Object.keys(SANS).filter((n) => !etat[n]);
    return {
      phrase: absents.length === 0 ? "Les trois côtés sont là : ça brûle. Retire un côté." : absents.length === 1 ? SANS[absents[0]] : "Un seul côté retiré suffisait. Remets-les tous : le feu reprend.",
      presses: { ...etat },
      poses: [
        ["[data-cote]", (d) => ({ style: { opacity: etat[d.cote] ? "1" : ".15" } })],
        ["[data-flamme]", { style: { display: absents.length ? "none" : "" } }],
      ],
    };
  },
};

export const JEUX = { "auto-maintien": autoMaintien, tableau, oeil, feu };
