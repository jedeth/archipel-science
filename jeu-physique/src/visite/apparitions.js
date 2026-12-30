/*
  RELEVER LES CLÉS D'UNE RÉVISION
  ===============================
  Tranche T5 de la visite guidée (30/12/2026). C'est le cœur — et tout le risque — de l'index
  d'apparition, qui dit pour chaque clé du jeu la version où elle est apparue.

  POURQUOI DU TEXTE, ET JAMAIS UN IMPORT. Construire l'index demande de relire des révisions
  ANCIENNES de quatre fichiers : celle d'il y a six semaines n'a pas la même forme, pas les mêmes
  imports, et n'aurait aucune raison de se charger dans le jeu d'aujourd'hui. On relève donc à la
  ligne, par des expressions régulières, sur le texte rendu par « git show <version>:<fichier> ».
  C'est moins élégant qu'un import, et c'est la seule façon qui tienne dans le temps.

  LES ÉTAPES N'ONT PAS DE CLÉ À ELLES, et c'est le piège de la tranche. Dans le catalogue, une
  étape ne porte qu'un titre, une notion et un niveau ; le jeu la désigne par sa POSITION dans son
  île (les figures s'appellent « parts1 », « parts2 »…). Compter par position ferait passer pour
  neuves toutes les étapes suivantes dès qu'on en insère une au milieu — et l'on en insère. On les
  relève donc par « <île>/<titre> ». LE DÉFAUT QUI RESTE, écrit ici pour qu'on le sache : un titre
  réécrit comptera une fois pour une nouveauté. C'est beaucoup moins grave, et beaucoup plus rare.

  CE FICHIER NE DOIT RIEN IMPORTER DU JEU : il tourne au moment de l'assemblage, dans Node, sur
  des textes. Il vit tout de même dans src/ pour que les essais du jeu le tiennent.
*/

/** Les cinq sortes de clé que la planche compte. */
export const SORTES_DE_CLE = ["ile", "etape", "carte", "figure", "notion"];

/** Un relevé vide : toutes les sortes, toutes à zéro. Le défaut de tout ce qui ne se lit pas. */
const rienDuTout = () => Object.fromEntries(SORTES_DE_CLE.map((sorte) => [sorte, []]));

/*
  LES ÎLES DU CATALOGUE. Mers, archipels et îles portent « cle » au même endroit, et seules les
  îles comptent : une mer n'apparaît jamais, un archipel est un cadre. On ne relève donc qu'APRÈS
  « export const ILES = [ ». Une île se reconnaît aussi à son champ « archipel », mais s'appuyer
  sur l'ordre des champs d'un fichier fabriqué serait plus fragile que de couper le texte.
*/
const DEBUT_DES_ILES = /^export const ILES = \[/m;
const UNE_ILE = /^\s*\{"cle":"([^"]+)"/gm;
/* Une étape : « "titre":"…" » à l'intérieur du tableau "etapes" de l'île courante. */
const UNE_ETAPE = /"titre":"((?:[^"\\]|\\.)*)"/g;
const LES_ETAPES_DE_L_ILE = /"etapes":\[(.*?)\](?=,"|\}|$)/s;

/** Les îles et leurs étapes, relevées dans le texte du catalogue. */
function lireLeCatalogue(texte) {
  const debut = texte.search(DEBUT_DES_ILES);
  if (debut === -1) return { ile: [], etape: [] };
  // On découpe à chaque début d'île, pour garder ensemble une île et ses étapes. Le découpage ne
  // suppose PAS une île par ligne : le fichier fabriqué d'aujourd'hui en met une par ligne, mais
  // rien ne le garantit d'une révision à l'autre, et c'est l'histoire qu'on relit.
  // Aucune étape ne porte « cle » (elles ont titre, notion, niveau) : le découpage ne coupe donc
  // jamais à l'intérieur d'une île. L'essai sur les vrais fichiers le vérifie à chaque tranche.
  const partie = texte.slice(debut);
  const ile = [];
  const etape = [];
  const morceaux = partie.split(/(?=\{"cle":")/).slice(1);
  for (const morceau of morceaux) {
    const nom = morceau.match(/^\{"cle":"([^"]+)"/);
    if (nom === null) continue;
    ile.push(nom[1]);
    const etapes = morceau.match(LES_ETAPES_DE_L_ILE);
    if (etapes === null) continue;
    for (const titre of etapes[1].matchAll(UNE_ETAPE)) etape.push(`${nom[1]}/${titre[1]}`);
  }
  return { ile, etape };
}

/*
  LES FIGURES. Le fichier commence par DEGRADES, UNE SEULE CHAÎNE GÉANTE sur une ligne, pleine de
  « id="p-boule" » : un relevé naïf en ferait des figures. On ne relève donc qu'après
  « export const FIGURES = { », et seulement un nom en début de ligne suivi de « : " ».
*/
const DEBUT_DES_FIGURES = /^export const FIGURES = \{/m;
const UNE_FIGURE = /^ {2}([A-Za-z0-9_]+): "/gm;

/** Une carte de notion : « {"notion":"…" » en début de ligne. */
const UNE_CARTE = /^\s*\{"notion":"([^"]+)"/gm;

/** Une notion : la première chaîne d'un crochet, en début de ligne. */
const UNE_NOTION = /^\s*\["([^"]+)"/gm;

/** Toutes les prises d'une expression, en liste. */
const toutes = (texte, expression) => [...texte.matchAll(expression)].map((prise) => prise[1]);

/**
 * Relève les clés d'une révision d'un fichier.
 * Reçoit : source : « catalogue », « cartes », « figures » ou « notions » ;
 *          texte  : le contenu de cette révision, tel que « git show » le rend.
 * Renvoie : { ile, etape, carte, figure, notion }, cinq listes, dans l'ordre du fichier.
 * NE LÈVE JAMAIS : le releveur traverse des mois d'histoire et rencontrera des formes qu'il ne
 * connaît pas, des fichiers vides, des fichiers coupés. Une source inconnue ne relève rien.
 */
export function clesDUneRevision(source, texte) {
  const releve = rienDuTout();
  if (typeof texte !== "string") return releve;
  try {
    if (source === "catalogue") return { ...releve, ...lireLeCatalogue(texte) };
    if (source === "cartes") return { ...releve, carte: toutes(texte, UNE_CARTE) };
    if (source === "notions") return { ...releve, notion: toutes(texte, UNE_NOTION) };
    if (source === "figures") {
      const debut = texte.search(DEBUT_DES_FIGURES);
      if (debut === -1) return releve;
      return { ...releve, figure: toutes(texte.slice(debut), UNE_FIGURE) };
    }
  } catch {
    /* Une révision qui résiste ne vaut pas d'arrêter l'assemblage : elle ne relève rien. */
  }
  return releve;
}
