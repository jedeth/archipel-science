/*
  LA FORME EN VOLUME DES MOLÉCULES DE LA CHIMIE ORGANIQUE (18 décembre 2026, tranche « la chimie au propre »)
  ========================================================================================================
  PROCHAINE-TRANCHE.md du 18/12, § A. Le monde de l'atome (src/ateliers/mondes/molecules.js) dessine les
  alcanes à plat : c'est bon pour COMPTER les hydrogènes, pas pour voir la FORME. Ce module calcule la place
  de chaque atome dans l'espace ; le dessin, qu'on tourne au doigt, est celui du Chimiodex
  (src/lib/molecule-3d.js et src/composants/Molecule3D.svelte), réutilisé tel quel.

  CE QU'IL REND : { geometrie, liaisons }, au format de molecule-3d.js (preparerLeModele) :
    - geometrie : une liste [symbole, x, y, z], en ångströms (un dix-milliardième de mètre) ;
    - liaisons  : une liste [atome, autre atome, ordre], les atomes par leur rang dans geometrie.

    geometrieAlcane(n)                    une chaîne droite de n carbones (le méthane pour n = 1)
    geometrieAlcane(4, { ramifie: true }) l'isobutane (le 2-méthylpropane) ; pour n = 5, le 2-méthylbutane
    geometrieDuSquelette(squelette)       n'importe quel alcane : une chaîne et des méthyles greffés
    geometrieAvecGroupe(n, groupe)        une chaîne de n carbones terminée par –OH, –COOH ou –NH₂
    geometrieDuVolume(description)        ce que dit la clé « volume » d'une carte (src/ocean/volume.js)

  LES VALEURS, celles des manuels : liaison C–C 1,54 Å, C–H 1,09 Å ; autour d'un carbone à quatre liaisons
  simples, les quatre liaisons pointent vers les sommets d'un tétraèdre et font entre elles 109,5°
  (exactement arccos(−1/3)). Pour les groupes : C–O 1,43, O–H 0,96, C–N 1,47, N–H 1,01 ; dans –COOH, le
  carbone a trois voisins à 120° dans un plan, C=O 1,21, C–O 1,34, O–H 0,97, et C–C 1,52 vers la chaîne.

  COMMENT ON POSE LES ATOMES, en trois temps :
    1. LE SQUELETTE DES CARBONES : la chaîne principale en ZIGZAG dans le plan z = 0 ; chaque carbone est
       décalé d'un cran vers le haut puis vers le bas, de sorte que l'angle C–C–C soit 109,5°.
    2. LES MÉTHYLES GREFFÉS (les ramifications) : sur un carbone de la chaîne qui a deux voisins dans le plan,
       les deux places qui restent sont hors du plan, l'une devant, l'autre derrière ; un méthyle en prend une.
    3. LES HYDROGÈNES complètent chaque carbone à quatre liaisons, aux places du tétraèdre restées libres
       (voir placesLibres).
*/

// ---- Les longueurs et l'angle ------------------------------------------------------------
export const LONGUEURS = { CC: 1.54, CH: 1.09, CO: 1.43, OH: 0.96, CN: 1.47, NH: 1.01, CCarboxyle: 1.52, CdoubleO: 1.21, CsimpleO: 1.34, OHacide: 0.97 };
// L'angle du tétraèdre : son cosinus vaut −1/3, soit 109,47°.
export const ANGLE_DU_TETRAEDRE = Math.acos(-1 / 3);

// ---- Un peu de calcul sur les vecteurs (des listes [x, y, z]) ---------------------------
const plus = (a, b) => a.map((v, i) => v + b[i]);
const moins = (a, b) => a.map((v, i) => v - b[i]);
const fois = (a, k) => a.map((v) => v * k);
const scalaire = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vectoriel = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norme = (a) => Math.hypot(...a);
const unitaire = (a) => fois(a, 1 / norme(a));
// Tourner un vecteur du plan z = 0 d'un angle donné autour de l'axe z.
const tournerDansLePlan = ([x, y, z], angle) => [x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle), z];

