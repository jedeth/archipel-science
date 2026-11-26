/*
  LE CHIMIODEX : LES DESSINS DES CARTES (zone Chimiodex, étape 3)
  ==============================================================
  Chaque carte a son illustration, un dessin vectoriel rangé dans chimiodex/illustrations/,
  au nom de la carte : hydrogene-0.svg, mol-h2o.svg… Ces 49 dessins viennent de l'archive
  de Jérôme, extraits par chimiodex/extraire.py.

  POURQUOI NE PAS LES AFFICHER COMME DES IMAGES ? Une image <img> est une boîte fermée : le
  dessin n'y voit pas les polices de la page, et ses bulles « BOUM ! » perdraient leur
  lettrage de bande dessinée. On pose donc le dessin DANS la page, tel quel. Cela demande
  deux précautions, toutes deux ici :

    1. LES NOMS QUI SE RÉPÈTENT. Un dessin nomme ses dégradés (« id="g1" ») pour s'en servir
       plus loin (« url(#g1) »). Deux dessins dans la même page peuvent porter le même nom,
       et le second prendrait le dégradé du premier. Chaque nom reçoit donc le nom de la
       carte devant lui : « hydrogene-0-g1 ».

    2. CE QU'UN DESSIN A LE DROIT DE CONTENIR. Posé dans la page, un dessin pourrait en
       théorie contenir un programme. Les nôtres n'en ont pas, et un test le vérifie pour
       les 49 fichiers (chimiodex-illustrations.test.js) : ni programme, ni adresse
       extérieure, ni feuille de style.

  LES DESSINS SONT LOURDS (un demi-mégaoctet à eux tous). Ils ne sont donc pas dans le
  programme principal : chacun est un petit fichier que le navigateur va chercher la
  première fois qu'on regarde la carte. Aucun réseau extérieur : ils sont livrés avec le jeu.
*/

/*
  import.meta.glob est une commande de Vite, l'outil qui assemble le jeu : « trouve tous les
  fichiers qui ressemblent à ce chemin ». Elle rend un tableau { chemin: fonction }, où
  chaque fonction va chercher son fichier quand on l'appelle. « ?raw » veut dire : donne-moi
  le texte du fichier, pas une adresse.
*/
const FICHIERS = import.meta.glob("../../../chimiodex/illustrations/*.svg", { query: "?raw", import: "default" });

// « ../../../chimiodex/illustrations/mol-h2o.svg » → « mol-h2o »
const idDuChemin = (chemin) => chemin.split("/").pop().replace(/\.svg$/, "");

const CHARGEURS = Object.fromEntries(Object.entries(FICHIERS).map(([chemin, charger]) => [idDuChemin(chemin), charger]));

// Les identifiants des cartes qui ont un dessin (pour les tests).
export const CARTES_ILLUSTREES = Object.keys(CHARGEURS).sort();

/*
  PRÉPARER UN DESSIN pour le poser dans la page.
    - le commentaire d'en-tête du fichier est retiré ;
    - chaque nom interne reçoit le préfixe de la carte, là où il est donné (id="…")
      et partout où il est utilisé (url(#…), href="#…").
*/
export function preparerLeDessin(svg, id) {
  return svg
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\bid="([^"]+)"/g, (_, nom) => `id="${id}-${nom}"`)
    .replace(/url\(#([^)]+)\)/g, (_, nom) => `url(#${id}-${nom})`)
    .replace(/\b(xlink:href|href)="#([^"]+)"/g, (_, attribut, nom) => `${attribut}="#${id}-${nom}"`)
    .trim();
}

// Les dessins déjà préparés : on ne refait pas le travail pour une carte déjà regardée.
const PRETS = new Map();

/*
  Le dessin d'une carte, prêt à poser. C'est une PROMESSE : le fichier arrive un instant
  plus tard, et la carte s'affiche d'abord avec son fond de couleur, vide.
  Rend "" si la carte n'a pas de dessin : la carte reste lisible, sans image.
*/
export function dessinDe(id) {
  if (!PRETS.has(id)) {
    const charger = CHARGEURS[id];
    PRETS.set(id, charger ? charger().then((svg) => preparerLeDessin(svg, id)).catch(() => "") : Promise.resolve(""));
  }
  return PRETS.get(id);
}
