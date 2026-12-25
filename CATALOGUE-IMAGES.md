# CATALOGUE D'IMAGES — Archipel science
# Première passe de sourcing, nuit du 21 au 22 décembre 2026, par claude.ai.
#
# But : pour chaque carte, une image RÉELLE en licence libre (domaine public ou
# Creative Commons), vérifiée sur sa source, à intégrer par Claude Code dans
# jeu-physique/public/images/ (avec attribution).
#
# RÈGLES
# - Aucune URL inventée : chaque entrée cite une page source consultée.
# - licence : "DP" (domaine public), "CC BY", "CC BY-SA", "CC0", ou "à confirmer".
# - page   : la page source à ouvrir (Claude Code y récupère le fichier).
# - fichier: nom proposé, convention <savant>-<annee>-<sujet>.<ext> comme les six déjà là.
# - exact / arrange : ce que l'image montre vraiment, dans l'esprit de la règle du dépôt.
# - Pour un savant VIVANT : pas de fichier embarqué, lien seulement. (Aucun ici : tous anciens.)
#
# Les six déjà dans le jeu (public/images/) ne sont pas re-sourcées :
#   galilee-1610-sidereus, galilee-1638-pendule-au-clou, hooke-1678-planche-ressorts,
#   huygens-1673-planche-horloge, skylab-1973-bean-chaise, young-1807-energy.

