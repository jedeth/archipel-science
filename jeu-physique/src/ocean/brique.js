/*
  LA BRIQUE : CE QU'UNE CARTE AU NOUVEAU MOULE PORTE
  ==================================================
  (16 décembre 2026, MOULE-DE-LA-BRIQUE.md, tranche M0.) Depuis le 10 décembre, une notion est
  une brique de construction : elle a une NATURE (un objet, une opération, une loi, un
  instrument), elle RÉCLAME d'autres notions (ses « avant ») et elle en FOURNIT une. La carte
  au nouveau moule le montre sur ses bords : les tenons du haut disent ce qu'elle fournit,
  ceux du bas ce qu'elle réclame, comme les tenons d'une brique de Lego.

  RIEN DE TOUT CELA N'EST ÉCRIT DANS LES CARTES. Une carte (src/ocean/cartes.js) dit son
  étape, son titre, sa règle, sa phrase. Ce fichier DÉDUIT le reste de la carte des notions
  (src/notions/) :

      la notion principale   la première notion de l'étape (etapes.js) ;
      sa nature              sortes.js ;
      ce qu'elle réclame     ses « avant », par leur nom court, trois au plus ;
      ce qu'elle fournit     son propre nom court (l'unité viendra avec le schéma de talon) ;
      sa lignée              tout ce qu'il faut avoir rencontré avant elle (avantTout),
                             réduit aux notions qui ont une étape avec une carte ;
      ses filières           où on la retrouve après le lycée (filieres.js) ;
      son pont               le lien avec une autre île, mot pour mot (la carte, sinon ponts.js).

  LE NOM COURT d'une notion est son nom coupé à son premier « : ».
      « Image et antécédent : ce qui sort, ce qui est entré »  →  « Image et antécédent »

  Ce fichier ne contient que des fonctions pures : il ne touche ni à l'écran ni au disque.
  Le composant qui dessine la brique est src/composants/Brique.svelte. Essais : brique.test.js.
*/
import { ETAPES } from "../notions/etapes.js";
import { NOTIONS, avantTout, pontsDeLaNotion, etapesDeLaNotion } from "../notions/notions.js";
import { natureDeLaNotion } from "../notions/sortes.js";
import { FILIERES, filieresDeLaNotion } from "../notions/filieres.js";
import { CYCLES } from "../notions/vocabulaire.js";
import { CARTES } from "./cartes.js";

// ---- Les couleurs du moule (MOULE-DE-LA-BRIQUE.md § 5) -----------------------------------
// Quatre couleurs par brique, jamais plus : l'encre, le papier, la couleur de l'île (et sa
// version pâle), la couleur de la nature.
export const ENCRE = "#1f1d1a";
export const PAPIER = "#fbfaf6";
// Le talon (une brique que personne n'a encore dessinée) est gris, en pointillé.
// « trait » dessine le pointillé. Pour un TEXTE, ce gris est un peu trop clair sur ce fond
// (4,35 pour 1) : le composant l'assombrit avec lisibleSur, plus bas.
export const GRIS_DU_TALON = { fond: "#eceeef", trait: "#6b6f73" };

// Les quatre natures : le mot qu'on lit, l'icône, la couleur. Deux natures se distinguent
// par leur couleur ET par leur icône : qui ne voit pas les couleurs les reconnaît quand même.
export const NATURES_DE_LA_BRIQUE = {
  objet: { nom: "un objet", icone: "■", couleur: "#b8740f" },           // ocre
  operation: { nom: "une opération", icone: "▶", couleur: "#1d7a74" },  // sarcelle
  loi: { nom: "une loi", icone: "⇄", couleur: "#4b3f8f" },              // violet
  instrument: { nom: "un instrument", icone: "◎", couleur: "#b2402d" }, // brique
};

// Les étoiles comptent LE NIVEAU, jamais la réussite : primaire 1, collège 2, lycée 3,
// après le bac 4. (Le niveau d'une carte : P, C, L, X pour la terminale experte, U1 à U3.)
const ETOILES_DU_NIVEAU = { P: 1, C: 2, L: 3, X: 3, U: 4 };
const NOM_DU_NIVEAU = { P: "Primaire", C: "Collège", L: "Lycée", X: "Lycée", U: "Après le bac" };
export const ETOILES_AU_PLUS = 4;

