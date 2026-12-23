/*
  ÎLE « LA BOÎTE NOIRE » — LES FICHES DES ÉTAPES DU LYCÉE
  =======================================================
  La première île de la seconde, les fonctions. Neuf étapes du lycée, dont les cartes sont écrites
  (outils/ocean/sources/lycee-1.js). Le 8 décembre 2026, Jérôme a décidé que toutes les étapes du
  lycée se jouent dans un atelier ; les deux premières fiches ont servi de prototype, les sept
  autres ont suivi le soir même. Toutes se jouent dans le monde des fonctions
  (src/ateliers/mondes/fonctions.js), chacune dans son mode :
    boite1 « La machine à nombres »            machine    : image et antécédent, boîte fermée ;
    boite2 « Le portrait de la machine »       portrait   : la courbe, y lire images et antécédents ;
    boite3 « Là où les courbes se croisent »   croisement : f(x) = g(x), f(x) < g(x), couper en deux ;
    boite4 « Ça monte, ça descend »            variations : croissante, maximum, tableau de flèches ;
    boite5 « La parabole et l'hyperbole »      portrait   : x² et 1/x, la valeur interdite ;
    boite6 « Le cube et la racine »            course     : x², x³ et √x, avant et après 1 ;
    boite7 « La courbe dans le miroir »        miroir     : paire, impaire, ni l'une ni l'autre ;
    boite8 « Le tableau des signes »           signes     : produit, quotient, double barre ;
    boite9 « La courbe qui raconte »           modele     : choisir un modèle, et jusqu'où le croire.

  Le fil de l'île : une machine qui, à chaque nombre qui entre, fait sortir un seul nombre. On la
  connaît par sa recette (2x + 1), par son carnet d'essais, ou par son portrait. La définition de
  Dirichlet (1837, la pastille de la première carte) : peu importe la recette. D'où la machine
  « sans recette » de la deuxième étape, connue seulement par son tableau de valeurs.

  Ce fichier ne contient que des données : des textes, des nombres, des listes, et la petite
  fonction atelier() qui les met en forme. contenus.test.js relit chaque fiche.
*/
import { departDuCurseur } from "../../../ateliers/mondes/fonctions.js";

// ---- L'atelier des fonctions ---------------------------------------------------------------
// Un curseur sur une glissière : le nombre qu'on glisse dans la boîte, l'abscisse du point qu'on
// pose, le temps, la vitesse… « depart » : la valeur où le curseur part. departDuCurseur (dans
// fonctions.js) dit où cette valeur tombe sur la glissière du mode.
function atelier(donnee, { depart = 0, reglages, objectif, alt }) {
  const { x, y } = departDuCurseur(donnee, depart);
  const figure = { type: "atelier", monde: "fonctions", vue: [320, 280], fonctions: donnee, corps: [{ id: "x", forme: "disque", x, y, r: 11, classe: "p", nom: "x" }], alt };
  if (reglages !== undefined) figure.reglages = reglages;
  if (objectif !== undefined) figure.objectif = objectif;
  return figure;
}
const LA_BOITE = { cle: "boite", nom: "La boîte" };
const LE_PORTRAIT = { cle: "courbe", nom: "Le portrait" };
const LA_LOUPE = { cle: "loupe", nom: "La loupe" };
const LE_TABLEAU = { cle: "fleches", nom: "Le tableau" };
const LE_PLI = { cle: "pli", nom: "Le pli" };
const L_ECRITURE = { cle: "ecriture", nom: "L'écriture" };
const LE_MODELE = { cle: "modele", nom: "Le modèle" };
// Le réglage d'une machine du portrait, avec ses vrais noms (la boîte n'est plus noire).
const LES_MACHINES = (...liste) => ({ cle: "machine", nom: "La fonction", valeurs: liste.map(([nom, valeur]) => ({ nom, valeur })) });
const LES_COURBES = (...liste) => ({ cle: "reflet", nom: "La courbe", valeurs: liste.map(([nom, valeur]) => ({ nom, valeur })) });
// Le choix de la fonction du portrait (23/12/2026) : le réglage « machine », avec les noms des fonctions.
const LA_FONCTION = (...liste) => ({ cle: "machine", nom: "La fonction", valeurs: liste.map(([nom, valeur]) => ({ nom, valeur })) });

