/*
  LES NOUVEAUTÉS, UNE LIGNE PAR FONCTIONNALITÉ
  ============================================
  Tranche T2 de la visite guidée (30/12/2026). Conception :
  olympiade/docs/superpowers/specs/2026-12-27-visite-guidee-design.md

  POURQUOI CE FICHIER EXISTE. Les fonctionnalités ne se déduisent d'aucun fichier du dépôt : une
  île neuve se compte, une fonctionnalité non. Elle demande une ligne écrite à la main.

  QUI L'ÉCRIT, ET QUAND (décision 11) : **Claude Code, dans la tranche qui la construit**, comme il
  tient déjà le journal. Elle part dans la PR, Jérôme la voit en la relisant. OUBLIÉE, ELLE EST
  OUBLIÉE POUR TOUJOURS : personne ne repassera derrière.

  LA CLÉ NE SE RENOMME JAMAIS. C'est elle que le repère de Jérôme garde comme « vue » — la même
  règle que les clés de notions et les identifiants d'étapes (CLAUDE.md : on ajoute, on ne renomme
  jamais). La renommer ferait réapparaître une nouveauté déjà vue.

  LA DATE EST AFFICHÉE, JAMAIS COMPARÉE (décision 9). C'est tout le sens du changement du 28/12 :
  une branche poussée le 27 et fusionnée le 2 janvier, alors qu'une mise en ligne a eu lieu le 28,
  naîtrait « déjà vue » si l'on comparait des dates — et ne s'afficherait jamais.
*/

/** Le nombre d'arrêts d'une visite fabriquée, au plus. Voir visiteDesNouveautes. */
export const PLAFOND_DES_ARRETS = 4;

/**
 * Une entrée par fonctionnalité, pas par tranche : une tranche qui en apporte deux écrit deux
 * lignes. La plus récente en premier n'est pas une obligation — le tri se fait au calcul.
 *
 * « lien: null » EST OBLIGATOIRE, et ce n'est pas une formalité : le bandeau choisit entre
 * « Suivant ▸ » et un lien par « arret.lien !== null ». Sans le champ, undefined passait pour un
 * lien, et la visite des nouveautés affichait « Y aller ▸ » vers nulle part (trouvé le 30/12 par
 * une capture du banc). Un essai de src/visite/visites.test.js le garde.
 */
export const NOUVEAUTES = [
  {
    cle: "commenter-en-jouant",
    date: "2026-12-30",
    phrase: "Une poignée à côté de chaque item : tu commentes sans quitter le jeu, et la réponse revient dans le fil.",
    adresse: "#carte",
    cible: null,
    lien: null,
  },
  {
    cle: "battement-de-la-relecture",
    date: "2026-12-30",
    phrase: "Les réponses à tes commentaires arrivent toutes seules, sans recharger la page.",
    adresse: "#carte",
    cible: null,
    lien: null,
  },
  {
    cle: "visite-guidee",
    date: "2026-12-30",
    phrase: "Cette visite elle-même : un avis sur ta page, et un tour du propriétaire pour tes démonstrations.",
    adresse: "#portes",
    cible: null,
    lien: null,
  },
];

/** La plus récente d'abord ; à date égale, la clé départage, pour que l'ordre soit le même partout. */
function laPlusRecenteDAbord(a, b) {
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  return a.cle < b.cle ? -1 : a.cle > b.cle ? 1 : 0;
}

/**
 * La visite des nouveautés — celle qui n'est écrite nulle part, mais FABRIQUÉE.
 * Reçoit : nouveautes : la liste des entrées (NOUVEAUTES, ou une liste d'essai) ;
 *          vues       : les clés que le repère a déjà marquées vues.
 * Renvoie : { arrets, restent }
 *   arrets  : les entrées non vues, la plus récente d'abord, QUATRE AU PLUS ;
 *   restent : combien n'ont pas tenu dans les quatre. Elles ne sont PAS marquées vues, donc elles
 *             reviendront à la prochaine ouverture.
 * Si rien ne reste à montrer, « arrets » est vide — et la porte n'apparaît pas du tout.
 *
 * POURQUOI UN PLAFOND : les visites écrites à la main comptent « trois ou quatre » arrêts
 * (décision 7). Après trois semaines sans mise en ligne, celle-ci en compterait quinze, et ce ne
 * serait plus une visite mais la liste interminable que les anti-buts interdisent.
 */
export function visiteDesNouveautes(nouveautes, vues) {
  const dejaVues = new Set(vues);
  return laVisite(nouveautes.filter((entree) => !dejaVues.has(entree.cle)));
}

/**
 * La même visite, mais à partir des clés À MONTRER plutôt que des clés vues.
 * Reçoit : nouveautes : la liste des entrées ; cles : les clés que la note du navigateur demande.
 * Renvoie : { arrets, restent }, comme visiteDesNouveautes.
 *
 * POURQUOI LES DEUX SENS EXISTENT. La page du parent connaît le repère et fait le tri : elle sait
 * ce qui est vu. Le jeu, lui, ne connaît pas le repère et ne le connaîtra jamais pour un compte
 * élève comme `test` — il reçoit seulement, par la note du navigateur, la liste de ce qu'il faut
 * montrer. Chacun appelle donc le sens qu'il peut.
 *
 * UNE CLÉ INCONNUE EST IGNORÉE, et c'est un vrai cas : la copie hors ligne du jeu garde l'ancienne
 * version jusqu'à la fermeture des pages, si bien qu'une page du parent plus récente que le jeu
 * servi peut nommer une nouveauté que ce jeu-là ne connaît pas encore.
 */
export function visiteDesCles(nouveautes, cles) {
  const demandees = new Set(cles);
  return laVisite(nouveautes.filter((entree) => demandees.has(entree.cle)));
}

/** Le tri, le plafond, et la phrase qui dit ce qui reste : ce que les deux sens partagent. */
function laVisite(choisies) {
  const aMontrer = [...choisies].sort(laPlusRecenteDAbord);
  const gardees = aMontrer.slice(0, PLAFOND_DES_ARRETS);
  const restent = aMontrer.length - gardees.length;
  // Le dernier arrêt dit ce qui attend encore : sans cela, les nouveautés au-delà du plafond
  // existeraient sans que rien ne les annonce.
  const arrets = gardees.map((entree, rang) => (
    restent > 0 && rang === gardees.length - 1
      ? { ...entree, phrase: `${entree.phrase} (Et ${restent} autre${restent > 1 ? "s" : ""} nouveauté${restent > 1 ? "s" : ""} à voir la prochaine fois.)` }
      : { ...entree }
  ));
  return { arrets, restent };
}