/*
  LES PLACES LIBRES AUTOUR D'UN ATOME À QUATRE DIRECTIONS (un carbone, ou l'azote d'une amine, dont le
  doublet non liant prend la quatrième place). « voisins » : les directions (unitaires) des liaisons déjà
  posées. Rend les directions (unitaires) des places restantes, toutes à 109,5° des autres :
    - aucun voisin (le méthane) : les quatre sommets d'un tétraèdre ;
    - un voisin u : trois places sur un cône autour de −u, à 109,5° de u, écartées de 120° l'une de
      l'autre ; « reference » oriente la première (pour qu'elle continue le zigzag) ;
    - deux voisins u et v : deux places, de part et d'autre du plan (u, v), symétriques ;
    - trois voisins : une place, à l'opposé de leur somme.
*/
export function placesLibres(voisins, reference = [0, 1, 0]) {
  if (voisins.length === 0) {
    const r = 1 / Math.sqrt(3);
    return [[r, r, r], [r, -r, -r], [-r, r, -r], [-r, -r, r]];
  }
  if (voisins.length === 1) {
    const u = voisins[0];
    // La direction de travers q : la référence, débarrassée de ce qu'elle a le long de u.
    let q = moins(reference, fois(u, scalaire(reference, u)));
    if (norme(q) < 1e-6) { q = Math.abs(u[0]) < 0.9 ? moins([1, 0, 0], fois(u, u[0])) : moins([0, 1, 0], fois(u, u[1])); }
    q = unitaire(q);
    const w = vectoriel(u, q);
    // cos(109,47°) = −1/3, et le reste, √8 / 3, de travers.
    return [0, 1, 2].map((k) => {
      const phi = (2 * Math.PI * k) / 3;
      return plus(fois(u, -1 / 3), fois(plus(fois(q, Math.cos(phi)), fois(w, Math.sin(phi))), Math.sqrt(8) / 3));
    });
  }
  if (voisins.length === 2) {
    const [u, v] = voisins;
    const b = unitaire(fois(plus(u, v), -1));   // la bissectrice, à l'opposé des deux voisins
    const n = unitaire(vectoriel(u, v));        // perpendiculaire à leur plan
    const demi = ANGLE_DU_TETRAEDRE / 2;
    return [plus(fois(b, Math.cos(demi)), fois(n, Math.sin(demi))), plus(fois(b, Math.cos(demi)), fois(n, -Math.sin(demi)))];
  }
  if (voisins.length === 3) return [unitaire(fois(voisins.reduce(plus), -1))];
  return [];
}

/*
  UNE MOLÉCULE EN CONSTRUCTION : des atomes et des liaisons qu'on ajoute un par un. Chaque ajout rend le
  rang de l'atome, qui sert à le lier.
*/
function chantier() {
  const atomes = [];     // { symbole, place: [x, y, z] }
  const liaisons = [];   // [a, b, ordre]
  return {
    atomes, liaisons,
    ajouter(symbole, place) { atomes.push({ symbole, place }); return atomes.length - 1; },
    lier(a, b, ordre = 1) { liaisons.push([a, b, ordre]); },
    voisinsDe(i) { return liaisons.filter(([a, b]) => a === i || b === i).map(([a, b]) => (a === i ? b : a)); },
    // La direction (unitaire) de l'atome i vers l'atome j.
    direction(i, j) { return unitaire(moins(atomes[j].place, atomes[i].place)); },
    rendre() { return { geometrie: atomes.map(({ symbole, place }) => [symbole, ...place.map(arrondir)]), liaisons }; },
  };
}
// Quatre décimales suffisent (un dix-millième d'ångström) et gardent les nombres lisibles.
const arrondir = (v) => Math.round(v * 10000) / 10000 + 0;

/*
  LA RÉFÉRENCE D'UN BOUT DE CHAÎNE (un carbone qui n'a qu'un voisin N) : la première place libre continue
  le zigzag, à l'opposé des autres voisins de N. C'est ce qui donne aux hydrogènes la conformation
  « décalée », celle des vraies molécules, où ils se gênent le moins.
*/
function referenceDuBout(m, i) {
  const [n] = m.voisinsDe(i);
  const autres = m.voisinsDe(n).filter((j) => j !== i);
  if (autres.length === 0) return [0, 1, 0];
  return fois(autres.map((j) => m.direction(n, j)).reduce(plus), -1);
}

// Compléter l'atome i d'hydrogènes jusqu'à « liaisonsVoulues » liaisons (quatre pour le carbone).
function completerDHydrogenes(m, i, longueur = LONGUEURS.CH, liaisonsVoulues = 4) {
  const voisins = m.voisinsDe(i);
  const places = placesLibres(voisins.map((j) => m.direction(i, j)), voisins.length === 1 ? referenceDuBout(m, i) : undefined);
  for (const d of places.slice(0, liaisonsVoulues - voisins.length)) {
    m.lier(i, m.ajouter("H", plus(m.atomes[i].place, fois(d, longueur))));
  }
}

// La place du carbone de rang i dans la chaîne principale en zigzag (plan z = 0, chaîne le long de x).
const DX = LONGUEURS.CC * Math.sin(ANGLE_DU_TETRAEDRE / 2);   // 1,257 Å vers la droite à chaque carbone
const DY = LONGUEURS.CC * Math.cos(ANGLE_DU_TETRAEDRE / 2);   // 0,889 Å vers le haut, puis vers le bas
const placeDansLaChaine = (i) => [i * DX, i % 2 === 0 ? 0 : DY, 0];
// La direction du carbone de rang i vers la place qu'aurait le suivant : un groupe posé au bout continue le zigzag.
const suiteDeLaChaine = (i) => unitaire(moins(placeDansLaChaine(i + 1), placeDansLaChaine(i)));

