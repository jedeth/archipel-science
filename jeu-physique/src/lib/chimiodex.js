/*
  LE CHIMIODEX : LES CARTES ET LES RÈGLES DE LA TABLE (zone Chimiodex, étape 2)
  ============================================================================
  ZONE-CHIMIODEX.md. Ce fichier fait le lien entre les DONNÉES et le JEU.

  LES DONNÉES sont dans le dossier chimiodex/donnees, à côté du jeu : quatre fichiers YAML,
  49 cartes, la source unique de l'écran et des planches à imprimer (chimiodex/LISEZ-MOI.md).
  Le jeu ne les recopie pas : il les IMPORTE. Au moment où Vite fabrique le jeu, un petit
  greffon (« lireLeYaml », dans vite.config.js) change chaque fichier YAML en données
  JavaScript. Corriger une carte, c'est donc corriger le YAML, puis refabriquer le jeu.

  CE QUE CE FICHIER EN TIRE :
    - CARTES, les 49 cartes, et CARTE_PAR_ID pour en retrouver une ;
    - ELEMENTS_DU_CHIMIODEX, les quatre éléments et leurs GANTS (le nombre de liaisons
      que l'atome doit former : H 1, O 2, N 3, C 4) ;
    - MOLECULES, les neuf molécules de départ, et REACTIONS, les neuf réactions ;
    - SENTIER, l'ordre des dix-huit étapes de l'île « Le laboratoire ».

  ET LES DEUX JUGEMENTS DE LA TABLE, en logique pure (vérifiés par chimiodex.test.js) :
    - jugerAssemblage : des atomes sont sur la table, le joueur écrit la molécule ;
    - jugerBilan : des réactifs sont sur la table, le joueur écrit ce qui sort.
  Un jugement ne fabrique AUCUNE PHRASE. Il rend un verdict (« gagne », « faux », « indice »)
  et un motif ; c'est l'écran qui choisit les mots. On peut ainsi changer une phrase sans
  toucher à la règle, et vérifier la règle sans lire une phrase.

  CE QUI N'EST PAS ENCORE JUGÉ : les conditions (carte de niveau 1, énergie, catalyseur).
  Elles attendent les décisions de la section 9 de ZONE-CHIMIODEX.md.
*/
import lignees from "../../../chimiodex/donnees/lignees.yaml";
import molecules from "../../../chimiodex/donnees/molecules.yaml";
import evolutions from "../../../chimiodex/donnees/molecules-evolution.yaml";
import systeme from "../../../chimiodex/donnees/systeme.yaml";
import { ELEMENTS } from "./paillasse.js";
import {
  estAucune, nettoyer, lireFormule, lireCote, lireEquation, compterAtomes, cleDesAtomes,
  memesAtomes, memesTermes, comparerLesComptes
} from "./formule-chimique.js";

// ---- Les cartes ---------------------------------------------------------------------------

export const CARTES = [...lignees.cartes, ...molecules.cartes, ...evolutions.cartes, ...systeme.cartes];

export const CARTE_PAR_ID = Object.fromEntries(CARTES.map((carte) => [carte.id, carte]));

/*
  LES QUATRE ÉLÉMENTS. Les gants viennent des cartes (la carte de niveau 0 de chaque lignée) ;
  le nom et la couleur de la boule viennent de la paillasse de la ligne de l'eau, pour qu'un
  oxygène soit rouge partout dans le jeu.
    { H: { symbole: "H", nom: "hydrogène", numero: 1, gants: 1, couleur: "#f4f4f4", carte: "hydrogene-0" }, … }
*/
export const ELEMENTS_DU_CHIMIODEX = Object.fromEntries(
  lignees.cartes
    .filter((carte) => carte.niveau === 0)
    .map((carte) => [carte.chimie.symbole, {
      symbole: carte.chimie.symbole,
      nom: ELEMENTS[carte.chimie.symbole].nom,
      numero: carte.chimie.numero,
      gants: carte.chimie.gants,
      couleur: ELEMENTS[carte.chimie.symbole].couleur,
      carte: carte.id
    }])
);

