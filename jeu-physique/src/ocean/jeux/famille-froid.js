/*
  LES JEUX DE LA CHALEUR ET DU FROID (terminale, physique) : le mur et son isolant, le circuit du
  frigo et ses trois organes, l'air qu'on chauffe ou qu'on serre. Le moule d'un jeu est dit dans outils.js.
*/
import { basculer, borne, jeuACrans } from "./outils.js";
import { sceneTube, sceneDetente, scenePiston } from "./scenes-froid.js";

// ---- Une paroi : l'épaisseur d'isolant, la température à travers le mur, les watts perdus ------------
/** La résistance de la paroi (m²·K/W) avec e centimètres d'isolant, et les watts perdus. */
export const resistance = (e) => 0.27 + e / 3.5;
export const wattsPerdus = (e) => Math.round(2000 / resistance(e) / 10) * 10;
const espace = (n) => String(n).replace(/(\d)(?=(\d{3})+$)/g, "$1 ");
const isolant = {
  titre: "Un mur dont on règle l'isolant.",
  choix: ["moins", "plus"],
  depart: () => ({ e: 10 }),
  faire: (etat, q) => (q === "plus" || q === "moins" ? { e: borne(etat.e + (q === "plus" ? 5 : -5), 0, 20) } : etat),
  voir({ e }) {
    const R = resistance(e), l = e * 2.4, Y = (t) => (128 - t * 3.6).toFixed(1), se = 0.8 / R, be = 2.8 / R, si = 20 - 2.6 / R, w = wattsPerdus(e);
    return {
      phrase: e ? "Ces 5 derniers centimètres ont fait gagner " + espace(wattsPerdus(e - 5) - w) + " W. La ligne rouge donne la température à travers la paroi." : "Sans isolant, tout l'écart se joue dans l'air collé au mur : la surface intérieure est à 10 °C.",
      presses: {},
      poses: [
        ["[data-isolant]", { attr: { width: l.toFixed(1) }, style: { display: e ? "" : "none" } }],
        ["[data-profil]", { attr: { d: "M4 128H80L94 " + Y(se) + "L138 " + Y(be) + (e ? "L" + (138 + l).toFixed(1) + " " + Y(si) : "") + "L" + (152 + l).toFixed(1) + " " + Y(20) + "H320" } }],
        ["[data-fuite] > :first-child", { style: { "stroke-width": (2.5 + w / 7410 * 10).toFixed(1) } }],
        ["[data-flux]", { texte: espace(w) + " W" }],
        ["[data-peau]", { texte: "paroi : " + Math.round(si) + " °C" }],
        ["[data-ep]", { texte: e ? e + " cm d'isolant" : "sans isolant" }],
      ],
    };
  },
};

