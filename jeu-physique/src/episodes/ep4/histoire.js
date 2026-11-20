/*
  ÉPISODE 4 — L'HISTOIRE, LES MOTS ET LEURS SOURCES
  =================================================
  Tout ce que l'épisode 4 raconte d'historique et d'étymologique est rangé ici, à part du
  code d'affichage.

  RÈGLES DU CADRAGE :
    - « Vérifier chaque anecdote et chaque image sur une source avant intégration. »
    - « Chaque pastille doit être vérifiée dans un dictionnaire de référence avant intégration. »
    - « Une anecdote porte toujours un calcul ou une idée. »

  LA SOURCE PRINCIPALE est le livre lui-même : le Sidereus Nuncius (Venise, 1610), lu le
  20 novembre 2026 sur l'exemplaire numérisé de la Smithsonian (CC0), pages 41 à 44.
  Deux points du cadrage et du scénario y sont tranchés :
    - le 7 janvier, Galilée voit TROIS points (deux à l'est, un à l'ouest), pas quatre ;
    - c'est le 13 janvier qu'il en voit quatre pour la première fois : « Die decimatertia
      primum a me quatuor conspectae fuerunt Stellulae ».
*/

export const SAVANT = { nom: "Galilée", naissance: 1564, mort: 1642 };
export const ANNEE = 1610;

// ---- Les pastilles étymologiques ----------------------------------------------
// Vérifiées le 20 novembre 2026 : Trésor de la langue française et Dictionnaire de
// l'Académie française (9e édition), par le portail du CNRTL.
export const PASTILLES = [
  {
    terme: "satellite",
    type: 1,
    origine:
      "Du latin « satelles », l'homme qui accompagne et protège quelqu'un : le garde du " +
      "corps, l'escorte. Les lunes de Jupiter l'escortent sans jamais s'en éloigner. Le " +
      "sens d'astre qui tourne autour d'une planète apparaît en français en 1665."
  },
  {
    terme: "sinus",
    type: 2,
    origine:
      "Du latin « sinus », la courbe, le pli, le creux. Mais le sinus n'a rien d'un pli. " +
      "En Inde, on l'appelait « jiva », la corde : c'était la moitié de la corde d'un arc de cercle. Les savants arabes en " +
      "ont fait « djayb », que les traducteurs latins du Moyen Âge ont rendu par « sinus », " +
      "le pli. Le mot garde la trace de ce long voyage, pas le sens de la chose."
  },
  {
    terme: "cosinus",
    type: 1,
    origine:
      "« Le sinus du complément » : le mathématicien anglais Edmund Gunter l'abrège en " +
      "« cosinus » en 1620. En français, il entre dans l'Encyclopédie en 1754. C'est la " +
      "hauteur de l'ombre quand le point part tout en bas, comme dans cet épisode."
  }
];

// ---- La carte souvenir ---------------------------------------------------------
export const CROQUIS = {
  texte:
    "Du 7 janvier au début de mars 1610, à Padoue, Galilée observe Jupiter presque " +
    "chaque nuit avec une lunette qu'il a construite lui-même, et il dessine ce qu'il " +
    "voit. Les points ne quittent jamais la ligne, ne s'éloignent jamais beaucoup, et " +
    "changent de place d'une nuit à l'autre. Il comprend qu'ils tournent autour de " +
    "Jupiter. Le 10 janvier, quand il n'en voit que deux, il écrit que le troisième se " +
    "cache sans doute derrière la planète.",
  publication:
    "En mars 1610, il publie à Venise un petit livre, le Sidereus Nuncius, « le messager " +
    "des étoiles », avec ses croquis. Il nomme les quatre lunes « astres médicéens », en " +
    "l'honneur des Médicis.",
  calcul:
    "Ce qu'il voit n'est pas un cercle : c'est une ombre de cercle. Io fait le tour de " +
    "Jupiter en 42 heures et demie. Sept heures après être passée au plus loin, à un " +
    "sixième de tour, elle n'est plus qu'à mi-distance : le calcul de ton défi, joué par une lune."
};

