/*
  LA CARTE DES NOTIONS
  ====================
  Ce fichier rassemble les notions des quatre disciplines (maths.js, physique.js, chimie.js,
  informatique.js), les ponts entre elles (ponts.js) et ce que chaque étape du jeu touche
  (etapes.js). Il offre les quelques fonctions dont le jeu et les outils ont besoin :

    NOTIONS                   toutes les notions, par clé ;
    notionsDeLEtape(etape)    les notions qu'une étape touche ;
    etapesDeLaNotion(cle)     les étapes qui touchent une notion ;
    voisinesDeLEtape(etape)   les étapes qui partagent au moins une notion avec elle : ce sont
                              les liens entre étapes, DÉDUITS, qu'on n'écrit plus à la main
                              (décision du 4 décembre 2026, COLLEGE-ET-LYCEE.md § 6) ;
    avantTout(cle)            toutes les notions à avoir rencontrées avant, de proche en proche ;
    pontsDeLaNotion(cle)      les ponts qui partent d'une notion ;
    controler()               la liste des défauts de la carte, vide si tout va bien ;
    avertir()                 la liste des avertissements : ce qui n'est pas un défaut, mais
                              qu'il faut voir (les inversions de niveau, 11/12/2026).
  Chaque notion porte sa SORTE de brique (objet, operation, loi, instrument), lue dans la table
  à part sortes.js (phase 0 de CARTOGRAPHIE-BRIQUES-ET-ASSISTANT.md, décidée le 11/12/2026).
  Les TALONS (talons.js) sont des notions des programmes qui n'ont pas encore d'étape : ils
  entrent dans la carte avec `talon: true`, et le contrôle leur applique leurs propres règles.

  Logique pure : rien ici ne touche à l'écran ni au disque. Vérifié par notions.test.js.
  Le document de référence est NOTIONS.md, à la racine du dépôt.
*/
import { DISCIPLINES, DOMAINES, CYCLES, ANNEAU_DU_CYCLE } from "./vocabulaire.js";
import { MATHS } from "./maths.js";
import { PHYSIQUE } from "./physique.js";
import { CHIMIE } from "./chimie.js";
import { INFORMATIQUE } from "./informatique.js";
import { PONTS } from "./ponts.js";
import { ETAPES } from "./etapes.js";
import { ETAPES_EN_BRUME } from "./etapes-en-brume.js";
import { SORTES, SORTE_DE } from "./sortes.js";
import { TALONS_MATHS, TALONS_PHYSIQUE, TALONS_CHIMIE } from "./talons.js";
import { NOMS_COURTS } from "./noms-courts.js";

// Les lignes des quatre fichiers, avec leur discipline ; puis celles des talons (talons.js),
// avec un troisième élément, vrai : ce sont des talons.
const LIGNES = [
  ...MATHS.map((l) => ["maths", l]),
  ...PHYSIQUE.map((l) => ["physique", l]),
  ...CHIMIE.map((l) => ["chimie", l]),
  ...INFORMATIQUE.map((l) => ["info", l]),
  ...TALONS_MATHS.map((l) => ["maths", l, true]),
  ...TALONS_PHYSIQUE.map((l) => ["physique", l, true]),
  ...TALONS_CHIMIE.map((l) => ["chimie", l, true]),
];

// Le fichier où vit chaque discipline : un talon qui reçoit son étape y déménage.
const FICHIER_DE_LA_DISCIPLINE = { maths: "maths.js", physique: "physique.js", chimie: "chimie.js", info: "informatique.js" };

/*
  Fabrique une notion à partir d'une ligne [clé, nom, domaine, cycle, avant].
  Reçoit : la discipline, la ligne, et vrai si la ligne vient de talons.js.
  Renvoie : { cle, nom, discipline, domaine, cycle, anneau, avant, sorte, talon, court? }. La sorte
  (objet, operation, loi ou instrument) vient de la table à part sortes.js ; `talon` est vrai
  pour une notion des programmes qui n'a pas encore d'étape (décisions du 11/12/2026). `court`,
  facultatif, est le nom qu'écrit un tenon de brique quand le nom est trop long
  (noms-courts.js, 16/12/2026) ; absent de la notion s'il n'y en a pas.
*/
function fabriquer(discipline, [cle, nom, domaine, cycle, avant = []], talon = false) {
  const notion = { cle, nom, discipline, domaine, cycle, anneau: ANNEAU_DU_CYCLE[cycle], avant, sorte: SORTE_DE[cle], talon };
  if (NOMS_COURTS[cle] !== undefined) notion.court = NOMS_COURTS[cle];
  return notion;
}

