/*
  LE CHIMIODEX : LES DEUX FACES D'UNE CARTE ET L'ALBUM (zone Chimiodex, étape 3)
  =============================================================================
  ZONE-CHIMIODEX.md, section 5.3 : « Un composant Carte, recto et verso, à partir des
  gabarits du générateur : même mise en page, mêmes polices, mêmes couleurs que les cartes
  imprimées. » Et section 3.1 : le Chimiodex est « la liste de toutes les cartes du jeu,
  celles qu'il a gagnées à l'endroit, les autres face cachée ».

  Ce fichier ne dessine rien. Il PRÉPARE ce qu'il y a à dessiner, en logique pure :
    - rectoDe(carte)  : ce que montre la face avant ;
    - versoDe(carte)  : ce que montre la fiche de révision, ou null si la carte n'a qu'une face ;
    - albumDe(cartes gagnées) : les cinq familles de l'album, tuile par tuile.
    - modele3DDe(carte) : le modèle en volume d'une carte de molécule (étape 4), ou null ;
  Le dessin est dans src/composants/CarteChimiodex.svelte et src/episodes/labo/Album.svelte.

  POURQUOI SÉPARER ? Une carte du fichier YAML a des champs facultatifs, des valeurs par
  défaut, des textes avec un peu de gras. Tout cela se décide ICI, une fois, et se vérifie
  par des tests (chimiodex-cartes.test.js) sans ouvrir un navigateur. Le composant, lui,
  n'a plus qu'à poser chaque morceau à sa place.

  LES RÈGLES SUIVIES sont celles des deux gabarits d'impression (lycee-recto.html et
  lycee-verso.html du générateur). Les cartes de molécule ont en plus ce que montraient les
  cartes de l'archive : la pastille des points, la formule à côté du nom, la recette.
*/
import { CARTES, CARTE_PAR_ID, ELEMENTS_DU_CHIMIODEX, SENTIER } from "./chimiodex.js";
import { preparerLeModele } from "./molecule-3d.js";

// ---- Les couleurs --------------------------------------------------------------------------

export const ENCRE = "#141210";    // le noir des cartes
const BLANC = "#ffffff";
const GRIS_CLAIR = "#ece6da";      // le fond d'une pastille sans couleur, et d'une illustration sans fond

