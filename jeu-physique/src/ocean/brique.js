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
import { SANS_LECTURE, carteDeLaNotionALire, etatDUneNotion } from "./carte-de-notion.js";
import { CYCLES } from "../notions/vocabulaire.js";
import { CARTES } from "./cartes.js";
import { PARCOURS, etapesDuParcours } from "../parcours/parcours.js";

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
// Une carte de notion (carte-de-notion.js) n'écrit pas son niveau : il se déduit du cycle de sa notion.
const NIVEAU_DU_CYCLE = { C2: "P", C3: "P", C4: "C", "2de": "L", "1re": "L", Tle: "L", TleX: "X", U1: "U", U2: "U", U3: "U" };

// Les longueurs du moule, en signes (§ 3 et § 7). La règle : 330 pour une carte nouvelle ; une carte
// écrite avant le moule peut aller jusqu'à 410 (« regleExistante », PROCHAINE-TRANCHE.md du 16/12,
// 20 h 15, réponse 2) ; au-delà, elle se raccourcit.
export const LONGUEURS = { resume: 160, adresse: 140, regle: 330, regleExistante: 410, pastille: 280, pastilleEnPetit: 180 };
// LA VIGNETTE (PROCHAINE-TRANCHE.md du 16/12, 22 h, § 2.1) : une brique rendue à moins de 240 px de
// large n'écrit plus que son titre, ses étoiles et sa nature (Brique.svelte, taille "vignette" ou "auto").
export const VIGNETTE_SOUS = 240;
// Combien de tenons, au plus : ce que la brique réclame, ce qu'elle fournit.
export const TENONS_AU_PLUS = { reclame: 3, fournit: 2 };

// Au-delà de 32 signes, un nom ne tient plus sur un tenon : la notion reçoit un nom court
// (src/notions/noms-courts.js, PROCHAINE-TRANCHE.md du 16/12 à 20 h 15, § 2.2).
export const NOM_DU_TENON_AU_PLUS = 32;

/**
 * Le nom court d'une notion : son nom court (la clé « court ») s'il en a un, sinon son nom
 * coupé à son premier « : ».
 * Reçoit : la notion, ou son nom entier. Renvoie : le nom court, sans espace au bout.
 */