sections:

  - nom: "A — Les cartes à histoire (physique et chimie)"
    entrees:

      - carte: c1
        sujet: "La pile de Volta (1800) — la première pile électrique"
        image: "Gravure / schéma de la pile voltaïque"
        licence: "DP"
        page: "https://commons.wikimedia.org/wiki/File:Voltaic_pile_battery.png"
        source: "Wikimedia Commons (dessin de la pile de Volta, 1800), domaine public"
        fichier: "volta-1800-pile.png"
        exact: "L'empilement disques métal / carton imbibé décrit par Volta en 1800."
        arrange: "Dessin schématique moderne, pas la gravure d'époque."
        alt: "Gravure originale de James Basire, Philosophical Transactions vol. 90 (1800) — Linda Hall / Royal Society, licence à confirmer."

      - carte: c2
        sujet: "Le gazomètre de Lavoisier (1789) — défaire et refaire l'eau"
        image: "Planche du gazomètre, Traité élémentaire de chimie (1789), gravée par Marie-Anne Paulze Lavoisier"
        licence: "DP"
        page: "https://wellcomecollection.org/works/pawre347"
        source: "Wellcome Collection / Science History Institute — Traité élémentaire de chimie, Paris, 1789, planche du grand gazomètre"
        fichier: "lavoisier-1789-gazometre.jpg"
        exact: "L'appareil de mesure des gaz (gazomètre) conçu par Meusnier, dessiné dans le Traité de 1789."
        arrange: "Planche gravée d'époque ; non colorisée."

      - carte: c4
        sujet: "Les symboles d'atomes de Dalton (1808)"
        image: "Page des symboles, A New System of Chemical Philosophy (1808)"
        licence: "DP"
        page: "https://commons.wikimedia.org/wiki/File:A_New_System_of_Chemical_Philosophy_fp.jpg"
        source: "Wikimedia Commons — John Dalton (1808), domaine public (publié avant 1930 ; Dalton mort en 1844)"
        fichier: "dalton-1808-symboles.jpg"
        exact: "Les signes ronds que Dalton a choisis pour les éléments et leurs poids relatifs."
        arrange: "Rien : fac-similé de la page du livre."

  - nom: "A — Les cartes à histoire (physique, suite)"
    entrees:

      - carte: v4
        sujet: "La pompe à air de Boyle (1660) — le ressort de l'air"
        image: "Gravure dépliante de la machine pneumatique, New Experiments (1660)"
        licence: "DP"
        page: "https://commons.wikimedia.org/wiki/File:Boyle_air_pump.jpg"
        source: "Wikimedia Commons — Robert Boyle, New Experiments Physico-Mechanicall (1660), domaine public"
        fichier: "boyle-1660-pompe-a-air.jpg"
        exact: "La pompe à air construite par Hooke pour Boyle, avec sa cloche de verre."
        arrange: "Gravure d'époque."
        alt: "Science History Institute, « Pneumatical engine and components » (1660), Public Domain Mark 1.0."

      - carte: air1
        sujet: "Les hémisphères de Magdebourg (Guericke, 1654) — le poids de l'air"
        image: "Gravure de l'expérience des attelages ne séparant pas les deux hémisphères vidés d'air"
        licence: "DP"
        page: "https://commons.wikimedia.org/wiki/Category:Magdeburg_hemispheres"
        source: "Gravure d'après Gaspar Schott / Otto von Guericke (XVIIe s.), domaine public — via Wikimedia Commons"
        fichier: "guericke-1654-hemispheres-magdebourg.jpg"
        exact: "L'expérience publique : deux attelages ne parviennent pas à séparer la sphère de cuivre vidée de son air."
        arrange: "Gravure d'époque ; la scène est mise en valeur par l'artiste."

      - carte: ep2
        sujet: "Galilée et l'isochronisme (le lustre de Pise)"
        image: "Portrait de Galilée par Justus Sustermans (1636)"
        licence: "DP"
        page: "https://commons.wikimedia.org/wiki/File:Galileo-sustermans.jpg"
        source: "Wikimedia Commons — portrait par Justus Sustermans (reproduction fidèle d'une œuvre 2D du domaine public)"
        fichier: "galilee-1636-portrait-sustermans.jpg"
        exact: "Le visage de Galilée, peint de son vivant par le peintre de cour des Médicis."
        arrange: "Portrait ; sans rapport direct avec le lustre (l'anecdote du lustre reste 'vrai ou légende ?')."
        alt: "La lampe de la cathédrale de Pise ('lampada di Galileo') — à sourcer séparément."

      - carte: ep6a
        sujet: "Newton, la Terre aplatie et l'horloge de Richer (Principia, 1687)"
        image: "Page de titre des Philosophiae Naturalis Principia Mathematica (1687)"
        licence: "DP"
        page: "https://commons.wikimedia.org/wiki/File:Newton_-_Principia_(1687),_title,_p._5,_color.jpg"
        source: "Wikimedia Commons — Isaac Newton, Principia, 1re édition (1687), domaine public"
        fichier: "newton-1687-principia-titre.jpg"
        exact: "La page de titre de l'ouvrage où Newton rapporte l'horloge ralentie de Richer (livre III)."
        arrange: "Fac-similé de la page ; version colorisée du scan."
        alt: "Portrait de Newton par Godfrey Kneller (1689), Commons, domaine public."

  - nom: "A — Les cartes à histoire (chimie, à confirmer)"
    entrees:

      - carte: c3
        sujet: "Les modèles de boules de croquet de Hofmann (1865) — le méthane"
        image: "Les modèles moléculaires de Hofmann (Royal Institution, 1865)"
        licence: "à confirmer"
        page: "https://dataphys.org/list/hofmanns-croquet-ball-models/"
        source: "Royal Institution / blog H. Rzepa (Imperial College) — photo des modèles originaux ; licence à vérifier avant usage"
        fichier: "hofmann-1865-modeles-croquet.jpg"
        exact: "Les boules colorées reliées par des tiges, plates, montrées par Hofmann en 1865."
        arrange: "Photo d'objets conservés ; à défaut de licence libre, se rabattre sur l'alternative."
        alt: "Portrait de August Wilhelm von Hofmann (mort en 1892) OU de van 't Hoff (mort en 1911) — Wikimedia Commons, domaine public (certain)."

  - nom: "A — Les cartes à histoire (physique, suite 2)"
    entrees:

      - carte: ep5b
        sujet: "Coriolis et le ½mv² (l'énergie cinétique nommée)"
        image: "Portrait gravé de Gaspard-Gustave de Coriolis (1841)"
        licence: "DP"
        page: "https://commons.wikimedia.org/wiki/File:Gaspard-Gustave_de_Coriolis.jpg"
        source: "Wikimedia Commons — gravure de Z. Belliard (1841), domaine public"
        fichier: "coriolis-1841-portrait.jpg"
        exact: "Le visage de Coriolis, qui a posé le facteur ½ dans l'énergie du mouvement."
        arrange: "Portrait gravé ; une seule image connue de lui."

      - carte: ep7a
        sujet: "Herschel et la chaleur au-delà du rouge (l'infrarouge, 1800)"
        image: "Portrait de William Herschel par Lemuel Francis Abbott (1785)"
        licence: "DP"
        page: "https://commons.wikimedia.org/wiki/File:William_Herschel01.jpg"
        source: "Wikimedia Commons — portrait par L. F. Abbott (1785), domaine public (reproduction fidèle d'une œuvre 2D ancienne)"
        fichier: "herschel-1785-portrait.jpg"
        exact: "Le visage de Herschel, qui a mesuré la chaleur au-delà du rouge du spectre."
        arrange: "Portrait ; le dépôt notait qu'aucune image de l'expérience n'était sous licence libre — le portrait, lui, l'est."

      - carte: v3
        sujet: "Mersenne et les lois des cordes (Harmonie universelle, 1636)"
        image: "Portrait de Marin Mersenne"
        licence: "DP"
        page: "https://commons.wikimedia.org/wiki/File:Marin_mersenne.jpg"
        source: "Wikimedia Commons — portrait ancien de Mersenne (XVIIe s.), domaine public"
        fichier: "mersenne-portrait.jpg"
        exact: "Le visage de Mersenne, qui a énoncé les lois de la corde vibrante."
        arrange: "Portrait."
        alt: "Page de titre de l'Harmonie universelle (Paris, 1636), domaine public — à sourcer."

      - carte: v5
        sujet: "Young et la cuve à ondes (interférences, 1802)"
        image: "Croquis de Young des deux séries d'ondes qui se rencontrent"
        licence: "DP"
        page: "https://commons.wikimedia.org/wiki/File:Young_Diffraction.png"
        source: "Wikimedia Commons — croquis d'interférences de Thomas Young (Lectures, 1807), domaine public"
        fichier: "young-1807-interferences.png"
        exact: "Le dessin même de Young : deux foyers A et B, les ondes se renforcent ou s'annulent en C, D, E, F."
        arrange: "Scan du dessin d'époque (version recadrée) ; une version SVG re-vectorisée existe aussi."

      - carte: v6
        sujet: "Young et les deux fentes (grains ou onde, 1803)"
        image: "Planche XXX des Lectures de Young (1807), figure de la double fente"
        licence: "DP"
        page: "https://commons.wikimedia.org/wiki/File:Young-Thomas-Lectures1807-Plate_XXX-fig442-dbl_slit.jpg"
        source: "Wikimedia Commons — Thomas Young, A Course of Lectures (1807), planche XXX, domaine public (PD-1923)"
        fichier: "young-1807-double-fente.jpg"
        exact: "La figure gravée par Young lui-même pour la double fente."
        arrange: "Détail de la planche XXX du livre."

  - nom: "A — Les cartes à histoire (maths)"
    entrees:

      - carte: m1
        sujet: "Plimpton 322 — la tablette babylonienne (~1800 av. n.è.)"
        image: "Photographie de la tablette d'argile Plimpton 322"
        licence: "DP"
        page: "https://commons.wikimedia.org/wiki/File:Plimpton_322.jpg"
        source: "Wikimedia Commons — tablette de la collection G. A. Plimpton, université Columbia (reproduction fidèle d'une œuvre 2D ancienne), domaine public"
        fichier: "plimpton-322-tablette.jpg"
        exact: "La tablette elle-même : quatre colonnes, quinze lignes, en écriture cunéiforme ; la partie gauche est cassée."
        arrange: "Photo de l'objet conservé à Columbia."

      - carte: m3
        sujet: "Euclide et les Éléments (~300 av. n.è.)"
        image: "Papyrus d'Oxyrhynque (P.Oxy. I 29) — fragment des Éléments, livre II, proposition 5"
        licence: "DP"
        page: "https://commons.wikimedia.org/wiki/File:P._Oxy._I_29.jpg"
        source: "Wikimedia Commons — un des plus anciens diagrammes connus d'Euclide (75-125 apr. n.è.), domaine public ; origine du scan : math.ubc.ca/~cass/Euclid/papyrus"
        fichier: "euclide-oxyrhynque-papyrus.jpg"
        exact: "Un fragment réel des Éléments sur papyrus, avec son diagramme (livre II, prop. 5)."
        arrange: "Le titre exact du fichier Commons est à vérifier (P.Oxy. I 29) ; alternative CC BY : worldhistory.org/image/1280."

      - carte: m4
        sujet: "Apollonius et les Coniques (~200 av. n.è.)"
        image: "Frontispice gravé des Coniques (Apollonii Pergaei Conicorum libri octo, éd. Halley, Oxford, 1710)"
        licence: "DP"
        page: "https://digitalcollections.nypl.org/collections/apollonii-pergaei-conicorum-libri-octo-et-sereni-antissensis-de-sectione"
        source: "New York Public Library Digital Collections — domaine public (œuvre ancienne)"
        fichier: "apollonius-1710-coniques-frontispice.jpg"
        exact: "La page gravée d'une édition des Coniques, le traité en huit livres d'Apollonius."
        arrange: "Édition imprimée de 1710 (Halley), pas le manuscrit grec."
        alt: "Portrait imaginaire d'Apollonius (éd. de 1537), Wikimedia Commons, domaine public ; ou un schéma des sections coniques (à fabriquer nous-mêmes)."

      - carte: parts
        sujet: "Les parts du gâteau — les fractions (papyrus Rhind, ~1550 av. n.è.)"
        image: "Photographie du papyrus mathématique Rhind"
        licence: "DP"
        page: "https://commons.wikimedia.org/wiki/File:Rhind_Mathematical_Papyrus.jpg"
        source: "Wikimedia Commons — British Museum (pBM 10057/10058), reproduction fidèle d'une œuvre 2D ancienne, domaine public"
        fichier: "rhind-1550-papyrus.jpg"
        exact: "Le papyrus égyptien où se lisent des fractions (les fractions 'unitaires' égyptiennes)."
        arrange: "Photo d'un fragment du rouleau conservé au British Museum."

      - carte: m2
        sujet: "Thalès et la grande pyramide (mesurer par l'ombre)"
        image: "Photographie de la grande pyramide de Gizeh"
        licence: "CC BY-SA"
        page: "https://commons.wikimedia.org/wiki/File:Egypt-12B-055_(2217509598).jpg"
        source: "Wikimedia Commons — photo sous licence Creative Commons Attribution-ShareAlike 2.0 (attribution à reporter)"
        fichier: "gizeh-grande-pyramide.jpg"
        exact: "La grande pyramide telle qu'elle est aujourd'hui (revêtement lisse en grande partie perdu)."
        arrange: "Photo moderne ; CC BY-SA, donc crédit auteur obligatoire."
        alt: "Gravure ancienne de Thalès mesurant la pyramide par son ombre — domaine public, à sourcer, pour coller à l'anecdote."

      - carte: m5
        sujet: "Hipparque — le catalogue d'étoiles et la précession"
        image: "Gravure ancienne d'Hipparque observant le ciel"
        licence: "DP"
        page: "https://commons.wikimedia.org/wiki/Category:Hipparchus"
        source: "Wikimedia Commons — plusieurs gravures anciennes (p. ex. Cosmographicall Glasse de W. Cunningham, 1559 ; détail de L'École d'Athènes de Raphaël), domaine public"
        fichier: "hipparque-gravure.jpg"
        exact: "Une représentation ancienne d'Hipparque, l'astronome au catalogue d'étoiles."
        arrange: "Portrait imaginaire (aucun portrait d'époque) ; choisir le fichier précis sur Commons."

      - carte: m6
        sujet: "D'Alembert, Euler et la corde vibrante (1747)"
        image: "Portrait de Jean le Rond d'Alembert (d'après M. Q. de La Tour, 1753)"
        licence: "DP"
        page: "https://commons.wikimedia.org/wiki/File:Jean_Le_Rond_d'Alembert,_by_French_school.jpg"
        source: "Wikimedia Commons — d'après le pastel de Maurice Quentin de La Tour (1753), domaine public (PD-Art)"
        fichier: "dalembert-1753-portrait.jpg"
        exact: "Le visage de d'Alembert, qui a écrit l'équation de la corde vibrante."
        arrange: "Portrait ; Euler pourrait l'accompagner (voir alt)."
        alt: "Portrait de Leonhard Euler par J. E. Handmann (~1756), Wikimedia Commons, domaine public — pour l'autre moitié de l'histoire."

      - carte: v2
        sujet: "Jean Bernoulli et la corde chargée de masses (1727)"
        image: "Portrait de Johann (Jean) Bernoulli (d'après J. R. Huber)"
        licence: "DP"
        page: "https://commons.wikimedia.org/wiki/File:Johann_Bernoulli2.jpg"
        source: "Wikimedia Commons — d'après le tableau de Johann Rudolf Huber (~1742), domaine public (PD-Art)"
        fichier: "bernoulli-jean-portrait.jpg"
        exact: "Le visage de Jean Bernoulli, qui a traité la corde chargée de masses ponctuelles."
        arrange: "Portrait."

  - nom: "A — Cartes à histoire sans image libre (noté pour mémoire)"
    entrees:

      - carte: ep7b
        sujet: "Elmer Imes et le spectre de HCl (1919)"
        image: "—"
        licence: "pas d'image libre trouvée"
        page: "—"
        source: "Le dépôt notait déjà : la photo d'Imes n'est pas sous licence libre, et son spectre n'a pas été trouvé numérisé sous licence compatible."
        fichier: "—"
        exact: "—"
        arrange: "À laisser sans image, OU fabriquer nous-mêmes un graphe du spectre de HCl (deux bandes vers 1,76 et 3,46 µm) à partir de données publiques — pas une reproduction de la figure de 1919."

      - carte: ep3a
        sujet: "L'inertie (le mot, Galilée/Newton)"
        image: "—"
        licence: "optionnel"
        page: "—"
        source: "Carte abstraite (logique, sans écran). Pas d'image nécessaire ; à défaut, réutiliser un portrait de Galilée ou de Newton déjà listé."
        fichier: "—"
        exact: "—"
        arrange: "—"

  - nom: "B — Science réelle (instruments et missions d'aujourd'hui)"
    note: "À rattacher à une notion du domaine indiqué (astronomie, particules, atmosphère…). Ces images relient une loi ou un instrument de la carte à l'endroit où il sert aujourd'hui, comme Jérôme l'a demandé (CNRS, NASA, ESA, CERN…)."
    entrees:

      - carte: "(astronomie / infrarouge)"
        sujet: "Le télescope James Webb — les Piliers de la création (infrarouge)"
        image: "Les Piliers de la création vus par Webb (NIRCam)"
        licence: "DP"
        page: "https://commons.wikimedia.org/wiki/File:Pillars_of_Creation_(NIRCam_Image).png"
        source: "NASA/ESA/CSA/STScI — domaine public (œuvre de la NASA)"
        fichier: "jwst-2022-piliers-creation.png"
        exact: "Une vraie image du JWST, en lumière infrarouge, de la nébuleuse de l'Aigle."
        arrange: "Couleurs reconstruites à partir de filtres infrarouges (c'est dit dans la légende NASA)."
        pont: "Beau pont avec ep7a (Herschel et la chaleur au-delà du rouge) : l'infrarouge, deux siècles plus tard."

      - carte: "(particules / énergie)"
        sujet: "Le LHC au CERN — le détecteur ATLAS"
        image: "La caverne du détecteur ATLAS (LHC, CERN)"
        licence: "CC BY-SA"
        page: "https://commons.wikimedia.org/wiki/File:CERN_Atlas_Caverne.jpg"
        source: "Wikimedia Commons — photo de Nikolai Schwerg, CC BY-SA 3.0 (crédit à reporter)"
        fichier: "cern-atlas-detecteur.jpg"
        exact: "Le détecteur ATLAS pendant son assemblage, à l'échelle humaine visible."
        arrange: "Photo ; CC BY-SA, donc crédit auteur obligatoire. (Les images du site du CERN, elles, sont © CERN non commercial — préférer ce fichier Commons.)"

      - carte: "(atmosphère / Terre)"
        sujet: "La Terre vue de l'espace — Blue Marble (NASA)"
        image: "La « Bille bleue » (Blue Marble)"
        licence: "DP"
        page: "https://commons.wikimedia.org/wiki/File:The_Blue_Marble.jpg"
        source: "NASA (Reto Stöckli, Robert Simmon) — domaine public (œuvre de la NASA)"
        fichier: "nasa-blue-marble.jpg"
        exact: "La Terre et son atmosphère, image composite en vraies couleurs."
        arrange: "Mosaïque de données satellite (MODIS) projetée sur une sphère."
        pont: "Pont avec air1 (le poids de l'air) : la fine couche d'atmosphère au bord de la mer."

      - carte: "(astrométrie / étoiles)"
        sujet: "Gaia (ESA) — cartographier le ciel"
        image: "Le satellite Gaia devant la Voie lactée qu'il a cartographiée"
        licence: "CC BY-SA"
        page: "https://commons.wikimedia.org/wiki/File:Gaia_spacecraft.jpeg"
        source: "ESA/ATG medialab ; Voie lactée : ESA/Gaia/DPAC — CC BY-SA 3.0 IGO (crédit à reporter)"
        fichier: "esa-gaia-satellite.jpg"
        exact: "Vue d'artiste du satellite ; le fond du ciel, lui, est fait des vraies données de 1,8 milliard d'étoiles."
        arrange: "Le satellite est une illustration ; le ciel est réel. CC BY-SA IGO, crédit obligatoire."
        pont: "Pont avec m5 (Hipparque et son catalogue d'étoiles) : le même geste, 2000 ans après, pour un milliard d'étoiles."
