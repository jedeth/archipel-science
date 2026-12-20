/*
  LES PROGRAMMES DE « MA SÉANCE » : CE QUE CHAQUE CLASSE S'ENTRAÎNE À FAIRE
  =========================================================================
  La séance commune (20 décembre 2026, journal/2026-12-20-seance-commune.md). « Ma séance » ne
  connaissait que les neuf gabarits de vecteurs de seconde. Jérôme veut le même écran pour Côme (2nde),
  Saul (4e) et Lélio (CE2), et une séance à leur niveau : chaque classe a donc son PROGRAMME, une liste
  de gabarits, que l'engin de la séance (seance.js) tire comme il tirait les vecteurs.

  UN PROGRAMME
    cle          son nom, pour toujours (« vecteurs ») : il est écrit dans le journal (« seance-finie ») ;
    nom          ce qu'il entraîne, pour l'élève et pour le parent (« les vecteurs ») ;
    classes      les classes qu'il sert, telles que l'appli les écrit (« 2nde », « 4e », « CE2 ») ;
    competences  les identifiants de ses gabarits, dans l'ordre où on les apprend. Une compétence porte
                 le nom de son gabarit et ne change jamais de nom : la progression de l'enfant la range
                 sous ce nom, avec celles de l'appli, et la page du parent la lit.

  QUI REÇOIT QUOI
    - une classe servie par un programme : ce programme ;
    - une classe connue d'avant la 2nde, sans programme : rien (la séance du jour se fait sans
      entraînement) ; c'était déjà la règle de la tranche E2 : pas de vecteurs avant la 2nde ;
    - une classe inconnue, ou pas de classe : les vecteurs, comme avant (on ne devine pas).

  Logique pure, vérifiée par programmes.test.js.
*/
import { GABARIT_VECTEUR } from "../olympiade/vecteurs.js";

// Un programme figé : ni lui, ni ses listes ne peuvent changer, même par erreur.
function programme(cle, nom, classes, competences) {
  return Object.freeze({ cle, nom, classes: Object.freeze(classes), competences: Object.freeze(competences) });
}

// Les vecteurs de seconde : les neuf gabarits qui admettent la saisie, dans l'ordre du chapitre
// (tranche E2, 10 décembre 2026). Les trois autres (deux vecteurs égaux, colinéaires, points alignés)
// ne se jouent qu'en QCM.
export const VECTEURS = programme("vecteurs", "les vecteurs", ["2nde", "1re", "Tle"], [
  "vec-coordonnees", "vec-somme", "vec-difference", "vec-produit", "vec-milieu",
  "vec-distance", "vec-gravite", "vec-point", "vec-parallelogramme",
]);

// Tous les programmes. On en ajoute ; on n'en renomme jamais un.
export const PROGRAMMES = Object.freeze([VECTEURS]);

// Les gabarits de tous les programmes, par identifiant.
const TOUS_LES_GABARITS = { ...GABARIT_VECTEUR };
export const GABARIT_DE_LA_SEANCE = Object.freeze(Object.fromEntries(
  PROGRAMMES.flatMap((p) => p.competences.map((id) => [id, TOUS_LES_GABARITS[id]])),
));

// Toutes les compétences de la séance, programme après programme.
export const TOUTES_LES_COMPETENCES = Object.freeze(PROGRAMMES.flatMap((p) => p.competences));

// Les classes que l'école connaît avant la 2nde : sans programme, elles n'ont pas d'entraînement
// (et jamais les vecteurs). Les mêmes que l'appli (olympiade/client/js/classes.js).
const CLASSES_D_AVANT_LA_SECONDE = new Set(["CP", "CE1", "CE2", "CM1", "CM2", "6e", "5e", "4e", "3e"]);

/*
  Le programme d'une classe.
  Reçoit : la classe de l'élève telle que l'appli la donne (« 4e », « 2nde »), ou null.
  Renvoie : le programme qui la sert ; null pour une classe d'avant la 2nde qui n'en a pas ; les
            vecteurs pour une classe inconnue ou absente.
*/
export function programmeDeLaClasse(classe) {
  const sien = PROGRAMMES.find((p) => p.classes.includes(classe));
  if (sien) return sien;
  return CLASSES_D_AVANT_LA_SECONDE.has(classe) ? null : VECTEURS;
}

// Les gabarits d'un programme, dans son ordre.
export function gabaritsDuProgramme(p) {
  return p.competences.map((id) => GABARIT_DE_LA_SEANCE[id]);
}

// Le programme d'une compétence, ou null si elle n'est d'aucun programme.
export function programmeDuGabarit(id) {
  return PROGRAMMES.find((p) => p.competences.includes(id)) ?? null;
}
