/*
  « AUJOURD'HUI » : LE COMPOSITEUR DE LA JOURNÉE (18 décembre 2026, V2-C, premier pas)
  ====================================================================================
  PROCHAINE-TRANCHE.md du 18/12 à 15 h 30, partie B ; V2-PLAN-DE-REFONTE.md § 3.1. En ouvrant le jeu,
  l'enfant trouve SA JOURNÉE, composée pour lui : une découverte, un entraînement, trois révisions au plus,
  et un devoir en bas s'il y en a un. Ce module ne joue rien : il CHOISIT, à partir de ce qui existe déjà.
  L'écran est src/accueil/Aujourd-hui.svelte.

      journeeDe(enfant, { traverses, faits, comptes, maintenant, devoir, hier })
        → { decouverte, discipline, entrainement, revisions, devoir }

  LA DÉCOUVERTE : la prochaine étape non traversée du parcours de l'enfant (sa classe, PARCOURS de
  parcours.js), dans l'ordre du parcours.
    - Un enfant a deux parcours (maths, physique-chimie) : ON ALTERNE UN JOUR SUR DEUX. « hier » est ce
      que l'écran a retenu la dernière fois ({ jour, discipline }) : le même jour, on garde la même
      discipline (la journée ne change pas en route) ; un autre jour, on prend l'autre. C'est une
      alternance par jour d'ouverture : un enfant qui ne vient que le lundi et le mercredi alterne quand
      même (une parité du calendrier le laisserait toujours sur la même discipline).
    - Une étape n'est proposée que si elle se joue (elle a son écran, elle n'est ni en construction ni
      cachée aux enfants), et pas si elle se joue chez l'hôte (l'île des parenthèses).
    - ON SAUTE UNE ÉTAPE DONT LES PRÉREQUIS NE SONT PAS TRAVERSÉS : une notion que l'étape réclame
      (« avant », dans la carte des notions) doit avoir été touchée par une étape traversée. Deux
      exceptions : une notion d'un cycle ANTÉRIEUR à la classe de l'enfant (un élève de 2nde connaît le
      collège, même s'il n'en a joué aucune étape ici) ; une notion qu'aucune étape jouable ne touche (on
      ne peut pas exiger ce que le jeu n'enseigne pas). Si tout ce qui reste est sauté, on propose quand
      même la première étape restante : la journée n'est jamais vide quand il reste à découvrir.
    - Une classe sans parcours (le primaire, une classe inconnue) : la suite de la carte, la première
      étape jouable non traversée, en partant de l'île de la dernière étape ouverte.
  L'ENTRAÎNEMENT : « Ma séance » (seance.js), qui choisit elle-même ses dix exercices. Ce module la
    DÉSIGNE sur la compétence la plus fragile du moment, lue dans les comptes de l'hôte (les dix
    dernières réponses de chaque compétence) : le plus petit taux de réussite, une compétence jamais
    pratiquée comptant pour zéro, à égalité la première dans l'ordre du chapitre. Pour une classe
    d'avant la 2nde, où la séance ne s'ouvre pas (seanceConvient), l'entraînement est la porte
    « S'entraîner » des chapitres.
  LES RÉVISIONS : les cartes dues aujourd'hui (la boîte, revision/boite.js), au plus trois, dans l'ordre
    de la boîte. Moins de trois : on en montre moins ; aucune : la liste est vide, l'écran n'en dit rien.
  LE DEVOIR : passé tel quel. Pour ce premier pas, aucun compositeur de devoir côté parent : il vaut null.

  RIEN N'EST IMPOSÉ : ni score, ni verrou, ni chrono. Une journée sans révision due est une journée valide.
  Logique pure : l'heure est passée en argument. Vérifié par aujourdhui.test.js.
*/
import { PARCOURS, etapesDuParcours } from "../parcours/parcours.js";
import { ETAPES } from "../notions/etapes.js";
import { NOTIONS } from "../notions/notions.js";
import { natureDeLaNotion } from "../notions/sortes.js";
import { LIGNES, EPISODE } from "../carte/episodes.js";
import { estEnConstruction } from "../carte/chantiers.js";
import { gesteDeLEtape } from "../carte/parentheses.js";
import { cartesDuJour } from "../revision/boite.js";
import { cartesGagnees, carteDeLEtape, ILE } from "../ocean/ocean.js";
import { NATURES_DE_LA_BRIQUE } from "../ocean/brique.js";
import { seanceConvient, COMPETENCES_DE_LA_SEANCE, GABARITS_DE_LA_SEANCE } from "./seance.js";

