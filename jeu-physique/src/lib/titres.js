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

  Ce fichier-ci ne contient que les calculs, en fonctions pures : il ne lit et n'écrit aucun
  fichier. C'est l'outil qui lit le jeu et écrit le résultat.

  LA SÉANCE (tranche E4, 11 décembre 2026). La page du parent montre aussi les vecteurs de
  « Ma séance » : leur nom (« Les coordonnées d'un vecteur »), les façons de répondre que chacun
  admet (la distance n'a pas de tuiles) et le libellé de chaque erreur (« x et y échangés »).
  Ils sont écrits dans le jeu (src/olympiade/vecteurs.js et src/seance/modes.js) ; le même
  fichier commun les lui apporte, dans une troisième partie, « seance ».

  LA RÉVISION (tranche A3, 16 décembre 2026). La page du parent dit combien de cartes sont à
  revoir aujourd'hui. Seules les cartes de l'océan se révisent, et toutes les étapes n'ont pas
  de carte : une quatrième partie, « revisables », donne la liste des étapes qui en ont une.

  LES CARTES DES PARENTHÈSES (16 décembre 2026). La page du parent compte toutes les cartes
  gagnées en une ligne : celles de l'océan, celles du Chimiodex, et celles de l'île des
  parenthèses, où une carte est gagnée quand l'appli a validé la compétence de son étape. Une
  cinquième partie, « parentheses », donne les onze compétences de l'île (« DIST », « SIGNE »…).

  LES ÎLES (19 décembre 2026, V2-F). Le tableau de bord du parent dit où en est l'enfant île par
  île (« Les parts du gâteau : 3 étapes sur 10 ») et range les étapes en construction qu'il a
  touchées. Une sixième partie, « iles », donne pour chaque île de la carte son nom et ses étapes,
  dans l'ordre du sentier : { parts: { nom: "Les parts du gâteau", etapes: ["parts1", …] }, … }.
*/

/**
 * Tire des catalogues du jeu les titres que l'appli de la famille affiche.
 * Reçoit : episodes : le dictionnaire EPISODE de src/carte/episodes.js ({ ep1: { titre }, … }) ;
 *          cartes   : la liste CARTES du Chimiodex ([{ id, nom }, …]) ;
 *          seance   : ce que rend seanceDuJeu (plus bas), les compétences de « Ma séance » avec
 *                     leur nom, leurs façons et les libellés de leurs erreurs ; {} si on ne la donne pas ;
 *          cartesDeLOcean : la liste CARTES de src/ocean/cartes.js ([{ etape }, …]) ; [] si on ne la donne pas ;
 *          etapesDesParentheses : ETAPES_DES_PARENTHESES de src/carte/parentheses.js ; [] si on ne la donne pas ;
 *          lignes   : LIGNES de src/carte/episodes.js ([{ cle, nom, episodes: [{ id }] }]) ; [] si on ne la donne pas.
 * Renvoie : { etapes: { ep1: "Le message codé", … }, cartes: { "mol-h2o": "EAU", … },
 *             seance: { "vec-somme": { nom, facons, erreurs }, … },
 *             revisables: ["parts1", …] : les étapes qui ont une carte de l'océan,
 *             parentheses: ["DIST", …] : les compétences de l'île des parenthèses, une par carte,
 *             iles: { parts: { nom, etapes: ["parts1", …] }, … } : les îles de la carte et leurs étapes },
 *           dans l'ordre des catalogues. Une étape ou une carte sans titre n'y entre pas ; la
 *           séance est recopiée telle quelle.
 */
export function titresDuJeu(episodes, cartes, seance = {}, cartesDeLOcean = [], etapesDesParentheses = [], lignes = []) {
  const estUnTitre = (texte) => typeof texte === "string" && texte !== "";
  const etapes = {};
  for (const [id, episode] of Object.entries(episodes)) {
    if (estUnTitre(episode.titre)) etapes[id] = episode.titre;
  }
  const nomsDesCartes = {};
  for (const carte of cartes) {
    if (estUnTitre(carte.nom)) nomsDesCartes[carte.id] = carte.nom;
  }
  // De chaque carte de l'océan, on ne garde que le nom de son étape : c'est son identifiant.
  const revisables = cartesDeLOcean.map((carte) => carte.etape).filter(estUnTitre);
  // De chaque étape de l'île des parenthèses, on ne garde que le nom de sa compétence.
  const parentheses = etapesDesParentheses.map((etape) => etape.geste).filter(estUnTitre);
  // De chaque île, son nom et le nom de ses étapes, rien d'autre (ni résumé, ni dessin).
  const iles = {};
  for (const ligne of lignes) {
    if (!estUnTitre(ligne.cle) || !estUnTitre(ligne.nom)) continue;
    iles[ligne.cle] = { nom: ligne.nom, etapes: (ligne.episodes ?? []).map((episode) => episode.id).filter(estUnTitre) };
  }
  return { etapes, cartes: nomsDesCartes, seance, revisables, parentheses, iles };
}

/**
 * Tire des gabarits de la séance ce que la page du parent en affiche (tranche E4).
 * Reçoit : ids           : les compétences de la séance, programme après programme
 *                          (TOUTES_LES_COMPETENCES, de src/seance/programmes.js) ;
 *          gabarits      : le dictionnaire des gabarits (GABARIT_DE_LA_SEANCE, du même fichier) ;
 *          faconsAdmises : la fonction qui dit les façons de répondre qu'une compétence admet
 *                          (celle de src/seance/modes.js) ;
 *          programmeDe   : la fonction qui dit le programme d'une compétence (programmeDuGabarit,
 *                          la séance commune du 20/12/2026), ou rien.
 * Renvoie : { "vec-coordonnees": { nom, facons, erreurs: { SIGNE: "A − B au lieu de B − A", … },
 *           programme: { cle: "vecteurs", nom: "les vecteurs" } }, … }, dans l'ordre des ids. Rien
 *           d'autre ne sort du gabarit. Sans programmeDe, pas de « programme ».
 * Lève une erreur pour une compétence sans gabarit, ou un gabarit sans libellés : l'outil
 * s'arrête plutôt que d'écrire un fichier où il manquerait des noms.
 */
export function seanceDuJeu(ids, gabarits, faconsAdmises, programmeDe = () => null) {
  const seance = {};
  for (const id of ids) {
    const g = gabarits[id];
    if (!g) throw new Error(`seanceDuJeu : pas de gabarit « ${id} »`);
    if (typeof g.libelles !== "object" || g.libelles === null) throw new Error(`seanceDuJeu : le gabarit « ${id} » n'a pas de libellés`);
    // { ...g.libelles } : une copie, pour que le fichier écrit ne partage rien avec le jeu.
    seance[id] = { nom: g.nom, facons: [...faconsAdmises(id)], erreurs: { ...g.libelles } };
    // Le programme de la compétence (la séance commune) : la page du parent groupe par programme.
    const programme = programmeDe(id);
    if (programme) seance[id].programme = { cle: programme.cle, nom: programme.nom };
  }
  return seance;
}

// Ce que l'outil écrit en tête du fichier, pour qui l'ouvrirait.
const EN_TETE = `/*
  LES TITRES DU JEU DE SCIENCES
  =============================
  FICHIER ÉCRIT PAR UN OUTIL : ne pas le corriger à la main.

  Il donne le titre de chaque étape du jeu et le nom de chaque carte du Chimiodex. La page
  du parent, dans l'appli de la famille, s'en sert pour écrire « Le verre retourné » là où
  le journal de l'enfant dit « air1 ». La partie « seance » donne, pour chaque compétence de
  « Ma séance », son nom, ses façons de répondre et le libellé de chacune de ses erreurs.
  La partie « revisables » donne les étapes qui ont une carte de l'océan : celles-là se révisent.
  La partie « parentheses » donne les compétences de l'île des parenthèses : une carte par compétence validée.

  Pour le refaire après avoir ajouté une étape, changé un titre ou un libellé, depuis jeu-physique :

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