// Toutes les notions, dans l'ordre des fichiers (les talons à la fin), et par clé.
export const LISTE = LIGNES.map(([d, l, talon]) => fabriquer(d, l, talon));
export const NOTIONS = Object.fromEntries(LISTE.map((n) => [n.cle, n]));

// Une notion par sa clé, ou undefined.
export const notion = (cle) => NOTIONS[cle];

// Les notions qu'une étape du jeu touche (clé de l'étape : « air1 », « ep2 »…). Vide si
// l'étape est inconnue.
export const notionsDeLEtape = (etape) => (ETAPES[etape] ?? []).map(notion).filter(Boolean);

// Les étapes qui touchent une notion, dans l'ordre d'etapes.js. Avec « brume: true », on
// ajoute celles des îles encore dans la brume (etapes-en-brume.js), après.
export const etapesDeLaNotion = (cle, { brume = false } = {}) =>
  [...Object.entries(ETAPES), ...(brume ? Object.entries(ETAPES_EN_BRUME) : [])]
    .filter(([, notions]) => notions.includes(cle)).map(([etape]) => etape);

/*
  Les étapes voisines d'une étape, déduites de la carte, avec la raison de chaque lien.
  Renvoie : [{ etape, liens: [{ type, notion, autre }], poids }], les plus proches d'abord.
  Trois sortes de liens, de la plus forte à la plus faible :
    "meme"   les deux étapes touchent la même notion (autre = notion) ;
    "apres"  une notion de celle-ci est à rencontrer avant une notion de l'autre : l'autre
             étape est une suite ;
    "avant"  l'inverse : l'autre étape prépare celle-ci ;
    "pont"   un pont relie une notion de chacune.
  Le poids additionne les liens (même 3, avant ou après 2, pont 1) ; à poids égal, l'ordre
  d'etapes.js. C'est avec ça que le jeu dessinera les liens entre îles, sans les écrire.
*/
export function voisinesDeLEtape(etape) {
  const miennes = ETAPES[etape] ?? [];
  const POIDS = { meme: 3, apres: 2, avant: 2, pont: 1 };
  const voisines = [];
  for (const [autre, notions] of Object.entries(ETAPES)) {
    if (autre === etape) continue;
    const liens = [];
    for (const m of miennes) {
      for (const o of notions) {
        if (m === o) liens.push({ type: "meme", notion: m, autre: o });
        else if (NOTIONS[o]?.avant.includes(m)) liens.push({ type: "apres", notion: m, autre: o });
        else if (NOTIONS[m]?.avant.includes(o)) liens.push({ type: "avant", notion: m, autre: o });
        else if (PONTS.some(([a, b]) => (a === m && b === o) || (a === o && b === m))) liens.push({ type: "pont", notion: m, autre: o });
      }
    }
    if (liens.length > 0) voisines.push({ etape: autre, liens, poids: liens.reduce((s, l) => s + POIDS[l.type], 0) });
  }
  return voisines.sort((a, b) => b.poids - a.poids);
}

/*
  Toutes les notions à avoir rencontrées avant une notion, de proche en proche (les
  « avant » de ses « avant », et ainsi de suite). Renvoie leurs clés, sans doublon, les plus
  proches d'abord. Ne boucle jamais, même si la carte avait un cycle : controler() le dirait.
*/
export function avantTout(cle) {
  const vues = new Set();
  const file = [...(NOTIONS[cle]?.avant ?? [])];
  while (file.length > 0) {
    const c = file.shift();
    if (vues.has(c) || !NOTIONS[c]) continue;
    vues.add(c);
    file.push(...NOTIONS[c].avant);
  }
  return [...vues];
}

// Les ponts qui touchent une notion : [{ autre, phrase }].
export const pontsDeLaNotion = (cle) =>
  PONTS.filter(([a, b]) => a === cle || b === cle).map(([a, b, phrase]) => ({ autre: a === cle ? b : a, phrase }));