// Combien de révisions, au plus, dans la journée.
export const REVISIONS_PAR_JOUR = 3;

// La classe telle que l'appli la donne (« 2nde ») dans la langue des parcours (« 2de »).
const CLASSE_DES_PARCOURS = { "2nde": "2de" };

// Le jour local d'une date, « 2026-12-18 » : deux instants du même jour, à l'heure de l'appareil.
export function jourLocal(date) {
  const d = new Date(date);
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

// Une étape se joue-t-elle ici, maintenant ? Elle a son écran, elle n'est ni en construction ni cachée,
// et elle ne se joue pas chez l'hôte.
export function seJoueIci(etape) {
  return EPISODE[etape] !== undefined && !estEnConstruction(etape) && gesteDeLEtape(etape) === null;
}

// Les parcours de la classe de l'enfant, dans l'ordre de PARCOURS (les maths d'abord).
export function parcoursDeLaClasse(classe) {
  const laSienne = CLASSE_DES_PARCOURS[classe] ?? classe;
  return PARCOURS.filter((p) => p.classe === laSienne);
}

// Les prérequis d'une étape : les notions que réclament les notions qu'elle touche (sans elles-mêmes).
function prerequisDe(etape) {
  const touchees = ETAPES[etape] ?? [];
  return [...new Set(touchees.flatMap((cle) => NOTIONS[cle]?.avant ?? []))].filter((cle) => !touchees.includes(cle));
}

// Les cycles, du premier au dernier ; et celui de la classe de l'enfant (le primaire et une classe
// inconnue : le cycle 3, le plus bas qu'une étape du jeu vise).
const CYCLES = ["C2", "C3", "C4", "2de", "1re", "Tle", "TleX", "U1", "U2", "U3"];
const CYCLE_DE_LA_CLASSE = { CM1: "C3", CM2: "C3", "6e": "C3", "5e": "C4", "4e": "C4", "3e": "C4", "2nde": "2de", "2de": "2de", "1re": "1re", Tle: "Tle" };
export const cycleDeLaClasse = (classe) => CYCLE_DE_LA_CLASSE[classe] ?? "C3";

// Une notion est acquise si une étape traversée la touche, si elle est d'un cycle antérieur à celui de
// l'enfant, ou si aucune étape jouable ne la touche (le jeu ne l'enseigne pas).
function notionAcquise(cle, traversees, cycle) {
  if (CYCLES.indexOf(NOTIONS[cle]?.cycle) < CYCLES.indexOf(cycle)) return true;
  if (traversees.some((t) => (ETAPES[t] ?? []).includes(cle))) return true;
  return !Object.keys(ETAPES).some((e) => ETAPES[e].includes(cle) && seJoueIci(e));
}

// La prochaine étape d'une liste ordonnée : la première non traversée qui se joue et dont les prérequis
// sont acquis ; à défaut, la première non traversée qui se joue ; null s'il n'y en a plus.
export function prochaineEtape(ordre, traverses, cycle = "C3") {
  const restantes = ordre.filter((e) => !traverses.includes(e) && seJoueIci(e));
  return restantes.find((e) => prerequisDe(e).every((cle) => notionAcquise(cle, traverses, cycle))) ?? restantes[0] ?? null;
}

// La suite de la carte, pour une classe sans parcours : les îles dans l'ordre de la carte, en partant
// de celle de la dernière étape ouverte.
function suiteDeLaCarte(traverses, dernier, cycle) {
  const depart = Math.max(0, LIGNES.findIndex((ligne) => ligne.cle === EPISODE[dernier]?.ligne));
  const lignes = [...LIGNES.slice(depart), ...LIGNES.slice(0, depart)];
  return prochaineEtape(lignes.flatMap((ligne) => ligne.episodes.map((episode) => episode.id)), traverses, cycle);
}

// Ce que l'écran montre d'une étape : son titre, son île, sa nature (objet, opération, loi, instrument).
export function descriptionDeLEtape(etape) {
  const cleDeLIle = EPISODE[etape]?.ligne ?? null;
  const ligne = LIGNES.find((l) => l.cle === cleDeLIle);
  const carte = carteDeLEtape(etape);
  const nature = natureDeLaNotion(ETAPES[etape]?.[0]);
  return {
    etape,
    titre: carte?.titre ?? EPISODE[etape]?.titre ?? etape,
    ile: cleDeLIle,
    nomDeLIle: ligne?.nom ?? ILE[cleDeLIle]?.nom ?? "",
    couleur: ILE[cleDeLIle]?.couleur ?? null,
    nature: nature ? { cle: nature, ...NATURES_DE_LA_BRIQUE[nature] } : null,
    aUneCarte: carte !== null,
  };
}

/*
  La discipline du jour, parmi celles qui ont encore une étape à proposer (dans l'ordre des parcours).
  Le même jour que « hier » : la même. Un autre jour : l'autre, si elle a de quoi proposer.
*/
export function disciplineDuJour(possibles, hier, aujourdHui) {
  if (possibles.length === 0) return null;
  if (hier && possibles.includes(hier.discipline)) {
    if (hier.jour === aujourdHui) return hier.discipline;
    return possibles.find((d) => d !== hier.discipline) ?? hier.discipline;
  }
  return possibles[0];
}

// La compétence la plus fragile de la séance, d'après les comptes de l'hôte ({ nom: { justes, sur } }).
export function competenceLaPlusFragile(comptes = {}) {
  let retenue = 0, tauxRetenu = Infinity;
  COMPETENCES_DE_LA_SEANCE.forEach((id, rang) => {
    const c = comptes[id];
    const taux = c && c.sur > 0 ? c.justes / c.sur : 0;
    if (taux < tauxRetenu) { retenue = rang; tauxRetenu = taux; }
  });
  return { competence: COMPETENCES_DE_LA_SEANCE[retenue], nom: GABARITS_DE_LA_SEANCE[retenue].nom };
}

/*
  LA JOURNÉE.
  Reçoit : enfant      : { classe } (« 2nde », « 4e »…, ou null) ;
           traverses   : les étapes traversées (la progression) ;
           faits       : le journal (pour la boîte à cartes) ;
           comptes     : les comptes de l'hôte, compétence par compétence (hote.lecture.comptes), ou {} ;
           maintenant  : l'instant présent (une Date) ;
           devoir      : le devoir posé par le parent, ou null ;
           hier        : ce que l'écran a retenu la dernière fois, { jour, discipline }, ou null ;
           dernier     : la dernière étape ouverte (pour une classe sans parcours), ou null.
  Renvoie : { decouverte, discipline, entrainement, revisions, devoir } :
           decouverte   : descriptionDeLEtape(…) de l'étape à découvrir, ou null ;
           discipline   : le champ du parcours d'où elle vient (« maths », « physique-chimie »), ou null ;
           entrainement : { sorte: "seance", competence, nom } ou { sorte: "chapitres" } ;
           revisions    : les identifiants des cartes dues, trois au plus ;
           devoir       : le devoir, tel quel.
*/
export function journeeDe(enfant, { traverses = [], faits = [], comptes = {}, maintenant, devoir = null, hier = null, dernier = null } = {}) {
  if (!(maintenant instanceof Date)) throw new TypeError("journeeDe : il faut l'instant présent, une Date, donné par celui qui appelle");
  const classe = enfant?.classe ?? null;
  const cycle = cycleDeLaClasse(classe);

  // La découverte : une étape par parcours de la classe, puis la discipline du jour.
  const parcours = parcoursDeLaClasse(classe);
  let decouverte = null, discipline = null;
  if (parcours.length > 0) {
    const candidates = parcours.map((p) => ({ champ: p.champ, etape: prochaineEtape(etapesDuParcours(p), traverses, cycle) })).filter((c) => c.etape !== null);
    discipline = disciplineDuJour(candidates.map((c) => c.champ), hier, jourLocal(maintenant));
    const choisie = candidates.find((c) => c.champ === discipline);
    if (choisie) decouverte = descriptionDeLEtape(choisie.etape);
  } else {
    const etape = suiteDeLaCarte(traverses, dernier, cycle);
    if (etape !== null) decouverte = descriptionDeLEtape(etape);
  }

  const entrainement = seanceConvient(classe) ? { sorte: "seance", ...competenceLaPlusFragile(comptes) } : { sorte: "chapitres" };
  const revisions = cartesDuJour(faits, cartesGagnees(traverses), maintenant).slice(0, REVISIONS_PAR_JOUR);
  return { decouverte, discipline, entrainement, revisions, devoir };
}
