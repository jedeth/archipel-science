/*
  LE DÉFI DES ÉTAPES JOUÉES PAR LE MOULE, POUR LE REGISTRE
  ========================================================
  Cent étapes du primaire sont écrites comme des fiches (voir MOULE.md, à la racine du
  dépôt, et src/episodes/moule). Leur défi n'a donc pas besoin d'être déclaré à la main,
  étape par étape, comme celui du « verre retourné » : on le lit dans la fiche.

  CE QUI EST LE FOND D'UNE FICHE, gelé le jour où Jérôme valide la carte :
    - l'accroche : la question posée à l'enfant ;
    - le pari : ses trois réponses, la bonne, et ce que le jeu répond à chacune ;
    - les trois défis : leur consigne, leurs réponses, ce qui est attendu.
  CE QUI N'Y EST PAS, parce que c'est de l'habillage ou de l'explication, libres de changer :
    - les dessins (on ne garde d'un dessin libre que sa description, « alt », et d'une
      figure à nombres ses nombres, sans ses couleurs) ;
    - les gestes, le « à refaire » et les mots de la trouvaille : on doit pouvoir mieux
      expliquer sans trahir l'enfant qui a gagné la carte.

  Les fichiers sont importés un par un, sans raccourci : le registre est aussi lu par un
  outil lancé avec Node (outils/registre), qui ne connaît pas les raccourcis de Vite. Le jeu,
  lui, ne lit jamais ce fichier : il charge les fiches île par île (moule/charger.js).

  Logique pure. Vérifié par defis-du-moule.test.js.
*/
import { ETAPES as parts } from "../episodes/moule/contenus/parts.js";
import { ETAPES as zero } from "../episodes/moule/contenus/zero.js";
import { ETAPES as recette } from "../episodes/moule/contenus/recette.js";
import { ETAPES as briques } from "../episodes/moule/contenus/briques.js";
import { ETAPES as geants } from "../episodes/moule/contenus/geants.js";
import { ETAPES as racine } from "../episodes/moule/contenus/racine.js";
import { ETAPES as balance } from "../episodes/moule/contenus/balance.js";
import { ETAPES as robot } from "../episodes/moule/contenus/robot.js";
import { ETAPES as compas } from "../episodes/moule/contenus/compas.js";
import { ETAPES as plein } from "../episodes/moule/contenus/plein.js";
import { ETAPES as tresor } from "../episodes/moule/contenus/tresor.js";
import { ETAPES as des } from "../episodes/moule/contenus/des.js";
import { ETAPES as sondage } from "../episodes/moule/contenus/sondage.js";
import { ETAPES as escaliers } from "../episodes/moule/contenus/escaliers.js";
import { ETAPES as boule } from "../episodes/moule/contenus/boule.js";
import { ETAPES as chute } from "../episodes/moule/contenus/chute.js";
import { ETAPES as pousser } from "../episodes/moule/contenus/pousser.js";
import { ETAPES as ciel } from "../episodes/moule/contenus/ciel.js";
import { ETAPES as air } from "../episodes/moule/contenus/air.js";
import { ETAPES as chaud } from "../episodes/moule/contenus/chaud.js";
import { ETAPES as circuit } from "../episodes/moule/contenus/circuit.js";
import { ETAPES as aimant } from "../episodes/moule/contenus/aimant.js";
import { ETAPES as rayon } from "../episodes/moule/contenus/rayon.js";
import { ETAPES as tri } from "../episodes/moule/contenus/tri.js";
import { ETAPES as coeur } from "../episodes/moule/contenus/coeur.js";
import { ETAPES as chou } from "../episodes/moule/contenus/chou.js";
import { ETAPES as vite } from "../episodes/moule/contenus/vite.js";
import { ETAPES as paquet } from "../episodes/moule/contenus/paquet.js";
import { ETAPES as cadenas } from "../episodes/moule/contenus/cadenas.js";
import { ETAPES as machine } from "../episodes/moule/contenus/machine.js";
import { ETAPES as python } from "../episodes/moule/contenus/python.js";
import { ETAPES as mbot } from "../episodes/moule/contenus/mbot.js";
import { ETAPES as boite } from "../episodes/moule/contenus/boite.js";

// Les fiches de toutes les îles, réunies : nom de l'étape -> fiche.
const FICHES = Object.assign({},
  parts, zero, recette, briques, geants, racine, balance, robot, compas,
  plein, tresor, des, sondage, escaliers, boule, chute, pousser,
  ciel, air, chaud, circuit, aimant, rayon, tri, coeur,
  chou, vite, paquet, cadenas, machine, python, mbot, boite,
);

/**
 * Ôte d'une figure ce qui est de l'habillage.
 * Reçoit : une figure d'une fiche (voir MOULE.md, § 3), ou null, ou rien.
 * Renvoie : null s'il n'y a pas de figure ; pour un dessin libre ou un film, { type, alt } ;
 *           pour les autres figures, la même figure sans ses « classe » (les couleurs).
 */
export function fondDeLaFigure(figure) {
  if (figure === null || figure === undefined) return null;
  if (figure.type === "dessin" || figure.type === "film") return { type: figure.type, alt: figure.alt };
  return sansLesClasses(figure);
}

// Recopie une donnée (objet, liste, texte, nombre) en ôtant partout la clé « classe ».
function sansLesClasses(donnee) {
  if (Array.isArray(donnee)) return donnee.map(sansLesClasses);
  if (donnee === null || typeof donnee !== "object") return donnee;
  const copie = {};
  for (const [cle, valeur] of Object.entries(donnee)) {
    // Une clé qui vaut « undefined » ne dit rien : une fiche fabriquée par une petite
    // fonction peut en laisser une (« unite » quand la droite n'en a pas). On l'omet,
    // comme si elle n'avait jamais été écrite.
    if (cle !== "classe" && valeur !== undefined) copie[cle] = sansLesClasses(valeur);
  }
  return copie;
}

/**
 * Le défi d'une fiche du moule, tel que le registre le gèle.
 * Reçoit : une fiche (voir MOULE.md, § 3).
 * Renvoie : { accroche, figure, pari, defis }, des données seulement.
 */
export function defiDeLaFiche(fiche) {
  return {
    accroche: fiche.accroche,
    figure: fondDeLaFigure(fiche.figure),
    pari: fiche.pari,
    defis: fiche.defis.map((defi) => {
      const { figure, ...reste } = defi;
      return figure === undefined ? reste : { ...reste, figure: fondDeLaFigure(figure) };
    }),
  };
}

// Le dictionnaire nom de l'étape -> défi, pour toutes les étapes du moule qui ont leur fiche.
export const DEFIS_DU_MOULE = Object.fromEntries(
  Object.entries(FICHES).map(([nom, fiche]) => [nom, defiDeLaFiche(fiche)]),
);
