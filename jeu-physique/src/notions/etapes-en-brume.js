/*
  CE QUE TOUCHENT LES ÉTAPES ENCORE DANS LA BRUME
  ===============================================
  Les 44 îles de l'océan qui ne sont pas encore dessinées sur la carte du jeu ont déjà leurs
  étapes dans l'ébauche (outils/ocean/sources, lues par etapesDeLEbauche()). Voici ce que
  chacune touche, dans la même forme qu'etapes.js. Le jour où une île sort de la brume, ses
  lignes passent dans etapes.js telles quelles.

  Grâce à ce fichier, la carte sait quelles notions du lycée et de l'après-bac ont déjà une
  étape qui les attend, et lesquelles n'en ont aucune.
*/
export const ETAPES_EN_BRUME = {
  // ---- La pente
  pente1: ["vitesse-instantanee"], pente2: ["tangente"], pente3: ["nombre-derive"], pente4: ["fonction-derivee"],
  pente5: ["signe-derivee", "variations"], pente6: ["optimisation"], pente7: ["regles-derivation"], pente8: ["convexite"],
  pente9: ["integrale-aire"], pente10: ["primitives"], pente11: ["theoreme-fondamental-analyse"],
  // ---- La grande roue
  roue1: ["sinus-hauteur", "cosinus-sinus-triangle"], roue2: ["radian"], roue3: ["cercle-trigonometrique"], roue4: ["valeurs-remarquables"],
  roue5: ["cos2-sin2"], roue6: ["fonction-periodique"], roue7: ["amplitude-periode-phase"], roue8: ["derivee-sin-cos"],
  roue9: ["nombre-i", "multiplier-c-est-tourner"],
  // ---- Les grains de lumière
  grains1: ["effet-photoelectrique"], grains2: ["photon"], grains3: ["niveaux-d-energie"], grains4: ["dualite-onde-particule"],
  grains5: ["cellule-photovoltaique"], grains6: ["vitesse-lumiere-invariante"], grains7: ["dilatation-du-temps"],
  // ---- Le grand tableau
  tableau1: ["atome-presque-vide"], tableau2: ["numero-atomique"], tableau3: ["classification-periodique"], tableau4: ["elements-predits"],
  tableau5: ["familles-d-elements"], tableau6: ["test-de-flamme"], tableau7: ["couches-electroniques"], tableau8: ["regle-de-l-octet-ions"],
  tableau9: ["liaison-ionique"], tableau10: ["isotopes"], tableau11: ["electronegativite"],
  // ---- La douzaine du chimiste
  douzaine1: ["compter-en-pesant"], douzaine2: ["mole"], douzaine3: ["masse-molaire"], douzaine4: ["concentration-molaire"],
  douzaine5: ["proportions-reaction"], douzaine6: ["reactif-limitant"], douzaine7: ["tableau-d-avancement"], douzaine8: ["titrage"],
  douzaine9: ["dosage-par-la-couleur"], douzaine10: ["volume-molaire"],
  // ---- La rouille et la pile
  rouille1: ["metal-chasse-metal"], rouille2: ["classement-des-metaux"], rouille3: ["pile-chimie"], rouille4: ["corrosion"],
  rouille5: ["combustion"], rouille6: ["oxydant-reducteur"], rouille7: ["demi-equations"], rouille8: ["pile-pont-salin"],
  rouille9: ["electrolyse"], rouille10: ["capacite-d-une-pile"],
  // ---- Les chaînes de carbone
  carbone1: ["carbone-quatre-liaisons"], carbone2: ["alcanes"], carbone3: ["isomeres"], carbone4: ["formules-semi-developpee-topologique"],
  carbone5: ["groupes-caracteristiques"], carbone6: ["esters"], carbone7: ["savon-amphiphile"], carbone8: ["polymeres"],
  carbone9: ["distillation-fractionnee"], carbone10: ["rendement"], carbone11: ["chiralite"],
  // ---- Le nombre impossible
  imaginaire1: ["nombre-i"], imaginaire2: ["forme-algebrique"], imaginaire3: ["plan-complexe"], imaginaire4: ["conjugue"],
  imaginaire5: ["module-argument"], imaginaire6: ["multiplier-c-est-tourner"], imaginaire7: ["forme-exponentielle"],
  imaginaire8: ["racines-de-l-unite"], imaginaire9: ["theoreme-fondamental-algebre"], imaginaire10: ["mandelbrot"],
  // ---- Les horloges
  horloges1: ["division-euclidienne"], horloges2: ["congruences"], horloges3: ["criteres-par-congruences"], horloges4: ["algorithme-euclide", "pgcd"],
  horloges5: ["bezout"], horloges6: ["theoreme-gauss"], horloges7: ["inverse-modulo"], horloges8: ["petit-fermat"],
  horloges9: ["infinite-nombres-premiers"], horloges10: ["rsa"],
  // ---- Le plan de métro
  metro1: ["matrice-adjacence"], metro2: ["operations-matrices"], metro3: ["produit-matrices"], metro4: ["puissances-matrice-adjacence"],
  metro5: ["matrice-inverse"], metro6: ["systeme-matriciel"], metro7: ["suites-de-matrices"], metro8: ["chaine-de-markov"],
  metro9: ["distribution-invariante"], metro10: ["pagerank"],
  // ---- L'hôtel infini
  hotel1: ["connecteurs-logiques"], hotel2: ["quantificateurs"], hotel3: ["contraposee", "raisonnement-absurde"], hotel4: ["recurrence"],
  hotel5: ["ensembles"], hotel6: ["injection-bijection"], hotel7: ["denombrable"], hotel8: ["diagonale-cantor"],
  hotel9: ["relation-equivalence"], hotel10: ["ensembles"],
  // ---- L'atelier des flèches
  fleches1: ["espace-vectoriel"], fleches2: ["base-dimension"], fleches3: ["application-lineaire"], fleches4: ["noyau-image-rang"],
  fleches5: ["determinant"], fleches6: ["pivot-de-gauss"], fleches7: ["valeurs-propres"], fleches8: ["diagonalisation"],
  fleches9: ["espace-euclidien"], fleches10: ["theoreme-spectral-svd"],
  // ---- Le cube qui tourne
  symetries1: ["groupe", "translation-rotation"], symetries2: ["groupe"], symetries3: ["groupe-non-commutatif"], symetries4: ["sous-groupe-lagrange"],
  symetries5: ["permutations"], symetries6: ["morphismes"], symetries7: ["z-sur-nz"], symetries8: ["anneaux-corps"],
  symetries9: ["burnside"], symetries10: ["galois"],
  // ---- Le beignet et la tasse
  beignet1: ["espace-metrique"], beignet2: ["ouverts-fermes"], beignet3: ["ouverts-fermes", "continuite-tvi"], beignet4: ["compacite"],
  beignet5: ["connexite"], beignet6: ["complet-point-fixe"], beignet7: ["homeomorphisme"], beignet8: ["caracteristique-euler"],
  beignet9: ["courbure"], beignet10: ["theorema-egregium"],
  // ---- La cloche
  cloche1: ["espace-probabilise"], cloche2: ["esperance", "variance-ecart-type-aleatoire"], cloche3: ["loi-binomiale"],
  cloche4: ["probabilites-conditionnelles", "formule-de-bayes"], cloche5: ["lois-a-densite"], cloche6: ["loi-des-grands-nombres"],
  cloche7: ["theoreme-central-limite"], cloche8: ["intervalle-de-confiance"], cloche9: ["tests-d-hypothese"], cloche10: ["regression"],
  // ---- Le calcul qui triche
  approx1: ["nombres-flottants"], approx2: ["dichotomie-numerique"], approx3: ["methode-newton"], approx4: ["integration-numerique"],
  approx5: ["methode-euler"], approx6: ["runge-kutta"], approx7: ["interpolation"], approx8: ["conditionnement"], approx9: ["stabilite-schema"],
  // ---- Aussi près qu'on veut
  epsilon1: ["limite-epsilon"], epsilon2: ["borne-superieure"], epsilon3: ["continuite-tvi"], epsilon4: ["bornes-atteintes"],
  epsilon5: ["rolle-accroissements-finis"], epsilon6: ["taylor"], epsilon7: ["integrale-riemann"], epsilon8: ["series"],
  epsilon9: ["convergence-absolue"], epsilon10: ["suites-de-fonctions"],
  // ---- La carte en relief
  relief1: ["fonction-deux-variables"], relief2: ["derivees-partielles"], relief3: ["gradient"], relief4: ["differentielle"],
  relief5: ["hessienne"], relief6: ["multiplicateurs-lagrange"], relief7: ["integrales-multiples"], relief8: ["integrale-curviligne"],
  relief9: ["green-stokes"], relief10: ["descente-de-gradient"],
  // ---- Le papillon
  papillon1: ["equation-differentielle"], papillon2: ["equation-y-prime-ay-b"], papillon3: ["oscillateur-amorti-edo"], papillon4: ["portrait-de-phase"],
  papillon5: ["cauchy-lipschitz"], papillon6: ["lotka-volterra"], papillon7: ["stabilite-equilibre"], papillon8: ["chaos-lorenz"], papillon9: ["edp"],
  // ---- Les cercles qui dessinent
  cercles1: ["harmoniques"], cercles2: ["coefficients-fourier"], cercles3: ["serie-fourier"], cercles4: ["epicycles"], cercles5: ["parseval"],
  cercles6: ["transformee-fourier"], cercles7: ["espace-de-hilbert"], cercles8: ["integrale-lebesgue"], cercles9: ["compression"],
  // ---- Le tour du trou
  residus1: ["series-entieres"], residus2: ["fonctions-holomorphes"], residus3: ["transformations-conformes"], residus4: ["theoreme-cauchy"],
  residus5: ["theoreme-cauchy"], residus6: ["residus"], residus7: ["residus"], residus8: ["joukovski"],
  // ---- Le chemin le plus paresseux
  action1: ["forces-d-inertie"], action2: ["kepler-demontre"], action3: ["moment-d-inertie"], action4: ["oscillateurs-couples"],
  action5: ["moindre-action"], action6: ["moindre-action"], action7: ["theoreme-noether"], action8: ["hamiltonien"],
  // ---- Le tourbillon
  tourbillon1: ["pression-profondeur"], tourbillon2: ["conservation-du-debit"], tourbillon3: ["bernoulli"], tourbillon4: ["bernoulli", "fonction-deux-variables"],
  tourbillon5: ["viscosite"], tourbillon6: ["nombre-de-reynolds"], tourbillon7: ["navier-stokes"], tourbillon8: ["viscosite", "nombre-de-reynolds"],
  tourbillon9: ["portance"],
  // ---- La chambre en désordre
  desordre1: ["premier-principe"], desordre2: ["irreversibilite"], desordre3: ["moteur-thermique"], desordre4: ["pompe-a-chaleur"],
  desordre5: ["diagramme-de-phases"], desordre6: ["entropie-statistique"], desordre7: ["facteur-de-boltzmann"], desordre8: ["corps-noir"],
  desordre9: ["couleur-des-etoiles"],
  // ---- Les quatre phrases
  maxwell1: ["theoreme-de-gauss"], maxwell2: ["potentiel-electrique"], maxwell3: ["theoreme-d-ampere"], maxwell4: ["force-de-laplace"],
  maxwell5: ["loi-de-faraday"], maxwell6: ["equations-de-maxwell"], maxwell7: ["lumiere-sort-des-equations"], maxwell8: ["vecteur-de-poynting"],
  maxwell9: ["rayonnement-dipole"], maxwell10: ["diffusion-ciel-bleu"],
  // ---- L'arc-en-ciel sur la bulle
  franges1: ["interferences", "fentes-de-young"], franges2: ["chemin-optique"], franges3: ["chemin-optique", "interferences"], franges4: ["lames-minces"],
  franges5: ["interferometre"], franges6: ["diffraction"], franges7: ["reseaux"], franges8: ["polarisation"], franges9: ["laser"],
  franges10: ["ondes-gravitationnelles"],
  // ---- Le signal dans le bruit
  signal1: ["filtre-rc"], signal2: ["decibels-bode"], signal3: ["portes-logiques", "bit"], signal4: ["amplificateur"], signal5: ["echantillonnage"],
  signal6: ["quantification"], signal7: ["analyse-spectrale"], signal8: ["rapport-signal-bruit"], signal9: ["retroaction-stabilite"], signal10: ["pid"],
  // ---- Les jumeaux
  jumeaux1: ["vitesse-lumiere-invariante"], jumeaux2: ["simultaneite"], jumeaux3: ["dilatation-du-temps"], jumeaux4: ["contraction-des-longueurs"],
  jumeaux5: ["transformation-de-lorentz"], jumeaux6: ["muons"], jumeaux7: ["energie-relativiste"], jumeaux8: ["espace-temps"],
  jumeaux9: ["paradoxe-des-jumeaux"], jumeaux10: ["relativite-generale-apercu"],
  // ---- Le chat dans la boîte
  chat1: ["longueur-d-onde-de-broglie", "dualite-onde-particule"], chat2: ["fonction-d-onde"], chat3: ["equation-de-schrodinger"], chat4: ["puits-infini"],
  chat5: ["effet-tunnel"], chat6: ["heisenberg"], chat7: ["oscillateur-quantique"], chat8: ["notation-de-dirac"], chat9: ["spin"],
  chat10: ["superposition-intrication"],
  // ---- Le cristal et la puce
  cristal1: ["reseau-cristallin"], cristal2: ["modele-de-drude"], cristal3: ["loi-de-bragg"], cristal4: ["reseau-cristallin", "capacite-thermique"],
  cristal5: ["bandes-d-energie"], cristal6: ["dopage-jonction"], cristal7: ["dopage-jonction"], cristal8: ["transistor"], cristal9: ["led-cellule-solaire"],
  // ---- Le nuage
  nuage1: ["nombres-quantiques"], nuage2: ["orbitales-atomiques"], nuage3: ["regles-de-remplissage"], nuage4: ["periodicite-expliquee"],
  nuage5: ["geometrie-des-molecules"], nuage6: ["orbitales-moleculaires"], nuage7: ["orbitales-moleculaires"], nuage8: ["mesomerie-huckel"],
  nuage9: ["orbitales-frontieres"], nuage10: ["conjugaison-couleur"],
  // ---- La flèche courbe
  fleche1: ["nucleophile-electrophile"], fleche2: ["mecanisme-fleche-courbe"], fleche3: ["chiralite"], fleche4: ["substitutions"], fleche5: ["substitutions"],
  fleche6: ["eliminations-additions"], fleche7: ["eliminations-additions"], fleche8: ["carbonyle-organomagnesiens"], fleche9: ["aromaticite"],
  fleche10: ["strategie-de-synthese"], fleche11: ["strategie-de-synthese"],
  // ---- L'étal d'oranges
  etal1: ["empilements-compacts"], etal2: ["empilements-compacts"], etal3: ["empilements-compacts"], etal4: ["cristaux-ioniques-covalents", "liaison-ionique"],
  etal5: ["cristaux-ioniques-covalents"], etal6: ["cristaux-ioniques-covalents"], etal7: ["alliages"], etal8: ["alliages", "diagramme-de-phases"],
  etal9: ["defauts-dislocations"], etal10: ["groupes-d-espace"],
  // ---- La pente invisible
  descente1: ["enthalpie-de-reaction"], descente2: ["entropie-de-reaction"], descente3: ["enthalpie-libre"], descente4: ["potentiel-chimique"],
  descente5: ["constante-d-equilibre"], descente6: ["deplacer-un-equilibre", "constante-d-equilibre"], descente7: ["melanges-binaires"],
  descente8: ["potentiel-nernst", "enthalpie-libre"], descente9: ["ellingham"],
  // ---- Le col
  col1: ["temps-de-demi-reaction"], col2: ["loi-de-vitesse"], col3: ["loi-de-vitesse"], col4: ["arrhenius", "energie-d-activation"],
  col5: ["mecanisme-reactionnel"], col6: ["mecanisme-reactionnel"], col7: ["catalyseur"], col8: ["catalyse-enzymes"],
  col9: ["mecanisme-reactionnel", "conservation-du-debit"], col10: ["reactions-oscillantes"],
  // ---- Les bains
  bains1: ["couple-acide-base"], bains2: ["titrage-ph-metrique"], bains3: ["solution-tampon"], bains4: ["precipitation"], bains5: ["complexes"],
  bains6: ["potentiel-nernst"], bains7: ["diagramme-potentiel-ph"], bains8: ["batteries"], bains9: ["electrolyse"], bains10: ["courbes-courant-potentiel"],
  // ---- L'empreinte
  empreinte1: ["beer-lambert"], empreinte2: ["spectroscopie-infrarouge"], empreinte3: ["rmn"], empreinte4: ["rmn"], empreinte5: ["rmn"],
  empreinte6: ["spectrometrie-de-masse"], empreinte7: ["chromatographie"], empreinte8: ["enquete-structurale"], empreinte9: ["diffraction-rayons-x"],
  empreinte10: ["irm"],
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
