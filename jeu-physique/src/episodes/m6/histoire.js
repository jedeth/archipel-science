/*
  ÉPISODE M6 — L'HISTOIRE ET SES SOURCES
  ======================================
  Règle du cadrage : aucune anecdote n'entre dans le jeu sans avoir été lue sur une source.
  Ce fichier garde, pour chaque fait de l'épisode, la source et le jour où elle a été lue.

  COMMENT CES FAITS ONT ÉTÉ LUS le 22 novembre 2026 : par une recherche en ligne, sur les
  extraits des pages citées plus bas, et non sur les pages entières.

  LA CORDE VIBRANTE. D'Alembert écrit ses « Recherches sur la courbe que forme une corde
  tendue mise en vibration » ; elles paraissent dans le volume de l'Académie de Berlin pour
  l'année 1747. Il y donne l'équation du mouvement de la corde et sa solution générale.
  Euler publie ses propres résultats peu après (1749-1750).
    - LA LETTRE. La première lettre d'Euler à d'Alembert est datée du 2 octobre 1746. On en
      avait perdu la trace ; elle a été retrouvée, et publiée en 2015 par V. Hug et
      T. Steiner. Sa plus grande partie contient l'essentiel de la théorie de la corde
      vibrante qu'Euler publiera quelques années plus tard.
      NUANCE : le scénario cite une phrase de cette lettre (« tout à fait charmé ») ; je ne
      l'ai pas relue le 22 novembre, et le jeu ne la cite pas.
    - LA DISPUTE. D'Alembert n'acceptait, pour la forme de départ de la corde, que ce qu'une
      seule expression peut décrire. Euler objecte en 1749 que, pour des raisons de
      physique, il faut admettre des formes plus générales. Daniel Bernoulli soutient que
      toute vibration est une somme de vibrations simples ; ni d'Alembert ni Euler ne
      trouvent cela assez général.

  LA FONCTION. Leibniz emploie le mot en août 1673, dans son sens ordinaire. Euler, dans son
  Introductio in analysin infinitorum (1748), en fait le centre de l'analyse et la définit
  comme une expression analytique, composée d'une manière quelconque d'une quantité
  variable et de nombres ou de constantes. Le jeu dit cette idée avec ses mots, sans la
  présenter comme une citation.
  En 1755, il en donne une idée plus large. La définition d'aujourd'hui est attribuée
  d'ordinaire à Dirichlet (le scénario donne 1837 ; cette date n'a pas été relue le 22).

  LA LOI DES CORDES. Mersenne, dans son Harmonie universelle (1636) : la fréquence est
  inversement proportionnelle à la longueur, proportionnelle à la racine carrée de la
  tension, inversement proportionnelle à la racine carrée de la masse par unité de longueur.
  La première de ces lois était connue des Grecs, et la tradition l'attribue à Pythagore.

  LES MARTEAUX DE PYTHAGORE. Selon Nicomaque (IIe siècle de notre ère), Pythagore aurait
  découvert les accords en entendant quatre marteaux de forgeron, pesant 12, 9, 8 et 6. La
  légende est fausse pour les marteaux : ces rapports valent pour des longueurs de corde,
  pas pour des poids de marteaux. (L'hypothèse d'une erreur de copie, citée par le scénario,
  n'a pas été relue le 22 : elle n'est pas dans le jeu.)

  LES ÉTYMOLOGIES de « fonction » et d'« algèbre » ont été relevées le 19 novembre 2026 dans
  le Trésor de la langue française (LIGNE-MESURE.md, section 11).

  CE QUI N'EST PAS DANS L'ÉPISODE : le niveau « prouver » (8.3), les jonctions avec les
  épisodes de l'oscillateur (8.4), la raideur des cordes de piano (fait non vérifié).
*/

// Le lieu et la date, pour l'accroche.
export const LIEU = "Berlin";
export const DATE = "2 octobre 1746";

// L'idée d'Euler en 1748, dite avec nos mots (ce n'est pas une citation : son livre est en latin).
export const IDEE_D_EULER = "une fonction d'une quantité, c'est une formule : une expression bâtie comme on veut avec cette quantité et des nombres";

// Les sources des faits de la première partie de l'épisode.
export const SOURCES = [
  {
    affirmation: "La première lettre d'Euler à d'Alembert est datée du 2 octobre 1746 ; longtemps perdue, elle a été retrouvée. Elle contient l'essentiel de la théorie de la corde vibrante qu'Euler publiera en 1749-1750.",
    source: "V. Hug et T. Steiner, « Une lettre d'Euler à d'Alembert retrouvée », Historia Mathematica 42 (2015), résumé",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Le mémoire de d'Alembert sur la corde vibrante paraît dans le volume de l'Académie de Berlin pour l'année 1747.",
    source: "Recueil de textes de D. Aubin (Institut de mathématiques de Jussieu) ; archive MacTutor, « Jean Le Rond d'Alembert »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "En 1748, dans son Introductio, Euler définit une fonction comme une expression analytique composée d'une manière quelconque d'une quantité variable et de nombres ou de constantes.",
    source: "Archive MacTutor, « The function concept » ; Wikipédia (en anglais), « History of the function concept »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "La loi des cordes est énoncée par Mersenne dans son Harmonie universelle, en 1636.",
    source: "Wikipédia (en anglais), « Mersenne's laws » ; A. Papadopoulos, « Galilei and Huygens: Music and science » (arXiv)",
    consulteLe: "22 novembre 2026"
  }
];

