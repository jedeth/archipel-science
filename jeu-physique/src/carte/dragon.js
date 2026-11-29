/*
  LE DRAGON DU NID
  ================
  En haut de l'île « Les parenthèses », il y a un nid. Dedans : le dragon du joueur, tel
  que l'appli de la famille le fait grandir. Il a six stades, de l'œuf au dragon accompli.

  QUI DÉCIDE DU STADE ? L'appli de la famille, et elle seule. Le jeu lit le stade chez elle
  (lib/hote.js, « creature ») et le dessine. Il ne sait pas combien de compétences il faut
  pour grandir : ce fichier ne contient donc aucune règle, seulement des dessins.

  D'OÙ VIENT LE DESSIN ? Il est recopié de l'appli de la famille (son fichier
  client/js/creature.js : oeuf, eclosion, dragon), le 29 novembre 2026. Là-bas, les
  couleurs viennent d'une feuille de style ; ici, chaque forme porte ses couleurs sur
  elle, comme tout le reste de la carte (voir dessin.js). Si le dragon change un jour chez
  l'hôte, il faut le recopier ici : les deux applis n'échangent pas de code.

  Les dessins sont du SVG, écrit en texte. Ce texte ne contient que ce que ce fichier
  fabrique : jamais le nom du dragon, ni rien que le joueur a tapé.

  Logique pure. Vérifié par dragon.test.js.
*/

// Le nom de chaque stade, du n° 0 au n° 5 : les mêmes mots que dans l'appli de la famille.
export const NOMS_DES_STADES = ["œuf", "éclosion", "petit dragon", "jeune dragon", "grand dragon", "dragon accompli"];

// Les couleurs du dragon : celles de l'appli de la famille, sur fond clair.
const VERT = "#3aa36b";          // le corps
const VERT_SOMBRE = "#2b7a50";   // les ailes, les pattes, les contours
const VERT_CLAIR = "#a8e6c1";    // le ventre, la coquille
const FEU = "#f59e0b";           // les cornes, la flamme
const FEU_CLAIR = "#fde68a";     // le cœur de la flamme, la couronne, la lueur
const BRINDILLE = "#8a5a33";     // le nid
const CREUX = "#5e3d22";         // le fond du nid
const BORD = "#a5713d";          // le bord du nid, devant le dragon

// De combien chaque stade descend, pour être posé au fond du nid et non au-dessus.
const DESCENTE = [4, 28, 12, 10, 2, 0];

// Ramène n'importe quelle valeur à un numéro de stade : un entier de 0 à 5.
function numeroDuStade(stade) {
  return Math.max(0, Math.min(NOMS_DES_STADES.length - 1, Math.trunc(Number(stade) || 0)));
}

// Les deux yeux, autour du point (x, y) : écartés de « e », de rayon « r ».
function yeux(x, y, e, r = 3.5) {
  const oeil = (cx) => `<circle cx="${cx}" cy="${y}" r="${r}" fill="#1f2328"/><circle cx="${cx + 1}" cy="${y - 1}" r="${r / 3}" fill="#fff"/>`;
  return oeil(x - e) + oeil(x + e);
}

// Stade 0 : l'œuf, avec ses trois taches. « trait » est l'épaisseur des contours.
function oeuf(trait) {
  return `<ellipse cx="60" cy="68" rx="24" ry="30" fill="${VERT_CLAIR}" stroke="${VERT_SOMBRE}" stroke-width="${trait}"/>`
    + `<circle cx="52" cy="58" r="4" fill="${VERT}"/><circle cx="68" cy="76" r="5" fill="${VERT}"/><circle cx="64" cy="52" r="2.5" fill="${VERT}"/>`;
}

