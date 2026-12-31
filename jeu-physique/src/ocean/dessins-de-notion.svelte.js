/*
  LES DESSINS DES CARTES DE NOTION : LE CHARGEMENT À LA DEMANDE (31 décembre 2026)
  ================================================================================
  dessins-de-notion.js pèse près de 1 Mo : il n'entre jamais dans le jeu avec les textes. La première
  brique qui a un dessin à montrer le demande ; toutes les autres attendent la même réponse.

      import { dessinsDeNotion, demanderLesDessinsDeNotion } from "../ocean/dessins-de-notion.svelte.js";
      demanderLesDessinsDeNotion();            // sans effet si c'est déjà fait
      dessinsDeNotion.de("produit-cartesien")  // l'intérieur du SVG, ou null tant qu'il n'est pas là

  HORS LIGNE, le fichier est dans la copie (dist/sw.js prend tout ce que le jeu compilé contient). S'il
  manque malgré tout, « echec » passe à vrai : la brique montre la formule, comme avant les dessins.
  Une demande ratée se refait à la prochaine brique.
*/
let dessins = $state.raw(null);   // { clé → l'intérieur du SVG } ; brut : un objet de 1 Mo ne se surveille pas champ par champ
let degrades = $state.raw("");
let echec = $state(false);
let demande = null;

/** Demande les dessins, une seule fois. Ne lève jamais. */
export function demanderLesDessinsDeNotion() {
  demande ??= import("./dessins-de-notion.js").then(
    (module) => { dessins = module.DESSINS_DE_NOTION; degrades = module.DEGRADES; echec = false; },
    () => { echec = true; demande = null; },
  );
  return demande;
}

export const dessinsDeNotion = {
  /** Vrai quand les dessins sont arrivés. */
  get prets() { return dessins !== null; },
  /** Vrai si la dernière demande a échoué. */
  get echec() { return echec; },
  /** Le bloc des dégradés. */
  get degrades() { return degrades; },
  /** L'intérieur du SVG de ce dessin, ou null (pas arrivé, ou pas de dessin sous cette clé). */
  de(cle) { return dessins?.[cle] ?? null; },
};
