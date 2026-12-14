/*
  LES CHAPITRES D'UN PARCOURS : CE QUE LA PAGE D'UN CHAPITRE MONTRE
  =================================================================
  L'étape 4 du plan de l'Olympiade de seconde (14 décembre 2026). Un parcours (src/parcours/)
  dit, chapitre par chapitre, quelles étapes lire et dans quel ordre. La page d'un chapitre a
  trois zones, les trois portes de l'application :
    COMPRENDRE    les étapes du chapitre, sur leurs îles, avec leur état (se joue, en construction) ;
    S'ENTRAÎNER   les domaines de l'Olympiade qui vont avec, et le repère ;
    RÉVISER       le cours du chapitre : les règles des cartes de ses étapes, dans l'ordre du
                  parcours, avec leur pastille (décision de Jérôme du 13 décembre : le cours d'un
                  chapitre, ce sont les règles de ses cartes) ; et les séries déjà jouées.

  Logique pure, testée dans chapitres.test.js.
*/
import { PARCOURS } from "../parcours/parcours.js";
import { EPISODE } from "../carte/episodes.js";
import { ILE_DE } from "../carte/monde.js";
import { estEnConstruction } from "../carte/chantiers.js";
import { CARTES } from "../ocean/cartes.js";

// Les domaines de l'Olympiade que chaque chapitre entraîne, par le titre du chapitre.
// Un chapitre absent d'ici n'a pas encore d'exercices : la page le dit.
export const ENTRAINEMENTS = {
  "Les vecteurs": [{ ecran: "olympiade", nom: "Une série de dix sur les vecteurs" }],
  "Les repères et les droites": [{ ecran: "olympiade", nom: "Une série de dix sur les vecteurs (milieu, distance, parallélogramme)" }],
  "Les fonctions": [{ ecran: "olympiade-fonctions", nom: "Une série de dix sur les fonctions" }],
};
// Les chapitres où le repère sert de calculatrice.
export const AVEC_LE_REPERE = new Set(["Les vecteurs", "Les repères et les droites", "Les fonctions", "La géométrie plane"]);

// Une clé sans accent ni espace pour un titre : « Les vecteurs » → « les-vecteurs ».
export function cleDe(titre) {
  return String(titre).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

const CARTE_DE = Object.fromEntries(CARTES.map((c) => [c.etape, c]));

// Les chapitres d'un parcours, prêts pour la page.
export function chapitresDe(parcours) {
  return parcours.chapitres.map((chapitre) => {
    const etapes = chapitre.etapes.filter((nom) => EPISODE[nom]).map((nom) => ({
      nom,
      titre: EPISODE[nom].titre,
      ile: ILE_DE[nom].cle,
      ileNom: ILE_DE[nom].nom,
      construite: !estEnConstruction(nom),
      carte: CARTE_DE[nom] ?? null,
    }));
    return {
      cle: parcours.cle + "/" + cleDe(chapitre.titre),
      parcours: parcours.cle,
      titre: chapitre.titre,
      programme: chapitre.programme,
      histoire: chapitre.histoire ?? null,
      etapes,
      jouables: etapes.filter((e) => e.construite).length,
      entrainements: ENTRAINEMENTS[chapitre.titre] ?? [],
      avecLeRepere: AVEC_LE_REPERE.has(chapitre.titre),
      cours: etapes.filter((e) => e.carte).map((e) => ({ nom: e.nom, titre: e.titre, regle: e.carte.regle, pastille: e.carte.pastille ?? null, pont: e.carte.pont ?? null })),
    };
  });
}

// Tous les parcours, avec leurs chapitres : [{ cle, nom, classe, champ, chapitres }].
export const PARCOURS_ET_CHAPITRES = PARCOURS.map((p) => ({ cle: p.cle, nom: p.nom, classe: p.classe, champ: p.champ, chapitres: chapitresDe(p) }));

// La classe telle que l'appli la donne (« 2nde », « 4e ») dans la langue des parcours (« 2de », « 4e »).
const CLASSE_DES_PARCOURS = { "2nde": "2de" };

/*
  Les parcours dans l'ordre où la page les montre : ceux de la classe de l'élève d'abord, puis
  les autres, dans l'ordre de PARCOURS. Depuis le 14 décembre 2026 il y a aussi les parcours de
  4e : Saul n'a pas à descendre sous les chapitres de seconde pour trouver les siens.
  Reçoit : la classe de l'élève telle que l'appli la donne (« 4e », « 2nde »), ou null.
  Renvoie : PARCOURS_ET_CHAPITRES réordonné ; dans l'ordre de toujours si la classe est inconnue
  ou n'a pas de parcours.
*/
export function parcoursPourLaClasse(classe) {
  const laSienne = CLASSE_DES_PARCOURS[classe] ?? classe;
  return [...PARCOURS_ET_CHAPITRES.filter((p) => p.classe === laSienne), ...PARCOURS_ET_CHAPITRES.filter((p) => p.classe !== laSienne)];
}

// Un chapitre par sa clé (« seconde-maths/les-vecteurs »), ou null.
export function trouverChapitre(cle) {
  for (const p of PARCOURS_ET_CHAPITRES) for (const c of p.chapitres) if (c.cle === cle) return c;
  return null;
}

// Les séries jouées sur un domaine, lues dans les faits du journal (« serie-olympiade »,
// sur = « vecteurs:7/10 ») : [{ quand, domaine, justes, total }], les plus récentes d'abord.
export function seriesJouees(faits, domaine = null) {
  const series = [];
  for (const fait of faits) {
    if (fait.fait !== "serie-olympiade" || typeof fait.sur !== "string") continue;
    const m = fait.sur.match(/^([a-z-]+):(\d+)\/(\d+)$/);
    if (!m) continue;
    if (domaine !== null && m[1] !== domaine) continue;
    series.push({ quand: fait.quand, domaine: m[1], justes: Number(m[2]), total: Number(m[3]) });
  }
  return series.sort((a, b) => (a.quand < b.quand ? 1 : -1));
}

// Le domaine de l'Olympiade qu'un écran entraîne : « olympiade » → « vecteurs ».
export const DOMAINE_DE_L_ECRAN = { olympiade: "vecteurs", "olympiade-fonctions": "fonctions" };
