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
    pratiquée comptant pour zéro, à égalité la première dans l'ordre du chapitre. Jusqu'au 20 décembre,
    une classe d'avant la 2nde avait à la place la porte « S'entraîner » des chapitres (voir plus bas).
  LES RÉVISIONS : les cartes dues aujourd'hui (la boîte, revision/boite.js), au plus trois, dans l'ordre
    de la boîte. Moins de trois : on en montre moins ; aucune : la liste est vide, l'écran n'en dit rien.
  LE DEVOIR : passé tel quel. Pour ce premier pas, aucun compositeur de devoir côté parent : il vaut null.

  LA SÉANCE COMMUNE (20 décembre 2026, journal/2026-12-20-seance-commune.md). Jérôme veut le même écran
  pour ses trois enfants, une séance à leur niveau, et l'océan en liberté quand il n'y a rien de prévu :
    - LE PRIMAIRE (CP à CM2) suit les deux parcours de 6e, sans les étapes dont une notion dépasse le
      cycle 3 (aSaHauteur). Avant, il suivait la suite de la carte, qui ne regarde pas le niveau : un CM2
      recevait « Le lustre de Pise » (seconde). La suite de la carte reste pour la 1re et la Tle.
    - L'ÉTAPE DU JOUR est retenue avec la discipline (hier.decouverte) : traversée, elle reste celle du
      jour, « faite », jusqu'au lendemain (avant, la journée passait aussitôt à la suivante).
    - L'ENTRAÎNEMENT est « Ma séance » dans le programme de la classe (programmes.js) ; une classe sans
      programme n'en a pas (null). Il est fait quand une séance de ce programme est allée jusqu'au bilan
      aujourd'hui (le fait « seance-finie »).
    - LA RÉVISION est faite quand une carte a été revue aujourd'hui et qu'il n'en reste plus de due.
    - etapesDeLaSeance dit, pour l'écran, l'état des trois étapes (à faire, faite, rien), la prochaine,
      et si la séance est finie : alors l'océan est à lui.

  L'ENTRAÎNEMENT DE PHYSIQUE (22 décembre 2026, V2-E·a ; journal/2026-12-22-entrainement-physique.md).
  Une classe peut avoir plusieurs programmes (la 2nde : les vecteurs et la physique, programmes.js).
    - LE PROGRAMME DU JOUR (programmeDuJour) : celui dont une compétence est FRAGILE (moins de 80 % de
      réussite sur ses dix dernières réponses, une compétence jamais pratiquée comptant pour zéro) ; s'il
      y en a plusieurs, celui qu'on a travaillé le moins récemment (sa dernière séance finie, d'après le
      journal ; jamais, c'est le plus ancien) ; à égalité, le premier. Si aucun n'est fragile, le moins
      récent aussi : le rappel. Les jours se suivent donc en mêlant maths et physique, et une notion de
      physique fragile fait venir une séance de physique. Une séance finie aujourd'hui fixe le
      programme du jour (il reste celui du jour, « fait ») : la journée ne change pas en route.
    - LE PONT DÉCOUVERTE → ENTRAÎNEMENT (CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md § 6) : dans un programme
      « selonLesDecouvertes » (la physique), un gabarit ne se propose que si sa notion est acquise, au
      sens de la découverte (notionAcquise) : une étape traversée la touche, ou elle est d'un cycle
      antérieur à la classe (le collège, pour un élève de 2nde), ou aucune étape jouable ne l'enseigne.
      Franchir l'étape rend donc sa notion entraînable dès la séance suivante (gabaritsEntrainables).
      La carte de l'étape, elle, entrait déjà dans la boîte à réviser (cartesGagnees). Les programmes
      d'avant (vecteurs, 4e, CE2) ne sont pas filtrés : ce qu'ils proposent ne change pas.

  RIEN N'EST IMPOSÉ : ni score, ni verrou, ni chrono. Une journée sans révision due est une journée valide.
  « Faite » n'est pas une note : rien n'empêche de rouvrir une étape.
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
import { CARTE_REVISEE, SEANCE_FINIE, depuisLeDernierEffacement } from "../lib/journal.js";
import { duPlusAncienAuPlusRecent } from "../../../commun/journal.js";
import { VECTEURS, programmesDeLaClasse, programmesDuFait, GABARIT_DE_LA_SEANCE, seanceDuChapitre } from "./programmes.js";

