/*
  ÉPISODE V2 — L'HISTOIRE ET SES SOURCES
  ======================================
  Règle du cadrage : aucune anecdote n'entre dans le jeu sans avoir été lue sur une source.
  Ce fichier garde, pour chaque fait de l'épisode, la source et le jour où elle a été lue.

  COMMENT CES FAITS ONT ÉTÉ LUS le 22 novembre 2026 : par une recherche en ligne, sur les
  extraits des pages citées plus bas, et non sur les pages entières.

  JEAN BERNOULLI, 1727. Jean (Johann) Bernoulli, à Bâle, annonce ses résultats sur la corde
  vibrante dans des lettres d'octobre et de décembre 1727 à son fils Daniel, qui travaille
  alors à Saint-Pétersbourg. Des extraits paraissent dans le volume de l'Académie de
  Saint-Pétersbourg pour 1727 (sorti en 1729) ; le mémoire détaillé, dans le volume pour 1728
  (sorti en 1732). Il y traite une corde sans masse, chargée de masses ponctuelles égales,
  placées à distances égales.

  LAGRANGE, 1759. Joseph-Louis Lagrange (né à Turin le 25 janvier 1736) publie en 1759 deux
  mémoires sur la propagation du son. Il y représente la corde par un nombre fini de points,
  puis fait grandir ce nombre sans fin, et retrouve les mouvements de la corde continue.
  Il a alors vingt-trois ans.

  LA OLA MESURÉE. I. Farkas, D. Helbing et T. Vicsek (Nature, vol. 419, p. 131-132,
  12 septembre 2002) ont étudié des enregistrements de quatorze olas, dans des stades de plus
  de 50 000 places : elles avancent à environ 12 mètres par seconde (une vingtaine de sièges
  par seconde), le plus souvent dans le sens des aiguilles d'une montre, et il suffit de
  quelques dizaines de personnes pour en lancer une. Les auteurs écrivent qu'elle a été vue
  du monde entier pendant la Coupe du monde de football de 1986, au Mexique.
    NUANCE dite au joueur : une ola n'est pas une file de ressorts. Aucun spectateur n'est
    tiré par ses voisins : chacun décide de se lever. Sa vitesse ne vient ni d'une raideur
    ni d'une masse. Elle sert ici d'image pour une seule idée : ce qui voyage n'est pas ce
    qui bouge.
    NON VÉRIFIÉ : le lieu et la date de la première ola. Le jeu n'en dit rien.

  LES ÉTYMOLOGIES ont été relevées le 22 novembre 2026 : « onde » dans le Dictionnaire de
  l'Académie française (9e édition) ; « célérité » sur Etymonline et le Wiktionnaire. Le
  Trésor de la langue française, source habituelle du projet, n'a pas pu être ouvert ce
  jour-là.
*/

// Le lieu et la date, pour l'accroche.
export const LIEU = "Bâle";
export const DATE = "octobre 1727";

// Les sources des faits de la première partie de l'épisode.
export const SOURCES = [
  {
    affirmation: "En octobre et en décembre 1727, Jean Bernoulli écrit à son fils Daniel, à Saint-Pétersbourg, ses résultats sur une corde sans masse chargée de masses égales, à distances égales.",
    source: "J. Cannon et S. Dostrovsky, « Johann Bernoulli (1728) », dans « The Evolution of Dynamics: Vibration Theory from 1687 to 1742 » (résumé)",
    consulteLe: "22 novembre 2026"
  }
];

// Les pastilles : d'où viennent les mots de l'épisode.
export const PASTILLES = [
  { terme: "Onde", origine: "Du latin unda, « eau agitée, vague ». Le mot est dans la langue depuis le XIIe siècle ; il a d'abord désigné l'eau qui bouge, avant de servir pour tout ce qui voyage à la façon d'une vague." },
  { terme: "Célérité", origine: "Du latin celeritas, tiré de celer, « rapide ». C'est le mot que les physiciens emploient pour la vitesse d'une onde : celle du mouvement qui voyage, et non celle des masses qui le portent." }
];

// La carte de Jean Bernoulli.
export const BERNOULLI = {
  titre: "Bâle, octobre et décembre 1727",
  texte: "Jean Bernoulli écrit à son fils Daniel, qui travaille à Saint-Pétersbourg. Il a étudié une corde sans masse, chargée de masses égales placées à distances égales : ta file. On sait alors calculer une masse tirée par ses deux voisines ; on ne sait pas encore calculer une corde.",
  suite: "Des extraits de ces lettres sont imprimés dans le volume de l'Académie de Saint-Pétersbourg pour 1727, qui sort deux ans plus tard."
};

// La carte « vrai ou légende ? ».
export const VRAI_OU_LEGENDE = [
  {
    id: "lagrange",
    affirmation: "Celui qui a fait passer la file de masses à la corde continue avait vingt-trois ans.",
    reponse: "vrai",
    verdict: "C'est vrai.",
    explication: "En 1759, à Turin, Joseph-Louis Lagrange publie deux mémoires sur le son. Il part d'une corde faite de points séparés, et fait grandir leur nombre sans fin. Il est né en janvier 1736."
  }
];

export const BONUS = {
  titre: "Bonus : la ola a été mesurée",
  texte: "En 2002, trois physiciens ont étudié quatorze olas filmées dans des stades de plus de 50 000 places. Une ola avance à 12 mètres par seconde environ : une vingtaine de sièges par seconde. Elle tourne le plus souvent dans le sens des aiguilles d'une montre, et quelques dizaines de personnes suffisent à la lancer.",
  suite: "Une ola n'est pourtant pas une file de ressorts : personne n'y est tiré par ses voisins, chacun décide de se lever. Sa vitesse ne vient ni d'une raideur ni d'une masse. Elle partage avec ta file une seule chose : ce qui voyage n'est pas ce qui bouge."
};

// Les sources de la carte souvenir.
export const SOURCES_DE_LA_CARTE = [
  {
    affirmation: "Des extraits des lettres paraissent dans le volume de l'Académie de Saint-Pétersbourg pour 1727, sorti en 1729.",
    source: "J. Cannon et S. Dostrovsky, « Johann Bernoulli (1728) » (résumé)",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "En 1759, Lagrange représente la corde par un nombre fini de points et fait grandir ce nombre sans fin ; il est né à Turin le 25 janvier 1736.",
    source: "Article sur les mémoires de Lagrange de 1759 (arXiv 2307.06347) ; MacTutor History of Mathematics, « Joseph-Louis Lagrange »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Quatorze olas étudiées, 12 mètres par seconde environ, une vingtaine de sièges par seconde, le plus souvent dans le sens des aiguilles d'une montre, lancées par quelques dizaines de personnes.",
    source: "I. Farkas, D. Helbing, T. Vicsek, « Mexican waves in an excitable medium », Nature 419, 131-132 (2002)",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "L'étymologie de « onde » et de « célérité ».",
    source: "Dictionnaire de l'Académie française, 9e édition, article « onde » ; Etymonline et Wiktionnaire, article « célérité »",
    consulteLe: "22 novembre 2026"
  }
];