/*
  La LUMINANCE d'une couleur : 0 pour le noir, 1 pour le blanc. C'est la formule du WCAG,
  la norme d'accessibilité du Web. Elle sert à une seule question : sur ce fond, faut-il
  écrire en noir ou en blanc ?
*/
function luminance(couleur) {
  const [r, v, b] = [1, 3, 5].map((i) => {
    const c = parseInt(couleur.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * v + 0.0722 * b;
}

// Le contraste entre deux couleurs : de 1 (illisible) à 21 (noir sur blanc).
function contraste(a, b) {
  const [clair, sombre] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (clair + 0.05) / (sombre + 0.05);
}

// L'encre qui se lit le mieux sur ce fond : le noir des cartes, ou le blanc.
export function encreSur(fond) {
  return contraste(fond, ENCRE) >= contraste(fond, BLANC) ? ENCRE : BLANC;
}

// ---- Les textes ----------------------------------------------------------------------------

/*
  Les textes des cartes contiennent deux balises, et seulement deux : <b>…</b> pour le gras
  et <br> pour aller à la ligne. On ne les donne JAMAIS telles quelles au navigateur : on
  découpe le texte en LIGNES, et chaque ligne en MORCEAUX, gras ou non.

    "<b>Bilan.</b> Rapporte 2.<br>Fin."
      → [ [ { texte: "Bilan.", gras: true }, { texte: " Rapporte 2.", gras: false } ],
          [ { texte: "Fin.", gras: false } ] ]

  Le composant écrit ensuite chaque morceau comme du texte ordinaire. Une balise inconnue
  resterait donc visible à l'écran, avec ses chevrons : un test vérifie qu'il n'y en a aucune.
*/
export function lignesDeTexte(texte) {
  return String(texte ?? "").split(/<br\s*\/?>/).map((ligne) => {
    const morceaux = [];
    // split avec une parenthèse dans le motif garde ce qu'elle attrape : les rangs impairs
    // du résultat sont les passages en gras.
    ligne.split(/<b>(.*?)<\/b>/).forEach((morceau, i) => {
      if (morceau !== "") { morceaux.push({ texte: morceau, gras: i % 2 === 1 }); }
    });
    return morceaux;
  });
}

/*
  UNE FORMULE EN GRANDES LETTRES. Sur les cartes, une formule s'écrit avec de vrais petits
  chiffres : « H₂O ». Mais la police des titres (Bangers) ne sait pas dessiner ces chiffres-là,
  et le téléphone les remplacerait par ceux d'une autre police. On découpe donc la formule :

    "H₂O" → [ { texte: "H", indice: false }, { texte: "2", indice: true }, { texte: "O", indice: false } ]

  et le composant écrit le « 2 » avec un chiffre ordinaire, en petit et en bas.
*/
const PETITS_CHIFFRES = "₀₁₂₃₄₅₆₇₈₉";

export function morceauxDeFormule(formule) {
  const morceaux = [];
  for (const signe of String(formule ?? "")) {
    const chiffre = PETITS_CHIFFRES.indexOf(signe);
    const indice = chiffre !== -1;
    const texte = indice ? String(chiffre) : signe;
    const dernier = morceaux[morceaux.length - 1];
    if (dernier && dernier.indice === indice) { dernier.texte += texte; }
    else { morceaux.push({ texte, indice }); }
  }
  return morceaux;
}

// ---- Le recto ------------------------------------------------------------------------------

const estUneMolecule = (carte) => carte.famille === "molecule" || carte.famille === "molecule-evolution";

/*
  Une pastille est écrite de deux façons dans les données :
    - en entier : { texte: "NIVEAU 1", fond: "#b3261e", encre: "#ffffff" } ;
    - en abrégé : "BASE". Elle est alors gris clair, à l'encre noire, comme dans l'archive.
*/
function pastilleDe(pastille, carte) {
  if (typeof pastille === "string") { return { texte: pastille, fond: GRIS_CLAIR, encre: ENCRE }; }
  const fond = pastille.fond ?? carte.couleur;
  return { texte: pastille.texte, fond, encre: pastille.encre ?? encreSur(fond) };
}

// La recette d'une molécule, [["H", 2], ["O", 1]], devient des jetons à la couleur des cartes
// d'élément : l'oxygène est rouge sur sa carte, il est rouge dans la recette.
function recetteDe(carte) {
  return carte.chimie.recette.map(([symbole, nombre]) => {
    const fond = CARTE_PAR_ID[ELEMENTS_DU_CHIMIODEX[symbole].carte].couleur;
    return { symbole, nombre, fond, encre: encreSur(fond) };
  });
}

/*
  LE MODÈLE EN VOLUME D'UNE CARTE (étape 4). Sur l'écran, l'illustration d'une carte de
  molécule peut montrer la molécule en 3D : src/lib/molecule-3d.js fait les calculs,
  src/composants/Molecule3D.svelte le dessin.

  Rend le modèle prêt à dessiner, ou null si la carte n'est pas une molécule.
    - Une carte Molécule porte la place de ses atomes dans ses données (chimie.geometrie).
    - Une carte de lignée (« Méthane, niveau 1 ») ne la répète pas : elle dit de quelle
      molécule elle est l'évolution (champ « molecule »), et on prend la forme de celle-là.
  Le modèle d'une carte est préparé une seule fois, puis gardé dans DEJA_PREPARES.
*/
const DEJA_PREPARES = new Map();

export function modele3DDe(carte) {
  if (!estUneMolecule(carte)) { return null; }
  if (!DEJA_PREPARES.has(carte.id)) {
    const source = carte.chimie?.geometrie ? carte : CARTE_PAR_ID[carte.molecule];
    const chimie = source?.chimie;
    DEJA_PREPARES.set(carte.id, chimie?.geometrie && chimie?.liaisons ? preparerLeModele(chimie.geometrie, chimie.liaisons) : null);
  }
  return DEJA_PREPARES.get(carte.id);
}

/*
  QUE MONTRE LE CADRE DE L'ILLUSTRATION QUAND LA CARTE S'OUVRE ? Un bouton permet toujours
  de passer de l'un à l'autre ; ici, on choisit seulement par quoi commencer.
    - Une carte Molécule commence par la 3D : c'est la récompense, la vraie forme de ce
      qu'on vient d'assembler.
    - Une carte de lignée commence par son dessin : c'est LUI qui porte ce que le niveau
      révèle (l'angle, les charges δ+ et δ-, l'infrarouge). La 3D reste à un bouton de là.
*/
export function commenceEn3D(carte) {
  return carte.famille === "molecule" && modele3DDe(carte) !== null;
}

/*
  Tout ce que montre la face avant d'une carte. Un champ absent vaut null (ou une liste
  vide) : le composant n'a qu'à tester « s'il y en a un, je le dessine ».
*/
export function rectoDe(carte) {
  const molecule = estUneMolecule(carte);
  return {
    couleur: carte.couleur,
    pastilles: (carte.pastilles ?? []).map((p) => pastilleDe(p, carte)),
    // En haut à droite : le numéro atomique, l'équation… ou, pour une molécule, ses points.
    coin: molecule ? null : carte.coin ?? null,
    points: molecule ? carte.chimie.points : null,
    revelation: carte.revelation ?? null,
    nom: carte.nom,
    // La formule d'une molécule s'écrit à côté de son nom, à la couleur de la carte.
    formule: molecule ? carte.formule_affichee : null,
    sousTitre: carte.sous_titre ?? null,
    fondIllustration: carte.fond_illustration ?? GRIS_CLAIR,
    // Une molécule de départ dit sa recette ; une molécule en évolution, ce qu'elle révèle.
    recette: carte.chimie?.recette ? recetteDe(carte) : null,
    condition: carte.chimie?.recette ? carte.chimie.condition : null,
    revele: carte.revele ? { ligne: carte.revele.ligne, lignes: lignesDeTexte(carte.revele.texte) } : null,
    stats: carte.stats ?? [],
    capacites: (carte.capacites ?? []).map((c) => ({
      type: c.type,
      attaque: c.type === "ATTAQUE",      // l'étiquette d'une attaque est rouge, les autres grises
      nom: c.nom,
      lignes: lignesDeTexte(c.texte)
    })),
    // Une carte à une seule face porte sa citation au recto. Les autres la gardent au verso.
    citation: carte.verso ? null : carte.citation ?? null,
    pied: carte.pied ?? "Chimiodex",
    piedDroite: carte.pied_droite ?? (carte.verso ? "↻ Retourne pour réviser" : "")
  };
}

// ---- Le verso ------------------------------------------------------------------------------

// La couleur du petit titre d'un encadré suit la couleur de l'encadré (gabarit du verso).
const ENCRE_DU_TITRE = { vert: "#2b4430", jaune: "#b3261e", rouge: "#b3261e", bleu: "#1f3f66" };
export const STYLES_D_ENCADRE = ["blanc", "vert", "jaune", "rouge", "bleu", "gris"];

// La fiche de révision. Rend null pour une carte à une seule face (les molécules, pour l'instant).
export function versoDe(carte) {
  const v = carte.verso;
  if (!v) { return null; }
  return {
    couleur: carte.couleur,
    titre: v.titre ?? carte.nom,
    element: v.element ?? null,          // « HYDROGÈNE », en pastille à côté du titre
    sousTitre: v.sous_titre ?? null,
    ligne: v.ligne ?? null,
    sections: (v.sections ?? []).map((s) => {
      const style = STYLES_D_ENCADRE.includes(s.style) ? s.style : "blanc";
      return { titre: s.titre, style, encreDuTitre: ENCRE_DU_TITRE[style] ?? "#4a3f33", lignes: lignesDeTexte(s.texte) };
    }),
    citation: v.citation ?? null,
    pied: carte.pied ?? "Chimiodex",
    piedDroite: v.pied_droite ?? ""
  };
}

// ---- L'album -------------------------------------------------------------------------------

const NIVEAUX = ["base", "niveau 1", "niveau 2", "légendaire"];

// « DON CARBONIO » → « Don Carbonio » : un nom de personnage, pour une petite étiquette.
function enNomPropre(nom) {
  return nom.toLocaleLowerCase("fr").replace(/(^|\s)(\S)/g, (_, avant, lettre) => avant + lettre.toLocaleUpperCase("fr"));
}

const minuscules = (texte) => texte.toLocaleLowerCase("fr");

/*
  LA TUILE D'UNE CARTE dans l'album.
    grand, petit : ce qu'on lit sur la tuile quand la carte est gagnée ;
    long         : true si « grand » est un mot entier (il sera écrit plus petit) ;
    indice       : ce qu'on lit sous le « ? » quand elle ne l'est pas. Juste la sorte de
                   carte : assez pour donner envie, pas assez pour donner la réponse.
*/
export function tuileDe(carte) {
  switch (carte.famille) {
    case "lignee": {
      const element = ELEMENTS_DU_CHIMIODEX[carte.element].nom;
      return { grand: carte.element, petit: enNomPropre(carte.nom), long: false, indice: element + " · " + NIVEAUX[carte.niveau] };
    }
    case "molecule":
      return { grand: carte.formule_affichee, petit: minuscules(carte.nom), long: false, indice: "molécule" };
    case "molecule-evolution":
      return { grand: carte.formule_affichee, petit: minuscules(carte.sous_titre), long: false, indice: "évolution · " + NIVEAUX[carte.niveau] };
    case "reaction":
      return { grand: carte.sous_titre, petit: "réaction", long: true, indice: "réaction" };
    case "catalyseur":
      return { grand: carte.chimie.symbole, petit: minuscules(carte.nom), long: false, indice: "catalyseur" };
    default:
      return { grand: carte.nom, petit: "énergie", long: true, indice: "énergie" };
  }
}

// Range des cartes dans l'ordre du sentier de l'île : la première gagnée est la première tuile.
function dansLOrdreDuSentier(cartes, cle = (carte) => carte.id) {
  const rang = (carte) => { const i = SENTIER.indexOf(cle(carte)); return i === -1 ? SENTIER.length : i; };
  return [...cartes].sort((a, b) => rang(a) - rang(b));
}

const deFamille = (...familles) => CARTES.filter((carte) => familles.includes(carte.famille));

/*
  LES CINQ FAMILLES DE L'ALBUM, et dans chacune l'ordre des cartes.
  Les lignées vont par quatre : une rangée par élément, de la base à la légendaire.
*/
export const FAMILLES_DE_L_ALBUM = [
  { id: "lignees", titre: "Les lignées", note: "Quatre éléments, quatre niveaux chacun.", cartes: deFamille("lignee") },
  { id: "molecules", titre: "Les molécules", note: "Une par assemblage réussi.", cartes: dansLOrdreDuSentier(deFamille("molecule")) },
  { id: "evolutions", titre: "Les molécules en évolution", note: "Ce que la géométrie révèle.", cartes: dansLOrdreDuSentier(deFamille("molecule-evolution"), (carte) => carte.molecule) },
  { id: "reactions", titre: "Les réactions", note: "Une par bilan réussi.", cartes: dansLOrdreDuSentier(deFamille("reaction")) },
  { id: "systeme", titre: "Les cartes Système", note: "Trois catalyseurs, trois énergies.", cartes: deFamille("catalyseur", "energie") }
].map((famille) => ({ ...famille, cartes: famille.cartes.map((carte) => carte.id) }));

export const NOMBRE_DE_CARTES = CARTES.length;

/*
  L'ALBUM D'UN JOUEUR. « gagnees » est la liste des identifiants des cartes qu'il possède.
    { gagnees: 7, total: 49,
      familles: [ { id, titre, note, gagnees: 4, total: 16,
                    tuiles: [ { id, connue: true, nom, couleur, grand, petit, long, indice }, … ] }, … ] }
*/
export function albumDe(gagnees) {
  const possede = new Set(gagnees);
  const familles = FAMILLES_DE_L_ALBUM.map((famille) => {
    const tuiles = famille.cartes.map((id) => {
      const carte = CARTE_PAR_ID[id];
      return { id, connue: possede.has(id), nom: carte.nom, couleur: carte.couleur, ...tuileDe(carte) };
    });
    return { id: famille.id, titre: famille.titre, note: famille.note, gagnees: tuiles.filter((t) => t.connue).length, total: tuiles.length, tuiles };
  });
  return { gagnees: familles.reduce((somme, f) => somme + f.gagnees, 0), total: NOMBRE_DE_CARTES, familles };
}