// Stade 1 : la coquille fendue, une petite tête qui dépasse.
function eclosion(trait) {
  const coquille = `fill="${VERT_CLAIR}" stroke="${VERT_SOMBRE}" stroke-width="${trait}"`;
  return `<path d="M36 72 Q36 40 60 38 Q84 40 84 72 Z" ${coquille}/>`
    + `<path d="M36 72 L44 62 L50 72 L58 60 L66 72 L74 62 L84 72 Z" ${coquille}/>`
    + `<circle cx="60" cy="56" r="13" fill="${VERT}"/>${yeux(60, 55, 5)}`
    + `<path d="M52 44 L56 38 L58 45 Z M68 44 L64 38 L62 45 Z" fill="${VERT_SOMBRE}"/>`;
}

// Stades 2 à 5 : le dragon. Il grandit d'un stade à l'autre, et gagne des ailes (stade 3),
// des cornes et des piques (stade 4, où il se dresse), puis une flamme, une couronne et
// une lueur (stade 5). Rend { lueur, corps } : la lueur est à part, pour passer derrière
// le nid.
function dragon(stade, trait) {
  const echelle = 0.7 + 0.1 * (stade - 2);
  const dresse = stade >= 4;
  const ventre = `fill="${VERT_CLAIR}" stroke="${VERT_SOMBRE}" stroke-width="${trait}"`;
  const tronc = dresse
    ? `<ellipse cx="60" cy="74" rx="20" ry="24" fill="${VERT}"/><ellipse cx="60" cy="80" rx="12" ry="15" ${ventre}/>`
    : `<ellipse cx="60" cy="76" rx="22" ry="18" fill="${VERT}"/><ellipse cx="60" cy="80" rx="14" ry="11" ${ventre}/>`;
  const tete = dresse ? 40 : 48;       // la hauteur du centre de la tête
  const ailes = stade >= 3
    ? `<path d="M46 62 Q22 40 26 72 Q36 66 46 70 Z" fill="${VERT_SOMBRE}"/><path d="M74 62 Q98 40 94 72 Q84 66 74 70 Z" fill="${VERT_SOMBRE}"/>`
    : "";
  const cornes = stade >= 4
    ? `<path d="M50 ${tete - 12} L46 ${tete - 24} L55 ${tete - 16} Z M70 ${tete - 12} L74 ${tete - 24} L65 ${tete - 16} Z" fill="${FEU}"/>`
    : "";
  const piques = stade >= 4
    ? `<path d="M50 54 L54 46 L58 54 Z M60 52 L64 44 L68 52 Z M70 54 L74 46 L78 54 Z" fill="${VERT_SOMBRE}"/>`
    : "";
  const flamme = stade >= 5
    ? `<path d="M82 ${tete + 2} Q96 ${tete - 4} 104 ${tete + 6} Q96 ${tete + 4} 92 ${tete + 10} Q98 ${tete + 12} 100 ${tete + 18} Q90 ${tete + 14} 84 ${tete + 10} Z" fill="${FEU}"/>`
      + `<path d="M86 ${tete + 4} Q94 ${tete + 2} 98 ${tete + 8} Q92 ${tete + 7} 88 ${tete + 10} Z" fill="${FEU_CLAIR}"/>`
    : "";
  const couronne = stade >= 5
    ? `<path d="M50 ${tete - 18} L54 ${tete - 26} L60 ${tete - 18} L66 ${tete - 26} L70 ${tete - 18} Z" fill="${FEU_CLAIR}"/>`
    : "";
  const pattes = dresse
    ? `<rect x="48" y="92" width="9" height="12" rx="4" fill="${VERT_SOMBRE}"/><rect x="63" y="92" width="9" height="12" rx="4" fill="${VERT_SOMBRE}"/>`
    : `<rect x="46" y="88" width="9" height="10" rx="4" fill="${VERT_SOMBRE}"/><rect x="65" y="88" width="9" height="10" rx="4" fill="${VERT_SOMBRE}"/>`;
  const corps = `<g transform="translate(60 72) scale(${echelle}) translate(-60 -72)">`
    + ailes + `<path d="M40 70 Q28 78 26 92 Q34 90 40 82" fill="${VERT}" stroke="${VERT_SOMBRE}" stroke-width="${trait}"/>`
    + tronc + piques + `<circle cx="60" cy="${tete}" r="16" fill="${VERT}"/>`
    + cornes + couronne + yeux(60, tete - 2, 6)
    + `<path d="M54 ${tete + 8} Q60 ${tete + 12} 66 ${tete + 8}" fill="none" stroke="${VERT_SOMBRE}" stroke-width="${trait}" stroke-linecap="round"/>`
    + pattes + flamme + `</g>`;
  const lueur = stade >= 5 ? `<ellipse cx="60" cy="70" rx="46" ry="40" fill="${FEU_CLAIR}" opacity=".45"/>` : "";
  return { lueur, corps };
}

