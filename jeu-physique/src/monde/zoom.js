/*
  UN SEUL MONDE : LE ZOOM ENTRE LA CARTE ET L'OCÉAN (22 décembre 2026, V2-D, premier pas)
  =======================================================================================
  PROCHAINE-TRANCHE.md du 22/12, partie B ; V2-PLAN-DE-REFONTE.md § 3.1. Jusque-là, le jeu avait
  deux cartes du même monde, jointes par deux boutons de menu : la carte (carte/Carte.svelte, les
  îles où l'on joue, « le près ») et l'océan (ocean/Ocean.svelte, tout ce qui est prévu, en mers,
  archipels et îles, « le loin »). « Le monde » (monde/LeMonde.svelte) les tient désormais en un
  seul lieu, à deux niveaux de zoom :

      "pres"   la carte ;
      "loin"   l'océan.

  On passe de l'un à l'autre par le zoom : « Vue d'ensemble » recule de la carte vers l'océan, posé
  sur l'archipel de l'île qu'on regardait ; « entrer » dans une île jouable avance de l'océan vers la
  carte, à cette île. Les deux dessins restent deux rendus (les fondre en un seul canevas à zoom
  continu est le raffinement d'après).

  Ce fichier ne contient que la logique, sans écran :
    - lieuDuRecul : où l'océan se pose quand on recule depuis une étape de la carte ;
    - peutEntrer : une île de l'océan s'ouvre-t-elle sur la carte ?
    - ouvertureDeLaCarte : sur quelle étape la carte s'ouvre en avançant, ou en revenant ;
    - zoomDeDepart : le zoom que demande l'adresse de la page.
  Vérifié par zoom.test.js. Rien ici ne touche à la progression : seulement la navigation.
*/
import { ILE_DE, ILES } from "../carte/monde.js";
import { ILE, L_OCEAN, etatDeLIle } from "../ocean/ocean.js";

/**
 * Où l'océan se pose quand on recule depuis la carte.
 * Reçoit : l'étape que la carte montrait ("parts3", "ep4").
 * Renvoie : le lieu de l'océan, l'archipel de l'île de cette étape ({ niveau: "archipel", cle:
 *           "nombres" }) ; l'océan entier si l'étape ou son île sont inconnues de l'océan.
 */
export function lieuDuRecul(etape) {
  const ileDeLaCarte = ILE_DE[etape];
  const ile = ileDeLaCarte ? ILE[ileDeLaCarte.cle] : undefined;
  if (ile === undefined || !ile.archipel) return L_OCEAN;
  return { niveau: "archipel", cle: ile.archipel };
}

/**
 * Une île de l'océan s'ouvre-t-elle sur la carte ? Seulement une île où l'on joue déjà. Une île
 * dessinée mais encore en construction, en préparation ou dans la brume garde l'océan : sa fiche,
 * sans bouton pour entrer.
 * Reçoit : la clé de l'île ("parts").
 * Renvoie : true ou false.
 */
export function peutEntrer(cle) {
  return Object.hasOwn(ILE, cle ?? "") && ILES.some((ile) => ile.cle === cle) && etatDeLIle(cle) === "jouable";
}

/**
 * Sur quelle étape la carte s'ouvre. La carte (Carte.svelte) lit deux choses à son ouverture : une
 * étape à montrer, ou une île (elle prend alors l'étape du pion si elle est sur cette île, sinon la
 * première de l'île). Sans l'une ni l'autre, elle s'ouvre sur le pion (le dernier épisode ouvert).
 *
 * Reçoit : {
 *   ile        la clé de l'île où l'on entre depuis l'océan ("parts"), ou null ;
 *   etape      une étape demandée (un résultat de recherche fait dans l'océan), ou null ;
 *   souvenir   ce que la carte montrait la dernière fois : { etape, dernier } (le dernier épisode
 *              ouvert à ce moment-là), ou null ;
 *   dernier    le dernier épisode ouvert maintenant (progression.dernier) ;
 * }
 * Renvoie : { ileDeDepart, etapeAMontrer } à donner à la carte (chacun peut valoir null).
 *
 * La place est gardée : en revenant dans le monde, la carte se rouvre sur l'étape qu'on y regardait.
 * Sauf si un épisode a été ouvert entre-temps (le dernier a changé) : le pion a bougé, la carte le
 * suit, comme avant. En entrant dans une île, on retrouve aussi l'étape qu'on y regardait.
 */
export function ouvertureDeLaCarte({ ile = null, etape = null, souvenir = null, dernier = null } = {}) {
  if (etape !== null && ILE_DE[etape]) return { ileDeDepart: null, etapeAMontrer: etape };
  const souvenirValable = souvenir !== null && ILE_DE[souvenir.etape] !== undefined && souvenir.dernier === dernier;
  if (ile !== null) {
    if (souvenirValable && ILE_DE[souvenir.etape].cle === ile) return { ileDeDepart: null, etapeAMontrer: souvenir.etape };
    return { ileDeDepart: ile, etapeAMontrer: null };
  }
  return { ileDeDepart: null, etapeAMontrer: souvenirValable ? souvenir.etape : null };
}

/**
 * Le zoom que demande l'adresse de la page : « #ocean… » ouvre le monde de loin, « #carte » et
 * « #chercher » de près.
 * Reçoit : le premier mot après « # » ("ocean", "carte").
 * Renvoie : "loin", "pres", ou null si l'adresse ne parle pas du monde.
 */
export function zoomDeDepart(mot) {
  if (mot === "ocean") return "loin";
  if (mot === "carte" || mot === "chercher") return "pres";
  return null;
}