export { SEANCE_FINIE };

// Combien de révisions, au plus, dans la journée.
export const REVISIONS_PAR_JOUR = 3;

// La classe telle que l'appli la donne (« 2nde ») dans la langue des parcours (« 2de »).
const CLASSE_DES_PARCOURS = { "2nde": "2de" };

// Le jour local d'une date, « 2026-12-18 » : deux instants du même jour, à l'heure de l'appareil.
export function jourLocal(date) {
  const d = new Date(date);
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

// Une étape se joue-t-elle ici, maintenant, en découverte ? Elle a son écran, elle n'est ni en
// construction ni cachée, et ce n'est pas une étape de l'île des parenthèses (depuis le 23/12/2026, une
// série d'entraînement de la séance, pas une découverte ; avant, elle se jouait chez l'hôte).
export function seJoueIci(etape) {
  return EPISODE[etape] !== undefined && !estEnConstruction(etape) && gesteDeLEtape(etape) === null;
}

// Les classes du primaire : elles lisent les parcours de 6e (le cycle 3), sans les étapes trop hautes.
const PRIMAIRE = new Set(["CP", "CE1", "CE2", "CM1", "CM2"]);

// Les parcours de la classe de l'enfant, dans l'ordre de PARCOURS (les maths d'abord). Le primaire n'a pas
// de parcours à lui : il prend ceux de 6e (la séance commune, 20 décembre 2026).
export function parcoursDeLaClasse(classe) {
  const laSienne = PRIMAIRE.has(classe) ? "6e" : CLASSE_DES_PARCOURS[classe] ?? classe;
  return PARCOURS.filter((p) => p.classe === laSienne);
}

// Le plus haut cycle qu'une étape peut viser pour cette classe, ou null s'il n'y a pas de plafond (à partir
// de la 6e, le parcours de la classe est déjà à sa hauteur).
const plafondDeLaClasse = (classe) => (PRIMAIRE.has(classe) ? "C3" : null);

// Les prérequis d'une étape : les notions que réclament les notions qu'elle touche (sans elles-mêmes).
function prerequisDe(etape) {
  const touchees = ETAPES[etape] ?? [];
  return [...new Set(touchees.flatMap((cle) => NOTIONS[cle]?.avant ?? []))].filter((cle) => !touchees.includes(cle));
}

// Les cycles, du premier au dernier ; et celui de la classe de l'enfant (le primaire et une classe
// inconnue : le cycle 3, le plus bas qu'une étape du jeu vise).
export const CYCLES = ["C2", "C3", "C4", "2de", "1re", "Tle", "TleX", "U1", "U2", "U3"];
const CYCLE_DE_LA_CLASSE = { CP: "C2", CE1: "C2", CE2: "C2", CM1: "C3", CM2: "C3", "6e": "C3", "5e": "C4", "4e": "C4", "3e": "C4", "2nde": "2de", "2de": "2de", "1re": "1re", Tle: "Tle" };
export const cycleDeLaClasse = (classe) => CYCLE_DE_LA_CLASSE[classe] ?? "C3";
// Les classes que l'appli connaît, de la plus jeune à la plus haute (« 2nde » et « 2de » : la même).
export const CLASSES = Object.keys(CYCLE_DE_LA_CLASSE);

// Une notion est acquise si une étape traversée la touche, si elle est d'un cycle antérieur à celui de
// l'enfant, ou si aucune étape jouable ne la touche (le jeu ne l'enseigne pas).
export function notionAcquise(cle, traversees, cycle) {
  if (CYCLES.indexOf(NOTIONS[cle]?.cycle) < CYCLES.indexOf(cycle)) return true;
  if (traversees.some((t) => (ETAPES[t] ?? []).includes(cle))) return true;
  return !Object.keys(ETAPES).some((e) => ETAPES[e].includes(cle) && seJoueIci(e));
}

// Le cycle d'une étape : le plus haut des cycles des notions qu'elle touche (« C3 », « 2de »), ou null
// si elle n'en touche aucune.
export function cycleDeLEtape(etape) {
  const cycles = (ETAPES[etape] ?? []).map((cle) => NOTIONS[cle]?.cycle).filter((c) => CYCLES.includes(c));
  return cycles.sort((a, b) => CYCLES.indexOf(b) - CYCLES.indexOf(a))[0] ?? null;
}

// Une étape est-elle à la hauteur d'un plafond (« C3 ») ? Sans plafond, toujours. Une étape qui ne touche
// aucune notion n'a pas de cycle : elle passe.
export function aSaHauteur(etape, plafond) {
  if (plafond === null || plafond === undefined) return true;
  const cycle = cycleDeLEtape(etape);
  return cycle === null || CYCLES.indexOf(cycle) <= CYCLES.indexOf(plafond);
}

// La prochaine étape d'une liste ordonnée : la première non traversée qui se joue, à la hauteur du plafond,
// et dont les prérequis sont acquis ; à défaut, la première non traversée qui se joue à cette hauteur ;
// null s'il n'y en a plus.
export function prochaineEtape(ordre, traverses, cycle = "C3", plafond = null) {
  const restantes = ordre.filter((e) => !traverses.includes(e) && seJoueIci(e) && aSaHauteur(e, plafond));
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

// Le taux de réussite d'une compétence d'après les comptes de l'hôte ({ nom: { justes, sur } }) :
// jamais pratiquée, zéro.
const tauxDe = (comptes, id) => { const c = comptes[id]; return c && c.sur > 0 ? c.justes / c.sur : 0; };

/*
  La compétence la plus fragile d'un programme (les vecteurs s'il n'est pas dit), d'après les comptes de
  l'hôte ({ nom: { justes, sur } }).
  Reçoit : les comptes, le programme, et les compétences à regarder (celles qu'on peut proposer,
           gabaritsEntrainables ; toutes s'il n'est pas dit, ou si la liste est vide).
  Renvoie : { competence, nom } : le plus petit taux ; à égalité, la première dans l'ordre.
*/
export function competenceLaPlusFragile(comptes = {}, programme = VECTEURS, ids = programme.competences) {
  const regardees = ids.length > 0 ? ids : programme.competences;
  let retenue = regardees[0], tauxRetenu = Infinity;
  for (const id of regardees) {
    const taux = tauxDe(comptes, id);
    if (taux < tauxRetenu) { retenue = id; tauxRetenu = taux; }
  }
  return { competence: retenue, nom: GABARIT_DE_LA_SEANCE[retenue].nom };
}

/*
  Les compétences qu'un programme peut proposer à cet enfant (le pont découverte → entraînement, voir
  l'en-tête).
  Reçoit : le programme, les étapes traversées, la classe de l'enfant (« 2nde »).
  Renvoie : ses compétences dont la notion est acquise, dans l'ordre du programme. Un programme qui
            n'est pas « selonLesDecouvertes » : toutes. Si aucune ne l'est : toutes aussi (on ne
            laisse jamais une séance vide).
*/
export function gabaritsEntrainables(programme, traverses = [], classe = null) {
  if (!programme.selonLesDecouvertes) return [...programme.competences];
  const cycle = cycleDeLaClasse(classe);
  const acquises = programme.competences.filter((id) => notionAcquise(GABARIT_DE_LA_SEANCE[id].notion, traverses, cycle));
  return acquises.length > 0 ? acquises : [...programme.competences];
}

/*
  Les compétences que peuvent proposer plusieurs programmes, réunies (pour « Ma séance »).
  Reçoit : les programmes (ceux d'un mélange, ou un seul), les étapes traversées, la classe.
  Renvoie : un Set d'identifiants de gabarits.
*/
export function entrainablesDe(programmes, traverses = [], classe = null) {
  return new Set(programmes.flatMap((p) => gabaritsEntrainables(p, traverses, classe)));
}

// Le seuil de fragilité : une compétence réussie à moins de 80 % (8 sur 10, la maîtrise de l'engin,
// commun/adaptatif.js : SEUIL_MAITRISE sur TAILLE_FENETRE) a besoin d'être travaillée.
export const SEUIL_FRAGILE = 0.8;

/*
  LE PROGRAMME DU JOUR, parmi ceux de la classe (voir l'en-tête).
  Reçoit : programmes : ceux de la classe (programmesDeLaClasse), dans leur ordre ;
           comptes    : les comptes de l'hôte ;
           seances    : les faits « seance-finie » lisibles depuis le dernier effacement, du plus ancien
                        au plus récent ;
           jour       : le jour local d'aujourd'hui (« 2026-12-22 ») ;
           traverses, classe : pour les compétences qu'un programme peut proposer.
  Renvoie : { programme, competence, nom, faite } ; null s'il n'y a aucun programme.
*/
export function programmeDuJour(programmes, { comptes = {}, seances = [], jour, traverses = [], classe = null } = {}) {
  if (programmes.length === 0) return null;
  // La compétence la plus fragile d'un programme, parmi celles qu'il peut proposer, et son taux.
  const fragilite = (p) => {
    const f = competenceLaPlusFragile(comptes, p, gabaritsEntrainables(p, traverses, classe));
    return { ...f, taux: tauxDe(comptes, f.competence) };
  };
  // Une séance finie aujourd'hui fixe le programme du jour : le premier de la classe qu'elle a travaillé,
  // pour la dernière séance du jour.
  const duJour = seances.filter((f) => jourLocal(f.quand) === jour);
  for (let i = duJour.length - 1; i >= 0; i--) {
    const cles = programmesDuFait(duJour[i].sur);
    const travaille = programmes.find((p) => cles.includes(p.cle));
    if (travaille) return { programme: travaille, ...fragilite(travaille), faite: true };
  }
  // Sinon : les fragiles d'abord, puis le moins récemment travaillé.
  const derniereSeance = (p) => {
    let derniere = "";
    for (const f of seances) if (programmesDuFait(f.sur).includes(p.cle) && f.quand > derniere) derniere = f.quand;
    return derniere;
  };
  const etats = programmes.map((p, rang) => ({ p, rang, ...fragilite(p), derniere: derniereSeance(p) }));
  const fragiles = etats.filter((e) => e.taux < SEUIL_FRAGILE);
  const parmi = fragiles.length > 0 ? fragiles : etats;
  // Le plus ancien d'abord (« » : jamais, avant toute date) ; à égalité, le premier de la classe.
  parmi.sort((a, b) => (a.derniere < b.derniere ? -1 : a.derniere > b.derniere ? 1 : a.rang - b.rang));
  const { p, competence, nom, taux } = parmi[0];
  return { programme: p, competence, nom, taux, faite: false };
}

// Des faits d'une sorte écrits aujourd'hui (à l'heure de l'appareil), qui vérifient une condition.
const aujourdhui = (faits, sorte, jour, condition = () => true) =>
  faits.some((f) => f?.fait === sorte && typeof f.quand === "string" && jourLocal(f.quand) === jour && condition(f));

/*
  LA JOURNÉE.
  Reçoit : enfant      : { classe, chapitres } : la classe (« 2nde », « 4e »…, ou null), et le chapitre du
                         moment réglé par le parent (23/12/2026, chapitresDuMoment, lu chez l'hôte), ou rien ;
           traverses   : les étapes traversées (la progression) ;
           faits       : le journal (pour la boîte à cartes) ;
           comptes     : les comptes de l'hôte, compétence par compétence (hote.lecture.comptes), ou {} ;
           maintenant  : l'instant présent (une Date) ;
           devoir      : le devoir posé par le parent, ou null ;
           hier        : ce que l'écran a retenu la dernière fois, { jour, discipline, decouverte? }, ou null ;
           dernier     : la dernière étape ouverte (pour une classe sans parcours), ou null.
  Renvoie : { decouverte, discipline, entrainement, revisions, revisionFaite, devoir } :
           decouverte    : descriptionDeLEtape(…) de l'étape du jour, avec « faite » (traversée), ou null ;
           discipline    : le champ du parcours d'où elle vient (« maths », « physique-chimie »), ou null ;
           entrainement  : { sorte: "seance", programme, nomDuProgramme, competence, nom, faite }, ou null
                           pour une classe sans programme ;
           revisions     : les identifiants des cartes dues, trois au plus ;
           revisionFaite : vrai si une carte a été revue aujourd'hui et qu'il n'en reste plus de due ;
           devoir        : le devoir, tel quel.
*/
export function journeeDe(enfant, { traverses = [], faits = [], comptes = {}, maintenant, devoir = null, hier = null, dernier = null } = {}) {
  if (!(maintenant instanceof Date)) throw new TypeError("journeeDe : il faut l'instant présent, une Date, donné par celui qui appelle");
  const classe = enfant?.classe ?? null;
  // LE CHAPITRE DU MOMENT (23/12/2026) : quand le parent en a choisi un, la séance du jour est la sienne
  // (7 exercices du chapitre, 3 rappels), et la découverte du jour des maths est la prochaine étape de ce
  // chapitre dans le parcours, proposée sans être imposée (rien n'empêche d'aller ailleurs).
  const duChapitre = seanceDuChapitre(classe, enfant?.chapitres ?? null);
  const cycle = cycleDeLaClasse(classe);
  const plafond = plafondDeLaClasse(classe);
  const jour = jourLocal(maintenant);
  // Ce qui dit qu'une étape est faite se lit depuis le dernier effacement : après « Repartir de zéro »
  // dans la journée, la révision ou la séance du matin ne comptent plus (trouvé par pre-version.py).
  const faitsDuParcours = depuisLeDernierEffacement(faits.filter((f) => f && typeof f.quand === "string").sort(duPlusAncienAuPlusRecent));

  // La découverte. L'étape retenue aujourd'hui, si elle se joue encore et reste à sa hauteur : elle est
  // celle du jour, traversée ou non. Sinon, une étape par parcours de la classe, puis la discipline du jour.
  const parcours = parcoursDeLaClasse(classe);
  let decouverte = null, discipline = null;
  const retenue = hier?.jour === jour && typeof hier.decouverte === "string" && seJoueIci(hier.decouverte) && aSaHauteur(hier.decouverte, plafond) ? hier.decouverte : null;
  if (retenue !== null) {
    decouverte = descriptionDeLEtape(retenue);
    discipline = hier.discipline ?? null;
  } else if (parcours.length > 0) {
    // Le chapitre du parcours que suit le chapitre du moment, s'il y en a un et s'il reste une étape à y faire.
    const duMoment = (p) => {
      const ch = duChapitre !== null ? p.chapitres?.find((c) => c.titre === duChapitre.chapitre.titreDuParcours) : null;
      return ch ? prochaineEtape(ch.etapes, traverses, cycle, plafond) : null;
    };
    const candidates = parcours.map((p) => ({ champ: p.champ, etape: duMoment(p) ?? prochaineEtape(etapesDuParcours(p), traverses, cycle, plafond) })).filter((c) => c.etape !== null);
    discipline = disciplineDuJour(candidates.map((c) => c.champ), hier, jour);
    const choisie = candidates.find((c) => c.champ === discipline);
    if (choisie) decouverte = descriptionDeLEtape(choisie.etape);
  } else {
    const etape = suiteDeLaCarte(traverses, dernier, cycle);
    if (etape !== null) decouverte = descriptionDeLEtape(etape);
  }
  if (decouverte !== null) decouverte = { ...decouverte, faite: traverses.includes(decouverte.etape) };

  // L'entraînement : « Ma séance » dans le programme du jour (entrainementDuJour, juste en dessous).
  const entrainement = entrainementDuJour(enfant, { traverses, faits: faitsDuParcours, comptes, maintenant });

  const revisions = cartesDuJour(faits, cartesGagnees(traverses), maintenant).slice(0, REVISIONS_PAR_JOUR);
  const revisionFaite = revisions.length === 0 && aujourdhui(faitsDuParcours, CARTE_REVISEE, jour);
  return { decouverte, discipline, entrainement, revisions, revisionFaite, devoir };
}

/*
  L'ENTRAÎNEMENT DU JOUR : « Ma séance » dans le programme du jour, parmi ceux de la classe (ou le chapitre
  du moment, quand le parent en a choisi un). Sorti de journeeDe le 25/12/2026 (« Les derniers fils de la
  V2 », § 1) : la carte « Ma séance » des portes le lit aussi, et dit donc ce qu'« Aujourd'hui » dit pour la
  même classe. Une seule source pour les deux écrans.
  Reçoit : enfant : { classe, chapitres }, comme journeeDe ; traverses, faits (le journal), comptes (ceux de
           l'hôte), maintenant (une Date).
  Renvoie : { sorte: "seance", programme, nomDuProgramme, competence, nom, faite }, ou null pour une classe
            sans programme.
*/
export function entrainementDuJour(enfant, { traverses = [], faits = [], comptes = {}, maintenant } = {}) {
  if (!(maintenant instanceof Date)) throw new TypeError("entrainementDuJour : il faut l'instant présent, une Date");
  const classe = enfant?.classe ?? null;
  const duChapitre = seanceDuChapitre(classe, enfant?.chapitres ?? null);
  // Les séances finies, lues depuis le dernier effacement (comme dans journeeDe).
  const lisibles = depuisLeDernierEffacement(faits.filter((f) => f && typeof f.quand === "string").sort(duPlusAncienAuPlusRecent));
  const seances = lisibles.filter((f) => f.fait === SEANCE_FINIE && typeof f.sur === "string");
  const choisi = programmeDuJour(duChapitre !== null ? [duChapitre] : programmesDeLaClasse(classe), { comptes, seances, jour: jourLocal(maintenant), traverses, classe });
  return choisi === null ? null : {
    sorte: "seance",
    programme: choisi.programme.cle,
    nomDuProgramme: choisi.programme.nom,
    competence: choisi.competence,
    nom: choisi.nom,
    faite: choisi.faite,
  };
}

/*
  LES TROIS ÉTAPES DE LA SÉANCE, pour l'écran (la séance commune, 20 décembre 2026).
  Reçoit : une journée (journeeDe).
  Renvoie : { etapes, prochaine, finie } :
           etapes    : [{ cle, etat }] pour « decouvrir », « entrainer », « revoir », dans cet ordre ;
                       etat vaut « a-faire », « faite » ou « rien » (rien à proposer : il ne compte pas) ;
           prochaine : la clé de la première étape à faire, ou null ;
           finie     : vrai quand il ne reste rien à faire (tout est fait, ou rien n'était prévu) :
                       alors l'océan est à lui.
*/
export function etapesDeLaSeance(journee) {
  const etat = (presente, faite) => (!presente ? "rien" : faite ? "faite" : "a-faire");
  const etapes = [
    { cle: "decouvrir", etat: etat(journee.decouverte !== null, journee.decouverte?.faite === true) },
    { cle: "entrainer", etat: etat(journee.entrainement !== null, journee.entrainement?.faite === true) },
    { cle: "revoir", etat: journee.revisions.length > 0 ? "a-faire" : journee.revisionFaite ? "faite" : "rien" },
  ];
  const prochaine = etapes.find((e) => e.etat === "a-faire")?.cle ?? null;
  return { etapes, prochaine, finie: prochaine === null };
}
