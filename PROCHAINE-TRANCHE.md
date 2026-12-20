# PROCHAINE TRANCHE — rendre l'appli installable partout, puis la synchro pour serveur intermittent

*La boîte aux lettres entre claude.ai (qui conçoit) et Claude Code (qui construit — ici, dans le VS Code du serveur Scaleway). Écrit par claude.ai le 20 décembre 2026, à lire à la racine du clone, puis « lis PROCHAINE-TRANCHE.md et fais-le ». Jérôme n'a pas retouché le dépôt depuis. Rien en ligne sans son accord : Claude Code prépare et vérifie, Jérôme déploie.*

*(Recopié ici par Claude Code le 20/12, à partir du texte que Jérôme a collé dans la conversation. Le bilan : `journal/2026-12-20-installable-et-synchro.md`. La partie 2 était déjà faite et en ligne (PR #98) quand ce brief est arrivé : il avait été écrit sur `main` à `e314020`. La version précédente de ce fichier, la synchro seule : `git show e8df7d5:PROCHAINE-TRANCHE.md`.)*

## Où on en est

main à e314020. La pré-version V2 (H2 : l'icône et le manifeste) et « la course aux maths » (la séance commune aux trois enfants) sont fusionnées. En testant l'installation sur son téléphone Android (compte parent, jeu ouvert directement), Jérôme a buté : « installation pas possible ».

Diagnostic (vérifié dans le code), ce n'est ni un bug ni le déploiement : le service worker — celui dont le navigateur a besoin pour installer l'appli et pour le hors ligne — ne s'inscrit que lorsque le jeu est ouvert avec une « adresse de retour » (hors-ligne.svelte.js, ligne ~52 : retour !== null). Cette adresse n'est posée que quand le jeu est ouvert depuis l'exerciseur de la famille (?retour=/, voir lib/retour.js). Donc : ouvert directement, ou sur le compte parent, pas de service worker → pas de copie hors ligne, pas de bouton, Chrome ne peut pas installer. De plus la copie est aujourd'hui réservée à un appareil rattaché à un enfant (doitGarder exige un joueur).

C'était voulu au départ (l'APK n'avait nulle part où revenir). Mais ça enferme l'installabilité dans l'entrée par l'exerciseur d'un enfant, alors que l'objectif de Jérôme est de diffuser l'appli en standalone sur différents appareils. On décorrèle.

## Partie 1 — rendre l'appli installable partout (urgent : débloque le test)

Le principe : séparer ce qui est aujourd'hui couplé.

- L'installabilité et le hors ligne (inscrire le service worker, mettre la copie en cache, permettre l'installation) ne doivent plus dépendre de l'adresse de retour ni du compte. On inscrit le service worker dès que le navigateur sait le faire (contexte sécurisé + serviceWorker + caches, c'est-à-dire la condition possible déjà calculée), que retour soit là ou non.
- Le bouton « revenir à l'exerciseur » reste lié à retour — inchangé : c'est juste une navigation, et un jeu ouvert seul n'a nulle part où revenir.
- Le rattachement des données reste inchangé. « Cet appareil est-il à toi ? » et le fait que les faits du journal n'entrent dans le compte d'un enfant qu'après « Oui » : on n'y touche pas. Mettre en cache les fichiers du jeu n'est pas réclamer le parcours d'un enfant — le cache est sans danger pour n'importe quel compte ; seule la donnée reste rattachée.

Concrètement :

- Dans hors-ligne.svelte.js, l'inscription du service worker (le bloc gardé par retour !== null) passe à une condition qui ne regarde plus retour (garder possible && !developpement).
- La copie hors ligne (doitGarder) se prépare pour tout appareil connecté dont le service worker est inscrit, pas seulement un enfant rattaché. Le bouton « Installer le jeu sur cet appareil » et la ligne « Prêt à jouer sans réseau » apparaissent alors sur n'importe quel compte.
- Vérifier la portée de l'installation navigateur : le manifeste a start_url = /, et le service worker du jeu est sous /jeu-physique/. Pour que ⋮ → « Installer l'application » de Chrome marche depuis l'entrée que l'utilisateur emprunte vraiment, s'assurer qu'un service worker contrôle bien le chemin de start_url (soit en servant le jeu sous le bon périmètre, soit en ajustant start_url/le scope pour qu'ils coïncident avec le service worker inscrit). C'est le point à tester en vrai, pas seulement en théorie.

Question à Jérôme (à mettre dans le journal) : la copie hors ligne doit-elle se préparer pour tout appareil connecté (le compte parent compris — ce que je recommande, c'est inoffensif et c'est ton objectif de diffusion), ou rester réservée aux enfants ? Par défaut : tout appareil.

La vérification (un banc Playwright, sur le modèle d'essais/installer.py) :

- jeu ouvert sans retour (directement) et sur un compte parent : le service worker s'inscrit, la copie passe « Prête », Chrome lit le manifeste sans erreur d'installabilité et offre l'installation, le bouton paraît ;
- jeu ouvert depuis l'exerciseur par un enfant : tout marche comme avant, et le bouton de retour est toujours là ;
- hors réseau : le manifeste, les icônes et le jeu viennent de la copie. Deux captures (install direct, install depuis l'exerciseur).

## Partie 2 — la synchro pour un serveur intermittent (serveur allumé ~1 jour/semaine)

Le serveur Scaleway n'est allumé qu'environ un jour par semaine ; les appareils, eux, ont presque toujours du réseau. L'évènement online guette le réseau du device, pas le serveur — donc rien ne re-déclenche quand seul le serveur était éteint, et il n'y a ni ré-essai périodique ni sonde. Un serveur éteint ne peut alerter personne : l'appli doit sonder. La fenêtre étant large (un jour), une sonde périodique suffit — pas de notifications push.

- Une route d'état légère côté serveur : GET /api/etat, sans authentification, qui ne répond que lorsque le serveur est allumé : { enLigne: true, version: { date, commit } } (la version du jeu servi ; le plus simple : npm run build écrit dist/version.json, et /api/etat le relit).
- Une sonde opportuniste dans l'appli (à côté de la veille d'onglet de depot.svelte.js) : appelle /api/etat au lancement, au retour d'onglet, au retour réseau, et toutes les ~3 à 5 minutes tant que l'onglet est visible ; recul progressif quand ça échoue (1 → 2 → 5 min, plafond ~10), remis au plus court dès une réussite ; en pause quand l'onglet est en arrière-plan ; délai court (DELAI_DU_RESEAU_MS) pour échouer vite quand le serveur dort.
- Quand la sonde réussit : lancer la synchro complète existante (synchroniser : pousse le journal accumulé, reçoit les faits distants — les deux sens), puis comparer la version à __VERSION_DU_JEU__ (plus récente → le service worker prépare la copie neuve, appliquée au prochain lancement). Garder la règle une synchro à la fois.
- Un indicateur discret « synchronisé le <date> » / « hors ligne depuis <date> », sur la page du parent (ou en bas de la liste), pour Jérôme — rien d'anxiogène pour l'enfant.

La limite assumée, à dire dans le journal : si un appareil n'est jamais ouvert le jour où le serveur est allumé, sa synchro attend le prochain. Aucune donnée perdue (les faits sont datés et gardés en local), seulement différée.

La vérification (node/Vitest avec un fetch simulé, ou Playwright) : serveur éteint → les parties s'accumulent, les sondes échouent, l'indicateur dit « hors ligne depuis … » ; serveur allumé → la sonde réussit, la synchro part, les faits accumulés montent et des faits distants descendent, une version plus récente est détectée ; le recul et la remise au plus court sont vérifiés.

## L'ordre et le découpage

La Partie 1 d'abord : c'est elle qui débloque le test de Jérôme sur son téléphone. La Partie 2 peut suivre dans la même PR ou dans une seconde si c'est plus propre — à ton appréciation, mais les deux sont attendues.

## Les règles (rappel)

- Rien en ligne sans l'accord de Jérôme. Même sur le serveur, Claude Code prépare, teste, ouvre une PR ; c'est Jérôme qui déploie (npm run build dans jeu-physique, puis docker compose up -d --build ; le deployer.sh de la pause le fait, le volume des données préservé).
- Ne jamais modifier le code directement sur le serveur en dehors du dépôt : tout passe par la branche → la PR → git pull. L'environnement reste dans .env.
- Commentaires en français. Dater avec git log. Clés jamais renommées. Pas de score, de verrou, de chrono visibles. L'appli marche hors ligne (polices comprises).
- Une branche, un journal dans journal/, une PR. npm test à la racine au vert.

## Le journal

Dans journal/2026-12-??-installable-et-synchro.md : le décorrélage de l'installabilité (ce qui ne dépend plus de retour, ce qui reste rattaché), la portée retenue pour la copie (réponse de la question), la vérification de l'install direct et depuis l'exerciseur ; puis la route /api/etat, la sonde, l'indicateur, la limite assumée. Mets ARCHITECTURE.md et V2-PLAN-DE-REFONTE.md à jour. Et tes questions s'il en reste.
