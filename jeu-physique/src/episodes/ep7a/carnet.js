/*
  ÉPISODE 7a — UN CARNET SIMULÉ
  =============================
  Pour le raccourci de développement (#ep7a-<étape>) et pour les tests : le carnet tel qu'il
  serait après les scènes du rythme et de la formule, avec les nombres que Giac y calcule.
*/
import { VITESSE_DE_LA_LUMIERE, LAMBDA_HCL, MASSE_H_KG } from "../../lib/liaison.js";
import { creerLongueurDOnde, creerFrequence, creerPeriode, creerRaideur, creerMasseH } from "./donnees.js";

export function carnetSimule() {
  const f = VITESSE_DE_LA_LUMIERE / (LAMBDA_HCL * 1e-6);
  const frequence = creerFrequence(f, creerLongueurDOnde());
  const periode = creerPeriode(1 / f, frequence);
  const raideur = creerRaideur(4 * Math.PI * Math.PI * MASSE_H_KG * f * f, creerMasseH(), periode);
  return { pari: null, frequence, periode, raideur, masseReduite: false };
}
