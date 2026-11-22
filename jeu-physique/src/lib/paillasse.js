/*
  LA PAILLASSE : DES ATOMES, DES LIAISONS, DES MOLÉCULES (ligne de l'eau, C1 à C4)
  ================================================================================
  LIGNE-CHIMIE-EAU.md, section 5.1 : le joueur a trois gestes, ACCROCHER, DÉCROCHER, COMPTER.
  Ce fichier est le « monde » de la paillasse, en logique pure (sans écran, sans 3D) : c'est
  ce qui permet de le vérifier par des tests (paillasse.test.js). La vue 3D
  (composants/Paillasse3D.svelte) ne fait que le dessiner et transmettre les gestes.

  LES RÈGLES (décisions recommandées par le scénario, appliquées pour C1 et C2) :
    - chaque boule a un nombre de TROUS (H : 1, O : 2, C : 4) : c'est une valeur ADMISE, une
      donnée du fabricant de la boîte, que seul l'épisode C4 commence à justifier ;
    - une liaison DOUBLE occupe deux trous de chaque côté : le dioxygène O=O n'existe pas sans
      elle (décision 5) ;
    - on n'ajoute jamais un atome seul, seulement une MOLÉCULE ENTIÈRE (décision 4) : ajouter
      une molécule, c'est augmenter un coefficient de l'équation ;
    - une réaction n'est terminée que s'il ne reste aucun trou libre : « pas de demi-molécule ».

  UN ÉTAT : { atomes: [{ id, element }], liaisons: [{ id, a, b, ordre }], prochainId }.
  Les fonctions ne modifient jamais l'état reçu : elles en rendent un nouveau (comme le
  carnet des épisodes), ce qui va bien avec $state.raw de Svelte.
*/

export const ELEMENTS = {
  H: { nom: "hydrogène", trous: 1, couleur: "#f4f4f4", rayon: 0.32 },
  O: { nom: "oxygène", trous: 2, couleur: "#d6453d", rayon: 0.46 },
  C: { nom: "carbone", trous: 4, couleur: "#3a3f47", rayon: 0.46 },
  N: { nom: "azote", trous: 3, couleur: "#3f6fd1", rayon: 0.44 }
};

// Les molécules que le jeu sait ajouter, et leurs liaisons (indices dans la liste d'atomes).
export const GABARITS = {
  H2: { atomes: ["H", "H"], liaisons: [[0, 1, 1]] },
  O2: { atomes: ["O", "O"], liaisons: [[0, 1, 2]] },
  H2O: { atomes: ["O", "H", "H"], liaisons: [[0, 1, 1], [0, 2, 1]] },
  CH4: { atomes: ["C", "H", "H", "H", "H"], liaisons: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] },
  CO2: { atomes: ["C", "O", "O"], liaisons: [[0, 1, 2], [0, 2, 2]] },
  // (C4) La boîte de Dalton, 1808 : l'oxygène n'y a qu'un trou, et l'eau est HO.
  HO_DALTON: { atomes: [{ element: "O", trous: 1 }, "H"], liaisons: [[0, 1, 1]] },
  // Des boules seules, pour l'étape Dalton (C4) : la boîte de 1808 n'est pas faite de molécules.
  O_DALTON: { atomes: [{ element: "O", trous: 1 }], liaisons: [] },
  H_SEUL: { atomes: ["H"], liaisons: [] }
};

export function paillasseVide() {
  return { atomes: [], liaisons: [], prochainId: 1 };
}

// « d'hydrogène », « d'oxygène », « de carbone » : on élide devant une voyelle ou un h.
export function deNom(nom) {
  return (/^[aeiouhéè]/.test(nom) ? "d'" : "de ") + nom;
}

// Ajoute une molécule entière (un des gabarits).
export function ajouterMolecule(etat, formule) {
  const g = GABARITS[formule];
  if (!g) { throw new Error("Molécule inconnue : " + formule); }
  let id = etat.prochainId;
  const ids = g.atomes.map(() => id++);
  // Un atome du gabarit est une lettre, ou { element, trous } quand sa boule a un autre nombre
  // de trous que celui de la boîte (la boîte de Dalton, épisode C4).
  const atomes = [...etat.atomes, ...g.atomes.map((a, i) => (typeof a === "string" ? { id: ids[i], element: a } : { id: ids[i], element: a.element, trous: a.trous }))];
  const liaisons = [...etat.liaisons, ...g.liaisons.map(([i, j, ordre]) => ({ id: id++, a: ids[i], b: ids[j], ordre }))];
  return { atomes, liaisons, prochainId: id };
}