/**
  Dessine le nid et son dragon, dans un cadre de 120 de large sur 124 de haut.
  Reçoit : stade : le numéro du stade, de 0 à 5 (toute autre valeur y est ramenée) ;
           trait : l'épaisseur des contours, 2 par défaut. Sur la carte, où le nid est
                   dessiné tout petit, on la grossit pour que les contours restent visibles.
  Renvoie : le texte SVG des formes, sans la balise <svg> autour. De l'arrière vers
            l'avant : la lueur, l'ombre au sol, le fond du nid, le dragon, puis le bord
            avant du nid, qui cache ses pattes.
*/
export function dessinerLeNid(stade, trait = 2) {
  const s = numeroDuStade(stade);
  const { lueur, corps } = s === 0 ? { lueur: "", corps: oeuf(trait) }
    : s === 1 ? { lueur: "", corps: eclosion(trait) }
    : dragon(s, trait);
  // Le nid est dessiné petit, autour du point (0, 0), puis grossi quatre fois et posé en bas
  // du cadre.
  const pose = 'transform="translate(60 104) scale(4)"';
  return lueur
    + '<ellipse cx="60" cy="112" rx="50" ry="9" fill="#1d3b2a" opacity=".18"/>'
    + `<g ${pose}><ellipse cx="0" cy="-3" rx="12" ry="5.5" fill="${BRINDILLE}"/><ellipse cx="0" cy="-4.5" rx="8.5" ry="3.4" fill="${CREUX}"/></g>`
    + `<g transform="translate(0 ${DESCENTE[s]})">${corps}</g>`
    + `<g ${pose}><path d="M-12-3q12 8 24 0v1.6q-12 8-24 0Z" fill="${BORD}"/></g>`;
}

// Sur la carte, le cadre de 120 du nid est ramené à cette largeur, en unités de l'image.
export const LARGEUR_DU_NID_SUR_LA_CARTE = 52;

/**
  Dessine le nid à la taille de la carte, posé sur sa case.
  Reçoit : le numéro du stade.
  Renvoie : le texte SVG d'un groupe dont le point (0, 0) est le centre de la case : le
            fond du nid est juste au-dessus, le dragon dépasse vers le haut.
*/
export function dessinerLeNidSurLaCarte(stade) {
  const echelle = LARGEUR_DU_NID_SUR_LA_CARTE / 120;
  // Le contour vaut un peu plus d'une unité de l'image, quelle que soit l'échelle.
  const trait = Math.round(12 / echelle) / 10;
  return `<g transform="scale(${Math.round(echelle * 1000) / 1000}) translate(-60 -104)">${dessinerLeNid(stade, trait)}</g>`;
}

/**
  Le texte qui décrit le nid à quelqu'un qui ne voit pas l'image.
  Reçoit : le numéro du stade, et le nom du dragon (un texte, ou null).
  Renvoie : « Braise, jeune dragon » ; sans nom : « Ton dragon, jeune dragon ».
*/
export function decrireLeDragon(stade, nom) {
  return (nom ?? "Ton dragon") + ", " + NOMS_DES_STADES[numeroDuStade(stade)];
}
