# PROCHAINE TRANCHE — PAUSE : la pré-version V2 pour le test des garçons

*La boîte aux lettres entre claude.ai (qui conçoit) et Claude Code (qui construit). Écrit par claude.ai le 20 décembre 2026, recopié à la racine du clone, puis « lis PROCHAINE-TRANCHE.md et fais-le ». Ses bilans vont dans journal/.*

## Le but

main à b8f6875. On fait une pause dans le contenu pour poser une pré-version V2 que Côme, Saul et Lélio pourront installer et tester pour de vrai. Pas de nouvelle île : on rend l'existant installable proprement, on vérifie la remise à zéro, et on écrit la check-list de mise en service. Jérôme garde la main : rien n'est mis en ligne par Claude Code.

Ce qu'on a vérifié à l'audit, et qu'on ne refait pas :

- La remise à zéro marche déjà pour la V2. Les étapes traversées (donc les briques gagnées) viennent du journal (progression.svelte.js, depuis le 3/12). La remise à neuf (olympiade/outils/compte.js remettre-a-neuf) écrit un fait daté « parcours effacé » : tous les appareils, même les vieux téléphones des garçons, repartent de zéro, sans re-pousser leurs anciennes cartes. La boîte de révision se recalcule à partir du journal, donc elle se vide aussi.
- Le service worker (hors-ligne/sw.js) installe une copie neuve et la remplace au lancement suivant quand la VERSION change : après un déploiement, un appareil déjà installé passe à la V2 tout seul.

Ce qui manque pour un test propre : l'icône et le nom à l'installation (H2, pas fait), un filet de vérification de la remise à zéro côté V2, et une check-list pour Jérôme.

## Partie A — H2 : l'icône et le manifeste d'installation (le vrai travail)

Aujourd'hui le site s'installe mais sans icône ni nom propres. Les SVG de l'icône « B » (l'île-étoile) existent dans outils/icone/ ; « rien ne s'en sert encore » (son LISEZ-MOI).

- Tirer les PNG des SVG icone-b.svg (cadre arrondi, pour les onglets et le PC) et icone-b-decoupable.svg (sans cadre, pour Android qui découpe), aux tailles usuelles (192, 512, et un maskable 512 depuis la découpable ; un apple-touch-icon 180).
- Un manifeste web (manifest.webmanifest) : name « Archipel science », short_name « Archipel », start_url, display: "standalone", background_color et theme_color aux couleurs de l'appli, les icons (dont un "purpose": "maskable").
- Le brancher dans index.html : <link rel="manifest">, <link rel="apple-touch-icon">, <meta name="theme-color">.
- L'inclure dans la copie hors ligne : le manifeste et les PNG entrent dans la liste de outils/hors-ligne/fabriquer.mjs (via src/hors-ligne/regles.js), pour que l'install marche sans réseau.
- Vérifier : npm run build, puis une capture de l'écran d'installation (le nom et l'icône sur l'écran d'accueil) ; l'icône n'est pas floue, le maskable ne se fait pas rogner le dessin.

Il y a un doc INSTALLER-EN-LOCAL.md (la route A) : mets-le à jour avec H2.

## Partie B — le filet : vérifier la remise à zéro côté V2

Un essai (node ou Playwright) qui part d'un compte ayant gagné des briques, révisé, ouvert « Aujourd'hui », lance la remise à neuf, et vérifie qu'ensuite :

- « Aujourd'hui » propose de nouveau une première découverte (aucune étape traversée) ;
- « Mon album » est vide (monAlbum(traverses) → 0 carte) ;
- la boîte de révision est vide (aucune carte due) ;
- un appareil qui tenait l'ancien état (son jeu-physique:parcours:v1 plein) ne le re-pousse pas : le fait daté « parcours effacé » gagne (c'est la règle neuveDepuis).

Les clés d'interface pures qui ne passent pas par le journal (jeu-physique:aujourd-hui:v1 la discipline du jour, jeu-physique:accueil le choix d'accueil, chimiodex:v1, atelier-formules:v1) survivent à la remise à zéro, mais ne portent aucune progression : confirme qu'elles ne font pas réapparaître de carte ni de révision. Si l'une d'elles ressuscitait quoi que ce soit, note-le — on ajouterait son effacement au « parcours effacé ».

