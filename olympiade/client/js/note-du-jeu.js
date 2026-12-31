// client/js/note-du-jeu.js — effacer la note que le jeu de sciences garde sur l'appareil.
//
// Rôle : sur la carte du jeu, l'île « Les parenthèses » dore les étapes que l'appli a
// validées. Le jeu les lit dans le compte (GET /api/progression), puis en garde une
// NOTE dans le navigateur, pour dessiner la carte quand le réseau manque. Dans son
// dépôt : src/lib/hote.js, clé « jeu-physique:hote:v1 ».
//
// Le souci : cette note ne dit pas à qui elle est. Sur un téléphone partagé, Côme se
// déconnecte, Saul se connecte, le réseau tombe : la carte de Saul montrerait les
// étapes dorées de Côme. Le jeu ne peut pas s'en défendre seul, il ne connaît pas les
// comptes. C'est donc l'appli, qui sait quand le compte change, qui efface la note :
//   - à chaque connexion (client/connexion.html, qui recopie le préfixe plutôt que de
//     charger ce module : c'est un choix, il épargne un aller-retour au serveur au
//     moment précis où la page s'en va) ;
//   - à chaque déconnexion, de l'élève (interface.js) comme du parent (parent.js).
// Une session qui expire sans déconnexion laisse la note en place : c'est la connexion
// suivante qui l'efface. Le jeu ne l'oublie de lui-même que s'il est ouvert à ce
// moment-là et que le serveur lui répond 401.
//
// Ce que ce module ne couvre pas : un onglet du jeu resté OUVERT pendant qu'un autre
// enfant se connecte dans un second onglet. Le jeu garde alors en mémoire les étapes
// du premier jusqu'à ce qu'on recharge sa page. La défense est à écrire dans le jeu
// (voir le registre de la tranche 18, livraison 2).
//
// Rien ne se perd : la note n'est qu'une copie. Les étapes dorées sont dans la
// progression, sur le serveur ; le jeu les relit dès que la carte s'affiche.
// Ce que l'enfant a gagné DANS le jeu (son parcours, ses cartes du Chimiodex) porte
// d'autres noms et n'est jamais touché : test/note-du-jeu.test.js le garde.
//
// Module sans dépendance. À lire après porte.js, qui tient l'autre moitié du lien
// entre l'appli et le jeu.

/**
 * Le début du nom de la note. On efface tout ce qui commence ainsi, et pas seulement
 * « …:v1 » : le jour où le jeu change la forme de sa note, il la renomme « …:v2 », et
 * une clé exacte recopiée ici cesserait d'effacer sans que rien ne le signale.
 */
export const PREFIXE_DE_LA_NOTE_DU_JEU = 'jeu-physique:hote:';

/**
 * La note de visite (30/12/2026), posée par la page du parent pour emmener Jérôme dans le
 * jeu, au premier arrêt de la visite des nouveautés. Elle ne porte que des clés de
 * nouveautés — aucune donnée d'enfant — mais elle s'efface aux mêmes moments, pour une
 * raison simple : sur un téléphone partagé, une note oubliée lancerait une visite guidée
 * dans la figure de l'enfant qui se connecte ensuite.
 *
 * LA FILE DE RELECTURE (« jeu-physique:relecture: ») N'EST PAS DANS CETTE LISTE, et c'est
 * voulu : une remarque tapée hors réseau attend son tour, et une déconnexion ne la jette pas.
 */
export const PREFIXE_DE_LA_NOTE_DE_VISITE = 'jeu-physique:visite:';

/** Tous les débuts de nom que l'on efface. */
const PREFIXES_A_EFFACER = [PREFIXE_DE_LA_NOTE_DU_JEU, PREFIXE_DE_LA_NOTE_DE_VISITE];

/**
 * Efface la note du jeu de sciences.
 * Reçoit : un carnet (un Storage : length, key, removeItem) ; par défaut celui du
 *          navigateur. Les tests en passent un faux.
 * Renvoie : rien. Ne lève jamais : un navigateur peut refuser l'accès au carnet
 *           (navigation privée, réglage strict), et ni la connexion ni la
 *           déconnexion ne doivent en souffrir.
 */
export function oublierLaNoteDuJeu(carnet) {
  try {
    // Le carnet du navigateur se lit ICI, dans le « try » : y accéder peut déjà lever.
    const pages = carnet ?? globalThis.localStorage;
    // D'abord relever les noms, ensuite effacer : retirer une page pendant qu'on
    // feuillette décale les rangs, et la suivante passerait entre les doigts.
    const notes = [];
    for (let rang = 0; rang < pages.length; rang += 1) {
      const nom = pages.key(rang);
      if (typeof nom === 'string' && PREFIXES_A_EFFACER.some((debut) => nom.startsWith(debut))) notes.push(nom);
    }
    for (const nom of notes) pages.removeItem(nom);
  } catch { /* tant pis : la carte relira le compte à sa prochaine ouverture */ }
}
