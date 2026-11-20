/*
  ÉPISODE 6a — LE CARNET SIMULÉ (raccourci de développement)
  ==========================================================
  Le carnet d'un joueur qui a joué les scènes 1 et 2 sans se tromper. Il sert uniquement à
  ouvrir directement une étape pendant le développement (« #ep6a-formule »).
  Les calculs sont faits ici par JavaScript ; dans le jeu, c'est Giac qui les fait.
*/
import { LONGUEURS, ECART_DE_BASE, REPONSES_DU_PARI, dureeLue, creerLongueur, creerDuree, creerPeriode, creerCarre } from "./donnees.js";

export function carnetSimule() {
  const mesures = LONGUEURS.map((cm) => {
    const longueur = creerLongueur(cm);
    const duree = creerDuree(cm, dureeLue(cm, ECART_DE_BASE));
    const periode = creerPeriode(cm, duree, Number((duree.nombre / 5).toFixed(3)));
    return { longueur, duree, periode, carre: creerCarre(cm, periode, Number((periode.nombre * periode.nombre).toFixed(3))) };
  });
  return { pari: REPONSES_DU_PARI[1], mesures, pente: null, raideur: null, pesanteur: null, preuveFaite: false };
}