/*
  LES NEUF MOLÉCULES DE DÉPART.
    { id: "mol-h2o", formule: "H2O", atomes: { H: 2, O: 1 }, points: 2,
      nom: "EAU", nomCourant: "eau", surnom: "LA BRAQUEUSE ET SES DEUX BOXEURS",
      recette: [["H", 2], ["O", 1]], condition: "aucune, deux liaisons simples.", carte: {…} }
  Le nom est écrit en capitales, comme sur la carte ; nomCourant est le même en minuscules,
  pour le glisser dans une phrase.
*/
export const MOLECULES = molecules.cartes.map((carte) => ({
  id: carte.id,
  formule: carte.chimie.formule,
  atomes: carte.chimie.atomes,
  points: carte.chimie.points,
  nom: carte.nom,
  nomCourant: carte.nom.toLocaleLowerCase("fr"),
  surnom: carte.sous_titre,
  recette: carte.chimie.recette,
  condition: carte.chimie.condition,
  carte
}));

const MOLECULE_PAR_CLE = Object.fromEntries(MOLECULES.map((m) => [cleDesAtomes(m.atomes), m]));

// Retrouve une molécule du jeu par ses atomes, quelle que soit l'écriture : CH3OH ou CH4O.
// Rend null si aucune carte ne correspond.
export function moleculeDesAtomes(atomes) {
  return MOLECULE_PAR_CLE[cleDesAtomes(atomes)] ?? null;
}

export function moleculeDeFormule(formule) {
  const lue = lireFormule(formule);
  return lue.erreur ? null : moleculeDesAtomes(lue.atomes);
}

// Change un couple des données, [2, "H2O"], en terme de l'analyseur : coefficient, formule, atomes.
function enTerme([coef, formule]) {
  return { coef, formule, atomes: lireFormule(formule).atomes };
}

/*
  LES NEUF RÉACTIONS.
    { id: "reaction-combustion-h2", nom: "COMBUSTION DE L'HYDROGÈNE", surnom: "LE DÉCOLLAGE",
      equation: "2 H2 + O2 -> 2 H2O", reactifs: [termes], produits: [termes],
      energie: 2, duree: "Instantanée", condition: "Chaleur", carte: {…} }
*/
export const REACTIONS = systeme.cartes
  .filter((carte) => carte.famille === "reaction")
  .map((carte) => ({
    id: carte.id,
    nom: carte.nom,
    surnom: carte.sous_titre,
    equation: carte.chimie.equation,
    reactifs: carte.chimie.reactifs.map(enTerme),
    produits: carte.chimie.produits.map(enTerme),
    energie: carte.chimie.energie,
    duree: carte.chimie.duree,
    condition: carte.chimie.condition,
    carte
  }));

const PAR_ID = Object.fromEntries([...MOLECULES, ...REACTIONS].map((x) => [x.id, x]));

export function moleculeDId(id) { return MOLECULES.includes(PAR_ID[id]) ? PAR_ID[id] : null; }
export function reactionDId(id) { return REACTIONS.includes(PAR_ID[id]) ? PAR_ID[id] : null; }

/*
  LE SENTIER DE L'ÎLE « LE LABORATOIRE » : dix-huit étapes, dans l'ordre arrêté avec la carte
  dessinée le 25 novembre 2026. Les quatre molécules sans condition d'abord ; ensuite, chaque
  molécule à liaison double ou triple arrive juste avant la réaction qui en a besoin.
*/
export const SENTIER = [
  "mol-h2", "mol-h2o", "mol-nh3", "mol-ch4", "mol-o2", "reaction-combustion-h2",
  "mol-co2", "reaction-combustion-ch4", "reaction-electrolyse", "reaction-sabatier",
  "mol-ch3oh", "reaction-combustion-ch3oh", "mol-n2", "mol-c2h6", "reaction-combustion-c2h6",
  "reaction-haber", "reaction-methanol", "reaction-photosynthese"
];

// ---- Les gants ----------------------------------------------------------------------------

