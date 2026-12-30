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
 */
export const NOUVEAUTES = [
  {
    cle: "commenter-en-jouant",
    date: "2026-12-30",
    phrase: "Une poignée à côté de chaque item : tu commentes sans quitter le jeu, et la réponse revient dans le fil.",
    adresse: "#carte",
    cible: null,
  },
  {
    cle: "battement-de-la-relecture",
    date: "2026-12-30",
    phrase: "Les réponses à tes commentaires arrivent toutes seules, sans recharger la page.",
    adresse: "#carte",
    cible: null,
  },
  {
    cle: "visite-guidee",
    date: "2026-12-30",
    phrase: "Cette visite elle-même : un avis sur ta page, et un tour du propriétaire pour tes démonstrations.",
    adresse: "#portes",
    cible: null,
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
  const aMontrer = [...nouveautes].filter((entree) => !dejaVues.has(entree.cle)).sort(laPlusRecenteDAbord);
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
