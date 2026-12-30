// commun/items.js — nommer un item du parcours pédagogique (30/12/2026).
//
// Rôle : un commentaire de relecture se pose « sur » quelque chose. Ce fichier dit ce qu'est ce
// quelque chose, et comment on l'écrit en clair dans le bandeau.
//
// NOMMER N'EST PAS NAVIGUER. C'est la règle de ce fichier, et elle vient d'une contradiction
// trouvée par une relecture le 29/12/2026. La conception de la visite guidée a tranché le 28/12
// que « le vocabulaire des adresses de l'océan s'arrête à l'île » : ni une notion ni une carte
// n'a d'adresse, elles se montrent dans un panneau à l'intérieur d'un écran, et inventer une
// adresse par notion serait une tranche entière côté jeu. Un commentaire n'a pas besoin de cela.
// Il a besoin d'un NOM : un nom désigne, il ne mène nulle part. D'où deux vocabulaires qui se
// recouvrent sans se confondre — les noms ici, les adresses de navigation ailleurs.
//
// Conséquence pratique : rien dans ce fichier ne construit d'adresse, et la pastille qui marque
// un item dans le jeu ne l'emmène nulle part.
//
// Un nom s'écrit « <sorte>:<clé> ». Les sortes s'ajoutent, ne se renomment pas, comme le reste du
// dépôt. Pur, sans dépendance : le jeu, le serveur et la page du parent l'importent tous les trois.

/**
 * Les sortes d'item qu'on sait nommer, dans l'ordre où la conception les présente (§ 5.2).
 * On ajoute à cette liste, on n'en retire ni n'en renomme aucune : un commentaire de trois
 * semaines doit rester lisible.
 */
export const SORTES_D_ITEM = ['etape', 'carte', 'notion', 'figure', 'ecran'];

/**
 * La longueur d'un nom, au plus. C'est le plafond de « sur » côté serveur (SIGNES_DU_SUJET,
 * outils/journal-du-jeu.js) : un nom plus long serait refusé au dépôt, donc il n'est pas un nom.
 */
export const SIGNES_D_UN_NOM = 80;

/**
 * La forme d'un nom : une sorte déclarée, deux points, une clé.
 * La clé a la forme d'un identifiant du dépôt (FORME_D_UN_IDENTIFIANT, commun/journal.js) :
 * lettres, chiffres, tiret et tiret bas.
 */
export const FORME_D_UN_NOM = new RegExp(`^(${SORTES_D_ITEM.join('|')}):[A-Za-z0-9_-]{1,64}$`);

/**
 * Le nom en clair de chaque sorte, tel que le bandeau l'écrit.
 * « Carte de notion » et « Notion » diffèrent exprès : l'une est la carte à collectionner,
 * l'autre la notion qu'elle porte.
 */
const NOMS_DES_SORTES = {
  etape: 'Étape',
  carte: 'Carte de notion',
  notion: 'Notion',
  figure: 'Figure',
  ecran: 'Écran',
};

/**
 * Les écrans du jeu, par la clé qu'on leur donne ici.
 *
 * Attention : ce ne sont PAS des adresses que le jeu connaît déjà. Les seules adresses que le jeu
 * sait lire sont « #portes », « #brique », « #chapitre-<clé> », « #film », « #reviser » et
 * « #ocean-… » : « Ma séance », l'atelier, la chasse et un exercice n'en ont aucune. Comme un nom
 * ne mène nulle part, cela n'empêche rien : on leur en donne un. C'est ce qui rend TOUT écran du
 * jeu commentable sans ajouter une seule adresse de navigation.
 *
 * La liste s'allonge quand une tranche couvre un écran de plus.
 */
export const ECRANS = {
  'ma-seance': 'Ma séance',
  'atelier': "L'atelier",
  'chasse': "La chasse à l'erreur",
  'portes': 'Les portes',
  'ocean': "L'océan",
  'ocean-cartes': 'La planche des cartes',
  'reviser': 'Réviser',
  'film': 'Le film',
  'aujourd-hui': 'Ma journée',
  'exercice': 'Un exercice',
  // Les écrans de passage, ajoutés le 30/12/2026 pour le filet de relecture (§ 4.1) : partout
  // où aucune poignée d'item n'est posée, on peut encore commenter l'écran où l'on est.
  'album': 'Mon album',
  'chapitres': 'Les chapitres',
  'liste': 'La liste des épisodes',
  'arcade': "La salle d'arcade",
};

/**
 * Est-ce un nom d'item ?
 * Reçoit : n'importe quoi.
 * Renvoie : vrai pour une chaîne qui a la forme d'un nom et qui tient dans les 80 signes de
 *           « sur ». Tout le reste est faux, y compris un objet qui porterait une sorte et une
 *           clé : un nom est une chaîne, et c'est ce qui part dans le fichier.
 */
export function estUnNomDItem(valeur) {
  return typeof valeur === 'string' && valeur.length <= SIGNES_D_UN_NOM && FORME_D_UN_NOM.test(valeur);
}

/**
 * Coupe un nom en deux.
 * Reçoit : un nom d'item.
 * Renvoie : { sorte, cle }, ou null si ce n'en est pas un. On ne devine pas : une valeur qui
 *           n'est pas un nom ne rend pas une moitié de réponse.
 */
export function sorteEtCle(nom) {
  if (!estUnNomDItem(nom)) return null;
  const separation = nom.indexOf(':');
  return { sorte: nom.slice(0, separation), cle: nom.slice(separation + 1) };
}

/**
 * Le titre d'un item, cherché là où il est rangé.
 * Reçoit : la sorte, la clé, et les titres du jeu (commun/titres-du-jeu.js).
 * Renvoie : le titre, ou la clé brute si les titres ne la connaissent pas.
 *
 * Une FIGURE se cherche dans les étapes : elle est rangée par clé d'étape (FIGURES,
 * jeu-physique/src/ocean/figures.js), pas par numéro — le numéro de la fabrique n'est que le
 * rang dans l'île. C'est pourquoi « figure:ep1 » et « etape:ep1 » coexistent et portent le même
 * titre : seule la sorte les distingue, et le bandeau la dit.
 */
function titreDeLItem(sorte, cle, titres) {
  const ou = {
    etape: titres?.etapes,
    figure: titres?.etapes,
    carte: titres?.cartes,
    notion: titres?.cartes,
    ecran: ECRANS,
  }[sorte];
  const titre = ou?.[cle];
  return typeof titre === 'string' && titre !== '' ? titre : cle;
}

/**
 * La phrase que le bandeau écrit au-dessus de la zone de texte.
 * Reçoit : nom    : un nom d'item ;
 *          titres : les titres du jeu (TITRES_DU_JEU), ou rien du tout.
 * Renvoie : « Étape · Le message codé », « Figure · Le message codé », « Écran · Ma séance »…
 *           Une clé que les titres ne connaissent pas rend la CLÉ BRUTE (« Étape · parts3ebis »)
 *           plutôt qu'une phrase vide : une île retirée, ou une clé d'un commit plus récent, ne
 *           doit pas rendre un commentaire illisible trois semaines plus tard. Ce qui n'est pas
 *           un nom d'item est rendu tel quel, pour la même raison.
 */
export function libelleDeLItem(nom, titres) {
  const parts = sorteEtCle(nom);
  if (parts === null) return nom;
  return `${NOMS_DES_SORTES[parts.sorte]} · ${titreDeLItem(parts.sorte, parts.cle, titres)}`;
}