// Les longueurs du moule, en signes (§ 3 et § 7).
export const LONGUEURS = { resume: 160, adresse: 140, regle: 330, pastille: 280, pastilleEnPetit: 180 };
// Combien de tenons, au plus : ce que la brique réclame, ce qu'elle fournit.
export const TENONS_AU_PLUS = { reclame: 3, fournit: 2 };

/**
 * Le nom court d'une notion : son nom coupé à son premier « : ».
 * Reçoit : le nom entier. Renvoie : le début, sans espace au bout.
 */
export function nomCourt(nom) {
  return String(nom).split(" : ")[0].split(":")[0].trim();
}

/**
 * Coupe un texte trop long, à la fin d'un mot, et le termine par « … ».
 * Reçoit : le texte ; le nombre de signes à ne pas dépasser (les points de suspension compris).
 * Renvoie : le texte tel quel s'il tient, sinon son début.
 */
export function couper(texte, longueur) {
  const signes = [...String(texte)];          // [...texte] compte les signes tels qu'on les voit
  if (signes.length <= longueur) return String(texte);
  const debut = signes.slice(0, longueur - 1).join("");
  // On recule jusqu'au dernier espace, pour ne pas couper un mot ; puis on retire la
  // ponctuation qui resterait au bout (« , » ou « : » avant « … » se lit mal).
  const dernierEspace = debut.lastIndexOf(" ");
  const propre = (dernierEspace > longueur / 2 ? debut.slice(0, dernierEspace) : debut).replace(/[\s,;:.(«]+$/u, "");
  return propre + "…";
}

/**
 * L'année dont parle une pastille : « 1837 : Dirichlet donne… » → « 1837 ».
 * Reçoit : le texte de la pastille, ou rien. Renvoie : l'année écrite en tête (avec « Vers »
 * si elle y est), ou null. Une pastille qui ne commence pas par une date n'en donne pas :
 * on n'en invente jamais.
 */
export function dateDeLaPastille(pastille) {
  const trouve = /^(Vers )?(-?\d{3,4})\b/u.exec(String(pastille ?? ""));
  return trouve === null ? null : (trouve[1] ?? "").toLowerCase() + trouve[2];
}

// ---- Le contraste (accessibilité, § 5 : 4,5 pour 1 sur tout texte) ------------------------

// La luminance d'une couleur "#rrggbb", de 0 (noir) à 1 (blanc) : la formule du W3C.
function luminance(couleur) {
  const voies = [1, 3, 5].map((i) => parseInt(couleur.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * voies[0] + 0.7152 * voies[1] + 0.0722 * voies[2];
}

/**
 * Le contraste entre deux couleurs "#rrggbb", de 1 (aucun) à 21 (noir sur blanc).
 * Un texte se lit bien à partir de 4,5.
 */
export function contraste(a, b) {
  const [clair, sombre] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (clair + 0.05) / (sombre + 0.05);
}

/**
 * Mélange deux couleurs "#rrggbb". « part » : la part de la première, de 0 à 1.
 */
export function meler(couleur, autre, part) {
  const voie = (i) => Math.round(parseInt(couleur.slice(i, i + 2), 16) * part + parseInt(autre.slice(i, i + 2), 16) * (1 - part));
  return "#" + [1, 3, 5].map((i) => voie(i).toString(16).padStart(2, "0")).join("");
}

/**
 * La couleur d'un texte posé sur un fond : l'encre ou le papier, celle qui se lit le mieux.
 * (Sur la bande d'une île claire, le mot « fournit » s'écrit à l'encre ; sur une île sombre,
 * en clair.) Sur quelques couleurs moyennes, ni l'encre ni le papier n'atteignent 4,5 (ils
 * ne sont ni tout à fait noir ni tout à fait blanc) : on prend alors le noir ou le blanc
 * purs, dont l'un des deux y arrive toujours.
 */
export function encreSur(fond, voulu = 4.5) {
  const choix = contraste(ENCRE, fond) >= contraste(PAPIER, fond) ? ENCRE : PAPIER;
  if (contraste(choix, fond) >= voulu) return choix;
  return contraste("#000000", fond) >= contraste("#ffffff", fond) ? "#000000" : "#ffffff";
}

/**
 * Une couleur assombrie jusqu'à ce qu'un texte écrit avec elle se lise sur un fond.
 * Reçoit : la couleur (celle de l'île, celle de la nature) ; le fond ; le contraste voulu.
 * Renvoie : la couleur elle-même si elle suffit, sinon un mélange avec l'encre, le plus
 * proche possible de la couleur de départ.
 */
export function lisibleSur(couleur, fond, voulu = 4.5) {
  for (let part = 1; part >= 0; part -= 0.05) {
    const essai = meler(couleur, ENCRE, part);
    if (contraste(essai, fond) >= voulu) return essai;
  }
  return ENCRE;
}

// ---- Ce que la brique déduit -------------------------------------------------------------

// Les étapes qui ont une carte de l'océan.
const AVEC_CARTE = new Set(CARTES.map((carte) => carte.etape));

/** Vrai si une notion a au moins une étape qui porte une carte de l'océan. */
export function aUneCarte(cle) {
  return etapesDeLaNotion(cle).some((etape) => AVEC_CARTE.has(etape));
}

/**
 * La notion principale d'une étape : la première de sa liste (etapes.js).
 * Reçoit : le nom de l'étape ("boite1"). Renvoie : la notion, ou null si l'étape n'en a pas.
 */
export function notionPrincipale(etape) {
  return NOTIONS[(ETAPES[etape] ?? [])[0]] ?? null;
}

// Le niveau en mots : « Lycée · seconde ». La classe vient du cycle de la notion.
function niveauEnMots(niveau, notion) {
  const lettre = String(niveau ?? "")[0];
  const nom = NOM_DU_NIVEAU[lettre] ?? "";
  const cycle = CYCLES.find((c) => c.cle === notion?.cycle);
  // « Seconde » → « seconde » : au milieu d'une ligne, sans majuscule.
  const classe = cycle ? cycle.nom[0].toLowerCase() + cycle.nom.slice(1) : "";
  return [nom, classe].filter((mot) => mot !== "").join(" · ");
}

/**
 * Tout ce qu'une brique porte, déduit d'une carte et de la carte des notions.
 * Reçoit : une carte de CARTES (src/ocean/cartes.js).
 * Renvoie : {
 *   notion    : la notion principale de son étape, ou null ;
 *   nature    : { cle, nom, icone, couleur }, ou null si la notion n'est pas classée ;
 *   fournit   : ["Image et antécédent"] : ce que la brique établit (son nom court) ;
 *   reclame   : [{ cle, nom }] : ses « avant », par leur nom court, trois au plus ;
 *   lignee    : les clés de tout ce qu'il faut avoir rencontré avant, les plus proches
 *               d'abord, réduites aux notions qui ont une carte ;
 *   filieres  : [{ cle, nom }] : où on la retrouve après le lycée ;
 *   pont      : la phrase du lien avec une autre île, ou null ;
 *   etoiles   : 1 à 4, selon le niveau de la carte (jamais selon la réussite) ;
 *   niveau    : « Lycée · seconde » ;
 *   date      : l'année de sa pastille, ou null ;
 *   resume    : son résumé (le champ « resume », sinon sa compétence) ;
 *   adresse   : où elle sert aujourd'hui (le champ « adresse »), ou null.
 * }
 */
export function briqueDeLaCarte(carte) {
  const notion = notionPrincipale(carte.etape);
  const cleDeLaNature = notion ? natureDeLaNotion(notion.cle) : undefined;
  const nature = cleDeLaNature ? { cle: cleDeLaNature, ...NATURES_DE_LA_BRIQUE[cleDeLaNature] } : null;
  const pontDeLaCarte = carte.pont ?? (notion ? pontsDeLaNotion(notion.cle)[0]?.phrase : undefined) ?? null;
  return {
    notion,
    nature,
    fournit: notion ? [nomCourt(notion.nom)].slice(0, TENONS_AU_PLUS.fournit) : [],
    reclame: notion ? notion.avant.filter((cle) => NOTIONS[cle]).slice(0, TENONS_AU_PLUS.reclame).map((cle) => ({ cle, nom: nomCourt(NOTIONS[cle].nom) })) : [],
    lignee: notion ? avantTout(notion.cle).filter(aUneCarte) : [],
    filieres: notion ? filieresDeLaNotion(notion.cle).filter((cle) => FILIERES[cle]).map((cle) => ({ cle, nom: FILIERES[cle].nom })) : [],
    pont: pontDeLaCarte,
    etoiles: ETOILES_DU_NIVEAU[String(carte.niveau ?? "")[0]] ?? 1,
    niveau: niveauEnMots(carte.niveau, notion),
    date: dateDeLaPastille(carte.pastille),
    resume: carte.resume ?? carte.competence ?? "",
    adresse: carte.adresse ?? null,
  };
}

/**
 * Une brique pour un TALON : une notion des programmes qui n'a pas encore de carte.
 * Reçoit : la clé de la notion ; à combien de briques le joueur est d'elle (ou null).
 * Renvoie : de quoi dessiner sa silhouette grise, ou null si la clé est inconnue :
 *   { titre, nature, reclame, phrase }. Les tenons du haut restent vides : personne n'a
 *   encore dit ce qu'elle fournit.
 */
export function briqueDUnTalon(cle, aCombien = null) {
  const notion = NOTIONS[cle];
  if (!notion) return null;
  const cleDeLaNature = natureDeLaNotion(cle);
  const distance = aCombien === null ? "" : ` ; tu es à ${aCombien} ${aCombien > 1 ? "briques" : "brique"} d'elle`;
  return {
    titre: nomCourt(notion.nom),
    nature: cleDeLaNature ? { cle: cleDeLaNature, ...NATURES_DE_LA_BRIQUE[cleDeLaNature] } : null,
    reclame: notion.avant.filter((c) => NOTIONS[c]).slice(0, TENONS_AU_PLUS.reclame).map((c) => ({ cle: c, nom: nomCourt(NOTIONS[c].nom) })),
    phrase: `Cette brique existe sur la carte, mais personne ne l'a encore dessinée${distance}.`,
  };
}

// ---- L'impression : A6, quatre par A4 ------------------------------------------------------

// Une feuille A4 porte quatre briques A6 (105 × 148 mm), deux par rangée.
export const BRIQUES_PAR_FEUILLE = 4;
const PAR_RANGEE = 2;

/**
 * Range des cartes en feuilles à imprimer recto verso.
 * Reçoit : une liste de cartes au moule de la brique.
 * Renvoie : [{ rectos: [4 cases], versos: [4 cases] }], une entrée par feuille. Une case
 * vide vaut null. LES VERSOS SONT EN MIROIR : quand on retourne la feuille par son grand
 * côté, la colonne de gauche passe à droite. Le verso d'une carte doit donc être imprimé
 * dans la colonne opposée, pour tomber au dos de son recto.
 *     rectos : [a, b, c, d]  →  versos : [b, a, d, c]
 */
export function feuillesA6(cartes) {
  const feuilles = [];
  for (let i = 0; i < cartes.length; i += BRIQUES_PAR_FEUILLE) {
    const rectos = Array.from({ length: BRIQUES_PAR_FEUILLE }, (_, rang) => cartes[i + rang] ?? null);
    const versos = [];
    for (let rangee = 0; rangee < BRIQUES_PAR_FEUILLE; rangee += PAR_RANGEE) {
      versos.push(...rectos.slice(rangee, rangee + PAR_RANGEE).reverse());
    }
    feuilles.push({ rectos, versos });
  }
  return feuilles;
}

/** Vrai si une carte sort au nouveau moule (le champ « moule » de sa source vaut "brique"). */
export function estUneBrique(carte) {
  return carte?.moule === "brique";
}
