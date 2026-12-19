/*
  ÎLE « LE CIRCUIT » — LES FICHES DES ÉTAPES DU PRIMAIRE ET DU COLLÈGE
  ====================================================================
  Trois étapes, jouées par le moule (voir MOULE.md, à la racine du dépôt) :
    circuit1 « La boucle »                     : fermer un circuit pour allumer une lampe ;
    circuit2 « Ça passe ou ça ne passe pas »   : trier conducteurs et isolants ;
    circuit3 « La guirlande de Noël »          : distinguer série et dérivation.

  Et six étapes du collège (10 décembre 2026), jouées dans l'ATELIER DU CIRCUIT : un curseur
  qu'on traîne, un compteur qui mesure (ATELIER.md § 3 septies, src/ateliers/mondes/circuit.js) :
    circuit4 « Le débit »             : l'intensité, la même partout dans la boucle ;
    circuit5 « La hauteur de chute »  : la tension, qui ne descend que dans les lampes ;
    circuit6 « Le frein »             : la résistance et la loi d'Ohm ;
    circuit7 « La facture »           : la puissance et l'énergie, en kWh et en centimes ;
    circuit8 « Le fil qui chauffe »   : l'effet Joule, P = R × I² ;
    circuit9 « Le citron »            : une pile, deux métaux et un électrolyte.
  Les étapes 10 et 11 sont du lycée : pas encore de fiche.

  Et deux étapes de la seconde (14 décembre 2026), dans le même atelier, avec des modes neufs :
    circuit12 « Ce qui entre ressort »  : la loi des nœuds et la loi des mailles (modes noeuds
                                          et mailles) ; elle est aussi dans le parcours de 4e,
                                          avant « Le frein » : elle ne parle pas de résistance ;
    circuit13 « La carte d'identité du dipôle » : la caractéristique d'une résistance, d'une
                                          lampe et d'une thermistance, tracée point par point
                                          (mode caracteristique).
  Et une troisième le même jour, un talon de seconde qui reçoit son étape :
    circuit14 « La courbe qui donne la température » : l'étalonnage d'une thermistance, puis la
                                          lecture à l'envers (mode etalonnage).
  Le fil de l'île : une pile, des fils, une ampoule. L'ampoule dit tout de suite si le
  courant passe. Tout se fait avec des PILES : jamais de prise de courant, jamais le secteur.
  Au collège, l'eau dans les tuyaux devient un débit (les ampères), une hauteur de chute (les
  volts), un frein (les ohms) ; la prise n'apparaît que dans l'atelier, et sur la facture.

  Ce fichier ne contient que des données : des textes, des nombres, des listes.
  contenus.test.js relit chaque fiche.
*/
import { departDuTravailEtDuCapteur } from "../../../ateliers/mondes/travail-et-capteur.js";

// Les petits traits qui rayonnent autour d'une ampoule allumée, de rayon r.
function rayons(cx, cy, r) {
  return [180, 225, 270, 315, 0].map((angle) => {
    const c = Math.cos((angle * Math.PI) / 180), s = Math.sin((angle * Math.PI) / 180);
    const x = (d) => (cx + d * c).toFixed(1), y = (d) => (cy + d * s).toFixed(1);
    return `<line class="t t-accent" x1="${x(r + 6)}" y1="${y(r + 6)}" x2="${x(r + 14)}" y2="${y(r + 14)}"/>`;
  }).join("");
}

// Le montage de « La boucle » : la pile en bas, l'ampoule sur son support en haut, un fil
// rouge à gauche (de la borne + à l'ampoule) et, selon « retour », un fil bleu à droite :
//   "aucun"       : pas de second fil ;
//   "ferme"       : le second fil revient à la borne −, la boucle est fermée ;
//   "trou"        : le second fil est écarté de l'ampoule ;
//   "meme-borne"  : le second fil revient à la borne +, comme le premier.
function montage(retour, allumee, alt) {
  const memeBorne = retour === "meme-borne";
  const filBleu = {
    aucun: "",
    ferme: '<path class="t t-bleu" d="M190 106V88H250V67H185"/>',
    trou: '<path class="t t-bleu" d="M190 106V88H250V67H218"/><text class="petit rouge" x="204" y="57">un trou</text>',
    "meme-borne": '<path class="t t-bleu" d="M185 67H250V96H134V106"/>',
  }[retour];
  return {
    type: "dessin",
    vue: [320, 184],
    alt,
    svg: `
      <path class="t t-rouge" d="${memeBorne ? "M128 106V84H70V67H135" : "M130 106V88H70V67H135"}"/>
      ${filBleu}
      <rect class="q" x="110" y="122" width="100" height="50" rx="6"/>
      <rect class="gris" x="125" y="106" width="10" height="16"/>
      <rect class="gris" x="185" y="106" width="10" height="16"/>
      <text class="gras" x="130" y="141" text-anchor="middle">+</text>
      <text class="gras" x="190" y="141" text-anchor="middle">−</text>
      <text class="petit doux" x="160" y="162" text-anchor="middle">pile</text>
      <circle class="${allumee ? "jaune" : "c"}" cx="160" cy="42" r="18"/>
      ${allumee ? rayons(160, 42, 18) : ""}
      <rect class="gris" x="135" y="62" width="50" height="10"/>
      <circle class="e" cx="135" cy="67" r="3"/>
      <circle class="e" cx="185" cy="67" r="3"/>`,
  };
}

// Le banc d'essai de « Ça passe ou ça ne passe pas » : la pile à gauche, l'ampoule à droite,
// et un trou dans le fil du bas où l'on pose un objet.
//   objet : null (le trou, avec un point d'interrogation), "gomme", "regle", "trombone" ou
//           "trombone-plastique" ; nom : ce qu'on écrit sous l'objet.
function banc(objet, nom, allumee, alt) {
  const dessin = {
    gomme: '<rect class="rouge" x="126" y="142" width="68" height="16" rx="4"/>',
    regle: '<rect class="jaune" x="124" y="145" width="72" height="10"/><path class="t fin" d="M136 145v5M148 145v5M160 145v5M172 145v5M184 145v5"/>',
    trombone: '<path class="t" d="M126 150H188a6 6 0 0 0 0-11H142a4 4 0 0 0 0 7H182"/>',
    "trombone-plastique": '<path class="t t-bleu epais" d="M126 150H188a6 6 0 0 0 0-11H142a4 4 0 0 0 0 7H182"/>',
  }[objet] ?? '<text class="gras rouge" x="160" y="155" text-anchor="middle">?</text>';
  return {
    type: "dessin",
    vue: [320, 182],
    alt,
    svg: `
      <path class="t" d="M52 36V18H200V86H240"/>
      <path class="t" d="M52 128V150H126"/>
      <path class="t" d="M194 150H250V92"/>
      <rect class="q" x="30" y="44" width="44" height="84" rx="5"/>
      <rect class="gris" x="45" y="36" width="14" height="8"/>
      <text class="gras" x="52" y="63" text-anchor="middle">+</text>
      <text class="petit doux" x="52" y="92" text-anchor="middle">pile</text>
      <text class="gras" x="52" y="121" text-anchor="middle">−</text>
      <circle class="${allumee ? "jaune" : "c"}" cx="250" cy="60" r="18"/>
      ${allumee ? rayons(250, 60, 18) : ""}
      ${allumee === null ? '<text class="gras rouge" x="250" y="65" text-anchor="middle">?</text>' : ""}
      <rect class="gris" x="240" y="78" width="20" height="14"/>
      ${dessin}
      ${nom ? `<text class="gras" x="160" y="173" text-anchor="middle">${nom}</text>` : ""}`,
  };
}

// Une ampoule de guirlande : "allumee" (jaune), "eteinte" (blanche) ou "grillee" (grise, barrée de rouge).
function lampion(cx, cy, etat) {
  const classe = { allumee: "jaune", eteinte: "c", grillee: "gris" }[etat];
  const croix = etat === "grillee" ? `<path class="t t-rouge" d="M${cx - 7} ${cy - 7}L${cx + 7} ${cy + 7}M${cx + 7} ${cy - 7}L${cx - 7} ${cy + 7}"/>` : "";
  return `<circle class="${classe}" cx="${cx}" cy="${cy}" r="13"/>${croix}`;
}

// Le dessin d'une guirlande de trois ampoules et de sa pile, à poser à la hauteur y.
//   sorte : "file" (les trois ampoules sur une seule boucle) ou "chacune" (chaque ampoule a ses fils) ;
//   etats : l'état des trois ampoules, de gauche à droite ; nom : le texte écrit dessous.
function traitsDeGuirlande(sorte, etats, nom, y) {
  const xs = [100, 170, 240];
  const fils = sorte === "file"
    ? '<path class="t" d="M29 44V28H300V100H29V88"/>'
    : '<path class="t" d="M29 44V28H240M29 88V100H240M100 28V100M170 28V100M240 28V100"/>';
  const hauteur = sorte === "file" ? 28 : 64;
  return `
      <g transform="translate(0,${y})">
        ${fils}
        <rect class="q" x="14" y="44" width="30" height="44" rx="4"/>
        <text class="petit" x="29" y="59" text-anchor="middle">+</text>
        <text class="petit" x="29" y="83" text-anchor="middle">−</text>
        ${xs.map((x, rang) => lampion(x, hauteur, etats[rang])).join("")}
        <text class="gras" x="165" y="120" text-anchor="middle">${nom}</text>
      </g>`;
}

// Une figure avec une seule guirlande.
function guirlande(sorte, etats, nom, alt) {
  return { type: "dessin", vue: [320, 132], alt, svg: traitsDeGuirlande(sorte, etats, nom, 0) };
}

const TOUTES = ["allumee", "allumee", "allumee"];

