/*
  LES JEUX DES ONDES, DU SIGNAL ET DU VOL (terminale, physique) : le mur du son, la fibre, les cristaux
  liquides, l'image en pixels, l'onde porteuse, la poutre, l'aile, le navire, la lueur.
  Le moule d'un jeu est dit dans outils.js.
*/
import { jeuAChoix, jeuACrans } from "./outils.js";
import { sceneMach, sceneFibre, sceneCristal } from "./scenes-ondes.js";
import { sceneImage, scenePorteuse, scenePoutre } from "./scenes-signal.js";
import { sceneAile, sceneNavire, sceneLueur } from "./scenes-vol.js";

// ---- Les jeux « à choix » : un bouton, une scène, sa phrase --------------------------------------------
// « depart » : le choix montré d'abord ; « faire » : la scène d'un choix ; « dit » : la phrase de chaque choix.
const A_CHOIX = {
  mach: { depart: "2", faire: (q) => sceneMach(Number(q)), titre: "Un avion et les sons qu'il émet.", dit: { "0": "À l'arrêt : chaque son s'éloigne en rond, également de tous les côtés.", "0.7": "L'avion court après ses propres sons : ils se serrent devant lui.", "1": "Il va aussi vite que le son : tous ses sons s'entassent devant lui.", "2": "Il a dépassé tous ses sons. Leur bord commun forme un cône : quand il passe sur toi, tu entends le bang." } },
  cristal: { depart: "0", faire: (q) => sceneCristal(Number(q)), titre: "Un point d'écran à cristaux liquides.", dit: { "0": "Sans tension : l'escalier de cristaux tourne la lumière d'un quart de tour. Elle passe le second filtre : point clair.", "1": "Avec un peu de tension, l'escalier se défait. Une part de la lumière est arrêtée : point gris.", "2": "Les cristaux se dressent et ne tournent plus la lumière. Le second filtre l'arrête : point noir." } },
  image: { depart: "16", faire: (q) => sceneImage(Number(q)), titre: "Une image, en plus ou moins de pixels.", dit: { "8": "64 carrés : on devine à peine. Recule ton téléphone, plisse les yeux : ça s'arrange.", "16": "256 carrés : le visage apparaît. Deux fois plus fin dans chaque sens, quatre fois plus de nombres.", "32": "1 024 carrés : les courbes s'adoucissent. Une photo de téléphone en a douze mille fois plus." } },
  porteuse: { depart: "1", faire: (q) => scenePorteuse(Number(q)), titre: "Une onde porteuse, seule ou modulée.", dit: { "0": "Une onde rapide et régulière. Elle voyage bien, mais elle ne raconte rien.", "1": "AM : on règle la hauteur de l'onde sur le son. Le contour bleu, c'est le message.", "2": "FM : la hauteur ne bouge pas, mais l'onde se serre et s'étire au rythme du son." } },
  poutre: { depart: "1", faire: (q) => scenePoutre(Number(q)), titre: "Une poutre de bois, posée de trois façons.", dit: { "0": "À plat : toute la matière est près du milieu, là où elle ne sert presque à rien. La planche plie.", "1": "Sur chant : le même bois, loin du milieu. Elle plie neuf fois moins.", "2": "En I : toujours autant de bois, mais rangé là où ça tire et là où ça pousse. Cinq fois mieux encore." } },
  aile: { depart: "1", faire: (q) => sceneAile(Number(q)), titre: "Une aile dont on règle l'incidence.", dit: { "0": "Presque à plat : l'aile porte peu, et freine peu. C'est l'allure d'un avion rapide.", "1": "Ici, l'aile porte bien et freine peu : la finesse est la meilleure. C'est là qu'un planeur va le plus loin.", "2": "Encore plus cabrée : la portance est au maximum, mais la traînée grimpe. On se pose ainsi, lentement.", "3": "Trop cabrée : l'air n'arrive plus à suivre le dessus de l'aile. Il se décolle, et la portance s'effondre." } },
};

