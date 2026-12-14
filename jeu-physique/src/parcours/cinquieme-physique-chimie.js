/*
  LE PARCOURS DE LA 5e EN PHYSIQUE-CHIMIE
  =======================================
  Le huitième parcours écrit (14 décembre 2026, la nuit), sur le modèle de
  quatrieme-physique-chimie.js. Le programme de physique-chimie du cycle 4 (BO n° 31 du 30 juillet
  2020) n'a pas de repères annuels officiels. Comme pour la 4e et la 3e, le partage suit l'outil de
  planification du cycle 4 de l'académie de Bordeaux (2020), relu ce jour-là, colonne « 5e » : une
  proposition que chaque professeur adapte.

  CE QUE LE PARCOURS PROMET : « notions », les notions de la colonne « 5e » que la carte connaît :
  les mélanges et la solubilité, les états de la matière et leurs changements, le corps pur, une
  première transformation chimique et le pH, la Terre, la Lune et le Soleil, décrire un mouvement,
  les formes de l'énergie et ses transferts, les premiers circuits, la lumière en ligne droite et le
  son qui a besoin d'un milieu. La plupart sont du cycle 3, que la 5e reprend pour aller plus loin.

  CE QUE LA CARTE N'AVAIT PAS : les éclipses ; les actions de contact et les actions à distance (la
  5e en parle sans le mot « force ») ; voir un objet, source primaire ou objet diffusant. Les trois
  notions sont nées la même nuit, avec leurs étapes : ciel13 « L'ombre de la Lune », pousser12
  « Sans toucher », rayon15 « Voir dans le noir ».

  Logique pure : des listes, et c'est tout.
*/
export const CINQUIEME_PHYSIQUE_CHIMIE = {
  cle: "cinquieme-physique-chimie",
  nom: "La 5e, en physique-chimie",
  classe: "5e",
  champ: "physique-chimie",
  disciplines: ["physique", "chimie"],
  notions: [
    // Organisation et transformations de la matière
    "dissolution", "decanter-filtrer", "chromatographie", "solubilite-saturation", "corps-pur-melange",
    "etats-de-la-matiere", "conservation-masse-etat", "paliers-changement-d-etat",
    "indicateur-colore", "acide-ou-basique", "ph", "facteurs-cinetiques",
    // Mouvement et interactions
    "phases-de-la-lune", "eclipses", "saisons", "systeme-solaire-echelle",
    "relativite-du-mouvement", "vitesse-positions", "actions-contact-distance",
    // L'énergie, ses transferts et ses conversions
    "formes-conversions-energie", "conduction-convection-rayonnement", "equilibre-thermique",
    "circuit-ferme", "conducteurs-isolants", "serie-derivation",
    // Des signaux pour observer et communiquer
    "lumiere-droite", "sources-objets-diffusants", "son-milieu",
  ],
  chapitres: [
    {
      titre: "Mélanges et corps purs",
      programme: "Organisation et transformations de la matière : caractériser des mélanges, la miscibilité, la solubilité d'un solide, séparer les constituants d'un mélange ; le corps pur",
      etapes: ["tri3", "tri4", "tri5", "tri8", "tri14"],
      histoire: "En 1906, le botaniste russe Mikhaïl Tswett fait couler un extrait de feuilles dans une colonne de craie : les pigments se séparent en bandes de couleurs. Il appelle sa méthode chromatographie, « écrire avec la couleur ».",
      refs: ["Les Experts (au labo, on sépare l'encre d'une lettre pour trouver le stylo)"],
    },
    {
      titre: "Les états de la matière",
      programme: "Organisation et transformations de la matière : les états solide, liquide et gaz, les changements d'état, la température de changement d'état d'un corps pur, la conservation de la masse ; une première idée des particules",
      etapes: ["tri1", "tri2", "chaud3"],
      histoire: "En 1742, l'astronome suédois Anders Celsius propose une échelle de température en cent degrés : 0 pour l'eau qui bout, 100 pour la glace qui fond. Après sa mort, on l'a retournée.",
      refs: ["La Reine des neiges (Elsa gèle tout ce qu'elle touche, et la glace ne fond pas en plein été)"],
    },
    {
      titre: "Une première transformation chimique",
      programme: "Organisation et transformations de la matière : reconnaître une transformation chimique, qui forme de nouvelles espèces, d'un mélange ou d'un changement d'état ; l'acide ou basique d'une solution, la mesure du pH",
      etapes: ["vite1", "chou1", "chou2", "chou3"],
      histoire: "En 1664, Robert Boyle remarque que le sirop de violette rougit avec les acides et verdit avec les bases : l'un des premiers indicateurs colorés, pour trier sans goûter.",
      refs: ["Charlie et la chocolaterie (le chewing-gum qui fait virer Violette au bleu)"],
    },
    {
      titre: "La Terre, la Lune et le Soleil",
      programme: "Mouvement et interactions : le système Terre-Lune-Soleil, les phases de la Lune, les éclipses, les saisons ; le système solaire et ses distances, l'unité astronomique",
      etapes: ["ciel2", "ciel13", "ciel3", "ciel4"],
      histoire: "Vers 270 av. J.-C., Aristarque de Samos mesure l'angle entre le Soleil et la Lune à moitié éclairée : il en déduit que le Soleil est environ vingt fois plus loin que la Lune. C'est environ 400 fois, mais l'idée était juste : le Soleil est immense.",
      refs: ["Tintin, On a marché sur la Lune (la Terre vue de la Lune a, elle aussi, ses phases)"],
    },
    {
      titre: "Décrire un mouvement, agir sur lui",
      programme: "Mouvement et interactions : caractériser un mouvement, rectiligne ou circulaire, uniforme ou dont la vitesse varie ; la vitesse comme la distance parcourue divisée par la durée ; les actions de contact et à distance, qui modifient un mouvement",
      etapes: ["chute1", "chute2", "pousser12"],
      histoire: "En 1632, Galilée enferme, en pensée, un passager dans la cabine d'un navire : poissons, mouches et gouttes s'y comportent pareil, que le bateau soit à quai ou file à vitesse constante. Le mouvement dépend de celui qui le regarde.",
      refs: ["Cars (Flash McQueen sur l'ovale : un mouvement circulaire, à vitesse presque constante)"],
    },
    {
      titre: "Les formes de l'énergie",
      programme: "L'énergie, ses transferts et ses conversions : les formes de l'énergie (thermique, électrique, lumineuse), ses sources, ses transferts et ses conversions ; un rayonnement absorbé élève la température",
      etapes: ["chaud14", "chaud5", "chaud4"],
      histoire: "En 1798, le comte Rumford surveille le forage des canons à Munich : l'eau qui refroidit le foret finit par bouillir, au bout de deux heures et demie, sans le moindre feu. Le mouvement devient de la chaleur.",
      refs: ["Wall-E (le petit robot qui recharge sa batterie au soleil)"],
    },
    {
      titre: "Les premiers circuits",
      programme: "L'énergie, ses transferts et ses conversions : réaliser un circuit qui répond à un cahier des charges simple, la boucle fermée, les conducteurs et les isolants, les dipôles en série et en dérivation",
      etapes: ["circuit1", "circuit2", "circuit3"],
      histoire: "En octobre 1879, Thomas Edison fait briller une lampe dont le filament est un fil de coton carbonisé : elle tient treize heures et demie. Quelques mois plus tard, un filament de bambou dure des centaines d'heures.",
      refs: ["Stranger Things (les guirlandes de Noël de Joyce, qui s'allument une à une)"],
    },
    {
      titre: "La lumière et le son se propagent",
      programme: "Des signaux pour observer et communiquer : les sources primaires et les objets diffusants, les conditions pour voir un objet ; la propagation rectiligne de la lumière, le modèle du rayon lumineux ; le son a besoin d'un milieu pour se propager",
      etapes: ["rayon15", "rayon1", "v4"],
      histoire: "Vers 1015, au Caire, Ibn al-Haytham écrit son Livre de l'optique : avec une chambre noire, il montre que la lumière va des objets jusqu'à l'œil, en ligne droite.",
      refs: ["Star Wars (les sabres laser, qui s'arrêtent net à un mètre : une vraie lumière continue tout droit)"],
    },
  ],
  routes: [
    { entre: ["chute2", "recette2"], phrase: "Un vélo à vitesse constante fait 6 km en 20 minutes, 12 km en 40 : la distance est proportionnelle à la durée, 0,3 km par minute, 18 km/h." },
    { entre: ["ciel4", "recette3"], phrase: "Le Soleil est à 150 millions de kilomètres de la Terre, une unité astronomique ; Neptune à environ 30 unités, 4,5 milliards de kilomètres." },
  ],
};
