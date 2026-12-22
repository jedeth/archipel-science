/*
  LES PARCOURS : LA TROISIÈME COUCHE
  ==================================
  Les notions (src/notions/) disent ce qu'on apprend ; les étapes (src/notions/etapes.js) disent
  ce que chacune touche ; un parcours dit DANS QUEL ORDRE les lire, pour une classe et un champ,
  à travers les îles. Le niveau d'une étape (P, C, L) n'est qu'un point de départ : un parcours
  de seconde reprend des étapes du collège quand le programme les reprend.

  Le premier parcours : la seconde en mathématiques (seconde-maths.js, 11 décembre 2026) ; le
  deuxième : la seconde en physique-chimie (seconde-physique-chimie.js, 12 décembre), deux
  disciplines pour un seul programme (« disciplines »). Rien dans le jeu ne lit encore ces
  fichiers : c'est la préparation, à relire par Jérôme. Le jour où le jeu proposera un parcours à
  un enfant, c'est ici qu'il le lira.

  Depuis le 12 décembre, chaque chapitre porte aussi sa conception en détail : « histoire », une
  anecdote d'histoire des sciences datée qui porte un calcul ou une idée, et « refs », les univers
  de culture populaire en réserve pour ses cartes (voir seconde-physique-chimie.js, en tête).

  Le 14 décembre, les deux premiers parcours du collège : la 4e en mathématiques
  (quatrieme-maths.js) et en physique-chimie (quatrieme-physique-chimie.js). La carte range le
  collège par cycle (C4 couvre la 5e, la 4e et la 3e) : un parcours d'une année du collège écrit
  donc sa promesse lui-même, dans « notions » (notionsPromises). La même nuit, ceux de 3e
  (troisieme-maths.js, troisieme-physique-chimie.js), puis ceux de 5e (cinquieme-maths.js,
  cinquieme-physique-chimie.js), sur le même modèle. Le 15 décembre au matin, celui de 6e en
  mathématiques (sixieme-maths.js), d'après le programme du cycle 3 de 2025, puis celui de 6e en
  physique-chimie (sixieme-physique-chimie.js), la part « Matière, mouvement, énergie, information »
  des sciences et technologie.

    PARCOURS                    la liste des parcours ;
    etapesDuParcours(parcours)  ses étapes, dans l'ordre ;
    chapitreDeLEtape(parcours, etape)  le chapitre où une étape se joue, ou null ;
    classeDeLEtape(etape)       la classe que vise une étape : le cycle de sa notion principale ;
    disciplinesDuParcours(parcours)  ses disciplines : « disciplines » si le champ en réunit plusieurs, sinon le champ ;
    notionsPromises(parcours)   ce qu'il promet : sa liste « notions » s'il en a une, sinon les notions
                                de sa classe et de ses disciplines ;
    notionsNonCouvertes(parcours)  les notions promises qu'aucune étape ne touche, talons exceptés ;
    trousDuParcours(parcours)   les talons promis : les trous à combler ;
    controlerLesParcours()      la liste des défauts, vide si tout va bien.

  Logique pure : rien ici ne touche à l'écran.
*/
import { ETAPES } from "../notions/etapes.js";
import { LISTE, NOTIONS } from "../notions/notions.js";
import { MERS, ARCHIPELS, ILES as ILES_DU_CATALOGUE } from "../ocean/catalogue.js";
import { SECONDE_MATHS } from "./seconde-maths.js";
import { SECONDE_PHYSIQUE_CHIMIE } from "./seconde-physique-chimie.js";
import { QUATRIEME_MATHS } from "./quatrieme-maths.js";
import { QUATRIEME_PHYSIQUE_CHIMIE } from "./quatrieme-physique-chimie.js";
import { TROISIEME_MATHS } from "./troisieme-maths.js";
import { TROISIEME_PHYSIQUE_CHIMIE } from "./troisieme-physique-chimie.js";
import { CINQUIEME_MATHS } from "./cinquieme-maths.js";
import { CINQUIEME_PHYSIQUE_CHIMIE } from "./cinquieme-physique-chimie.js";
import { SIXIEME_MATHS } from "./sixieme-maths.js";
import { PREMIERE_MATHS } from "./premiere-maths.js";
import { PREMIERE_PHYSIQUE_CHIMIE } from "./premiere-physique-chimie.js";
import { SIXIEME_PHYSIQUE_CHIMIE } from "./sixieme-physique-chimie.js";