// ---- Le circuit du froid : une goutte suivie dans les quatre organes ----------------------------------
export const TOUR_DU_CIRCUIT = 584;
const ORGANES = [["l'évaporateur", "il bout à −20 °C", "Dans le frigo, le fluide bout à −20 °C. Pour bouillir, il prend 100 J aux aliments."], ["le compresseur", "serré, il chauffe", "Le moteur serre la vapeur : 50 J de travail. Elle ressort plus chaude que la cuisine."], ["le condenseur", "il se condense à 40 °C", "Derrière, la vapeur redevient liquide à 40 °C, et rend 150 J à la cuisine."], ["le détendeur", "la pression tombe", "Le passage étroit fait tomber la pression : le liquide se refroidit d'un coup, et tout recommence."]];
/** Où est une goutte après d points de chemin : [x, y, l'organe (0 à 3), sa part de l'organe (0 à 1)]. */
export function lieuDeLaGoutte(d) {
  const P = TOUR_DU_CIRCUIT;
  d = ((d % P) + P) % P;
  // Le tour : 80 en descendant à gauche, 212 en bas, 80 en montant à droite, 212 en haut.
  if (d < 80) return [54, 40 + d, 0, d / 80];
  if (d < 292) return [54 + d - 80, 120, 1, (d - 80) / 212];
  if (d < 372) return [266, 120 - (d - 292), 2, (d - 292) / 80];
  return [266 - (d - 372), 40, 3, (d - 372) / 212];
}
const froid = {
  titre: "Le circuit d'un réfrigérateur : suis la grosse goutte.",
  choix: ["marche", "etape"],
  saut: 2,
  depart: () => ({ s: 30, enMarche: false }),
  faire: (etat, q) => (q === "marche" ? basculer(etat) : q === "etape" ? { ...etat, s: [40, 186, 332, 478][(lieuDeLaGoutte(etat.s)[2] + 1) % 4] } : etat),
  avancer: (etat, t) => ({ ...etat, s: (etat.s + 42 * t) % TOUR_DU_CIRCUIT }),
  voir({ s, enMarche }) {
    const q = lieuDeLaGoutte(s)[2];
    return {
      phrase: ORGANES[q][2],
      presses: {},
      poses: [
        ["[data-g]", (d) => {
          const i = Number(d.g), [x, y, o, p] = lieuDeLaGoutte(s + i * TOUR_DU_CIRCUIT / 12);
          const vapeur = o === 1 || (o === 0 && p > 0.5) || (o === 2 && p < 0.5), chaud = o === 2 || (o === 1 && p > 0.5) || (o === 3 && p < 0.5);
          return { attr: { cx: x.toFixed(1), cy: y.toFixed(1), r: i ? "4.2" : "7" }, style: { fill: vapeur ? (chaud ? "#f7c3bb" : "#d3e2f7") : (chaud ? "#c62828" : "#1d5fbf"), "stroke-width": i ? "1.2" : "3" } };
        }],
        ["[data-lieu]", { texte: ORGANES[q][0] }],
        ["[data-etat]", { texte: ORGANES[q][1] }],
        ["[data-mot]", { texte: enMarche ? "arrêter" : "faire circuler" }],
      ],
    };
  },
};

// ---- L'évaporateur et le condenseur : un tube de fluide dont on règle la pression ---------------------
const DIT_DU_TUBE = {
  frigo: ["Le fluide est bien plus froid que le frigo : la chaleur entre, il bout très vite.", "Le fluide est à peine plus froid que le frigo : il bout lentement. Le frigo refroidit mal.", "Le fluide est plus chaud que le frigo : c'est lui qui chauffe ! Il ne bout plus.", "Beaucoup trop de pression : le fluide chaufferait le frigo."],
  cuisine: ["Sans compresseur : le fluide est glacé, c'est la cuisine qui le chauffe. Il ne rend rien.", "Encore trop froid : la chaleur entre, au lieu de sortir.", "Presque. Mais la cuisine est toujours plus chaude que le fluide.", "Le fluide est enfin plus chaud que la cuisine : la chaleur sort, et la vapeur redevient liquide."],
};
/** De quel côté du circuit est cette carte : l'évaporateur est dans le frigo, le condenseur dans la cuisine. */
export const coteDuTube = (notion) => (notion === "evaporateur" ? "frigo" : "cuisine");
const tube = jeuACrans({
  titre: "Un tube de fluide dont on règle la pression.",
  depart: (notion) => (coteDuTube(notion) === "frigo" ? 0 : 3),
  max: 3,
  scene: (k, notion) => sceneTube(k, coteDuTube(notion)),
  phrase: (k, notion) => DIT_DU_TUBE[coteDuTube(notion)][k],
});

// ---- Le détendeur, à parcourir de l'entrée à la sortie -------------------------------------------------
const DIT_DE_LA_DETENTE = ["À l'entrée : du liquide à 40 °C, bien serré. Avance dans le tube.", "La pression baisse. À 40 °C, ce liquide ne tient plus : il commence à bouillir, et se refroidit.", "Chaque bulle prend sa chaleur au liquide qui reste. Personne d'autre n'en donne.", "À la sortie : −20 °C. Plus d'un tiers a bouilli, le reste est glacé, prêt pour le frigo."];
const detente = jeuACrans({ titre: "Le détendeur, à parcourir de l'entrée à la sortie.", depart: 0, max: 3, scene: (k) => sceneDetente(k), phrase: (k) => DIT_DE_LA_DETENTE[k] });

