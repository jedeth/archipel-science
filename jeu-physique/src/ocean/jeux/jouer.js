/*
  LES DESSINS QUI SE JOUENT : CE QUE LE COMPOSANT FAIT D'UN JEU, EN FONCTIONS PURES (31 décembre 2026)
  ====================================================================================================
  DessinQuiSeJoue.svelte branche un jeu (outils.js) sur un dessin posé dans la page. Ce qui peut se
  dire sans page est ici, pour être essayé sans navigateur.
*/

/** Le pas de temps d'une simulation jouée d'un coup (à qui a demandé moins d'animations). */
export const PAS_DE_TEMPS = 1 / 60;

/** Ce qu'une flèche du clavier fait tourner, en radians : [tour, penche]. */
export const FLECHES = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12] };

/**
 * À qui a demandé moins d'animations, on ne montre pas le mouvement : on en montre le résultat.
 * Joue « avancer » d'un coup, pendant jeu.saut secondes au plus, ou jusqu'à ce que le jeu s'arrête de
 * lui-même ; puis l'arrête. Renvoie l'état d'arrivée (« enMarche » faux).
 */
export function sauter(jeu, etat) {
  if (!etat.enMarche || !jeu.avancer) return { ...etat, enMarche: false };
  for (let n = Math.ceil((jeu.saut ?? 1) / PAS_DE_TEMPS); n > 0 && etat.enMarche; n--) etat = jeu.avancer(etat, PAS_DE_TEMPS);
  return { ...etat, enMarche: false };
}

/**
 * Le cadre du dessin quand il se joue. Les boutons dessinés (<g data-choix>) restent cachés : de vrais
 * boutons, assez grands pour un doigt, sont posés sous le dessin. La bande du bas où ils étaient
 * dessinés serait vide : on la coupe. Reçoit l'intérieur du SVG ; renvoie « 0 0 320 h ».
 */
export function cadreDuJeu(contenu) {
  const hauts = [...contenu.matchAll(/<g[^>]*\sdata-choix="[^"]*"[^>]*>\s*<rect[^>]*\sy="([\d.]+)"/g)].map((m) => Number(m[1])).filter((y) => y >= 120);
  return "0 0 320 " + (hauts.length ? Math.min(...hauts) - 2 : 200);
}

/**
 * Les boutons d'un dessin, lus dans son texte : [{ choix, groupe, texte, aUnMot }], dans l'ordre du dessin.
 * « groupe » : l'attribut data-groupe du bouton, ou "" (l'œil a deux rangées : l'œil, le verre).
 */
export function boutonsDuDessin(contenu) {
  return [...contenu.matchAll(/<g([^>]*\sdata-choix="([^"]*)"[^>]*)>([\s\S]*?)<\/g>/g)].map((m) => ({
    choix: m[2],
    groupe: /\sdata-groupe="([^"]*)"/.exec(m[1])?.[1] ?? "",
    // Un mot coupé sur deux lignes (« court- » puis « circuit ») se recolle.
    texte: m[3].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").replace(/(\p{L})- (\p{L})/gu, "$1-$2").trim(),
    // Son mot change en jouant (« faire tourner », puis « arrêter ») : il est dans un élément [data-mot].
    aUnMot: /\sdata-mot=/.test(m[3]),
  }));
}

/**
 * Ce qu'une vue demande de changer dans le dessin, élément par élément : une suite d'ordres simples.
 * Reçoit : les poses de la vue ; de quoi trouver les éléments (sélecteur → [{ dataset }]).
 * Renvoie : [[élément, { attr, style, texte, html, classe }]], dans l'ordre.
 * Le composant s'en sert sur la page ; les essais, sur un dessin lu comme un texte.
 */
export function changements(poses, trouver) {
  return poses.flatMap(([selecteur, quoi]) => trouver(selecteur).map((element) => [element, typeof quoi === "function" ? quoi(element.dataset) : quoi]));
}
