/*
  LES NOMS COURTS DES NOTIONS
  ===========================
  (16 décembre 2026, PROCHAINE-TRANCHE.md de 20 h 15, § 2.2, tranche M4b.) Un tenon de brique
  écrit le nom d'une notion coupé à son premier « : ». Quand ce nom dépasse 32 signes, il ne
  tient plus sur le tenon (« Taux d'évolution, coefficient multiplicateur, évolution
  réciproque ») : on lui donne ici un nom court, que le tenon écrit à sa place.

  Une table à part, comme sortes.js, pour ne pas toucher aux lignes des notions. Elle entre dans
  chaque notion par la clé facultative `court` (notions.js) ; nomCourt (brique.js) la prend
  d'abord. Clé de notion → nom court, 32 signes au plus (le contrôle de notions.js le vérifie).
  On ajoute, on ne renomme pas une clé.

  Dans M4b : les notions écrites sur un tenon des lots 1, 2, 3 et 5 du lycée. Les autres
  attendent leur nom court ; brique.test.js en tient la liste.
*/
export const NOMS_COURTS = {
  // Lot 1 : La boîte noire
  "fonction-cube-racine": "Les fonctions cube et racine",
  "modeliser-par-une-fonction": "Modéliser par une fonction",
  // Lot 3 : sous zéro, la même recette
  "oppose-distance-zero": "L'opposé et la distance à zéro",
  "taux-d-evolution": "Taux d'évolution",
  // Lot 2 : le tambour, le rayon
  "duree": "Mesurer une durée",
  "cosinus-sinus-triangle": "Cosinus, sinus, tangente",
  "reflexion-totale": "La réflexion totale",
  "lentille-convergente": "La lentille convergente",
  // Lot 5 : le trésor
  "colinearite": "La colinéarité",
  "coordonnees-vecteur": "Les coordonnées d'un vecteur",
  "equation-cartesienne-droite": "L'équation d'une droite",
  // M4c (PROCHAINE-TRANCHE.md du 16/12, 22 h, § 2.2) : les talons qui peuvent se montrer en bout
  // d'une rangée des lots 1, 2, 3 et 5. Leur nom s'écrit sur une tranche.
  "fonctions-hyperboliques": "Fonctions hyperboliques",
  "vecteur-normal": "Le vecteur normal",
  "monte-carlo-incertitudes": "Incertitudes par simulation",
  // M4d (PROCHAINE-TRANCHE.md du 17/12, 11 h 15) : le tenon du bas de douzaine2.
  "compter-en-pesant": "Compter en pesant",
  // M4e (PROCHAINE-TRANCHE.md du 17/12, 12 h 10) : les tenons et les talons des lots 6 à 9.
  "vitesse-positions": "La vitesse par les positions",
  "proportionnalite": "La proportionnalité",
  "loi-des-noeuds-mailles": "Les nœuds et les mailles",
  "isoler-une-variable": "Isoler une lettre",
  "operations-sur-inegalites": "Opérer sur une inégalité",
  "arrondir-chiffres-significatifs": "Les chiffres significatifs",
  "estimation": "Estimer un ordre de grandeur",
  "moyenne-ponderee": "La moyenne pondérée",
  "disjonction-des-cas": "La disjonction des cas",
  "variabilite-mesure": "La variabilité d'une mesure",
  "capteur-etalonnage": "Le capteur et son étalonnage",
  "cartes-de-controle": "Les cartes de contrôle",
  // P1, la première (PROCHAINE-TRANCHE.md du 17/12, 14 h 10) : les tenons de la dérivation.
  "vitesse-instantanee": "La vitesse à un instant",
  "signe-derivee": "Le signe de la dérivée",
  // P2, la première (PROCHAINE-TRANCHE.md du 17/12, 16 h 30) : la trigonométrie.
  "valeurs-remarquables": "Les valeurs remarquables",
  // P4a, la première (PROCHAINE-TRANCHE.md du 17/12, 20 h 15) : la chimie, le bloc structure.
  "electronegativite": "L'électronégativité",
  "isomeres": "Les isomères",
  // P4b, la première (PROCHAINE-TRANCHE.md du 18/12, 14 h 15) : la chimie, mesurer et transformer.
  "couple-acide-base": "Le couple acide-base",
  "classement-des-metaux": "Le classement des métaux",
  "reaction-exo-endothermique": "Exothermique ou endothermique",
  // P3, la première (19/12/2026, sans brief) : l'algèbre et les probabilités. Les deux premiers fournis, le troisième fourni
  // aussi (des10), le dernier réclamé par tresor9.
  "suite-recurrence": "La suite par récurrence",
  "somme-produit-racines": "Somme et produit des racines",
  "variance-ecart-type-aleatoire": "La variance et l'écart-type",
  "milieu-distance-repere": "Milieu et distance",
  // P5 (19/12/2026) : réclamé par charges1, le champ électrique.
  "force-vecteur": "La force, une flèche",
  // Le courant qui tourne (22/12/2026), la première île de l'océan des notions appliquées : alternatif3 et alternatif5.
  "puissance-active-reactive": "Puissances P, Q et S",
  "lineariser-combiner-sinusoides": "Deux sinusoïdes en une",
  // Le catalogue de la V3 et de la V4 (24/12/2026) : les deux talons neufs qui peuvent se montrer en bout de rangée
  // (La racine, Les chaînes de carbone) et dont le nom dépassait un tenon.
  "partie-entiere-et-densite": "Partie entière, densité de ℚ",
  "acides-et-bases-de-lewis": "Acides et bases de Lewis",
};