/*
  LE SQUELETTE D'UN ALCANE : { chaine: n, methyles: [rang, …] }. « chaine » : le nombre de carbones de la
  chaîne principale ; « methyles » : le rang (à partir de 0) des carbones qui portent un méthyle, une fois
  par méthyle. Un rang cité deux fois porte deux méthyles (le 2,2-diméthylpropane).
  Rend aussi « carbones » : le rang des atomes de carbone, pour qui veut les retrouver.
*/
export function geometrieDuSquelette({ chaine, methyles = [] }) {
  if (!Number.isInteger(chaine) || chaine < 1) throw new Error("Une chaîne a au moins un carbone : " + chaine);
  const m = chantier();
  const carbones = [];
  for (let i = 0; i < chaine; i++) {
    carbones.push(m.ajouter("C", placeDansLaChaine(i)));
    if (i > 0) m.lier(carbones[i - 1], carbones[i]);
  }
  // Les méthyles : seulement sur un carbone qui a deux voisins dans la chaîne, aux places hors du plan.
  const parCarbone = {};
  for (const rang of methyles) parCarbone[rang] = (parCarbone[rang] ?? 0) + 1;
  for (const [rang, nombre] of Object.entries(parCarbone).map(([r, k]) => [Number(r), k])) {
    if (rang < 1 || rang > chaine - 2 || nombre > 2) throw new Error("Un méthyle se greffe à l'intérieur de la chaîne, deux au plus par carbone : " + rang);
    const ici = carbones[rang];
    const places = placesLibres(m.voisinsDe(ici).map((j) => m.direction(ici, j)));
    for (const d of places.slice(0, nombre)) {
      const methyle = m.ajouter("C", plus(m.atomes[ici].place, fois(d, LONGUEURS.CC)));
      m.lier(ici, methyle);
      carbones.push(methyle);
    }
  }
  for (const c of carbones) completerDHydrogenes(m, c);
  return { ...m.rendre(), carbones };
}

/*
  UN ALCANE PAR SON NOMBRE DE CARBONES. Droit par défaut ; « ramifie » : un méthyle sur le deuxième carbone
  d'une chaîne d'un carbone plus courte (n = 4 : l'isobutane, le 2-méthylpropane ; n = 5 : le
  2-méthylbutane). Il faut au moins quatre carbones pour se ramifier.
*/
export function geometrieAlcane(n, { ramifie = false } = {}) {
  if (!ramifie) return geometrieDuSquelette({ chaine: n });
  if (n < 4) throw new Error("Un alcane ramifié a au moins quatre carbones : " + n);
  return geometrieDuSquelette({ chaine: n - 1, methyles: [1] });
}

/*
  LA PLACE QUI CONTINUE LE ZIGZAG APRÈS LE GROUPE (l'hydrogène de –OH) : depuis l'atome « ici », lié à
  « avant », la direction du plan z = 0 qui fait l'angle voulu avec la liaison vers « avant », du côté opposé
  à « avantAvant » (s'il y en a un).
*/
function continuerLeZigzag(m, ici, avant, angle, avantAvant = null) {
  const retour = m.direction(ici, avant);
  const candidates = [tournerDansLePlan(retour, angle), tournerDansLePlan(retour, -angle)];
  if (avantAvant === null) return candidates[0];
  const loin = (d) => norme(moins(plus(m.atomes[ici].place, d), m.atomes[avantAvant].place));
  return loin(candidates[0]) >= loin(candidates[1]) ? candidates[0] : candidates[1];
}

// Les groupes caractéristiques que sait poser geometrieAvecGroupe, sous leurs noms courts.
export const GROUPES_EN_VOLUME = ["OH", "COOH", "NH2"];

