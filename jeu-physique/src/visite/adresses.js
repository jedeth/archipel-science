/*
  LES ADRESSES QU'UNE VISITE PEUT VISER
  =====================================
  Tranche T1 de la visite guidée (30/12/2026). Conception :
  olympiade/docs/superpowers/specs/2026-12-27-visite-guidee-design.md

  POURQUOI CE FICHIER. Un arrêt de visite ne nomme pas un geste du code (« voirLaCarte »), il nomme
  UN ENDROIT DE L'APPLI : « #ocean-ile-parts ». C'est l'approche B de la conception, et c'est la
  même différence qu'entre lire une PR et voir le site — celle que Jérôme veut. En prime, une
  adresse est une chaîne, donc un essai peut la vérifier ; « voirLaCarte » ne le peut pas.

  POURQUOI UN RECONNAISSEUR, ET PAS SEULEMENT lieuDeDepart. Jusqu'ici, une adresse inconnue
  retombait EN SILENCE sur l'océan entier. Un arrêt cassé par un remaniement d'écran ne se serait
  donc jamais vu : c'est l'anti-but « un arrêt qui casse en silence », et ce serait pire qu'une PR,
  puisqu'on croirait avoir regardé. Ici, une adresse est reconnue ou refusée, et c'est le
  reconnaisseur que l'essai des arrêts interroge.

  LA PORTÉE EST VOLONTAIREMENT ÉTROITE : dix formes, toutes de NAVIGATION. Les épisodes, les
  séances, les étapes du moule et « ?geste= » restent dehors — le démarrage y pose des champs qui
  ne sont pas tous des « $state » (etapeDeDepart, classeDeDeveloppement, enApercu), et « vue » y
  vaut souvent « auto », qui se déduit de l'hôte et non de l'adresse. Un arrêt ne peut donc pas
  viser une séance, et il n'en a pas besoin : il POSE LE DÉCOR, Jérôme fait le reste à la main
  devant son visiteur.

  Deux autres sont dehors, et c'est une décision, pas un oubli :
    · « #chercher » n'ouvre le panneau de recherche que par une const lue au démarrage
      (rechercheAuDepart, App.svelte) : un arrêt qui le viserait changerait l'adresse sans rien
      montrer de particulier — l'anti-but atteint par la porte de derrière ;
    · « #liste » est une adresse de mise au point, et la conception n'énumère que l'océan, les
      portes, les chapitres et le monde.
*/

import { MERS } from "../ocean/catalogue.js";
import { ILE, ARCHIPEL, L_OCEAN, lieuDeDepart } from "../ocean/ocean.js";
import { zoomDeDepart } from "../monde/zoom.js";
import { PARCOURS_ET_CHAPITRES } from "../portes/chapitres.js";

/*
  Les clés de chapitre qui existent, « seconde-maths/les-vecteurs » et les cent dix autres. On les
  réunit une seule fois, au chargement du module : la liste ne change pas en cours de partie.
*/
const CLES_DES_CHAPITRES = new Set(
  PARCOURS_ET_CHAPITRES.flatMap((parcours) => parcours.chapitres.map((chapitre) => chapitre.cle)),
);

/** Les adresses d'un seul mot, sans clé derrière. */
const ADRESSES_SIMPLES = new Set(["portes", "carte", "chapitres", "reviser", "ocean"]);

/**
 * Découpe une adresse comme le démarrage d'App.svelte la découpe.
 * Reçoit : l'adresse, avec son « # » (« #ocean-ile-parts »), ou n'importe quoi.
 * Renvoie : la liste de ses mots (["ocean", "ile", "parts"]), ou null si ce n'en est pas une.
 * Le même découpage qu'App.svelte, au même endroit : window.location.hash.slice(1).split("-").
 */
function motsDeLAdresse(adresse) {
  if (typeof adresse !== "string" || !adresse.startsWith("#")) return null;
  const corps = adresse.slice(1);
  if (corps === "") return null;
  return corps.split("-");
}

