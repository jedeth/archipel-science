// commun/chapitres-du-moment.js — le chapitre que la classe étudie, réglé par le parent.
//
// (23 décembre 2026, l'entraînement de 4e, lot 1 : PROCHAINE-TRANCHE.md partie A ; ENTRAINEMENT-4E-MATHS.md
// § 2.) Décidé par Jérôme : le chapitre du moment se choisit sur la page du parent, d'après la classe de
// l'enfant. Pour un élève de 4e, chaque chapitre a trois états : PAS ENCORE (rien d'écrit), EN CE MOMENT
// (un seul) et VU EN CLASSE. La séance de l'enfant prend alors 7 exercices du chapitre du moment et 3
// rappels des chapitres vus (jeu-physique/src/seance/programmes.js, seanceDuChapitre).
//
// L'appli range ce réglage dans la progression de l'enfant, clé « chapitresDuMoment » :
//     { "4e-puissances": "en-ce-moment", "4e-triangles": "vu" }
// le jeu le lit chez son hôte (jeu-physique/src/lib/hote.js), avec le reste, et le garde pour les jours
// sans réseau. Ce fichier est le seul endroit où les clés des chapitres et leurs états sont écrits : le
// serveur, la page du parent et le jeu les lisent ici. On en ajoute ; on n'en renomme jamais (ils sont
// dans des progressions).

/** Les chapitres qu'on peut choisir, classe par classe, dans l'ordre de la page. */
export const CHAPITRES_DU_MOMENT = Object.freeze([
  Object.freeze({ cle: '4e-puissances', classe: '4e', nom: 'les puissances' }),
  Object.freeze({ cle: '4e-litteral', classe: '4e', nom: 'le calcul littéral' }),
  Object.freeze({ cle: '4e-equations', classe: '4e', nom: 'les équations' }),
  Object.freeze({ cle: '4e-proportions', classe: '4e', nom: 'la proportionnalité' }),
  Object.freeze({ cle: '4e-triangles', classe: '4e', nom: 'Pythagore' }),
  // La seconde (23/12/2026, le calcul littéral de seconde) : sans chapitre en ce moment, sa séance reste
  // celle d'avant (les vecteurs et la physique), et le calcul littéral n'y entre pas.
  Object.freeze({ cle: '2nde-litteral', classe: '2nde', nom: 'le calcul littéral' }),
  Object.freeze({ cle: '2nde-vecteurs', classe: '2nde', nom: 'les vecteurs' }),
  Object.freeze({ cle: '2nde-physique', classe: '2nde', nom: 'la physique' }),
  // Les fonctions affines (23/12/2026, PROCHAINE-TRANCHE.md partie A : lire une loi affine dans un
  // tableau ou sur une droite, reconnaître sa nature).
  Object.freeze({ cle: '2nde-fonctions', classe: '2nde', nom: 'les fonctions affines' }),
]);

/*
  Les compétences du jeu de chaque chapitre (les identifiants de ses gabarits, dans l'ordre où on les
  apprend). Elles étaient écrites dans le jeu seul (jeu-physique/src/seance/programmes.js) ; depuis le
  23/12/2026 (les devoirs dans le jeu, journal/2026-12-23-tout-dans-le-jeu.md), un devoir peut porter sur
  un chapitre, et l'appli doit savoir compter ses réponses : la liste est écrite ici, une fois, et le jeu
  la lit. Une compétence ne change jamais de nom (elle est dans des progressions).
*/
export const COMPETENCES_DES_CHAPITRES = Object.freeze({
  '4e-puissances': Object.freeze(['pui-valeur', 'pui-base-negative', 'pui-petits-exposants', 'pui-dix-negatif', 'pui-produit', 'pui-quotient', 'pui-puissance', 'pui-prefixe', 'pui-scientifique', 'pui-sci-ecrire']),
  '4e-litteral': Object.freeze(['lit-valeur', 'lit-reduire', 'lit-developper']),
  '4e-equations': Object.freeze(['eq-premier-degre', 'eq-deux-membres']),
  '4e-proportions': Object.freeze(['prop-quatrieme', 'prop-pourcentage']),
  '4e-triangles': Object.freeze(['pyth-hypotenuse', 'pyth-cote', 'pyth-reciproque']),
  // La seconde (23/12/2026) : le calcul littéral, puis les vecteurs et la physique, avec les compétences de
  // leurs programmes.
  '2nde-litteral': Object.freeze(['lit2-double', 'lit2-carre-plus', 'lit2-carre-moins', 'lit2-difference', 'lit2-facteur', 'lit2-facteur-groupe', 'lit2-factoriser-identite', 'lit2-produit-nul']),
  '2nde-vecteurs': Object.freeze([
    'vec-coordonnees', 'vec-somme', 'vec-difference', 'vec-produit', 'vec-milieu',
    'vec-distance', 'vec-gravite', 'vec-point', 'vec-parallelogramme',
  ]),
  // La physique, et depuis le 23/12/2026 (PROCHAINE-TRANCHE.md partie A) isoler une grandeur dans une loi :
  // ces deux-là ne sont que dans le chapitre (la séance de la 2nde sans réglage ne change pas).
  '2nde-physique': Object.freeze([
    'phy-fusion', 'phy-vitesse-moyenne', 'phy-kmh-ms', 'phy-poids', 'phy-chute-hauteur',
    'phy-frequence', 'phy-echo', 'phy-snell', 'phy-noeuds', 'phy-mailles', 'phy-ohm',
    'iso-produit', 'iso-carre',
  ]),
  '2nde-fonctions': Object.freeze(['aff-tableau', 'aff-graphe', 'aff-nature']),
});

