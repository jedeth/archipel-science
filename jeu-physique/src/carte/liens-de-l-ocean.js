/*
  LES LIENS DÉDUITS : LES LANTERNES DES ÎLES DE L'OCÉAN
  =====================================================
  Les premières îles ont leurs liens écrits à la main (LIENS, dans monde.js : 28 lanternes).
  Les îles de l'océan n'en avaient aucune, et c'est voulu : le 4 décembre 2026, Jérôme a décidé
  qu'on n'écrirait plus les liens à la main, qu'ils se DÉDUIRAIENT de la carte des notions
  (NOTIONS.md § 1). Ce fichier est la seconde moitié de cette décision, faite le 12 décembre
  2026 sur sa demande : « fais les lanternes sur les îles de l'océan ».

  TROIS SOURCES, DANS CET ORDRE
    1. les ROUTES des parcours (src/parcours/) : deux étapes nommées, une phrase écrite pour
       elles ; on les prend telles quelles ;
    2. les PONTS entre disciplines (src/notions/ponts.js) : un pont relie deux notions ; on
       prend la première étape de la carte qui touche chacune, sur deux îles différentes, et la
       phrase du pont ;
    3. les VOISINES déduites (notions.js, voisinesDeLEtape) : pour une île que rien n'a encore
       touchée, la voisine la plus forte de ses premières étapes, sur une autre île, et une
       phrase qui nomme la notion partagée.
  Une île de l'océan ne reste jamais sans lanterne : un essai l'exige (liens-de-l-ocean.test.js).

  RÈGLES
    - un lien relie deux étapes de la carte (etapes.js), sur deux îles différentes ;
    - jamais deux fois la même paire, ni une paire déjà écrite à la main ;
    - au plus QUATRE lanternes par étape : sous la pastille, il n'y a pas la place pour plus
      (dessin.js les écarte de 8 points, les pastilles sont à 40 points au moins) ; les liens
      écrits à la main comptent (ep1 et v3 en ont déjà trois) ;
    - un pont choisit, parmi les paires d'étapes possibles, celle dont les deux îles ont le moins
      de lanternes : les liens se répartissent au lieu de s'empiler sur le ressort et la mesure ;
    - les étapes en construction ont leurs lanternes comme les autres : elles s'allumeront
      quand les deux étapes se joueront.

  Logique pure : deduireLesLiens(liensEcrits) rend la liste des liens déduits, de même forme
  que LIENS ({ entre, phrase }), avec en plus « source » (route, pont, voisine). C'est monde.js
  qui l'appelle et réunit les deux listes (TOUS_LES_LIENS).
*/
import { ETAPES } from "../notions/etapes.js";
import { NOTIONS, etapesDeLaNotion, voisinesDeLEtape } from "../notions/notions.js";
import { PONTS } from "../notions/ponts.js";
import { PARCOURS, ileDeLEtape } from "../parcours/parcours.js";

export const LANTERNES_PAR_ETAPE = 4;

// Les premières îles : elles ont leurs liens à la main, on ne leur garantit rien de plus.
const PREMIERES = new Set(["ressort", "eau", "mesure", "vague", "labo", "parentheses"]);

const paire = (a, b) => [a, b].sort().join("-");

export function deduireLesLiens(liensEcrits = []) {
  const prises = new Set(liensEcrits.map((lien) => paire(...lien.entre)));
  const compte = {};                                   // étape → nombre de lanternes
  for (const lien of liensEcrits) for (const bout of lien.entre) compte[bout] = (compte[bout] ?? 0) + 1;
  const liens = [];

  const peut = (a, b) =>
    ETAPES[a] && ETAPES[b] && a !== b && ileDeLEtape(a) !== ileDeLEtape(b) && !prises.has(paire(a, b)) &&
    (compte[a] ?? 0) < LANTERNES_PAR_ETAPE && (compte[b] ?? 0) < LANTERNES_PAR_ETAPE;
  const prendre = (a, b, phrase, source) => {
    prises.add(paire(a, b));
    compte[a] = (compte[a] ?? 0) + 1;
    compte[b] = (compte[b] ?? 0) + 1;
    liens.push({ entre: [a, b], phrase, source });
  };

  // 1. Les routes des parcours.
  for (const parcours of PARCOURS) for (const route of parcours.routes) {
    const [a, b] = route.entre;
    if (peut(a, b)) prendre(a, b, route.phrase, "route");
  }

  // 2. Les ponts : une étape de la carte qui touche chaque notion, sur deux îles différentes.
  //    Parmi les paires possibles, celle dont les deux îles ont le moins de lanternes ; à
  //    égalité, la première dans l'ordre d'etapes.js.
  const parIle = () => {
    const n = {};
    for (const lien of [...liensEcrits, ...liens]) for (const bout of lien.entre) { const ile = ileDeLEtape(bout); n[ile] = (n[ile] ?? 0) + 1; }
    return n;
  };
  for (const [n1, n2, phrase] of PONTS) {
    const charge = parIle();
    let meilleure = null, poids = Infinity;
    for (const a of etapesDeLaNotion(n1)) for (const b of etapesDeLaNotion(n2)) {
      if (!peut(a, b)) continue;
      const p = (charge[ileDeLEtape(a)] ?? 0) + (charge[ileDeLEtape(b)] ?? 0);
      if (p < poids) { poids = p; meilleure = [a, b]; }
    }
    if (meilleure) prendre(meilleure[0], meilleure[1], phrase, "pont");
  }

  // 3. Les voisines : pour chaque île de l'océan encore sans lanterne, la voisine la plus
  //    forte de ses premières étapes, sur une autre île.
  const iles = new Set(Object.keys(ETAPES).map(ileDeLEtape));
  const touchees = () => new Set(liens.flatMap((lien) => lien.entre.map(ileDeLEtape)));
  for (const ile of iles) {
    if (PREMIERES.has(ile) || touchees().has(ile)) continue;
    const etapes = Object.keys(ETAPES).filter((etape) => ileDeLEtape(etape) === ile);
    let fait = false;
    for (const etape of etapes) {
      for (const voisine of voisinesDeLEtape(etape)) {
        if (!peut(etape, voisine.etape)) continue;
        const lien = voisine.liens[0];
        const notion = NOTIONS[lien.notion];
        const phrase = lien.type === "meme" ? `La même idée, vue d'une autre île : « ${notion.nom} ».` : `Une idée qui en prépare une autre, d'une île à l'autre : « ${notion.nom} ».`;
        prendre(etape, voisine.etape, phrase, "voisine");
        fait = true;
        break;
      }
      if (fait) break;
    }
  }
  return liens;
}
