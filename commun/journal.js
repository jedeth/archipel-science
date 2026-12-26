/*
  LE JOURNAL : LES RÈGLES QUE LE JEU ET L'APPLI PARTAGENT
  =======================================================
  Le jeu de sciences tient un JOURNAL : une liste de FAITS datés, qu'on ne fait
  qu'allonger (toute l'histoire est racontée dans jeu-physique/src/lib/journal.js).
  L'appli de la famille garde ce journal, un fichier par enfant, et la page du parent
  le relit.

  Trois programmes lisent donc les mêmes faits :
    - le jeu                 jeu-physique/src/lib/journal.js
    - le serveur de l'appli  olympiade/outils/journal-du-jeu.js
    - la page du parent      olympiade/client/js/journal-du-jeu.js

  Tant que le jeu et l'appli vivaient dans deux dépôts, ces règles étaient recopiées
  d'un côté à l'autre : qui en changeait une ici devait penser à la changer là-bas.
  Depuis la réunion des deux dépôts (4 décembre 2026), elles sont écrites UNE fois,
  ici, et les trois programmes les importent.

  CE QU'ON MET ICI : ce qui doit être pareil partout. La forme d'un fait, le nom des
  sortes de faits, l'ordre des faits, la règle du « Tout effacer ».
  CE QU'ON N'Y MET PAS : ce qui est propre à un seul programme. Le stockage du
  navigateur reste dans le jeu ; les plafonds (poids d'un fait, taille du fichier)
  restent dans le serveur.

  UN FAIT, C'EST UNE FICHE :
    id       : un identifiant tiré au hasard, unique. C'est lui qui reconnaît un doublon.
    quand    : l'instant, à l'heure universelle : "2026-12-05T16:12:03.000Z".
    qui      : l'identifiant de l'enfant, ou null tant que l'appareil ne sait pas qui joue.
    appareil : l'identifiant de l'appareil, tiré au hasard à sa première ouverture.
    fait     : ce qui s'est passé, en un mot : "etape-traversee".
    sur      : sur quoi : le nom de l'étape ou de la carte. null si le fait n'en a pas.
    reprise  : true si le fait a été recopié de l'ancienne mémoire de l'appareil.

  Ce fichier ne contient que des fonctions pures, et n'importe rien : il tourne tel
  quel dans Node, dans Vite et dans un navigateur. Vérifié par journal.test.js.
*/

// ---- Les sortes de faits -----------------------------------------------------------------

// Les sortes de faits que le jeu écrit aujourd'hui. Un fait d'une autre sorte, écrit par
// une version plus récente du jeu, est gardé tel quel : ce n'est pas une erreur.
export const ETAPE_TRAVERSEE = "etape-traversee";
export const CARTE_GAGNEE = "carte-gagnee";
export const PARCOURS_EFFACE = "parcours-efface";

// LA RÉVISION (16 décembre 2026, REVISION.md). Une carte gagnée revient poser sa question ;
// l'enfant la retourne et dit lui-même s'il savait. Ce fait porte un champ de plus que les
// autres, « resultat », qui est obligatoire :
//   { …, fait: "carte-revisee", sur: "boite1", resultat: "su" }
// « sur » est l'identifiant de la carte : pour une carte de l'océan, le nom de son étape.
export const CARTE_REVISEE = "carte-revisee";
// Les trois réponses : « je savais », « à moitié », « je ne savais plus ».
export const SU = "su";
export const A_MOITIE = "a-moitie";
export const OUBLIE = "oublie";
export const RESULTATS_D_UNE_REVISION = [SU, A_MOITIE, OUBLIE];

// L'ÉTAPE EN CONSTRUCTION (19 décembre 2026, V2-F). L'enfant a touché, sur la carte, une étape
// dessinée mais pas encore codée : la fiche lui a dit « en construction ». Le parent le lit sur
// son tableau de bord : c'est la liste de ce qu'il faut construire ensuite.
//   { …, fait: "etape-en-construction", sur: "air5" }
// Un fait au plus par étape, par jour et par joueur.
export const ETAPE_EN_CONSTRUCTION = "etape-en-construction";

// LA CARTE LUE (26 décembre 2026, V3). L'enfant a lu la carte d'une notion qui n'a pas encore
// d'étape : elle entre dans son album en gris, « lue, pas encore jouée ». « sur » est la CLÉ DE LA
// NOTION, jamais une étape :
//   { …, fait: "carte-lue", sur: "produit-cartesien" }
// Un seul fait par notion et par joueur : relire n'en ajoute pas. Ce n'est PAS un gain : la boîte
// de révision (boite-a-cartes.js) ne prend jamais une carte lue.
export const CARTE_LUE = "carte-lue";

// ---- Reconnaître un fait bien écrit ------------------------------------------------------

// Un identifiant (du fait, de l'appareil) : lettres, chiffres, tirets, 64 signes au plus.
export const FORME_D_UN_IDENTIFIANT = /^[A-Za-z0-9_-]{1,64}$/;
// Une sorte de fait : des minuscules, des chiffres et des tirets : "etape-traversee".
export const FORME_D_UNE_SORTE = /^[a-z][a-z0-9-]{0,39}$/;

/**
 * Vrai si le texte est un instant qui existe, écrit comme le jeu l'écrit :
 * "2026-12-05T16:12:03.000Z". On exige cette écriture exacte : ainsi, ranger les textes
 * par ordre alphabétique, c'est ranger les instants du plus ancien au plus récent.
 * Le 30 février a la bonne forme et n'existe pas : on le reconnaît en faisant relire la
 * date par le langage, car une date qui n'existe pas ne se réécrit pas à l'identique.
 */
