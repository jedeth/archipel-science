// client/js/repartir-de-zero.js — la case « Repartir de zéro » de la page du parent (20/12/2026,
// pré-version V2, PROCHAINE-TRANCHE.md partie C).
//
// La VRAIE remise à neuf d'un enfant (outils/compte.js, ecrireLaRemiseANeuf : la même que la
// commande « remettre-a-neuf ») efface ses cartes gagnées, ses révisions et tout son parcours, sur
// tous ses appareils. On la demande donc avec une confirmation ferme : retaper le nom de l'enfant,
// tel que l'écrit son onglet. La page le vérifie avant d'envoyer, le serveur le revérifie : les
// deux lisent la règle ici.

/**
 * Le nom tapé redit-il celui de l'enfant ? Les majuscules, les accents et les espaces autour ne
 * comptent pas : « Côme » redit « come ».
 * Reçoit : la saisie (n'importe quoi), et l'identifiant de l'enfant (« come »).
 * Renvoie : true ou false.
 */
export function confirmationValable(saisie, identifiant) {
  if (typeof saisie !== 'string' || typeof identifiant !== 'string' || identifiant === '') return false;
  const simple = (texte) => texte.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  return simple(saisie) === simple(identifiant);
}

// Ce que la case dit au parent, avant qu'il tape : ce qui repart de zéro, ce qui ne bouge pas. La
// commande « remettre-a-neuf » (outils/compte.js) dit les mêmes listes : elle les lit ici.
// Les deux réglages de la page du parent (l'en-tête des cartes, les étapes en préparation) sont rangés
// dans la progression de l'enfant : la progression neuve les remet à leur valeur de départ.
export const CE_QUI_REPART = 'ses étapes, ses cartes gagnées et ses révisions dans le jeu de sciences, sur tous ses appareils ; dans les exercices, ses tentatives, ses étapes dorées, son compagnon, ses défis et le nom donné à l’appli ; et ses deux réglages de la page du parent (l’en-tête des cartes, les étapes en préparation)';
export const CE_QUI_RESTE = 'son mot de passe, ses appareils de confiance, ses devoirs, et les autres comptes';
