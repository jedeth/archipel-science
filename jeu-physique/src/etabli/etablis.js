/*
  L'ÉTABLI DES MODÈLES : LES TROIS ÉTABLIS
  ========================================
  La liste que le sommaire montre, et les mots du cadre commun. Le sommaire ne montre que les
  établis qui sont finis : pour en retirer un, on l'ôte de cette liste.

  Des données, pas de calcul : ce module n'importe que les textes de ses voisins.
*/
import { CANON } from "./contenu-canon.js";
import { ONDE } from "./contenu-onde.js";
import { ELECTRONS } from "./contenu-electrons.js";

/** Les mots du cadre : le titre commun, la mention, les deux boutons de retour, le raccourci. */
export const CADRE = {
  titre: "L'établi des modèles",
  mention: "en relecture",
  accueil: "Accueil",
  sommaire: "Les trois établis",
};

/** Les établis, dans l'ordre du sommaire. « cle » est ce qui suit le tiret dans l'adresse (« #etabli-canon »). */
export const ETABLIS = [CANON, ONDE, ELECTRONS].map(({ cle, titre, entree }) => ({ cle, titre, entree }));

/**
  L'établi qu'une adresse demande.
  Reçoit : ce qui suit le tiret dans l'adresse (« canon »), ou rien.
  Renvoie : la clé de l'établi, ou null pour le sommaire (une clé inconnue ouvre le sommaire).
*/
export function etabliDemande(suite) {
  return ETABLIS.some((e) => e.cle === suite) ? suite : null;
}