// ---- La fibre : un rayon dans un barreau de verre, de plus en plus couché ------------------------------
// L'angle du rayon avec la perpendiculaire au bord, en degrés. La limite du verre est à 42°.
export const ANGLES_DE_LA_FIBRE = [25, 35, 41, 43, 55, 70];
const fibre = jeuACrans({
  titre: "Un rayon de lumière dans un barreau de verre.",
  depart: 4,
  max: ANGLES_DE_LA_FIBRE.length - 1,
  scene: (k) => sceneFibre(ANGLES_DE_LA_FIBRE[k]),
  phrase: (k) => (k < 2 ? "Le rayon arrive trop droit sur le bord : il sort, en se pliant." : k === 2 ? "41° : il sort encore, mais il rase presque la surface. On est tout près de la limite." : k === 3 ? "43° : juste au-delà de la limite. D'un coup, plus rien ne sort." : "Le bord du verre devient un miroir parfait. Le rayon rebondit, sans rien perdre au passage."),
});

// ---- Le navire : chargé en bas ou en haut, penché puis lâché -------------------------------------------
// G est le centre du poids, M le pivot de la poussée de l'eau (à 22 au-dessus de la quille).
export const HAUTEUR_DE_M = 22;
export const hauteurDeG = (haut) => (haut ? 40 : 4);
const POSE = (haut) => (haut ? "La charge est haute : G est au-dessus de M. Lâche le bateau." : "La charge est basse : M est au-dessus de G. Lâche le bateau.");
/** Un pas du balancement : le couple est proportionnel à la distance entre G et M ; l'eau freine. */
function balancer(etat, s) {
  let { haut, th, v } = etat;
  const u = th * Math.PI / 180, acc = -(HAUTEUR_DE_M - hauteurDeG(haut)) * 0.55 * Math.sin(u) - (haut ? 0.5 : 0.55) * v;
  v += acc * s; th += v * s * 180 / Math.PI;
  if (haut && Math.abs(th) > 100) return { ...etat, th: 100 * Math.sign(th), v: 0, enMarche: false, dit: "Chaviré. Le poids, trop haut, a poussé dans le sens de la gîte au lieu de la corriger." };
  if (!haut && Math.abs(th) < 0.3 && Math.abs(v) < 0.01) return { ...etat, th: 0, v, enMarche: false };
  return { ...etat, th, v };
}
const navire = {
  titre: "Un bateau vu de face, chargé en bas ou en haut.",
  choix: ["bas", "haut", "pencher"],
  saut: 60,
  depart: () => ({ haut: false, th: 14, v: 0, enMarche: false, dit: POSE(false) }),
  faire(etat, q) {
    if (q === "pencher") return { ...etat, th: 14, v: 0, enMarche: true, dit: etat.haut ? "Le poids passe à l'extérieur de la poussée : il couche le bateau." : "La poussée de l'eau, passée du côté penché, le redresse. Il se balance, puis se calme." };
    return q === "haut" || q === "bas" ? { haut: q === "haut", th: 14, v: 0, enMarche: false, dit: POSE(q === "haut") } : etat;
  },
  avancer: balancer,
  voir: ({ haut, th, dit }) => ({ phrase: dit, presses: { bas: !haut, haut }, poses: [["[data-scene]", { html: sceneNavire(haut, th) }]] }),
};

// ---- La lueur : un gilet fluorescent et une étoile phosphorescente sous une lampe ultraviolette --------
export const DUREE_DE_LA_LUEUR = 60;
const lueur = {
  titre: "Un gilet fluorescent et une étoile phosphorescente sous une lampe ultraviolette.",
  choix: ["lampe"],
  saut: 10,
  depart: () => ({ allume: true, s: 0, enMarche: false }),
  // Lampe éteinte, le temps passe : l'étoile rend peu à peu ce qu'elle a mis en réserve.
  faire: (etat, q) => (q === "lampe" ? { allume: !etat.allume, s: 0, enMarche: etat.allume } : etat),
  avancer: (etat, d) => { const s = etat.s + d; return { ...etat, s, enMarche: s <= DUREE_DE_LA_LUEUR }; },
  voir: ({ allume, s }) => ({
    phrase: allume ? "La lampe envoie de l'ultraviolet, que tu ne vois pas. Les deux matières le rendent en lumière visible." : "Le gilet s'éteint avec la lampe. L'étoile, elle, rend peu à peu ce qu'elle a mis en réserve.",
    presses: {},
    poses: [["[data-scene]", { html: sceneLueur(allume, s) }], ["[data-mot]", { texte: allume ? "éteindre la lampe" : "rallumer la lampe" }]],
  }),
};

export const JEUX = {
  ...Object.fromEntries(Object.entries(A_CHOIX).map(([nom, t]) => [nom, jeuAChoix({ titre: t.titre, depart: t.depart, scene: t.faire, dit: t.dit })])),
  fibre, navire, lueur,
};
