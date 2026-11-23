/*
  LA PAGE DE CALCUL : LA PARTIE VIVANTE
  =====================================
  creerPage("a1") rend la page de la station A1, prête à l'emploi :
    - page.lignes         : les lignes écrites jusqu'ici ;
    - page.etape          : l'étape où le joueur s'était arrêté (ou null) ;
    - page.feuille        : la feuille de tableur de la station ({} si elle est vide) ;
    - page.rangerLaFeuille(feuille) : garde la feuille de tableur ;
    - page.ajouter(ligne) : écrit une ligne (ou remplace celle de même clé) ;
    - page.retenirLEtape("mesure") : note où le joueur en est ;
    - page.effacer()      : repart d'une page blanche.
  Chaque changement est aussitôt rangé dans le carnet de l'appareil.

  Le nom du fichier finit par « .svelte.js » : c'est ce qui autorise $state en dehors
  d'un composant. Grâce à $state, tout écran qui lit page.lignes se redessine quand une
  ligne s'ajoute.

  Les calculs et le rangement sont dans page.js (c'est là qu'ils sont testés).
*/
import { untrack } from "svelte";
import { lireLaPage, ecrireLaPage, avecUneLigne, avecCetteEtape, avecCetteFeuille, pageVide } from "./page.js";

// Le carnet de l'appareil, ou null s'il est interdit (certains navigateurs le refusent
// en navigation privée : « window.localStorage » lève alors une erreur).
function carnet() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function creerPage(station) {
  // $state.raw : on remplace la page entière à chaque changement, on ne la modifie jamais
  // de l'intérieur. C'est plus simple à suivre, et Svelte n'a qu'une chose à surveiller.
  let contenu = $state.raw(lireLaPage(carnet(), station));

  // Remplace la page et la range. « untrack » : si un bloc $effect appelle cette fonction,
  // il ne doit pas se mettre à surveiller la page (il se relancerait en boucle).
  function changer(fabriquer) {
    untrack(() => {
      const nouvelle = fabriquer(contenu);
      contenu = nouvelle;
      ecrireLaPage(carnet(), station, nouvelle);
    });
  }

  return {
    // « get » : on lit page.lignes comme une simple valeur, mais Svelte sait que
    // l'écran qui la lit dépend de « contenu ».
    get lignes() {
      return contenu.lignes;
    },
    get etape() {
      return contenu.etape;
    },
    get feuille() {
      // « ?? {} » : une page sans feuille rend une feuille vide.
      return contenu.feuille ?? {};
    },
    rangerLaFeuille(feuille) {
      changer((page) => avecCetteFeuille(page, feuille));
    },
    ajouter(ligne) {
      changer((page) => avecUneLigne(page, ligne));
    },
    retenirLEtape(etape) {
      // Rien à ranger si l'étape est déjà celle-là.
      changer((page) => (page.etape === etape ? page : avecCetteEtape(page, etape)));
    },
    effacer() {
      changer(() => pageVide());
    },
  };
}