export const PARCOURS = [SECONDE_MATHS, SECONDE_PHYSIQUE_CHIMIE, QUATRIEME_MATHS, QUATRIEME_PHYSIQUE_CHIMIE, TROISIEME_MATHS, TROISIEME_PHYSIQUE_CHIMIE, CINQUIEME_MATHS, CINQUIEME_PHYSIQUE_CHIMIE, SIXIEME_MATHS, SIXIEME_PHYSIQUE_CHIMIE];
// Les parcours en préparation (16 décembre 2026, PREMIERE.md) : contrôlés par les essais comme les
// autres, mais le jeu ne les lit pas encore (ni la page des chapitres, ni les lanternes). Ils passent
// dans PARCOURS sur décision de Jérôme, quand assez d'étapes de première se jouent.
export const PARCOURS_EN_PREPARATION = [PREMIERE_MATHS, PREMIERE_PHYSIQUE_CHIMIE];

// L'île d'une étape, d'après son nom : « tresor11 » vient de « tresor », « m3 » de la mesure.
// Les premières îles n'écrivent pas leur clé dans le nom de leurs étapes.
const PREMIERES_ILES = { ep: "ressort", c: "eau", m: "mesure", v: "vague", x: "labo", p: "parentheses", a: "analytique", b: "analytique" };
export function ileDeLEtape(etape) {
  const lettres = etape.replace(/\d.*$/, "");
  return PREMIERES_ILES[lettres] ?? lettres;
}

export function etapesDuParcours(parcours) {
  return parcours.chapitres.flatMap((chapitre) => chapitre.etapes);
}

export function chapitreDeLEtape(parcours, etape) {
  return parcours.chapitres.find((chapitre) => chapitre.etapes.includes(etape)) ?? null;
}

export function classeDeLEtape(etape) {
  const principale = NOTIONS[(ETAPES[etape] ?? [])[0]];
  return principale ? principale.cycle : null;
}

export function disciplinesDuParcours(parcours) {
  return parcours.disciplines ?? [parcours.champ];
}

/*
  Ce que le parcours promet. Une classe du lycée est un cycle de la carte des notions (« 2de ») :
  son parcours promet toutes les notions de ce cycle et de ses disciplines. Une année du collège
  n'en est pas un (C4 couvre la 5e, la 4e et la 3e) : son parcours écrit sa promesse dans
  « notions », d'après les repères annuels du programme (14 décembre 2026).
  Reçoit : un parcours. Renvoie : les notions promises, talons compris, dans l'ordre de la carte.
*/
// L'OCÉAN DES NOTIONS APPLIQUÉES (22 décembre 2026) : une notion que seules ses îles jouent est une notion des métiers (le pro,
// la techno, le BTS). Un parcours de la voie générale ne la promet pas : valeur-efficace est « 1re », mais de la première STI2D
// et du bac pro, pas de la première générale. Une notion qui n'a aucune étape (un talon) reste promise comme avant.
const ARCHIPELS_APPLIQUES = new Set(ARCHIPELS.filter((a) => MERS.find((m) => m.cle === a.mer)?.ocean === "applique").map((a) => a.cle));
const ILES_APPLIQUEES = new Set(ILES_DU_CATALOGUE.filter((ile) => ARCHIPELS_APPLIQUES.has(ile.archipel)).map((ile) => ile.cle));
const ETAPES_DE = {};
for (const [etape, notions] of Object.entries(ETAPES)) for (const cle of notions) (ETAPES_DE[cle] ??= []).push(etape);
export function estDesMetiersSeulement(cle) {
  const etapes = ETAPES_DE[cle] ?? [];
  return etapes.length > 0 && etapes.every((etape) => ILES_APPLIQUEES.has(ileDeLEtape(etape)));
}

export function notionsPromises(parcours) {
  if (Array.isArray(parcours.notions)) {
    const promises = new Set(parcours.notions);
    return LISTE.filter((n) => promises.has(n.cle));
  }
  const disciplines = disciplinesDuParcours(parcours);
  return LISTE.filter((n) => disciplines.includes(n.discipline) && n.cycle === parcours.classe && !estDesMetiersSeulement(n.cle));
}