/*
  Contrôle la carte entière et renvoie la liste des défauts, en français, vide si tout va
  bien. C'est ce que le test lance, et ce que l'outil affiche.
*/
export function controler() {
  const defauts = [];
  const cycles = new Set(CYCLES.map((c) => c.cle));

  // Les clés : une forme stricte, jamais deux fois.
  const vues = new Set();
  for (const [, [cle]] of LIGNES) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(cle)) defauts.push(`clé mal formée : « ${cle} »`);
    if (vues.has(cle)) defauts.push(`clé écrite deux fois : « ${cle} »`);
    vues.add(cle);
  }

  // Chaque notion : un nom, un domaine et un cycle du vocabulaire, des « avant » connus.
  for (const n of LISTE) {
    if (!n.nom || n.nom.length > 120) defauts.push(`${n.cle} : nom vide ou trop long`);
    if (!DISCIPLINES[n.discipline]) defauts.push(`${n.cle} : discipline inconnue « ${n.discipline} »`);
    else if (!DOMAINES[n.discipline][n.domaine]) defauts.push(`${n.cle} : domaine inconnu « ${n.domaine} » en ${n.discipline}`);
    if (!cycles.has(n.cycle)) defauts.push(`${n.cle} : cycle inconnu « ${n.cycle} »`);
    if (n.avant.length > 3) defauts.push(`${n.cle} : plus de trois « avant »`);
    for (const a of n.avant) {
      if (!NOTIONS[a]) defauts.push(`${n.cle} : « avant » inconnu « ${a} »`);
      else if (a === n.cle) defauts.push(`${n.cle} : se cite elle-même en « avant »`);
    }
  }

  // Chaque notion a sa sorte dans sortes.js, l'une des quatre permises ; et sortes.js ne range
  // aucune clé que la carte ne connaît pas (une faute de frappe s'y verrait). On lit la table
  // elle-même, pas le champ `sorte` posé à la fabrication, pour qu'un essai puisse l'abîmer.
  for (const n of LISTE) {
    const sorte = SORTE_DE[n.cle];
    if (sorte === undefined) defauts.push(`${n.cle} : aucune sorte dans sortes.js`);
    else if (!SORTES.includes(sorte)) defauts.push(`${n.cle} : sorte inconnue « ${sorte} »`);
  }
  for (const cle of Object.keys(SORTE_DE)) if (!NOTIONS[cle]) defauts.push(`sortes.js : clé inconnue « ${cle} »`);

  // Les noms courts (noms-courts.js) : une notion connue, un nom de 32 signes au plus, non vide.
  for (const [cle, court] of Object.entries(NOMS_COURTS)) {
    if (!NOTIONS[cle]) defauts.push(`noms-courts.js : clé inconnue « ${cle} »`);
    if (typeof court !== "string" || court.trim() === "" || [...court].length > 32) defauts.push(`noms-courts.js : ${cle} : nom court vide ou plus long que 32 signes`);
  }

  // Pas de cycle dans les « avant » : on ne peut pas avoir à connaître A avant B et B avant A.
  const etat = {};   // clé → 1 en cours de visite, 2 visitée
  const visiter = (cle, chemin) => {
    if (etat[cle] === 2) return;
    if (etat[cle] === 1) { defauts.push(`boucle dans les « avant » : ${[...chemin, cle].join(" → ")}`); return; }
    etat[cle] = 1;
    for (const a of NOTIONS[cle]?.avant ?? []) if (NOTIONS[a]) visiter(a, [...chemin, cle]);
    etat[cle] = 2;
  };
  for (const n of LISTE) visiter(n.cle, []);

  // Les ponts : deux notions connues, distinctes, de disciplines ou de domaines différents,
  // une phrase, jamais le même pont deux fois.
  const pontsVus = new Set();
  for (const [a, b, phrase] of PONTS) {
    if (!NOTIONS[a] || !NOTIONS[b]) { defauts.push(`pont vers une notion inconnue : ${a} — ${b}`); continue; }
    if (a === b) defauts.push(`pont d'une notion vers elle-même : ${a}`);
    if (NOTIONS[a].discipline === NOTIONS[b].discipline && NOTIONS[a].domaine === NOTIONS[b].domaine)
      defauts.push(`pont dans un même domaine, inutile : ${a} — ${b}`);
    if (typeof phrase !== "string" || phrase.length < 20 || phrase.length > 220) defauts.push(`pont ${a} — ${b} : phrase absente, trop courte ou trop longue`);
    const paire = [a, b].sort().join(" ");
    if (pontsVus.has(paire)) defauts.push(`pont écrit deux fois : ${a} — ${b}`);
    pontsVus.add(paire);
  }

  // Les étapes, sur la carte ou dans la brume : des notions connues, une à quatre, jamais
  // deux fois la même, et jamais une étape écrite dans les deux fichiers.
  for (const etape of Object.keys(ETAPES_EN_BRUME)) if (ETAPES[etape]) defauts.push(`${etape} : écrite sur la carte et dans la brume`);
  for (const [etape, notions] of [...Object.entries(ETAPES), ...Object.entries(ETAPES_EN_BRUME)]) {
    if (!Array.isArray(notions) || notions.length === 0) defauts.push(`${etape} : aucune notion`);
    else if (notions.length > 4) defauts.push(`${etape} : plus de quatre notions`);
    if (new Set(notions).size !== notions.length) defauts.push(`${etape} : une notion citée deux fois`);
    for (const c of notions) if (!NOTIONS[c]) defauts.push(`${etape} : notion inconnue « ${c} »`);
  }

  // Les anneaux 1 et 2 sont accrochés à l'océan : chaque notion y est touchée par une étape,
  // sur la carte ou dans la brume. Trois exceptions : le socle (cycle 2, le jeu commence
  // après), l'anneau 3, qui est un horizon et peut attendre ses étapes, et les talons, qui
  // attendent la leur par définition (décision du 11/12/2026).
  const touchees = new Set([...Object.values(ETAPES), ...Object.values(ETAPES_EN_BRUME)].flat());
  for (const n of LISTE) {
    if (n.anneau <= 2 && n.cycle !== "C2" && !n.talon && !touchees.has(n.cle)) defauts.push(`${n.cle} (${n.cycle}) : aucune étape de l'océan ne la touche`);
  }

  // Un talon n'est jamais montré à un enfant : si une étape de la carte du jeu le touche, il
  // n'est plus un talon, et sa ligne doit quitter talons.js pour le fichier de sa discipline.
  // (Une étape encore dans la brume peut le toucher : elle n'est pas jouable.)
  for (const [etape, notions] of Object.entries(ETAPES)) {
    if (!Array.isArray(notions)) continue;
    for (const c of notions) {
      const n = NOTIONS[c];
      if (n?.talon) defauts.push(`${c} : talon touché par l'étape ${etape} de la carte : déplacer sa ligne de talons.js dans ${FICHIER_DE_LA_DISCIPLINE[n.discipline]}`);
    }
  }

  return defauts;
}