// Le détail des gants d'un groupe d'atomes, élément par élément, et leur total.
// { H: 2, O: 1 } → { parElement: [{ element: "H", nombre: 2, gants: 1 }, { "O", 1, 2 }], total: 4 }
export function compterLesGants(atomes) {
  const parElement = comparerLesComptes(atomes, {}).map((ligne) => ({
    element: ligne.element, nombre: ligne.avant, gants: ELEMENTS_DU_CHIMIODEX[ligne.element].gants
  }));
  return { parElement, total: parElement.reduce((somme, e) => somme + e.nombre * e.gants, 0) };
}

// Les POINTS d'une molécule sont ses doublets liants : une liaison prend deux gants.
export function doublets(atomes) {
  return compterLesGants(atomes).total / 2;
}

/*
  CES ATOMES PEUVENT-ILS FORMER UNE SEULE MOLÉCULE, TOUS GANTS SERRÉS ?
  Rend null si rien ne l'empêche, sinon la raison :
    "celibataire"  le nombre de gants est impair : une liaison en prend deux, il en reste un.
                   C'est le piège de H + O : le radical HO, pas une molécule stable.
    "gants-libres" un atome a plus de gants que tous les autres réunis : il lui en reste.
    "morceaux"     pas assez de gants pour tenir tout le monde ensemble : quatre H font
                   deux H2, pas une molécule H4.
    "quadruple"    deux atomes seuls qui devraient se serrer quatre fois : C2. Entre deux
                   atomes, le jeu s'arrête à la liaison triple.
  ATTENTION : null ne veut pas dire « cette molécule existe ». C'est un compte de gants,
  pas de la chimie complète. Ce qui existe dans le jeu, c'est ce qui a une carte.
*/
export function pourquoiImpossible(atomes) {
  const { parElement, total } = compterLesGants(atomes);
  const nombreDAtomes = parElement.reduce((somme, e) => somme + e.nombre, 0);
  const plusGros = Math.max(0, ...parElement.map((e) => e.gants));
  if (total % 2 !== 0) { return "celibataire"; }
  if (plusGros > total - plusGros) { return "gants-libres"; }
  if (total / 2 < nombreDAtomes - 1) { return "morceaux"; }
  if (nombreDAtomes === 2 && total / 2 > 3) { return "quadruple"; }
  return null;
}

export function moleculePossible(atomes) {
  return pourquoiImpossible(atomes) === null;
}

// ---- Les deux jugements de la table -------------------------------------------------------

/*
  ASSEMBLER. « surLaTable » est le compte des atomes posés : { H: 2, O: 1 }. Le joueur écrit
  la formule de la molécule, ou « aucune » s'il pense qu'aucune ne tient.

  Rend un des verdicts suivants :
    { verdict: "indice", motif: "vide" }                      rien n'est écrit
    { verdict: "indice", motif: "illisible", message }        l'analyseur n'a pas su lire
    { verdict: "indice", motif: "plusieurs" }                 un « + » : une seule molécule ici
    { verdict: "indice", motif: "coefficient" }               « 2 H2O » : pas de coefficient ici
    { verdict: "indice", motif: "inconnue", atomes }          tient debout, mais pas de carte
    { verdict: "faux", motif: "aucune-a-tort", gants }        « aucune », alors qu'une molécule tient
    { verdict: "faux", motif: "comptes", lignes }             pas les mêmes atomes que sur la table
    { verdict: "faux", motif: "celibataire" | "gants-libres" | "morceaux" | "quadruple", gants }
    { verdict: "gagne", molecule }                            la bonne molécule
    { verdict: "gagne", aucune: true, pourquoi, gants }       « aucune », et c'était vrai
  « gants » est le détail rendu par compterLesGants, pour montrer le calcul au joueur.
*/
export function jugerAssemblage(texte, surLaTable) {
  if (nettoyer(texte) === "") { return { verdict: "indice", motif: "vide" }; }
  if (estAucune(texte)) {
    const pourquoi = pourquoiImpossible(surLaTable);
    const gants = compterLesGants(surLaTable);
    return pourquoi === null
      ? { verdict: "faux", motif: "aucune-a-tort", gants }
      : { verdict: "gagne", aucune: true, pourquoi, gants };
  }
  const lu = lireCote(texte);
  if (lu.erreur) { return { verdict: "indice", motif: "illisible", message: lu.erreur }; }
  if (lu.termes.length > 1) { return { verdict: "indice", motif: "plusieurs" }; }
  if (lu.termes[0].coef !== 1) { return { verdict: "indice", motif: "coefficient" }; }
  const dedans = lu.termes[0].atomes;
  if (!memesAtomes(dedans, surLaTable)) {
    return { verdict: "faux", motif: "comptes", lignes: comparerLesComptes(surLaTable, dedans) };
  }
  const pourquoi = pourquoiImpossible(dedans);
  if (pourquoi !== null) { return { verdict: "faux", motif: pourquoi, gants: compterLesGants(dedans) }; }
  const molecule = moleculeDesAtomes(dedans);
  if (molecule === null) { return { verdict: "indice", motif: "inconnue", atomes: dedans }; }
  return { verdict: "gagne", molecule };
}

