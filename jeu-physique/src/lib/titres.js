/*
  LES TITRES DU JEU, POUR L'APPLI DE LA FAMILLE
  =============================================
  Le journal d'un enfant parle des étapes et des cartes par leur NOM DE PROGRAMME :

      « étape air1 traversée », « carte mol-h2o gagnée »

  Ces noms conviennent au jeu, pas à un parent. La page du parent, dans l'appli de la
  famille (olympiade/), veut écrire « Le verre retourné » et « EAU ». Or elle ne peut pas
  lire les fichiers du jeu : elle tourne dans un navigateur, sans assemblage, et les cartes
  du Chimiodex sont écrites en YAML.

  On lui prépare donc UN fichier, commun/titres-du-jeu.js, à la racine du dépôt : la liste
  des titres, et rien d'autre. Ce fichier n'est pas écrit à la main. Un outil l'écrit
  (outils/titres/titres.mjs, lancé par « npm run titres »), et un test vérifie qu'il est à
  jour (titres.test.js) : si une étape change de titre et qu'on oublie de relancer l'outil,
  le test échoue et le dit.

  Ce fichier-ci ne contient que les deux calculs, en fonctions pures : il ne lit et n'écrit
  aucun fichier. C'est l'outil qui lit le jeu et écrit le résultat.
*/

/**
 * Tire des catalogues du jeu les titres que l'appli de la famille affiche.
 * Reçoit : episodes : le dictionnaire EPISODE de src/carte/episodes.js ({ ep1: { titre }, … }) ;
 *          cartes   : la liste CARTES du Chimiodex ([{ id, nom }, …]).
 * Renvoie : { etapes: { ep1: "Le message codé", … }, cartes: { "mol-h2o": "EAU", … } },
 *           dans l'ordre des catalogues. Une étape ou une carte sans titre n'y entre pas.
 */
export function titresDuJeu(episodes, cartes) {
  const estUnTitre = (texte) => typeof texte === "string" && texte !== "";
  const etapes = {};
  for (const [id, episode] of Object.entries(episodes)) {
    if (estUnTitre(episode.titre)) etapes[id] = episode.titre;
  }
  const nomsDesCartes = {};
  for (const carte of cartes) {
    if (estUnTitre(carte.nom)) nomsDesCartes[carte.id] = carte.nom;
  }
  return { etapes, cartes: nomsDesCartes };
}

// Ce que l'outil écrit en tête du fichier, pour qui l'ouvrirait.
const EN_TETE = `/*
  LES TITRES DU JEU DE SCIENCES
  =============================
  FICHIER ÉCRIT PAR UN OUTIL : ne pas le corriger à la main.

  Il donne le titre de chaque étape du jeu et le nom de chaque carte du Chimiodex. La page
  du parent, dans l'appli de la famille, s'en sert pour écrire « Le verre retourné » là où
  le journal de l'enfant dit « air1 ».

  Pour le refaire après avoir ajouté une étape ou changé un titre, depuis jeu-physique :

      npm run titres

  Un test du jeu (src/lib/titres.test.js) échoue tant que ce fichier n'est pas à jour.
*/
`;

/**
 * Écrit le texte du fichier commun/titres-du-jeu.js.
 * Reçoit : ce que rend titresDuJeu. Renvoie : le texte d'un module JavaScript, toujours
 * le même pour les mêmes titres (c'est ce qui permet au test de comparer).
 */
export function texteDesTitres(titres) {
  // JSON.stringify(valeur, null, 2) : une ligne par titre, avec deux espaces de retrait.
  return EN_TETE + "export const TITRES_DU_JEU = " + JSON.stringify(titres, null, 2) + ";\n";
}