/** Les compétences du jeu d'un chapitre (« 4e-puissances »), ou [] pour une clé inconnue. */
export function competencesDuChapitre(cle) {
  return Object.hasOwn(COMPETENCES_DES_CHAPITRES, cle) ? COMPETENCES_DES_CHAPITRES[cle] : [];
}

/** Le chapitre d'une clé (« 4e-puissances »), ou null. */
export function chapitreParCle(cle) {
  return CHAPITRES_DU_MOMENT.find((c) => c.cle === cle) ?? null;
}

/** Les deux états qu'on écrit ; « pas encore » ne s'écrit pas (le chapitre est absent). */
export const EN_CE_MOMENT = 'en-ce-moment';
export const VU_EN_CLASSE = 'vu';
export const ETATS_DES_CHAPITRES = Object.freeze([
  Object.freeze({ valeur: '', libelle: 'pas encore' }),
  Object.freeze({ valeur: EN_CE_MOMENT, libelle: 'en ce moment' }),
  Object.freeze({ valeur: VU_EN_CLASSE, libelle: 'vu en classe' }),
]);

/** Les chapitres d'une classe (« 4e »), dans l'ordre ; [] pour une classe qui n'en a pas. */
export function chapitresDeLaClasse(classe) {
  return CHAPITRES_DU_MOMENT.filter((c) => c.classe === classe);
}

/**
 * Lit un réglage avec méfiance.
 * Reçoit : n'importe quoi.
 * Renvoie : un objet { cle: « en-ce-moment » | « vu » }, rangé dans l'ordre des chapitres, où une clé
 *           inconnue, ou un état inconnu, est ignorée (« pas encore »). Un seul chapitre « en ce
 *           moment » : s'il y en avait plusieurs, le premier dans l'ordre des chapitres le reste, les
 *           autres sont ignorés. {} pour tout ce qui n'est pas un objet.
 */
export function lireLesChapitres(valeur) {
  if (!valeur || typeof valeur !== 'object' || Array.isArray(valeur)) return {};
  const lus = {};
  let unEnCeMoment = false;
  for (const { cle } of CHAPITRES_DU_MOMENT) {
    if (!Object.hasOwn(valeur, cle)) continue;
    const etat = valeur[cle];
    if (etat === EN_CE_MOMENT && !unEnCeMoment) { lus[cle] = EN_CE_MOMENT; unEnCeMoment = true; }
    else if (etat === VU_EN_CLASSE) lus[cle] = VU_EN_CLASSE;
  }
  return lus;
}

/** Le chapitre du moment d'un réglage (sa clé), ou null s'il n'y en a pas. */
export function chapitreEnCeMoment(chapitres) {
  return Object.entries(lireLesChapitres(chapitres)).find(([, etat]) => etat === EN_CE_MOMENT)?.[0] ?? null;
}

/** Les chapitres vus en classe d'un réglage (leurs clés), dans l'ordre des chapitres. */
export function chapitresVus(chapitres) {
  return Object.entries(lireLesChapitres(chapitres)).filter(([, etat]) => etat === VU_EN_CLASSE).map(([cle]) => cle);
}
