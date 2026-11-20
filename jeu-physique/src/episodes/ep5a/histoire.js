/*
  ÉPISODE 5a — L'HISTOIRE, LES MOTS ET LEURS SOURCES
  ==================================================
  RÈGLES DU CADRAGE : vérifier chaque anecdote et chaque pastille sur une source ; une
  anecdote porte toujours un calcul ou une idée.

  SOURCES DE PREMIÈRE MAIN, lues le 20 novembre 2026 :
    - Thomas Young, A Course of Lectures on Natural Philosophy, Londres, 1807, tome 1,
      leçon VIII, page 78 (exemplaire de la Wellcome Library, marque du domaine public) ;
    - le Dictionary of Scientific Biography, notice « 'sGravesande » (proposition X de
      l'essai de 1722, citée en français ; Orffyreus).

  DÉCISION DE JÉRÔME (20 novembre 2026) : l'accroche garde la phrase du cadrage, « Vingt ans
  plus tard, Émilie du Châtelet en fait un argument décisif ». Le rédacteur du scénario a
  relevé (EPISODES-4-5.md, II.8) que son livre de 1740 s'appuie surtout sur des ressorts
  fermés : la carte souvenir le raconte aussi, sans contredire l'accroche.
*/

export const ANNEE = 1722;

// ---- Les pastilles étymologiques ----------------------------------------------
// Vérifiées le 20 novembre 2026 : Trésor de la langue française, Dictionnaire de l'Académie
// française (9e édition) et Littré, par le portail du CNRTL.
export const PASTILLES = [
  {
    terme: "énergie",
    type: 1,
    origine:
      "Du grec « energeia », la force en action, faite de « en », dans, et « ergon », " +
      "l'œuvre : ce qui est à l'œuvre. Le sens de la physique arrive en anglais avec Thomas " +
      "Young, en 1807, et en français chez Littré, en 1877."
  },
  {
    terme: "cinétique",
    type: 1,
    origine:
      "Du grec « kinêtikos », qui met en mouvement, tiré de « kinein », mouvoir. L'énergie " +
      "cinétique est celle du mouvement : ta jauge « mouvement »."
  },
  {
    terme: "potentielle",
    type: 2,
    origine:
      "Du latin « potentialis », relatif à la puissance (« potentia »). Une énergie " +
      "potentielle est une énergie en puissance, qui attend. Le nom réunit deux idées que " +
      "le grec opposait : l'energeia, la force en acte, et la dunamis, la force en puissance. " +
      "« Énergie potentielle » est en français chez Littré, en 1869."
  },
  {
    terme: "travail",
    type: 2,
    origine:
      "Au XIIe siècle, le mot veut dire tourment, peine, et même les douleurs de " +
      "l'accouchement. D'où vient-il ? Les dictionnaires ne sont pas d'accord : le Trésor " +
      "de la langue française penche pour le latin « trepalium », un instrument de torture ; " +
      "Littré, pour « trabs », la poutre, celle qui entrave. Le sens de la mécanique, l'effort " +
      "qui déplace, est du savant Coriolis, en 1829."
  },
  {
    terme: "conservation",
    type: 1,
    origine:
      "Du latin « conservatio », l'action de conserver. En français dès 1364. Ce qui se " +
      "conserve, ici, c'est le total des deux jauges."
  }
];

// ---- La carte souvenir --------------------------------------------------------------
export const ARGILE = {
  texte:
    "En 1722, à Leyde, Willem 's Gravesande laisse tomber des boules de laiton dans de " +
    "l'argile molle. Pour qu'une boule arrive deux fois plus vite, il faut la lâcher de " +
    "quatre fois plus haut, et elle creuse quatre fois plus. Il écrit : « La force d'un " +
    "corps est proportionelle à sa masse multipliée par le quarré de sa vitesse. » " +
    "Deux fois plus vite, quatre fois plus : tes deux jauges l'ont montré, avec un ressort."
};

export const DU_CHATELET = {
  texte:
    "Les savants se disputent : pour les uns, c'est la masse fois la vitesse qui compte ; " +
    "pour les autres, la masse fois le carré de la vitesse. En 1740, Émilie du Châtelet " +
    "publie ses Institutions de physique et prend parti pour le carré. Elle s'y appuie " +
    "surtout sur un raisonnement déjà avancé avant elle par d'autres partisans du carré : " +
    "compter des ressorts. Un corps deux fois plus rapide en ferme quatre, là où l'autre n'en " +
    "ferme qu'un."
};

export const ORFFYREUS = {
  texte:
    "En 1721 et 1722, 's Gravesande est aussi appelé à Kassel pour examiner une roue qui " +
    "tournerait toute seule, sans fin : la machine à mouvement perpétuel d'Orffyreus. Il " +
    "ne parvient pas à démasquer la fraude. Tes jauges disent pourquoi une telle machine " +
    "ne peut pas exister : le total ne grandit jamais tout seul."
};

export const VRAI_OU_LEGENDE = {
  affirmation: "En 1807, Thomas Young appelle « énergie » la moitié de la masse multipliée par le carré de la vitesse.",
  reponse: "legende",
  explication:
    "Il l'écrit noir sur blanc, et l'image le montre : pour lui, l'énergie est la masse " +
    "multipliée par le carré de la vitesse, SANS la moitié. Une masse de deux onces à trois " +
    "pieds par seconde a une énergie de 2 × 3 × 3 = 18. La moitié arrive plus tard, avec le " +
    "Français Coriolis, en 1829 ; tu verras d'où elle vient dans l'épisode suivant."
};

// ---- Les sources ------------------------------------------------------------------------
export const SOURCES = [
  {
    affirmation:
      "'s Gravesande, Leyde, 1722 : boules de laiton dans l'argile ; proposition X, « La force " +
      "d'un corps est proportionelle à sa masse multipliée par le quarré de sa vitesse » ; " +
      "Kassel, 1721 et 1722, la machine d'Orffyreus.",
    source: "Dictionary of Scientific Biography, notice « 'sGravesande » (MacTutor, St Andrews) ; Wikipedia, « Willem 's Gravesande »",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation:
      "Young, 1807 : « The term energy may be applied, with great propriety, to the product of the " +
      "mass or weight of a body, into the square of the number expressing its velocity » ; " +
      "l'exemple de deux onces à trois pieds par seconde, énergie 18.",
    source: "T. Young, A Course of Lectures on Natural Philosophy and the Mechanical Arts, Londres, 1807, t. 1, leçon VIII, p. 78 (Wellcome Library, archive.org b33519882_0001)",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation:
      "Du Châtelet, Institutions de physique, Paris, 1740, chapitre XXI « De la force des corps » : " +
      "la défense des forces vives, et l'argument des ressorts fermés.",
    source: "Exemplaire numérisé, archive.org institutionsdeph00duch (lu par le rédacteur du scénario, EPISODES-4-5.md, II.8)",
    consulteLe: "19 novembre 2026"
  },
  {
    affirmation: "Coriolis et le mot « travail », 1829.",
    source: "Trésor de la langue française, « travail »",
    consulteLe: "19 novembre 2026"
  },
  {
    affirmation: "Les pastilles énergie, cinétique, potentielle, travail, conservation.",
    source: "Trésor de la langue française, Académie française (9e éd.) et Littré (cnrtl.fr/etymologie)",
    consulteLe: "20 novembre 2026"
  },
  {
    affirmation: "L'image : la page 78 du livre de Young.",
    source: "Wellcome Collection, par archive.org, marque du domaine public (voir CREDITS-IMAGES.md)",
    consulteLe: "20 novembre 2026"
  }
];