/*
  UNE CHAÎNE DE n CARBONES TERMINÉE PAR UN GROUPE CARACTÉRISTIQUE : "OH" (un alcool), "COOH" (un acide
  carboxylique), "NH2" (une amine), ou null (l'alcane seul).
  Le carbone de –COOH EST le dernier carbone de la chaîne, comme dans le monde de l'atome (carbonesDessines,
  molecules.js) : l'acide éthanoïque, CH₃–COOH, a deux carbones. Pour n = 1, c'est H–COOH, l'acide méthanoïque.
  Rend aussi « groupe » : le rang des atomes du groupe (le carbone du –COOH compris), pour les colorer.
*/
export function geometrieAvecGroupe(n, groupe) {
  if (groupe === null || groupe === undefined || groupe === "") return { ...geometrieAlcane(n), groupe: [] };
  if (!GROUPES_EN_VOLUME.includes(groupe)) throw new Error("Groupe inconnu : " + groupe);
  if (!Number.isInteger(n) || n < 1) throw new Error("Une chaîne a au moins un carbone : " + n);

  const m = chantier();
  const sp3 = groupe === "COOH" ? n - 1 : n;   // les carbones à quatre liaisons simples
  const carbones = [];
  for (let i = 0; i < sp3; i++) {
    carbones.push(m.ajouter("C", placeDansLaChaine(i)));
    if (i > 0) m.lier(carbones[i - 1], carbones[i]);
  }
  const membres = [];

  if (groupe === "COOH") {
    // Le carbone du groupe : au bout du zigzag (ou seul, pour l'acide méthanoïque).
    let c;
    if (sp3 === 0) {
      c = m.ajouter("C", [0, 0, 0]);
      m.lier(c, m.ajouter("H", [-LONGUEURS.CH, 0, 0]));
    } else {
      const bout = carbones[sp3 - 1];
      c = m.ajouter("C", plus(m.atomes[bout].place, fois(suiteDeLaChaine(sp3 - 1), LONGUEURS.CCarboxyle)));
      m.lier(bout, c);
    }
    // Ses deux oxygènes, dans le plan, à 120° de la liaison vers la chaîne et l'un de l'autre.
    const [voisin] = m.voisinsDe(c);
    const retour = m.direction(c, voisin);
    const vers = [tournerDansLePlan(retour, (2 * Math.PI) / 3), tournerDansLePlan(retour, (-2 * Math.PI) / 3)];
    const oDouble = m.ajouter("O", plus(m.atomes[c].place, fois(vers[0], LONGUEURS.CdoubleO)));
    m.lier(c, oDouble, 2);
    const oSimple = m.ajouter("O", plus(m.atomes[c].place, fois(vers[1], LONGUEURS.CsimpleO)));
    m.lier(c, oSimple);
    // L'hydrogène de l'acide, du même côté que le C=O (la forme la plus stable), à 106° de C–O.
    const retourO = m.direction(oSimple, c);
    const choix = [tournerDansLePlan(retourO, (106 * Math.PI) / 180), tournerDansLePlan(retourO, (-106 * Math.PI) / 180)]
      .map((d) => plus(m.atomes[oSimple].place, fois(d, LONGUEURS.OHacide)));
    const pres = (p) => norme(moins(p, m.atomes[oDouble].place));
    const h = m.ajouter("H", pres(choix[0]) <= pres(choix[1]) ? choix[0] : choix[1]);
    m.lier(oSimple, h);
    membres.push(c, oDouble, oSimple, h);
  } else {
    // –OH ou –NH₂ : l'oxygène ou l'azote prend la place qu'aurait le carbone suivant, à 109,5° de la liaison qui le précède.
    const bout = carbones[n - 1];
    const avant = n >= 2 ? carbones[n - 2] : null;
    const longueur = groupe === "OH" ? LONGUEURS.CO : LONGUEURS.CN;
    const x = m.ajouter(groupe === "OH" ? "O" : "N", plus(m.atomes[bout].place, fois(suiteDeLaChaine(n - 1), longueur)));
    m.lier(bout, x);
    membres.push(x);
    if (groupe === "OH") {
      // L'hydrogène de l'alcool, dans le plan, à 108,5° de C–O, en continuant le zigzag.
      const dh = continuerLeZigzag(m, x, bout, (108.5 * Math.PI) / 180, avant);
      const h = m.ajouter("H", plus(m.atomes[x].place, fois(dh, LONGUEURS.OH)));
      m.lier(x, h);
      membres.push(h);
    } else {
      // Les deux hydrogènes de l'amine : deux des trois places du tétraèdre, le doublet non liant prend la troisième.
      const avant0 = m.atomes.length;
      completerDHydrogenes(m, x, LONGUEURS.NH, 3);
      for (let k = avant0; k < m.atomes.length; k++) membres.push(k);
    }
  }
  for (const c of carbones) completerDHydrogenes(m, c);
  return { ...m.rendre(), carbones, groupe: membres };
}

/*
  CE QUE DIT LA CLÉ « volume » D'UNE CARTE (outils/ocean/sources, au moule de la brique) : une molécule par
  objet, { alcane: n } (avec ramifie: true au besoin) ou { groupe: "COOH", carbones: n }. Et, pour l'atelier
  (volumeDesMolecules, molecules.js), { squelette: { chaine, methyles } }.
*/
export function geometrieDuVolume(description) {
  if (description.alcane !== undefined) return geometrieAlcane(description.alcane, { ramifie: description.ramifie === true });
  if (description.squelette !== undefined) return geometrieDuSquelette(description.squelette);
  if (description.groupe !== undefined) return geometrieAvecGroupe(description.carbones, description.groupe);
  throw new Error("Volume inconnu : " + JSON.stringify(description));
}
