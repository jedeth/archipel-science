/*
  ÉPISODE 6a — L'HISTOIRE, LES MOTS ET LEURS SOURCES
  ==================================================
  RÈGLES DU CADRAGE : vérifier chaque anecdote et chaque pastille sur une source ; une
  anecdote porte toujours un calcul ou une idée.

  SOURCE DE PREMIÈRE MAIN, relue le 20 novembre 2026 : Newton, Principia, livre III,
  proposition XX (traduction anglaise de Motte, Wikisource) : Richer « found his clock to go
  slower than it ought […] at the rate of 2′ 28″ a day », et dut raccourcir son pendule de
  « 1¼ line » ; proposition XIX : les diamètres de la Terre « as 230 to 229 ».
  DÉCISION D5 (recommandée par le scénario) : on écrit « Newton rapporte » ; on ne tranche
  pas d'où vient le chiffre (une étude de 2013 dit qu'il n'est pas dans le rapport de
  Richer : non lue).
*/

export const ANNEE = 1672;

export const PASTILLES = [
  {
    terme: "pendule",
    type: 1,
    origine:
      "Le premier nom fut « funependule » : le 8 décembre 1646, le savant Marin Mersenne écrit " +
      "« le plomb pendu à un filet suspendu, lequel j'appelle funependule ». Du latin « funis », " +
      "la corde, et « pendulus », qui pend. « Pendule » seul arrive en 1658. Le latin avait deux " +
      "verbes jumeaux : « pendēre », pendre, et « pendĕre », suspendre, d'où peser (on pesait " +
      "en suspendant). Le second a donné « pensare », peser, puis penser. Peser et penser sont " +
      "cousins du pendule."
  },
  {
    terme: "gravité",
    type: 1,
    origine:
      "Du latin « gravitas », la pesanteur, de « gravis », lourd (le même mot que « grave »). " +
      "Le sens de pesanteur est chez Nicole Oresme dès 1377. Et en 1672, l'année de Richer, " +
      "Molière fait parler de « centre de gravité » dans Les Femmes savantes."
  }
];

export const RICHER = {
  texte:
    "En 1672, l'astronome Jean Richer emporte à Cayenne une horloge réglée à Paris. Newton " +
    "rapporte qu'elle y retarde de 2 minutes 28 secondes par jour, et que Richer doit " +
    "raccourcir son pendule d'une ligne et un quart, moins de 3 mm, pour qu'il batte de " +
    "nouveau la seconde. (Ce réglage ne rattrape à lui seul qu'environ 123 s par jour : les " +
    "deux chiffres de l'époque ne s'accordent pas tout à fait.) Huygens y voit l'effet de la rotation de la Terre : à l'équateur, on est " +
    "emporté plus vite, et l'on pèse un peu moins. Newton y voit en plus une Terre aplatie aux " +
    "pôles : son diamètre à l'équateur serait à son diamètre d'un pôle à l'autre comme 230 à 229.",
  calcul:
    "Ton défi : 148 s sur 86 400, c'est 0,17 % de période en plus, donc 0,34 % de pesanteur en moins."
};

export const ECART_MODERNE = {
  texte:
    "Avec les mesures d'aujourd'hui, la pesanteur de Cayenne est plus faible que celle de Paris " +
    "de 0,30 % : l'horloge aurait dû retarder d'environ 128 s par jour, pas 148. Le chiffre de " +
    "1672 est un peu trop grand. On ne sait pas tout à fait pourquoi : la chaleur allongeait " +
    "aussi la tige, mais de quelques secondes seulement. C'est la distance entre une mesure de " +
    "1672 et le monde."
};

export const METRE = {
  texte:
    "En 1790, Talleyrand propose de prendre pour unité de longueur le pendule qui bat la " +
    "seconde, à 45° de latitude : depuis Richer, on sait que cette longueur change d'un lieu à " +
    "l'autre. Le 26 mars 1791, l'Assemblée choisit autrement : le mètre sera la dix-millionième " +
    "partie du quart du méridien terrestre. Le pendule aurait donné 0,994 m, soit g divisé par π²."
};

export const SOURCES = [
  {
    affirmation: "Richer à Cayenne en 1672 ; « 2′ 28″ a day » ; pendule raccourci de « 1¼ line » ; les diamètres « as 230 to 229 ».",
    source: "Newton, Principia, livre III, prop. XIX et XX, trad. Motte (1846), Wikisource",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "Huygens et la rotation de la Terre, Newton et la Terre aplatie.",
    source: "M. Ohnesorge, « How Newton Derived the Shape of Earth », APS News, 2022 ; Huygens, Œuvres complètes, t. XXI (DBNL)",
    consulteLe: "19 novembre 2026"
  },
  {
    affirmation: "La pesanteur à Paris et à Cayenne aujourd'hui (formule internationale de la pesanteur), d'où environ 128 s par jour.",
    source: "Calcul du rédacteur du scénario (EPISODES-6-7.md, 6a.7)",
    consulteLe: "19 novembre 2026"
  },
  {
    affirmation: "1790, le pendule battant la seconde proposé par Talleyrand ; 26 mars 1791, le choix du quart du méridien.",
    source: "Archives parlementaires, séance du 26 mars 1791 (Persée) ; ressources Éduscol sur la forme de la Terre",
    consulteLe: "19 novembre 2026"
  },
  {
    affirmation: "Les pastilles pendule (Mersenne, 1646), gravité (Oresme, 1377 ; Molière, 1672), penser (pensare, de pendere).",
    source: "Trésor de la langue française et Dictionnaire de l'Académie française (cnrtl.fr/etymologie)",
    consulteLe: "20 novembre 2026"
  }
];
