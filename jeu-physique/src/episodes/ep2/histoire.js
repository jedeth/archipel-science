/*
  ÉPISODE 2 — L'HISTOIRE, LES MOTS ET LEURS SOURCES
  =================================================
  Tout ce que l'épisode 2 raconte d'historique et d'étymologique est rangé ici, à part
  du code d'affichage : l'accroche, les pastilles, la carte « vrai ou légende ? ».

  RÈGLES DU CADRAGE :
    - « Vérifier chaque anecdote et chaque image sur une source avant intégration. »
    - « Chaque pastille doit être vérifiée dans un dictionnaire de référence avant intégration. »
    - « Une anecdote porte toujours un calcul ou une idée. »
  Chaque élément ci-dessous porte donc sa source et la date à laquelle elle a été consultée
  (voir SOURCES, en bas de ce fichier).

  PRUDENCE SUR LE RÉCIT DU LUSTRE. L'histoire de Galilée regardant un lustre à Pise est
  célèbre, mais elle n'est pas établie : c'est précisément le sujet de la carte « vrai ou
  légende ? ». L'accroche la raconte donc au conditionnel (« on raconte que »).
*/

// ---- Le savant de l'épisode ----------------------------------------------------
// « Découverte avant le nom » : son nom n'est donné qu'à la trouvaille.
export const SAVANT = {
  nom: "Galilée",
  naissance: 1564,
  mort: 1642
};

// L'année de la scène de l'accroche, et l'âge du savant cette année-là.
export const ANNEE_DU_LUSTRE = 1583;
export const AGE_AU_LUSTRE = ANNEE_DU_LUSTRE - SAVANT.naissance;   // 19 ans

// ---- Les pastilles étymologiques ----------------------------------------------
// « Tout terme introduit dans le jeu reçoit sa pastille étymologique, au moment de la
// trouvaille. » Type 1 : le mot dit le sens. Type 2 : le mot garde la trace d'une histoire.
// Vérifiées le 18 novembre 2026 dans le Trésor de la langue française (voir SOURCES).
export const PASTILLES = [
  {
    terme: "oscillation",
    type: 1,
    origine:
      "Du latin tardif « oscillatio », action de se balancer, lui-même tiré de " +
      "« oscillum », la balançoire. Une oscillation est un mouvement de balançoire : " +
      "aller, revenir, recommencer."
  },
  {
    terme: "période",
    type: 1,
    origine:
      "Du grec « periodos », le chemin autour : « peri », autour, et « hodos », le chemin. " +
      "La période est le temps qu'il faut pour faire le tour complet et se retrouver " +
      "au point de départ."
  },
  {
    terme: "amplitude",
    type: 1,
    origine:
      "Du latin « amplitudo », ampleur, largeur. L'amplitude dit de quelle largeur la " +
      "masse s'écarte de sa position de repos."
  },
  {
    terme: "isochrone",
    type: 1,
    origine:
      "Du grec « isokhronos », égal en durée : « isos », égal, et « khronos », le temps. " +
      "Des oscillations isochrones durent toutes le même temps, grandes ou petites."
  }
];

// ---- La carte « vrai ou légende ? » -------------------------------------------
export const VRAI_OU_LEGENDE = {
  affirmation:
    "En " + ANNEE_DU_LUSTRE + ", Galilée a découvert l'isochronisme en regardant un lustre " +
    "se balancer dans la cathédrale de Pise.",
  reponse: "legende",
  explication:
    "On ne peut pas le vérifier. Le récit vient de Vincenzo Viviani, son dernier élève, " +
    "qui l'a écrit en 1654 : douze ans après la mort de Galilée, et soixante-dix ans après " +
    "la scène. Le lustre que l'on montre aujourd'hui dans la cathédrale y a été installé " +
    "après le séjour de Galilée à Pise ; une autre lampe y pendait de son temps, mais rien " +
    "ne dit qu'il l'ait observée. Ce qui est sûr : Galilée a bien étudié le pendule, et il " +
    "décrit ses balancements dans une lettre de 1602."
};

// ---- La suite de l'histoire, sur la carte souvenir ------------------------------
// « Une anecdote porte toujours un calcul ou une idée » : celle-ci porte le contre-exemple
// du pendule, que le joueur vient de mesurer.
export const CORRECTION_DE_HUYGENS = {
  savant: "Christiaan Huygens",
  annee: 1673,
  livre: "Horologium Oscillatorium",
  texte:
    "Galilée croyait le pendule parfaitement isochrone. Le savant hollandais Christiaan " +
    "Huygens a montré que ce n'est pas exact : seuls les petits balancements le sont, à " +
    "peu près. Dans son livre de 1673, il trouve même la courbe que la bille devrait " +
    "suivre pour que le pendule soit vraiment isochrone : la cycloïde. Tu l'as mesuré " +
    "toi-même : lâché de loin, le pendule prend du retard."
};

// Le lien avec l'épisode 1 : le ressort, lui, est isochrone pour de bon.
export const RESSORT_SPIRAL = {
  annee: 1675,
  texte:
    "Le ressort, lui, est isochrone pour de bon : c'est ce qui en fait un bon gardien du " +
    "temps. En 1675, Huygens fait construire une montre réglée par un petit ressort en " +
    "spirale. Robert Hooke, le savant au message codé de l'épisode 1, affirme aussitôt " +
    "en avoir eu l'idée bien avant lui. La querelle n'a jamais été tranchée."
};

// ---- Les sources ----------------------------------------------------------------
// Pour chaque affirmation historique ou étymologique de l'épisode, où elle a été vérifiée.
export const SOURCES = [
  {
    affirmation:
      "Le récit du lustre de Pise vient de la biographie de Galilée par Viviani (1654) ; il " +
      "relève de la tradition, et le lustre actuel a été posé après le séjour de Galilée à Pise.",
    source: "Museo Galileo (Florence), pages « Cathédrale de Santa Maria Assunta » et « Premières recherches sur le pendule »",
    consulteLe: "18 novembre 2026"
  },
  {
    affirmation: "Galilée, né en 1564, avait dix-neuf ans en 1583 ; il meurt en 1642.",
    source: "Museo Galileo (Florence), « Itinéraire biographique de Galilée » et notice « Galileo Galilei »",
    consulteLe: "18 novembre 2026"
  },
  {
    affirmation:
      "Huygens montre que le pendule n'est isochrone que pour de petits balancements et que " +
      "la cycloïde le rendrait isochrone (Horologium Oscillatorium, 1673).",
    source: "Linda Hall Library, « Scientist of the Day : Christiaan Huygens »",
    consulteLe: "18 novembre 2026"
  },
  {
    affirmation:
      "Montre à ressort spiral de Huygens en 1675 ; Hooke lui en dispute la priorité ; la " +
      "querelle n'est pas tranchée.",
    source: "World History Encyclopedia, articles « Christiaan Huygens » et « Clocks in the Scientific Revolution »",
    consulteLe: "18 novembre 2026"
  },
  {
    affirmation: "Étymologies d'oscillation, période, amplitude et isochrone.",
    source: "Trésor de la langue française informatisé (CNRTL), articles « oscillation », « osciller », « période », « amplitude », « isochrone » ; Wiktionnaire pour les deux éléments grecs d'« isochrone »",
    consulteLe: "18 novembre 2026"
  }
];