export const VRAI_OU_LEGENDE = {
  affirmation:
    "L'université du Michigan possède une page de notes de la main de Galilée, où il " +
    "décrit ses premières observations des lunes de Jupiter.",
  reponse: "legende",
  explication:
    "Pendant près d'un siècle, l'université l'a exposée comme un trésor. En 2022, un " +
    "historien, Nick Wilding, a des doutes. On examine le papier : il porte un filigrane, " +
    "la marque du papetier, qu'on ne trouve sur aucun document avant 1770, plus d'un " +
    "siècle après la mort de Galilée. La page est un faux du XXe siècle, sans doute " +
    "fabriqué par Tobia Nicotra, un faussaire italien emprisonné en 1934. Un document " +
    "aussi est une source qu'on vérifie."
};

export const ROMER = {
  texte:
    "Les lunes de Jupiter sont une horloge du ciel : on sait prévoir quand Io entre dans " +
    "l'ombre de Jupiter et quand elle en sort. En 1676, à Paris, le Danois Ole Rømer " +
    "annonce qu'une sortie d'ombre d'Io sera vue avec une dizaine de minutes de retard sur " +
    "les tables : la Terre s'est éloignée de Jupiter, et la lumière met du temps à faire " +
    "le chemin. 1676, c'est aussi l'année du message codé de Hooke, celui de l'épisode 1."
};

// ---- Les sources ------------------------------------------------------------------
export const SOURCES = [
  {
    affirmation:
      "Le 7 janvier 1610, trois points (deux à l'est, un à l'ouest) ; le 8, trois à l'ouest ; " +
      "le 10, deux à l'est, le troisième « caché sous Jupiter, à ce qu'il pensa » ; le 13, " +
      "quatre pour la première fois ; le 15, quatre à l'ouest.",
    source: "Galilée, Sidereus Nuncius, Venise, 1610, p. 16-19 de l'édition (exemplaire de la Smithsonian Libraries, numérisé, CC0)",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "Publication à Venise en mars 1610 ; les quatre lunes nommées « astres médicéens ».",
    source: "Museo Galileo (Florence), « Jupiter's Moons » ; Linda Hall Library, « Three Bright Galilean Stars »",
    consulteLe: "19 novembre 2026"
  },
  {
    affirmation:
      "Le faux du Michigan : annoncé en août 2022 ; doutes de Nick Wilding ; filigrane « BMO » " +
      "inconnu avant 1770 ; faussaire probable Tobia Nicotra, emprisonné en 1934 ; acheté en " +
      "1934, légué à l'université en 1938.",
    source: "CBS News, « University of Michigan's Galileo manuscript is a forgery », 24 août 2022",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "Rømer et le retard des éclipses d'Io, 1676 ; l'anagramme de Hooke publiée la même année.",
    source: "Wikipedia, « Rømer's determination of the speed of light » ; R. Hooke, A Description of Helioscopes, Londres, 1676 (transcription EEBO-TCP)",
    consulteLe: "19 novembre 2026"
  },
  {
    affirmation: "Io fait le tour de Jupiter en 1,769 jour (42,5 heures).",
    source: "NASA, Jovian Satellite Fact Sheet",
    consulteLe: "19 novembre 2026"
  },
  {
    affirmation: "Les pastilles satellite, sinus et cosinus (Gérard de Crémone vers 1175 pour sinus ; Gunter, 1620, pour cosinus).",
    source: "Trésor de la langue française et Dictionnaire de l'Académie française, 9e édition (cnrtl.fr/etymologie)",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "L'image de la carte : la page des 13 et 15 janvier 1610.",
    source: "Smithsonian Libraries, « Sidereus nuncius » (archive.org, Sidereusnuncius00Gali), CC0 1.0 (voir CREDITS-IMAGES.md)",
    consulteLe: "20 novembre 2026"
  }
];
