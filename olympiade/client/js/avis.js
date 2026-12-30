// client/js/avis.js — ce que l'avis DIT sur la page du parent (30/12/2026, visite guidée T6).
//
// Rôle : les phrases, les liens et les silences. Fonctions pures ; parent.js n'a plus qu'à poser
// des éléments. C'est ce qui permet d'éprouver l'avis sans navigateur.
//
// TROIS SILENCES, QUI NE SE DISENT PAS DE LA MÊME FAÇON :
//   · la planche est MUETTE (on ne sait pas situer le repère, ou la copie hors ligne est en
//     écart) → on ne montre pas la planche. MAIS LES NOUVEAUTÉS RESTENT : elles ne se comptent
//     pas, elles se nomment, et leurs clés ne dépendent d'aucune version ;
//   · il n'y a RIEN de neuf (on sait) → la section entière disparaît. Une section qui dit « rien »
//     chaque jour cesse d'être lue, et le jour où elle dira quelque chose, personne ne regardera ;
//   · une sorte est à zéro → elle ne fait pas de ligne, plutôt que « 0 carte de notion ».
//
// CHAQUE NOM MÈNE À L'ÎLE QUI LE PORTE, jamais à la chose elle-même : une figure et une notion
// n'ont pas d'écran à elles, une île si. SANS PORTEUR, LE NOM N'EST PAS CLIQUABLE — c'est le cas
// le plus fréquent (835 notions pour 26 cartes), et un lien qui mène nulle part serait pire
// qu'un nom seul : ce serait « un arrêt qui casse en silence », l'anti-but de la conception.

/** Le nom de chaque sorte, au singulier et au pluriel. L'ordre est celui de la planche. */
const SORTES = [
  { cle: 'ile', un: 'île', plusieurs: 'îles' },
  { cle: 'notion', un: 'notion', plusieurs: 'notions' },
  { cle: 'carte', un: 'carte de notion', plusieurs: 'cartes de notion' },
  { cle: 'figure', un: 'figure', plusieurs: 'figures' },
];

/**
 * « 2 îles », « 1 notion ».
 * Reçoit : la clé de la sorte, et son nombre.
 * Renvoie : la phrase, ou NULL à zéro — une sorte à zéro ne fait pas de ligne.
 */
export function phraseDuCompte(sorte, nombre) {
  const mots = SORTES.find((s) => s.cle === sorte);
  if (mots === undefined || !(nombre > 0)) return null;
  return `${nombre} ${nombre === 1 ? mots.un : mots.plusieurs}`;
}

/** « 3 étapes », « 1 étape de plus » : ce qu'une île ajoute à son nom. */
function ceQueLIleDitDElleMeme({ neuve, etapesNeuves }) {
  const etapes = etapesNeuves === 1 ? '1 étape' : `${etapesNeuves} étapes`;
  if (neuve) return etapesNeuves > 0 ? `, neuve, ${etapes}` : ', neuve';
  return `, ${etapes} de plus`;
}

/**
 * Les lignes de la planche, une par sorte qui a quelque chose à dire.
 * Reçoit : la planche, telle que GET /api/parent/nouveautes la rend (avec nomsDesIles, porteurs).
 * Renvoie : [{ sorte, compte, noms: [{ texte, ile }], autres }]
 *           ile : la clé de l'île vers laquelle lier, ou NULL — le nom reste alors du texte.
 *           autres : « + 416 autres », ou null.
 *           UNE LISTE VIDE si la planche est muette : la page ne dit rien plutôt que n'importe quoi.
 */
export function lignesDeLaPlanche(planche) {
  if (planche === null || typeof planche !== 'object' || planche.muette === true) return [];
  const nomsDesIles = planche.nomsDesIles ?? {};
  const porteurs = planche.porteurs ?? {};
  const lignes = [];
  for (const { cle } of SORTES) {
    const sorte = planche.sortes?.[cle];
    const compte = phraseDuCompte(cle, sorte?.nombre ?? 0);
    if (compte === null) continue;
    const noms = (sorte.noms ?? []).map((nom) => (cle === 'ile'
      // Une île se nomme par son nom, et dit si elle est neuve ou si elle a grandi.
      ? { texte: `${nomsDesIles[nom.cle] ?? nom.cle}${ceQueLIleDitDElleMeme(nom)}`, ile: nom.cle }
      // Le reste se nomme par sa clé, et mène à l'île qui le porte, s'il y en a une.
      : { texte: nom, ile: porteurs[`${cle}:${nom}`] ?? null }));
    lignes.push({ sorte: cle, compte, noms, autres: sorte.autres > 0 ? `+ ${sorte.autres} autres` : null });
  }
  return lignes;
}

/**
 * L'avis a-t-il quelque chose à dire ?
 * Reçoit : la réponse de GET /api/parent/nouveautes.
 * Renvoie : faux si la section doit rester cachée. Une section qui dit « rien de neuf » chaque
 *           jour cesse d'être lue, et le jour où elle dira quelque chose, personne ne regardera.
 */
export function lAvisAQuelqueChoseADire(reponse) {
  if (reponse === null || typeof reponse !== 'object') return false;
  if ((reponse.nouveautes ?? []).length > 0) return true;
  return lignesDeLaPlanche(reponse.planche).length > 0;
}