export function ajouterMolecules(etat, formule, nombre) {
  let e = etat;
  for (let i = 0; i < nombre; i++) { e = ajouterMolecule(e, formule); }
  return e;
}

// Les trous libres d'un atome : ses trous, moins ceux qu'occupent ses liaisons.
export function trousLibres(etat, idAtome) {
  const atome = etat.atomes.find((a) => a.id === idAtome);
  if (!atome) { return 0; }
  const pris = etat.liaisons.filter((l) => l.a === idAtome || l.b === idAtome).reduce((s, l) => s + l.ordre, 0);
  return (atome.trous ?? ELEMENTS[atome.element].trous) - pris;
}

// DÉCROCHER : la liaison disparaît entière (une liaison double se décroche d'un seul geste,
// mais elle résiste deux fois plus longtemps sous le doigt : voir effortPourDecrocher).
export function decrocher(etat, idLiaison) {
  if (!etat.liaisons.some((l) => l.id === idLiaison)) { return etat; }
  return { ...etat, liaisons: etat.liaisons.filter((l) => l.id !== idLiaison) };
}

// La durée de l'effort, en secondes, pour décrocher une liaison : plus longue pour une double.
export function effortPourDecrocher(liaison) {
  return 0.6 * liaison.ordre;
}

// ACCROCHER deux atomes : possible s'ils ont chacun un trou libre. S'ils sont déjà liés, la
// liaison devient double. Rend { etat, refus } : refus est une phrase si c'est impossible.
export function accrocher(etat, idA, idB) {
  if (idA === idB) { return { etat, refus: "Il faut deux boules différentes." }; }
  const libresA = trousLibres(etat, idA);
  const libresB = trousLibres(etat, idB);
  if (libresA < 1 || libresB < 1) {
    return { etat, refus: "L'une des deux boules n'a plus de trou libre : tous ses trous tiennent déjà un voisin." };
  }
  const deja = etat.liaisons.find((l) => (l.a === idA && l.b === idB) || (l.a === idB && l.b === idA));
  if (deja) {
    return { etat: { ...etat, liaisons: etat.liaisons.map((l) => (l === deja ? { ...l, ordre: l.ordre + 1 } : l)) }, refus: null };
  }
  const liaison = { id: etat.prochainId, a: idA, b: idB, ordre: 1 };
  return { etat: { ...etat, liaisons: [...etat.liaisons, liaison], prochainId: etat.prochainId + 1 }, refus: null };
}

// Les molécules (et les atomes seuls) : les morceaux reliés entre eux. Chaque morceau est
// rendu avec ses atomes, sa formule et s'il est complet (aucun trou libre).
export function morceaux(etat) {
  const vus = new Set();
  const liste = [];
  const atomesTries = [...etat.atomes].sort((x, y) => x.id - y.id);
  for (const depart of atomesTries) {
    if (vus.has(depart.id)) { continue; }
    const ids = [];
    const pile = [depart.id];
    vus.add(depart.id);
    while (pile.length > 0) {
      const courant = pile.pop();
      ids.push(courant);
      for (const l of etat.liaisons) {
        const voisin = l.a === courant ? l.b : l.b === courant ? l.a : null;
        if (voisin !== null && !vus.has(voisin)) { vus.add(voisin); pile.push(voisin); }
      }
    }
    ids.sort((x, y) => x - y);
    const atomes = ids.map((id) => etat.atomes.find((a) => a.id === id));
    const complet = ids.every((id) => trousLibres(etat, id) === 0);
    liste.push({ ids, atomes, formule: formuleDe(atomes), complet });
  }
  return liste;
}

// La formule d'un groupe d'atomes : C, puis N, puis H, puis O, avec les indices (H2O, CO2, NH3, HO…).
// C'est l'ordre usuel pour l'eau et le méthane ; « HO » est la forme qu'emploie la ligne
// (épisode C4, « Pourquoi H₂O et pas HO ? »).
export function formuleDe(atomes) {
  const n = compterParElement(atomes);
  let f = "";
  for (const e of ["C", "N", "H", "O"]) {
    if ((n[e] ?? 0) > 0) { f += e + (n[e] > 1 ? n[e] : ""); }
  }
  return f;
}

