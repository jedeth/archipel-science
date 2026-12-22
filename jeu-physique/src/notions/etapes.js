/*
  CE QUE CHAQUE ÉTAPE DU JEU TOUCHE
  =================================
  Pour chaque étape (sa clé dans le jeu : « air1 », « ep2 », « x7 »…), les clés des notions
  qu'elle touche, une à quatre, la principale d'abord. C'est la deuxième couche de la
  décision du 4 décembre 2026 : une étape déclare ses notions, et les liens entre étapes se
  déduisent (notions.js, voisinesDeLEtape).

  Toutes les étapes dessinées sur la carte sont ici, jouables ou en construction : 374 au
  4 décembre 2026, 507 depuis le 6 décembre (treize îles sans étape du primaire), 528 depuis le 11 (la seconde en
  maths : douze étapes du lycée sur neuf îles, et l'île « La boîte noire »), 540 depuis le 12 (la seconde en
  physique-chimie : cinq étapes du lycée sur quatre îles, et l'île « Le tambour », sept étapes), 543 depuis le 14 (trois
  étapes de 4e en maths, au bout de « Géants et minuscules », des « Dés » et de « Règle et compas »), 546 le même jour
  (trois étapes neuves du collège pour le parcours de 4e en physique-chimie : tri12, ciel12, chaud14), 552 le même jour
  (l'île « La maquette », l'espace, six étapes), 558 le même jour (six talons de maths de seconde reçoivent leur
  étape : balance10, balance11, geants10, sondage10, robot13, tresor13), 562 le même jour (quatre talons de
  physique-chimie de seconde : chute12, circuit14, tri13, carbone12). Une étape ajoutée au jeu doit être ajoutée ici
  (le test le vérifie).
*/
export const ETAPES = {
  // ---- Le ressort (onze épisodes faits à la main)
  ep1: ["loi-de-hooke", "proportionnalite", "elasticite-limite"],
  ep2: ["periode-oscillation", "isochronisme"],
  ep3a: ["periode-masse-ressort", "periode-oscillation"],
  ep3b: ["periode-masse-ressort", "poids-masse"],
  ep4: ["sinus-hauteur", "mouvement-circulaire", "fonction-periodique"],
  ep5a: ["energie-ressort", "energie-mecanique", "conservation-energie"],
  ep5b: ["energie-ressort", "conservation-energie"],
  ep6a: ["pendule-horloge", "pendule-longueur"],
  ep6b: ["pendule-longueur", "conservation-energie"],
  ep7a: ["liaison-ressort", "periode-masse-ressort", "spectroscopie-infrarouge"],
  ep7b: ["liaison-ressort", "isotopes", "elasticite-limite"],

  // ---- L'eau
  c1: ["electrolyse-de-l-eau", "formule-brute"],
  c2: ["synthese-de-l-eau", "equation-de-reaction", "proportions-reaction"],
  c3: ["combustion-equation", "changement-d-etat-eau"],
  c4: ["enquete-formule-eau", "proportionnalite"],

  // ---- La mesure
  m1: ["theoreme-pythagore", "carres-parfaits"],
  m2: ["theoreme-thales", "proportionnalite"],
  m3: ["demonstration-geometrique", "implication-reciproque"],
  m4: ["coniques"],
  m5: ["table-des-cordes", "cosinus-sinus-triangle"],
  m6: ["corde-vibrante-fonction", "notion-fonction", "harmoniques"],

  // ---- La vague
  v1: ["oscillateurs-couples", "periode-oscillation"],
  v2: ["onde-propagation", "celerite"],
  v3: ["onde-stationnaire", "frequence-hauteur", "harmoniques"],
  v4: ["son-milieu", "vitesse-du-son"],
  v5: ["interferences", "amplitude-periode-phase"],
  v6: ["fentes-de-young", "interferences", "dualite-onde-particule"],

  // ---- Le laboratoire : les dix-huit cartes du Chimiodex
  x1: ["atomes-et-molecules", "liaison-covalente", "formule-brute"],
  x2: ["formule-brute", "liaison-covalente"],
  x3: ["formule-brute", "geometrie-des-molecules"],
  x4: ["carbone-quatre-liaisons", "formule-brute"],
  x5: ["liaison-double-triple"],
  x6: ["synthese-de-l-eau", "equilibrer-une-equation", "reactions-industrielles"],
  x7: ["liaison-double-triple", "formule-brute"],
  x8: ["combustion-equation", "equilibrer-une-equation"],
  x9: ["electrolyse-de-l-eau", "equilibrer-une-equation"],
  x10: ["reactions-industrielles", "equilibrer-une-equation", "catalyseur"],
  x11: ["groupes-caracteristiques", "formule-brute"],
  x12: ["combustion-equation", "equilibrer-une-equation"],
  x13: ["liaison-double-triple", "formule-brute"],
  x14: ["alcanes", "carbone-quatre-liaisons"],
  x15: ["combustion-equation", "equilibrer-une-equation"],
  x16: ["reactions-industrielles", "catalyseur"],
  x17: ["reactions-industrielles", "catalyseur"],
  x18: ["photosynthese-bilan", "equilibrer-une-equation"],

  // ---- Les parenthèses
  p1: ["distributivite", "expression-litterale", "aire-triangle"],
  p2: ["moins-devant-parenthese"],
  p3: ["double-distributivite"],
  p4: ["factoriser"],
  p5: ["identites-remarquables", "double-distributivite"],
  p6: ["identites-remarquables"],
  p7: ["identites-remarquables", "factoriser"],
  p8: ["reconnaitre-identite"],
  p9: ["expressions-imbriquees"],
  p10: ["equation-produit-nul"],
  p11: ["forme-canonique", "optimisation"],

  // ---- Les parts du gâteau
  parts1: ["partage-egal", "fraction-part"],
  parts2: ["fractions-egales"],
  parts3: ["comparer-fractions"],
  parts4: ["fraction-droite-graduee"],
  parts5: ["fraction-d-une-quantite"],
  parts6: ["addition-fractions"],
  parts7: ["multiplication-fractions"],
  parts8: ["division-fractions"],
  parts9: ["decimaux", "fractions-egales"],   // le 15 décembre 2026 (la 6e)
  parts10: ["fraction-quotient", "division-euclidienne"],   // le 15 décembre 2026 (la 6e)

  // ---- Sous zéro
  zero1: ["nombres-negatifs"],
  zero2: ["comparer-relatifs", "temperature"],
  zero3: ["addition-relatifs", "addition-soustraction"],
  zero4: ["quatre-quadrants", "reperage-plan"],
  zero5: ["soustraction-relatifs"],
  zero6: ["oppose-distance-zero"],
  zero7: ["regle-des-signes"],
  zero8: ["intervalles", "nombres-reels"],
  zero9: ["valeur-absolue", "oppose-distance-zero"],

  // ---- La même recette
  recette1: ["proportionnalite"],
  recette2: ["coefficient-proportionnalite"],
  recette3: ["echelle"],
  recette4: ["produit-en-croix"],
  recette5: ["pourcentage"],
  recette6: ["evolutions-successives"],
  recette7: ["grandeur-quotient", "vitesse-positions"],
  recette8: ["fonction-lineaire", "courbe-d-une-fonction"],
  recette9: ["taux-d-evolution", "evolutions-successives"],

  // ---- Les briques
  briques1: ["multiples-diviseurs", "multiplication"],
  briques2: ["nombres-premiers"],
  briques3: ["crible-eratosthene"],
  briques4: ["criteres-divisibilite"],
  briques5: ["decomposition-facteurs-premiers"],
  briques6: ["pgcd"],
  briques7: ["ppcm"],
  briques8: ["parite-demonstration", "implication-reciproque"],
  briques9: ["division-euclidienne", "duree"],   // le 15 décembre 2026 (la 6e)

  // ---- Géants et minuscules
  geants1: ["doublement"],
  geants2: ["notation-puissance"],
  geants3: ["puissances-de-dix"],
  geants4: ["ordres-de-grandeur"],
  geants5: ["exposants-negatifs"],
  geants6: ["regles-puissances"],
  geants7: ["ecriture-scientifique"],
  geants8: ["estimation"],
  geants9: ["prefixes-unites", "puissances-de-dix", "exposants-negatifs"],   // ajoutée le 14 décembre 2026 (la 4e)
  geants10: ["arrondir-chiffres-significatifs", "ecriture-scientifique", "estimation"],   // ajoutée le 14 décembre 2026 (un talon de seconde)
  geants11: ["entiers", "multiplication"],   // le 15 décembre 2026 (la 6e)

  // ---- Le côté du carré
  racine1: ["triangle-3-4-5"],
  racine2: ["carres-parfaits"],
  racine3: ["racine-carree", "aire-triangle"],
  racine4: ["encadrer-racine", "decimaux"],
  racine5: ["irrationalite-racine-2", "raisonnement-absurde", "nombres-reels"],
  racine6: ["simplifier-racine"],
  racine7: ["racine-d-une-somme"],
  racine8: ["construire-racines", "theoreme-pythagore"],
  racine9: ["ensembles-de-nombres", "nombres-reels", "decimaux"],

  // ---- La balance
  balance1: ["nombre-inconnu"],
  balance2: ["equation-premier-degre"],
  balance3: ["inconnue-des-deux-cotes"],
  balance4: ["mise-en-equation", "expression-litterale"],
  balance5: ["inequations"],
  balance6: ["systeme-deux-equations"],
  balance7: ["systeme-graphique"],
  balance8: ["equation-x2-egal-a", "second-degre"],   // en seconde, x² = a ; en première, le trinôme
  balance9: ["somme-produit-racines"],
  balance10: ["isoler-une-variable", "equation-premier-degre", "expression-litterale"],   // ajoutée le 14 décembre 2026 (un talon de seconde)
  balance11: ["operations-sur-inegalites", "inequations", "comparer-relatifs"],   // ajoutée le 14 décembre 2026 (un talon de seconde)
  balance12: ["identite", "distributivite", "expression-litterale"],   // le 15 décembre 2026 (la 4e : la notion d'identité)

  // ---- Le robot
  robot1: ["suite-d-instructions"],
  robot2: ["boucles"],
  robot3: ["conditions"],
  robot4: ["variables"],
  robot5: ["dichotomie"],
  robot6: ["tri"],
  robot7: ["binaire"],
  robot8: ["implication-reciproque", "contraposee"],
  robot9: ["recurrence"],
  robot10: ["fonctions-programmation"],
  robot11: ["ensembles"],
  robot12: ["quantificateurs", "implication-reciproque"],
  robot13: ["disjonction-des-cas", "implication-reciproque"],   // ajoutée le 14 décembre 2026 (un talon de seconde)

  // ---- Règle et compas
  compas1: ["cercle-report-longueur"],
  compas2: ["mediatrice"],
  compas3: ["symetrie-axiale"],
  compas4: ["bissectrice"],
  compas5: ["somme-angles-triangle", "angle"],
  compas6: ["inegalite-triangulaire"],
  compas7: ["symetrie-centrale"],
  compas8: ["translation-rotation"],
  compas9: ["pavages"],
  compas10: ["triangle-rectangle-cercle"],
  compas11: ["triangles-semblables"],
  compas12: ["projete-orthogonal", "theoreme-pythagore"],
  compas13: ["cas-egalite-triangles", "triangles-semblables", "somme-angles-triangle"],   // ajoutée le 14 décembre 2026 (la 4e)
  compas14: ["parallelogramme", "symetrie-centrale"],   // ajoutées la nuit du 14 décembre 2026 (la 5e)
  compas15: ["angles-paralleles", "somme-angles-triangle"],
  compas16: ["hauteurs-triangle", "aire-triangle"],

  // ---- Le plein et le creux
  plein1: ["perimetre-aire", "unites-longueur"],
  plein2: ["aire-triangle"],
  plein3: ["nombre-pi"],
  plein4: ["aire-disque"],
  plein5: ["volume-pave"],
  plein6: ["conversions-volume"],
  plein7: ["volume-cone-pyramide"],
  plein8: ["sphere"],
  plein9: ["effet-agrandissement"],

  // ---- La carte au trésor
  tresor1: ["reperage-plan"],
  tresor2: ["vecteur-deplacement"],
  tresor3: ["latitude-longitude"],
  tresor4: ["somme-vecteurs"],
  tresor5: ["milieu-distance-repere"],
  tresor6: ["equation-droite", "fonction-affine", "courbe-d-une-fonction"],
  tresor7: ["colinearite"],
  tresor8: ["produit-scalaire"],
  tresor9: ["equation-cercle"],
  tresor10: ["droites-plans-espace"],
  tresor11: ["coordonnees-vecteur", "produit-vecteur-reel", "theoreme-pythagore"],
  tresor12: ["equation-cartesienne-droite", "colinearite"],
  tresor13: ["determinant-deux-vecteurs", "colinearite", "coordonnees-vecteur"],   // ajoutée le 14 décembre 2026 (un talon de seconde)

  // ---- La maquette (14 décembre 2026) : l'espace
  maquette1: ["patron-cube-pave", "volume-pave"],
  maquette2: ["perspective-cavaliere", "patron-cube-pave"],
  maquette3: ["reperage-pave", "reperage-plan"],
  maquette4: ["patron-pyramide-cone", "nombre-pi", "volume-cone-pyramide"],
  maquette5: ["sections-planes", "aire-disque"],
  maquette6: ["vues-d-un-solide", "perspective-cavaliere"],

  // ---- Les dés
  des1: ["vocabulaire-hasard"],
  des2: ["equiprobabilite"],
  des3: ["frequences-stabilisation"],
  des4: ["compter-les-cas"],
  des5: ["arbres-probabilites"],
  des6: ["independance"],
  des7: ["probabilites-conditionnelles", "formule-de-bayes"],
  des8: ["denombrement"],
  des9: ["loi-binomiale"],
  des10: ["esperance", "variance-ecart-type-aleatoire"],
  des11: ["evenements-union-intersection", "compter-les-cas"],
  des12: ["evenement-contraire", "equiprobabilite"],   // ajoutée le 14 décembre 2026 (la 4e)

  // ---- Le sondage
  sondage1: ["recueillir-donnees"],
  sondage2: ["moyenne", "division-euclidienne"],
  sondage3: ["mediane"],
  sondage4: ["moyenne-ou-mediane"],
  sondage5: ["lire-un-graphique"],
  sondage6: ["dispersion"],
  sondage7: ["correlation-causalite"],
  sondage8: ["echantillon-marge-erreur"],
  sondage9: ["fluctuation-echantillonnage", "frequences-stabilisation"],
  sondage10: ["moyenne-ponderee", "moyenne"],   // ajoutée le 14 décembre 2026 (un talon de seconde)
  sondage11: ["histogramme", "recueillir-donnees"],   // le 15 décembre 2026 (la 3e : l'histogramme)

  // ---- Les escaliers
  escaliers1: ["regle-d-une-suite"],
  escaliers2: ["suite-arithmetique"],
  escaliers3: ["somme-1-a-n"],
  escaliers4: ["doublement", "croissance-explosive"],
  escaliers5: ["fibonacci", "suite-recurrence"],
  escaliers6: ["suite-geometrique"],
  escaliers7: ["somme-suite-geometrique"],
  escaliers8: ["limite-suite"],
  escaliers9: ["suite-recurrence"],


  // ---- La boule de neige
  boule1: ["croissance-explosive"],
  boule2: ["croissance-exponentielle"],
  boule3: ["temps-de-doublement"],
  boule4: ["decroissance-exponentielle"],
  boule5: ["fonction-exponentielle"],
  boule6: ["nombre-e"],
  boule7: ["logarithme"],
  boule8: ["proprietes-logarithme"],
  boule9: ["echelle-logarithmique"],
  boule10: ["equation-y-prime-ay-b", "equation-differentielle"],


  // ---- La chute
  chute1: ["relativite-du-mouvement"],
  chute2: ["vitesse-positions", "duree"],
  chute3: ["chute-sans-air"],
  chute4: ["chute-carre-du-temps"],
  chute5: ["plan-incline-galilee"],
  chute6: ["acceleration"],
  chute7: ["independance-des-mouvements"],
  chute8: ["trajectoire-parabolique"],
  chute9: ["independance-des-mouvements", "trajectoire-parabolique"],
  chute10: ["chute-resistance-air"],
  chute11: ["vecteur-vitesse", "variation-vitesse-force", "vitesse-positions"],
  chute12: ["variabilite-mesure", "moyenne", "dispersion"],   // ajoutée le 14 décembre 2026 (un talon de seconde)

  // ---- Pousser, tirer
  pousser1: ["inertie"],
  pousser2: ["force-vecteur", "somme-vecteurs"],
  pousser3: ["poids-masse"],
  pousser4: ["deuxieme-loi-newton"],
  pousser5: ["action-reaction"],
  pousser6: ["frottements"],
  pousser7: ["levier"],
  pousser8: ["travail-force"],
  pousser9: ["quantite-de-mouvement"],
  pousser10: ["choc-transfert-energie", "energie-mecanique"],
  pousser11: ["energie-de-rotation"],
  pousser12: ["actions-contact-distance"],   // la nuit du 14 décembre 2026 (la 5e)

  // ---- Le ciel
  ciel1: ["tour-de-la-terre", "angle"],
  ciel2: ["phases-de-la-lune"],
  ciel3: ["saisons"],
  ciel4: ["systeme-solaire-echelle", "echelle"],
  ciel5: ["orbite-chute"],
  ciel6: ["gravitation-universelle"],
  ciel7: ["marees"],
  ciel8: ["vitesse-lumiere-finie"],
  ciel9: ["orbites-ellipses"],
  ciel10: ["troisieme-loi-kepler"],
  ciel11: ["peser-un-astre"],
  ciel12: ["annee-lumiere", "vitesse-de-la-lumiere"],
  ciel13: ["eclipses", "phases-de-la-lune"],   // la nuit du 14 décembre 2026 (la 5e)
  ciel14: ["rotation-revolution", "saisons"],   // le 15 décembre 2026, au matin (la 6e)

  // ---- Le poids de l'air
  air1: ["pression-de-l-air"],
  air2: ["pression-ecrase"],
  air3: ["hemispheres-de-magdebourg"],
  air4: ["poussee-d-archimede"],
  air5: ["masse-volumique"],
  air6: ["pression-force-surface"],
  air7: ["barometre"],
  air8: ["pression-profondeur"],
  air9: ["transmission-pression"],
  air10: ["loi-de-boyle", "fonction-carre-inverse"],
  air11: ["pression-altitude"],
  air12: ["effet-venturi"],

  // ---- Le chaud et le froid
  chaud1: ["temperature"],
  chaud2: ["dilatation"],
  chaud3: ["paliers-changement-d-etat"],
  chaud4: ["equilibre-thermique"],
  chaud5: ["conduction-convection-rayonnement"],
  chaud6: ["capacite-thermique"],
  chaud7: ["agitation-thermique"],
  chaud8: ["zero-absolu"],
  chaud9: ["travail-chaleur"],
  chaud10: ["thermique-gaz-parfait"],
  chaud11: ["premier-principe", "irreversibilite"],
  chaud12: ["bilan-radiatif"],
  chaud13: ["energie-changement-d-etat", "paliers-changement-d-etat"],
  chaud14: ["formes-conversions-energie", "combustion"],
  chaud15: ["effet-de-serre", "conduction-convection-rayonnement"],   // ajoutée le 14 décembre 2026 (l'effet de serre, pour la 3e)
  chaud16: ["ressources-energie", "effet-de-serre"],   // le 15 décembre 2026, au matin (la 6e)

  // ---- Le circuit
  circuit1: ["circuit-ferme"],
  circuit2: ["conducteurs-isolants"],
  circuit3: ["serie-derivation"],
  circuit4: ["intensite"],
  circuit5: ["tension"],
  circuit6: ["loi-d-ohm"],
  circuit7: ["puissance-energie-electrique", "puissance"],
  circuit8: ["effet-joule"],
  circuit9: ["pile-deux-metaux"],
  circuit10: ["condensateur"],
  circuit11: ["pont-diviseur-capteur"],
  circuit12: ["loi-des-noeuds-mailles", "intensite", "tension"],
  circuit13: ["caracteristique-dipole", "loi-d-ohm", "pont-diviseur-capteur"],
  circuit14: ["capteur-etalonnage", "caracteristique-dipole"],   // ajoutée le 14 décembre 2026 (un talon de seconde)

  // ---- L'aimant
  aimant1: ["electricite-statique"],
  aimant2: ["champ-magnetique"],
  aimant3: ["deux-poles"],
  aimant4: ["boussole"],
  aimant5: ["electroaimant"],
  aimant6: ["oersted"],
  aimant7: ["moteur-electrique"],
  aimant8: ["induction"],
  aimant9: ["transformateur"],
  // Le 19/12/2026, l'électrostatique part sur l'île des charges ; les ondes électromagnétiques remontent d'aimant12 à aimant10.
  aimant10: ["ondes-electromagnetiques"],
  charges1: ["champ-electrique"],
  charges2: ["loi-de-coulomb"],
  charges3: ["charge-champ-uniforme"],

  // ---- Le courant qui tourne (22/12/2026), la première île de l'océan des notions appliquées : cinq talons des métiers y
  // reçoivent leur étape. alternatif1 touche aussi le signal périodique de seconde, qu'elle prolonge.
  alternatif1: ["grandeur-sinusoidale", "signal-periodique"],
  alternatif2: ["valeur-efficace"],
  alternatif3: ["puissance-active-reactive"],
  alternatif4: ["representation-de-fresnel"],
  alternatif5: ["lineariser-combiner-sinusoides"],

  // ---- Le rayon
  rayon1: ["lumiere-droite"],
  rayon2: ["reflexion"],
  rayon3: ["refraction"],
  rayon4: ["dispersion-spectre"],
  rayon5: ["synthese-additive"],
  rayon6: ["lentille-convergente"],
  rayon7: ["construire-une-image"],
  rayon8: ["vitesse-de-la-lumiere"],
  rayon9: ["loi-de-snell-descartes"],
  rayon10: ["reflexion-totale"],
  rayon11: ["spectres-de-raies"],
  rayon12: ["effet-doppler"],
  rayon13: ["lunette-astronomique"],
  rayon14: ["oeil-modele-reduit", "construire-une-image"],
  rayon15: ["sources-objets-diffusants", "lumiere-droite"],   // la nuit du 14 décembre 2026 (la 5e)

  // ---- Le tambour (le son, une île de la seconde, 12 décembre 2026)
  tambour1: ["son-vibration"],
  tambour2: ["signal-periodique", "periode-oscillation"],
  tambour3: ["mesure-vitesse-du-son", "son-milieu"],
  tambour4: ["niveau-sonore-decibels"],
  tambour5: ["timbre-spectre", "frequence-hauteur", "harmoniques"],
  tambour6: ["echo-sonar", "mesure-vitesse-du-son"],
  tambour7: ["domaine-audible", "frequence-hauteur"],
  tambour8: ["signaux-information", "son-milieu"],   // le 15 décembre 2026, au matin (la 6e)

  // ---- Le grand tri
  tri1: ["etats-de-la-matiere"],
  tri2: ["conservation-masse-etat"],
  tri3: ["dissolution"],
  tri4: ["decanter-filtrer"],
  tri5: ["chromatographie"],
  tri6: ["masse-volumique-chimie", "masse-volumique"],
  tri7: ["distillation"],
  tri8: ["solubilite-saturation"],
  tri9: ["concentration-en-masse"],
  tri10: ["conservation-de-la-masse"],
  tri11: ["composition-de-l-air"],
  tri12: ["tests-chimiques", "composition-de-l-air"],
  tri13: ["dilution", "concentration-en-masse"],   // ajoutée le 14 décembre 2026 (un talon de seconde)
  tri14: ["corps-pur-melange", "dissolution"],   // ajoutée le 14 décembre 2026 (le dernier talon du cycle 4)
  tri15: ["proprietes-des-materiaux", "conducteurs-isolants"],   // le 15 décembre 2026, au matin (la 6e)

  // ---- Le cœur de l'atome
  coeur1: ["decouverte-radioactivite"],
  coeur2: ["demi-vie-hasard", "demi-vie"],
  coeur3: ["nucleosynthese"],
  coeur4: ["stabilite-des-noyaux"],
  coeur5: ["alpha-beta-gamma"],
  coeur6: ["datation-carbone-14"],
  coeur7: ["activite-radioprotection"],
  coeur8: ["energie-de-liaison"],
  coeur9: ["fission"],
  coeur10: ["fusion"],

  // ---- Le chou rouge
  chou1: ["indicateur-colore"],
  chou2: ["acide-ou-basique"],
  chou3: ["ph"],
  chou4: ["dilution-ph"],
  chou5: ["neutralisation"],
  chou6: ["acide-attaque-metal"],
  chou7: ["ph-logarithme"],
  chou8: ["couple-acide-base"],
  chou9: ["acides-forts-faibles"],
  chou10: ["titrage-ph-metrique"],
  chou11: ["solution-tampon"],
  chou12: ["pictogrammes-de-danger", "acide-ou-basique"],   // le 15 décembre 2026, au matin (la 6e)
  chou13: ["ions-h-ho", "ph", "neutralisation"],   // le 15 décembre 2026 (la 3e : les ions H⁺ et HO⁻)

  // ---- Vite ou jamais
  vite1: ["facteurs-cinetiques"],
  vite2: ["reaction-exo-endothermique"],
  vite3: ["suivi-cinetique"],
  vite4: ["temps-de-demi-reaction"],
  vite5: ["catalyseur"],
  vite6: ["energie-d-activation"],
  vite7: ["energie-de-combustion"],
  vite8: ["equilibre-chimique"],
  vite9: ["quotient-de-reaction"],
  vite10: ["deplacer-un-equilibre"],

  // ---- La lettre en morceaux
  paquet1: ["reseau"],
  paquet2: ["adresse-ip"],
  paquet3: ["paquets"],
  paquet4: ["routage"],
  paquet5: ["dns"],
  paquet6: ["tcp"],
  paquet7: ["client-serveur-ports"],
  paquet8: ["modele-en-couches"],
  paquet9: ["reseau-local"],
  paquet10: ["cables-sous-marins"],

  // ---- Le cadenas
  cadenas1: ["chiffrement-par-substitution", "congruences-intuition"],
  cadenas2: ["analyse-des-frequences"],
  cadenas3: ["mot-de-passe"],
  cadenas4: ["hameconnage"],
  cadenas5: ["sauvegardes-3-2-1"],
  cadenas6: ["hachage"],
  cadenas7: ["chiffrement-symetrique"],
  cadenas8: ["cle-publique"],
  cadenas9: ["https-certificats"],
  cadenas10: ["rsa", "cle-publique"],

  // ---- La machine toute nue
  machine1: ["bit"],
  machine2: ["binaire"],
  machine3: ["numeriser"],
  machine4: ["portes-logiques"],
  machine5: ["additionneur"],
  machine6: ["memoire-bascule"],
  machine7: ["processeur"],
  machine8: ["assembleur"],
  machine9: ["systeme-d-exploitation"],
  machine10: ["du-transistor-a-la-puce"],

  // ---- Le python
  python1: ["suite-d-instructions"],
  python2: ["variables"],
  python3: ["conditions"],
  python4: ["boucles"],
  python5: ["fonctions-programmation"],
  python6: ["lire-une-erreur"],
  python7: ["listes"],
  python8: ["dictionnaires"],
  python9: ["modules-bibliotheques"],
  python10: ["tests-logiciels"],
  python11: ["relire-le-code-d-une-ia"],
  python12: ["simulation-aleatoire", "listes", "boucles"],

  // ---- Le robot qui sort de l'écran
  mbot1: ["moteurs-duree-vitesse"],
  mbot2: ["angles-et-boucles-robot", "boucles"],
  mbot3: ["capteur-ultrasons"],
  mbot4: ["suivre-la-ligne"],
  mbot5: ["erreurs-de-mesure"],
  mbot6: ["odometrie"],
  mbot7: ["boucle-de-retroaction"],
  mbot8: ["robot-communique"],
  mbot9: ["robot-communique"],
  mbot10: ["apprentissage-embarque"],

  // ---- Six îles sans étape du primaire, entrées sur la carte le 6 décembre 2026 (leurs lignes viennent d'etapes-en-brume.js)
  // ---- La pente
  pente1: ["vitesse-instantanee"], pente2: ["tangente"], pente3: ["nombre-derive"], pente4: ["fonction-derivee"],
  pente5: ["signe-derivee", "variations"], pente6: ["optimisation"], pente7: ["regles-derivation"], pente8: ["convexite"],
  pente9: ["integrale-aire"], pente10: ["primitives"], pente11: ["theoreme-fondamental-analyse"],
  // ---- La grande roue
  roue1: ["sinus-hauteur", "cosinus-sinus-triangle"], roue2: ["radian"], roue3: ["cercle-trigonometrique"], roue4: ["valeurs-remarquables"],
  roue5: ["cos2-sin2"], roue6: ["fonction-periodique"], roue7: ["amplitude-periode-phase"], roue8: ["derivee-sin-cos"],
  roue9: ["nombre-i", "multiplier-c-est-tourner"],

  // ---- La boîte noire (les fonctions, une île de la seconde, 11 décembre 2026)
  boite1: ["image-antecedent", "notion-fonction"],
  boite2: ["courbe-d-une-fonction", "image-antecedent"],
  boite3: ["resolution-graphique", "fonction-affine", "dichotomie-numerique"],   // le point de croisement s'encadre en coupant en deux
  boite4: ["variations"],
  boite5: ["fonction-carre-inverse"],
  boite6: ["fonction-cube-racine", "racine-carree"],
  boite7: ["parite-fonction"],
  boite8: ["tableau-de-signes", "fonction-affine", "equation-produit-nul"],
  boite9: ["modeliser-par-une-fonction", "notion-fonction"],
  // ---- Le grand tableau
  tableau1: ["atome-presque-vide"], tableau2: ["numero-atomique"], tableau3: ["classification-periodique"], tableau4: ["elements-predits"],
  tableau5: ["familles-d-elements"], tableau6: ["test-de-flamme"], tableau7: ["couches-electroniques"], tableau8: ["regle-de-l-octet-ions"],
  tableau9: ["liaison-ionique"], tableau10: ["isotopes"], tableau11: ["electronegativite"],
  // ---- La douzaine du chimiste
  douzaine1: ["compter-en-pesant"], douzaine2: ["mole"], douzaine3: ["masse-molaire"], douzaine4: ["concentration-molaire"],
  douzaine5: ["proportions-reaction"], douzaine6: ["reactif-limitant"], douzaine7: ["tableau-d-avancement"], douzaine8: ["titrage"],
  douzaine9: ["dosage-par-la-couleur", "beer-lambert"], douzaine10: ["volume-molaire"],
  // ---- La rouille et la pile
  rouille1: ["metal-chasse-metal"], rouille2: ["classement-des-metaux"], rouille3: ["pile-chimie"], rouille4: ["corrosion"],
  rouille5: ["combustion"], rouille6: ["oxydant-reducteur"], rouille7: ["demi-equations"], rouille8: ["pile-pont-salin"],
  rouille9: ["electrolyse"], rouille10: ["capacite-d-une-pile"],
  // ---- Les chaînes de carbone
  carbone1: ["carbone-quatre-liaisons"], carbone2: ["alcanes"], carbone3: ["isomeres"], carbone4: ["formules-semi-developpee-topologique"],
  carbone5: ["groupes-caracteristiques"], carbone6: ["esters"], carbone7: ["savon-amphiphile"], carbone8: ["polymeres"],
  carbone9: ["distillation-fractionnee"], carbone10: ["rendement"], carbone11: ["chiralite"],
  carbone12: ["schema-de-lewis", "liaison-covalente", "liaison-double-triple"],   // ajoutée le 14 décembre 2026 (un talon de seconde)

  // ---- Sept îles de la mer des machines sans étape du primaire, entrées sur la carte le 6 décembre 2026
  // ---- La cuisine du restaurant
  serveur1: ["serveur"], serveur2: ["http"], serveur3: ["codes-de-reponse"], serveur4: ["ligne-de-commande"], serveur5: ["proxy-inverse"],
  serveur6: ["conteneurs"], serveur7: ["preproduction-production"], serveur8: ["deploiement-automatique"], serveur9: ["supervision"], serveur10: ["restaurer"],
  // ---- La vitrine
  site1: ["html"], site2: ["hypertexte"], site3: ["css"], site4: ["javascript"], site5: ["page-adaptative"], site6: ["formulaire"],
  site7: ["client-et-serveur-web"], site8: ["api-json"], site9: ["sessions-cookies"], site10: ["accessibilite"],
  // ---- Le grand classeur
  donnees1: ["table"], donnees2: ["cle-primaire"], donnees3: ["cle-etrangere"], donnees4: ["requete"], donnees5: ["jointure"],
  donnees6: ["agregats"], donnees7: ["sauvegarde-base"], donnees8: ["transactions"], donnees9: ["index"], donnees10: ["modeliser"],
  // ---- Le carnet de clients
  crm1: ["contacts-societes"], crm2: ["historique-des-echanges"], crm3: ["piste-prospect-client"], crm4: ["entonnoir"], crm5: ["relances"],
  crm6: ["segmentation"], crm7: ["service-apres-vente"], crm8: ["indicateurs"], crm9: ["rgpd"], crm10: ["integration-des-outils"],
  // ---- La colonne vertébrale
  erp1: ["chemin-d-une-commande"], erp2: ["stock"], erp3: ["achats"], erp4: ["prix-de-revient"], erp5: ["ventes-tva"], erp6: ["partie-double"],
  erp7: ["base-partagee-modules"], erp8: ["roles-et-droits"], erp9: ["marge-tableaux-de-bord"], erp10: ["changer-d-outil"],
  // ---- Le plus court chemin
  chemin1: ["recherche-sequentielle"], chemin2: ["dichotomie"], chemin3: ["tri"], chemin4: ["diviser-pour-regner"], chemin5: ["complexite"],
  chemin6: ["recursivite"], chemin7: ["graphes"], chemin8: ["parcours-de-graphe"], chemin9: ["dijkstra"], chemin10: ["problemes-np"],
  // ---- Le perroquet savant
  ia1: ["apprendre-par-l-exemple"], ia2: ["plus-proche-voisin"], ia3: ["erreurs-biais"], ia4: ["ecrire-une-consigne"], ia5: ["predire-avec-une-droite"],
  ia6: ["neurone"], ia7: ["reduire-l-erreur"], ia8: ["reseau-de-neurones"], ia9: ["mots-en-vecteurs"], ia10: ["modeles-de-langage"], ia11: ["cout-de-l-ia"],
};
