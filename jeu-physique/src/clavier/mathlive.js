/*
  LE CLAVIER MATHÉMATIQUE : CHARGER MATHLIVE
  ==========================================
  Tranche E2 bis (10 décembre 2026, conception dans
  olympiade/docs/superpowers/specs/2026-12-10-clavier-mathematique-design.md, § 4).

  MathLive est l'outil qui fait du champ de réponse un éditeur de formules : on y écrit une vraie
  fraction, une vraie racine. Il pèse 224 Ko (compressés) : le jeu ne le télécharge donc qu'au
  moment où un exercice en a besoin, par un import() « dynamique » (comme three.js dans
  ../composants/Paillasse3D.svelte). Vite en fait un morceau à part ; le premier chargement du
  jeu ne grossit pas.

  RÉGLÉ UNE FOIS POUR TOUTES, avant que le premier champ n'existe :
    - pas de dossier de polices : le jeu déclare déjà celles de KaTeX (katex.min.css), et MathLive
      s'en sert. Sans ce réglage, il irait les chercher à côté de son propre fichier ;
    - pas de sons (ils seraient téléchargés d'un dossier « sounds ») ;
    - la virgule décimale à la française : « 1,5 » s'écrit « 1{,}5 » en LaTeX.
  Rien n'est téléchargé d'Internet : MathLive est embarqué dans le jeu (version figée 0.111.4,
  licence MIT dans LICENCES/MathLive-MIT.txt).
*/

/*
  Fabrique la fonction qui charge MathLive.
  Reçoit : importer : une fonction qui charge le module MathLive et le rend (dans le jeu,
           () => import("mathlive") ; dans les essais, un faux).
  Renvoie : charger(), qui rend (une promesse de) la classe MathfieldElement, réglée.
            Le module n'est chargé qu'une fois : les appels suivants reçoivent la même promesse.
            Un chargement raté (le jeu a été mis à jour pendant que la page était ouverte, et
            l'ancien morceau n'existe plus) est oublié : le prochain appel réessaie.
*/
export function creerUnChargeur(importer) {
  let enCours = null; // la promesse du chargement, une fois lancé
  return function charger() {
    if (enCours === null) {
      enCours = importer().then(({ MathfieldElement }) => {
        MathfieldElement.fontsDirectory = null;
        MathfieldElement.soundsDirectory = null;
        MathfieldElement.decimalSeparator = ",";
        return MathfieldElement;
      });
      // Raté : on l'oublie, pour que le prochain appel réessaie. L'erreur est quand même rendue
      // à celui qui attendait (catch ne la fait pas disparaître de « enCours »).
      enCours.catch(() => { enCours = null; });
    }
    return enCours;
  };
}

// Le chargeur du jeu : le vrai MathLive, chargé la première fois qu'un champ en a besoin.
export const chargerMathLive = creerUnChargeur(() => import("mathlive"));
