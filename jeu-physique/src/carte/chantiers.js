/*
  LES ÉTAPES EN CONSTRUCTION
  ==========================
  Une île nouvelle arrive entière sur la carte : toutes ses étapes y sont dessinées, avec
  leur titre et leur pictogramme, pour qu'on voie où mène le sentier. Mais ses étapes se
  codent une par une. Celles qui ne sont pas encore codées sont « en construction » :
    - sur la carte, elles restent grises, et leur fiche le dit, sans bouton ;
    - dans la liste, elles ne sont pas affichées, et le compte du parcours les ignore ;
    - l'application refuse de les ouvrir (voir ouvrir() dans App.svelte).

  QUELLES ÉTAPES SE JOUENT (4 décembre 2026) : celles qui portent une carte de l'océan
  « dès le primaire » (niveau « P »). Six ont un épisode écrit à la main (la première de
  l'air et les cinq des parts du gâteau), les cent autres sont jouées par le moule (voir
  MOULE.md et src/episodes/moule/). La liste se calcule donc toute seule à partir des
  cartes : écrire la carte d'une étape et sa fiche suffit à l'ouvrir.

  LES ÉTAPES DU COLLÈGE (6 décembre 2026) se jouent une par une, dès que leur fiche est
  écrite et inscrite dans FICHES_DU_COLLEGE (moule.js). Les autres, et celles du lycée,
  restent en construction même quand leur carte est écrite : leur carte attend, de dos.
  Sur une île, elles se glissent ENTRE deux étapes qui se jouent (« Pousser, tirer » : la 4 et
  la 9, du lycée). Le sentier les enjambe : voir sansLesChantiers(), en bas. L'ordre de jeu est
  celui des numéros : sur « Le cœur de l'atome », la 1 (Becquerel, du collège) s'ouvre la
  première depuis le 10 décembre 2026, avant la 2 (les dés, du primaire), comme la 2 de
  « Pousser, tirer » vient avant sa 7.

  Logique pure : rien ici ne touche à l'écran. Vérifié par chantiers.test.js.
*/
import { LIGNES } from "./episodes.js";
import { LIGNES_DE_L_OCEAN } from "./lignes-de-l-ocean.js";
import { CARTES } from "../ocean/cartes.js";
import { MERS, ARCHIPELS, ILES as ILES_DU_CATALOGUE } from "../ocean/catalogue.js";
import { SUR_MESURE, ETAPES_DU_MOULE } from "../episodes/moule/moule.js";
import { PARCOURS, PARCOURS_EN_PREPARATION, etapesDuParcours } from "../parcours/parcours.js";

// Les étapes qui se jouent : celles qui ont leur épisode à elles, et celles que le moule
// joue (toutes les cartes du primaire, plus les étapes du collège qui ont leur fiche).
const JOUABLES = new Set([...SUR_MESURE, ...ETAPES_DU_MOULE]);

// Pour chaque île en chantier (la clé de sa ligne dans episodes.js) : les étapes qui se
// jouent déjà, dans l'ordre du sentier. Une île absente de ce dictionnaire est entièrement
// construite (les six îles d'origine : le ressort, l'eau, la mesure, la vague, le
// laboratoire, les parenthèses).
export const ETAPES_CONSTRUITES = {};
for (const carte of CARTES.filter((c) => JOUABLES.has(c.etape)).sort((a, b) => a.numero - b.numero)) {
  // « ??= » : crée la liste de l'île la première fois qu'on la rencontre.
  (ETAPES_CONSTRUITES[carte.ile] ??= []).push(carte.etape);
}
// Une île de l'océan sans carte du primaire (depuis le 6 décembre 2026 : La pente, La grande
// roue, Le grand tableau, La douzaine du chimiste, La rouille et la pile, Les chaînes de
// carbone, puis les sept îles de la mer des machines sans étape du primaire) est sur la carte
// avec toutes ses étapes en construction : sa liste est vide.
for (const ligne of LIGNES_DE_L_OCEAN) ETAPES_CONSTRUITES[ligne.cle] ??= [];

// La liste de toutes les étapes en construction, calculée une fois au chargement.
const EN_CONSTRUCTION = [];
for (const ligne of LIGNES) {
  const construites = ETAPES_CONSTRUITES[ligne.cle];
  if (construites === undefined) continue;
  for (const episode of ligne.episodes) {
    if (!construites.includes(episode.id)) EN_CONSTRUCTION.push(episode.id);
  }
}

/**
 * Dit si une étape est en construction.
 * Reçoit : id, le nom d'une étape ("air7").
 * Renvoie : true si l'étape est dessinée sur la carte mais pas encore codée.
 */
export function estEnConstruction(id) {
  return EN_CONSTRUCTION.includes(id) || CACHEES.has(id);
}

