/*
  LE PARCOURS DE LA 4e EN PHYSIQUE-CHIMIE
  =======================================
  Le quatrième parcours écrit (14 décembre 2026), le deuxième du collège, sur le modèle de
  quatrieme-maths.js. Le programme de physique-chimie du cycle 4 (BO n° 31 du 30 juillet 2020)
  s'applique en 4e en 2026-2027 ; il n'a pas de repères annuels officiels. Le partage entre la
  5e, la 4e et la 3e suit l'outil de planification du cycle 4 de l'académie de Bordeaux (2020),
  colonne « 4e » : une proposition parmi d'autres, que chaque professeur adapte. Jérôme peut
  donc déplacer un chapitre sans que rien ne casse, tant que les notions promises restent
  touchées.

  CE QUE LE PARCOURS PROMET : « notions », les notions de la colonne « 4e » que la carte connaît.
  Un talon y figurait, les tests du dioxygène, du dioxyde de carbone et de l'eau (tests-chimiques),
  compté comme un trou (trousDuParcours) ; le même jour, il a reçu son étape, tri12 : le parcours
  n'a plus de trou.

  UNE ÉTAPE DU LYCÉE, ET UNE SEULE : « Ce qui entre ressort » (circuit12). La carte range les lois
  des nœuds et des mailles en seconde, parce que le programme de seconde les reprend ; celui de
  4e les demande déjà, sous le nom de lois d'additivité des tensions et des intensités.

  LES NOTIONS DE 4e QUE LA CARTE N'AVAIT PAS (audit du 14 décembre 2026), comblées le même jour par
  trois étapes neuves du collège : les formes d'énergie et leurs conversions, avec le dispositif
  qui rejette du dioxyde de carbone (chaud14, « Le téléphone qui chauffe »), l'année-lumière comme
  unité de distance (ciel12, « Une année de chemin »), les tests caractéristiques (tri12,
  « Démasquer un gaz »).

  Logique pure : des listes, et c'est tout.
*/
export const QUATRIEME_PHYSIQUE_CHIMIE = {
  cle: "quatrieme-physique-chimie",
  nom: "La 4e, en physique-chimie",
  classe: "4e",
  champ: "physique-chimie",
  disciplines: ["physique", "chimie"],
  notions: [
    // Organisation et transformations de la matière
    "masse-volumique", "masse-volumique-chimie", "solubilite-saturation",
    "composition-de-l-air", "tests-chimiques",
    "atomes-et-molecules", "formule-brute", "classification-periodique",
    "equation-de-reaction", "conservation-de-la-masse", "combustion", "combustion-equation",
    "systeme-solaire-echelle", "vitesse-de-la-lumiere", "vitesse-lumiere-finie", "annee-lumiere",
    // Mouvement et interactions
    "vitesse-positions", "force-vecteur", "poids-masse", "action-reaction",
    // L'énergie, ses transferts et ses conversions
    "formes-conversions-energie", "conduction-convection-rayonnement", "puissance", "puissance-energie-electrique",
    "serie-derivation", "intensite", "tension", "loi-des-noeuds-mailles", "loi-d-ohm",
    // Des signaux pour observer et communiquer
    "lumiere-droite", "son-vibration", "son-milieu", "echo-sonar",
  ],
  chapitres: [
    {
      titre: "Mélanges et masse volumique",
      programme: "Organisation et transformations de la matière : mélanges et solubilité, la masse volumique et la relation m = ρ × V",
      etapes: ["tri3", "tri8", "tri6", "air5"],
      histoire: "Vers 250 av. J.-C., selon Vitruve, Archimède doit dire si la couronne du roi Hiéron est en or pur. Un bloc d'or de même masse déplace moins d'eau que la couronne : elle est moins dense que l'or, l'orfèvre y a mêlé de l'argent.",
      refs: ["Titanic (l'iceberg : la glace, moins dense que l'eau de mer, flotte avec neuf dixièmes sous la surface)"],
    },
    {
      titre: "L'air et ses gaz",
      programme: "Organisation et transformations de la matière : la composition de l'air, les tests du dioxygène, du dioxyde de carbone et de l'eau",
      etapes: ["tri11", "tri12"],
      histoire: "Le 1er août 1774, Joseph Priestley chauffe de l'oxyde de mercure avec une loupe et recueille un gaz où une bougie brûle avec une flamme éclatante. C'est le dioxygène, un cinquième de l'air ; Lavoisier lui donnera son nom quelques années plus tard.",
      refs: ["Apollo 13 (le filtre à dioxyde de carbone bricolé avec du carton, des sacs et du ruban adhésif)"],
    },
    {
      titre: "Atomes et molécules",
      programme: "Organisation et transformations de la matière : les atomes et leurs symboles dans la classification périodique, les formules des molécules (O₂, H₂O, CO₂, CH₄)",
      etapes: ["x1", "tableau3", "c1"],
      histoire: "En 1808, John Dalton dessine les atomes comme des petites boules, une par élément, chacune avec son symbole. Il dessine l'eau comme une boule d'hydrogène collée à une boule d'oxygène, HO : il se trompait d'un atome, l'eau est H₂O.",
      refs: ["Big Hero 6 (les microbots : des millions de petites briques identiques qui s'assemblent en n'importe quoi)"],
    },
    {
      titre: "Les transformations chimiques",
      programme: "Organisation et transformations de la matière : reconnaître une transformation chimique, la décrire par une équation de réaction, la conservation de la masse, les combustions",
      etapes: ["c2", "tri10", "rouille5", "c3", "x8"],
      histoire: "En 1789, dans son Traité élémentaire de chimie, Lavoisier écrit : « rien ne se crée, ni dans les opérations de l'art, ni dans celles de la nature ». Il pèse tout, avant et après chaque réaction, et la masse ne change jamais.",
      refs: ["Fullmetal Alchemist (l'échange équivalent : pour obtenir quelque chose, il faut donner autant, comme les atomes d'une réaction)"],
    },
    {
      titre: "L'Univers et la lumière",
      programme: "Organisation et transformations de la matière : décrire l'organisation de la matière dans l'Univers ; des signaux : la vitesse de la lumière, l'année-lumière",
      etapes: ["ciel4", "rayon8", "ciel8", "ciel12"],
      histoire: "En 1676, Ole Rømer remarque que les éclipses de Io, la lune de Jupiter, prennent jusqu'à 22 minutes de retard quand la Terre s'éloigne : la lumière met du temps à venir. En 1838, Bessel mesure la distance d'une étoile, 61 du Cygne : une dizaine d'années-lumière.",
      refs: ["Star Trek (la distorsion : aller plus vite que la lumière, ce que la physique interdit)"],
    },
    {
      titre: "Le mouvement et la vitesse",
      programme: "Mouvement et interactions : caractériser un mouvement, la vitesse (direction, sens et valeur), la relation v = d ÷ t",
      etapes: ["chute1", "chute2", "recette7"],
      histoire: "En 1878, en Californie, Eadweard Muybridge aligne 12 appareils photo le long d'une piste. Un cheval au galop les déclenche l'un après l'autre : image par image, on voit enfin que ses quatre sabots quittent le sol en même temps.",
      refs: ["Flash (le plus rapide des héros : une vitesse a une valeur, mais aussi une direction et un sens)", "Usain Bolt (100 m en 9,58 s en 2009 : 10,4 m/s de moyenne)"],
    },
    {
      titre: "Les forces et le poids",
      programme: "Mouvement et interactions : modéliser une action par une force, le poids et la relation P = m × g",
      etapes: ["pousser2", "pousser3", "pousser5"],
      histoire: "Le 2 août 1971, sur la Lune, l'astronaute David Scott lâche un marteau et une plume : ils touchent le sol ensemble. Là-haut, g vaut 1,6 N/kg : un astronaute de 80 kg y pèse 128 N, six fois moins que sur Terre, et garde sa masse de 80 kg.",
      refs: ["Tintin, On a marché sur la Lune (des bonds de géant : le poids six fois plus faible, la masse la même)"],
    },
    {
      titre: "L'énergie et la puissance",
      programme: "L'énergie, ses transferts et ses conversions : les formes d'énergie, les transferts thermiques, la relation E = P × t",
      etapes: ["chaud5", "circuit7", "chaud14"],
      histoire: "Le 4 septembre 1882, à New York, la centrale de Pearl Street, construite par Edison, brûle du charbon pour faire tourner des dynamos : elle allume 400 lampes chez 82 clients. Chaleur, mouvement, électricité, lumière : la première chaîne d'énergie vendue à domicile.",
      refs: ["Wall-E (le petit robot recharge ses batteries au soleil : lumière, électricité, mouvement)"],
    },
    {
      titre: "Les circuits électriques",
      programme: "L'énergie, ses transferts et ses conversions : réaliser des circuits, exploiter les lois de l'électricité (intensité, tension, additivité, résistance)",
      etapes: ["circuit3", "circuit4", "circuit5", "circuit12", "circuit6"],
      histoire: "En 1827, Georg Ohm publie sa loi : doubler la tension double l'intensité, et le rapport des deux mesure la résistance du fil. Ses collègues allemands la reçoivent froidement ; en 1841, la Royal Society de Londres lui remet sa médaille Copley.",
      refs: ["Stranger Things (Joyce et ses guirlandes : une ampoule par lettre, chacune s'allume seule)"],
    },
    {
      titre: "Le son et la lumière",
      programme: "Des signaux pour observer et communiquer : la propagation rectiligne de la lumière, la vibration et la propagation du son, sa vitesse",
      etapes: ["rayon1", "tambour1", "v4", "tambour6"],
      histoire: "En 1660, Robert Boyle enferme une montre qui fait tic-tac sous une cloche de verre et en pompe l'air : le tic-tac s'éteint peu à peu. Il laisse rentrer l'air, et le bruit revient. Le son a besoin de matière pour voyager ; la lumière, elle, traverse le vide.",
      refs: ["Le Monde de Dory (Bailey le béluga retrouve son chemin par écholocation : un cri, un écho)"],
    },
  ],
  routes: [
    { entre: ["pousser3", "recette4"], phrase: "P = m × g : le poids est proportionnel à la masse, et g est le coefficient. Sur Terre, 10 kg pèsent 98 N ; sur la Lune, environ 16 N." },
    { entre: ["tambour6", "balance2"], phrase: "L'écho revient 2 s après le cri : le son a fait l'aller et le retour. 2 × d = 340 × 2, donc la falaise est à 340 m." },
    { entre: ["circuit7", "geants3"], phrase: "Une centrale de 900 mégawatts : 900 × 10⁶ = 9 × 10⁸ watts. Les préfixes kilo, méga et giga cachent des puissances de dix." },
    { entre: ["tri6", "plein7"], phrase: "Un cornet de 5 cm de rayon et 12 cm de haut contient π × 25 × 12 ÷ 3, environ 314 cm³. Rempli d'huile, à 0,92 g/cm³, il pèse 289 g." },
    { entre: ["rouille5", "tri11"], phrase: "Le feu se nourrit du dioxygène, environ un cinquième de l'air. Le diazote, presque les quatre cinquièmes, ne brûle pas." },
    { entre: ["chute2", "recette7"], phrase: "Usain Bolt, 100 m en 9,58 s : 10,4 m/s en moyenne. Image par image, il va moins vite au départ qu'au milieu de la course." },
  ],
};
