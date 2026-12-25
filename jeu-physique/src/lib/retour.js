/*
  LE RETOUR VERS L'APPLI QUI A OUVERT LE JEU
  ==========================================
  Décision de Jérôme du 19 novembre 2026. En ligne, le jeu est ouvert depuis l'exerciseur
  familial ; il lui faut un bouton pour y revenir. Mais le jeu ne doit rien savoir de
  l'exerciseur, et l'APK n'a nulle part où revenir.

  D'où cette règle : c'est la page qui ouvre le jeu qui dit où revenir, dans son adresse,
  par exemple « /jeu-physique/?retour=/ ». Sans « retour » dans l'adresse (l'APK, ou le
  jeu ouvert seul), pas de bouton.

  Prudence : n'importe qui peut fabriquer une adresse avec un « retour » de son choix. On
  n'accepte donc qu'un chemin du MÊME site, qui commence par une seule barre « / ».
  « //autre-site.fr » ou « https://… » mèneraient ailleurs : refusés.

  Depuis le 28 novembre 2026, la règle est plus serrée, parce que cette adresse sert aussi
  à interroger l'appli et à y envoyer le joueur (voir hote.js). Trois tours sont déjoués :
    - un caractère invisible (tabulation, saut de ligne) : le navigateur l'efface avant de
      lire l'adresse, et « /<tabulation>/autre-site.fr » devient « //autre-site.fr » ;
    - un chemin comme « /.//autre-site.fr/ » : une fois le « . » résolu, il commence par
      deux barres ;
    - une adresse que le lecteur d'adresses du langage ne sait pas lire : refusée, sans casser.
  La règle tient dans estUnCheminDuSite(), que hote.js applique aussi de son côté.
*/

// Un site qui n'existe pas, pour faire lire un chemin par le lecteur d'adresses du langage
// (« .invalid » ne mène nulle part, c'est sa raison d'être).
const SITE_D_ESSAI = "https://site.invalid";

// Les caractères invisibles et l'espace : tout ce qui se range avant « ! » dans la table
// des caractères, et le caractère « effacer » (7F).
const INVISIBLE = /[\u0000-\u0020\u007f]/;

/**
 * Vrai si le texte est un chemin de ce site, et rien d'autre.
 * Reçoit : n'importe quoi (un texte, null…).
 * Renvoie : true pour "/", "/exercices?x=1" ; false pour tout ce qui pourrait mener
 *           ailleurs, et pour tout ce qui n'est pas un texte.
 */
export function estUnCheminDuSite(texte) {
  if (typeof texte !== "string") return false;
  // Une seule barre au début, et pas de barre oblique inversée (que certains navigateurs
  // lisent comme une barre) : sinon on sortirait du site.
  if (!texte.startsWith("/") || texte.startsWith("//") || texte.includes("\\")) return false;
  // Pas de caractère invisible, pas d'espace.
  if (INVISIBLE.test(texte)) return false;
  // Dernière vérification : on fait lire le chemin comme le fera le navigateur. Il doit
  // rester sur le site, et son chemin résolu ne doit pas commencer par deux barres.
  try {
    const adresse = new URL(texte, SITE_D_ESSAI);
    return adresse.origin === SITE_D_ESSAI && !adresse.pathname.startsWith("//");
  } catch {
    return false;                                  // une adresse illisible
  }
}

/*
  LE LIEN QUI QUITTE LE JEU (23 décembre 2026, le retrait de l'ancienne appli : PROCHAINE-TRANCHE.md § 6).
  L'ancienne page des exercices n'existe plus : le jeu est l'appli. « ← Exercices » disparaît. Seul le parent,
  quand il regarde l'écran d'un enfant (l'aperçu : « /apercu/come/ » pour adresse de retour), garde un
  lien pour revenir à sa page.
  Reçoit : l'adresse de retour (adresseDeRetour), ou null.
  Renvoie : { texte: "← Ma page", adresse: "/parent" } en aperçu ; null sinon (pas de lien).
*/
export function lienPourQuitterLeJeu(retour) {
  return estUnApercu(retour) ? { texte: "← Ma page", adresse: "/parent" } : null;
}

/*
  LE JEU OUVERT EN APERÇU (25 décembre 2026, PROCHAINE-TRANCHE.md du 23/12, 23 h 45, § 3). Le parent regarde
  l'écran d'un enfant : l'adresse de retour est « /apercu/come/ ». Le jeu montre alors ce que l'enfant voit,
  « Aujourd'hui » et sa séance, et non les portes, qui sont l'accueil d'un parent qui joue pour lui-même.
  Reçoit : l'adresse de retour (adresseDeRetour), ou null.
  Renvoie : true en aperçu ; false sinon.
*/
export function estUnApercu(retour) {
  return typeof retour === "string" && /^\/apercu\/[a-z0-9_-]{1,32}\/$/.test(retour);
}

/*
  L'étape de l'île des parenthèses qu'une adresse ancienne demande (« ?geste=DIST », 23/12/2026) : les favoris
  et les liens de l'ancienne porte (« /?geste=DIST ») arrivent ainsi sur la série de cette compétence.
  Reçoit : la partie « ?… » de l'adresse, et la fonction qui donne l'étape d'une compétence.
  Renvoie : l'étape (« p1 »), ou null.
*/
export function etapeDuGesteDemande(recherche, etapeDuGeste) {
  const geste = new URLSearchParams(recherche).get("geste");
  return typeof geste === "string" && /^[A-Z][A-Z0-9_]{0,39}$/.test(geste) ? etapeDuGeste(geste) : null;
}

/**
 * L'adresse de retour lue dans la partie « ?… » de l'adresse de la page.
 * Reçoit : cette partie (window.location.search), par exemple "?retour=/".
 * Renvoie : le chemin de retour, ou null s'il n'y en a pas ou s'il mène hors du site.
 */
export function adresseDeRetour(recherche) {
  const retour = new URLSearchParams(recherche).get("retour");
  return estUnCheminDuSite(retour) ? retour : null;
}
