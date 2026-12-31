/*
  LES JEUX DE CHIMIE (terminale) ET LE MICROSCOPE À FORCE ATOMIQUE : le pot catalytique, l'anode, la
  trempe, le rendement, les plastiques, le cheveu, l'indicateur, le tampon, les noyaux, les molécules
  qui tournent. Le moule d'un jeu est dit dans outils.js.
*/
import { basculer, borne, jeuAChoix, jeuACrans } from "./outils.js";
import { sceneAfm, sceneIndicateur, sceneTampon, sceneNoyaux, sceneRendement, sceneFlotteur, sceneCheveu, sceneMolecules, sceneLambda, sceneAnode, sceneTrempe } from "./scenes-chimie.js";

// ---- Les jeux « à choix » : un bouton, une scène, sa phrase --------------------------------------------
// « depart » : le choix montré d'abord ; « faire » : la scène d'un choix ; « dit » : la phrase de chaque choix.
const A_CHOIX = {
  lambda: { depart: "2", faire: (q) => sceneLambda(Number(q)), titre: "Ce qui sort du pot catalytique selon le dosage en air.", dit: { "0": "λ = 0,90 : trop d'essence. Il manque de l'air pour finir de brûler : le monoxyde de carbone et l'essence imbrûlée traversent le pot.", "1": "λ = 0,97 : encore un peu riche. Le pot n'a pas assez de dioxygène pour tout oxyder.", "2": "λ = 1,00 : juste ce qu'il faut d'air. Le pot traite les trois polluants à la fois.", "3": "λ = 1,03 : un peu trop d'air. Le pot ne sait plus défaire les oxydes d'azote.", "4": "λ = 1,10 : mélange pauvre. Peu de monoxyde de carbone, mais presque tous les oxydes d'azote passent." } },
  anode: { depart: "zinc", faire: (q) => sceneAnode(q), titre: "Une tôle d'acier dans l'eau de mer, seule, avec du zinc, ou avec du cuivre.", dit: { rien: "L'acier seul dans l'eau de mer : le fer cède ses électrons au dioxygène dissous, et part en ions. Il rouille.", zinc: "Le zinc cède ses électrons plus volontiers que le fer : c'est lui qui se dissout. L'acier les reçoit et reste intact.", cuivre: "Le cuivre retient mieux ses électrons que le fer : c'est l'acier qui les fournit, et il rouille plus vite que s'il était seul." } },
  trempe: { depart: "trempe", faire: (q) => sceneTrempe(q), titre: "Un acier à 0,8 % de carbone, chauffé à 850 °C, puis refroidi de trois façons.", dit: { lent: "Refroidi lentement, l'acier a le temps de se réorganiser : il est tendre, environ 200 HV, et plie sans casser.", trempe: "Plongé dans l'eau, il n'a pas le temps : le carbone reste coincé dans le fer. Très dur, environ 800 HV, mais cassant comme du verre.", revenu: "Réchauffé à 300 °C, il relâche ses tensions : vers 600 HV, et il encaisse de nouveau les chocs." } },
  rendement: { depart: "1", faire: (q) => sceneRendement(Number(q)), titre: "Le rendement d'une estérification selon la quantité d'alcool.", dit: { "1": "À quantités égales, la réaction s'arrête à 67 %.", "2": "Deux fois plus d'alcool : 85 %. C'est le gain le plus rentable.", "5": "Cinq fois plus : 94 %. Il faudra séparer tout l'alcool en trop.", "10": "Dix fois plus : 97 %. Trois points de gagnés pour deux fois plus d'alcool. Est-ce que ça vaut le coup ?" } },
  flotteur: { depart: "eau", faire: (q) => sceneFlotteur(q === "sel"), titre: "Quatre plastiques dans l'eau pure, puis dans l'eau salée.", dit: { eau: "Le PP et le PEHD flottent : ils sont moins denses que l'eau. Le PS et le PET coulent.", sel: "Le sel rend l'eau plus dense : le PS remonte. Le PET reste au fond. Deux bains ont suffi pour trier." } },
  cheveu: { depart: "0", faire: (q) => sceneCheveu(Number(q)), titre: "La permanente, en trois temps.", dit: { "0": "Au départ, les ponts entre deux atomes de soufre relient les chaînes de kératine.", "1": "Le réducteur donne des électrons et des H : chaque pont S–S se coupe en deux S–H. Les chaînes peuvent glisser.", "2": "L'eau oxygénée reprend les H : de nouveaux ponts se forment, là où les chaînes sont maintenant. La boucle tient." } },
  indicateur: { depart: "2", faire: (q) => sceneIndicateur(Number(q)), titre: "Un titrage, et trois indicateurs colorés.", dit: { "0": "L'hélianthine change de couleur dès les premiers millilitres : on s'arrêterait beaucoup trop tôt.", "1": "Le BBT vire un peu avant l'équivalence. L'erreur est petite, mais réelle.", "2": "La zone de virage encadre le pH de l'équivalence, 8,7 : une seule goutte suffit à changer la couleur." } },
};