/*
  Les avertissements de la carte : ce qui n'est pas un défaut, mais qu'il faut voir.
  Une seule sorte pour l'instant, les INVERSIONS DE NIVEAU : une notion qui suppose (« avant »)
  une notion d'un cycle plus avancé qu'elle, dans l'ordre de CYCLES (vocabulaire.js). Exemple :
  la température (C2) suppose les nombres négatifs (C3), à cause de −5 °C.
  Ce n'est pas un défaut : le cycle vise le programme, il ne ferme rien (NOTIONS.md § 3). Mais
  l'idée « le niveau, c'est l'endroit où l'on coupe » (CARTOGRAPHIE-BRIQUES-ET-ASSISTANT.md)
  les rend gênantes. Décision de Jérôme du 11/12/2026 : les voir toutes, ne pas en laisser
  entrer de nouvelle sans le savoir (notions.test.js connaît la liste exacte), et les corriger
  au fil de la phase 3 (les liens), chacune avec lui.
  Renvoie : ["clé (cycle) suppose clé (cycle)", …], dans l'ordre de la carte, talons compris.
*/
export function avertir() {
  const rang = Object.fromEntries(CYCLES.map((c, i) => [c.cle, i]));   // C2 → 0, C3 → 1, …, U3 → 9
  const avertissements = [];
  for (const n of LISTE) {
    for (const a of n.avant) {
      const prealable = NOTIONS[a];
      if (prealable && rang[prealable.cycle] > rang[n.cycle]) avertissements.push(`${n.cle} (${n.cycle}) suppose ${a} (${prealable.cycle})`);
    }
  }
  return avertissements;
}