// ---- De l'air dans un cylindre, à chauffer ou à comprimer ----------------------------------------------
// Un litre d'air sous 1 bar : 50 J l'échauffent de 58,6 °C ; serré sans perte, V suit T puissance −2,5.
export const PAS_DE_TEMPERATURE = 58.6, DUREE_D_UN_GESTE = 1.8;
const DEBUT_DU_PISTON = "Un litre d'air à 20 °C. Donne-lui 50 J : par la flamme, ou par le piston.";
const grainsDeDepart = () => Array.from({ length: 14 }, (_, i) => { const a = 0.7 + i * 1.9; return [46 + (i * 37) % 60, ((i * 61 + 9) % 100) / 100, Math.cos(a), Math.sin(a)]; });
const pistonDAir = {
  titre: "De l'air dans un cylindre, à chauffer ou à comprimer.",
  choix: ["chauffer", "comprimer", "refaire"],
  saut: DUREE_D_UN_GESTE + 0.1,   // un peu plus : une somme de soixantièmes tombe parfois un cheveu avant le compte
  depart: () => ({ q: 0, w: 0, T: 20, H: 80, geste: null, grains: grainsDeDepart(), dit: DEBUT_DU_PISTON, enMarche: true }),
  faire(etat, g) {
    if (g === "refaire") return this.depart();
    if ((g !== "chauffer" && g !== "comprimer") || etat.geste) return etat;
    if (etat.q + etat.w >= 149) return { ...etat, dit: "Assez : appuie sur « refaire », et change l'ordre des gestes." };
    const { q, w, T, H } = etat;
    return { ...etat, enMarche: true, geste: { mode: g === "chauffer" ? "chaleur" : "travail", p: 0, q, w, T, H }, dit: g === "chauffer" ? "La flamme s'allume : elle donne de la chaleur. Le piston, lui, est bloqué." : "Le piston s'enfonce : il pousse l'air, c'est du travail. Pas de flamme." };
  },
  avancer(etat, s) {
    let { q, w, T, H, geste, dit } = etat;
    if (geste) {
      geste = { ...geste, p: Math.min(1, geste.p + s / DUREE_D_UN_GESTE) };
      T = geste.T + PAS_DE_TEMPERATURE * geste.p;
      if (geste.mode === "chaleur") q = geste.q + 50 * geste.p; else { w = geste.w + 50 * geste.p; H = geste.H * Math.pow((geste.T + 273) / (T + 273), 2.5); }
      if (geste.p === 1) { dit = geste.mode === "chaleur" ? "Flamme éteinte. L'air a gagné 50 J et 59 °C, sans que rien ne bouge." : "Piston arrêté. L'air a gagné 50 J et 59 °C, sans aucune flamme."; geste = null; }
    }
    // Les grains d'air : plus l'air est chaud, plus ils vont vite. Ils rebondissent sur les bords.
    const v = 26 * Math.pow((T + 273) / 293, 2);
    const grains = etat.grains.map(([x, y, dx, dy]) => {
      x += dx * v * s; y += dy * v * s / Math.max(12, H - 11);
      if (x < 43 || x > 109) { dx = -dx; x = borne(x, 43, 109); }
      if (y < 0 || y > 1) { dy = -dy; y = borne(y, 0, 1); }
      return [x, y, dx, dy];
    });
    return { ...etat, q, w, T, H, geste, dit, grains };
  },
  voir({ q, w, T, H, geste, grains, dit }) {
    const ronds = grains.map(([x, y]) => '<circle cx="' + x.toFixed(1) + '" cy="' + (124 - H + 5 + y * (H - 11)).toFixed(1) + '" r="4" style="fill:' + (T > 100 ? "#c62828" : "#1d5fbf") + ';stroke:#141210;stroke-width:1.2"/>').join("");
    return { phrase: dit, presses: {}, poses: [["[data-scene]", { html: scenePiston(q, w, T, H, geste?.mode).replace('<g data-grains=""></g>', '<g data-grains="">' + ronds + "</g>") }]] };
  },
};

export const JEUX = { isolant, froid, tube, detente, piston: pistonDAir };