// ---- Le microscope à force atomique : le piézo déplace l'échantillon sous la pointe --------------------
export const COURSE_DE_L_AFM = 62;
const afm = {
  titre: "Un microscope à force atomique : le piézo déplace l'échantillon sous la pointe.",
  choix: ["marche", "pas"],
  saut: 2,
  depart: () => ({ u: 6, vu: 6, sens: 1, enMarche: false }),
  faire(etat, q) {
    if (q === "marche") return basculer(etat);
    if (q !== "pas") return etat;
    const u = Math.min(COURSE_DE_L_AFM, etat.u + 3.1);
    return { ...etat, u, vu: Math.max(etat.vu, u) };
  },
  avancer(etat, s) {
    let u = etat.u + 11 * etat.sens * s, sens = etat.sens;
    if (u >= COURSE_DE_L_AFM) { u = COURSE_DE_L_AFM; sens = -1; }
    if (u <= 0) { u = 0; sens = 1; }
    return { ...etat, u, sens, vu: Math.max(etat.vu, u) };
  },
  voir: ({ u, vu, enMarche }) => ({
    phrase: "La tension x fait glisser l'échantillon. La tension z le monte ou le baisse, pour que la lame garde le même pli : c'est elle qui dessine le relief.",
    presses: {},
    poses: [["[data-scene]", { html: sceneAfm(u, vu) }], ["[data-mot]", { texte: enMarche ? "arrêter" : "balayer" }]],
  }),
};

// ---- Le tampon : les proportions d'acide et de base selon le pH ----------------------------------------
// Le pKa du couple est 4,8 : les pH proposés, de part et d'autre.
export const PH_DU_TAMPON = [2.8, 3.8, 4.3, 4.8, 5.3, 5.8, 6.8];
const tampon = jeuACrans({
  titre: "Les proportions d'acide et de base selon le pH.",
  depart: 3,
  max: PH_DU_TAMPON.length - 1,
  scene: (k) => sceneTampon(PH_DU_TAMPON[k]),
  phrase: (k) => (k === 3 ? "pH = pKa : moitié acide, moitié base. C'est là que le tampon résiste le mieux, dans les deux sens." : Math.abs(k - 3) === 1 ? "Une demi-unité de pH d'écart : l'un est 3 fois plus nombreux que l'autre." : Math.abs(k - 3) === 2 ? "Une unité de pH d'écart : 10 fois plus. C'est la limite d'un bon tampon." : "Deux unités d'écart : 100 fois plus. Une seule forme compte encore, et elle ne tamponne plus."),
});

// ---- Cent noyaux radioactifs, tirés au sort à chaque demi-vie ------------------------------------------
export const DEMI_VIES_AU_PLUS = 6;
const noyaux = {
  titre: "Cent noyaux radioactifs, tirés au sort à chaque demi-vie.",
  choix: ["attendre", "refaire"],
  depart: () => ({ vivants: Array(100).fill(true), histoire: [100] }),
  faire(etat, q, hasard = Math.random) {
    if (q === "refaire") return this.depart();
    if (q !== "attendre" || etat.histoire.length > DEMI_VIES_AU_PLUS) return etat;
    const vivants = etat.vivants.map((x) => x && hasard() < 0.5);
    return { vivants, histoire: [...etat.histoire, vivants.filter(Boolean).length] };
  },
  voir({ vivants, histoire }) {
    const n = histoire[histoire.length - 1], k = histoire.length - 1;
    return {
      phrase: k === 0 ? "100 noyaux. À chaque demi-vie, chacun a une chance sur deux de se désintégrer." : "Après " + k + (k > 1 ? " demi-vies" : " demi-vie") + " : " + n + " noyaux. La loi en prévoit " + (100 / 2 ** k).toFixed(k > 2 ? 1 : 0).replace(".", ",") + ". Le hasard décide pour chacun, pas pour la foule.",
      presses: {},
      poses: [["[data-scene]", { html: sceneNoyaux(vivants, histoire) }]],
    };
  },
};

// ---- Trois molécules qu'on tourne du doigt --------------------------------------------------------------
const molecules = {
  titre: "Trois modèles de molécules : la méthanamine, l'éthanamide et le chloroéthane.",
  pixels: 90,
  depart: () => ({ tour: 0.55, penche: 0.35 }),
  glisser: (etat, dTour, dPenche) => ({ tour: etat.tour + dTour, penche: borne(etat.penche + dPenche, -1.3, 1.3) }),
  voir: ({ tour, penche }) => ({
    phrase: "Glisse sur le dessin pour tourner les trois molécules. La tache de couleur entoure le groupe d'atomes qui fait la famille.",
    presses: {},
    poses: [["[data-scene]", { html: sceneMolecules(tour, penche) }]],
  }),
};

export const JEUX = {
  ...Object.fromEntries(Object.entries(A_CHOIX).map(([nom, t]) => [nom, jeuAChoix({ titre: t.titre, depart: t.depart, scene: t.faire, dit: t.dit })])),
  afm, tampon, noyaux, molecules,
};
