/*
  UNE MOLÉCULE VUE EN 3D, SANS BIBLIOTHÈQUE (zone Chimiodex, étape 4)
  ===================================================================
  ZONE-CHIMIODEX.md, section 5.2 : sur l'écran, l'illustration d'une carte Molécule est son
  modèle en volume. Il tourne doucement, et on tourne autour au doigt.

  Ce fichier ne dessine rien. Il CALCULE, en logique pure, ce qu'il y a à dessiner :
    - preparerLeModele(geometrie, liaisons) : range une fois pour toutes les atomes d'une carte ;
    - dessinDuModele(modele, lacet, tangage) : pour un angle de vue, la liste des boules et des
      bâtons, du plus lointain au plus proche, en coordonnées d'écran ;
    - apresGlissement(angles, dx, dy) : les nouveaux angles quand le doigt a glissé.
  Le dessin lui-même (des ronds et des traits en SVG) est dans src/composants/Molecule3D.svelte.

  D'OÙ VIENNENT LES FORMES ? De la carte : chaque molécule de chimiodex/donnees/molecules.yaml
  porte la place de ses atomes (« geometrie », en ångströms : un dix-milliardième de mètre) et
  la liste de ses liaisons (« liaisons » : deux numéros d'atome et l'ordre, 1 simple, 2 double,
  3 triple). L'eau y est coudée, le méthane en tétraèdre, le dioxyde de carbone tout droit.

  POURQUOI PAS three.js, QUI SERT DÉJÀ À LA PAILLASSE ? Une molécule, c'est huit boules au
  plus. Pour si peu, trois lignes de trigonométrie suffisent, la carte s'affiche tout de suite
  (three.js pèse plusieurs centaines de kilo-octets à télécharger), et le dessin marche même
  sur un appareil sans carte graphique.

  COMMENT « FAIRE DE LA 3D » SUR UN ÉCRAN PLAT ? En trois temps, pour chaque atome :
    1. TOURNER : on fait tourner le point (x, y, z) autour de l'axe vertical (le « lacet »,
       comme une tête qui dit non), puis autour de l'axe horizontal (le « tangage », comme
       une tête qui dit oui).
    2. PROJETER : on oublie z, la profondeur, et on garde x et y. Pour donner du relief, ce
       qui est près de l'œil est dessiné un peu plus gros (la « perspective »).
    3. TRIER : on dessine d'abord ce qui est loin, ensuite ce qui est près. Une boule de
       devant recouvre ainsi celle de derrière, comme dans la réalité.
*/
import { ELEMENTS } from "./paillasse.js";

// Le cadre du dessin, en unités SVG. Le point (0, 0) est au centre.
export const LARGEUR = 600;
export const HAUTEUR = 250;

// Les boules de la paillasse, rétrécies d'un quart : il faut voir les bâtons entre elles,
// surtout les trois bâtons du diazote, dont les deux atomes sont très proches.
const TAILLE_DES_BOULES = 0.75;
// Ce qui est plus près de l'œil d'un ångström est dessiné 10 % plus gros.
const PERSPECTIVE = 0.10;
// Chaque molécule est grossie jusqu'à remplir la hauteur du cadre, mais jamais à plus de
// 170 unités par ångström. Le cadre d'une carte est petit sur un téléphone : mieux vaut un
// dihydrogène bien lisible qu'un dihydrogène « à l'échelle » de l'éthane, donc minuscule.
const ECHELLE_MAX = 170;
const MARGE = 9;
// L'écart entre les bâtons d'une liaison double ou triple.
const ECART_DES_BATONS = 11;

// L'angle de vue au départ, en radians, et les limites du tangage : on peut regarder la
// molécule d'en haut ou d'en bas, mais pas la retourner tête en bas.
export const ANGLES_DE_DEPART = { lacet: 0.4, tangage: 0.3 };
export const TANGAGE_MAX = 1.4;
// Un glissement de 100 pixels fait tourner de 1,2 radian : un peu plus d'un sixième de tour.
export const RADIANS_PAR_PIXEL = 0.012;

export function rayonDe(symbole) {
  return ELEMENTS[symbole].rayon * TAILLE_DES_BOULES;
}