/**
 * Cette adresse désigne-t-elle un lieu de l'océan qui existe ?
 * Reçoit : les mots qui suivent « ocean » (["ile", "parts"], [] pour l'océan entier).
 * Renvoie : vrai pour l'océan entier, la planche des cartes, et une mer, un archipel ou une île
 *           DONT LA CLÉ EXISTE. Faux pour tout le reste — « #ocean-notions », par exemple, cité
 *           dans les maquettes du 27/12 mais qui n'a jamais existé : le vocabulaire des adresses
 *           de l'océan s'arrête à l'île, une notion se montre dans un panneau.
 */
function estUnLieuDeLOcean(mots) {
  if (mots.length === 0) return true;                       // « #ocean » : l'océan entier
  const [niveau, ...reste] = mots;
  if (niveau === "cartes" && reste.length === 0) return true;
  // Une clé peut porter des tirets : on la recolle, comme le démarrage le fait pour un chapitre.
  const cle = reste.join("-");
  if (cle === "") return false;
  if (niveau === "mer") return MERS.some((mer) => mer.cle === cle);
  if (niveau === "archipel") return Object.hasOwn(ARCHIPEL, cle);
  if (niveau === "ile") return Object.hasOwn(ILE, cle);
  return false;
}

/**
 * Une visite a-t-elle le droit de viser cette adresse ?
 * Reçoit : l'adresse, avec son « # », ou n'importe quoi (une donnée relue n'est jamais sûre).
 * Renvoie : vrai pour les dix formes de navigation, faux pour tout le reste.
 * C'EST LA FONCTION QUE L'ESSAI DES ARRÊTS INTERROGE : chaque adresse de commun/visites.js et de
 * commun/nouveautes.js doit la passer, sans quoi l'arrêt mènerait dans le vide.
 */
export function estUneAdresseDeVisite(adresse) {
  const mots = motsDeLAdresse(adresse);
  if (mots === null) return false;
  const [premier, ...reste] = mots;
  if (premier === "ocean") return estUnLieuDeLOcean(reste);
  if (premier === "chapitre") return CLES_DES_CHAPITRES.has(reste.join("-"));
  return reste.length === 0 && ADRESSES_SIMPLES.has(premier);
}

/**
 * L'état de navigation que cette adresse demande — le MÊME qu'au démarrage.
 * Reçoit : l'adresse, avec son « # ».
 * Renvoie : { vue, lieuDeLOcean, zoomDuMonde, chapitreOuvert, porte }, ou NULL si l'adresse est
 *           hors portée. allerALAdresse s'appuie sur ce null : ce qu'il ne sait pas poser, il n'y
 *           touche pas, plutôt que de laisser le jeu dans un état à moitié changé.
 *
 * POURQUOI « LE MÊME QU'AU DÉMARRAGE » EST LA RÈGLE : si conduire le jeu en cours de route posait
 * un état différent de celui d'une page ouverte directement sur cette adresse, la visite dériverait
 * du jeu, et ce qu'elle montre ne serait plus ce que Jérôme montre. C'est ce que vérifie l'essai.
 */
export function etatDeLAdresse(adresse) {
  if (!estUneAdresseDeVisite(adresse)) return null;
  const mots = motsDeLAdresse(adresse);
  const premier = mots[0];
  return {
    // Les trois vues que ces dix adresses ouvrent, dans l'ordre où App.svelte les décide.
    vue: premier === "portes" ? "portes"
      : zoomDeDepart(premier) !== null ? "monde"
        : "chapitres",
    // lieuDeDepart ne reçoit les mots que pour une adresse de l'océan — ailleurs, l'océan entier
    // reste le lieu « en réserve », comme au démarrage.
    lieuDeLOcean: premier === "ocean" ? lieuDeDepart(mots.slice(1)) : L_OCEAN,
    zoomDuMonde: zoomDeDepart(premier) ?? "pres",
    chapitreOuvert: premier === "chapitre" ? mots.slice(1).join("-") : null,
    porte: premier === "reviser" ? "reviser" : "entrainer",
  };
}
