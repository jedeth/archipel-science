/*
  LE PARCOURS DE LA 6e EN PHYSIQUE-CHIMIE
  =======================================
  Le dixième parcours écrit (15 décembre 2026, au matin), sur le modèle de
  cinquieme-physique-chimie.js. En 6e, la physique-chimie n'est pas une matière : elle est une part
  des sciences et technologie, le thème « Matière, mouvement, énergie, information ». Le programme
  en vigueur en 6e en 2026-2027 est celui du cycle 3 (BO n° 31 du 30 juillet 2020, modifié par le
  BO n° 25 du 22 juin 2023), relu ce matin-là dans sa version d'accompagnement (Orléans-Tours) :
  il range ses attendus en deux colonnes, « fin de cours moyen » et « fin de sixième ». Le
  parcours suit la seconde. Le nouveau programme (BO n° 24 du 11 juin 2026) n'entre en 6e qu'à la
  rentrée 2027 : il faudra le relire alors.

  CE QUE LE PARCOURS PROMET : « notions », les notions de la colonne « fin de sixième » que la carte
  connaît, et celles du cours moyen que la 6e reprend pour aller plus loin : les états de la matière
  et les paliers des changements d'état ; la masse et le volume, deux liquides qui se superposent ;
  trier des matériaux par leur conductivité ; séparer, saturer ; la composition de l'air et les gaz
  à effet de serre ; une transformation chimique qui change de couleur ou fait des bulles ; décrire
  un mouvement et calculer une vitesse ; les ombres, les saisons, le système solaire ; les formes
  de l'énergie ; le circuit à une boucle.

  Trois étapes servent sans que leur notion soit promise : vite1 (les comprimés effervescents,
  pour le gaz qui se forme, pas pour ce qui accélère la réaction), chaud5 (la cuillère brûlante,
  pour la conduction de la chaleur d'un matériau à l'autre), chute1 avant chute2.

  CE QUE LA CARTE N'AVAIT PAS : le jour, l'année et les mouvements de la Terre (rotation sur
  elle-même, révolution autour du Soleil) ; trier les matériaux, et ce qu'ils deviennent dans la
  nature ; les pictogrammes de danger et les produits ménagers ; les ressources en énergie,
  renouvelables ou non ; des signaux pour transmettre une information. Cinq notions neuves, nées le
  même matin avec leurs étapes, au bout de leur île : ciel14 « Un tour, un jour »
  (rotation-revolution), tri15 « Ce que l'aimant attrape » (proprietes-des-materiaux), chou12
  « Les losanges rouges » (pictogrammes-de-danger), chaud16 « Ce qui ne s'épuise pas »
  (ressources-energie), tambour8 « Trois courts, trois longs » (signaux-information).

  Logique pure : des listes, et c'est tout.
*/
export const SIXIEME_PHYSIQUE_CHIMIE = {
  cle: "sixieme-physique-chimie",
  nom: "La 6e, en physique-chimie",
  classe: "6e",
  champ: "physique-chimie",
  disciplines: ["physique", "chimie"],
  notions: [
    // États et constitution de la matière
    "etats-de-la-matiere", "conservation-masse-etat", "paliers-changement-d-etat",
    "masse-volumique-chimie", "masse-volumique", "proprietes-des-materiaux", "conducteurs-isolants",
    "decanter-filtrer", "solubilite-saturation", "composition-de-l-air", "effet-de-serre",
    "indicateur-colore", "pictogrammes-de-danger",
    // Différents types de mouvement
    "relativite-du-mouvement", "vitesse-positions",
    // La lumière, la Terre et le Soleil
    "lumiere-droite", "rotation-revolution", "saisons", "systeme-solaire-echelle",
    // L'énergie et l'électricité
    "formes-conversions-energie", "ressources-energie", "circuit-ferme",
    // Signal et information
    "signaux-information",
  ],
  chapitres: [
    {
      titre: "Fondre, bouillir : les paliers",
      programme: "Propriétés de la matière : les états solide, liquide et gaz, la masse qui se conserve quand l'état change ; mesurer des températures de changement d'état, relever la température au cours du temps et repérer les paliers",
      etapes: ["tri1", "tri2", "chaud3"],
      histoire: "En 1761, à Glasgow, Joseph Black chauffe de la glace : tant qu'elle fond, le thermomètre reste à 0 °C. La chaleur ne sert plus à monter, elle sert à fondre. Il l'appelle chaleur latente, la chaleur cachée.",
      refs: ["L'Âge de glace (Scrat et son gland, pris dans un bloc qui ne fond jamais)"],
    },
    {
      titre: "Masse et volume",
      programme: "Masse et volume : comparer les masses de corps de même volume, et réciproquement ; la proportionnalité entre masse et volume d'un corps homogène ; prévoir la position de deux couches de liquides non miscibles superposées ; convertir des unités de masse et de volume",
      etapes: ["tri6", "air5"],
      histoire: "En 1795, la Révolution définit le kilogramme : la masse d'un décimètre cube d'eau, un litre. Un cube de 10 cm de côté d'huile, lui, ne pèse que 920 grammes : voilà pourquoi l'huile flotte.",
      refs: ["Pirates des Caraïbes (le coffre qui flotte, l'ancre qui coule)"],
    },
    {
      titre: "Trier les matériaux",
      programme: "Propriétés de la matière : comparer et trier des matériaux selon leurs propriétés physiques, la conductivité thermique ou électrique, la capacité à interagir avec un aimant ; la durée de décomposition de quelques matériaux dans la nature",
      etapes: ["tri15", "circuit2", "chaud5"],
      histoire: "En 1729, Stephen Gray fait passer l'électricité d'un tube de verre frotté jusqu'au bout d'une ficelle de chanvre longue de plus de 200 mètres, pendue à des fils de soie. La soie arrête l'électricité, le chanvre la conduit.",
      refs: ["Iron Man (l'armure, un métal qui conduit le courant et la chaleur)"],
    },
    {
      titre: "Séparer, saturer",
      programme: "Mélanges : séparer les constituants d'un mélange, décanter, filtrer, séparer deux liquides non miscibles ; observer la saturation d'un solide dans l'eau et en rendre compte avec des nombres",
      etapes: ["tri4", "tri8"],
      histoire: "Sur les salines de Guérande, les paludiers laissent le soleil évaporer l'eau de mer, qui porte environ 35 grammes de sel par litre. Quand l'eau ne peut plus en garder, le sel se dépose : c'est la fleur de sel.",
      refs: ["Le Monde de Nemo (la mer, salée, où Marin cherche son fils)"],
    },
    {
      titre: "L'air, un mélange de gaz",
      programme: "Mélanges : rechercher et exploiter des informations sur la composition de l'air ; citer des gaz qui contribuent à l'effet de serre",
      etapes: ["tri11", "chaud15"],
      histoire: "En 1777, Antoine Lavoisier montre que l'air n'est pas un seul corps : une part entretient les flammes et la vie, le dioxygène, et une autre les éteint, le diazote. On mesure aujourd'hui 21 % de l'un et 78 % de l'autre.",
      refs: ["Avatar (sur Pandora, l'air n'est pas celui de la Terre : les humains y portent un masque)"],
    },
    {
      titre: "Ça change de couleur, ça fait des bulles",
      programme: "Mélanges : réaliser un mélange où les changements observés s'interprètent par une transformation chimique, un changement de couleur, la production d'un gaz",
      etapes: ["chou1", "vite1"],
      histoire: "En 1767, à Leeds, Joseph Priestley suspend un bol d'eau au-dessus d'une cuve de bière qui fermente : l'eau prend le gaz et se met à pétiller. En 1783, Johann Jacob Schweppe vend la première eau gazeuse en bouteille.",
      refs: ["Harry Potter (les potions de Rogue, qui changent de couleur et bouillonnent)"],
    },
    {
      titre: "Les produits de la maison, en sécurité",
      programme: "Mélanges : les contraintes de sécurité des produits ménagers et leurs conséquences sur l'environnement ; associer les pictogrammes de sécurité aux dangers et aux risques qu'ils annoncent",
      etapes: ["chou12"],
      histoire: "En 1789, dans une usine du village de Javel, près de Paris, on fabrique une eau qui blanchit le linge, d'après les travaux de Claude-Louis Berthollet sur le chlore. Le village est devenu un quartier de Paris ; l'eau de Javel a gardé son nom.",
      refs: ["Ratatouille (dans la cuisine de Gusteau, chaque flacon a sa place et son étiquette)"],
    },
    {
      titre: "Décrire un mouvement, calculer une vitesse",
      programme: "Mouvements : décrire un mouvement par rapport à un observateur ; calculer la vitesse d'un mouvement uniforme à partir de la distance parcourue et de la durée ; reconnaître une vitesse constante ou variable ; convertir des unités de distance et de durée",
      etapes: ["chute1", "chute2"],
      histoire: "En 1829, au concours de Rainhill, la locomotive Rocket de George Stephenson atteint près de 47 km/h. On craignait alors qu'à cette vitesse, les voyageurs ne puissent plus respirer.",
      refs: ["Sonic (le hérisson bleu, qui court plus vite que tout le monde)"],
    },
    {
      titre: "Le jour, l'année, les saisons",
      programme: "Lumière ; mouvements : les ombres et la lumière en ligne droite ; associer le jour à la rotation de la Terre autour de l'axe des pôles, l'année à sa révolution autour du Soleil ; les saisons, l'inclinaison du Soleil et la durée du jour ; la révolution des planètes, les durées converties",
      etapes: ["rayon1", "ciel14", "ciel3", "ciel4"],
      histoire: "Vers 240 av. J.-C., Ératosthène compare l'ombre d'un bâton à Syène et à Alexandrie, le même jour à midi : un écart de 7,2 degrés, un cinquantième de tour. Il en tire le tour de la Terre, environ 40 000 km.",
      refs: ["Le Petit Prince (sur son astéroïde, si petit qu'il voit le soleil se coucher plusieurs fois par jour)"],
    },
    {
      titre: "Les formes de l'énergie et ses ressources",
      programme: "Conversions d'énergie : identifier les formes d'énergie, de pesanteur, cinétique, chimique, thermique, électrique, nucléaire, lumineuse ; la chaîne énergétique ; les ressources en énergie, renouvelables ou non à l'échelle d'une vie, et leurs conséquences sur l'environnement",
      etapes: ["chaud14", "chaud16"],
      histoire: "En 1839, Edmond Becquerel, 19 ans, éclaire deux plaques plongées dans un liquide : un courant apparaît. C'est l'effet photovoltaïque, la lumière changée en énergie électrique, plus d'un siècle avant les premiers panneaux solaires.",
      refs: ["Retour vers le futur (la DeLorean, qui réclame 1,21 gigawatt pour voyager dans le temps)"],
    },
    {
      titre: "Le circuit à une boucle",
      programme: "Électricité : réaliser un circuit à une boucle, la boucle fermée ; intervertir les composants ; un convertisseur, moteur ou cellule photovoltaïque ; le schéma normalisé ; les règles de sécurité électrique",
      etapes: ["circuit1"],
      histoire: "En 1800, Alessandro Volta empile des disques de zinc, de cuivre et de carton mouillé d'eau salée : la première pile, qui donne un courant tant que la boucle reste fermée. Le volt porte son nom.",
      refs: ["Pokémon (Pikachu lance l'électricité sans fil ; un vrai courant, lui, a besoin d'une boucle)"],
    },
    {
      titre: "Des signaux pour transmettre",
      programme: "Transmission de l'information : identifier des signaux de natures différentes, sonore, lumineux, électrique ; citer des applications où un signal transmet une information",
      etapes: ["tambour8"],
      histoire: "En 1794, Claude Chappe relie Paris à Lille par une ligne de tours, chacune portant des bras articulés qu'on lit à la longue-vue depuis la suivante. Le 15 août, la nouvelle d'une victoire, à plus de 200 km, arrive à Paris le jour même.",
      refs: ["Titanic (le paquebot lance par radio ses appels au secours, la nuit du naufrage)"],
    },
  ],
  routes: [
    { entre: ["tri6", "parts9"], phrase: "Un litre d'eau pèse 1 kg, soit 1,00 kg ; un litre d'huile, 0,92 kg. 0,92 < 1,00 : à volume égal, l'huile est plus légère, elle flotte sur l'eau." },
    { entre: ["ciel4", "geants11"], phrase: "En un an, autour du Soleil, la Terre parcourt environ 940 millions de kilomètres : 940 000 000 km, presque un milliard." },
  ],
};