// Les pastilles : d'où viennent les mots de la trouvaille.
export const PASTILLES = [
  { terme: "Fonction", origine: "Du latin functio, « accomplissement, exécution » ; de fungi, « s'acquitter de ». On dit d'abord « remplir une fonction ». Le sens mathématique apparaît en 1694, dans une lettre de Leibniz." },
  { terme: "Algèbre", origine: "De l'arabe al-jabr, « la réduction », un mot du titre d'un traité d'al-Khwārizmī, écrit vers 825. Le mot passe en latin au XIIe siècle, sous la plume de Gérard de Crémone : le traducteur qui est aussi à l'origine de « sinus »." }
];

// La carte d'Euler.
export const EULER = {
  titre: "Euler, 1748 : la fonction au centre",
  texte: "Dans son Introductio, Euler ne part plus des courbes, mais des règles de calcul. Il leur donne un nom ancien, que Leibniz employait déjà : fonction. Pour lui, c'est une expression : une formule.",
  lettre: "Deux ans plus tôt, le 2 octobre 1746, il écrivait à d'Alembert sur la corde qui vibre. Cette lettre, longtemps perdue, a été retrouvée ; elle a été publiée en 2015."
};

// Les cartes « vrai ou légende ? ».
export const VRAI_OU_LEGENDE = [
  {
    id: "marteaux",
    affirmation: "Pythagore a découvert les accords en écoutant les marteaux d'un forgeron.",
    reponse: "legende",
    verdict: "C'est une légende, et elle est fausse.",
    explication: "Nicomaque la raconte au IIe siècle de notre ère : des marteaux pesant 12, 9, 8 et 6 auraient donné l'octave, la quinte et la quarte. Mais ces rapports ne valent pas pour des poids de marteaux. Ils valent pour des longueurs de corde : ceux que tu as mesurés."
  },
  {
    id: "mot",
    affirmation: "Avant d'être un mot de mathématiques, « fonction » voulait dire ce qu'on a à accomplir.",
    reponse: "vrai",
    verdict: "C'est vrai.",
    explication: "Leibniz emploie le mot en 1673 dans son sens de tous les jours. Vingt ans plus tard, il s'en sert en mathématiques. Euler en fait, en 1748, le centre de son livre."
  }
];

export const BONUS = {
  titre: "Bonus : une formule pour n'importe quel dessin ?",
  texte: "C'était la question du début, et elle a divisé trois savants. D'Alembert ne voulait, pour la forme de la corde, que ce qu'une seule formule peut écrire. Euler répondait qu'une corde se tire comme on veut : il faut admettre n'importe quelle forme. Daniel Bernoulli soutenait que toute vibration est une somme de vibrations simples, comme celles que tu as ajoutées.",
  suite: "La dispute a duré des années. Elle a obligé les mathématiciens à élargir leur idée de la fonction : non plus seulement une formule, mais toute règle qui, à un nombre, en fait correspondre un autre."
};

// Les sources de la carte souvenir.
export const SOURCES_DE_LA_CARTE = [
  {
    affirmation: "Leibniz emploie le mot « fonction » en août 1673 dans son sens ordinaire ; en 1755, Euler en donne une idée plus large qu'en 1748.",
    source: "Archive MacTutor, « The function concept » ; Wikipédia (en anglais), « History of the function concept »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Euler objecte en 1749 à d'Alembert qu'il faut, pour des raisons de physique, admettre des formes de départ plus générales.",
    source: "Archive MacTutor, « The function concept »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Daniel Bernoulli soutient que toute vibration est une superposition de vibrations simples ; ni d'Alembert ni Euler ne jugent cela assez général.",
    source: "J. O. Smith, « Daniel Bernoulli's Modal Decomposition », université Stanford (CCRMA) ; article « Resolution of the 300-Year-Old Vibrating String Controversy » (arXiv)",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Selon Nicomaque (IIe siècle), Pythagore aurait découvert les accords grâce à des marteaux pesant 12, 9, 8 et 6 ; la légende est fausse pour les marteaux, les rapports valent pour des longueurs de corde.",
    source: "Wikipédia (en anglais), « Pythagorean hammers »",
    consulteLe: "22 novembre 2026"
  },
  {
    affirmation: "Les étymologies de « fonction » et d'« algèbre ».",
    source: "Trésor de la langue française et dictionnaire de l'Académie (CNRTL), relevé du 19 novembre 2026 (LIGNE-MESURE.md, section 11)",
    consulteLe: "19 novembre 2026"
  }
];
