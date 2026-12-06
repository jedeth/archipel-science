/*
  LES PARCOURS : LA TROISIÈME COUCHE
  ==================================
  Les notions (src/notions/) disent ce qu'on apprend ; les étapes (src/notions/etapes.js) disent
  ce que chacune touche ; un parcours dit DANS QUEL ORDRE les lire, pour une classe et un champ,
  à travers les îles. Le niveau d'une étape (P, C, L) n'est qu'un point de départ : un parcours
  de seconde reprend des étapes du collège quand le programme les reprend.

  Le premier parcours : la seconde en mathématiques (seconde-maths.js, 11 décembre 2026). Rien
  dans le jeu ne lit encore ces fichiers : c'est la préparation, à relire par Jérôme. Le jour où
  le jeu proposera un parcours à un enfant, c'est ici qu'il le lira.

    PARCOURS                    la liste des parcours ;
    etapesDuParcours(parcours)  ses étapes, dans l'ordre ;
    chapitreDeLEtape(parcours, etape)  le chapitre où une étape se joue, ou null ;
    classeDeLEtape(etape)       la classe que vise une étape : le cycle de sa notion principale ;
    notionsNonCouvertes(parcours)  les notions de sa classe et de son champ qu'aucune étape ne touche ;
    controlerLesParcours()      la liste des défauts, vide si tout va bien.

  Logique pure : rien ici ne touche à l'écran.
*/
import { ETAPES } from "../notions/etapes.js";
import { LISTE, NOTIONS } from "../notions/notions.js";
import { SECONDE_MATHS } from "./seconde-maths.js";

export const PARCOURS = [SECONDE_MATHS];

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

export function notionsNonCouvertes(parcours) {
  const touchees = new Set(etapesDuParcours(parcours).flatMap((etape) => ETAPES[etape] ?? []));
  return LISTE.filter((n) => n.discipline === parcours.champ && n.cycle === parcours.classe && !touchees.has(n.cle)).map((n) => n.cle);
}

export function controlerLesParcours() {
  const defauts = [];
  for (const parcours of PARCOURS) {
    const vues = new Set();
    for (const chapitre of parcours.chapitres) {
      if (!chapitre.titre || !chapitre.programme || chapitre.etapes.length === 0) defauts.push(`${parcours.cle} : un chapitre vide ou sans titre`);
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
    for (const cle of notionsNonCouvertes(parcours)) defauts.push(`${parcours.cle} : la notion ${cle} (${parcours.classe}) n'est touchée par aucune étape du parcours`);
  }
  return defauts;
}
