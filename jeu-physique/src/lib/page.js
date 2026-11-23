/*
  LA PAGE DE CALCUL : LA PARTIE SANS ÉCRAN (parcours analytique)
  ================================================================
  Dans une station du parcours analytique, les lignes de calcul RESTENT : le joueur les
  retrouve tout au long de la station, et encore le lendemain s'il s'est arrêté en route.

  Une PAGE, c'est un objet tout simple :

      {
        etape: "mesure",              // l'étape où le joueur en est (ou null au début)
        lignes: [                     // les lignes, dans l'ordre où elles ont été écrites
          { cle: "image-0", texte: "Image 0 : 5,00 cm", origine: "lue" },
          …
        ]
      }

  Chaque ligne dit D'OÙ ELLE VIENT (son « origine »), comme toute valeur du jeu :
      "lue"    : lue sur le montage ;
      "toi"    : écrite ou calculée par le joueur ;
      "giac"     : rendue par Giac ;
      "calculee" : calculée par l'application (une répétition d'un calcul déjà fait à la main) ;
      "admise"   : donnée par le jeu, sans démonstration.

  Une page peut aussi garder une FEUILLE de tableur (ajout du 23 novembre 2026) : ce que
  le joueur a écrit dans les cases, pour le retrouver s'il reprend la station plus tard.
      feuille: { B2: "5", C2: "=(B3-B2)/0,05" }
  Ce champ est facultatif : une page sans feuille est une page dont la feuille est vide.

  La « cle » d'une ligne sert à ne pas l'écrire deux fois : si le joueur refait un geste,
  la nouvelle ligne REMPLACE l'ancienne au lieu de s'ajouter en dessous.

  Ce fichier ne touche à aucun écran : il fabrique des pages et les range dans le carnet
  de l'appareil (localStorage). La partie vivante est dans page.svelte.js.
  Décision validée par Jérôme le 22 novembre 2026 (PARCOURS-ANALYTIQUE-D0-D2.md, section 1).
*/

// Le début du nom sous lequel une page est rangée dans le carnet de l'appareil.
// On y ajoute le nom de la station : "jeu-physique:page:v1:a1".
// « v1 » : si un jour la forme d'une page change, on changera ce numéro, et les vieilles
// pages seront simplement ignorées.
export const CLE_DE_LA_PAGE = "jeu-physique:page:v1:";

// Le mot affiché à côté de chaque ligne, selon son origine.
export const LIBELLES_DES_LIGNES = {
  lue: "lue sur le montage",
  toi: "écrite par toi",
  giac: "rendue par Giac",
  calculee: "calculée par l'application",
  admise: "admise",
};

// Une page toute neuve.
export function pageVide() {
  return { etape: null, lignes: [] };
}

// Rend une NOUVELLE page avec cette ligne en plus (l'ancienne page n'est pas modifiée :
// c'est ce qui permet à l'écran de voir qu'elle a changé).
// Si une ligne de même clé existe déjà, elle est remplacée, à la même place.
export function avecUneLigne(page, ligne) {
  const place = page.lignes.findIndex((l) => l.cle === ligne.cle);
  if (place === -1) {
    // Les trois points recopient les anciennes lignes ; la nouvelle vient au bout.
    return { ...page, lignes: [...page.lignes, ligne] };
  }
  const lignes = [...page.lignes];
  lignes[place] = ligne;
  return { ...page, lignes: lignes };
}

// Rend une nouvelle page où l'étape retenue est celle-ci.
export function avecCetteEtape(page, etape) {
  return { ...page, etape: etape };
}

// Rend une nouvelle page qui garde cette feuille de tableur.
export function avecCetteFeuille(page, feuille) {
  return { ...page, feuille: feuille };
}

// Ce qu'on a lu dans le carnet a-t-il bien la forme d'une page ?
// (Le carnet peut contenir n'importe quoi : une vieille version, un texte abîmé.)
function estUnePage(chose) {
  if (chose === null || typeof chose !== "object") return false;
  if (!Array.isArray(chose.lignes)) return false;
  if (chose.etape !== null && typeof chose.etape !== "string") return false;
  // La feuille de tableur, si elle est là, est un objet dont chaque case contient un texte.
  if ("feuille" in chose) {
    const f = chose.feuille;
    if (f === null || typeof f !== "object" || Array.isArray(f)) return false;
    if (!Object.values(f).every((texte) => typeof texte === "string")) return false;
  }
  // Chaque ligne doit avoir une clé, un texte et une origine connue.
  return chose.lignes.every(
    (l) =>
      l !== null &&
      typeof l === "object" &&
      typeof l.cle === "string" &&
      typeof l.texte === "string" &&
      l.origine in LIBELLES_DES_LIGNES
  );
}

// Lit la page d'une station dans le carnet de l'appareil.
//   carnet  : window.localStorage, ou null s'il est interdit (navigation privée…) ;
//   station : "a1", "d0"…
// Rend toujours une page : vide si rien n'est rangé, ou si ce qui est rangé est illisible.
export function lireLaPage(carnet, station) {
  if (carnet === null) return pageVide();
  try {
    const texte = carnet.getItem(CLE_DE_LA_PAGE + station);
    if (texte === null) return pageVide();
    const chose = JSON.parse(texte);          // le texte redevient un objet
    return estUnePage(chose) ? chose : pageVide();
  } catch {
    // JSON.parse lève une erreur sur un texte abîmé : on repart d'une page vide.
    return pageVide();
  }
}

// Range la page d'une station dans le carnet. Rend true si c'est fait.
// Une page vide n'est pas rangée : on efface ce qui s'y trouvait.
export function ecrireLaPage(carnet, station, page) {
  if (carnet === null) return false;
  try {
    const feuilleVide = page.feuille === undefined || Object.keys(page.feuille).length === 0;
    if (page.etape === null && page.lignes.length === 0 && feuilleVide) {
      carnet.removeItem(CLE_DE_LA_PAGE + station);
    } else {
      carnet.setItem(CLE_DE_LA_PAGE + station, JSON.stringify(page));   // l'objet devient un texte
    }
    return true;
  } catch {
    // Le carnet peut être plein, ou interdit : le jeu continue sans mémoire.
    return false;
  }
}