export function estUnInstant(texte) {
  if (typeof texte !== "string") return false;
  const date = new Date(texte);
  return !Number.isNaN(date.getTime()) && date.toISOString() === texte;
}

/**
 * Vrai si la valeur a la forme d'un fait, SANS regarder le nom de l'enfant (« qui »).
 * Reçoit : n'importe quoi (ce qu'on relit dans un stockage ou sur le réseau n'est jamais sûr).
 * Le nom est laissé de côté parce que chacun le juge à sa façon : le jeu accepte null ou
 * un texte (estUnFait, ci-dessous) ; le serveur exige que ce soit le compte connecté.
 */
export function aLaFormeDUnFait(valeur) {
  if (typeof valeur !== "object" || valeur === null || Array.isArray(valeur)) return false;
  return typeof valeur.id === "string" && FORME_D_UN_IDENTIFIANT.test(valeur.id)
    && estUnInstant(valeur.quand)
    && typeof valeur.appareil === "string" && FORME_D_UN_IDENTIFIANT.test(valeur.appareil)
    && typeof valeur.fait === "string" && FORME_D_UNE_SORTE.test(valeur.fait)
    && (valeur.sur === null || (typeof valeur.sur === "string" && valeur.sur !== ""))
    && (valeur.reprise === undefined || valeur.reprise === true)
    // Une carte lue dit de quelle notion.
    && (valeur.fait !== CARTE_LUE || valeur.sur !== null)
    // Une révision dit quelle carte, et ce que l'enfant a répondu : sans cela, elle ne dit rien.
    && (valeur.fait !== CARTE_REVISEE || (valeur.sur !== null && RESULTATS_D_UNE_REVISION.includes(valeur.resultat)));
}

/**
 * Vrai si la valeur est un fait bien écrit : la forme ci-dessus, et un nom d'enfant qui
 * est soit null (l'appareil ne sait pas encore qui joue), soit un texte.
 * Reçoit : n'importe quoi.
 */
export function estUnFait(valeur) {
  return aLaFormeDUnFait(valeur)
    && (valeur.qui === null || (typeof valeur.qui === "string" && valeur.qui !== ""));
}

// ---- L'ordre des faits -------------------------------------------------------------------

/**
 * Range deux faits : le plus ancien d'abord. À la même milliseconde, l'identifiant
 * départage : l'ordre est ainsi le même sur tous les appareils et sur la page du parent.
 * S'emploie avec sort : faits.sort(duPlusAncienAuPlusRecent).
 */
export function duPlusAncienAuPlusRecent(a, b) {
  if (a.quand !== b.quand) return a.quand < b.quand ? -1 : 1;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

// ---- La règle du « Tout effacer » --------------------------------------------------------

/**
 * Les faits qui comptent aujourd'hui : ceux qui suivent le dernier « Tout effacer ».
 * Ceux d'avant restent dans le journal, mais ni la carte du jeu ni la page du parent ne
 * les comptent plus.
 *
 * UNE REPRISE NE PASSE JAMAIS PAR-DESSUS UN EFFACEMENT (20 décembre 2026, pré-version V2).
 * Un fait « reprise » recopie l'ancienne mémoire d'un appareil (l'ancien carnet, l'ancien
 * Chimiodex), d'avant le journal : ce qu'il raconte a eu lieu avant le 3 décembre 2026, donc
 * avant tout effacement, même s'il est daté du jour de sa recopie. Un vieux téléphone rouvert
 * après une remise à neuf (son journal vide, son ancien carnet plein) recopiait ainsi tout
 * l'ancien parcours APRÈS l'effacement, qui ne servait plus à rien (essayé par
 * jeu-physique/src/lib/remise-a-zero.test.js). S'il y a un effacement, les faits « reprise »
 * qui le suivent ne comptent donc pas. Sans effacement, ils comptent, comme avant.
 *
 * Reçoit : une liste de faits, du plus ancien au plus récent. Renvoie : une nouvelle liste.
 */
export function depuisLeDernierEffacement(faits) {
  // lastIndexOf : le rang du dernier « parcours-efface », ou -1 s'il n'y en a aucun.
  const rang = faits.map((fait) => fait.fait).lastIndexOf(PARCOURS_EFFACE);
  if (rang === -1) return faits.slice();
  return faits.slice(rang + 1).filter((fait) => fait.reprise !== true);
}

// ---- Le jour, à l'heure de l'appareil ----------------------------------------------------

/**
 * Le jour d'un instant, À L'HEURE DE L'APPAREIL : « 2026-12-17 ».
 * Reçoit : un instant écrit à l'heure universelle ("2026-12-16T23:30:00.000Z"), ou une Date.
 * La révision compte ses jours ainsi (REVISION.md § 2, point 8) : pour un enfant, « demain »
 * commence à minuit chez lui. À Paris, l'instant de l'exemple tombe déjà le 17, à 0 h 30.
 * (Écrite dans le jeu le 16/12/2026 ; rangée ici avec la tranche A3, pour la page du parent.)
 */
export function jourLocal(instant) {
  const date = instant instanceof Date ? instant : new Date(instant);
  const deuxChiffres = (nombre) => String(nombre).padStart(2, "0");
  return date.getFullYear() + "-" + deuxChiffres(date.getMonth() + 1) + "-" + deuxChiffres(date.getDate());
}