// ---- Les étapes en préparation (17 décembre 2026, PROCHAINE-TRANCHE.md de 16 h 30, correctif C) ----
// Une étape du LYCÉE (une carte « L ») qui ne figure que dans des parcours en préparation (la
// première : la dérivation, la trigonométrie…) est cachée à un enfant : pour lui, elle est « en
// construction », comme si sa fiche n'existait pas. Le parent, qui ouvre le jeu sans compte d'enfant,
// la voit ; un réglage de sa page peut l'ouvrir à un enfant (« montrerEnPreparation », lu chez l'hôte).
// POURQUOI « DU LYCÉE » : la règle à la lettre (« tous ses parcours sont en préparation ») cachait aussi
// vingt-neuf étapes du primaire et du collège, déjà jouées par les enfants (ep1, air6, pente1…), que
// seuls les parcours de première citent. Celles-là restent.
const MONTREES = new Set(PARCOURS.flatMap(etapesDuParcours));
const NIVEAU_DE_LA_CARTE = new Map(CARTES.map((carte) => [carte.etape, carte.niveau]));
// ---- L'océan des notions appliquées (22 décembre 2026, MER-INTERIEURE-PRO-TECHNO.md, OCEAN-APPLIQUE-COURANT.md) ----
// « Cet océan se dessine, il ne s'ouvre aux enfants qu'île par île, au rythme de la relecture. » Ses étapes construites sont
// donc, elles aussi, « en préparation » : cachées à un enfant tant que Jérôme n'a pas validé leur île, visibles du parent.
// Le jour où Jérôme valide une île, sa clé entre dans ILES_APPLIQUEES_VALIDEES : ses étapes s'ouvrent à tous.
export const ILES_APPLIQUEES_VALIDEES = ["alternatif"];   // « Le courant qui tourne », validée par Jérôme le 22/12/2026
const ARCHIPELS_APPLIQUES = new Set(ARCHIPELS.filter((a) => MERS.find((m) => m.cle === a.mer)?.ocean === "applique").map((a) => a.cle));
const ILES_APPLIQUEES = new Set(ILES_DU_CATALOGUE.filter((ile) => ARCHIPELS_APPLIQUES.has(ile.archipel)).map((ile) => ile.cle));
/** Dit si une île (sa clé) est dans l'océan des notions appliquées. */
export const estDeLOceanApplique = (ile) => ILES_APPLIQUEES.has(ile);
const DE_L_OCEAN_APPLIQUE = CARTES.filter((carte) => ILES_APPLIQUEES.has(carte.ile) && !ILES_APPLIQUEES_VALIDEES.includes(carte.ile)).map((carte) => carte.etape);

export const ETAPES_EN_PREPARATION = [...new Set([...PARCOURS_EN_PREPARATION.flatMap(etapesDuParcours)
  .filter((id) => !MONTREES.has(id) && NIVEAU_DE_LA_CARTE.get(id) === "L"), ...DE_L_OCEAN_APPLIQUE])]
  .filter((id) => !EN_CONSTRUCTION.includes(id));
// Les étapes cachées en ce moment : aucune, tant que masquerLesEtapesEnPreparation ne le demande pas.
let CACHEES = new Set();
/**
 * Cache (ou montre) les étapes en préparation. Reçoit : true pour les cacher (un enfant qui ne les a
 * pas ouvertes), false pour les montrer (le parent, le jeu ouvert seul, ou un enfant à qui le parent
 * les a ouvertes). À appeler AVANT que les écrans ne se dessinent (App.svelte), puis à chaque lecture.
 */
export function masquerLesEtapesEnPreparation(oui) {
  CACHEES = oui ? new Set(ETAPES_EN_PREPARATION) : new Set();
}

/**
 * Dit si une étape est cachée en ce moment (une étape en préparation, pour un enfant à qui on ne l'a pas ouverte).
 * Reçoit : id, le nom d'une étape. Renvoie : true ou false.
 */
export function estCachee(id) {
  return CACHEES.has(id);
}

/**
 * Rend les étapes d'une ligne qui se jouent déjà.
 * Reçoit : ligne, une ligne de LIGNES (voir episodes.js).
 * Renvoie : la liste de ses épisodes, sans ceux qui sont en construction. Pour une île
 *           entièrement construite : tous ses épisodes.
 */
export function etapesJouables(ligne) {
  return ligne.episodes.filter((episode) => !estEnConstruction(episode.id));
}

/**
 * Corrige les états de la carte, pour les îles en chantier.
 *   1. Une étape en construction n'est jamais « ouverte ». Sans cela, traverser l'étape 4
 *      allumerait le halo orange de l'étape 5 (« tu peux y aller »), alors qu'il n'y a
 *      encore rien à jouer.
 *   2. Une étape construite s'ouvre dès que l'étape construite D'AVANT est traversée, même
 *      si des étapes en construction les séparent. Sans cela, la 7 de « Pousser, tirer »
 *      attendrait pour toujours la 6, qui n'existe pas encore. La première étape construite
 *      d'une île est ouverte d'emblée.
 * Reçoit : etats, le dictionnaire nom de l'étape -> "traverse", "ouvert" ou "envue".
 * Renvoie : un nouveau dictionnaire, corrigé.
 */
export function sansLesChantiers(etats) {
  const corriges = { ...etats };
  for (const id of [...EN_CONSTRUCTION, ...CACHEES]) {
    if (id in corriges) corriges[id] = "envue";
  }
  for (const ligne of LIGNES) {
    const construites = ETAPES_CONSTRUITES[ligne.cle];
    if (construites === undefined) continue;
    let avant = null;        // l'étape construite précédente, sur ce sentier
    for (const episode of ligne.episodes) {
      if (!construites.includes(episode.id) || CACHEES.has(episode.id)) continue;
      if (episode.id in corriges && corriges[episode.id] !== "traverse") {
        corriges[episode.id] = avant === null || corriges[avant] === "traverse" ? "ouvert" : "envue";
      }
      avant = episode.id;
    }
  }
  return corriges;
}
