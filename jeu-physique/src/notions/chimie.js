/*
  LES NOTIONS DE CHIMIE
  =====================
  Même forme que maths.js : [clé, nom, domaine, cycle, avant]. Domaines : vocabulaire.js,
  DOMAINES.chimie.
*/
export const CHIMIE = [
  // ---- La matière : états, mélanges, séparations
  ["etats-de-la-matiere", "Solide, liquide, gaz, et ce que font les grains", "matiere", "C3"],
  ["conservation-masse-etat", "La masse ne change pas quand l'état change : le glaçon ne pèse pas moins", "matiere", "C3", ["etats-de-la-matiere"]],
  ["dissolution", "Dissoudre n'est pas faire disparaître : où est passé le sucre ?", "matiere", "C3", ["etats-de-la-matiere"]],
  ["decanter-filtrer", "Décanter et filtrer : le café et le filtre", "matiere", "C3"],
  ["chromatographie", "La chromatographie : l'encre qui grimpe", "matiere", "C3", ["dissolution"]],
  ["masse-volumique-chimie", "La masse volumique : le verre à étages", "matiere", "C3", ["masse-volumique"]],
  ["distillation", "Faire bouillir pour trier : la distillation", "matiere", "C4", ["paliers-changement-d-etat", "dissolution"]],
  ["solubilite-saturation", "Trop, c'est trop : la saturation et la solubilité", "matiere", "C4", ["dissolution"]],
  ["concentration-en-masse", "La concentration en masse : sirop léger, sirop corsé", "matiere", "C4", ["dissolution", "grandeur-quotient"]],
  ["conservation-de-la-masse", "Rien ne se perd : la masse se conserve dans une transformation", "matiere", "C4", ["conservation-masse-etat"]],
  ["composition-de-l-air", "L'air n'est pas un seul gaz", "matiere", "C4", ["etats-de-la-matiere"]],
  ["corps-pur-melange", "Corps pur ou mélange : homogène, hétérogène", "matiere", "C4", ["etats-de-la-matiere"]],
  //   objet · 2de « corps purs et mélanges » (revu du cycle 4). Un talon jusqu'au 14/12/2026, venu de talons.js
  //   avec son étape (tri14) ; au cycle 4 (BO 2020) : « Identifier à partir de ressources documentaires les
  //   différents constituants d'un mélange », « mélanges homogènes et hétérogènes ».
  ["changement-d-etat-eau", "L'eau change d'état : la buée sous la casserole", "matiere", "C3", ["etats-de-la-matiere"]],
  ["proprietes-des-materiaux", "Trier les matériaux : ce qui conduit, ce que l'aimant attire, ce que la nature défait", "matiere", "C3", ["conducteurs-isolants"]],
  //   operation · cycle 3, colonne « fin de sixième » : trier des matériaux par leurs propriétés physiques
  //   (conductivité, aimant) ; leur durée de décomposition dans la nature. Ajoutée le 15/12/2026 avec tri15.

  // ---- L'atome et les éléments
  ["atome-presque-vide", "L'atome est presque vide, le noyau est minuscule", "atome", "C4", ["ordres-de-grandeur"]],
  ["numero-atomique", "Le numéro atomique : compter les protons", "atome", "C4", ["atome-presque-vide"]],
  ["classification-periodique", "Ranger les éléments comme un jeu de cartes : la classification", "atome", "C4", ["numero-atomique"]],
  ["elements-predits", "Les cases vides : prévoir des éléments jamais vus", "atome", "C4", ["classification-periodique"]],
  ["familles-d-elements", "Les familles : une colonne, un même caractère", "atome", "2de", ["classification-periodique"]],
  ["test-de-flamme", "La flamme qui signe : reconnaître un élément à sa couleur", "atome", "C4", ["classification-periodique", "spectres-de-raies"]],
  ["couches-electroniques", "Les couches d'électrons : les pelures de l'oignon", "atome", "2de", ["numero-atomique"]],
  ["regle-de-l-octet-ions", "La règle de l'octet et les ions", "atome", "2de", ["couches-electroniques"]],
  ["isotopes", "Les isotopes : les faux jumeaux", "atome", "2de", ["numero-atomique"]],
  ["electronegativite", "L'électronégativité et la liaison polarisée : qui tire le plus fort ?", "atome", "1re", ["familles-d-elements", "liaison-covalente"]],
  ["atomes-et-molecules", "Les atomes s'assemblent en molécules", "atome", "C4", ["atome-presque-vide"]],
  ["nombres-quantiques", "Les cases de l'électron : nombres quantiques n, l, m", "atome", "U1", ["niveaux-d-energie", "couches-electroniques"]],
  ["orbitales-atomiques", "L'électron n'a pas d'orbite : les orbitales", "atome", "U1", ["nombres-quantiques", "fonction-d-onde"]],
  ["regles-de-remplissage", "Remplir dans l'ordre : Klechkowski, Pauli, Hund", "atome", "U1", ["orbitales-atomiques"]],
  ["periodicite-expliquee", "Le tableau, expliqué", "atome", "U1", ["regles-de-remplissage", "classification-periodique"]],

  // ---- Les liaisons et les molécules
  ["liaison-covalente", "La liaison : deux atomes qui se tiennent par la main, les gants", "liaison", "C4", ["atomes-et-molecules"]],
  ["formule-brute", "Écrire la formule d'une molécule : H₂O, CH₄", "liaison", "C4", ["liaison-covalente"]],
  ["liaison-double-triple", "Une seule liaison ne suffit pas : doubles et triples", "liaison", "2de", ["liaison-covalente"]],
  ["liaison-ionique", "Le sel de table : la liaison ionique", "liaison", "2de", ["regle-de-l-octet-ions"]],
  ["liaison-ressort", "La liaison vibre comme un ressort", "liaison", "Tle", ["liaison-covalente", "periode-masse-ressort"]],
  ["geometrie-des-molecules", "La forme des molécules : répulsion des paires d'électrons", "liaison", "1re", ["liaison-covalente"]],
  ["orbitales-moleculaires", "Mettre en commun : orbitales liantes et antiliantes", "liaison", "U2", ["orbitales-atomiques"]],
  ["mesomerie-huckel", "Les électrons qui se promènent : mésomérie, Hückel, benzène", "liaison", "U3", ["orbitales-moleculaires"]],
  ["orbitales-frontieres", "Les orbitales qui décident : orbitales frontières et réactivité", "liaison", "U2", ["orbitales-moleculaires"]],
  ["conjugaison-couleur", "La couleur des carottes : conjugaison et absorption", "liaison", "U3", ["mesomerie-huckel", "niveaux-d-energie"]],
  ["schema-de-lewis", "Le schéma de Lewis : doublets liants et non liants", "liaison", "2de", ["couches-electroniques", "liaison-covalente"]],
  //   objet · 2de « modèle de Lewis, doublets liants et non liants » ; 1re « lacune électronique » ; talon jusqu'au 14 décembre 2026, son étape : carbone12

  // ---- Les transformations chimiques et leurs bilans
  ["electrolyse-de-l-eau", "Défaire l'eau avec une pile : des bulles dans l'eau", "reactions", "C4", ["formule-brute", "circuit-ferme"]],
  ["synthese-de-l-eau", "Deux gaz qui font de l'eau", "reactions", "C4", ["formule-brute"]],
  ["enquete-formule-eau", "H₂O ou HO ? L'enquête sur la formule de l'eau", "reactions", "2de", ["synthese-de-l-eau", "proportionnalite"]],
  ["equation-de-reaction", "L'équation de réaction : les atomes se réarrangent, aucun ne disparaît", "reactions", "C4", ["conservation-de-la-masse", "formule-brute"]],
  ["equilibrer-une-equation", "Équilibrer une équation : les bons nombres devant", "reactions", "C4", ["equation-de-reaction"]],
  ["combustion-equation", "La combustion en équation : ce que laisse la flamme", "reactions", "C4", ["equilibrer-une-equation", "combustion"]],
  ["combustion", "Le feu : la combustion", "reactions", "C4", ["composition-de-l-air"]],
  ["reactions-industrielles", "Des réactions qui nourrissent et qui propulsent : ammoniac, méthanol, fusées", "reactions", "2de", ["equilibrer-une-equation"]],
  ["photosynthese-bilan", "Ce que les plantes font en silence : le bilan de la photosynthèse", "reactions", "2de", ["equilibrer-une-equation"]],
  ["proportions-reaction", "La recette exacte : les proportions d'une réaction", "reactions", "2de", ["equilibrer-une-equation", "mole"]],
  ["reactif-limitant", "Le pain qui manque : le réactif limitant", "reactions", "2de", ["proportions-reaction"]],
  ["tableau-d-avancement", "Le carnet de bord : le tableau d'avancement", "reactions", "1re", ["reactif-limitant"]],

  // ---- Les quantités de matière
  ["compter-en-pesant", "Compter des objets trop petits en les pesant", "quantites", "C4", ["proportionnalite"]],
  ["mole", "Le paquet géant : la mole", "quantites", "2de", ["compter-en-pesant", "ecriture-scientifique"]],
  ["masse-molaire", "La masse molaire : le poids du paquet", "quantites", "2de", ["mole"]],
  ["concentration-molaire", "Paquets par litre : la concentration en quantité de matière", "quantites", "2de", ["mole", "concentration-en-masse"]],
  ["volume-molaire", "Le volume molaire d'un gaz", "quantites", "1re", ["mole", "thermique-gaz-parfait"]],
  ["titrage", "La goutte de trop : le titrage", "quantites", "1re", ["concentration-molaire", "proportions-reaction"]],
  ["dosage-par-la-couleur", "Doser par la couleur", "quantites", "2de", ["concentration-molaire"]],
  ["dilution", "Diluer : le facteur de dilution et la fiole jaugée", "quantites", "2de", ["concentration-en-masse"]],
  //   opération · 2de « préparation d'une solution par dissolution ou dilution, choix de la verrerie » ; talon jusqu'au 14 décembre 2026, son étape : tri13
  ["beer-lambert", "La couleur dosée : la loi de Beer-Lambert", "analyse", "1re", ["dosage-par-la-couleur", "fonction-lineaire"]],

  // ---- Les acides et les bases
  ["indicateur-colore", "La potion qui change de couleur : un indicateur coloré", "acides-bases", "C3"],
  ["acide-ou-basique", "Acide ou basique : trier la cuisine", "acides-bases", "C3", ["indicateur-colore"]],
  ["pictogrammes-de-danger", "Les pictogrammes de danger : lire l'étiquette, ne jamais mélanger", "acides-bases", "C3", ["acide-ou-basique"]],
  //   objet · cycle 3, colonne « fin de sixième » : les pictogrammes de sécurité, les produits ménagers et leurs
  //   dangers. Ajoutée le 15/12/2026 avec son étape (chou12).
  ["ph", "L'échelle de 0 à 14 : le pH", "acides-bases", "C4", ["acide-ou-basique"]],
  ["ions-h-ho", "Les ions H⁺ et HO⁻ : plus de H⁺, acide ; plus de HO⁻, basique", "acides-bases", "C4", ["ph"]],
  //   objet · programme du cycle 4, en 3e : associer le caractère acide ou basique à la présence d'ions H⁺ et HO⁻.
  //   Le dernier manque du parcours de 3e en physique-chimie, né le 15/12/2026 avec son étape (chou13).
  ["dilution-ph", "Diluer rapproche de 7, sans jamais le traverser", "acides-bases", "C4", ["ph"]],
  ["neutralisation", "Le duel : un acide et une base se neutralisent", "acides-bases", "C4", ["ph"]],
  ["acide-attaque-metal", "L'acide qui ronge : un acide attaque un métal ou le calcaire", "acides-bases", "C4", ["acide-ou-basique"]],
  ["ph-logarithme", "Dix fois plus à chaque marche : le pH est un logarithme", "acides-bases", "Tle", ["ph", "logarithme"]],
  ["couple-acide-base", "L'acide, sa base, et le proton qu'ils s'échangent", "acides-bases", "1re", ["neutralisation"]],
  ["acides-forts-faibles", "Acides forts et acides faibles : le vinaigre résiste", "acides-bases", "Tle", ["couple-acide-base", "ph-logarithme"]],
  ["titrage-ph-metrique", "Le saut : le titrage suivi au pH-mètre", "acides-bases", "Tle", ["titrage", "ph"]],
  ["solution-tampon", "Le sang ne change pas d'avis : les solutions tampons", "acides-bases", "Tle", ["acides-forts-faibles"]],
  ["precipitation", "Ce qui tombe au fond : précipitation, produit de solubilité", "acides-bases", "U1", ["solubilite-saturation", "constante-d-equilibre"]],
  ["complexes", "La pince : les complexes", "acides-bases", "U1", ["liaison-covalente", "constante-d-equilibre"]],

  // ---- L'oxydoréduction
  ["metal-chasse-metal", "Le clou qui rougit : un métal en chasse un autre", "oxydoreduction", "C4", ["acide-attaque-metal"]],
  ["classement-des-metaux", "Certains métaux cèdent plus volontiers que d'autres", "oxydoreduction", "C4", ["metal-chasse-metal"]],
  ["pile-chimie", "Deux métaux dans un citron : la pile, côté chimie", "oxydoreduction", "C4", ["classement-des-metaux", "pile-deux-metaux"]],
  ["corrosion", "Le vélo oublié : la corrosion", "oxydoreduction", "C4", ["metal-chasse-metal", "composition-de-l-air"]],
  ["oxydant-reducteur", "Le voleur d'électrons : oxydant et réducteur", "oxydoreduction", "1re", ["classement-des-metaux"]],
  ["demi-equations", "Les demi-équations : écrire un échange d'électrons", "oxydoreduction", "1re", ["oxydant-reducteur", "equilibrer-une-equation"]],
  ["pile-pont-salin", "La pile en deux compartiments et son pont salin", "oxydoreduction", "Tle", ["demi-equations", "pile-chimie"]],
  ["electrolyse", "À l'envers : l'électrolyse", "oxydoreduction", "Tle", ["pile-pont-salin", "electrolyse-de-l-eau"]],
  ["capacite-d-une-pile", "La capacité d'une pile : la pile qui ne s'use que si…", "oxydoreduction", "Tle", ["pile-pont-salin", "intensite"]],
  ["potentiel-nernst", "Donner, prendre un électron : potentiel d'électrode, loi de Nernst", "oxydoreduction", "U1", ["pile-pont-salin", "logarithme"]],
  ["diagramme-potentiel-ph", "La carte des domaines : diagrammes potentiel-pH", "oxydoreduction", "U2", ["potentiel-nernst", "ph-logarithme"]],
  ["batteries", "La pile et la batterie : les générateurs électrochimiques", "oxydoreduction", "U2", ["capacite-d-une-pile", "potentiel-nernst"]],
  ["courbes-courant-potentiel", "La rouille, chronométrée : courbes courant-potentiel", "oxydoreduction", "U2", ["potentiel-nernst", "corrosion"]],

  // ---- La chimie organique
  ["carbone-quatre-liaisons", "Le carbone fait quatre liaisons : quatre bras", "organique", "C4", ["liaison-covalente"]],
  ["alcanes", "Méthane, éthane, propane, butane : un, deux, trois, quatre", "organique", "1re", ["carbone-quatre-liaisons"]],
  ["isomeres", "Les mêmes pièces, un autre meuble : les isomères", "organique", "1re", ["alcanes"]],
  ["formules-semi-developpee-topologique", "L'écriture rapide : formules semi-développée et topologique", "organique", "1re", ["alcanes"]],
  ["groupes-caracteristiques", "Le petit bout qui change tout : les groupes caractéristiques", "organique", "1re", ["formules-semi-developpee-topologique"]],
  ["esters", "L'odeur de banane : les esters", "organique", "Tle", ["groupes-caracteristiques"]],
  ["savon-amphiphile", "Le savon : une molécule à deux goûts", "organique", "1re", ["groupes-caracteristiques", "electronegativite"]],
  ["polymeres", "Le collier de perles : les polymères", "organique", "Tle", ["liaison-double-triple"]],
  ["distillation-fractionnee", "La colonne à trier : la distillation fractionnée", "organique", "1re", ["distillation", "alcanes"]],
  ["rendement", "Ce qui reste dans le ballon : le rendement d'une synthèse", "organique", "1re", ["reactif-limitant", "pourcentage"]],
  ["chiralite", "La main gauche : les molécules en miroir", "organique", "Tle", ["isomeres", "symetrie-axiale"]],
  ["mecanisme-fleche-courbe", "La flèche courbe : écrire un mécanisme", "organique", "Tle", ["electronegativite", "groupes-caracteristiques"]],
  ["nucleophile-electrophile", "Riche et pauvre : nucléophile, électrophile", "organique", "U1", ["mecanisme-fleche-courbe"]],
  ["substitutions", "SN2, le parapluie qui se retourne ; SN1, en deux temps", "organique", "U1", ["nucleophile-electrophile", "chiralite"]],
  ["eliminations-additions", "Partir à deux, la double liaison attaque : éliminations et additions", "organique", "U1", ["substitutions"]],
  ["carbonyle-organomagnesiens", "Le carbone convoité : additions sur le carbonyle, organomagnésiens", "organique", "U1", ["nucleophile-electrophile"]],
  ["aromaticite", "L'anneau qui résiste : aromaticité, substitution sur le benzène", "organique", "U2", ["mesomerie-huckel"]],
  ["strategie-de-synthese", "Cacher, puis montrer ; remonter le film : groupes protecteurs, rétrosynthèse", "organique", "U1", ["eliminations-additions", "carbonyle-organomagnesiens"]],

  // ---- Le noyau
  ["decouverte-radioactivite", "La plaque dans le tiroir : la découverte de la radioactivité", "noyau", "C4", ["atome-presque-vide"]],
  ["demi-vie", "La demi-vie : un hasard qui suit une loi", "noyau", "C4", ["demi-vie-hasard"]],
  ["nucleosynthese", "Poussières d'étoiles : d'où viennent les atomes", "noyau", "C4", ["numero-atomique"]],
  ["stabilite-des-noyaux", "Le noyau trop gros : la stabilité des noyaux", "noyau", "Tle", ["isotopes"]],
  ["alpha-beta-gamma", "Trois façons de partir : alpha, bêta, gamma", "noyau", "Tle", ["stabilite-des-noyaux"]],
  ["datation-carbone-14", "L'âge du mammouth : dater au carbone 14", "noyau", "Tle", ["demi-vie", "decroissance-exponentielle", "logarithme"]],
  ["activite-radioprotection", "Le compteur qui crépite : l'activité, et comment s'en protéger", "noyau", "Tle", ["demi-vie", "alpha-beta-gamma"]],
  ["energie-de-liaison", "La masse qui manque : E = mc² et l'énergie de liaison", "noyau", "Tle", ["stabilite-des-noyaux", "energie-relativiste"]],
  ["fission", "Casser les gros : la fission", "noyau", "2de", ["energie-de-liaison"]],
  ["fusion", "Coller les petits : la fusion", "noyau", "2de", ["energie-de-liaison", "nucleosynthese"]],

  // ---- L'énergie des réactions et les équilibres
  ["facteurs-cinetiques", "Ce qui accélère une réaction : la course des comprimés", "cinetique", "C3", ["dissolution"]],
  ["reaction-exo-endothermique", "Des réactions qui chauffent, d'autres qui refroidissent", "thermochimie", "C4", ["equilibre-thermique"]],
  ["suivi-cinetique", "Le chrono de la réaction : suivre une réaction dans le temps", "cinetique", "Tle", ["facteurs-cinetiques", "courbe-d-une-fonction"]],
  ["temps-de-demi-reaction", "La moitié du chemin : le temps de demi-réaction", "cinetique", "Tle", ["suivi-cinetique", "decroissance-exponentielle"]],
  ["catalyseur", "Le coup de pouce : le catalyseur", "cinetique", "Tle", ["facteurs-cinetiques"]],
  ["energie-d-activation", "Le col à franchir : l'énergie d'activation", "cinetique", "Tle", ["catalyseur", "agitation-thermique"]],
  ["energie-de-combustion", "Le carburant : l'énergie d'une combustion", "thermochimie", "1re", ["combustion-equation", "reaction-exo-endothermique"]],
  ["equilibre-chimique", "Le match nul : l'équilibre chimique", "thermochimie", "Tle", ["tableau-d-avancement"]],
  ["quotient-de-reaction", "Dans quel sens ? Le quotient de réaction", "thermochimie", "Tle", ["equilibre-chimique", "concentration-molaire"]],
  ["deplacer-un-equilibre", "Forcer la main : déplacer un équilibre", "thermochimie", "Tle", ["quotient-de-reaction"]],
  ["constante-d-equilibre", "Le fond de la vallée : la constante d'équilibre", "thermochimie", "U2", ["quotient-de-reaction", "enthalpie-libre"]],
  ["enthalpie-de-reaction", "La chaleur d'une réaction : enthalpie, loi de Hess", "thermochimie", "U1", ["reaction-exo-endothermique", "premier-principe"]],
  ["entropie-de-reaction", "Le désordre compte : l'entropie de réaction", "thermochimie", "U2", ["irreversibilite"]],
  ["enthalpie-libre", "La pente invisible : ΔG = ΔH − TΔS", "thermochimie", "U2", ["enthalpie-de-reaction", "entropie-de-reaction"]],
  ["potentiel-chimique", "Qui veut partir : le potentiel chimique", "thermochimie", "U2", ["enthalpie-libre", "derivees-partielles"]],
  ["melanges-binaires", "Le liquide et sa vapeur : mélanges binaires, distillation", "thermochimie", "U2", ["diagramme-de-phases", "distillation-fractionnee"]],
  ["ellingham", "Sortir le métal de la pierre : les diagrammes d'Ellingham", "thermochimie", "U3", ["enthalpie-libre", "oxydant-reducteur"]],
  ["loi-de-vitesse", "La vitesse, proprement : loi de vitesse, ordre d'une réaction", "cinetique", "Tle", ["temps-de-demi-reaction", "equation-differentielle"]],
  ["arrhenius", "La loi d'Arrhenius", "cinetique", "U1", ["energie-d-activation", "facteur-de-boltzmann"]],
  ["mecanisme-reactionnel", "Le film image par image : actes élémentaires, étape limitante", "cinetique", "Tle", ["loi-de-vitesse"]],
  ["catalyse-enzymes", "Le guide et la serrure : catalyse, enzymes", "cinetique", "U3", ["catalyseur", "mecanisme-reactionnel"]],
  ["reactions-oscillantes", "La réaction qui bat : les réactions oscillantes", "cinetique", "U3", ["mecanisme-reactionnel", "lotka-volterra"]],

  // ---- L'analyse
  ["tests-chimiques", "Reconnaître un gaz : la bûchette, l'eau de chaux, la petite détonation", "analyse", "C4", ["composition-de-l-air", "combustion"]],
  //   instrument · 2de « tests chimiques de l'eau, du dihydrogène, du dioxygène, du dioxyde de carbone »
  //   Un talon jusqu'au 14/12/2026, venu de talons.js avec son étape (tri12) ; en 4e (cycle 4, BO 2020) :
  //   « Mettre en œuvre des tests caractéristiques d'espèces chimiques à partir d'une banque fournie (test O₂, CO₂, H₂O) ».
  ["spectroscopie-infrarouge", "Les liaisons qui vibrent : la spectroscopie infrarouge", "analyse", "Tle", ["liaison-ressort", "groupes-caracteristiques"]],
  ["rmn", "Le noyau aimanté : la résonance magnétique nucléaire", "analyse", "U1", ["spin", "champ-magnetique"]],
  ["spectrometrie-de-masse", "Peser une molécule : la spectrométrie de masse", "analyse", "U2", ["masse-molaire", "charge-champ-uniforme"]],
  ["enquete-structurale", "L'enquête : trouver une structure en croisant les spectres", "analyse", "U2", ["rmn", "spectroscopie-infrarouge"]],
  ["diffraction-rayons-x", "Le cristal sous les rayons X", "analyse", "U3", ["loi-de-bragg"]],
  ["irm", "L'aimant de l'hôpital : de la RMN à l'IRM", "analyse", "U3", ["rmn"]],

  // ---- Le solide
  ["empilements-compacts", "Empiler des billes : les empilements compacts, 74 % au mieux", "solide", "U1", ["sphere", "reseau-cristallin"]],
  ["cristaux-ioniques-covalents", "Le sel, le diamant, le graphite, la glace : quatre façons de tenir", "solide", "U1", ["liaison-ionique", "liaison-covalente"]],
  ["alliages", "Mélanger les métaux : alliages, solutions solides", "solide", "U2", ["empilements-compacts", "diagramme-de-phases"]],
  ["defauts-dislocations", "Le défaut qui fait tout : défauts, dislocations", "solide", "U3", ["empilements-compacts"]],
  ["groupes-d-espace", "Les 230 façons : symétries des cristaux", "solide", "U3", ["groupe", "pavages"]],
];