export function nomCourt(notionOuNom) {
  if (notionOuNom !== null && typeof notionOuNom === "object") {
    if (typeof notionOuNom.court === "string" && notionOuNom.court.trim() !== "") return notionOuNom.court.trim();
    return nomCourt(notionOuNom.nom);
  }
  return String(notionOuNom).split(" : ")[0].split(":")[0].trim();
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

// LA CLASSE DE LA CARTE (décision de claude.ai et Jérôme, 16/12 au soir, réponse 3) : l'en-tête
// dit le niveau de la carte, puis la classe de la CARTE, celle de son étape dans les parcours,
// jamais la classe de sa notion. « Le portrait de la machine » touche une notion du cycle 4, mais
// c'est une carte de seconde : « Lycée · seconde ».
// Les classes de chaque niveau, de la plus petite à la plus grande, et leur nom en toutes lettres.
const CLASSES_DU_NIVEAU = {
  P: [],
  C: ["6e", "5e", "4e", "3e"],
  L: ["2de", "1re", "Tle"],
  X: ["Tle"],
  U: [],
};
const NOM_DE_LA_CLASSE = { "6e": "6e", "5e": "5e", "4e": "4e", "3e": "3e", "2de": "seconde", "1re": "première", Tle: "terminale" };

/**
 * La classe d'une carte : la plus petite classe de son niveau dont un parcours traverse son étape.
 * Reçoit : la carte. Renvoie : « seconde », « 3e »… ou null si aucun parcours de son niveau ne
 * la traverse (on ne devine pas).
 */
export function classeDeLaCarte(carte) {
  const classes = CLASSES_DU_NIVEAU[String(carte?.niveau ?? "")[0]] ?? [];
  for (const classe of classes) {
    if (PARCOURS.some((p) => p.classe === classe && etapesDuParcours(p).includes(carte.etape))) return NOM_DE_LA_CLASSE[classe];
  }
  return null;
}

// Le niveau en mots : « Lycée · seconde ». La classe est celle de la carte (voir plus haut) ;
// faute de parcours, celle du cycle de sa notion, comme avant le 16/12 au soir.
// LE RÉGLAGE DU PARENT (réponse 5 du 16/12, 20 h 15) : « enTete » dit ce qu'on écrit après le
// niveau. "classe" (par défaut) : « Lycée · seconde » ; "cycle" : le cycle de la notion,
// « Lycée · cycle 4 » ; "les-deux" : « Lycée · seconde · cycle 4 » (une seule fois s'ils
// disent la même chose) ; "rien" : rien, l'en-tête n'a plus que l'île et les étoiles.
function niveauEnMots(carte, notion, enTete = "classe") {
  if (enTete === "rien") return "";
  const lettre = String(carte.niveau ?? "")[0];
  const nom = NOM_DU_NIVEAU[lettre] ?? "";
  const cycle = CYCLES.find((c) => c.cle === notion?.cycle);
  // « Seconde » → « seconde » : au milieu d'une ligne, sans majuscule.
  const duCycle = cycle ? cycle.nom[0].toLowerCase() + cycle.nom.slice(1) : "";
  const classe = classeDeLaCarte(carte) ?? duCycle;
  const apres = enTete === "cycle" ? [duCycle] : enTete === "les-deux" ? [classe, duCycle] : [classe];
  return [nom, ...new Set(apres)].filter((mot) => mot !== "").join(" · ");
}

/**
 * Tout ce qu'une brique porte, déduit d'une carte et de la carte des notions.
 * Reçoit : une carte de CARTES (src/ocean/cartes.js), ou une carte de notion (carte-de-notion.js), qui
 *          dit elle-même sa notion ; ce que le parent veut en tête des cartes
 *          ("classe", par défaut, "cycle", "les-deux" ou "rien" : voir niveauEnMots).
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
export function briqueDeLaCarte(carte, enTete = "classe") {
  const notion = carte.notion ? NOTIONS[carte.notion] ?? null : notionPrincipale(carte.etape);
  const niveau = carte.niveau ?? NIVEAU_DU_CYCLE[notion?.cycle] ?? "";
  const cleDeLaNature = notion ? natureDeLaNotion(notion.cle) : undefined;
  const nature = cleDeLaNature ? { cle: cleDeLaNature, ...NATURES_DE_LA_BRIQUE[cleDeLaNature] } : null;
  const pontDeLaCarte = carte.pont ?? (notion ? pontsDeLaNotion(notion.cle)[0]?.phrase : undefined) ?? null;
  return {
    notion,
    nature,
    fournit: notion ? [nomCourt(notion)].slice(0, TENONS_AU_PLUS.fournit) : [],
    reclame: notion ? notion.avant.filter((cle) => NOTIONS[cle]).slice(0, TENONS_AU_PLUS.reclame).map((cle) => ({ cle, nom: nomCourt(NOTIONS[cle]) })) : [],
    lignee: notion ? avantTout(notion.cle).filter(aUneCarte) : [],
    filieres: notion ? filieresDeLaNotion(notion.cle).filter((cle) => FILIERES[cle]).map((cle) => ({ cle, nom: FILIERES[cle].nom })) : [],
    pont: pontDeLaCarte,
    etoiles: ETOILES_DU_NIVEAU[String(niveau)[0]] ?? 1,
    niveau: niveauEnMots({ ...carte, niveau }, notion, enTete),
    date: dateDeLaPastille(carte.pastille),
    resume: carte.resume ?? carte.competence ?? "",
    adresse: carte.adresse ?? null,
  };
}

/**
 * Une brique pour un TALON : une notion des programmes qui n'a pas encore de carte.
 * Reçoit : la clé de la notion ; à combien de briques le joueur est d'elle (ou null).
 * Renvoie : de quoi dessiner sa silhouette grise, ou null si la clé est inconnue :
 *   { cle, titre, nature, fournit, reclame, phrase, aCombien } (aCombien : reçu tel quel, pour
 *   la tranche de l'album replié, qui n'a pas la place de la phrase).
 * DEUX CAS. Un TALON DÉCLARÉ (talons.js) est une notion des programmes sans étape : ses
 * tenons du haut restent vides, personne n'a encore dit ce qu'elle fournit. Une notion que
 * des étapes touchent, mais qui n'est la notion principale d'aucune carte, fournit bien son
 * nom : elle attend seulement sa brique. La phrase le dit autrement.
 */
export function briqueDUnTalon(cle, aCombien = null) {
  const notion = NOTIONS[cle];
  if (!notion) return null;
  const cleDeLaNature = natureDeLaNotion(cle);
  const distance = aCombien === null ? "" : aCombien === 0 ? " ; c'est la prochaine" : ` ; tu es à ${aCombien} ${aCombien > 1 ? "briques" : "brique"} d'elle`;
  return {
    cle,
    titre: nomCourt(notion),
    nature: cleDeLaNature ? { cle: cleDeLaNature, ...NATURES_DE_LA_BRIQUE[cleDeLaNature] } : null,
    fournit: notion.talon ? [] : [nomCourt(notion)],
    reclame: notion.avant.filter((c) => NOTIONS[c]).slice(0, TENONS_AU_PLUS.reclame).map((c) => ({ cle: c, nom: nomCourt(NOTIONS[c]) })),
    phrase: notion.talon
      ? `Cette brique existe sur la carte, mais personne ne l'a encore dessinée${distance}.`
      : `Cette notion est sur la carte, mais elle n'a pas encore de brique à elle${distance}.`,
    aCombien,
  };
}

// ---- Les voisines : glisser par les tenons (tranche M1) -----------------------------------
/*
  Sur l'écran, un tenon se touche : la brique voisine glisse à sa place. C'est la lignée
  qu'on parcourt du doigt (MOULE-DE-LA-BRIQUE.md § 2).
      un tenon du BAS (« réclame »)   fait entrer la brique réclamée ;
      le tenon du HAUT (« fournit »)  fait entrer une brique qui réclame celle-ci.

  LA BRIQUE D'UNE NOTION est la carte dont cette notion est la notion PRINCIPALE. Une notion
  qui n'a pas de carte à elle (un talon, ou une notion que d'autres étapes ne font que
  toucher) se montre quand même, en gris : on voit ce qu'on n'a pas encore.
*/

// La première carte de chaque notion principale : { "image-antecedent": carte de boite1, … }.
const CARTE_DE_LA_NOTION = new Map();
for (const carte of CARTES) {
  const cle = (ETAPES[carte.etape] ?? [])[0];
  if (cle !== undefined && !CARTE_DE_LA_NOTION.has(cle)) CARTE_DE_LA_NOTION.set(cle, carte);
}

/**
 * La brique d'une notion, prête à être posée.
 * Reçoit : la clé de la notion ; les étapes que le joueur a traversées (pour dire si la
 *          brique est gagnée) ; la lecture (carte-de-notion.js : les notions lues, et le droit de
 *          voir les cartes en relecture ; sans elle, aucune carte de notion).
 * Renvoie : null si la clé est inconnue ; sinon
 *   { cle, sorte: "carte", carte, etat }  la notion a une carte : etat vaut "gagnee" si son
 *                                         étape est traversée, "a-gagner" sinon ;
 *   { cle, sorte: "notion", carte, etat } elle n'a pas d'étape, mais une carte à lire : etat vaut
 *                                         "lue" (la carte grise) ou "a-lire" ;
 *   { cle, sorte: "talon", talon }        elle n'en a pas : de quoi la dessiner en gris
 *                                         (ce que rend briqueDUnTalon).
 */
export function briqueDeLaNotion(cle, traversees = [], lecture = SANS_LECTURE) {
  if (!NOTIONS[cle]) return null;
  const carteDEtape = CARTE_DE_LA_NOTION.get(cle) ?? null;
  const carteDeNotion = carteDeLaNotionALire(cle, lecture);
  const etat = etatDUneNotion({ cle, carteDEtape, carteDeNotion, traversees, lues: lecture.lues });
  if (carteDEtape) return { cle, sorte: "carte", carte: carteDEtape, etat };
  if (carteDeNotion) return { cle, sorte: "notion", carte: carteDeNotion, etat };
  return { cle, sorte: "talon", talon: briqueDUnTalon(cle) };
}

/**
 * Les notions qui réclament une notion : celles qui l'ont parmi leurs « avant ».
 * Renvoie leurs clés, dans l'ordre de la carte des notions, celles qui ont une carte d'abord
 * (on préfère montrer une brique dessinée). C'est « la première de la lignée » du moule.
 */
export function quiReclame(cle) {
  const toutes = Object.values(NOTIONS).filter((notion) => notion.avant.includes(cle)).map((notion) => notion.cle);
  return [...toutes.filter((c) => CARTE_DE_LA_NOTION.has(c)), ...toutes.filter((c) => !CARTE_DE_LA_NOTION.has(c))];
}

/**
 * La brique voisine, quand on touche un tenon.
 * Reçoit : sens : "haut" (le tenon « fournit ») ou "bas" (un tenon « réclame ») ;
 *          cle  : pour "haut", la notion de la brique qu'on regarde ; pour "bas", la notion
 *                 écrite sur le tenon touché ;
 *          traversees : les étapes que le joueur a traversées.
 * Renvoie : la brique à faire entrer (voir briqueDeLaNotion), ou null s'il n'y en a pas
 *           (personne ne réclame encore cette brique : son tenon du haut ne mène nulle part).
 */
export function voisine(sens, cle, traversees = [], lecture = SANS_LECTURE) {
  if (sens === "bas") return briqueDeLaNotion(cle, traversees, lecture);
  const premiere = quiReclame(cle)[0];
  return premiere === undefined ? null : briqueDeLaNotion(premiere, traversees, lecture);
}

// ---- Les tenons en relief (décision du 16 décembre 2026, 16 h 40, précisée à 17 h 45) ------
// Les deux bandes sont les tranches d'une brique vue de biais (en isométrie). Un tenon du haut
// et un creux du bas de même rang sont À LA MÊME PLACE, comptée depuis le bord gauche : c'est
// ce qui permet à deux briques posées l'une sur l'autre de s'emboîter. Les mesures sont en
// unités de la carte (800 de large) ; ce sont celles de MOULE-DE-LA-BRIQUE.md § 7.
export const RELIEF = {
  hauteur: 90,         // la hauteur d'une tranche : son dessus (35) et son devant (55)
  devant: 55,          // la hauteur du devant, à la couleur de l'île
  biais: 20,           // de combien le dessus est décalé vers la droite : c'est le biais de l'isométrie
  ciel: 30,            // au-dessus de la tranche du haut, la place où montent les tenons
  premier: 100,        // le centre du premier tenon, depuis le bord gauche
  pas: 150,            // d'un tenon au suivant
  // Le § 7 disait 110 de diamètre et 40 de haut. Jérôme, le 16/12 au soir, en regardant l'écran,
  // a vu le tenon déborder de la tranche (son empreinte dépassait du dessus, 35 de profondeur),
  // puis arriver « à fleur » de son bord, et a demandé deux fois 10 % de moins, « pour donner
  // l'impression de la brique » : 72 de diamètre pour une tranche de 90. Son empreinte, 72 × 28,
  // tient dans le dessus avec de la marge des deux côtés (de 3 à 31).
  diametre: 72,        // le diamètre d'un tenon (et d'un creux)
  aplati: 14,          // le demi-petit axe de son ellipse : un cercle de 72 vu de biais fait 72 × 28
  hauteurDuTenon: 26,  // de combien le tenon monte au-dessus de la tranche (la même proportion qu'au § 7)
  base: 17,            // le centre de la base d'un tenon (ou d'un creux), sous le haut du dessus
  opaciteDuBas: 0.4,   // la tranche du bas est translucide : on voit les creux, et ce qui est dessous
};
/** Le centre, depuis le bord gauche, du tenon (ou du creux) de rang donné (0 pour le premier). */
export function placeDuTenon(rang) {
  return RELIEF.premier + rang * RELIEF.pas;
}
/**
 * De combien une brique posée sur une autre descend dans celle du dessous, en unités, pour que
 * ses creux coiffent les tenons : la hauteur de sa tranche du bas moins la place du creux, plus
 * la hauteur à laquelle le sommet des tenons de l'autre dépasse. (Les bords des deux cartes
 * s'ajoutent à part, dans le composant qui les pose.)
 */
export function recouvrementDeLEmboitement() {
  return RELIEF.hauteur - RELIEF.base + RELIEF.ciel + RELIEF.base - RELIEF.hauteurDuTenon;
}

// ---- L'album par rangées (tranche M3, MOULE-DE-LA-BRIQUE.md § 9 et § 7, décision 3) -------
/*
  Dans l'album d'une île, les cartes au moule de la brique se rangent PAR LIGNÉE : une rangée
  pour chaque brique dont aucune autre brique de l'île ne descend (sa « tête »), et dessous, de
  la plus récente à la plus ancienne, tout ce qu'il faut avoir rencontré avant elle dans l'île.
  Les briques s'emboîtent : le creux de l'une sur le tenon de l'autre. Les cartes à l'ancien
  moule gardent leur grille.
  Une brique de la rangée que l'enfant n'a pas encore gagnée se montre « à gagner » si son
  étape se joue, en silhouette sinon ; et en bout d'une rangée PRESQUE FINIE, le TALON qui vient
  ensuite sur la carte des notions se montre, gris, « tu es à N briques ». Sinon les talons restent
  invisibles aux enfants.
  LA RÈGLE PRÉCISE (PROCHAINE-TRANCHE.md du 16/12, 22 h, § 2.2, tranche M4c) : le talon se montre si
  la rangée a AU MOINS UNE brique gagnée et AU PLUS UNE à gagner. (Avant M4c : « au plus deux à
  gagner », qui laissait passer une rangée de deux où rien n'était gagné.)
*/
export const TALON_VISIBLE_A = 1;          // le talon se montre quand il manque au plus une brique…
export const TALON_GAGNEES_AU_MOINS = 1;   // … et qu'au moins une est gagnée

/** Vrai si toutes les cartes d'une île sont au moule de la brique. */
export function ileToutEnBriques(cartesDeLIle) {
  return cartesDeLIle.length > 0 && cartesDeLIle.every(estUneBrique);
}

/**
 * Le talon qui se montre en bout d'une rangée, ou null.
 * Reçoit : la clé de la notion en tête de la rangée ; combien de briques y manquent encore ;
 *          combien y sont gagnées.
 * Renvoie : ce que rend briqueDUnTalon, si la première notion qui réclame la tête est un talon
 *           déclaré, qu'il manque au plus TALON_VISIBLE_A briques et qu'au moins
 *           TALON_GAGNEES_AU_MOINS sont gagnées ; null sinon.
 */
export function talonEnBoutDeRangee(cle, manque, gagnees) {
  if (manque > TALON_VISIBLE_A || !(gagnees >= TALON_GAGNEES_AU_MOINS)) return null;
  const suivante = quiReclame(cle)[0];
  if (suivante === undefined || !NOTIONS[suivante].talon) return null;
  return briqueDUnTalon(suivante, manque);
}

/**
 * L'album d'une île : la grille des anciennes cartes, et les rangées des briques.
 * Reçoit : cartesDeLIle : les cartes de l'île (cartesDeLIle d'ocean.js) ;
 *          traversees   : les étapes que le joueur a traversées ;
 *          jouables     : les étapes qui se jouent (null : toutes) ;
 *          lecture      : les notions lues et le droit de voir (carte-de-notion.js).
 * Renvoie : { grille: [cartes à l'ancien moule], rangees: [{ tete, briques, manque, talon, lues }] }
 *   briques : [{ cle, carte, gagnee, etat }], de la plus récente (en haut) à la plus ancienne ;
 *   manque  : combien ne sont pas gagnées ; talon : voir talonEnBoutDeRangee ;
 *   lues    : les cartes grises posées au-dessus de la tête. LE TALON A UNE CARTE À LIRE ? Pas encore
 *             lue : il porte « aLire: true », et se touche. Lue : la carte grise prend sa place.
 * Les rangées sont dans l'ordre des étapes de leur tête. Une brique qui est l'ancêtre de
 * plusieurs autres apparaît dans chacune de leurs rangées : c'est leur lignée commune.
 */
export function rangeesDeLIle(cartesDeLIle, traversees = [], jouables = null, lecture = SANS_LECTURE) {
  const parNotion = new Map();
  for (const carte of cartesDeLIle.filter(estUneBrique)) {
    const cle = notionPrincipale(carte.etape)?.cle;
    if (cle !== undefined && !parNotion.has(cle)) parNotion.set(cle, carte);
  }
  const cles = [...parNotion.keys()];
  const ancetres = (cle) => avantTout(cle).filter((c) => parNotion.has(c));
  const tetes = cles.filter((cle) => !cles.some((autre) => autre !== cle && ancetres(autre).includes(cle)));
  const rangees = tetes.map((tete) => {
    // De la plus récente en haut à la plus ancienne en bas : une notion qui a plus d'ancêtres
    // dans l'île qu'une autre est forcément plus récente (une lignée à deux parents n'est pas une
    // chaîne : « plus proche d'abord » ne suffirait pas). À égalité, l'ordre de la carte des notions.
    const chaine = [tete, ...ancetres(tete)].sort((a, b) => ancetres(b).length - ancetres(a).length);
    const briques = chaine.map((cle) => {
      const carte = parNotion.get(cle);
      const gagnee = traversees.includes(carte.etape);
      const jouable = jouables === null || jouables.includes(carte.etape);
      return { cle, carte, gagnee, etat: gagnee ? "gagnee" : jouable ? "a-gagner" : "silhouette" };
    });
    const manque = briques.filter((b) => !b.gagnee).length;
    const talon = talonEnBoutDeRangee(tete, manque, briques.length - manque);
    const suite = talon === null ? null : briqueDeLaNotion(talon.cle, traversees, lecture);
    if (suite?.sorte !== "notion") return { tete, briques, manque, talon, lues: [] };
    return suite.etat === "lue"
      ? { tete, briques, manque, talon: null, lues: [{ cle: suite.cle, carte: suite.carte }] }
      : { tete, briques, manque, talon: { ...talon, aLire: true }, lues: [] };
  });
  rangees.sort((a, b) => a.briques[0].carte.numero - b.briques[0].carte.numero);
  return { grille: cartesDeLIle.filter((carte) => !estUneBrique(carte)), rangees };
}

// ---- La rangée repliée (PROCHAINE-TRANCHE.md du 16/12, 20 h 15, réponse 3, tranche M4b) ----
/*
  Dans l'album, une rangée est REPLIÉE par défaut : sa brique de tête entière, et dessous ses
  ancêtres vus par la tranche (TrancheDeBrique.svelte). Toucher la tête ou une tranche la
  DÉPLIE : les briques entières, emboîtées. UNE SEULE rangée dépliée à la fois. La rangée qui
  reçoit une brique fraîchement gagnée arrive dépliée, pour que la brique s'y emboîte.
  Une rangée d'une seule brique n'a rien à replier : elle n'est ni pliée ni dépliée.
*/

/** Vrai si une rangée a de quoi se replier : au moins une brique sous sa tête. */
export function seReplie(rangee) {
  return rangee.briques.length > 1;
}

/**
 * Les rangées dépliées à l'ouverture de l'album.
 * Reçoit : les rangées (rangeesDeLIle) ; l'étape que l'enfant vient de traverser, ou null.
 * Renvoie : [la tête de la rangée où cette brique est en tête et a quelque chose dessous], ou [].
 */
export function rangeesDeplieesAuDepart(rangees, derniere = null) {
  const fraiche = rangees.find((r) => seReplie(r) && r.briques[0].carte.etape === derniere);
  return fraiche ? [fraiche.tete] : [];
}

/**
 * Déplier ou replier une rangée.
 * Reçoit : les têtes des rangées dépliées ; la tête de la rangée touchée.
 * Renvoie : les nouvelles têtes dépliées : [] si elle l'était (on la replie), [tete] sinon
 *           (une seule à la fois : les autres se replient).
 */
export function basculerLaRangee(depliees, tete) {
  return depliees.includes(tete) ? [] : [tete];
}

// La vibration de l'emboîtement : celle du choc fort de l'atelier (Atelier.svelte), en millisecondes.
export const VIBRATION_DE_L_EMBOITEMENT = 25;

/**
 * Fait vibrer le téléphone une fois, au contact de deux briques.
 * Reçoit : la fenêtre du navigateur (pour pouvoir l'essayer sans navigateur).
 * Ne fait rien, et renvoie false, si le joueur a demandé moins d'animations à son appareil
 * (prefers-reduced-motion), ou si l'appareil ne sait pas vibrer. Renvoie true s'il a vibré.
 */
export function vibrerAuContact(fenetre) {
  if (fenetre?.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
  const vibreur = fenetre?.navigator;
  if (typeof vibreur?.vibrate !== "function") return false;
  try {
    vibreur.vibrate(VIBRATION_DE_L_EMBOITEMENT);
    return true;
  } catch {
    return false;     // certains navigateurs refusent de vibrer hors d'un geste du joueur
  }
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