/*
  FAIRE LE BILAN. Les réactifs de « reaction » sont sur la table ; le joueur écrit ce qui
  sort, avec les coefficients. S'il écrit l'équation entière, flèche comprise, on l'accepte
  à condition qu'il n'ait pas changé les réactifs.

  Rend un des verdicts suivants :
    { verdict: "indice", motif: "vide" }
    { verdict: "indice", motif: "illisible", message }
    { verdict: "indice", motif: "reactifs-changes" }          son « avant » n'est pas celui de la table
    { verdict: "faux", motif: "aucune" }                      « aucune » : mais la réaction a lieu
    { verdict: "faux", motif: "lavoisier", lignes, pointsAvant, pointsApres }
                                                              les atomes ne sont pas conservés
    { verdict: "faux", motif: "autres-produits", inconnues, points }
                                                              conservés, mais pas ces molécules-là ;
                                                              inconnues : les formules sans carte
    { verdict: "gagne", reaction, lignes, points }            le bilan est juste
*/
export function jugerBilan(texte, reaction) {
  if (nettoyer(texte) === "") { return { verdict: "indice", motif: "vide" }; }
  if (estAucune(texte)) { return { verdict: "faux", motif: "aucune" }; }
  let produits;
  if (nettoyer(texte).includes("->")) {
    const equation = lireEquation(texte);
    if (equation.erreur) { return { verdict: "indice", motif: "illisible", message: equation.erreur }; }
    if (!memesTermes(equation.reactifs, reaction.reactifs)) { return { verdict: "indice", motif: "reactifs-changes" }; }
    produits = equation.produits;
  } else {
    const lu = lireCote(texte);
    if (lu.erreur) { return { verdict: "indice", motif: "illisible", message: lu.erreur }; }
    produits = lu.termes;
  }
  const avant = compterAtomes(reaction.reactifs);
  const apres = compterAtomes(produits);
  const lignes = comparerLesComptes(avant, apres);
  if (!memesAtomes(avant, apres)) {
    return { verdict: "faux", motif: "lavoisier", lignes, pointsAvant: doublets(avant), pointsApres: doublets(apres) };
  }
  if (!memesTermes(produits, reaction.produits)) {
    // Une molécule « inconnue » n'a pas de carte, et n'est pas non plus attendue ici
    // (le glucose de la photosynthèse n'a pas de carte, mais il est attendu).
    const attendues = reaction.produits.map((t) => cleDesAtomes(t.atomes));
    const inconnues = produits
      .filter((t) => moleculeDesAtomes(t.atomes) === null && !attendues.includes(cleDesAtomes(t.atomes)))
      .map((t) => t.formule);
    return { verdict: "faux", motif: "autres-produits", inconnues, points: doublets(avant) };
  }
  return { verdict: "gagne", reaction, lignes, points: doublets(avant) };
}
