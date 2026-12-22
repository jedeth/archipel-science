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
    - pour un atelier d'un monde « gelé » (MONDES_GELES, plus bas), sa scène : ce que dit le
      compteur, cran par cran, pour chaque réglage proposé (depuis le 12 décembre 2026).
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
import { MONDES_A_CURSEUR } from "../ateliers/mondes/index.js";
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
import { ETAPES as maquette } from "../episodes/moule/contenus/maquette.js";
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
// « La grande roue » (14 décembre 2026) : sa première étape, du collège.
import { ETAPES as roue } from "../episodes/moule/contenus/roue.js";
// « Le grand tableau », « La rouille et la pile », « Le tambour » (14 décembre 2026) : leurs
// premières étapes, du collège, pour le parcours de physique-chimie de la 4e.
import { ETAPES as tableau } from "../episodes/moule/contenus/tableau.js";
import { ETAPES as rouille } from "../episodes/moule/contenus/rouille.js";
import { ETAPES as tambour } from "../episodes/moule/contenus/tambour.js";
// « La douzaine du chimiste », « Les chaînes de carbone » (14 décembre 2026) : leurs premières
// étapes, du collège, pour le parcours de physique-chimie de la seconde.
import { ETAPES as douzaine } from "../episodes/moule/contenus/douzaine.js";
import { ETAPES as carbone } from "../episodes/moule/contenus/carbone.js";
// « La pente » (14 décembre 2026) : ses deux étapes du collège, les premières de l'île à se jouer.
import { ETAPES as pente } from "../episodes/moule/contenus/pente.js";
// « Les charges » (19 décembre 2026, P5) : l'île neuve de l'électrostatique, son étape du champ électrique.
import { ETAPES as charges } from "../episodes/moule/contenus/charges.js";
// « Le courant qui tourne » (22 décembre 2026, OCEAN-APPLIQUE-COURANT.md) : la première île de l'océan des notions appliquées.
import { ETAPES as alternatif } from "../episodes/moule/contenus/alternatif.js";

// Les fiches de toutes les îles, réunies : nom de l'étape -> fiche.
const FICHES = Object.assign({},
  parts, zero, recette, briques, geants, racine, balance, robot, compas,
  plein, tresor, maquette, des, sondage, escaliers, boule, chute, pousser,
  ciel, air, chaud, circuit, aimant, charges, rayon, tri, coeur,
  chou, vite, paquet, cadenas, machine, python, mbot, boite,
  roue, tableau, rouille, tambour, douzaine, carbone, pente, alternatif,
);

/*
  LA SCÈNE D'UN ATELIER (12 décembre 2026)
  Une figure d'atelier ne porte pas ses nombres : elle nomme une scène, « la machine 1 » du monde
  des fonctions, et c'est le fichier du monde qui dit ce qu'elle fait (fonctions.js : la recette
  2x + 1, une glissière de −2 à 10). Geler la figure seule laisserait la machine changer sans que le
  registre le voie, et le défi « trouve ce qu'il faut glisser pour qu'il sorte 21 » changerait de
  réponse en silence.
  On gèle donc aussi ce que l'enfant lit au compteur, à chaque cran de la glissière, pour chaque
  réglage que l'atelier lui propose : c'est la scène. Les lignes qui ne changent jamais (« la boîte
  est fermée ») sont écrites une fois ; les autres, cran par cran (« f(10) = 21 »).
  Seulement pour les mondes listés ici. Un monde y entre quand sa première île vient à la
  validation, après avoir vérifié deux choses : son compteur ne dépend pas du hasard, et son curseur
  va par crans (le monde a sa fonction « ajuster »). Les autres mondes gardent l'ancienne règle :
  leur figure seule, ce qui est une limite connue (REGISTRE-ET-JOURNAL.md).
  Les fonctions le 12 décembre 2026, pour La boîte noire. Le même jour, pour la semaine 2 de la
  découverte (sept étapes de seconde), les réels (zero8, zero9, recette9, racine9), la balance
  (balance3 à balance8) et la logique (robot11, robot12) : ni hasard ni horloge dans leur compteur,
  et un curseur à crans.
*/
export const MONDES_GELES = ["fonctions", "reels", "balance", "logique"];

// Le nombre de positions essayées sur la glissière pour en trouver tous les crans.
const ESSAIS_DE_CRANS = 2000;

/**
 * La scène d'une figure d'atelier : le compteur, cran par cran, pour chaque réglage proposé.
 * Reçoit : figure, une figure d'atelier ; mondes, les mondes à curseur (on n'en donne d'autres que
 *          dans les essais).
 * Renvoie : une liste, une entrée par combinaison des réglages proposés :
 *           { choix : les réglages choisis, { loupe: 1 } ; toujours : les lignes qui ne changent
 *             pas ; crans : les autres lignes, une par cran, de gauche à droite }.
 */
export function sceneDeLAtelier(figure, mondes = MONDES_A_CURSEUR) {
  const monde = mondes[figure.monde];
  if (monde === undefined || typeof monde.ajuster !== "function") {
    throw new Error("Le monde « " + figure.monde + " » ne peut pas être gelé : il lui faut un curseur à crans.");
  }
  const donnee = figure[figure.monde], mode = donnee.mode;
  // Toutes les combinaisons des réglages proposés : deux réglages au plus, quatre valeurs chacun.
  let combinaisons = [{}];
  for (const reglage of figure.reglages ?? []) {
    const valeurs = (reglage.valeurs ?? monde.valeurs[reglage.cle]).map((v) => v.valeur);
    combinaisons = combinaisons.flatMap((choix) => valeurs.map((valeur) => ({ ...choix, [reglage.cle]: valeur })));
  }
  return combinaisons.map((choix) => {
    const r = monde.regler(donnee, choix);
    const etat = typeof monde.etatDeDepart === "function" ? monde.etatDeDepart(r, mode) : {};
    // Chaque position où le curseur peut s'arrêter, une seule fois, de gauche à droite.
    const vus = new Set(), lignes = [];
    for (let k = 0; k <= ESSAIS_DE_CRANS; k++) {
      const s = monde.ajuster(r, mode, k / ESSAIS_DE_CRANS);
      const cle = s.toFixed(9);
      if (vus.has(cle)) continue;
      vus.add(cle);
      lignes.push(monde.mesures(r, mode, s, etat).lignes);
    }
    const fixe = lignes[0].map((ligne, i) => lignes.every((l) => l[i] === ligne));
    return {
      choix,
      toujours: lignes[0].filter((_, i) => fixe[i]),
      crans: lignes.map((l) => l.filter((_, i) => !fixe[i]).join(" · ")),
    };
  });
}

/**
 * Ôte d'une figure ce qui est de l'habillage.
 * Reçoit : une figure d'une fiche (voir MOULE.md, § 3), ou null, ou rien.
 * Renvoie : null s'il n'y a pas de figure ; pour un dessin libre ou un film, { type, alt } ;
 *           pour les autres figures, la même figure sans ses « classe » (les couleurs), et, pour
 *           un atelier d'un monde gelé, sa scène en plus.
 */
export function fondDeLaFigure(figure) {
  if (figure === null || figure === undefined) return null;
  if (figure.type === "dessin" || figure.type === "film") return { type: figure.type, alt: figure.alt };
  const fond = sansLesClasses(figure);
  if (figure.type === "atelier" && MONDES_GELES.includes(figure.monde)) fond.scene = sceneDeLAtelier(figure);
  return fond;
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