/*
  Les notions que le parcours promet et ne tient pas encore.
  Reçoit : un parcours. Renvoie : les clés des notions promises qu'aucune étape du parcours ne
  touche. Les talons (src/notions/talons.js) n'en sont pas : ils n'ont pas d'étape par
  définition, et la promesse « toute notion de seconde est jouée » les excepte (décision de
  Jérôme du 11/12/2026). Ils sont listés à part par trousDuParcours.
*/
export function notionsNonCouvertes(parcours) {
  const touchees = new Set(etapesDuParcours(parcours).flatMap((etape) => ETAPES[etape] ?? []));
  return notionsPromises(parcours).filter((n) => !n.talon && !touchees.has(n.cle)).map((n) => n.cle);
}

/*
  Les trous du parcours : ce que le programme demande et que la carte n'a pas encore de quoi
  jouer. Reçoit : un parcours. Renvoie : les clés des talons promis, dans l'ordre de la carte.
  C'est la liste des étapes à imaginer un jour.
*/
export function trousDuParcours(parcours) {
  return notionsPromises(parcours).filter((n) => n.talon).map((n) => n.cle);
}

// Les quatre univers que Jérôme a écartés le 5 décembre 2026 (journal § 9) : jamais dans une ref.
const ECARTEES = ["hunger games", "phinéas", "gravity falls", "tour de france", "f1", "panini"];

export function controlerLesParcours(liste = [...PARCOURS, ...PARCOURS_EN_PREPARATION]) {
  const defauts = [];
  for (const parcours of liste) {
    const vues = new Set();
    for (const chapitre of parcours.chapitres) {
      if (!chapitre.titre || !chapitre.programme || chapitre.etapes.length === 0) defauts.push(`${parcours.cle} : un chapitre vide ou sans titre`);
      // La conception en détail : une anecdote datée (un nombre, au moins), des refs sobres.
      if (typeof chapitre.histoire !== "string" || chapitre.histoire.length < 80 || chapitre.histoire.length > 420 || !/\d/.test(chapitre.histoire))
        defauts.push(`${parcours.cle} : le chapitre « ${chapitre.titre} » n'a pas d'anecdote d'histoire des sciences datée`);
      if (!Array.isArray(chapitre.refs) || chapitre.refs.length === 0 || chapitre.refs.length > 3 || chapitre.refs.some((r) => typeof r !== "string" || r.length < 10 || r.length > 140))
        defauts.push(`${parcours.cle} : le chapitre « ${chapitre.titre} » n'a pas ses refs en réserve (une à trois)`);
      for (const r of chapitre.refs ?? []) if (ECARTEES.some((u) => r.toLowerCase().includes(u))) defauts.push(`${parcours.cle} : la ref « ${r} » est d'un univers que Jérôme a écarté`);
      for (const etape of chapitre.etapes) {
        if (!ETAPES[etape]) defauts.push(`${parcours.cle} : l'étape ${etape} n'est pas sur la carte du jeu`);
        if (vues.has(etape)) defauts.push(`${parcours.cle} : l'étape ${etape} est citée deux fois`);
        vues.add(etape);
      }
    }
    for (const route of parcours.routes) {
      const [a, b] = route.entre;
      if (!ETAPES[a] || !ETAPES[b]) defauts.push(`${parcours.cle} : la route ${a} – ${b} mène hors de la carte`);
      else if (ileDeLEtape(a) === ileDeLEtape(b)) defauts.push(`${parcours.cle} : la route ${a} – ${b} reste sur la même île`);
      if (!vues.has(a) && !vues.has(b)) defauts.push(`${parcours.cle} : la route ${a} – ${b} ne part d'aucune étape du parcours`);
      if (typeof route.phrase !== "string" || route.phrase.length < 20 || route.phrase.length > 220) defauts.push(`${parcours.cle} : la phrase de la route ${a} – ${b} est trop courte ou trop longue`);
    }
    // La promesse écrite à la main (les années du collège) : des notions de la carte, chacune une fois.
    for (const cle of parcours.notions ?? []) if (!NOTIONS[cle]) defauts.push(`${parcours.cle} : la notion promise ${cle} n'est pas sur la carte des notions`);
    if (parcours.notions && new Set(parcours.notions).size !== parcours.notions.length) defauts.push(`${parcours.cle} : une notion est promise deux fois`);
    for (const cle of notionsNonCouvertes(parcours)) defauts.push(`${parcours.cle} : la notion ${cle} (${parcours.classe}) n'est touchée par aucune étape du parcours`);
  }
  return defauts;
}
