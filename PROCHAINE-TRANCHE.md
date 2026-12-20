# PROCHAINE TRANCHE — la synchro pour un serveur intermittent

*La boîte aux lettres entre claude.ai (qui conçoit) et Claude Code (qui construit). Écrit par claude.ai le 20 décembre 2026, recopié à la racine du clone, puis « lis PROCHAINE-TRANCHE.md et fais-le ». Ses bilans vont dans journal/.*

*(Recopié ici par Claude Code le 20/12, à partir du texte que Jérôme a collé dans la conversation. Le bilan : `journal/2026-12-20-synchro-serveur-intermittent.md`. La version précédente de ce fichier, la pré-version V2 : `git show e314020:PROCHAINE-TRANCHE.md`.)*

## Le but

main à 73df1e7 (la pré-version V2, PR #94, est fusionnée). Le serveur Scaleway n'est allumé qu'environ un jour par semaine. Les appareils des garçons, eux, ont presque toujours du réseau. Il faut que, pendant ce jour où le serveur est là, l'appli installée synchronise le parcours de chaque enfant dans les deux sens (ce qu'il a joué monte, ce qui vient d'ailleurs et la nouvelle version descendent) — sans que personne ait à y penser.

## Ce qui manque aujourd'hui (constaté à l'audit)

La synchro existe et est robuste (lib/depot.js, /api/journal), mais elle ne se déclenche que sur trois évènements : revenir sur l'onglet (visibilitychange), le device qui retrouve le réseau (online), et l'affichage de la carte. Le piège : l'évènement online guette le réseau du device, pas la disponibilité du serveur. Si le device a toujours du réseau et que seul le serveur est éteint, rien ne re-déclenche, il n'y a pas de ré-essai périodique ni de sonde « le serveur est-il là ? ». Avec un serveur allumé un jour par semaine, la synchro ne tomberait juste que par chance.

Le principe : un serveur éteint ne peut alerter personne. Le déclencheur vient donc de l'appli, qui sonde le serveur et, quand il répond, lance la synchro (déjà écrite) et vérifie la version. La fenêtre étant large (un jour), une sonde périodique suffit — pas de push.

## Partie A — une route d'état légère côté serveur

Dans olympiade/serveur.js, une route GET /api/etat, sans authentification, qui répond seulement quand le serveur est allumé :

    { enLigne: true, version: { date, commit } }

version = celle du jeu servi (lue depuis dist/). Le plus simple : npm run build écrit un dist/version.json (le même {date, commit} que __VERSION_DU_JEU__ au build), et /api/etat le relit. La route est minuscule et ne touche à rien : quand le serveur dort, elle ne répond pas, et c'est tout ce que l'appli a besoin de savoir.

## Partie B — la sonde opportuniste côté appli

Une sonde (dans lib/depot.svelte.js, à côté de la veille d'onglet existante) qui appelle /api/etat :

- au lancement, au retour sur l'onglet, au retour réseau (ces deux-là existent déjà), et périodiquement tant que l'appli est ouverte : toutes les ~3 à 5 minutes.
- Recul progressif quand ça échoue (1 min → 2 → 5, plafond ~10 min), remis au plus court dès qu'une sonde réussit. La sonde a un délai court (réutilise DELAI_DU_RESEAU_MS) pour qu'un serveur éteint échoue vite, sans bloquer.
- Seulement quand l'onglet est visible : on met la sonde en pause quand l'onglet passe en arrière-plan, et on sonde une fois tout de suite au retour. (Rien ne tourne en tâche de fond quand l'enfant ne joue pas : ménage la batterie et les données.)
- Quand la sonde réussit (le serveur est là) :
  - lancer la synchro complète existante (synchroniser) — elle pousse le journal accumulé (appli → serveur) et reçoit les faits distants (serveur → appli). On ne réécrit pas cette logique, on la déclenche ;
  - comparer la version de /api/etat à __VERSION_DU_JEU__ de l'appli : si le serveur sert une version plus récente, laisser le service worker préparer la copie neuve (il le fait déjà au contact du serveur) et montrer l'indicateur « nouvelle version prête » (au prochain lancement, comme aujourd'hui).
- Garder la règle une synchro à la fois (déjà dans depot.svelte.js) : la sonde ne lance pas une deuxième synchro par-dessus une en cours.

## Partie C — un indicateur discret « dernière synchro »

Pour que Jérôme (et seulement lui, pas l'enfant au milieu d'un jeu) voie que ça marche : une ligne sobre « synchronisé le <date> » / « hors ligne depuis <date> », par exemple sur la page du parent (ou tout en bas de l'accueil, discrète). Pas de score, pas de chrono, pas d'alerte anxiogène pour l'enfant — juste un état lisible. La date de dernière synchro réussie est déjà connue du dépôt ; il s'agit de l'afficher.

## Ce que cette tranche ne fait pas

- Pas de notifications push. Avec un serveur allumé un jour entier, la sonde attrape la fenêtre dès que l'appli est ouverte. Le push (réveiller les appareils quand le serveur démarre) ne serait utile que si la fenêtre tombait à quelques minutes — on le garde en réserve, pas pour aujourd'hui.
- Une limite assumée, à dire dans le journal : si un appareil n'est jamais ouvert le jour où le serveur est allumé, sa synchro attend le prochain jour où il l'est. Aucune donnée n'est perdue (les faits sont datés et gardés en local) ; la synchro est seulement différée.

## La vérification

Un essai (node/Vitest avec un fetch simulé, ou Playwright) qui joue le scénario du serveur intermittent :

- serveur éteint : des parties s'accumulent en local, les sondes échouent, l'appli tourne hors ligne, l'indicateur dit « hors ligne depuis … » ;
- serveur allumé : la sonde réussit, la synchro complète part, les faits accumulés montent au serveur, des faits distants descendent, et une version plus récente servie par /api/etat est détectée (l'indicateur « nouvelle version prête ») ;
- le recul progressif et la remise au plus court sont vérifiés.

npm test à la racine au vert.

## Les règles (rappel)

Rien en ligne sans l'accord de Jérôme. Commentaires en français. Dater avec git log. Clés jamais renommées. Pas de score, de verrou, de chrono visibles pour l'enfant. L'appli marche hors ligne (polices comprises) ; la sonde ne gêne rien quand le serveur dort.

Une branche, un journal dans journal/, une PR.

## Le journal

Dans journal/2026-12-??-synchro-serveur-intermittent.md : la route /api/etat et le dist/version.json, la sonde (sa cadence, son recul, la pause en arrière-plan), l'indicateur, l'essai, la limite assumée. Mets ARCHITECTURE.md et V2-PLAN-DE-REFONTE.md à jour (la synchro pour serveur intermittent). Et tes questions s'il en reste.
