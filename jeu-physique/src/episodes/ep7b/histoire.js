/*
  ÉPISODE 7b — L'HISTOIRE ET SES SOURCES
  ======================================
  Vérifié le 20 novembre 2026 (sources ouvertes, voir SOURCES) :
    - Imes : doctorat en 1918 au Michigan ; article de novembre 1919 (Astrophysical Journal) ;
      bandes de HCl vers 1,76 et 3,46 µm ; deuxième Afro-Américain docteur en physique, plus de
      quarante ans après Edward Bouchet (APS News ; Physics Today).
    - Loomis (Nature 106, 1920) : les raies sœurs de la bande à 1,76 µm sont décalées d'environ
      16 ± 4 Å d'après les courbes ; la théorie, avec les chlores 35 et 37, prévoit 13 Å.
      L'explication est donnée en 1920, indépendamment, par Loomis et par Kratzer.
    - Le chlore naturel : environ 76 % de chlore 35 et 24 % de chlore 37 (NIST, CIAAW).
    - Grandbois et coll., Science, 1999 : une liaison silicium–carbone rompt vers 2,0 nN.
  Pas d'image : la photo d'Imes n'est pas sous licence libre ; son spectre n'a pas été trouvé
  numérisé sous une licence compatible.
*/

export const PASTILLES = [
  {
    terme: "isotope",
    origine:
      "Du grec « isos », égal, et « topos », le lieu : « à la même place » dans le tableau des " +
      "éléments. Le mot est proposé en anglais par Frederick Soddy en 1913, et paraît en " +
      "français en 1914. Même place, même chimie, même ressort ; masse différente, raie décalée."
  },
  {
    terme: "atome",
    origine:
      "Du grec « atomos », qu'on ne peut pas couper. Le mot est français vers 1350-1400. Au " +
      "XXe siècle, on a appris à couper l'atome : le mot garde le nom d'une idée abandonnée."
  },
  {
    terme: "harmonique",
    origine:
      "Du grec « harmonikos », par le latin : ce qui suit les lois des accords, en musique (en " +
      "français dès 1377, chez Nicole Oresme). Un oscillateur harmonique vibre régulièrement, " +
      "comme une corde qui donne un son pur."
  }
];

export const IMES = {
  texte:
    "1919, université du Michigan. Elmer Imes mesure la lumière infrarouge absorbée par le " +
    "chlorure d'hydrogène avec une précision jamais atteinte, vers 1,76 µm et 3,46 µm. La raie " +
    "se découpe en dizaines de petites raies : la molécule tourne en même temps qu'elle vibre, " +
    "et elle ne tourne qu'à certaines vitesses, comme le prévoit la toute jeune théorie des " +
    "quanta. Et sur la bande de 1,76 µm, chaque petite raie a une petite sœur, plus faible, juste à côté.",
  loomis:
    "En 1920, Loomis, et de son côté Kratzer, expliquent ces raies sœurs : le chlore existe sous " +
    "deux formes, de masse 35 et 37. Même ressort, masse un peu différente, raie un peu décalée. " +
    "Loomis lit sur les courbes d'Imes un écart d'environ 16 ångströms ; la théorie en " +
    "prévoit 13. Le chlore 37 est environ trois fois plus rare : sa raie est plus faible.",
  humain:
    "Elmer Imes a été le deuxième Afro-Américain docteur en physique aux États-Unis, plus de " +
    "quarante ans après Edward Bouchet."
};

export const BONUS = {
  texte:
    "Combien faut-il tirer pour casser une seule liaison ? En 1999, une équipe de physiciens accroche " +
    "une molécule à la pointe d'un microscope à force atomique et tire : une liaison " +
    "silicium–carbone lâche vers 2 nanonewtons, deux milliardièmes de newton. C'est une autre " +
    "liaison, mais le même ordre de grandeur que le plafond de ton modèle de H–Cl, vers 7."
};

export const SOURCES = [
  {
    affirmation: "Imes : doctorat en 1918, article de 1919, bandes à 1,76 et 3,46 µm, deuxième Afro-Américain docteur en physique.",
    source: "APS News, « This Month in Physics History : Elmer Imes publishes infrared spectroscopy » (novembre 2008) ; Physics Today, « The life and work of Elmer Samuel Imes »",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "Les raies sœurs : 16 ± 4 Å lus, 13 Å calculés ; chlores 35 et 37 ; Loomis et Kratzer en 1920.",
    source: "F. W. Loomis, « Absorption spectrum of hydrogen chloride », Nature 106, 179-180 (1920), résumé ; Physics Today (ci-dessus), pour Kratzer (Zeitschrift für Physik 3, 1920)",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "Les abondances du chlore, 76 % et 24 %.",
    source: "NIST, Atomic Weights and Isotopic Compositions ; CIAAW, « Chlorine »",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "La raie de D–Cl à 2091 cm⁻¹ (4,78 µm) ; 516 N/m pour H–Cl comme pour D–Cl ; 431 kJ/mol.",
    source: "NIST Chemistry WebBook, constantes de HCl et de DCl (Huber et Herzberg, 1979) et enthalpies de formation",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "Une liaison silicium–carbone rompt vers 2,0 nN.",
    source: "M. Grandbois et coll., « How strong is a covalent bond? », Science 283, 1727-1730 (1999), résumé PubMed",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "Les pastilles isotope (Soddy 1913, 1914), atome (1350-1400), harmonique (Oresme 1377).",
    source: "Trésor de la langue française informatisé (CNRTL), rubriques étymologie",
    consulteLe: "20 novembre 2026"
  }
];