export const ETAPES = {
  // -------------------------------------------------------------------------------------
  boite1: {
    accroche: [
      "Une boîte noire, deux fentes. Tu glisses 3 dans l'une, il sort 7 de l'autre. Tu glisses 5, il sort 11.",
      "Tu ne vois pas dedans. Tu peux seulement essayer d'autres nombres, et noter ce qui sort.",
      "Que faut-il glisser pour qu'il sorte 21 ?",
    ],
    figure: atelier({ mode: "machine", machine: 1 }, { alt: "Une boîte noire entre deux cases : le nombre qui entre, choisi sur une glissière, et celui qui sort. Un carnet note chaque essai." }),
    pari: {
      reponses: [
        { id: "a", texte: "9 : trois fois plus d'entrée, trois fois plus de sortie" },
        { id: "b", texte: "10" },
        { id: "c", texte: "17 : la boîte ajoute 4" },
      ],
      bonne: "b",
      relectures: {
        a: "C'est l'idée la plus répandue, et la boîte la dément : glisse 9, il sort 19, pas 21. Tripler l'entrée ne triple pas la sortie. La boîte double, puis ajoute 1 : pour 21, il faut glisser 10.",
        b: "Oui. De 3 à 5, l'entrée gagne 2 et la sortie gagne 4. De 11 à 21, la sortie doit gagner 10 : l'entrée gagne 5, de 5 à 10. Glisse 10, il sort 21.",
        c: "La boîte n'ajoute pas toujours 4 : 5 donne 11, soit 6 de plus. Glisse 17, il sort 35. Elle double, puis ajoute 1 : pour 21, il faut glisser 10.",
      },
    },
    gestes: [
      {
        bouton: "Glisser d'autres nombres",
        figure: atelier({ mode: "machine", machine: 1 }, { alt: "La boîte noire et sa glissière ; chaque nombre lâché s'inscrit au carnet, avec ce qui est sorti." }),
        texte: "Glisse 0, 1, 2, et lâche à chaque fois : le carnet garde tes essais. 0 donne 1, 1 donne 3, 2 donne 5. Chaque fois que l'entrée gagne 1, la sortie gagne 2. Glisse 10 : il sort 21.",
      },
      {
        bouton: "Ouvrir la boîte",
        figure: atelier({ mode: "machine", machine: 1 }, { reglages: [LA_BOITE], alt: "La boîte noire, avec un réglage qui l'ouvre : sa recette apparaît, f(x) = 2x + 1." }),
        texte: "Ouvre-la : sa recette est f(x) = 2x + 1. Ce qui sort de 3 s'appelle l'image de 3, et s'écrit f(3) = 7. 3 est un antécédent de 7. Glisse −0,5 : 2 × (−0,5) + 1 = 0.",
      },
      {
        bouton: "Une boîte qui rend deux fois 9",
        figure: atelier({ mode: "machine", machine: 2, cherche: 9 }, { alt: "Une autre boîte noire. Le carnet compte les nombres qui font sortir 9." }),
        texte: "Une autre boîte. Glisse 3 : il sort 9. Glisse −3 : il sort 9 aussi. Une sortie peut avoir plusieurs antécédents. Mais glisse 3 autant de fois que tu veux : il sortira toujours 9. Une entrée n'a qu'une image.",
      },
    ],
    aRefaire: "À deux : l'un invente une recette en secret (« je double et j'enlève 3 »), l'autre propose des nombres et note dans un tableau ce qui sort. Combien d'essais faut-il pour deviner la recette ? Changez de rôle, et essayez une recette avec un carré.",
    defis: [
      {
        type: "atelier",
        consigne: "La boîte est fermée. Trouve le nombre à glisser pour qu'il sorte 21, et lâche la glissière dessus.",
        figure: atelier({ mode: "machine", machine: 1 }, { objectif: { corps: "x", mode: "arreter", mesure: { cle: "image", min: 21, max: 21 } }, alt: "La boîte noire fermée, sa glissière et son carnet." }),
        reussi: "Oui : f(10) = 2 × 10 + 1 = 21. 10 est l'antécédent de 21.",
        rate: "Compare deux essais : quand l'entrée gagne 1, de combien la sortie grandit-elle ?",
      },
      {
        type: "nombre",
        consigne: "Pour la boîte f(x) = 2x + 1, calcule l'image de 7, c'est-à-dire f(7).",
        attendu: 15,
        reussi: "Oui : f(7) = 2 × 7 + 1 = 15. L'image de 7 est 15.",
        rate: "L'image, c'est ce qui sort : remplace x par 7 dans 2x + 1.",
        indices: {
          "7": "7, c'est l'entrée. On demande ce qui sort : f(7) = 2 × 7 + 1.",
          "3": "3, c'est l'antécédent de 7 : ce qu'il faut glisser pour obtenir 7. On demande l'inverse, ce qui sort de 7 : 2 × 7 + 1 = 15.",
          "16": "La multiplication d'abord, puis on ajoute 1 : 2 × 7 + 1 = 15. 2 × (7 + 1) donnerait 16, mais ce n'est pas la recette.",
        },
      },
      {
        type: "atelier",
        consigne: "Le piège. Cette boîte fait sortir 9 quand on glisse 3. Trouve tous les nombres qui font sortir 9 : lâche la glissière sur chacun.",
        figure: atelier({ mode: "machine", machine: 2, cherche: 9 }, { objectif: { corps: "x", mesure: { cle: "trouves", min: 2 } }, alt: "Une boîte noire fermée ; le carnet compte les antécédents de 9 trouvés." }),
        reussi: "Oui : 3 et −3. Cette boîte rend le carré : (−3) × (−3) = 9. 9 a deux antécédents, et pourtant chaque entrée n'a qu'une image.",
        rate: "Tu n'en as qu'un ? Essaie aussi du côté des nombres négatifs.",
      },
    ],
    mots: [
      { mot: "Une fonction", texte: "Une machine qui, à chaque nombre qui entre, fait sortir un seul nombre. On la nomme f, et sa recette s'écrit f(x) = 2x + 1." },
      { mot: "L'image", texte: "Ce qui sort. L'image de 3 par f s'écrit f(3) : f(3) = 7. Une entrée n'a qu'une image." },
      { mot: "Un antécédent", texte: "Ce qu'il faut faire entrer pour obtenir une sortie : 10 est un antécédent de 21. Une sortie peut en avoir plusieurs : 3 et −3 donnent 9 par le carré." },
    ],
  },

  // -------------------------------------------------------------------------------------
  boite2: {
    accroche: [
      "Une machine rend le carré : −2 donne 4, −1 donne 1, 0 donne 0, 1 donne 1, 2 donne 4.",
      "Chaque essai est un couple de nombres, l'entrée puis la sortie. Un couple, c'est aussi un point dans un repère.",
      "Si tu poses un point pour chaque essai, que vas-tu voir apparaître ?",
    ],
    figure: atelier({ mode: "portrait", machine: 2 }, { alt: "Un repère et une glissière sous l'axe des abscisses : x choisit l'entrée, le point (x ; x²) s'allume. Chaque x lâché laisse son point." }),
    pari: {
      reponses: [
        { id: "a", texte: "Une droite, puisque les entrées sont régulières" },
        { id: "b", texte: "Des points dispersés, sans dessin" },
        { id: "c", texte: "Une courbe en forme de bol" },
      ],
      bonne: "c",
      relectures: {
        a: "Les entrées sont régulières, pas les sorties : 0, 1, 4, 9. Les points montent de plus en plus vite, et remontent aussi à gauche. Pose-les : c'est un bol, une parabole, pas une droite.",
        b: "Une machine ne tire pas au hasard : chaque entrée a sa sortie, une seule. Ses points s'alignent sur une courbe, son portrait. Ici, un bol : la parabole de x².",
        c: "Oui. Pose les points de −3 à 3 : (−3 ; 9), (−2 ; 4), (0 ; 0), (2 ; 4), (3 ; 9). Ils dessinent un bol. Avec les demis, les trous se comblent : c'est la courbe de x².",
      },
    },
    gestes: [
      {
        bouton: "Poser tous les points",
        figure: atelier({ mode: "portrait", machine: 2 }, { reglages: [LE_PORTRAIT], alt: "Le repère de x², avec un réglage : les points posés un à un, ou la courbe entière." }),
        texte: "Traîne x et lâche à chaque cran : chaque point reste. Avec les demis, (0,5 ; 0,25), (1,5 ; 2,25), les trous se comblent. Choisis « la courbe » : tous les points à la fois. La courbe d'une fonction, c'est l'ensemble des points (x ; f(x)).",
      },
      {
        bouton: "Lire f(4) sur un portrait",
        figure: atelier({ mode: "portrait", machine: 3, courbe: 1 }, { alt: "Le portrait d'une machine sans recette, de 0 à 8, et la glissière de x ; deux pointillés relient le point aux deux axes." }),
        texte: "Une machine sans recette : on n'a que son portrait. Pour lire f(4), monte de 4 jusqu'à la courbe, puis lis à gauche : f(4) = 2. Pas besoin de formule : l'entrée en abscisse, la sortie en ordonnée.",
      },
      {
        bouton: "Tous les antécédents de 2",
        figure: atelier({ mode: "portrait", machine: 3, courbe: 1, cherche: 2 }, { alt: "Le même portrait, et la droite horizontale y = 2 en pointillés bleus, qui coupe la courbe quatre fois." }),
        texte: "Pars de 2 sur l'axe vertical et suis la droite bleue : elle touche la courbe quatre fois. Redescends à chaque fois : 1, 4, 6 et 8. 2 a quatre antécédents. Mais une verticale ne coupe la courbe qu'une fois : une entrée, une image.",
      },
    ],
    aRefaire: "Relève la température dehors à la même heure pendant une semaine (un thermomètre, ou la météo), puis pose un point par jour : le jour en abscisse, la température en ordonnée. C'est le portrait de ta semaine. Dans Animal Crossing, des joueurs font pareil avec le cours des navets.",
    defis: [
      {
        type: "atelier",
        consigne: "Sur ce portrait, trouve une entrée dont l'image est 3, et lâche la glissière dessus.",
        figure: atelier({ mode: "portrait", machine: 3, courbe: 1 }, { objectif: { corps: "x", mode: "arreter", mesure: { cle: "image", min: 3, max: 3 } }, alt: "Le portrait de la machine sans recette, et la glissière de x." }),
        reussi: "Oui : f(5) = 3, donc 5 est un antécédent de 3. Il y en a un autre, en 0,5, entre deux crans : la droite y = 3 coupe aussi la courbe là.",
        rate: "Pars de 3 sur l'axe vertical, va jusqu'à la courbe, puis redescends jusqu'à la glissière.",
      },
      {
        type: "atelier",
        consigne: "Trouve tous les antécédents de 2 : lâche la glissière sur chaque entrée où la courbe touche la droite bleue.",
        figure: atelier({ mode: "portrait", machine: 3, courbe: 1, cherche: 2 }, { objectif: { corps: "x", mesure: { cle: "trouves", min: 4 } }, alt: "Le portrait, la droite y = 2, et la glissière ; chaque point posé sur la droite est cerclé de vert." }),
        reussi: "Oui : 1, 4, 6 et 8. Quatre points sur la droite y = 2 : la sortie 2 a quatre antécédents.",
        rate: "Suis la droite bleue de gauche à droite : chaque fois qu'elle touche la courbe, redescends et lâche la glissière là.",
      },
      {
        type: "choix",
        consigne: "Le piège. Sur la courbe de la fonction carré, combien de points ont pour ordonnée −1 ?",
        figure: atelier({ mode: "portrait", machine: 2, courbe: 1 }, { alt: "La courbe de x², de −3 à 3, et sa glissière." }),
        reponses: [
          { id: "a", texte: "Un seul : (−1 ; −1)" },
          { id: "b", texte: "Aucun" },
          { id: "c", texte: "Deux, comme pour 4" },
        ],
        bonne: "b",
        relectures: {
          a: "(−1)² = (−1) × (−1) = 1, pas −1 : le point d'abscisse −1 est (−1 ; 1). Un carré n'est jamais négatif. La courbe reste au-dessus de l'axe : aucun point n'a −1 pour ordonnée.",
          b: "Oui. Un carré n'est jamais négatif : la courbe de x² reste au-dessus de l'axe des abscisses. La droite y = −1 passe dessous sans la toucher : −1 n'a aucun antécédent.",
          c: "4 a deux antécédents, 2 et −2. Mais −1 n'est le carré d'aucun nombre : un carré n'est jamais négatif. La droite y = −1 passe sous le bol sans le toucher.",
        },
      },
    ],
    mots: [
      { mot: "La courbe d'une fonction", texte: "L'ensemble des points (x ; f(x)) : l'entrée en abscisse, la sortie en ordonnée. C'est le portrait de la machine, qu'elle ait une recette ou non." },
      { mot: "Lire une image", texte: "Monter de x jusqu'à la courbe, puis lire à gauche. Sur le portrait de la machine sans recette, f(4) = 2." },
      { mot: "Lire des antécédents", texte: "Partir de la sortie sur l'axe vertical, aller jusqu'à la courbe autant de fois qu'elle passe, et redescendre. 2 a quatre antécédents : 1, 4, 6 et 8." },
    ],
  },

  // -------------------------------------------------------------------------------------
  boite3: {
    accroche: [
      "Deux forfaits de téléphone. Le premier coûte 10 € par mois, puis 0,50 € la minute. Le second, 0,75 € la minute, sans abonnement.",
      "Pour quelques minutes, le second est le moins cher. Pour beaucoup de minutes, c'est l'inverse.",
      "À partir de combien de minutes le forfait à 10 € devient-il le moins cher ?",
    ],
    figure: atelier({ mode: "croisement", duo: 1 }, { alt: "Un repère : les minutes de 0 à 80, le prix en euros. Deux droites, f pour le forfait à 10 €, g pour l'autre, et une glissière pour les minutes." }),
    pari: {
      reponses: [
        { id: "a", texte: "Au-delà de 40 minutes" },
        { id: "b", texte: "Au-delà de 20 minutes : 10 € valent 20 minutes à 0,50 €" },
        { id: "c", texte: "Jamais : 10 € d'avance, c'est trop" },
      ],
      bonne: "a",
      relectures: {
        a: "Oui. À 40 minutes, les deux coûtent 30 € : 10 + 0,5 × 40 = 30 et 0,75 × 40 = 30. Les deux droites se croisent là. Après 40, la droite du forfait à 10 € passe dessous.",
        b: "À 20 minutes, le forfait à 10 € coûte 20 €, l'autre 15 €. Chaque minute ne fait gagner que 0,25 € : il faut 40 minutes pour rattraper les 10 €. Les droites se croisent en 40.",
        c: "Les 10 € se rattrapent : chaque minute coûte 0,25 € de moins avec l'abonnement. Après 40 minutes, il est le moins cher : à 80 minutes, 50 € contre 60 €.",
      },
    },
    gestes: [
      {
        bouton: "Deux forfaits sur un dessin",
        figure: atelier({ mode: "croisement", duo: 1 }, { depart: 20, alt: "Les deux droites des forfaits ; la glissière choisit les minutes, un point s'allume sur chaque droite." }),
        texte: "Traîne les minutes. f(x) = 10 + 0,5x est le prix du forfait à 10 €, g(x) = 0,75x celui de l'autre. Avant 40, g est sous f : g(x) < f(x). En 40, les droites se croisent : f(40) = g(40) = 30. Après, f passe dessous.",
      },
      {
        bouton: "Quand le bol passe sous la droite",
        figure: atelier({ mode: "croisement", duo: 2 }, { alt: "La parabole de x² et la droite de x + 2, qui se coupent en deux points ; une glissière pour x." }),
        texte: "f(x) = x² et g(x) = x + 2. Les courbes se croisent en −1 et en 2 : là, x² = x + 2. Entre les deux, le bol passe sous la droite : f(x) < g(x) pour x entre −1 et 2. Résoudre une inéquation, c'est regarder qui est dessous.",
      },
      {
        bouton: "Couper l'intervalle en deux",
        figure: atelier({ mode: "croisement", duo: 3 }, { depart: 1, reglages: [LA_LOUPE], alt: "La parabole de x² et la droite y = 2, avec une loupe qui resserre la fenêtre autour du croisement." }),
        texte: "x² = 2 : 1² = 1, trop peu ; 2² = 4, trop. La solution est entre 1 et 2. Au milieu, 1,5² = 2,25 : entre 1 et 1,5. Coupe encore. Avec la loupe : 1,41² = 1,9881 et 1,42² = 2,0164. Elle est entre les deux.",
      },
    ],
    aRefaire: "Relève les tarifs de deux forfaits de téléphone, ou de deux abonnements de cinéma. Trace les deux droites à la règle sur une feuille à carreaux et trouve où elles se croisent. Puis regarde ce que tu consommes en un mois : es-tu du bon côté du croisement ?",
    defis: [
      {
        type: "atelier",
        consigne: "Lâche la glissière sur le nombre de minutes où les deux forfaits coûtent exactement le même prix.",
        figure: atelier({ mode: "croisement", duo: 1 }, { objectif: { corps: "x", mode: "arreter", mesure: { cle: "ecart", min: 0, max: 0 } }, alt: "Les deux droites des forfaits et la glissière des minutes." }),
        reussi: "Oui : 40 minutes, 30 € des deux côtés. C'est l'abscisse du point où les deux droites se croisent : la solution de 10 + 0,5x = 0,75x.",
        rate: "Regarde où les deux droites se coupent, puis redescends jusqu'à la glissière.",
      },
      {
        type: "atelier",
        consigne: "Trouve toutes les solutions de x² = x + 2 : lâche la glissière sur chaque abscisse où la courbe et la droite se croisent.",
        figure: atelier({ mode: "croisement", duo: 2 }, { objectif: { corps: "x", mesure: { cle: "trouves", min: 2 } }, alt: "La parabole de x², la droite de x + 2 et la glissière ; chaque croisement trouvé est cerclé de vert." }),
        reussi: "Oui : −1 et 2. (−1)² = 1 = −1 + 2, et 2² = 4 = 2 + 2. Deux croisements, deux solutions.",
        rate: "Il y a un croisement de chaque côté de l'axe vertical. Le compteur écrit « f(x) = g(x) » quand tu es dessus.",
      },
      {
        type: "choix",
        consigne: "Le piège. Sur le dessin, la courbe de x² croise la droite y = 2 tout près de 1,4. 1,4 est-il une solution de x² = 2 ?",
        figure: atelier({ mode: "croisement", duo: 3 }, { depart: 1.4, reglages: [LA_LOUPE], alt: "La parabole de x² et la droite y = 2, la glissière et la loupe." }),
        reponses: [
          { id: "a", texte: "Oui : le dessin le montre" },
          { id: "b", texte: "Oui, à un dixième près, c'est pareil" },
          { id: "c", texte: "Non : 1,4² = 1,96, la solution est un peu plus loin" },
        ],
        bonne: "c",
        relectures: {
          a: "Le dessin donne une idée, pas la valeur : 1,4 × 1,4 = 1,96, pas 2. Avec la loupe, la solution est entre 1,414 et 1,415. C'est √2, qui n'a pas d'écriture décimale finie.",
          b: "Une équation demande l'égalité : 1,96 n'est pas 2. 1,4 est une valeur approchée de la solution, pas une solution. La solution est √2, entre 1,414 et 1,415.",
          c: "Oui. 1,4² = 1,96 : presque 2, pas 2. La courbe répond, le calcul précise : la solution est √2, entre 1,414 et 1,415, et aucune loupe ne l'écrira en entier. Il y a aussi −√2.",
        },
      },
    ],
    mots: [
      { mot: "Résoudre avec les courbes", texte: "Les solutions de f(x) = g(x) sont les abscisses des points où les deux courbes se croisent. Le dessin les trouve, le calcul les précise." },
      { mot: "Une inéquation sur un dessin", texte: "Les solutions de f(x) < g(x) sont les abscisses où la courbe de f passe sous celle de g. x² < x + 2 pour x entre −1 et 2." },
      { mot: "Couper en deux", texte: "Encadrer la solution, essayer le milieu, garder la moitié où elle se trouve, et recommencer. Chaque coupe divise l'encadrement par deux." },
    ],
  },

  // -------------------------------------------------------------------------------------
  boite4: {
    accroche: [
      "Une balle est lancée vers le ciel depuis la main, à 2 m du sol. Elle monte, ralentit, s'arrête un instant, puis retombe dans la main 3 s plus tard.",
      "Sa hauteur est une fonction du temps : h(t) = 2 + 15t − 5t², t en secondes, h en mètres.",
      "À quel instant cesse-t-elle de monter ?",
    ],
    figure: atelier({ mode: "variations", profil: 1 }, { alt: "La courbe de la hauteur de la balle, de 0 à 3 s, et une glissière pour le temps." }),
    pari: {
      reponses: [
        { id: "a", texte: "Au bout de 3 s, quand elle revient dans la main" },
        { id: "b", texte: "Au bout de 1,5 s, au milieu du vol" },
        { id: "c", texte: "Tout de suite : dès qu'elle quitte la main, elle ralentit" },
      ],
      bonne: "b",
      relectures: {
        a: "À 3 s, elle est déjà redescendue : h(3) = 2, la hauteur du départ. Elle a cessé de monter bien avant, au milieu du vol : en t = 1,5, à 13,25 m. Le vol est symétrique.",
        b: "Oui. La courbe monte jusqu'en t = 1,5, où h = 13,25 m, puis descend. En 1,5, la fonction passe de croissante à décroissante : c'est son maximum.",
        c: "Elle ralentit dès le départ, mais elle monte encore : h(0,5) = 8,25, h(1) = 12. Ralentir n'est pas descendre. Elle cesse de monter en t = 1,5, à 13,25 m.",
      },
    },
    gestes: [
      {
        bouton: "Suivre la balle",
        figure: atelier({ mode: "variations", profil: 1 }, { alt: "La courbe de la hauteur de la balle ; la glissière fait avancer le temps, le point suit la courbe." }),
        texte: "Traîne t de 0 à 3. Jusqu'à 1,5 s, quand t grandit, h grandit : h est croissante sur [0 ; 1,5], l'intervalle des nombres de 0 à 1,5, bornes comprises. Après, h diminue : décroissante sur [1,5 ; 3]. Entre les deux, le sommet : 13,25 m en t = 1,5, le maximum.",
      },
      {
        bouton: "Le tableau de flèches",
        figure: atelier({ mode: "variations", profil: 1 }, { reglages: [LE_TABLEAU], alt: "La courbe de la balle, et sous elle, à choisir, son tableau de variations : deux flèches." }),
        texte: "Choisis « avec flèches ». Une ligne pour t : 0, 1,5 et 3. Une ligne pour h : une flèche qui monte de 2 à 13,25, une qui redescend à 2. Les colonnes tombent sous la courbe. Tout le vol tient en deux flèches.",
      },
      {
        bouton: "Une randonnée racontée",
        figure: atelier({ mode: "variations", profil: 2, fleches: 1 }, { alt: "Le profil d'une randonnée sur 8 km, et son tableau de variations : trois flèches." }),
        texte: "Une randonnée : 900 m au départ, un sommet à 1 200 m au km 3, un lac à 800 m au km 5, 1 100 m à l'arrivée. Trois flèches : ça monte, ça descend, ça remonte. Le tableau ne dit rien de la forêt, et tout des montées.",
      },
    ],
    aRefaire: "Sur une carte de randonnée, ou dans une appli de vélo, trouve le profil d'un parcours : l'altitude kilomètre par kilomètre. Repère les sommets et les creux, puis résume le parcours en un tableau de flèches. Montre seulement le tableau : peut-on deviner où l'on souffre ?",
    defis: [
      {
        type: "atelier",
        consigne: "Lâche la glissière à l'instant où la balle cesse de monter.",
        figure: atelier({ mode: "variations", profil: 1 }, { objectif: { corps: "x", mode: "arreter", mesure: { cle: "sens", min: 0, max: 0 } }, alt: "La courbe de la hauteur de la balle et la glissière du temps." }),
        reussi: "Oui : en t = 1,5 s. Avant, la fonction est croissante ; après, décroissante. Son maximum est h(1,5) = 13,25 m.",
        rate: "Cherche le point le plus haut de la courbe, puis redescends jusqu'à la glissière.",
      },
      {
        type: "nombre",
        consigne: "Quel est le maximum de la fonction h, c'est-à-dire la plus grande hauteur atteinte par la balle ?",
        attendu: 13.25,
        unite: "m",
        reussi: "Oui : 13,25 m, atteint en t = 1,5 s. Le maximum est une valeur de h ; l'instant où il est atteint est une valeur de t.",
        rate: "Lis la hauteur du sommet de la courbe, sur l'axe vertical, ou calcule h(1,5).",
        indices: {
          "1.5": "1,5, c'est l'instant du sommet, une valeur de t. On demande la hauteur : h(1,5) = 2 + 22,5 − 11,25.",
          "11.25": "11,25 m, c'est ce que la balle gagne au-dessus de la main. Elle part de 2 m : h(1,5) = 2 + 22,5 − 11,25.",
          "15": "15, c'est le nombre devant t dans la recette. Le sommet se lit sur la courbe : h(1,5) = 2 + 22,5 − 11,25.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Sur la randonnée, f(0) = 900 et f(8) = 1 100 : on arrive plus haut qu'on est parti. La fonction est-elle croissante de 0 à 8 ?",
        figure: atelier({ mode: "variations", profil: 2 }, { alt: "Le profil de la randonnée, de 0 à 8 km, et la glissière des kilomètres." }),
        reponses: [
          { id: "a", texte: "Oui, puisque f(8) est plus grand que f(0)" },
          { id: "b", texte: "Non : elle descend entre le km 3 et le km 5" },
          { id: "c", texte: "Oui, sauf au sommet" },
        ],
        bonne: "b",
        relectures: {
          a: "Comparer le départ et l'arrivée ne suffit pas : entre le km 3 et le km 5, l'altitude passe de 1 200 à 800 m. Croissante veut dire : ça monte partout sur l'intervalle, à chaque pas.",
          b: "Oui. Croissante sur [0 ; 8] voudrait dire que ça monte partout. Or f(3) = 1 200 et f(5) = 800. Elle est croissante sur [0 ; 3], décroissante sur [3 ; 5], croissante sur [5 ; 8].",
          c: "Ce n'est pas qu'un instant : de 3 à 5, elle descend de 400 m. Croissante voudrait dire que ça monte partout, à chaque pas. Il faut trois flèches pour la raconter.",
        },
      },
    ],
    mots: [
      { mot: "Croissante, décroissante", texte: "Croissante sur un intervalle, comme [0 ; 1,5], de 0 à 1,5 bornes comprises : quand x grandit, f(x) grandit, la courbe monte vers la droite. Décroissante : f(x) diminue, la courbe descend." },
      { mot: "Le maximum", texte: "La plus grande valeur de f(x) sur l'intervalle. Pour la balle, 13,25 m, atteint en t = 1,5. Le minimum est la plus petite." },
      { mot: "Le tableau de variations", texte: "La courbe résumée en flèches : les valeurs de x où elle change de sens, une flèche qui monte ou qui descend entre elles, et les valeurs aux bouts." },
    ],
  },

  // -------------------------------------------------------------------------------------
  boite5: {
    accroche: [
      "Un carré de côté x a pour aire x². Un rectangle d'aire 1 et de largeur x a pour longueur 1/x.",
      "Rétrécis le carré : son aire fond. Rétrécis la largeur du rectangle : il faut l'allonger pour garder l'aire 1.",
      "Quand la largeur devient minuscule, que devient la longueur du rectangle ?",
    ],
    figure: atelier({ mode: "portrait", machine: 4 }, { depart: 1, alt: "Le repère de la fonction inverse, de −4 à 4. Le point (x ; 1/x) et, ombré, le rectangle d'aire 1 qu'il dessine avec les axes." }),
    pari: {
      reponses: [
        { id: "a", texte: "Elle devient minuscule elle aussi" },
        { id: "b", texte: "Elle s'approche de 1, l'aire" },
        { id: "c", texte: "Elle devient immense" },
      ],
      bonne: "c",
      relectures: {
        a: "Largeur fois longueur doit faire 1 : si la largeur rapetisse, la longueur grandit. Largeur 0,1, longueur 10 ; largeur 0,01, longueur 100. La courbe de 1/x s'envole près de zéro.",
        b: "L'aire reste 1, mais la longueur, non : largeur 0,1, longueur 10 ; largeur 0,01, longueur 100. Plus la largeur est petite, plus la longueur est grande, sans limite.",
        c: "Oui. Largeur 0,5, longueur 2 ; 0,1, longueur 10 ; 0,01, longueur 100. 1/x grandit sans fin quand x s'approche de 0. Et pour x = 0, aucun rectangle : 1/0 n'existe pas.",
      },
    },
    gestes: [
      {
        bouton: "Le bol du carré",
        figure: atelier({ mode: "portrait", machine: 2, courbe: 1 }, { alt: "La parabole de x², de −3 à 3, et une glissière pour x." }),
        texte: "La fonction carré : son portrait est une parabole, un bol posé sur l'origine. Elle est décroissante quand x va de −3 à 0, croissante de 0 à 3. Le bol est symétrique : (−2)² = 2² = 4. Aucun point sous l'axe : un carré n'est jamais négatif.",
      },
      {
        bouton: "Le rectangle d'aire 1",
        figure: atelier({ mode: "portrait", machine: 4 }, { depart: 2, alt: "Le repère de 1/x ; chaque x lâché laisse son point, et le rectangle d'aire 1 suit le curseur." }),
        texte: "Traîne x : le point (x ; 1/x) est le coin d'un rectangle d'aire 1. Pour x = 2, 2 × 0,5 = 1 ; pour x = 0,25, 0,25 × 4 = 1. Les rectangles changent de forme, jamais d'aire. Pose les points : une hyperbole apparaît.",
      },
      {
        bouton: "Tout près de zéro",
        figure: atelier({ mode: "portrait", machine: 4, courbe: 1 }, { depart: 0.5, alt: "La courbe entière de 1/x : deux branches qui frôlent les axes." }),
        texte: "Près de 0, la courbe s'envole : 1/0,01 = 100. En x = 0, rien : on ne divise pas par 0. Au loin, elle frôle l'axe sans le toucher : 1/x n'est jamais 0. Deux branches, et la fonction décroît sur chacune.",
      },
    ],
    aRefaire: "Avec des ciseaux, découpe dans une feuille à carreaux des rectangles de 12 carreaux : 1 × 12, 2 × 6, 3 × 4, 4 × 3, 6 × 2 et 12 × 1. Pose-les tous dans le même coin de la table : leurs coins opposés dessinent une courbe. C'est une hyperbole, celle de 12/x.",
    defis: [
      {
        type: "atelier",
        consigne: "Trouve la largeur x d'un rectangle d'aire 1 dont la longueur est 4, et lâche la glissière dessus.",
        figure: atelier({ mode: "portrait", machine: 4 }, { depart: 1, objectif: { corps: "x", mode: "arreter", mesure: { cle: "image", min: 4, max: 4 } }, alt: "Le repère de 1/x, le rectangle d'aire 1 et la glissière." }),
        reussi: "Oui : x = 0,25, car 0,25 × 4 = 1. L'image de 0,25 par la fonction inverse est 4.",
        rate: "Plus la largeur est petite, plus la longueur est grande : approche-toi de 0, du côté positif.",
      },
      {
        type: "nombre",
        consigne: "Un rectangle d'aire 1 m² est large de 0,1 m. Quelle est sa longueur, en mètres ?",
        attendu: 10,
        unite: "m",
        reussi: "Oui : 1/0,1 = 10, et 0,1 × 10 = 1.",
        rate: "Largeur fois longueur fait 1 : la longueur est 1/0,1.",
        indices: {
          "0.1": "0,1, c'est la largeur. Largeur fois longueur fait 1 : la longueur est 1/0,1 = 10.",
          "0.9": "Ce n'est pas une soustraction : largeur fois longueur fait 1. 0,1 × 10 = 1.",
          "1": "1, c'est l'aire. La longueur est 1/0,1 = 10, car 0,1 × 10 = 1.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Quel nombre a pour image 0 par la fonction inverse, f(x) = 1/x ?",
        figure: atelier({ mode: "portrait", machine: 4, courbe: 1 }, { depart: 2, alt: "La courbe de 1/x et la glissière de x." }),
        reponses: [
          { id: "a", texte: "0" },
          { id: "b", texte: "Un nombre immense" },
          { id: "c", texte: "Aucun" },
        ],
        bonne: "c",
        relectures: {
          a: "1/0 n'existe pas : on ne divise pas par 0. Et 1/x n'est jamais 0 : un quotient n'est nul que si son numérateur l'est, et ici c'est 1. La courbe frôle l'axe sans le toucher.",
          b: "Un nombre immense donne une image minuscule : 1/1 000 000 = 0,000 001, pas 0. Plus x est grand, plus 1/x s'approche de 0, sans jamais l'atteindre. 0 n'a aucun antécédent.",
          c: "Oui. 1/x ne vaut jamais 0 : il faudrait que 1 soit nul. La courbe s'approche de l'axe des abscisses sans jamais le toucher. 0 n'a aucun antécédent par la fonction inverse.",
        },
      },
    ],
    mots: [
      { mot: "La fonction carré", texte: "f(x) = x². Sa courbe est une parabole, un bol posé sur l'origine : décroissante jusqu'à 0, croissante après, jamais sous l'axe des abscisses." },
      { mot: "La fonction inverse", texte: "f(x) = 1/x, pour tout x sauf 0. Sa courbe est une hyperbole : deux branches qui frôlent les axes sans les toucher. Décroissante sur chaque branche." },
      { mot: "Une valeur interdite", texte: "Un nombre qui n'a pas d'image : 0 pour la fonction inverse, car on ne divise pas par 0." },
    ],
  },

  // -------------------------------------------------------------------------------------
  boite6: {
    accroche: [
      "Un cube de côté x a pour volume x³. Un carré d'aire x a pour côté √x.",
      "Pour x = 4 : un volume de 64, un côté de 2. Pour x = 0,25 : un volume de 0,015 625, un côté de 0,5.",
      "Entre x², x³ et √x, laquelle est devant quand x est entre 0 et 1 ?",
    ],
    figure: atelier({ mode: "course" }, { depart: 0.5, alt: "Un repère de 0 à 2 et trois courbes : √x, x² et x³. Une glissière choisit x ; un point s'allume sur chaque courbe." }),
    pari: {
      reponses: [
        { id: "a", texte: "√x" },
        { id: "b", texte: "x³, la plus grande puissance" },
        { id: "c", texte: "x², au milieu" },
      ],
      bonne: "a",
      relectures: {
        a: "Oui. Pour x = 0,5 : √x ≈ 0,71, x² = 0,25, x³ = 0,125. Multiplier par un nombre plus petit que 1 fait rapetisser : plus l'exposant est grand, plus on rapetisse. Après 1, l'ordre s'inverse.",
        b: "C'est vrai après 1, pas avant : 0,5³ = 0,125, plus petit que 0,5² = 0,25. Multiplier par 0,5 divise par deux. Entre 0 et 1, x³ est derrière, et √x devant, avec 0,71.",
        c: "x² est au milieu, mais pas devant : 0,5² = 0,25, alors que √0,5 ≈ 0,71. Entre 0 et 1, √x est devant, x³ derrière. Passé 1, le cube prend la tête.",
      },
    },
    gestes: [
      {
        bouton: "La course après 1",
        figure: atelier({ mode: "course" }, { depart: 0.5, alt: "Les trois courbes, √x, x² et x³, et la glissière de x." }),
        texte: "Traîne x. Entre 0 et 1, √x est devant, puis x², puis x³. En x = 1, les trois valent 1. Après, l'ordre s'inverse : en x = 2, x³ = 8, x² = 4, √x ≈ 1,41. Partir vite ne dit rien de l'arrivée.",
      },
      {
        bouton: "Le cube, d'un bout à l'autre",
        figure: atelier({ mode: "portrait", machine: 5, courbe: 1 }, { depart: 1, alt: "La courbe de x³, de −2 à 2, qui traverse l'origine en s'aplatissant." }),
        texte: "La fonction cube est croissante partout. Elle passe du négatif au positif : (−2)³ = −8, 2³ = 8. Près de 0, sa courbe s'aplatit et traverse l'axe : 0,5³ = 0,125. Chaque nombre a un seul antécédent par le cube : −8 n'a que −2.",
      },
      {
        bouton: "Une racine qui part de zéro",
        figure: atelier({ mode: "portrait", machine: 6, courbe: 1 }, { depart: 4, alt: "La courbe de √x, de −1 à 9 : rien avant 0, puis une courbe qui monte de moins en moins vite." }),
        texte: "La racine carrée part de l'origine et monte de moins en moins vite : √1 = 1, √4 = 2, √9 = 3. Pour x négatif, rien : aucun carré n'est négatif, donc pas de côté. La courbe s'arrête net en 0.",
      },
      {
        // Le 23/12/2026 (PROCHAINE-TRANCHE.md partie D) : le réglage « machine » offert à l'élève, pour que
        // le tableau de valeurs se recalcule d'une fonction à l'autre (garder, dans le monde des fonctions).
        // x² en premier : un réglage part de sa première valeur. Pas la machine sans recette ; pas 2x + 1
        // non plus : un réglage du moule a quatre valeurs au plus, on garde les quatre fonctions de référence.
        bouton: "Une fonction, deux visages",
        figure: atelier({ mode: "portrait", machine: 2, courbe: 1 }, { depart: 1, reglages: [LA_FONCTION(["x²", 2], ["x³", 5], ["1/x", 4], ["√x", 6])], alt: "La courbe d'une fonction de référence à choisir, x², x³, 1/x ou √x, son tableau de valeurs, et la glissière de x." }),
        texte: "Lâche x en −2, en 0 et en 2 sur x² : le tableau garde les trois lignes. Passe à x³ : les mêmes x, mais l'image de −2 devient négative, (−2)³ = −8. Passe à 1/x : la ligne de 0 n'a plus d'image, on ne divise pas par 0. Le tableau change avec la fonction, les x restent.",
      },
    ],
    aRefaire: "Sur une feuille à carreaux, dessine des carrés de 1, 4, 9 et 16 carreaux : quel est leur côté ? Dessine ensuite un carré de côté 1,5 : son aire n'est pas un nombre entier de carreaux. Place les points (aire ; côté) : la courbe de √x apparaît.",
    defis: [
      {
        type: "atelier",
        consigne: "Lâche la glissière là où les trois coureurs sont à égalité, ailleurs qu'au départ.",
        figure: atelier({ mode: "course" }, { depart: 0.5, objectif: { corps: "x", mode: "arreter", mesure: [{ cle: "ecart", max: 0 }, { cle: "x", min: 0.5 }] }, alt: "Les trois courbes, √x, x² et x³, et la glissière de x." }),
        reussi: "Oui : en x = 1, car 1² = 1³ = √1 = 1. Avant 1, √x est devant ; après, x³.",
        rate: "Cherche le point où les trois courbes se rejoignent, après l'origine.",
      },
      {
        type: "nombre",
        consigne: "Un cube a un volume de 27 cm³. Quelle est la longueur de son côté, en cm ?",
        attendu: 3,
        unite: "cm",
        reussi: "Oui : 3 × 3 × 3 = 27. 3 est l'antécédent de 27 par la fonction cube.",
        rate: "Cherche le nombre qui, multiplié trois fois par lui-même, donne 27.",
        indices: {
          "9": "27 ÷ 3 = 9, mais le volume n'est pas trois fois le côté : 9 × 9 × 9 = 729. Il faut 3 × 3 × 3 = 27.",
          "5.2": "√27 ≈ 5,2, c'est le côté d'un carré d'aire 27. Pour un cube, on cherche c × c × c = 27 : c = 3.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Que vaut √(−4) ?",
        figure: atelier({ mode: "portrait", machine: 6, courbe: 1 }, { depart: 4, alt: "La courbe de √x, de −1 à 9, et la glissière de x." }),
        reponses: [
          { id: "a", texte: "−2" },
          { id: "b", texte: "2" },
          { id: "c", texte: "Rien : −4 n'a pas de racine carrée" },
        ],
        bonne: "c",
        relectures: {
          a: "(−2)² = 4, pas −4 : un carré n'est jamais négatif. Aucun nombre n'a −4 pour carré, donc √(−4) n'existe pas. La courbe de √x s'arrête net en 0.",
          b: "2² = 4, pas −4. √x est le nombre positif dont le carré vaut x : aucun carré ne vaut −4. La fonction racine n'est définie que pour x ≥ 0.",
          c: "Oui. Un carré n'est jamais négatif : aucun nombre n'a −4 pour carré, et √(−4) n'existe pas. La racine carrée n'est définie que pour x ≥ 0 ; sa courbe part de l'origine.",
        },
      },
    ],
    mots: [
      { mot: "La fonction cube", texte: "f(x) = x³. Croissante partout, négative pour x négatif, positive pour x positif. Sa courbe s'aplatit en traversant l'origine." },
      { mot: "La fonction racine carrée", texte: "f(x) = √x, définie pour x ≥ 0 : le nombre positif dont le carré vaut x. Sa courbe part de l'origine et monte de moins en moins vite." },
      { mot: "Avant 1, après 1", texte: "Entre 0 et 1, √x > x > x² > x³. Après 1, l'ordre s'inverse : x³ > x² > x > √x. En 0 et en 1, tous sont égaux." },
    ],
  },

  // -------------------------------------------------------------------------------------
  boite7: {
    accroche: [
      "Trace la courbe de x² sur une feuille, puis plie la feuille le long de l'axe vertical : la courbe tombe exactement sur elle-même.",
      "Celle de x³, non. Mais fais-la tourner d'un demi-tour autour de l'origine : elle se remet en place.",
      "Et la courbe de x² + x : quel geste la remet en place ?",
    ],
    figure: atelier({ mode: "miroir", reflet: 4 }, { depart: 1, reglages: [LE_PLI], alt: "La courbe de x² + x, de −3 à 3, un point sur elle, et un réglage pour plier la feuille ou la faire tourner d'un demi-tour." }),
    pari: {
      reponses: [
        { id: "a", texte: "Le pli, comme x², puisqu'il y a un x²" },
        { id: "b", texte: "Le demi-tour, comme x³" },
        { id: "c", texte: "Aucun des deux" },
      ],
      bonne: "c",
      relectures: {
        a: "Le x en plus décale tout : f(1) = 2 mais f(−1) = 0. Pliée, la courbe tombe à côté. Pour un pli exact, il faut f(−x) = f(x) pour tous les x, et ici ce n'est vrai qu'en 0.",
        b: "Pour un demi-tour exact, il faut f(−x) = −f(x) : or f(1) = 2 et f(−1) = 0, pas −2. Ni pli ni demi-tour : x² + x n'est ni paire ni impaire, comme la plupart des fonctions.",
        c: "Oui. f(1) = 2 et f(−1) = 0 : ni égaux, ni opposés. Ni le pli ni le demi-tour ne la remettent en place : x² + x n'est ni paire ni impaire. C'est le cas de la plupart des fonctions.",
      },
    },
    gestes: [
      {
        bouton: "Plier le long de l'axe",
        figure: atelier({ mode: "miroir", reflet: 1 }, { depart: 2, reglages: [LE_PLI], alt: "La courbe de x², et un réglage qui la plie le long de l'axe vertical, en pointillés orange : son reflet tombe exactement sur elle." }),
        texte: "Avec le pli, le point (2 ; 4) va en (−2 ; 4), qui est sur la courbe : (−2)² = 4. Pour tous les x, f(−x) = f(x). La fonction carré est paire : sa courbe est symétrique par rapport à l'axe vertical.",
      },
      {
        bouton: "Un demi-tour autour de O",
        figure: atelier({ mode: "miroir", reflet: 2, pli: 2 }, { depart: 1, reglages: [LES_COURBES(["x³", 2], ["1/x", 3])], alt: "La courbe de x³ et son image par un demi-tour autour de l'origine, qui retombe sur elle." }),
        texte: "Le demi-tour envoie (1 ; 1) en (−1 ; −1), qui est sur la courbe de x³ : (−1)³ = −1. Pour tous les x, f(−x) = −f(x) : la fonction est impaire, sa courbe symétrique par rapport à l'origine. Essaie 1/x : impaire aussi.",
      },
      {
        bouton: "Le calcul qui remplace le dessin",
        figure: atelier({ mode: "miroir", reflet: 4 }, { depart: 1, reglages: [LE_PLI], alt: "La courbe de x² + x ; sans pli, le point de la courbe en −x est marqué en gris." }),
        texte: "Pas besoin de dessin : calcule f(−x). Pour x² + x, f(−x) = x² − x. Ce n'est ni f(x), ni −f(x) : ni paire, ni impaire. Pour x³, f(−x) = −x³ = −f(x) : impaire. Le calcul dit d'avance s'il y a un miroir.",
      },
    ],
    aRefaire: "Plie une feuille en deux et rouvre-la. D'un côté du pli, trace une demi-courbe au feutre bien encré, puis replie et appuie fort : elle se décalque de l'autre côté. Tu as fabriqué la courbe d'une fonction paire. Et pour une impaire, quel geste faudrait-il ?",
    defis: [
      {
        type: "atelier",
        consigne: "Le demi-tour est choisi. Trouve, parmi ces trois courbes, celle qui se remet exactement en place.",
        figure: atelier({ mode: "miroir", reflet: 1, pli: 2 }, { depart: 2, reglages: [LES_COURBES(["x²", 1], ["x² + x", 4], ["1/x", 3])], objectif: { corps: "x", mesure: { cle: "coincide", min: 1 } }, alt: "Une courbe à choisir et son image par un demi-tour autour de l'origine, en tirets orange." }),
        reussi: "Oui : 1/x. Le demi-tour envoie (2 ; 0,5) en (−2 ; −0,5), qui est sur la courbe. 1/(−x) = −1/x : la fonction inverse est impaire.",
        rate: "Change de courbe, et regarde si le reflet en tirets retombe exactement sur la courbe.",
      },
      {
        type: "nombre",
        consigne: "Une fonction f est paire, et f(3) = 7. Que vaut f(−3) ?",
        attendu: 7,
        signe: true,
        reussi: "Oui : paire veut dire f(−x) = f(x), donc f(−3) = f(3) = 7. Le point (−3 ; 7) est le reflet de (3 ; 7).",
        rate: "Paire : la courbe est symétrique par rapport à l'axe vertical.",
        indices: {
          "-7": "−7, ce serait pour une fonction impaire, f(−x) = −f(x). Paire : f(−x) = f(x), donc 7.",
          "-3": "−3, c'est l'entrée. On demande son image : pour une fonction paire, la même que celle de 3.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. g(x) = x³ − 4x. On calcule g(2) = 0 et g(−2) = 0 : égaux. g est-elle paire ?",
        figure: atelier({ mode: "miroir", reflet: 5 }, { depart: 2, reglages: [LE_PLI], alt: "La courbe de x³ − 4x, de −3 à 3, et le réglage du pli." }),
        reponses: [
          { id: "a", texte: "Oui : g(−2) = g(2)" },
          { id: "b", texte: "Non : il faudrait g(−x) = g(x) pour tous les x" },
          { id: "c", texte: "On ne peut rien dire sans dessin" },
        ],
        bonne: "b",
        relectures: {
          a: "Une égalité ne suffit pas : il faut g(−x) = g(x) pour tous les x. Or g(1) = −3 et g(−1) = 3. Et g(−x) = −x³ + 4x = −g(x) : g est impaire, pas paire.",
          b: "Oui. g(1) = −3 et g(−1) = 3 : pas égaux. Le calcul tranche : g(−x) = −x³ + 4x = −g(x). g est impaire. En 2, g vaut 0, et 0 est son propre opposé : d'où g(2) = g(−2).",
          c: "Le calcul suffit, sans dessin : g(−x) = (−x)³ − 4 × (−x) = −x³ + 4x = −g(x). g est impaire. g(2) = g(−2) parce que les deux valent 0.",
        },
      },
    ],
    mots: [
      { mot: "Une fonction paire", texte: "f(−x) = f(x) pour tous les x. Sa courbe est symétrique par rapport à l'axe vertical : la plier la remet en place. x² est paire." },
      { mot: "Une fonction impaire", texte: "f(−x) = −f(x) pour tous les x. Sa courbe est symétrique par rapport à l'origine : un demi-tour la remet en place. x³ et 1/x sont impaires." },
      { mot: "Ni l'une ni l'autre", texte: "Le cas de la plupart des fonctions : x² + x, 2x + 1. Une seule égalité f(−a) = f(a) ne prouve rien : il la faut pour tous les x." },
    ],
  },

  // -------------------------------------------------------------------------------------
  boite8: {
    accroche: [
      "Quand (x − 2)(x + 3) est-il négatif ? Développer n'aide pas : x² + x − 6 ne dit pas son signe.",
      "Mais chaque parenthèse ne change de signe qu'une fois : x − 2 en 2, x + 3 en −3.",
      "Pour quels x le produit est-il négatif ?",
    ],
    figure: atelier({ mode: "signes", ecriture: 1 }, { alt: "Un tableau de signes à remplir : une ligne pour x, une pour x − 2, une pour x + 3, une pour le produit. Une glissière choisit x." }),
    pari: {
      reponses: [
        { id: "a", texte: "Quand x est négatif" },
        { id: "b", texte: "Entre −3 et 2" },
        { id: "c", texte: "Jamais : un produit de parenthèses est positif" },
      ],
      bonne: "b",
      relectures: {
        a: "Pour x = −5, (−7) × (−2) = 14 : positif, alors que x est négatif. Et pour x = 1, (−1) × 4 = −4 : négatif, alors que x est positif. Le produit est négatif entre −3 et 2.",
        b: "Oui. Entre −3 et 2, x − 2 est négatif et x + 3 positif : le produit est négatif. Avant −3, les deux sont négatifs ; après 2, les deux sont positifs : le produit est positif.",
        c: "Pour x = 0, (0 − 2)(0 + 3) = −6 : négatif. Un produit est négatif quand ses deux facteurs ont des signes contraires, ici entre −3 et 2.",
      },
    },
    gestes: [
      {
        bouton: "Une parenthèse, un signe",
        figure: atelier({ mode: "signes", ecriture: 1 }, { depart: 3, alt: "Le tableau de signes de (x − 2)(x + 3) ; chaque x lâché remplit la colonne où il tombe." }),
        texte: "x − 2 est négatif avant 2, nul en 2, positif après. x + 3 change de signe en −3. Lâche la glissière dans chaque morceau : la ligne de chaque parenthèse se remplit de plus et de moins, avec un 0 là où elle s'annule.",
      },
      {
        bouton: "La règle des signes, colonne par colonne",
        figure: atelier({ mode: "signes", ecriture: 1 }, { depart: -5, alt: "Le tableau de signes de (x − 2)(x + 3), et la glissière de x." }),
        texte: "Multiplie les signes, colonne par colonne : avant −3, plus ; entre −3 et 2, moins ; après 2, plus. Négatif sans les bords, où il est nul : ]−3 ; 2[, les crochets tournés vers l'extérieur excluent −3 et 2. Négatif ou nul : [−3 ; 2], les crochets fermés les prennent.",
      },
      {
        bouton: "La double barre",
        figure: atelier({ mode: "signes" }, { depart: -3, reglages: [L_ECRITURE], alt: "Le tableau de signes du produit (x − 2)(x + 3), et un réglage pour passer au quotient (x − 2)/(x + 3), avec sa double barre en −3." }),
        texte: "Choisis le quotient (x − 2)/(x + 3). Mêmes signes, même règle. Mais en −3, le dénominateur est nul, et on ne divise pas par 0 : le quotient n'existe pas, ni positif, ni négatif, ni nul. Le tableau porte une double barre : −3 est une valeur interdite.",
      },
    ],
    aRefaire: "Écris sur des bouts de papier les nombres entiers de −5 à 5. Pour chacun, calcule (x − 2)(x + 3) et range-le dans le tas « positif », « négatif » ou « nul ». Les négatifs se suivent-ils ? Recommence avec (x − 1)(x + 1), en devinant d'abord où seront les négatifs.",
    defis: [
      {
        type: "atelier",
        consigne: "Remplis tout le tableau : lâche la glissière dans chacun des trois morceaux, et sur chacune des deux valeurs où une parenthèse s'annule.",
        figure: atelier({ mode: "signes", ecriture: 1 }, { objectif: { corps: "x", mesure: { cle: "cases", min: 5 } }, alt: "Le tableau de signes de (x − 2)(x + 3), à remplir, et la glissière de x." }),
        reussi: "Oui : plus, 0, moins, 0, plus. Le produit est négatif entre −3 et 2, nul en −3 et en 2, positif ailleurs.",
        rate: "Il manque une case : as-tu lâché la glissière exactement sur −3 et sur 2 ?",
      },
      {
        type: "nombre",
        consigne: "Combien de nombres entiers x rendent (x − 2)(x + 3) strictement négatif ?",
        attendu: 4,
        reussi: "Oui : −2, −1, 0 et 1, les entiers strictement entre −3 et 2. En −3 et en 2, le produit est nul, pas négatif.",
        rate: "Le produit est négatif entre −3 et 2 : compte les entiers entre les deux, sans les bouts.",
        indices: {
          "6": "−3 et 2 annulent le produit : 0 n'est pas strictement négatif. Restent −2, −1, 0 et 1.",
          "5": "Compte sans les bouts : −2, −1, 0, 1. En −3 et en 2, le produit vaut 0.",
          "3": "N'oublie pas 0 : (0 − 2)(0 + 3) = −6, négatif. −2, −1, 0 et 1.",
        },
      },
      {
        type: "choix",
        consigne: "Le piège. Pour quels x a-t-on (x − 2)/(x + 3) ≤ 0 ?",
        figure: atelier({ mode: "signes", ecriture: 2 }, { alt: "Le tableau de signes du quotient (x − 2)/(x + 3), et la glissière de x." }),
        reponses: [
          { id: "a", texte: "[−3 ; 2]" },
          { id: "b", texte: "]−3 ; 2]" },
          { id: "c", texte: "]−3 ; 2[" },
        ],
        bonne: "b",
        relectures: {
          a: "En −3, le quotient n'existe pas : on ne divise pas par 0. −3 est exclu, le crochet se tourne vers l'extérieur. En 2, il vaut 0, et 0 ≤ 0 : 2 est inclus. ]−3 ; 2].",
          b: "Oui. Entre −3 et 2, le quotient est négatif. En 2, il vaut 0 : inclus, car on demande ≤ 0, crochet fermé. En −3, la double barre : valeur interdite, exclue, crochet tourné vers l'extérieur. ]−3 ; 2].",
          c: "En 2, le quotient vaut 0/5 = 0, et l'inéquation demande ≤ 0 : 2 est une solution, le crochet se ferme sur lui. Seul −3, la valeur interdite, est exclu : ]−3 ; 2].",
        },
      },
    ],
    mots: [
      { mot: "Le signe de ax + b", texte: "Une fonction affine change de signe une seule fois, là où elle s'annule, en x = −b/a. x − 2 change en 2, x + 3 en −3." },
      { mot: "Le tableau de signes", texte: "Une ligne par facteur, une colonne par intervalle. On y écrit les signes, puis la règle des signes donne celui du produit ou du quotient, colonne par colonne." },
      { mot: "La valeur interdite", texte: "Le nombre qui annule un dénominateur. Le tableau la marque d'une double barre : le quotient n'y existe pas. La réponse l'exclut, crochet tourné vers l'extérieur : ]−3 ; 2]." },
    ],
  },

  // -------------------------------------------------------------------------------------
  boite9: {
    accroche: [
      "Une voiture freine sur route mouillée : à 50 km/h, elle s'arrête en 25 m ; à 100 km/h, en 100 m.",
      "Deux modèles collent à ces deux mesures : la droite d = 1,5v − 50, et le carré d = v² ÷ 100.",
      "Lequel croire pour prévoir l'arrêt à 130 km/h ?",
    ],
    figure: atelier({ mode: "modele", modele: 1, releves: 2 }, { reglages: [{ ...LE_MODELE, valeurs: [{ nom: "la droite", valeur: 1 }, { nom: "le carré", valeur: 3 }] }], alt: "Un repère : la vitesse en km/h, la distance de freinage en m. Deux relevés marqués d'un carré, un modèle à choisir, une glissière pour la vitesse." }),
    pari: {
      reponses: [
        { id: "a", texte: "Le carré : la droite dit qu'à 20 km/h, on s'arrête en −20 m" },
        { id: "b", texte: "La droite : plus simple, et elle colle aussi" },
        { id: "c", texte: "Peu importe : à 130 km/h, ils disent la même chose" },
      ],
      bonne: "a",
      relectures: {
        a: "Oui. Une distance négative n'a pas de sens : la droite ne vaut rien aux petites vitesses. Le carré donne 0 m à 0 km/h, et une mesure à 70 km/h, 49 m, le confirme : 70² ÷ 100 = 49.",
        b: "Elle colle aux deux mesures, mais à 20 km/h elle annonce −20 m, et à 70 km/h, 55 m, quand on mesure 49. Deux points ne suffisent pas pour choisir : il faut une troisième mesure, et du bon sens.",
        c: "À 130 km/h, la droite annonce 145 m, le carré 169 m : 24 m d'écart, de quoi heurter l'obstacle. Une troisième mesure tranche : à 70 km/h, 49 m, comme le carré.",
      },
    },
    gestes: [
      {
        bouton: "Deux relevés, deux modèles",
        figure: atelier({ mode: "modele", modele: 1, releves: 2 }, { depart: 60, reglages: [{ ...LE_MODELE, valeurs: [{ nom: "la droite", valeur: 1 }, { nom: "le carré", valeur: 3 }] }], alt: "Les deux relevés, et le modèle à choisir : la droite ou le carré." }),
        texte: "Deux relevés : (50 ; 25) et (100 ; 100). Choisis la droite, puis le carré : les deux passent par les deux points. Mais traîne la vitesse vers 0 : la droite plonge sous l'axe. Une distance négative : ce modèle ne raconte plus rien.",
      },
      {
        bouton: "Un relevé de plus tranche",
        figure: atelier({ mode: "modele", modele: 1, releves: 4 }, { depart: 70, reglages: [LE_MODELE], alt: "Quatre relevés, et trois modèles à essayer : la droite, la proportion, le carré." }),
        texte: "Quatre relevés, dont 30 km/h, 9 m, et 70 km/h, 49 m. La droite n'en touche que deux, la proportion un seul. Le carré colle aux quatre : d = v² ÷ 100. Deux fois plus vite, quatre fois plus loin.",
      },
      {
        bouton: "Faire parler le modèle",
        figure: atelier({ mode: "modele", modele: 3, releves: 4 }, { depart: 100, alt: "Le modèle du carré et les quatre relevés ; au-delà de 100 km/h, une zone grise où rien n'a été mesuré." }),
        texte: "Traîne la vitesse jusqu'à 130 : 130² ÷ 100 = 169 m. Au-delà de 100 km/h, la zone grise : rien n'y a été mesuré. Si près des relevés, 169 m est une prévision plausible, à vérifier. Plus on s'éloigne, moins elle vaut : à 300 km/h, ou sur route verglacée, il faudrait de nouvelles mesures.",
      },
    ],
    aRefaire: "Avec une règle, colle des repères de ruban adhésif sur un mur, tous les 25 cm. Lâche une balle de 50 cm, de 1 m, puis de 1,5 m, et filme le rebond au ralenti pour lire sa hauteur. Place les points, cherche la fonction qui colle, prévois le rebond pour 2 m, et vérifie.",
    defis: [
      {
        type: "atelier",
        consigne: "Choisis le modèle qui colle aux quatre relevés.",
        figure: atelier({ mode: "modele", modele: 1, releves: 4 }, { depart: 70, reglages: [LE_MODELE], objectif: { corps: "x", mesure: { cle: "colle", min: 4 } }, alt: "Quatre relevés de freinage et trois modèles à essayer." }),
        reussi: "Oui : le carré, d = v² ÷ 100. 30² ÷ 100 = 9 et 70² ÷ 100 = 49 : il passe par les quatre relevés.",
        rate: "Essaie chaque modèle, et compte les relevés que sa courbe touche : ils deviennent verts.",
      },
      {
        type: "atelier",
        consigne: "Avec le modèle du carré, trouve la plus grande vitesse qui permet de s'arrêter en 50 m au plus, et lâche la glissière dessus.",
        figure: atelier({ mode: "modele", modele: 3, releves: 4 }, { objectif: { corps: "x", mode: "arreter", mesure: { cle: "distance", min: 45, max: 50 } }, alt: "Le modèle du carré, les quatre relevés et la glissière de la vitesse." }),
        reussi: "Oui : 70 km/h, arrêt en 49 m. Le calcul précise : v² = 5 000, v ≈ 71 km/h. À 75 km/h, il faudrait déjà plus de 56 m.",
        rate: "Pars de 50 m sur l'axe vertical, rejoins la courbe, puis redescends jusqu'à la glissière, sans dépasser.",
      },
      {
        type: "choix",
        consigne: "Le piège. Le modèle du carré colle aux relevés, de 30 à 100 km/h. À 250 km/h, il annonce 625 m. Peut-on s'y fier ?",
        figure: atelier({ mode: "modele", modele: 3, releves: 4 }, { depart: 100, alt: "Le modèle du carré ; au-delà des relevés, une zone grise où rien n'a été mesuré." }),
        reponses: [
          { id: "a", texte: "Oui : il colle aux quatre relevés" },
          { id: "b", texte: "Non : si loin des relevés, plus rien ne le garantit" },
          { id: "c", texte: "Oui, si la route est mouillée" },
        ],
        bonne: "b",
        relectures: {
          a: "Coller aux relevés prouve qu'il marche là où l'on a mesuré, de 30 à 100 km/h. À 130, sa prévision restait à vérifier ; à 250, bien plus loin, les freins chauffent, les pneus glissent autrement : plus rien ne le garantit.",
          b: "Oui. Un modèle est fiable là où on l'a vérifié. Juste au-delà, il prévoit, à vérifier ; loin au-delà, il ne garantit plus rien : à 250 km/h, freins, pneus et air changent la donne. La courbe raconte, elle ne prouve pas.",
          c: "La route mouillée est une condition, mais pas la seule : on n'a rien mesuré au-delà de 100 km/h, et 250 en est très loin. Là, le modèle ne garantit plus rien : il faut de nouvelles mesures.",
        },
      },
    ],
    mots: [
      { mot: "Modéliser", texte: "Choisir une fonction qui colle aux mesures, puis la faire parler : prévoir, calculer ce qu'on n'a pas mesuré." },
      { mot: "Le domaine de validité", texte: "Là où le modèle a été vérifié : de 30 à 100 km/h, sur route mouillée. Juste au-delà, comme à 130 km/h, il donne une prévision à vérifier ; loin au-delà, il ne garantit plus rien." },
      { mot: "Deux fois plus vite, quatre fois plus loin", texte: "Quand d = v² ÷ 100, doubler la vitesse multiplie la distance par 2² = 4 : 25 m à 50 km/h, 100 m à 100 km/h." },
    ],
  },
};
