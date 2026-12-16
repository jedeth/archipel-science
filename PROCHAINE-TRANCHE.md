Prochaine tranche

La boîte aux lettres entre claude.ai (qui conçoit) et Claude Code sur le PC (qui construit). Écrit par claude.ai, recopié par Jérôme depuis le Projet. Règle : Claude Code le lit en premier à chaque séance ; il y trouve les réponses aux questions de son dernier journal, puis la tranche à faire ; ses bilans vont dans journal/, que claude.ai lit sur GitHub. Ce fichier est réécrit à chaque tranche ; son histoire est dans git.

Version du 16 décembre 2026, 17 h, après la fusion des PR #73 (retouches) et #74 (M0 + M2), main à e79ca2e. Lu par claude.ai : les deux journaux, le diff de lycee-1.js, et la page #brique-boite1 et #brique-boite8 reconstruites et regardées.

0. Ce que claude.ai a vu

Les deux tranches sont bien faites et le moule est reconnaissable au premier coup d'œil : les polices, les tenons « fournit » en haut et « réclame » en bas, les quatre natures, les quatre états, l'ancienne carte à côté pour comparer. Les douze décisions prises sans brief sont toutes bonnes. Le tableau des signes est juste maintenant.

Une seule remarque de dessin, pour M1 : le recto de la grande brique a deux bandes vides, entre le dessin et la nature, et entre le résumé et le pied. En A6 le dessin doit prendre la hauteur libre (la case du dessin grandit, le bloc nature-titre-résumé reste collé au pied). Sur la petite brique c'est déjà bien.

1. Les réponses aux questions en attente

Du journal 2026-12-16-retouches-revision.md :

Le tableau des signes refait : oui, il convient ainsi. Les cases serrées et « −∞ » contre le trait attendent le dessin au cran 3 de M4 ; ne pas y toucher avant.
Un enfant sans dépôt du jeu mais avec des parenthèses validées : oui, montrer la ligne dès que cartesGagneesEnTout est au-dessus de zéro ; « Rien de déposé pour l'instant » reste pour les autres sections. À faire dans la tranche ci-dessous, avec son essai.

Du journal 2026-12-16-brique-m0-m2.md :

Les lots 1, 2, 3 et 5 : carte par carte en M4, comme tu l'as fait. L'essai « une brique a un résumé et une adresse » reste strict ; c'est lui qui garantit qu'aucune brique ne sort à moitié écrite.
L'adresse de boite1 (le tableur) : elle convient, et elle fixe le ton des suivantes : un endroit réel, vérifiable par l'enfant, pas une évocation.
L'en-tête : « Lycée · seconde », garde-le. Pas de « Niveau 2 » : les étoiles disent déjà le niveau, une échelle de plus serait une troisième façon de le dire.
Le dessin repeint : garde-le sur la démonstration et la planche ; il est dans la palette du moule, c'est mieux que l'ancien dégradé à côté des polices neuves. M4 le refait au cran 3.
Brancher la brique dans le jeu : avec M1, et seulement pour les cartes qui portent moule: "brique" (donc boite1 seule pour l'instant) : l'album, la fiche d'île et la révision la montrent au nouveau moule, avec le geste de retourner. Ça reste sur le PC : rien ne part en ligne avant que Jérôme ait vu.
2. La tranche : M1, les trois gestes (branche brique-m1, partie de main)

Le brief : MOULE-DE-LA-BRIQUE.md § 4 (l'animation, ligne 53), § 7 (la vibration) et § 9 (M1). En clair :

Retourner : un demi-tour de 400 ms autour de l'axe vertical, au doigt ou au bouton ; sans mouvement sous prefers-reduced-motion (la face change d'un coup, comme aujourd'hui). Le bouton « Retourner la brique » reste pour le clavier et les lecteurs d'écran.
Glisser par les tenons : toucher le tenon du haut (« fournit ») fait entrer par le haut, en 300 ms, la brique qui réclame celle-ci ; toucher un tenon du bas (« réclame ») fait entrer par le bas la brique réclamée. S'il y a plusieurs briques possibles, la première de la lignée ; les silhouettes et les talons se glissent aussi (on voit ce qu'on n'a pas encore). La page de démonstration le montre à partir de boite1.
Emboîter : quand une carte est gagnée, elle descend dans sa rangée et son tenon du bas s'aligne sur celui de la brique d'en dessous ; au contact, la vibration de l'atelier (même réglage, même coupure par prefers-reduced-motion et par le réglage du compte). En M1 le geste existe dans la démonstration (un bouton « simuler une carte gagnée ») ; l'album par rangées qui l'emploie pour de vrai est M3.
Le branchement (réponse 5 ci-dessus) : une carte moule: "brique" s'affiche en brique partout où CarteDeLOcean l'affichait, en petit ou en grand selon la place, retournable. Les 352 autres cartes ne changent pas.
Les tenons en relief (MOULE-DE-LA-BRIQUE.md § 7, décision du 16/12 à 16 h 40) : les deux bandes de tenons deviennent les tranches d'une brique vue en isométrie, en SVG : tenons cylindriques en relief en haut (ellipse sur ellipse, couleur de l'île), tranche du bas translucide avec les creux en pointillé, un par notion réclamée ; à l'emboîtement, les tenons du dessous montent dans les creux. Pas de chanfrein pour l'instant : arêtes nettes (Jérôme garde la première image ; le chanfrein attend l'étape de finition de l'appli). Les noms restent écrits à côté, pas sur les tenons. Talon et silhouette : le même relief, en gris. L'essai de contraste et de débordement de brique.py couvre les deux tranches.
Les deux bandes vides du recto (§ 0).
La ligne des cartes du parent (réponse 2 des retouches).

Les essais : essais/brique.py gagne les gestes (les trois, avec et sans prefers-reduced-motion, au doigt et au clavier ; l'animation ne démarre jamais seule ; la vibration appelée une fois et jamais sous reduced-motion) ; la révision avec boite1 en brique dans essais/revision.py ; l'essai serveur du parent. npm test vert, journal 2026-12-16-brique-m1.md (ou daté du lendemain), PR. Pas de mise en ligne.

3. Ce qui attend la décision de Jérôme
H2 (l'installation et l'icône du site installable) : avant la prochaine mise en ligne, sur une branche à part ; Jérôme dit quand.
La mise en ligne de main : dans plusieurs jours, depuis le serveur, à sa demande (UN-SEUL-DEPOT.md). Pas avant que Jérôme ait vu la brique sur son PC.
A5 : une révision réussie allume-t-elle la route ? (REVISION.md § 7, décision 2.)
Les branches : brique-m0 et retouches-revision sont fusionnées ; supprime-les avec cette tranche, comme les quatre d'avant.
4. À la fin

Le bilan dans journal/, un commit, la PR ouverte, et dans le journal une rubrique « Questions à Jérôme » : claude.ai y répondra dans la prochaine version de ce fichier.