// ---- L'atelier du circuit (circuit4 à circuit9) -----------------------------------------
// Un curseur qu'on traîne (l'ampèremètre, la pointe du voltmètre, un bouton, une durée, le
// nombre de citrons), un compteur qui écrit les mesures : voir ATELIER.md § 3 septies et
// src/ateliers/mondes/circuit.js (« monde: "circuit" »). Le curseur part de là où il est posé.
function etabli({ circuit, curseur, reglages, cibles, objectif, alt }) {
  const figure = { type: "atelier", monde: "circuit", vue: [320, 280], circuit, corps: [curseur], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (cibles !== undefined) figure.cibles = cibles;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
// La boucle (circuit4, circuit5) : l'ampèremètre, ou la pointe rouge, part du fil de droite, avant la lampe.
const AMPEREMETRE = { id: "a", forme: "disque", x: 290, y: 160, r: 13, classe: "p", nom: "l'ampèremètre" };
const POINTE_ROUGE = { id: "v", forme: "disque", x: 290, y: 146, r: 13, classe: "rouge", nom: "la pointe rouge" };
const LAMPES = { cle: "lampes", nom: "À la file" };
const PILES = { cle: "piles", nom: "La pile" };
// Le bouton du générateur (circuit6), la durée (circuit7), l'intensité (circuit8), les citrons (circuit9) : en bas, à gauche.
const BOUTON = { id: "b", forme: "disque", x: 40, y: 246, r: 11, classe: "p", nom: "le bouton" };
const FREINS = { cle: "frein", nom: "Le frein" };
const DUREE = { id: "d", forme: "disque", x: 30, y: 246, r: 11, classe: "p", nom: "la durée" };
const APPAREILS = { cle: "appareil", nom: "L'appareil" };
const INTENSITE = { id: "i", forme: "disque", x: 40, y: 256, r: 11, classe: "p", nom: "l'intensité" };
const FILAMENTS = { cle: "filament", nom: "Le filament" };
const CITRONS = { id: "n", forme: "disque", x: 40, y: 246, r: 11, classe: "p", nom: "les citrons" };
const METAUX = { cle: "metaux", nom: "Avec le cuivre" };
// Le carrefour (circuit12) : l'ampèremètre part du fil qui arrive au carrefour, ou, pour le défi, du
// fil de la lampe du haut ; le réglage choisit ce qui est branché sur le fil du bas.
const AMPEREMETRE_DU_CARREFOUR = { id: "a", forme: "disque", x: 70, y: 100, r: 13, classe: "p", nom: "l'ampèremètre" };
const AMPEREMETRE_SUR_LA_LAMPE = { ...AMPEREMETRE_DU_CARREFOUR, x: 140 };
const EN_BAS = { cle: "branche", nom: "En bas" };
// La maille (circuit12) : le voltmètre pend dans la boucle, sous la lampe de gauche.
const VOLTMETRE = { id: "v", forme: "disque", x: 80, y: 138, r: 13, classe: "rouge", nom: "le voltmètre" };
const TRIO = { cle: "trio", nom: "Les trois lampes" };
// La caractéristique (circuit13) : le bouton du générateur (le même que celui du frein), le dipôle,
// et ce qui tient la thermistance à sa température.
const DIPOLE = { cle: "dipole", nom: "Le dipôle" };
// Le même réglage, la lampe d'abord : l'atelier s'ouvre sur la première valeur.
const DIPOLE_LA_LAMPE_D_ABORD = { ...DIPOLE, valeurs: [{ nom: "lampe", valeur: 2 }, { nom: "résistance", valeur: 1 }, { nom: "thermistance", valeur: 3 }] };
const CHALEUR_DE_LA_THERMISTANCE = { cle: "bain", nom: "La thermistance" };

// Le tuyau plein de billes (circuit4) : on en pousse une à un bout, une autre sort aussitôt à l'autre.
const TUYAU_DE_BILLES = {
  type: "dessin",
  vue: [320, 150],
  alt: "Un tuyau rempli de billes d'un bout à l'autre. Une flèche pousse une bille à gauche ; à droite, une autre bille sort au même instant.",
  svg: `<rect class="c" x="40" y="52" width="240" height="30" rx="8"/>
      ${Array.from({ length: 16 }, (_, k) => `<circle class="jaune" cx="${52 + k * 14.5}" cy="67" r="7"/>`).join("")}
      <path class="t t-rouge epais" d="M6 67H30M22 59L30 67L22 75"/>
      <circle class="jaune" cx="300" cy="67" r="7"/>
      <path class="t t-rouge epais" d="M286 46L304 40M298 34L304 40L297 45"/>
      <text class="petit doux" x="18" y="104" text-anchor="middle">on pousse</text>
      <text class="petit doux" x="300" y="104" text-anchor="middle">ça sort</text>
      <text class="gras" x="160" y="30" text-anchor="middle">le tuyau est déjà plein</text>
      <text class="petit doux" x="160" y="130" text-anchor="middle">chaque bille avance à peine : c'est la poussée qui va vite</text>`,
};
// La pile de Volta (circuit9) : des disques de zinc et de cuivre, séparés de cartons mouillés.
const PILE_DE_VOLTA = {
  type: "dessin",
  vue: [320, 190],
  alt: "Une colonne de disques empilés : zinc gris, carton mouillé bleu, cuivre orangé, et ainsi de suite, six fois. Un fil part du haut, un autre du bas, vers une petite lampe.",
  svg: `${Array.from({ length: 6 }, (_, k) => { const y = 160 - k * 22; return `<rect class="gris" x="110" y="${y}" width="70" height="6" rx="2"/><rect class="eau" x="110" y="${y - 6}" width="70" height="6" rx="2"/><rect class="rouge" x="110" y="${y - 13}" width="70" height="7" rx="2" opacity="0.7"/>`; }).join("")}
      <path class="t" d="M180 163H240V120M180 30H240V84"/>
      <circle class="jaune" cx="240" cy="102" r="16"/>
      <text class="petit doux" x="60" y="162" text-anchor="middle">zinc</text>
      <text class="petit doux" x="60" y="146" text-anchor="middle">carton mouillé</text>
      <text class="petit doux" x="60" y="130" text-anchor="middle">cuivre</text>
      <text class="gras" x="145" y="186" text-anchor="middle">la pile de Volta, 1800</text>
      <text class="petit doux" x="280" y="106" text-anchor="middle">la lampe</text>`,
};

// La courbe qui donne la température (circuit14, 14 décembre 2026) : le mode « etalonnage ». Le curseur règle
// l'eau de 0 à 100 °C, par 5 °C : x = 40 + 2,4 × θ.
const EAU_DU_BAIN = { id: "c", forme: "disque", x: 40, y: 256, r: 11, classe: "p", nom: "l'eau" };
const MILIEUX = { cle: "milieu", nom: "Le milieu" };

// ---- Le pont diviseur (P5, 19 décembre 2026) -----------------------------------------------------
// Le mode « pont » du monde du circuit (src/ateliers/mondes/travail-et-capteur.js) : le curseur règle la lumière (ou la
// température), sur 20 crans ; il part au cran « cran ».
function auPont(donnee, { cran = 0, reglages, objectif, alt }) {
  const { x, y } = departDuTravailEtDuCapteur(cran);
  const nom = donnee.sonde === 2 ? "la température" : "la lumière";
  const figure = { type: "atelier", monde: "circuit", vue: [320, 280], circuit: donnee, corps: [{ id: "c", forme: "disque", x, y, r: 11, classe: "p", nom }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  circuit1: {
    accroche: [
      "Tu as une pile, une petite ampoule sur son support et un seul fil.",
      "Avec le fil, tu relies la borne + de la pile à l'ampoule.",
      "L'ampoule s'allume-t-elle ?",
    ],
    figure: montage("aucun", false, "Une pile avec ses deux bornes, plus et moins, et une ampoule sur son support. Un seul fil va de la borne plus à l'ampoule. L'autre côté de l'ampoule n'est relié à rien."),
    pari: {
      reponses: [
        { id: "a", texte: "Oui : le courant va de la pile à l'ampoule par le fil" },
        { id: "b", texte: "Non : il manque un chemin pour revenir à la pile" },
        { id: "c", texte: "Oui, mais elle brille faiblement" },
      ],
      bonne: "b",
      relectures: {
        a: "On imagine souvent que le courant part de la pile et s'arrête dans l'ampoule. En fait, il doit pouvoir faire un tour complet : sans chemin de retour, rien ne circule.",
        b: "Gagné. Avec un seul fil, le chemin s'arrête à l'ampoule. Il faut un second fil pour revenir à la pile.",
        c: "Elle ne brille pas du tout. Un seul fil ne laisse passer ni un peu ni beaucoup de courant : tant qu'il n'y a pas de chemin de retour, rien ne circule.",
      },
    },
    gestes: [
      {
        bouton: "Regarder l'ampoule",
        figure: null,
        texte: "L'ampoule reste éteinte. Avec un seul fil, rien ne circule : le chemin s'arrête à l'ampoule.",
      },
      {
        bouton: "Ajouter un second fil",
        figure: montage("ferme", true, "Le même montage avec un second fil, de l'autre côté de l'ampoule à la borne moins de la pile. Le chemin fait une boucle. L'ampoule est allumée."),
        texte: "Un second fil relie l'autre côté de l'ampoule à la borne − de la pile. Le chemin fait maintenant une boucle fermée : de la pile à l'ampoule, et retour à la pile. Le courant circule, l'ampoule s'allume.",
      },
      {
        bouton: "Écarter un bout de fil",
        figure: montage("trou", false, "Le même montage, mais le second fil ne touche plus l'ampoule : il y a un trou dans la boucle. L'ampoule est éteinte."),
        texte: "On écarte un seul bout de fil. La boucle est ouverte : le courant ne circule plus du tout, et l'ampoule s'éteint. Un seul trou, et tout s'éteint.",
      },
    ],
    aRefaire: "Avec une pile plate, une ampoule de lampe de poche et deux fils, ferme la boucle : l'ampoule s'allume. Écarte un fil : elle s'éteint. Des piles seulement, jamais de prise de courant. Et ne relie jamais les deux bornes par un fil seul : la pile chauffe.",
    defis: [
      {
        type: "ranger",
        consigne: "L'ampoule est allumée : le courant fait le tour de la boucle. Range ce qu'il traverse, en partant de la pile.",
        elements: [
          { id: "a", texte: "L'ampoule" },
          { id: "b", texte: "Le fil qui revient à la pile" },
          { id: "c", texte: "La pile, d'où part le courant" },
          { id: "d", texte: "Le fil qui va vers l'ampoule" },
        ],
        ordre: ["c", "d", "a", "b"],
        reussi: "Oui : la pile, un fil, l'ampoule, l'autre fil, et retour à la pile. C'est une boucle.",
        rate: "Pas tout à fait. Suis le chemin du doigt : on part de la pile, et il faut y revenir à la fin.",
      },
      {
        type: "cocher",
        consigne: "L'ampoule est allumée. Coche tout ce qui ouvre un trou dans la boucle, et donc l'éteint.",
        elements: [
          { id: "a", texte: "Débrancher un fil de la pile" },
          { id: "b", texte: "Prendre un fil plus long" },
          { id: "c", texte: "Dévisser l'ampoule de son support" },
          { id: "d", texte: "Ouvrir un interrupteur placé dans la boucle" },
          { id: "e", texte: "Tordre un fil sans le débrancher" },
        ],
        bonnes: ["a", "c", "d"],
        reussi: "Oui. Un fil débranché, une ampoule dévissée, un interrupteur ouvert : trois façons de faire un trou. Un fil long ou tordu reste un chemin.",
        rate: "Pas tout à fait. Pour chaque idée, demande-toi : le chemin est-il coupé quelque part, ou seulement plus long ou plus tordu ?",
      },
      {
        type: "choix",
        consigne: "Cette fois, il y a bien deux fils. Mais regarde où ils sont branchés sur la pile. L'ampoule s'allume-t-elle ?",
        figure: montage("meme-borne", false, "Une pile et une ampoule reliées par deux fils. Les deux fils partent de la même borne de la pile, la borne plus. Rien n'est branché sur la borne moins."),
        reponses: [
          { id: "a", texte: "Oui : avec deux fils, ça marche toujours" },
          { id: "b", texte: "Oui, mais deux fois moins fort" },
          { id: "c", texte: "Non : les deux fils partent de la même borne" },
        ],
        bonne: "c",
        relectures: {
          a: "Ce n'est pas le nombre de fils qui compte. Suis le chemin : il part de la borne + et revient à la borne +, sans traverser la pile. La borne − n'est reliée à rien.",
          b: "Elle ne brille pas du tout. Le chemin part de la borne + et revient à la borne + : il ne traverse pas la pile, rien ne circule.",
          c: "Oui. La boucle doit partir d'une borne de la pile et revenir à l'autre. Ici les deux fils arrivent à la borne + : rien ne circule.",
        },
      },
    ],
    mots: [
      { mot: "Le circuit", texte: "Le chemin du courant : la pile, les fils, la lampe. Le courant ne circule que si ce chemin forme une boucle fermée." },
      { mot: "Circuit fermé, circuit ouvert", texte: "Fermé : la boucle est complète, de la pile à la lampe et retour à la pile. Ouvert : il y a un trou quelque part, et tout s'éteint." },
      { mot: "Les deux bornes", texte: "La pile a deux bornes, marquées + et −. La boucle part de l'une et revient à l'autre." },
    ],
  },

  // -------------------------------------------------------------------------------------
  circuit2: {
    accroche: [
      "Une pile, une ampoule, des fils : mais il reste un trou entre deux fils, et l'ampoule est éteinte.",
      "Tu bouches le trou tour à tour avec trois objets de ta trousse : une gomme, une règle en plastique, un trombone.",
      "Avec lequel l'ampoule s'allume-t-elle ?",
    ],
    figure: banc(null, null, false, "Une pile et une ampoule reliées par des fils. Le fil du bas est coupé : il y a un trou, marqué d'un point d'interrogation. L'ampoule est éteinte."),
    pari: {
      reponses: [
        { id: "a", texte: "Avec les trois : dès que le trou est bouché, ça passe" },
        { id: "b", texte: "Avec aucun : il faut un vrai fil" },
        { id: "c", texte: "Seulement avec le trombone" },
      ],
      bonne: "c",
      relectures: {
        a: "Boucher le trou ne suffit pas : il faut que le courant puisse traverser l'objet. La gomme et le plastique l'arrêtent. Seul le trombone, en métal, le laisse passer.",
        b: "Un fil n'a rien de magique : c'est du métal, entouré de plastique. Le trombone est en métal lui aussi : il laisse passer le courant, et l'ampoule s'allume.",
        c: "Gagné. Le trombone est en métal : il laisse passer le courant. La gomme et la règle en plastique l'arrêtent.",
      },
    },
    gestes: [
      {
        bouton: "Essayer la gomme",
        figure: banc("gomme", "la gomme", false, "La gomme est posée dans le trou, elle touche les deux fils. L'ampoule reste éteinte."),
        texte: "La gomme touche bien les deux fils, mais l'ampoule reste éteinte. Le courant ne traverse pas la gomme.",
      },
      {
        bouton: "Essayer la règle en plastique",
        figure: banc("regle", "la règle en plastique", false, "La règle en plastique est posée dans le trou, elle touche les deux fils. L'ampoule reste éteinte."),
        texte: "Même résultat : l'ampoule reste éteinte. Le courant ne traverse pas le plastique non plus.",
      },
      {
        bouton: "Essayer le trombone",
        figure: banc("trombone", "le trombone", true, "Le trombone en métal est posé dans le trou, il touche les deux fils. L'ampoule est allumée."),
        texte: "Cette fois, l'ampoule s'allume. Le trombone est en métal : le courant le traverse, et la boucle est fermée. Avec d'autres objets, on trouve la même chose : le métal laisse passer le courant, pas le plastique ni la gomme.",
      },
    ],
    aRefaire: "Avec une pile plate, une ampoule de lampe de poche et trois fils, laisse un trou dans la boucle. Bouche-le avec des objets de la maison : cuillère, clé, bouchon, élastique. Trie-les en deux tas. Des piles seulement, jamais de prise de courant.",
    defis: [
      {
        type: "cocher",
        consigne: "Coche les objets qui allument l'ampoule quand on les pose dans le trou.",
        elements: [
          { id: "a", texte: "Une cuillère en métal" },
          { id: "b", texte: "Une paille en plastique" },
          { id: "c", texte: "Une pièce de monnaie" },
          { id: "d", texte: "Une bille en verre" },
          { id: "e", texte: "Une feuille de papier d'aluminium" },
        ],
        bonnes: ["a", "c", "e"],
        reussi: "Oui. La cuillère, la pièce et l'aluminium sont en métal : le courant les traverse. Le plastique et le verre l'arrêtent.",
        rate: "Pas tout à fait. Pour chaque objet, demande-toi en quoi il est fait. Attention : l'aluminium est un métal.",
      },
      {
        type: "choix",
        consigne: "Un fil électrique est fait de cuivre, un métal, entouré d'une gaine en plastique. À quoi sert la gaine ?",
        reponses: [
          { id: "a", texte: "À faire passer plus de courant" },
          { id: "b", texte: "À garder le courant à l'intérieur du fil" },
          { id: "c", texte: "Seulement à faire joli" },
        ],
        bonne: "b",
        relectures: {
          a: "Le plastique ne laisse pas passer le courant. C'est le cuivre, à l'intérieur, qui le transporte. La gaine, elle, l'empêche de sortir par les côtés.",
          b: "Oui. Le courant passe dans le cuivre, et le plastique l'arrête sur les côtés : il ne peut pas s'échapper vers un autre fil ou vers tes doigts.",
          c: "Les couleurs aident à reconnaître les fils, mais la gaine a un vrai travail : le plastique arrête le courant, qui reste dans le cuivre.",
        },
      },
      {
        type: "choix",
        consigne: "Ce trombone-ci est en métal, mais recouvert partout d'une couche de plastique bleu. Tu le poses dans le trou. Que fait l'ampoule ?",
        figure: banc("trombone-plastique", "le trombone recouvert de plastique", null, "Un trombone bleu, recouvert de plastique, est posé dans le trou et touche les deux fils. L'ampoule porte un point d'interrogation."),
        reponses: [
          { id: "a", texte: "Elle reste éteinte : le plastique arrête le courant" },
          { id: "b", texte: "Elle s'allume : dessous, c'est du métal" },
          { id: "c", texte: "Elle s'allume : un trombone, ça marche toujours" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. Les fils ne touchent que le plastique, et le plastique arrête le courant. Peu importe le métal caché dessous. Il faudrait gratter le plastique aux deux bouts.",
          b: "Il y a bien du métal dessous, mais les fils ne le touchent pas : ils touchent le plastique, qui arrête le courant. L'ampoule reste éteinte.",
          c: "Ce n'est pas le nom de l'objet qui compte, c'est la matière que les fils touchent. Ici, c'est du plastique : le courant ne passe pas.",
        },
      },
    ],
    mots: [
      { mot: "Conducteur", texte: "Une matière qui laisse passer le courant. Les métaux sont des conducteurs : le fer, le cuivre, l'aluminium." },
      { mot: "Isolant", texte: "Une matière qui arrête le courant : le plastique, le bois sec, le verre, la gomme." },
      { mot: "La matière, pas l'objet", texte: "Ce qui compte, c'est en quoi l'objet est fait. Un fil électrique a les deux : un métal conducteur dedans, un plastique isolant autour." },
    ],
  },

  // -------------------------------------------------------------------------------------
  circuit3: {
    accroche: [
      "Voici deux guirlandes à piles, de trois ampoules chacune.",
      "Dans la guirlande A, les ampoules sont à la file sur un seul fil. Dans la guirlande B, chaque ampoule est reliée à la pile par ses propres fils.",
      "Dans chacune, l'ampoule du milieu grille.",
      "Que deviennent les deux autres ampoules ?",
    ],
    figure: {
      type: "dessin",
      vue: [320, 258],
      alt: "Deux guirlandes de trois ampoules allumées, avec leur pile. En haut, A : une seule boucle passe par les trois ampoules. En bas, B : chaque ampoule a son propre fil, entre deux fils communs.",
      svg: traitsDeGuirlande("file", TOUTES, "guirlande A", 0) + traitsDeGuirlande("chacune", TOUTES, "guirlande B", 126),
    },
    pari: {
      reponses: [
        { id: "a", texte: "Dans A, elles s'éteignent. Dans B, elles restent allumées" },
        { id: "b", texte: "Dans A comme dans B, elles restent allumées" },
        { id: "c", texte: "Dans A comme dans B, elles s'éteignent" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Dans A, il n'y a qu'un chemin : l'ampoule grillée le coupe pour tout le monde. Dans B, chaque ampoule a son chemin : les deux autres ne remarquent rien.",
        b: "C'est vrai pour B, où chaque ampoule a son propre chemin. Mais dans A, il n'y a qu'un seul chemin pour les trois : l'ampoule grillée y fait un trou, et tout s'éteint.",
        c: "C'est vrai pour A, où les trois ampoules partagent un seul chemin. Mais dans B, chaque ampoule a son propre chemin vers la pile : les deux autres restent allumées.",
      },
    },
    gestes: [
      {
        bouton: "Griller une ampoule de A",
        figure: guirlande("file", ["eteinte", "grillee", "eteinte"], "guirlande A", "La guirlande A. L'ampoule du milieu est grillée, barrée d'une croix. Les deux autres sont éteintes."),
        texte: "Dans une ampoule grillée, le petit fil qui brille est cassé : c'est un trou dans le chemin. Or dans A, il n'y a qu'un seul chemin pour les trois ampoules. Un seul trou, et tout s'éteint.",
      },
      {
        bouton: "Griller une ampoule de B",
        figure: guirlande("chacune", ["allumee", "grillee", "allumee"], "guirlande B", "La guirlande B. L'ampoule du milieu est grillée, barrée d'une croix. Les deux autres sont toujours allumées."),
        texte: "Dans B, le trou ne coupe que le chemin de l'ampoule du milieu. Les deux autres ont chacune leur chemin, de la pile à la pile : elles restent allumées.",
      },
    ],
    aRefaire: "Avec une pile plate, deux ampoules de lampe de poche sur leurs supports et des fils, monte les deux ampoules à la file, puis dévisses-en une. Recommence en donnant à chacune son propre chemin. Des piles seulement, jamais de prise de courant.",
    defis: [
      {
        type: "choix",
        consigne: "Sur une voiture, un phare grille. L'autre phare continue d'éclairer. Comment les deux phares sont-ils reliés à la batterie ?",
        reponses: [
          { id: "a", texte: "À la file, sur un seul chemin" },
          { id: "b", texte: "Chacun par son propre chemin" },
          { id: "c", texte: "On ne peut pas le savoir" },
        ],
        bonne: "b",
        relectures: {
          a: "À la file, le phare grillé ferait un trou dans le seul chemin, et l'autre s'éteindrait aussi. Or il éclaire toujours.",
          b: "Oui. Si l'autre phare éclaire encore, c'est qu'il a son propre chemin, que le phare grillé ne coupe pas.",
          c: "On peut le savoir en regardant ce qui se passe : un phare grille, l'autre reste allumé. Sur un seul chemin, ce serait impossible.",
        },
      },
      {
        type: "nombre",
        consigne: "Une guirlande à piles a 10 ampoules. Chaque ampoule a son propre chemin vers la pile. Deux ampoules grillent. Combien d'ampoules restent allumées ?",
        attendu: 8,
        unite: "ampoules",
        reussi: "Oui : 10 − 2 = 8. Chaque ampoule a son chemin : seules les deux ampoules grillées s'éteignent.",
        rate: "Chaque ampoule a son propre chemin. Une ampoule grillée coupe-t-elle le chemin des autres ?",
        indices: {
          "0": "Tout s'éteindrait si les ampoules étaient à la file sur un seul chemin. Ici, chacune a le sien.",
          "10": "Deux ampoules ont grillé : celles-là ne brillent plus. Combien en reste-t-il ?",
        },
      },
      {
        type: "choix",
        consigne: "Trois ampoules à la file, sur un seul chemin. Cette fois, c'est la dernière qui grille, la plus éloignée de la borne +. Que font les deux premières ?",
        reponses: [
          { id: "a", texte: "Elles brillent : le courant les atteint avant le trou" },
          { id: "b", texte: "Elles s'éteignent : la boucle est ouverte" },
          { id: "c", texte: "Elles brillent plus fort qu'avant" },
        ],
        bonne: "b",
        relectures: {
          a: "C'est le piège. Le courant ne part pas de la pile pour s'arrêter au trou : il circule dans toute la boucle à la fois, ou pas du tout. Un trou, où qu'il soit, éteint tout.",
          b: "Oui. Peu importe où se trouve le trou : dès que la boucle est ouverte, le courant ne circule plus nulle part.",
          c: "Avec un trou dans la boucle, plus rien ne circule : aucune ampoule ne peut briller.",
        },
      },
    ],
    mots: [
      { mot: "En série", texte: "Les ampoules sont à la file sur une seule boucle. Le courant n'a qu'un chemin : une ampoule grille, tout s'éteint." },
      { mot: "En dérivation", texte: "Chaque ampoule a son propre chemin, de la pile à la pile. Une ampoule grille : les autres restent allumées." },
      { mot: "Une ampoule grillée", texte: "Son petit fil intérieur est cassé : le courant ne peut plus la traverser. C'est un trou dans le chemin." },
    ],
  },

  // =====================================================================================
  // LES ÉTAPES DU COLLÈGE : l'atelier du circuit
  // =====================================================================================
  circuit4: {
    accroche: [
      "Une pile plate, une ampoule de lampe de poche, des fils qui font une boucle : l'ampoule brille.",
      "Imagine le courant comme l'eau d'un tuyau. L'ampoule brille en se laissant traverser.",
      "Après elle, reste-t-il autant de courant qu'avant ?",
    ],
    figure: etabli({ circuit: { mode: "boucle" }, curseur: AMPEREMETRE, alt: "Une boucle : une pile en bas, une ampoule en haut, des tirets jaunes qui courent dans le fil. Un ampèremètre rond, qu'on traîne le long du fil, lit le courant." }),
    pari: {
      reponses: [
        { id: "a", texte: "Moins : l'ampoule en a pris une partie" },
        { id: "b", texte: "Autant : rien ne se perd en route" },
        { id: "c", texte: "Plus : l'ampoule le pousse" },
      ],
      bonne: "b",
      relectures: {
        a: "C'est ce que tout le monde croit, et l'ampèremètre dit non : 0,30 A avant l'ampoule, 0,30 A après. Promène-le tout autour de la boucle.",
        b: "Gagné : 0,30 A avant, 0,30 A après. Le courant ne s'use pas. Ce que l'ampoule prend, il reste à le découvrir.",
        c: "L'ampoule ne pousse rien : c'est la pile qui pousse. Et l'ampèremètre lit 0,30 A avant comme après. Promène-le tout autour.",
      },
    },
    gestes: [
      {
        bouton: "Promener l'ampèremètre",
        figure: etabli({ circuit: { mode: "boucle" }, curseur: AMPEREMETRE, alt: "La même boucle. L'ampèremètre glisse sur le fil, avant puis après l'ampoule ; son cadran, en haut à gauche, ne bouge pas." }),
        texte: "Traîne l'ampèremètre tout autour de la boucle : 0,30 A partout. L'intensité, en ampères (A), mesure le débit du courant : combien de charges passent chaque seconde. On branche l'ampèremètre en série, sur le chemin du courant, comme un compteur d'eau sur un tuyau.",
      },
      {
        bouton: "Mettre deux ampoules à la file",
        figure: etabli({ circuit: { mode: "boucle" }, curseur: AMPEREMETRE, reglages: [LAMPES], alt: "La boucle, avec un réglage : une ou deux ampoules à la file. Avec deux, elles brillent moins, et l'ampèremètre lit moins, partout." }),
        texte: "Avec deux ampoules à la file, le courant est freiné deux fois : 0,15 A, et elles brillent moins. Mais 0,15 A partout : avant, entre, après. L'ampoule ne mange pas le courant ; elle prend l'énergie qu'il transporte, et la change en lumière et en chaleur.",
      },
      {
        bouton: "Comprendre ce qui va vite",
        figure: TUYAU_DE_BILLES,
        texte: "Les électrons avancent moins vite qu'un escargot, quelques centimètres par heure. Mais le fil en est plein d'un bout à l'autre, comme un tuyau plein de billes : dès que la pile pousse, tout le fil se met en marche en même temps. C'est la poussée qui va vite, pas les électrons.",
      },
    ],
    aRefaire: "Avec une pile plate, une ampoule et un multimètre réglé sur les ampères (souvent « mA ») : branche le multimètre à la place d'un fil, d'abord d'un côté de l'ampoule, puis de l'autre. Les deux nombres sont-ils pareils ?",
    defis: [
      {
        type: "atelier",
        consigne: "Mets deux ampoules à la file, puis amène l'ampèremètre sur le fil, entre les deux.",
        figure: etabli({
          circuit: { mode: "boucle" }, curseur: AMPEREMETRE, reglages: [LAMPES],
          cibles: [{ id: "entre", x: 160, y: 100, r: 12, nom: "entre les deux" }],
          objectif: { corps: "a", cible: "entre", mode: "passer", reglages: { lampes: 2 } },
          alt: "La boucle et son réglage d'ampoules ; un cercle sur le fil du haut, au milieu.",
        }),
        reussi: "Oui : 0,15 A entre les deux, comme avant et après. La première ampoule n'a rien gardé du courant ; il est seulement plus faible partout, parce que la boucle le freine deux fois.",
        rate: "Choisis d'abord « deux lampes », puis traîne l'ampèremètre sur le fil du haut, jusqu'au cercle entre les deux ampoules.",
      },
      {
        type: "nombre",
        consigne: "Un ampère, c'est environ six milliards de milliards d'électrons par seconde. Il en passe 0,3 A dans une ampoule de lampe de poche. Combien de milliards de milliards par seconde ?",
        attendu: 1.8,
        tolerance: 0.05,
        reussi: "Oui : trois dixièmes de 6, c'est 0,3 × 6 = 1,8 milliard de milliards d'électrons chaque seconde. Ils sont innombrables, et chacun avance à peine.",
        rate: "Pour 1 A, il en passe 6 milliards de milliards. Pour 0,3 A, il en passe trois dixièmes : multiplie 6 par 0,3.",
        indices: {
          "6": "6, c'est pour un ampère entier. Il n'en passe que 0,3 A : trois dixièmes de 6.",
          "20": "Tu as divisé 6 par 0,3. Il passe moins d'un ampère, donc moins de 6 milliards de milliards : multiplie plutôt.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Une guirlande de dix ampoules à la file. L'ampèremètre lit 0,2 A avant la première. Que lit-il après la dixième ?",
        reponses: [
          { id: "a", texte: "0,2 A, comme avant la première" },
          { id: "b", texte: "0,02 A : chaque ampoule en a pris un dixième" },
          { id: "c", texte: "Rien : tout a été consommé" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. Dans une boucle sans embranchement, l'intensité est la même partout, même après dix ampoules. Elles ont pris de l'énergie, pas du courant.",
          b: "Non : le courant ne se partage pas entre des ampoules à la file. Il traverse les dix, l'une après l'autre, et reste 0,2 A d'un bout à l'autre.",
          c: "Si le courant s'arrêtait après la dixième ampoule, il ne pourrait pas revenir à la pile, et rien ne brillerait. Il fait tout le tour : 0,2 A partout.",
        },
      },
    ],
    mots: [
      { mot: "L'intensité", texte: "Le débit du courant, en ampères (A) : combien de charges passent chaque seconde. Dans une boucle sans embranchement, elle est la même partout." },
      { mot: "L'ampèremètre", texte: "Il se branche en série, sur le chemin du courant, comme un compteur d'eau sur le tuyau : tout le courant doit le traverser." },
      { mot: "Ce que prend l'ampoule", texte: "Elle ne mange pas le courant : elle prend l'énergie qu'il transporte, et la change en lumière et en chaleur." },
    ],
  },

  // -------------------------------------------------------------------------------------
  circuit5: {
    accroche: [
      "Une pile allume faiblement ton ampoule. Avec deux piles mises bout à bout, elle brille bien plus fort.",
      "Le fil est le même, l'ampoule aussi.",
      "Qu'a donc ajouté la deuxième pile ?",
    ],
    figure: etabli({ circuit: { mode: "tension" }, curseur: POINTE_ROUGE, alt: "La boucle de la pile et de l'ampoule, le fil coloré du rouge au bleu. Un voltmètre : sa pointe noire sur la borne −, sa pointe rouge qu'on traîne. Dessous, le profil des hauteurs." }),
    pari: {
      reponses: [
        { id: "a", texte: "De la poussée : le courant tombe de plus haut" },
        { id: "b", texte: "Un deuxième courant, qui rejoint le premier" },
        { id: "c", texte: "Un tuyau plus large pour le courant" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. La deuxième pile ajoute de la hauteur : le courant tombe de plus haut, il passe plus fort. Cette hauteur électrique a un nom, et un appareil pour la mesurer.",
        b: "Il n'y a qu'une boucle, donc qu'un courant. La deuxième pile le pousse plus fort : elle ajoute de la hauteur de chute. Promène la pointe rouge pour la voir.",
        c: "Le fil n'a pas changé. Ce qui a changé, c'est la poussée : avec deux piles, le courant tombe de deux fois plus haut. Promène la pointe rouge pour la voir.",
      },
    },
    gestes: [
      {
        bouton: "Promener la pointe rouge",
        figure: etabli({ circuit: { mode: "tension" }, curseur: POINTE_ROUGE, alt: "La même boucle. La pointe rouge glisse sur le fil ; le profil des hauteurs, dessous, reste en haut jusqu'à l'ampoule et tombe à zéro après." }),
        texte: "La pointe noire reste sur la borne −, la rouge se promène : 4,5 V avant l'ampoule, 0 V après. La tension, en volts (V), est une différence de hauteur électrique entre deux points. Le courant ne « tombe » que dans l'ampoule, comme l'eau d'une chute.",
      },
      {
        bouton: "Mettre deux piles",
        figure: etabli({ circuit: { mode: "tension" }, curseur: POINTE_ROUGE, reglages: [PILES], alt: "La boucle, avec un réglage : une ou deux piles. Avec deux, le profil monte deux fois plus haut et l'ampoule brille bien plus." }),
        texte: "Avec deux piles bout à bout, la chute fait 9 V : leurs hauteurs s'ajoutent. Le courant tombe de deux fois plus haut et passe deux fois plus fort. Le voltmètre se branche en dérivation, une pointe de chaque côté : il compare deux hauteurs.",
      },
      {
        bouton: "Mettre deux ampoules à la file",
        figure: etabli({ circuit: { mode: "tension" }, curseur: POINTE_ROUGE, reglages: [LAMPES, PILES], alt: "La boucle, avec deux réglages : les ampoules à la file et les piles. Avec deux ampoules, le profil descend en deux marches." }),
        texte: "Avec deux ampoules à la file, la chute se fait en deux marches de 2,25 V : les tensions des ampoules s'ajoutent pour faire celle de la pile. Une pile plate fait 4,5 V, une prise 230 V, une ligne à haute tension 400 000 V.",
      },
    ],
    aRefaire: "Avec un multimètre réglé sur les volts (V) : pose ses deux pointes sur les bornes d'une pile plate, puis sur celles d'une petite pile ronde, puis aux deux bouts de deux petites piles mises bout à bout. Que lis-tu à chaque fois ?",
    defis: [
      {
        type: "atelier",
        consigne: "Mets deux ampoules à la file, et trouve un endroit du fil où le voltmètre lit 2,25 V. Lâche la pointe rouge à cet endroit.",
        figure: etabli({
          circuit: { mode: "tension" }, curseur: POINTE_ROUGE, reglages: [LAMPES],
          objectif: { corps: "v", mode: "arreter", reglages: { lampes: 2 }, mesure: { cle: "tension", min: 2.2, max: 2.3 } },
          alt: "La boucle du voltmètre et son réglage d'ampoules.",
        }),
        reussi: "Oui : entre les deux ampoules, la hauteur électrique est à mi-chemin. Chacune fait descendre le courant de 2,25 V, et 2,25 + 2,25 = 4,5 V, la tension de la pile.",
        rate: "Choisis « deux lampes », puis promène la pointe rouge sur le fil du haut, entre les deux ampoules, et lâche-la là.",
      },
      {
        type: "nombre",
        consigne: "Une lampe de poche contient trois petites piles de 1,5 V, mises bout à bout. Quelle tension reçoit son ampoule ?",
        attendu: 4.5,
        unite: "V",
        reussi: "Oui. Bout à bout, les hauteurs de chute s'ajoutent : 1,5 + 1,5 + 1,5 = 4,5 V, autant qu'une pile plate.",
        rate: "Des piles bout à bout ajoutent leurs tensions. Combien de piles, de combien de volts chacune ?",
        indices: {
          "1.5": "C'est la tension d'une seule pile. Mises bout à bout, les trois ajoutent leurs hauteurs.",
          "3": "C'est la tension de deux piles. Il y en a trois.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un oiseau se pose sur un fil d'une ligne à haute tension, à 400 000 V. Pourquoi ne lui arrive-t-il rien ?",
        reponses: [
          { id: "a", texte: "Ses pattes isolent, comme du caoutchouc" },
          { id: "b", texte: "Entre ses deux pattes, il n'y a aucune tension" },
          { id: "c", texte: "Le courant de la ligne est trop faible pour lui" },
        ],
        bonne: "b",
        relectures: {
          a: "Non : ses pattes conduisent un peu, comme toute peau. Ce qui le protège, c'est que ses deux pattes sont à la même hauteur électrique : une tension se mesure entre deux points.",
          b: "Oui. 400 000 V, c'est la hauteur du fil par rapport au sol. Ses deux pattes sont posées sur le même fil : entre elles, rien à descendre. S'il touchait aussi un pylône ou un autre fil, ce serait la chute.",
          c: "Le courant de la ligne est énorme. Mais pour traverser l'oiseau, il lui faudrait une différence de hauteur entre ses pattes ; sur un seul fil, il n'y en a pas.",
        },
      },
    ],
    mots: [
      { mot: "La tension", texte: "La différence de hauteur électrique entre deux points, en volts (V). C'est elle qui pousse le courant : plus la chute est haute, plus il passe fort." },
      { mot: "Le voltmètre", texte: "Il se branche en dérivation, une pointe de chaque côté de ce qu'on mesure : il compare deux hauteurs, sans que le courant ait à le traverser." },
      { mot: "En série, ça s'ajoute", texte: "Des piles bout à bout ajoutent leurs tensions ; des ampoules à la file se partagent celle de la pile." },
    ],
  },

  // -------------------------------------------------------------------------------------
  circuit6: {
    accroche: [
      "Pince un tuyau d'arrosage : l'eau coule moins. Dans un circuit, une petite pièce rayée pince le courant de la même façon.",
      "Ici, un générateur dont on tourne le bouton, et un frein qu'on peut changer.",
      "Si tu doubles la tension, que fait le courant ?",
    ],
    figure: etabli({ circuit: { mode: "ohm" }, curseur: BOUTON, alt: "Un petit circuit : un générateur réglable de 0 à 12 V, un frein de 3 ohms, un ampèremètre. À droite, un graphique de l'intensité selon la tension, où se pose un point rouge." }),
    pari: {
      reponses: [
        { id: "a", texte: "Il double aussi" },
        { id: "b", texte: "Il ne change pas : c'est le frein qui décide" },
        { id: "c", texte: "Il est multiplié par quatre" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné : 3 V donnent 1 A, 6 V donnent 2 A. Le courant suit la tension, exactement. Monte le bouton pour voir la règle se dessiner.",
        b: "Le frein compte, mais la poussée aussi : avec deux fois plus de tension, il passe deux fois plus de courant. Monte le bouton pour le voir.",
        c: "Quatre, c'est trop : 3 V donnent 1 A, 6 V donnent 2 A. Deux fois plus de poussée, deux fois plus de courant. Monte le bouton pour le voir.",
      },
    },
    gestes: [
      {
        bouton: "Tourner le bouton",
        figure: etabli({ circuit: { mode: "ohm" }, curseur: BOUTON, alt: "Le même circuit. Quand le bouton monte, le point rouge glisse sur une droite qui part de zéro." }),
        texte: "Monte la tension demi-volt par demi-volt : avec le frein de 3 Ω, 3 V donnent 1 A, 6 V donnent 2 A, 12 V donnent 4 A. Les points se posent sur une droite qui part de zéro : l'intensité est proportionnelle à la tension. C'est la loi d'Ohm, U = R × I.",
      },
      {
        bouton: "Changer de frein",
        figure: etabli({ circuit: { mode: "ohm" }, curseur: BOUTON, reglages: [FREINS], alt: "Le circuit, avec un réglage : 3, 6 ou 12 ohms. Chaque frein a sa droite ; plus il est fort, moins elle monte." }),
        texte: "Un frein deux fois plus fort, 6 Ω, laisse passer deux fois moins de courant : 1 A sous 6 V. Sa droite monte moins vite. La résistance R, en ohms (Ω), se lit comme la tension qu'il faut pour faire passer un ampère : I = U ÷ R.",
      },
    ],
    aRefaire: "Avec un multimètre réglé sur les ohms (Ω), pose ses deux pointes sur la mine d'un crayon à papier taillé des deux côtés, aux deux bouts, puis plus près l'une de l'autre. La mine courte freine-t-elle moins que la longue ?",
    defis: [
      {
        type: "atelier",
        consigne: "Avec le frein de 6 Ω, fais passer exactement 2 A. Lâche le bouton quand l'ampèremètre lit 2,00 A.",
        figure: etabli({
          circuit: { mode: "ohm" }, curseur: BOUTON, reglages: [FREINS],
          objectif: { corps: "b", mode: "arreter", reglages: { frein: 6 }, mesure: { cle: "intensite", min: 1.99, max: 2.01 } },
          alt: "Le circuit du générateur, son réglage de frein, et le graphique.",
        }),
        reussi: "Oui : U = R × I = 6 × 2 = 12 V. Avec un frein deux fois plus fort, il faut pousser deux fois plus pour le même courant.",
        rate: "Choisis le frein de 6 Ω, puis monte le bouton jusqu'à lire 2,00 A. Combien de volts faut-il, d'après U = R × I ?",
      },
      {
        type: "nombre",
        consigne: "Une ampoule de lampe de poche laisse passer 0,3 A sous 4,5 V. Quelle est sa résistance, en ohms ?",
        attendu: 15,
        unite: "Ω",
        reussi: "Oui : R = U ÷ I = 4,5 ÷ 0,3 = 15 Ω. C'est la résistance de l'ampoule des étapes précédentes.",
        rate: "La résistance, c'est la tension divisée par l'intensité : R = U ÷ I.",
        indices: {
          "1.35": "Tu as multiplié la tension par l'intensité : ça donne des watts, une puissance. Pour la résistance, divise la tension par l'intensité.",
          "0.07": "Tu as divisé dans le mauvais sens. R = U ÷ I : la tension, 4,5, divisée par l'intensité, 0,3.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. On coupe une résistance faite d'un long fil fin en deux morceaux égaux, et on n'en garde qu'un. Sous la même tension, le courant…",
        reponses: [
          { id: "a", texte: "double : le fil est deux fois plus court" },
          { id: "b", texte: "diminue de moitié : il reste moins de fil" },
          { id: "c", texte: "ne change pas : c'est le même métal" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. La résistance d'un fil grandit avec sa longueur : deux fois plus court, deux fois moins de frein, deux fois plus de courant sous la même tension.",
          b: "C'est l'inverse : moins de fil, c'est moins de chemin à freiner. Deux fois plus court, deux fois moins de résistance, et deux fois plus de courant.",
          c: "Le métal compte, mais la longueur aussi : un tuyau deux fois plus court freine deux fois moins l'eau. Ici, deux fois plus de courant.",
        },
      },
    ],
    mots: [
      { mot: "La résistance", texte: "Le frein du courant, en ohms (Ω). Un fil long et fin freine plus qu'un fil court et gros, comme un tuyau long et étroit freine l'eau." },
      { mot: "La loi d'Ohm", texte: "U = R × I : la tension égale la résistance fois l'intensité. Pour un même frein, doubler la tension double le courant." },
      { mot: "Une droite qui part de zéro", texte: "Quand deux grandeurs sont proportionnelles, leur graphique est une droite qui passe par l'origine : pas de tension, pas de courant." },
    ],
  },

  // -------------------------------------------------------------------------------------
  circuit7: {
    accroche: [
      "Sur l'étiquette de la bouilloire : 2 000 W. Sur la lampe LED du salon : 10 W.",
      "Ce soir, la lampe reste allumée cinq heures, et la bouilloire chauffe l'eau du thé en trois minutes.",
      "Laquelle des deux coûte le plus cher ?",
    ],
    figure: etabli({ circuit: { mode: "facture" }, curseur: DUREE, alt: "Une bouilloire branchée à un compteur électrique, dont le disque tourne. En bas, une glissière de durée, de 1 minute à 24 heures. Le compteur écrit la puissance, l'énergie et le coût." }),
    pari: {
      reponses: [
        { id: "a", texte: "La bouilloire" },
        { id: "b", texte: "La lampe, allumée bien plus longtemps" },
        { id: "c", texte: "Elles coûtent pareil" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné : 0,10 kWh pour la bouilloire, 0,05 pour la lampe. Mais ce n'était pas joué d'avance : à dix heures d'allumage, la lampe la rattrape. Le temps compte autant que les watts.",
        b: "Elle tient longtemps, mais elle consomme si peu : 0,05 kWh en cinq heures, contre 0,10 kWh pour la bouilloire en trois minutes. Traîne la durée pour comparer.",
        c: "Pas ce soir : 0,10 kWh pour la bouilloire, 0,05 pour la lampe. Il faudrait que la lampe reste allumée dix heures pour faire jeu égal. Traîne la durée pour voir.",
      },
    },
    gestes: [
      {
        bouton: "Faire marcher la bouilloire",
        figure: etabli({ circuit: { mode: "facture" }, curseur: DUREE, alt: "La bouilloire et le compteur. Plus la durée s'allonge, plus le compteur affiche de kilowattheures." }),
        texte: "Traîne la durée : en 3 minutes, la bouilloire consomme 0,10 kWh, 2,5 centimes. La puissance, en watts, dit à quelle vitesse un appareil consomme l'énergie ; l'énergie, c'est la puissance multipliée par le temps, E = P × t. 1 kWh, c'est 1 000 W pendant une heure.",
      },
      {
        bouton: "Changer d'appareil",
        figure: etabli({ circuit: { mode: "facture" }, curseur: DUREE, reglages: [APPAREILS], alt: "Le compteur, avec un réglage : bouilloire, lampe LED, télévision ou radiateur. Le disque tourne vite ou lentement selon la puissance." }),
        texte: "La lampe LED de 10 W doit rester allumée dix heures pour consommer autant que la bouilloire en trois minutes. Le radiateur de 1 500 W, allumé toute une journée : 36 kWh, 9 €. Ce qui coûte cher, c'est ce qui chauffe longtemps.",
      },
    ],
    aRefaire: "Cherche l'étiquette de trois appareils de la maison (bouilloire, télévision, chargeur…) et note leurs watts. Estime combien de temps chacun marche par jour, puis calcule ses wattheures : watts × heures. Lequel consomme le plus ?",
    defis: [
      {
        type: "atelier",
        consigne: "Choisis la lampe LED, et fais-lui consommer autant d'énergie que la bouilloire en trois minutes : 0,10 kWh. Lâche la durée au bon endroit.",
        figure: etabli({
          circuit: { mode: "facture" }, curseur: DUREE, reglages: [APPAREILS],
          objectif: { corps: "d", mode: "arreter", reglages: { appareil: 10 }, mesure: { cle: "energie", min: 0.099, max: 0.101 } },
          alt: "Le compteur, la glissière de durée et le réglage des appareils.",
        }),
        reussi: "Oui : 10 W pendant 10 heures, c'est 100 Wh, soit 0,1 kWh, comme 2 000 W pendant 3 minutes. Deux cents fois moins de puissance, deux cents fois plus de temps.",
        rate: "Choisis « lampe LED », puis allonge la durée jusqu'à ce que le compteur lise 0,10 kWh.",
      },
      {
        type: "nombre",
        consigne: "Un radiateur de 1 500 W reste allumé 4 heures. Combien de kilowattheures consomme-t-il ?",
        attendu: 6,
        unite: "kWh",
        reussi: "Oui : 1 500 W × 4 h = 6 000 Wh, soit 6 kWh. Un kilowattheure, c'est mille wattheures.",
        rate: "L'énergie, c'est la puissance multipliée par le temps, en wattheures. Puis divise par 1 000 pour avoir des kilowattheures.",
        indices: {
          "6000": "C'est juste, mais en wattheures. Un kilowattheure vaut mille wattheures : divise par 1 000.",
          "375": "Tu as divisé la puissance par le temps. L'énergie, c'est la puissance multipliée par le temps.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Une lampe affiche 60 W et reste allumée 4 heures. Un chargeur affiche 10 W et reste branché 24 heures. Lequel consomme le plus ?",
        reponses: [
          { id: "a", texte: "La lampe : six fois plus de watts" },
          { id: "b", texte: "Le chargeur : branché tout le temps" },
          { id: "c", texte: "Autant l'un que l'autre" },
        ],
        bonne: "c",
        relectures: {
          a: "Six fois plus de watts, mais six fois moins de temps : 60 × 4 = 240 Wh pour la lampe, 10 × 24 = 240 Wh pour le chargeur. Autant.",
          b: "Il est branché longtemps, mais il consomme peu : 10 × 24 = 240 Wh, exactement comme la lampe, 60 × 4 = 240 Wh.",
          c: "Oui : 60 × 4 = 240 Wh, et 10 × 24 = 240 Wh. Ni les watts seuls, ni le temps seul : c'est leur produit qui compte.",
        },
      },
    ],
    mots: [
      { mot: "La puissance", texte: "La vitesse à laquelle un appareil consomme l'énergie, en watts (W). Sur le secteur, P = U × I : la tension fois l'intensité." },
      { mot: "L'énergie", texte: "La puissance multipliée par le temps : E = P × t. En joules, ou en kilowattheures sur la facture : 1 kWh, c'est 1 000 W pendant une heure." },
      { mot: "Le gigawatt de Doc Brown", texte: "Dans Retour vers le futur, 1,21 gigawatt : six cent mille bouilloires. Pendant une seconde, cela ne fait que 336 kWh, une soixantaine d'euros." },
    ],
  },

  // -------------------------------------------------------------------------------------
  circuit8: {
    accroche: [
      "Dans une petite ampoule à filament, un fil très fin brille, brûlant. Les gros fils qui lui amènent le courant restent froids.",
      "Pourtant, c'est le même courant qui traverse toute la boucle.",
      "Pourquoi chauffe-t-il l'un et pas les autres ?",
    ],
    figure: etabli({ circuit: { mode: "joule" }, curseur: INTENSITE, alt: "Une boucle de gros fils de cuivre, un générateur réglable en bas, et en haut une ampoule de verre avec un filament fin. En bas, une glissière d'intensité, de 0 à 3 ampères." }),
    pari: {
      reponses: [
        { id: "a", texte: "Le filament freine bien plus le courant" },
        { id: "b", texte: "Le courant s'entasse dans le filament" },
        { id: "c", texte: "Le filament est fait d'une matière qui brûle" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. Le filament est un frein : long, fin, dans un métal qui résiste. Les gros fils de cuivre freinent cent fois moins. Et un frein, ça chauffe.",
        b: "Le courant ne s'entasse nulle part : il est le même dans toute la boucle. La différence, c'est le frein : le fil fin résiste beaucoup, le cuivre presque pas.",
        c: "Rien ne brûle dans une ampoule : il n'y a pas d'air autour du filament. Il chauffe parce qu'il freine fort le courant. Monte l'intensité pour le voir.",
      },
    },
    gestes: [
      {
        bouton: "Monter le courant",
        figure: etabli({ circuit: { mode: "joule" }, curseur: INTENSITE, alt: "La même boucle. Quand l'intensité monte, le filament passe du gris au rouge, puis à l'orange ; les gros fils restent froids." }),
        texte: "Traîne l'intensité : à 1 A, le fil fin dégage 2 W et monte à 260 °C ; à 2 A, 8 W et près de 1 000 °C, il rougit. Un courant qui traverse une résistance la chauffe : c'est l'effet Joule. Les gros fils de cuivre freinent cent fois moins ; ils restent tièdes.",
      },
      {
        bouton: "Changer de fil",
        figure: etabli({ circuit: { mode: "joule" }, curseur: INTENSITE, reglages: [FILAMENTS], alt: "La boucle, avec un réglage : un fil fin, moyen ou gros à la place du filament. Le fil gros ne rougit jamais." }),
        texte: "Un fil plus gros freine moins et chauffe moins : à 3 A, le fil gros reste vers 70 °C, le fil fin dépasse 2 000 °C et brille presque blanc. La chaleur vaut P = R × I² : deux fois plus de courant, quatre fois plus de chaleur.",
      },
    ],
    aRefaire: "Pose la main sur le chargeur d'un téléphone après une heure de charge, puis sur le câble d'une lampe LED allumée : lequel est tiède ? Puis cherche dans la maison tout ce qui chauffe sans flamme : grille-pain, sèche-cheveux, bouilloire.",
    defis: [
      {
        type: "atelier",
        consigne: "Avec le fil fin, fais monter le filament au-dessus de 2 000 °C : il brille presque blanc, comme dans une vraie ampoule.",
        figure: etabli({
          circuit: { mode: "joule" }, curseur: INTENSITE, reglages: [FILAMENTS],
          objectif: { corps: "i", mode: "passer", reglages: { filament: 2 }, mesure: { cle: "temperature", min: 2000 } },
          alt: "La boucle du filament, sa glissière d'intensité et le réglage des fils.",
        }),
        reussi: "Oui : vers 3 A, le fil fin dégage 18 W et dépasse 2 000 °C. Une ampoule à filament marche ainsi : elle chauffe un fil jusqu'à le faire briller, et perd en chaleur l'essentiel de son énergie.",
        rate: "Garde le fil fin et monte l'intensité presque au bout : la chaleur grandit comme le carré du courant.",
      },
      {
        type: "nombre",
        consigne: "À 1 A, un filament dégage 2 W de chaleur. Combien de watts dégage-t-il à 3 A ?",
        attendu: 18,
        unite: "W",
        reussi: "Oui. Trois fois plus de courant, 3 × 3 = 9 fois plus de chaleur : 9 × 2 = 18 W. C'est le carré qui fait chauffer si vite.",
        rate: "La chaleur suit le carré du courant : P = R × I². Trois fois plus de courant, combien de fois plus de chaleur ?",
        indices: {
          "6": "Tu as multiplié par 3. Mais la chaleur suit le carré du courant : trois fois plus de courant, 3 × 3 = 9 fois plus de chaleur.",
          "9": "9, c'est combien de fois plus de chaleur. À 1 A, il y en avait déjà 2 W : multiplie.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Pour perdre le moins d'énergie possible en chaleur dans les longues lignes électriques, on transporte le courant…",
        reponses: [
          { id: "a", texte: "sous très haute tension, avec peu d'intensité" },
          { id: "b", texte: "sous faible tension, pour qu'il chauffe moins" },
          { id: "c", texte: "dans des fils très fins, plus légers" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. Pour une même puissance, P = U × I : plus la tension est haute, plus l'intensité est faible. Et la chaleur perdue suit le carré de l'intensité, R × I² : dix fois moins de courant, cent fois moins de pertes.",
          b: "C'est l'inverse : à faible tension, il faut beaucoup de courant pour la même puissance, et la chaleur perdue suit le carré du courant. On monte la tension à 400 000 V.",
          c: "Un fil fin freine plus, donc chauffe plus : ce serait pire. Les lignes ont de gros câbles, et une tension très haute pour que le courant reste faible.",
        },
      },
    ],
    mots: [
      { mot: "L'effet Joule", texte: "Un courant qui traverse une résistance la chauffe. La chaleur dégagée vaut P = R × I², en watts : doubler le courant la quadruple." },
      { mot: "Chauffer exprès", texte: "Le grille-pain, la bouilloire, le radiateur, le sèche-cheveux : des résistances qui ne font que chauffer, exprès." },
      { mot: "Chauffer pour rien", texte: "Dans un fil ordinaire, c'est une perte. C'est pour ça que les lignes sont à haute tension : moins de courant, beaucoup moins de chaleur perdue." },
    ],
  },

  // -------------------------------------------------------------------------------------
  circuit9: {
    accroche: [
      "Un citron, un clou recouvert de zinc, une pièce de cuivre. Plantés dans le fruit sans se toucher et reliés à un voltmètre, ils font bouger l'aiguille.",
      "Le citron est devenu une pile.",
      "Et avec deux métaux identiques, que se passe-t-il ?",
    ],
    figure: etabli({ circuit: { mode: "citron" }, curseur: CITRONS, reglages: [METAUX], alt: "Six citrons en rang, chacun avec deux métaux plantés, reliés en série vers une LED. Une glissière choisit combien de citrons on branche ; un réglage, le métal posé à côté du cuivre." }),
    pari: {
      reponses: [
        { id: "a", texte: "Ça marche pareil : c'est le citron qui fait tout" },
        { id: "b", texte: "Plus rien : il faut deux métaux différents" },
        { id: "c", texte: "Ça marche deux fois mieux" },
      ],
      bonne: "b",
      relectures: {
        a: "Le citron seul ne fait rien : avec deux bouts de cuivre, le voltmètre lit 0 V. Choisis « cuivre » dans le réglage pour le voir.",
        b: "Gagné : avec deux bouts de cuivre, 0 V. Une pile, c'est deux métaux différents ; le citron n'est que le liquide qui les relie.",
        c: "Deux fois rien, c'est rien : avec deux bouts de cuivre, le voltmètre lit 0 V. Choisis « cuivre » dans le réglage pour le voir.",
      },
    },
    gestes: [
      {
        bouton: "Changer de métal",
        figure: etabli({ circuit: { mode: "citron" }, curseur: CITRONS, reglages: [METAUX], alt: "Les citrons, et le réglage du métal : zinc, cuivre ou magnésium à côté du cuivre. La tension d'un citron change avec le couple de métaux." }),
        texte: "Zinc et cuivre : 0,9 V par citron. Deux cuivres : rien. Magnésium et cuivre : 1,6 V. Une pile, c'est deux métaux différents dans un liquide qui conduit, l'électrolyte : une réaction chimique pousse les électrons d'un métal vers l'autre.",
      },
      {
        bouton: "Ajouter des citrons",
        figure: etabli({ circuit: { mode: "citron" }, curseur: CITRONS, alt: "Les citrons zinc et cuivre, la glissière du nombre de citrons, et la LED qui s'allume à partir de quatre." }),
        texte: "Relie les citrons en série, le cuivre de l'un au zinc du suivant : leurs tensions s'ajoutent, comme des piles bout à bout. Un, deux, trois citrons : la LED reste éteinte. Quatre, 3,6 V : elle s'allume.",
      },
      {
        bouton: "Empiler comme Volta",
        figure: PILE_DE_VOLTA,
        texte: "En 1800, Volta empile des disques de zinc et de cuivre, séparés de cartons trempés dans l'eau salée : chaque étage est un citron, et les tensions s'ajoutent. C'est la première pile électrique, et c'est de cet empilement que la pile tient son nom.",
      },
    ],
    aRefaire: "Plante dans un citron un clou galvanisé (recouvert de zinc) et une pièce de 5 centimes, sans qu'ils se touchent. Pose sur eux les pointes d'un multimètre réglé sur les volts. Puis remplace le clou par une deuxième pièce. Que lis-tu ?",
    defis: [
      {
        type: "atelier",
        consigne: "Allume la LED avec deux citrons seulement.",
        figure: etabli({
          circuit: { mode: "citron" }, curseur: CITRONS, reglages: [METAUX],
          objectif: { corps: "n", mode: "arreter", mesure: [{ cle: "allumee", min: 1 }, { cle: "citrons", max: 2 }] },
          alt: "Les citrons, la glissière et le réglage des métaux.",
        }),
        reussi: "Oui : avec le magnésium, chaque citron donne 1,6 V, et deux suffisent, 3,2 V. Le couple de métaux compte autant que le nombre de citrons.",
        rate: "Avec le zinc, deux citrons ne font que 1,8 V. Essaie un autre métal à côté du cuivre.",
      },
      {
        type: "nombre",
        consigne: "Combien de citrons zinc-cuivre, à 0,9 V chacun, faut-il mettre en série pour égaler une pile plate de 4,5 V ?",
        attendu: 5,
        unite: "citrons",
        reussi: "Oui : 5 × 0,9 = 4,5 V. Cinq citrons font une pile plate… qui donnerait si peu de courant qu'elle ne ferait briller qu'une LED.",
        rate: "Chaque citron ajoute 0,9 V. Combien de fois 0,9 dans 4,5 ?",
        indices: {
          "4": "4 × 0,9 = 3,6 V : il manque encore 0,9 V. Encore un citron.",
          "6": "6 × 0,9 = 5,4 V : c'est un citron de trop.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. On remplace le citron par une pomme de terre, sans changer ni le clou de zinc ni la pièce de cuivre. Le voltmètre lit…",
        reponses: [
          { id: "a", texte: "rien : la pile, c'était le citron" },
          { id: "b", texte: "à peu près la même tension" },
          { id: "c", texte: "beaucoup plus : la pomme de terre est plus grosse" },
        ],
        bonne: "b",
        relectures: {
          a: "Le citron n'était que le liquide qui relie les métaux. La pomme de terre, pleine d'eau et de sels, fait pareil : à peu près 0,9 V, comme avant.",
          b: "Oui : à peu près 0,9 V. C'est le couple de métaux qui décide de la tension ; le fruit ou le légume ne fait que les relier, et sa taille n'y change rien.",
          c: "La taille ne change pas la tension : c'est le couple de métaux qui la décide, à peu près 0,9 V pour le zinc et le cuivre. Une grosse pile donne plus longtemps, pas plus fort.",
        },
      },
    ],
    mots: [
      { mot: "La pile", texte: "Deux métaux différents dans un liquide qui conduit, l'électrolyte. Une réaction chimique pousse les électrons de l'un vers l'autre : c'est la tension." },
      { mot: "Ce qui décide de la tension", texte: "Le couple de métaux : zinc et cuivre, 0,9 V par cellule, quels que soient le fruit et sa taille. Pour plus de volts, on en met plusieurs en série." },
      { mot: "Galvani et Volta", texte: "En 1780, Galvani fait bouger des cuisses de grenouille avec deux métaux, et croit à une électricité animale. Volta comprend que ce sont les métaux." },
    ],
  },

  // -------------------------------------------------------------------------------------
  // La seconde (14 décembre 2026). Aussi dans le parcours de 4e, avant « Le frein » (circuit6) :
  // ni résistance ni ohms ici, seulement l'intensité et la tension, que la 4e connaît.
  circuit12: {
    accroche: [
      "Un générateur, une lampe, un petit moteur. Le fil qui part du générateur arrive à un carrefour et s'y sépare en deux : un fil pour la lampe, un pour le moteur.",
      "L'ampèremètre lit 3 A avant le carrefour, et 1 A sur le fil de la lampe.",
      "Combien d'ampères passent dans le fil du moteur ?",
    ],
    figure: etabli({ circuit: { mode: "noeuds", connus: 1 }, curseur: AMPEREMETRE_DU_CARREFOUR, alt: "Un générateur à gauche. Son fil arrive à un carrefour et se sépare en deux : une lampe en haut, un moteur en bas. Un ampèremètre rond se pose sur chaque fil." }),
    pari: {
      reponses: [
        { id: "a", texte: "3 A : l'intensité est la même partout dans un circuit" },
        { id: "b", texte: "1 A : les deux fils se partagent le courant à parts égales" },
        { id: "c", texte: "2 A : il en reste 2 sur les 3" },
      ],
      bonne: "c",
      relectures: {
        a: "C'est vrai dans une boucle sans carrefour. Ici, le courant a deux chemins : des 3 A qui arrivent, 1 A prend le fil de la lampe, et 2 A celui du moteur. Pose l'ampèremètre sur le fil du moteur.",
        b: "Rien n'oblige à un partage égal : le moteur demande plus que la lampe. Et 1 A + 1 A ne ferait que 2 A : où serait passé le troisième ? Pose l'ampèremètre sur le fil du moteur.",
        c: "Gagné : l'ampèremètre lit 2 A sur le fil du moteur. Les 3 A qui arrivent au carrefour en repartent tous, 1 A d'un côté, 2 A de l'autre. Rien ne reste coincé au carrefour.",
      },
    },
    gestes: [
      {
        bouton: "Poser l'ampèremètre partout",
        figure: etabli({ circuit: { mode: "noeuds" }, curseur: AMPEREMETRE_DU_CARREFOUR, alt: "Le même circuit. On traîne l'ampèremètre d'un fil à l'autre ; là où on le lâche, sa mesure reste écrite à côté du fil." }),
        texte: "Lâche l'ampèremètre sur un fil : sa mesure reste écrite. 3 A arrivent au carrefour, 1 A repart vers la lampe, 2 A vers le moteur. Au second carrefour, les deux courants se rejoignent : 3 A reviennent au générateur, autant qu'il en est parti.",
      },
      {
        bouton: "Changer ce qui est branché en bas",
        figure: etabli({ circuit: { mode: "noeuds" }, curseur: AMPEREMETRE_DU_CARREFOUR, reglages: [EN_BAS], alt: "Le circuit, avec un réglage pour le fil du bas : un moteur, une deuxième lampe, ou rien, le fil coupé." }),
        texte: "Une deuxième lampe à la place du moteur : 2 A arrivent, 1 A + 1 A repartent. Le fil du bas coupé : 1 A arrive, 1 A repart. Le générateur ne débite pas toujours pareil, mais à chaque carrefour, ce qui arrive repart : les charges ne s'y entassent pas.",
      },
      {
        bouton: "Faire le tour d'une boucle",
        figure: etabli({ circuit: { mode: "mailles" }, curseur: VOLTMETRE, reglages: [TRIO], alt: "Une pile de 4,5 V et trois lampes à la file sur une seule boucle. Un voltmètre, relié par deux fils, se pose aux bornes d'une lampe ou de la pile." }),
        texte: "Une pile de 4,5 V, trois lampes pareilles à la file. Aux bornes de chacune, le voltmètre lit 1,5 V ; bout à bout, 4,5 V, la tension de la pile. Avec trois lampes différentes : 0,75, 1,5 et 2,25 V. Ce que la pile fait monter, les lampes le font redescendre.",
      },
    ],
    aRefaire: "Avec une pile plate, deux ampoules de lampe de poche, des fils et un multimètre réglé sur les volts (V) : branche les deux ampoules à la file. Le circuit allumé, mesure la tension aux bornes de chaque ampoule, puis aux bornes de la pile. Les deux premières mesures font-elles la troisième ?",
    defis: [
      {
        type: "atelier",
        consigne: "Mets une deuxième lampe en bas, à la place du moteur. Puis trouve un fil où passent 2 A, et lâche l'ampèremètre dessus.",
        figure: etabli({
          circuit: { mode: "noeuds" }, curseur: AMPEREMETRE_SUR_LA_LAMPE, reglages: [EN_BAS],
          objectif: { corps: "a", mode: "arreter", reglages: { branche: 1 }, mesure: { cle: "intensite", min: 1.99, max: 2.01 } },
          alt: "Le circuit du carrefour et son réglage du fil du bas ; l'ampèremètre part du fil de la lampe du haut.",
        }),
        reussi: "Oui : 2 A avant le premier carrefour, et autant après le second. Le courant s'y sépare en 1 A pour chaque lampe, puis se rassemble : 1 + 1 = 2. Avec le moteur, il en arrivait 3.",
        rate: "Choisis « une lampe » en bas, puis promène l'ampèremètre : sur le fil de chaque lampe, il lit 1 A. Où les deux courants passent-ils ensemble ?",
      },
      {
        type: "nombre",
        consigne: "Une pile de 4,5 V et trois lampes différentes, à la file. Le voltmètre lit 0,8 V aux bornes de la première, 1,9 V aux bornes de la deuxième. Que lit-il aux bornes de la troisième ?",
        attendu: 1.8,
        unite: "V",
        reussi: "Oui : 4,5 − 0,8 − 1,9 = 1,8 V. Et 0,8 + 1,9 + 1,8 = 4,5 V : bout à bout, les trois lampes font redescendre toute la tension de la pile.",
        rate: "Les tensions des trois lampes, bout à bout, font celle de la pile. Combien reste-t-il des 4,5 V pour la troisième ?",
        indices: {
          "2.7": "0,8 + 1,9 = 2,7 V : c'est ce que prennent les deux premières ensemble. Il reste à l'ôter des 4,5 V de la pile.",
          "4.5": "4,5 V, c'est la tension de la pile, aux bornes des trois lampes ensemble. La troisième n'en prend qu'une part.",
          "1.5": "1,5 V chacune, c'est pour trois lampes pareilles. Celles-ci sont différentes : 4,5 − 0,8 − 1,9.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Deux lampes pareilles, chacune sur son propre fil, entre les deux bornes d'une pile de 4,5 V : elles sont en dérivation. Quelle tension aux bornes de chacune ?",
        reponses: [
          { id: "a", texte: "4,5 V chacune : chaque lampe fait sa boucle avec la pile" },
          { id: "b", texte: "2,25 V chacune : elles se partagent les 4,5 V" },
          { id: "c", texte: "4,5 V pour la plus proche de la pile, moins pour l'autre" },
        ],
        bonne: "a",
        relectures: {
          a: "Oui. Fais le tour d'une boucle : la pile, une lampe, retour à la pile. La lampe y est seule, elle a les 4,5 V. Pareil pour l'autre boucle. En dérivation, chaque lampe a toute la tension ; c'est le courant qui se partage.",
          b: "Le partage, c'est pour des lampes à la file, sur une seule boucle. Ici, chaque lampe fait sa propre boucle avec la pile : la pile y fait monter 4,5 V, et une seule lampe les fait redescendre. 4,5 V chacune.",
          c: "La tension ne s'use pas le long des fils : aux deux bouts d'un fil, le voltmètre lit 0 V. Chaque lampe est reliée aux deux bornes de la pile, la plus proche comme l'autre : 4,5 V chacune.",
        },
      },
    ],
    mots: [
      { mot: "La loi des nœuds", texte: "Un carrefour de fils s'appelle un nœud. La somme des intensités qui arrivent égale celle des intensités qui repartent : 3 A arrivent, 1 A part d'un côté, 2 A de l'autre." },
      { mot: "La loi des mailles", texte: "Une boucle du circuit s'appelle une maille. Sur une maille, la tension du générateur est la somme des tensions des récepteurs : trois lampes identiques en série sur 4,5 V, 1,5 V chacune." },
      { mot: "Ce qui entre ressort", texte: "Les charges ne s'entassent dans aucun nœud et n'y naissent pas. Et ce que le générateur fait monter le long d'une maille, les récepteurs le font redescendre, ni plus ni moins." },
    ],
  },

  // ---- Étape 13 (seconde) : la caractéristique d'un dipôle -----------------------------------
  circuit13: {
    accroche: [
      "Une résistance et une petite lampe, chacune sur un générateur réglable. Sous 3 V, la résistance laisse passer 0,03 A, la lampe 0,066 A.",
      "Tu doubles la tension : 6 V.",
      "L'intensité double-t-elle pour les deux ?",
    ],
    figure: etabli({ circuit: { mode: "caracteristique" }, curseur: BOUTON, reglages: [DIPOLE], alt: "Un générateur réglable de 0 à 6 V, un ampèremètre et un dipôle qu'on choisit : une résistance, une lampe ou une thermistance. À droite, un graphique de l'intensité en fonction de la tension." }),
    pari: {
      reponses: [
        { id: "a", texte: "Oui, pour les deux : le double de tension, le double d'intensité" },
        { id: "b", texte: "La lampe, plus que le double : en chauffant, elle laisse mieux passer" },
        { id: "c", texte: "Pour la résistance seulement ; la lampe, moins que le double" },
      ],
      bonne: "c",
      relectures: {
        a: "C'est vrai pour la résistance : 0,03 A, puis 0,06 A. La lampe, elle, passe de 0,066 A à 0,1 A seulement : son filament chauffe, et un filament chaud freine plus. Trace les deux courbes.",
        b: "C'est l'inverse : en chauffant, le filament freine plus, pas moins. Sous 6 V, la lampe laisse passer 0,1 A, moins que le double de 0,066 A. La résistance, elle, double : 0,06 A.",
        c: "Gagné. La résistance passe de 0,03 A à 0,06 A : le double. La lampe, de 0,066 A à 0,1 A : son filament chauffe, et plus il chauffe, plus il freine. Chaque dipôle a sa courbe, sa carte d'identité.",
      },
    },
    gestes: [
      {
        bouton: "Tracer la courbe de la résistance",
        figure: etabli({ circuit: { mode: "caracteristique" }, curseur: BOUTON, alt: "Le générateur, l'ampèremètre et la résistance de 100 Ω. Chaque fois qu'on lâche le bouton, un point se pose sur le graphique." }),
        texte: "Monte la tension d'un demi-volt à la fois, et lâche le bouton : chaque mesure pose un point. Ceux de la résistance s'alignent sur une droite qui passe par l'origine. C'est la loi d'Ohm, U = R × I : 100 Ω sous 5 V laissent passer 5 ÷ 100 = 0,05 A.",
      },
      {
        bouton: "Tracer celle de la lampe",
        figure: etabli({ circuit: { mode: "caracteristique", dipole: 2 }, curseur: BOUTON, reglages: [DIPOLE_LA_LAMPE_D_ABORD], alt: "Le même montage avec la lampe, qui brille de plus en plus. On peut revenir à la résistance : les points de l'autre dipôle restent sur le graphique, en gris." }),
        texte: "Les points de la lampe montent vite, puis la courbe se couche. Son filament chauffe, et un filament chaud freine plus : U ÷ I vaut 29 Ω sous 1 V, 45,5 Ω sous 3 V, 60 Ω sous 6 V. Une loi d'Ohm avec une seule résistance ne la décrit pas.",
      },
      {
        bouton: "Réchauffer la thermistance",
        figure: etabli({ circuit: { mode: "caracteristique", dipole: 3 }, curseur: BOUTON, reglages: [CHALEUR_DE_LA_THERMISTANCE], alt: "Le même montage avec une thermistance, qu'on laisse dans l'air à 20 °C, qu'on serre dans la main, ou qu'on trempe dans l'eau à 60 °C." }),
        texte: "Dans l'air à 20 °C, la thermistance donne une droite : 150 Ω. Serrée dans la main, une droite plus raide : environ 99 Ω. Dans l'eau à 60 °C, 50 Ω. Elle freine moins quand elle chauffe : son courant dit la température. C'est un capteur.",
      },
    ],
    aRefaire: "Avec un multimètre réglé sur les ohms (Ω), mesure la résistance d'une ampoule de lampe de poche éteinte. Lis ce qui est gravé sur son culot, par exemple 3,5 V et 0,3 A : allumée, elle freine comme 3,5 ÷ 0,3, environ 12 Ω. Froide, freine-t-elle plus, ou moins ?",
    defis: [
      {
        type: "atelier",
        consigne: "Branche la lampe, et règle le générateur pour que l'ampèremètre lise 0,090 A. Lâche le bouton.",
        figure: etabli({
          circuit: { mode: "caracteristique" }, curseur: BOUTON, reglages: [DIPOLE],
          objectif: { corps: "b", mode: "arreter", reglages: { dipole: 2 }, mesure: { cle: "intensite", min: 0.089, max: 0.0905 } },
          alt: "Le générateur, l'ampèremètre et le réglage du dipôle ; la résistance est branchée au départ.",
        }),
        reussi: "Oui : 5 V. Sous la même tension, la résistance de 100 Ω ne laisse passer que 0,05 A. La lampe, elle, freine comme 5 ÷ 0,09, environ 56 Ω.",
        rate: "Choisis « lampe », puis monte la tension : sous 3 V, elle laisse passer 0,066 A ; sous 6 V, 0,1 A. C'est entre les deux.",
      },
      {
        type: "nombre",
        consigne: "Une résistance laisse passer 0,02 A sous 4 V. Quelle est sa résistance, en ohms ?",
        attendu: 200,
        unite: "Ω",
        reussi: "Oui : R = U ÷ I = 4 ÷ 0,02 = 200 Ω. Deux fois plus de frein que celle de 100 Ω : sous 4 V, deux fois moins de courant.",
        rate: "La loi d'Ohm, U = R × I, se retourne : R = U ÷ I.",
        indices: {
          "0.08": "Tu as multiplié 4 par 0,02. Pour la résistance, on divise la tension par l'intensité : R = U ÷ I.",
          "0.005": "Tu as divisé l'intensité par la tension. C'est l'inverse : R = U ÷ I, 4 ÷ 0,02.",
          "20": "Une puissance de dix s'est perdue : 4 ÷ 0,02, c'est 4 ÷ 2 × 100.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Sous 6 V, la lampe laisse passer 0,1 A : U ÷ I = 60 Ω. Sous 3 V, combien laisse-t-elle passer ?",
        reponses: [
          { id: "a", texte: "0,05 A : 3 ÷ 60" },
          { id: "b", texte: "Plus que 0,05 A : moins chaude, elle freine moins" },
          { id: "c", texte: "0,1 A : c'est la même lampe" },
        ],
        bonne: "b",
        relectures: {
          a: "Ce serait juste pour une résistance, qui freine pareil sous toutes les tensions. Sous 3 V, le filament de la lampe est moins chaud, il freine moins : 0,066 A. Ses 60 Ω ne valent que sous 6 V.",
          b: "Oui : 0,066 A. Sous 3 V, le filament est moins chaud et freine comme 45,5 Ω seulement. U ÷ I change avec la tension : la lampe a une courbe, pas une droite.",
          c: "La même lampe, mais pas la même tension : moins poussé, le courant baisse. Il baisse moins que de moitié, pourtant : 0,066 A, car le filament moins chaud freine moins.",
        },
      },
    ],
    mots: [
      { mot: "La caractéristique", texte: "La courbe de l'intensité I en fonction de la tension U : le portrait d'un dipôle. Une droite par l'origine pour une résistance, une courbe qui se couche pour une lampe." },
      { mot: "La loi d'Ohm", texte: "U = R × I : pour une résistance, l'intensité est proportionnelle à la tension. 100 Ω sous 5 V laissent passer 0,05 A." },
      { mot: "Un capteur", texte: "Un dipôle dont la résistance suit ce qui l'entoure : la thermistance freine moins quand elle chauffe. Mesurer son courant, c'est lire la température." },
    ],
  },
  // -------------------------------------------------------------------------------------
  // Étape 14 — « La courbe qui donne la température » (la seconde, 14 décembre 2026 : un talon reçoit son étape)
  circuit14: {
    accroche: [
      "Dans un thermomètre électronique, pas de liquide qui monte : une thermistance, dont la résistance baisse quand elle chauffe.",
      "L'appareil lit des ohms, et il affiche des degrés.",
      "Comment sait-il que 84 Ω, c'est 40 °C ?",
    ],
    figure: etabli({ circuit: { mode: "etalonnage" }, curseur: { ...EAU_DU_BAIN, x: 136 }, alt: "Un bécher d'eau à 40 °C, un thermomètre, la thermistance reliée à un ohmmètre ; dessous, un graphique de la résistance en fonction de la température, où le point du moment est en rouge." }),
    pari: {
      reponses: [
        { id: "a", texte: "Il le calcule avec la loi d'Ohm" },
        { id: "b", texte: "On a mesuré sa résistance à des températures connues" },
        { id: "c", texte: "C'est pareil : 84 Ω, c'est 84 °C" },
      ],
      bonne: "b",
      relectures: {
        a: "La loi d'Ohm relie tension, intensité et résistance, pas résistance et température. Ce lien-là, on le mesure : la thermistance dans une eau à 0, à 20, à 40 °C…, sa résistance à chaque fois. C'est l'étalonnage.",
        b: "Gagné. On plonge la thermistance dans des eaux de températures connues, et on note sa résistance : les points dessinent la courbe d'étalonnage. Ensuite, on la lit à l'envers : 84 Ω, c'est 40 °C.",
        c: "Les nombres n'ont rien à voir : 150 Ω à 20 °C, 50 Ω à 60 °C. Plus elle chauffe, moins elle résiste. Le lien se mesure, point par point : c'est la courbe d'étalonnage.",
      },
    },
    gestes: [
      {
        bouton: "Poser les points de la courbe",
        figure: etabli({ circuit: { mode: "etalonnage" }, curseur: EAU_DU_BAIN, alt: "Le bécher, l'ohmmètre et le graphique, vide ; l'eau part de 0 °C." }),
        texte: "Glisse la température de l'eau, et lâche : le point (température, résistance) se pose. Poses-en un tous les 10 ou 20 °C : la courbe descend, vite au froid, lentement au chaud. Elle est propre à cette thermistance : une autre aurait la sienne.",
      },
      {
        bouton: "Lire la courbe à l'envers",
        figure: etabli({ circuit: { mode: "etalonnage" }, curseur: EAU_DU_BAIN, reglages: [MILIEUX], alt: "Le graphique, avec un réglage du milieu inconnu : le frigo, la douche ou le thé ; la résistance qu'y prend la thermistance est tracée en pointillés." }),
        texte: "Plonge la thermistance dans un milieu inconnu : sa résistance s'affiche en pointillés. Cherche la température où la courbe croise les pointillés : c'est celle du milieu. Le capteur ne lit qu'une résistance ; la courbe la change en degrés.",
      },
      {
        bouton: "Le tableau d'étalonnage",
        figure: { type: "tableau", entetes: ["température", "résistance"], lignes: [["0 °C", "293 Ω"], ["20 °C", "150 Ω"], ["40 °C", "84 Ω"], ["60 °C", "50 Ω"], ["80 °C", "32 Ω"], ["100 °C", "21 Ω"]], alt: "Un tableau. 0 °C : 293 Ω. 20 °C : 150 Ω. 40 °C : 84 Ω. 60 °C : 50 Ω. 80 °C : 32 Ω. 100 °C : 21 Ω." },
        texte: "Les points mesurés, rangés dans un tableau. Entre deux lignes, on lit la courbe tracée par les points. La résistance est divisée par près de 14 entre 0 et 100 °C : un petit écart de température se voit bien.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "La thermistance plongée dans le thé affiche 40 Ω. Trouve la température du thé, et arrête le curseur dessus.",
        figure: etabli({ circuit: { mode: "etalonnage", milieu: 70 }, curseur: EAU_DU_BAIN, objectif: { corps: "c", mode: "arreter", mesure: { cle: "temperature", min: 70, max: 70 } }, alt: "Le graphique, la résistance du thé en pointillés ; l'eau part de 0 °C." }),
        reussi: "Oui : 70 °C. À cette température, la thermistance vaut 40 Ω, comme dans le thé.",
        rate: "Glisse jusqu'à ce que le point rouge touche les pointillés du thé : la courbe y donne sa température.",
      },
      {
        type: "nombre",
        consigne: "On mesure la thermistance : U = 1,68 V à ses bornes, I = 0,020 A qui la traverse. Quelle est sa résistance, en ohms ?",
        attendu: 84,
        unite: "Ω",
        reussi: "Oui : R = U ÷ I = 1,68 ÷ 0,020 = 84 Ω. Sur la courbe d'étalonnage, 84 Ω, c'est 40 °C.",
        rate: "La loi d'Ohm : R = U ÷ I.",
        indices: {
          "0.0336": "Tu as multiplié U par I : la résistance, c'est U ÷ I.",
          "0.012": "Tu as divisé I par U : c'est U ÷ I.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Avec cette thermistance, étalonnée de 0 à 100 °C, Léo veut mesurer la température d'un four à 250 °C. Que vaut sa mesure ?",
        reponses: [
          { id: "a", texte: "Elle est juste : il suffit de prolonger la courbe à vue" },
          { id: "b", texte: "On ne sait pas : hors de l'étalonnage, la courbe ne dit rien" },
          { id: "c", texte: "La thermistance affichera 0 Ω" },
        ],
        bonne: "b",
        relectures: {
          a: "Prolonger à vue, c'est deviner : rien ne dit que la courbe garde son allure au-delà de 100 °C. Un capteur n'est sûr que sur la plage où on l'a étalonné ; pour le four, il faut étalonner plus haut.",
          b: "Oui : la courbe n'a été mesurée que de 0 à 100 °C. Au-delà, on ne sait pas, et la thermistance pourrait même s'abîmer. On étalonne sur toute la plage où l'on veut mesurer.",
          c: "Sa résistance baisse, mais rien ne dit de combien : la courbe s'arrête à 100 °C. Hors de la plage d'étalonnage, la mesure ne vaut rien ; il faut étalonner plus haut.",
        },
      },
    ],
    mots: [
      { mot: "Un capteur", texte: "Un objet qui change une grandeur difficile à lire, la température, en une autre facile à mesurer, une résistance." },
      { mot: "L'étalonnage", texte: "Mesurer la réponse du capteur pour des valeurs connues, et en tracer la courbe." },
      { mot: "La thermistance", texte: "Une résistance qui dépend de la température : celle-ci baisse quand elle chauffe." },
    ],
  },
  // -------------------------------------------------------------------------------------
  // Étape 11 (première, P5, 19 décembre 2026) : le pont diviseur et les capteurs, mode « pont » du monde du circuit.
  circuit11: {
    accroche: [
      "Ton robot doit savoir s'il fait jour ou nuit, mais il ne lit que des tensions.",
      "Tu as une photorésistance, qui freine moins le courant quand la lumière augmente, et une résistance ordinaire de 10 kΩ.",
      "Comment les brancher pour que la lumière devienne une tension ?",
    ],
    figure: auPont({ mode: "pont" }, { cran: 20, alt: "Une pile de 5 V, une résistance de 10 kΩ en haut, la photorésistance en bas, un voltmètre à ses bornes, et la barre de la tension lue." }),
    pari: {
      reponses: [
        { id: "a", texte: "En série, et lire la tension aux bornes de la photorésistance" },
        { id: "b", texte: "En parallèle sur la pile, et lire la tension de la pile" },
        { id: "c", texte: "La photorésistance seule : la pile change de tension avec la lumière" },
      ],
      bonne: "a",
      relectures: {
        a: "Gagné. En série, les deux se partagent les 5 V de la pile, chacune selon sa résistance. Quand la lumière change, la photorésistance change, et sa part de tension aussi : c'est un pont diviseur.",
        b: "En parallèle sur la pile, chaque composant reçoit toujours les 5 V de la pile, quelle que soit la lumière. La tension lue ne dirait rien. En série, elles se partagent la tension, et la part de chacune change avec la lumière.",
        c: "La pile garde ses 5 V, jour et nuit. C'est le partage qui change : en série avec une résistance fixe, la photorésistance prend une part de tension qui dépend de la lumière.",
      },
    },
    gestes: [
      {
        bouton: "Faire tomber la nuit",
        figure: auPont({ mode: "pont" }, { cran: 20, alt: "Le pont diviseur ; le curseur va du plein jour à la nuit. La barre de la tension monte quand il fait sombre, et la lampe du jardin s'allume au-dessus de 2,5 V." }),
        texte: "En plein jour, la photorésistance vaut 1 kΩ : il ne lui reste que 0,45 V. Dans le noir, 100 kΩ : elle prend presque toute la tension, 4,5 V. La tension lue dit la lumière, et au-dessus de 2,5 V la lampe s'allume.",
      },
      {
        bouton: "La règle du partage",
        figure: auPont({ mode: "pont" }, { cran: 10, alt: "À mi-chemin : la photorésistance vaut 10 kΩ, comme la résistance fixe, et la tension lue est la moitié de 5 V." }),
        texte: "Deux résistances en série se partagent la tension au prorata : U₂ = U × R₂ ÷ (R₁ + R₂). Quand R₂ = R₁ = 10 kΩ, chacune prend la moitié : 2,5 V. On admet la loi de la photorésistance : 100 kΩ la nuit, 1 kΩ en plein jour.",
      },
      {
        bouton: "Une sonde de température",
        figure: auPont({ mode: "pont", sonde: 1 }, { reglages: [{ cle: "sonde", nom: "La sonde" }], alt: "Le même montage, avec un réglage de la sonde : la photorésistance (la lumière) ou une thermistance (la chaleur)." }),
        texte: "Mets une thermistance à la place : sa résistance baisse quand elle chauffe. À 25 °C, 10 kΩ : 2,5 V. À 100 °C, 0,7 kΩ : 0,33 V. Le même montage mesure maintenant la température.",
      },
    ],
    defis: [
      {
        type: "atelier",
        consigne: "Règle la lumière pour que la tension aux bornes de la photorésistance vaille 2,5 V : le seuil de la lampe.",
        figure: auPont({ mode: "pont" }, { cran: 20, objectif: { corps: "c", mode: "arreter", mesure: { cle: "tension", min: 2.49, max: 2.51 } }, alt: "Le pont diviseur, la photorésistance, le voltmètre et la lampe, en plein jour." }),
        reussi: "Oui : à mi-chemin, la photorésistance vaut 10 kΩ, autant que la résistance fixe. Elles se partagent les 5 V à parts égales : 2,5 V. Un peu plus sombre, et la lampe s'allume.",
        rate: "Fais baisser la lumière : la tension monte. Arrête-toi quand le voltmètre lit 2,50 V.",
      },
      {
        type: "nombre",
        consigne: "Une pile de 6 V, R₁ = 2 kΩ et R₂ = 4 kΩ en série. Quelle est la tension U₂ aux bornes de R₂, en volts ?",
        attendu: 4,
        unite: "V",
        reussi: "Oui : U₂ = 6 × 4 ÷ (2 + 4) = 4 V, et il en reste 2 V pour R₁. La plus grande résistance prend la plus grande part.",
        rate: "U₂ = U × R₂ ÷ (R₁ + R₂) : 6 × 4 ÷ 6.",
        indices: {
          "2": "2 V, c'est la part de R₁. R₂, deux fois plus grande, prend deux fois plus : 4 V.",
          "3": "La moitié vaudrait si les deux résistances étaient égales. Ici R₂ est deux fois plus grande que R₁.",
          "12": "Tu as multiplié sans diviser : U₂ = 6 × 4 ÷ (2 + 4).",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Un élève dit : « Dans le noir, la tension aux bornes de la photorésistance baisse, puisqu'il y a moins de lumière. » A-t-il raison ?",
        reponses: [
          { id: "a", texte: "Oui : moins de lumière, moins de tension" },
          { id: "b", texte: "Non : dans le noir, sa résistance grandit, et sa part de tension aussi" },
          { id: "c", texte: "Non : la tension ne change pas, seul le courant change" },
        ],
        bonne: "b",
        relectures: {
          a: "La lumière ne fabrique pas de tension : elle change la résistance. Dans le noir, la photorésistance freine plus, 100 kΩ, et prend la plus grande part des 5 V : 4,5 V.",
          b: "Oui. Dans le noir, R₂ monte à 100 kΩ, et U₂ = 5 × 100 ÷ 110 ≈ 4,5 V. En plein jour, R₂ = 1 kΩ, et U₂ ≈ 0,45 V. La tension monte quand la nuit tombe.",
          c: "Le courant change, c'est vrai, mais la part de tension aussi : U₂ = U × R₂ ÷ (R₁ + R₂) grandit avec R₂. De 0,45 V en plein jour à 4,5 V dans le noir.",
        },
      },
    ],
    mots: [
      { mot: "Le pont diviseur", texte: "Deux résistances en série se partagent la tension au prorata de leur résistance : U₂ = U × R₂ ÷ (R₁ + R₂)." },
      { mot: "Le capteur", texte: "Une résistance qui change avec une grandeur (la lumière, la température) : dans un pont diviseur, cette grandeur devient une tension." },
      { mot: "Lire une tension", texte: "Un robot ou une carte électronique ne lit que des tensions : le pont diviseur traduit le monde dans leur langue." },
    ],
  },
};