/*
  PRÉPARER LE MODÈLE. « geometrie » est une liste [symbole, x, y, z], « liaisons » une liste
  [atome, autre atome, ordre]. Rend { atomes, liaisons, echelle } :
    - les atomes sont RECENTRÉS : le milieu de la molécule est au point (0, 0, 0), elle
      tourne donc sur elle-même au lieu de tourner autour d'un point posé à côté ;
    - une molécule rangée « en profondeur » (le dihydrogène est écrit le long de z, vers
      l'œil) est couchée le long de x : au premier coup d'œil, on la voit de côté ;
    - l'échelle (unités SVG par ångström) est choisie pour que la molécule tienne dans le
      cadre QUEL QUE SOIT l'angle : on mesure la boule la plus éloignée du centre.
*/
export function preparerLeModele(geometrie, liaisons) {
  // Le milieu : à mi-chemin entre le plus petit et le plus grand, sur chacun des trois axes.
  const bornes = [1, 2, 3].map((axe) => {
    const valeurs = geometrie.map((atome) => atome[axe]);
    return { min: Math.min(...valeurs), max: Math.max(...valeurs) };
  });
  const [mx, my, mz] = bornes.map((b) => (b.min + b.max) / 2);
  const [ex, ey, ez] = bornes.map((b) => b.max - b.min);
  const enProfondeur = ez > ex && ez > ey;

  const atomes = geometrie.map(([symbole, x, y, z]) => {
    const p = [x - mx, y - my, z - mz];
    // Coucher le long de x : un quart de tour autour de l'axe vertical.
    const [px, py, pz] = enProfondeur ? [p[2], p[1], -p[0]] : p;
    return { symbole, x: px, y: py, z: pz, rayon: rayonDe(symbole) };
  });

  const portee = Math.max(...atomes.map((a) => Math.hypot(a.x, a.y, a.z) + a.rayon));
  const echelle = Math.min(ECHELLE_MAX, (HAUTEUR / 2 - MARGE) / (portee * (1 + portee * PERSPECTIVE)));

  return { atomes, liaisons: liaisons.map(([a, b, ordre]) => ({ a, b, ordre })), echelle };
}

// TOURNER un point : d'abord le lacet (autour de l'axe vertical), puis le tangage.
export function tourner([x, y, z], lacet, tangage) {
  const cl = Math.cos(lacet), sl = Math.sin(lacet);
  const ct = Math.cos(tangage), st = Math.sin(tangage);
  const x1 = x * cl + z * sl;
  const z1 = -x * sl + z * cl;
  return [x1, y * ct - z1 * st, y * st + z1 * ct];
}

// PROJETER un point déjà tourné. Sur un écran, y descend : d'où le signe moins.
// « grossi » est le coefficient de perspective : plus de 1 devant, moins de 1 derrière.
function projeter([x, y, z], echelle) {
  const grossi = 1 + z * PERSPECTIVE;
  return { x: x * echelle * grossi, y: -y * echelle * grossi, grossi };
}

