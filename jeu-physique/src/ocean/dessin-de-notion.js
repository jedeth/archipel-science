/*
  LE DESSIN D'UNE CARTE DE NOTION (31 décembre 2026)
  ==================================================
  La carte NOMME son dessin (« illustration »), la vue le fournit (V3-ARCHITECTURE.md § 4.1). Les dessins
  sont dans dessins-de-notion.js, un fichier fabriqué de près de 1 Mo que le jeu ne charge qu'à la demande
  (dessins-de-notion.svelte.js). Ici, des fonctions pures : ni écran, ni chargement.

  UN DESSIN AUTONOME. Un dessin appelle des dégradés par leur nom (url(#p-papier)), et trois d'entre eux
  portent les leurs (un dégradé, des clipPath). Sur une page, deux cartes peuvent montrer le même dessin
  (l'album et la carte ouverte en grand), et un identifiant répété dont le premier porteur est caché
  (une partie repliée) ne peint plus rien. dessinAutonome donne donc à chaque pose ses propres
  identifiants, et n'emporte que les dégradés dont le dessin se sert.

  LES BOUTONS (« data-choix ») et tous les attributs « data-… » sont gardés tels quels : la tranche des
  dessins qui se jouent s'en servira. Tant qu'ils ne répondent pas, c'est la feuille de style de la brique
  qui les cache.
*/

/** Le cadre de tout dessin. */
export const CADRE = "0 0 320 200";

/** Les dégradés d'un bloc (DEGRADES), par identifiant : { "p-papier": "<radialGradient …>…</radialGradient>" }. */
export function degradesParNom(degrades) {
  const parNom = {};
  for (const m of degrades.matchAll(/<(radialGradient|linearGradient)\s+id="([^"]+)"[\s\S]*?<\/\1>/g)) parNom[m[2]] = m[0];
  return parNom;
}

/** Les identifiants qu'un dessin appelle (url(#…)), sans répétition. */
export function identifiantsAppeles(contenu) {
  return [...new Set([...contenu.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]))];
}

/** Les identifiants qu'un dessin porte lui-même (id="…"). */
export function identifiantsPortes(contenu) {
  return [...contenu.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
}

/**
 * Un morceau de dessin, mis aux identifiants d'une pose : ce qu'un jeu écrit dans un dessin déjà posé
 * (ocean/jeux) passe par ici, pour appeler les dégradés de SA pose.
 * Reçoit : le morceau ; le mot de la pose ; sansAnimation (les balises <animate> partent).
 */
export function mettreALaPose(morceau, pose, { sansAnimation = false } = {}) {
  if (sansAnimation) morceau = morceau.replace(/<animate\b[^>]*\/>|<animate\b[^>]*>[\s\S]*?<\/animate>/g, "");
  return morceau.replace(/(\sid=")([^"]+)"/g, `$1${pose}-$2"`).replace(/url\(#([^)]+)\)/g, `url(#${pose}-$1)`);
}

/**
 * Le dessin, prêt à être posé d'un bloc, et qui ne dépend de rien d'autre sur la page.
 * Reçoit : contenu  : l'intérieur du SVG (DESSINS_DE_NOTION[cle]) ;
 *          degrades : le bloc des dégradés (DEGRADES) ;
 *          pose     : un mot propre à CETTE pose du dessin (l'identifiant de la brique) ;
 *          sansAnimation : vrai si l'appareil demande moins d'animations (les balises <animate> partent ;
 *                          le dessin reste lisible à l'arrêt) ;
 *          avec     : des dégradés à emporter même si le dessin ne les appelle pas encore (un dessin qui
 *                     se joue en appellera) ;
 *          cadre    : un autre cadre que 320 sur 200 (un dessin qui se joue coupe la bande de ses boutons).
 * Renvoie : « <svg viewBox="0 0 320 200">…</svg> ».
 */
export function dessinAutonome(contenu, degrades, pose, { sansAnimation = false, avec = [], cadre = CADRE } = {}) {
  const portes = new Set(identifiantsPortes(contenu));
  const palette = degradesParNom(degrades);
  const empruntes = [...new Set([...identifiantsAppeles(contenu), ...avec])].filter((id) => !portes.has(id) && id in palette).map((id) => palette[id]).join("");
  const dessin = (empruntes === "" ? "" : `<defs>${empruntes}</defs>`) + contenu;
  return `<svg viewBox="${cadre}">${mettreALaPose(dessin, pose, { sansAnimation })}</svg>`;
}

/**
 * Tout ce qui cloche dans un dessin : une phrase par défaut, ou une liste vide.
 * Un dessin est posé tel quel dans la page ({@html}) : il ne doit rien pouvoir exécuter ni aller chercher.
 * Reçoit : la clé, l'intérieur du SVG, les noms des dégradés connus.
 */
export function defautsDUnDessin(cle, contenu, degradesConnus) {
  const defauts = [];
  const dire = (quoi) => defauts.push(`${cle} : ${quoi}`);
  if (typeof contenu !== "string" || contenu === "") return [`${cle} : pas de dessin`];
  if (/<svg\b/i.test(contenu)) dire("la balise <svg> est de trop : la vue la pose");
  if (/NaN|undefined|Infinity/.test(contenu)) dire("un nombre manqué");
  if (/<\s*(script|foreignObject|iframe|object|embed|image|img|use|a|style|link)\b/i.test(contenu)) dire("une balise interdite (script, image, lien…)");
  if (/\son[a-z]+\s*=/i.test(contenu)) dire("un gestionnaire d'événement");
  if (/(href|src)\s*=/i.test(contenu)) dire("une adresse (href, src)");
  if (/javascript:|data:|https?:|\/\//i.test(contenu)) dire("une adresse extérieure");
  if (/url\((?!#)/i.test(contenu)) dire("un url(…) qui sort du dessin");
  const ouvertes = (contenu.match(/<[a-zA-Z]/g) ?? []).length;
  const fermees = (contenu.match(/<\/[a-zA-Z]+>|\/>/g) ?? []).length;
  if (ouvertes !== fermees) dire(`${ouvertes} balises ouvertes, ${fermees} fermées`);
  const portes = identifiantsPortes(contenu);
  if (new Set(portes).size !== portes.length) dire("un identifiant porté deux fois");
  for (const id of identifiantsAppeles(contenu)) if (!portes.includes(id) && !degradesConnus.includes(id)) dire(`le dégradé « ${id} » est inconnu`);
  return defauts;
}
