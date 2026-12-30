/*
  L'INTERRUPTEUR : CE QUE LE BOUTON MONTRE
  =========================================
  Tranché par Jérôme le 30 décembre 2026 (forme A), contre un appui long sur le titre et contre
  une adresse à retenir : un bouton visible sur l'écran d'accueil.

  IL NE RETIRE AUCUN DROIT. Il masque le MOBILIER, et seulement sur cet appareil : rien ne
  s'efface, rien ne se dépose en moins, et un commentaire qui attendait le réseau part quand
  même. C'est un interrupteur de lumière, pas une clé.

  À QUOI IL SERT : relire le parcours TEL QUE L'ENFANT LE VOIT. Un relecteur qui garde ses
  poignées sous les yeux finit par ne plus voir l'écran ; et quand Jérôme passe le téléphone à
  Côme, le jeu doit redevenir le jeu.
*/

/**
  L'apparence du bouton.
  Reçoit : l'état de la relecture ({ droit, montre, enAttente }).
  Renvoie : NULL sans le droit — le bouton n'existe pas, il n'est pas « grisé » ; sinon
            { mot, plein, enfonce, attente } :
              mot      ce qui est écrit dessus ;
              plein    vrai = bleu plein (le mobilier s'affiche) ; faux = gris cerné ;
              enfonce  la même chose, pour aria-pressed ;
              attente  « 2 en attente » quand des commentaires n'ont pas pu partir, et '' quand
                       le mobilier est MASQUÉ : écran masqué, le jeu doit être exactement celui
                       de l'enfant, pas même un chiffre (corollaire du § 5.4).
*/
export function apparenceDeLInterrupteur({ droit, montre, enAttente = 0 }) {
  if (droit !== true) return null;
  return {
    mot: "Relecture",
    plein: montre === true,
    enfonce: montre === true,
    attente: montre === true && enAttente > 0 ? `${enAttente} en attente` : "",
  };
}