// Compte les atomes par élément. L'azote n'apparaît que s'il y en a (épisode C4), pour garder
// la forme { C, H, O } des autres épisodes.
export function compterParElement(atomes) {
  const n = { C: 0, H: 0, O: 0 };
  for (const a of atomes) { n[a.element] = (n[a.element] ?? 0) + 1; }
  return n;
}

// Le bilan de la paillasse : combien de molécules de chaque formule, combien d'atomes.
export function bilan(etat) {
  const parFormule = {};
  for (const m of morceaux(etat)) { parFormule[m.formule] = (parFormule[m.formule] ?? 0) + 1; }
  return { parFormule, parElement: compterParElement(etat.atomes) };
}

// Les atomes « orphelins » : ceux qui ont encore un trou libre.
export function orphelins(etat) {
  return etat.atomes.filter((a) => trousLibres(etat, a.id) > 0);
}

// Écrit une formule en LaTeX : H2O devient \mathrm{H_2O}.
export function formuleEnLatex(formule) {
  return "\\mathrm{" + formule.replace(/(\d+)/g, "_{$1}") + "}";
}

// Écrit une formule en texte, avec des indices : H2O devient H₂O.
const INDICES = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉" };
export function formuleEnTexte(formule) {
  return formule.replace(/\d/g, (c) => INDICES[c]);
}

// ---- Où dessiner chaque atome (pour la vue 3D) ----------------------------------------------
// Pour les molécules connues, la forme est DONNÉE (règle « ce qui est admis est dit ») : l'eau
// coudée à 104,5°, le méthane en tétraèdre, le dioxyde de carbone droit. Pour un morceau
// inconnu (HO, un atome seul…), une disposition simple : en ligne.
const D = 1.0;    // la longueur d'une liaison, dans le dessin
const ANGLE_EAU = (104.5 * Math.PI) / 180;

function formeConnue(formule) {
  if (formule === "H2" || formule === "O2") { return [[-D / 2, 0, 0], [D / 2, 0, 0]]; }
  if (formule === "H2O") {
    const s = Math.sin(ANGLE_EAU / 2) * D;
    const c = Math.cos(ANGLE_EAU / 2) * D;
    return [[0, 0.3 * c, 0], [-s, -0.7 * c, 0], [s, -0.7 * c, 0]];
  }
  if (formule === "CO2") { return [[0, 0, 0], [-D * 1.1, 0, 0], [D * 1.1, 0, 0]]; }
  if (formule === "CH4") {
    const k = D / Math.sqrt(3);
    return [[0, 0, 0], [k, k, k], [-k, -k, k], [-k, k, -k], [k, -k, -k]];
  }
  return null;
}

// Les positions relatives des atomes d'un morceau, centrées sur l'origine. Pour une forme
// connue, l'ordre des atomes est celui du gabarit : l'atome central d'abord.
export function positionsDuMorceau(etat, morceau) {
  const forme = formeConnue(morceau.formule);
  const positions = {};
  if (forme !== null) {
    // L'atome central (celui qui a le plus de liaisons) prend la première place.
    const degre = (id) => etat.liaisons.filter((l) => l.a === id || l.b === id).length;
    const ordre = [...morceau.ids].sort((x, y) => degre(y) - degre(x) || x - y);
    ordre.forEach((id, i) => { positions[id] = forme[i]; });
    return positions;
  }
  // Une chaîne simple, centrée.
  const n = morceau.ids.length;
  morceau.ids.forEach((id, i) => { positions[id] = [(i - (n - 1) / 2) * D, 0, 0]; });
  return positions;
}

// Écrit une équation de réaction en LaTeX. Chaque côté est une liste de { coef, formule } ;
// un coefficient 1 ne s'écrit pas ; un coefficient null s'écrit « ? » (à trouver).
export function equationEnLatex(reactifs, produits) {
  const cote = (termes) => termes.map((t) => (t.coef === null ? "{?}\\," : t.coef === 1 ? "" : t.coef + "\\,") + formuleEnLatex(t.formule)).join(" + ");
  return cote(reactifs) + " \\longrightarrow " + cote(produits);
}

// Compte les atomes d'un côté d'une équation : 2 H2O compte 4 H et 2 O.
export function compterCote(termes) {
  const n = { C: 0, H: 0, O: 0 };
  for (const t of termes) {
    const re = /([CHNO])(\d*)/g;
    let m;
    while ((m = re.exec(t.formule)) !== null) { n[m[1]] = (n[m[1]] ?? 0) + (m[2] === "" ? 1 : Number(m[2])) * (t.coef ?? 0); }
  }
  return n;
}