## Partie C — une case « Repartir de zéro » sur la page du parent (pratique, à l'avis de Jérôme)

Aujourd'hui, la remise à zéro complète passe par la ligne de commande sur le serveur (remettre-a-neuf). La page du parent n'a qu'un « Réinitialiser tout » léger (les tentatives d'exercices, en gardant dragon et records). Pour le test, une case « Repartir de zéro » sur la page du parent, qui lance la vraie remise à neuf d'un enfant (le fait daté + la progression de l'appli + la copie de sauvegarde), serait plus commode et plus sûre qu'un SSH.

- Elle demande une confirmation ferme (retaper le prénom de l'enfant, par exemple), car elle efface les cartes gagnées.
- Elle réutilise la fonction existante de compte.js (ne pas en écrire une seconde).
- C'est optionnel : si Jérôme préfère garder la commande, on saute cette partie. Question à Jérôme : la case sur la page du parent, ou la commande suffit ?

## Partie D — le smoke test de bout en bout


Un parcours Playwright qui joue le fil d'un enfant sur la pré-version, pour garantir qu'elle tient avant la mise en ligne :

- se connecter sur un compte d'essai, atterrir sur « Aujourd'hui » (l'accueil par défaut) ;
- faire la séance : la découverte, l'entraînement, une révision ;
- gagner une brique, la voir dans « Mon album » ;
- réviser le lendemain (horloge simulée) ;
- couper le réseau, jouer, revenir : la réconciliation au retour (H3).

Au moins pour une 2de (comme Côme). Vérifie aussi, plus légèrement, que « Aujourd'hui » compose bien pour une 4e (Saul) et un primaire (Lélio) : leur classe pointe sur un parcours en service (PARCOURS, pas EN_PREPARATION), et le contenu de première leur reste caché.

## Partie E — la check-list de mise en service (pour Jérôme)

Un doc court MISE-EN-SERVICE.md (ou une section d'INSTALLER-EN-LOCAL.md), la suite des gestes que Jérôme fera, dans l'ordre :

- npm run build du jeu (dist/ + la copie hors ligne + le manifeste).
- Déployer olympiade (le docker compose existant) sur Scaleway ; le serveur sert dist/ en lecture seule.
- Remettre chaque enfant à zéro : remettre-a-neuf come, saul, lelio (ou la case de la partie C). Rappeler que la sauvegarde d'avant est gardée (data/avant-remise-a-neuf/).
- Installer la PWA sur chaque appareil (le bouton « Installer » / « Ajouter à l'écran d'accueil ») ; vérifier que l'appareil passe bien à la nouvelle VERSION (relancer une fois).
- Vérifier qu'un enfant connecté atterrit sur « Aujourd'hui » et part d'une page vierge.
- Le repli : rien n'était en ligne ; en cas de souci, la version d'avant et les sauvegardes sont là.

## Ce que cette tranche ne fait pas


Pas de nouvelle île, pas de nouveau contenu. Pas l'APK (route Capacitor, abandonnée). Pas l'administration complète du parent (V2-F suite). La décision A5 (une révision réussie allume-t-elle la lanterne ?) touche l'expérience du test : question ouverte pour Jérôme — on peut la trancher avant ou laisser la lanterne éteinte pour ce premier test.

## Les règles (rappel)

- Rien en ligne sans l'accord de Jérôme : cette tranche prépare, elle ne déploie pas.
- Jamais les comptes des enfants touchés par Claude Code : la remise à zéro est un outil que Jérôme lance ; les données des enfants restent sur le serveur.
- Commentaires en français. Dater avec git log. Clés jamais renommées. Pas de score, de verrou, de chrono. L'install et le jeu marchent hors ligne (polices comprises).
- Une branche, un journal dans journal/, une PR. npm test à la racine au vert.

## Le journal


Dans journal/2026-12-20-pre-version-v2.md : H2 (l'icône, le manifeste, l'install capturée), le filet de la remise à zéro, la case parent si faite, le smoke test, la check-list. Mets ARCHITECTURE.md, INSTALLER-EN-LOCAL.md et V2-PLAN-DE-REFONTE.md à jour (H2 fait, la pré-version). Et tes questions s'il en reste.