/*
  LE DESSIN POUR UN ANGLE DE VUE. Rend une liste, du plus lointain au plus proche, de :
    { sorte: "baton", x1, y1, x2, y2, epaisseur }
    { sorte: "boule", symbole, x, y, r }
  Il suffit de les dessiner dans l'ordre.

  UN BÂTON PART DU BORD DES BOULES, pas de leur centre : c'est ce qui permet de le ranger
  parmi les boules sans qu'il passe par-dessus celle qu'il touche.
  UNE LIAISON DOUBLE fait deux bâtons, une triple trois. Ils sont écartés « à plat », sur
  l'écran : sous n'importe quel angle, on compte les bâtons d'un coup d'œil.
*/
export function dessinDuModele(modele, lacet, tangage) {
  const { echelle } = modele;
  const places = modele.atomes.map((a) => tourner([a.x, a.y, a.z], lacet, tangage));
  const formes = [];

  modele.atomes.forEach((atome, i) => {
    const p = projeter(places[i], echelle);
    formes.push({ sorte: "boule", symbole: atome.symbole, x: p.x, y: p.y, r: atome.rayon * echelle * p.grossi, profondeur: places[i][2] });
  });

  for (const { a, b, ordre } of modele.liaisons) {
    const A = places[a], B = places[b];
    const longueur = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
    const ra = modele.atomes[a].rayon, rb = modele.atomes[b].rayon;
    // Deux boules qui se touchent ou se recouvrent : il n'y a pas de bâton à voir.
    if (longueur <= ra + rb) { continue; }
    // Le point d'un segment à la distance d de A : A + (B - A) × d / longueur.
    const sur = (d) => [0, 1, 2].map((k) => A[k] + (B[k] - A[k]) * d / longueur);
    const debut = sur(ra), fin = sur(longueur - rb);
    const p1 = projeter(debut, echelle), p2 = projeter(fin, echelle);
    const grossi = (p1.grossi + p2.grossi) / 2;

    // La direction « de travers » sur l'écran, pour écarter les bâtons d'une liaison multiple.
    const dx = p2.x - p1.x, dy = p2.y - p1.y;
    const l = Math.hypot(dx, dy);
    // Liaison vue pile de face (l = 0) : les bâtons sont cachés derrière la boule de devant,
    // n'importe quelle direction convient.
    const nx = l > 0.001 ? -dy / l : 1, ny = l > 0.001 ? dx / l : 0;

    for (let n = 0; n < ordre; n++) {
      const ecart = (n - (ordre - 1) / 2) * ECART_DES_BATONS * grossi;
      formes.push({
        sorte: "baton",
        x1: p1.x + nx * ecart, y1: p1.y + ny * ecart,
        x2: p2.x + nx * ecart, y2: p2.y + ny * ecart,
        epaisseur: grossi,
        profondeur: (debut[2] + fin[2]) / 2
      });
    }
  }

  // Du plus lointain (petite profondeur) au plus proche. À égalité, le bâton d'abord.
  formes.sort((u, v) => u.profondeur - v.profondeur || (u.sorte === "baton" ? -1 : 1) - (v.sorte === "baton" ? -1 : 1));
  // La profondeur a servi au tri ; le dessin n'en a plus besoin.
  return formes.map(({ profondeur, ...forme }) => forme);
}

/*
  LE DOIGT A GLISSÉ de dx pixels vers la droite et dy vers le bas. Glisser vers la droite
  fait venir vers l'œil le côté gauche de la molécule, comme on pousse un globe. Le tangage
  est borné ; le lacet, lui, tourne sans fin.
*/
export function apresGlissement({ lacet, tangage }, dx, dy) {
  return {
    lacet: lacet + dx * RADIANS_PAR_PIXEL,
    tangage: Math.max(-TANGAGE_MAX, Math.min(TANGAGE_MAX, tangage + dy * RADIANS_PAR_PIXEL))
  };
}

/*
  CE QUE DIT LE MODÈLE À QUI NE LE VOIT PAS (lecteur d'écran) : « 1 atome d'oxygène et
  2 atomes d'hydrogène, 2 liaisons simples ». Rien de plus que ce que montre le dessin.
*/
export function descriptionDuModele(modele) {
  const comptes = {};
  for (const a of modele.atomes) { comptes[a.symbole] = (comptes[a.symbole] ?? 0) + 1; }
  const enListe = (morceaux) => morceaux.length > 1 ? morceaux.slice(0, -1).join(", ") + " et " + morceaux.at(-1) : morceaux[0];
  const voyelle = (nom) => /^[aeiouyhéèê]/i.test(nom);
  const atomes = Object.entries(comptes).map(([symbole, n]) => {
    const nom = ELEMENTS[symbole].nom;
    return n + (n > 1 ? " atomes " : " atome ") + (voyelle(nom) ? "d'" : "de ") + nom;
  });
  const NOMS = { 1: ["liaison simple", "liaisons simples"], 2: ["liaison double", "liaisons doubles"], 3: ["liaison triple", "liaisons triples"] };
  const liaisons = [1, 2, 3]
    .map((ordre) => [ordre, modele.liaisons.filter((l) => l.ordre === ordre).length])
    .filter(([, n]) => n > 0)
    .map(([ordre, n]) => n + " " + NOMS[ordre][n > 1 ? 1 : 0]);
  return enListe(atomes) + ", " + enListe(liaisons);
}
