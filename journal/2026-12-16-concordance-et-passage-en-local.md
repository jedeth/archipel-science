# La concordance avec le travail de claude.ai, et le passage du travail sur le PC — 16/12/2026

**Statut :** réalisé : la branche `premiere-et-metiers` fusionnée (PR #67, `862ebf7`) et supprimée ; décidé par Jérôme : le travail passe sur son PC (Windows), le serveur ne reçoit plus que des mises en ligne ; `INSTALLER-EN-LOCAL.md` et `CLAUDE.md` écrits sur la branche `concordance-16-12`, avec sa PR. Rien en ligne.
**Participants :** Jérôme (décisions, prompt U-1), Claude sur claude.ai (la branche et le prompt), Claude Code sur le serveur (la concordance, ces documents)

## Le besoin

Dans la nuit du 15 au 16/12, Jérôme a fait travailler claude.ai sur le projet (`HISTOIRE.md`,
`V2-PLAN-DE-REFONTE.md`). Le 16 au matin, il le dit à Claude Code : « J'ai fait travailler
claude.ai sur le projet, j'ai besoin que le dépôt GitHub soit à jour pour faire la jonction de vos
travaux. » Le travail de claude.ai arrive sous forme de bundle git
(`/opt/algebre/docs/reflexion/premiere-et-metiers/`), parti de `main` à `d4a7f8a`, la fusion de la
route A. Jérôme donne ensuite le prompt de la tranche U-1 (`USINE-A-CONTENU.md` § 3 a) : mettre le
dépôt en concordance, puis préparer l'installation de toute la base de code sur son PC de travail,
« où je travaillerai seul désormais ».

## Ce que la branche apporte (`PREMIERE.md` § 2 bis)

- **Les deux parcours de première**, `premiere-maths.js` et `premiere-physique-chimie.js`, rangés
  dans `PARCOURS_EN_PREPARATION` : contrôlés par les essais, mais ni la page des chapitres ni les
  lanternes ne les lisent. Ils passent dans `PARCOURS` sur décision de Jérôme, quand assez
  d'étapes de première se joueront.
- **133 talons** des deux audits du 15/12 (filières techniques et sciences appliquées) dans
  `talons.js`, avec leurs sortes ; les domaines `materiaux` (physique) et `procedes` (chimie) ;
  quatre notions déplacées en U1 ; `beer-lambert` accrochée à `douzaine9`. La carte passe à
  **1 107 notions, dont 278 talons**.
- **`filieres.js`** : 13 filières, une information seulement.
- **Les documents** : `HISTOIRE.md`, `PREMIERE.md`, `MOULE-DE-LA-BRIQUE.md`, `USINE-A-CONTENU.md`,
  `V2-PLAN-DE-REFONTE.md` à la racine, les deux audits dans `audits/`, `AGENT-BLENDER.md` § 3 bis.
- Les enfants n'en voient rien : un talon n'a pas d'étape, et les parcours de première sont en
  préparation.

## Ce qui est décidé

- **Le travail passe sur le PC de Jérôme (Windows), où il travaillera seul ; le serveur ne reçoit
  plus que des mises en ligne, à sa demande.** — Jérôme, le 16/12 au matin (`USINE-A-CONTENU.md`,
  et le prompt U-1). **Pourquoi** (`USINE-A-CONTENU.md` § 1) : Blender et la carte graphique sont
  sur le PC, la boucle écrire, fabriquer, regarder, corriger y prend des secondes, et rien ne
  touche le serveur avant la fusion.
- **Fusionner `premiere-et-metiers`.** — Jérôme (`V2-PLAN-DE-REFONTE.md` § 6, décision 1 ; le
  prompt U-1, étape 1). Fait par Claude Code le 16/12 à 10 h 08 (heure de Paris), une fois les
  essais verts sur le serveur et sur GitHub.
- **La règle du travail en local**, écrite en tête d'`INSTALLER-EN-LOCAL.md` et dans `CLAUDE.md` :
  les branches partent de `main`, une tranche par branche, `npm test` vert, PR sur GitHub, fusion
  par Jérôme ; la mise en ligne se fait depuis le serveur, à sa demande, selon `UN-SEUL-DEPOT.md` ;
  jamais les comptes des enfants, jamais de mot de passe dans le dépôt. — Jérôme (le prompt U-1,
  étape 6).
- **Le bouton « Ouvrir la nouvelle version » de D4 : on s'en passe.** — Jérôme, le 16/12 (détail
  dans `2026-12-15-appli-hors-ligne.md`).

## La version exactement en ligne le 16/12

Le site en service n'a pas bougé depuis la mise en ligne du 15/12 :

| Morceau | Ce qui tourne | Relevé sur le serveur |
|---|---|---|
| Le jeu | le `dist/` du clone servi, reconstruit le 15/12 à 10 h 51 (heure de Paris), au commit **`54552c7`** (la fusion de la PR #65) | le clone `/home/molina/APK_math_physique` est à `54552c7`, et `jeu-physique/dist/` date de 10 h 51 ; le conteneur le monte tel quel |
| L'appli | le conteneur `algebre`, image `algebre-algebre:latest` (**`375683f30b1f`**), fabriquée le 15/12 à 10 h 51 depuis `olympiade/` à `54552c7` ; l'image de retour arrière est `algebre-algebre:avant-completer` (`8083e80a4f0a`) | `docker inspect algebre` ; le conteneur tourne depuis le 15/12 à 10 h 51 |
| Les données | `/opt/algebre/data`, montées dans le conteneur | dernière sauvegarde de nuit : **le 16/12 à 3 h 00** (heure de Paris), `/opt/molina/backups/archipel_20261216_020053.tar.gz` (onze archives gardées) ; plus une copie à la main faite le 15/12 avant la mise en ligne (`/root/sauvegardes-olympiade/2026-12-15`) |

`main` est donc en avance sur le site de deux PR, ni l'une ni l'autre en ligne : la route A, H1 et
H3 (#66), et `premiere-et-metiers` (#67).

## Ce qui a été vérifié

- `npm test` à la racine, sur `1322568` (la tête de `premiere-et-metiers`) : 53 essais dans
  `commun/`, 798 dans l'appli, 4 012 dans le jeu, tous verts ; les essais de GitHub verts sur la
  PR #67. Le code livré n'ouvre ni réseau, ni fichier, ni commande, et ne touche ni aux
  `package.json` ni à l'intégration continue.
- Après la fusion, le site installable se construit encore : `npm run build` réussi, et
  `dist/sw.js` liste 256 fichiers, comme avant la fusion.
- La recette de l'installation locale a été essayée sur le serveur, dans le dossier de travail
  (pas dans le clone servi), sur un port libre : l'appli démarre sur des données vides, sert la
  page de connexion et refuse le jeu sans connexion ; un compte `test` créé par
  `outils/compte.js`, avec un mot de passe jetable, se connecte avec le code d'autorisation donné
  par le même outil. Le compte a été effacé ensuite ; l'appli en service n'a pas été touchée.
- Les secrets : voir plus bas.

## Précisé en chemin (par Claude Code)

- **Il n'y avait pas de `.nvmrc`**, alors que `USINE-A-CONTENU.md` et le prompt U-1 le citent.
  Ajouté, avec `24.12.0` : la version du serveur et des essais de GitHub.
- **Il n'y avait pas de `CLAUDE.md` à la racine** : seul `olympiade/CLAUDE.md`, qui renvoie à
  `olympiade/REPRISE.md`. Créé à la racine : c'est lui que Claude Code lit quand on l'ouvre à la
  racine du dépôt, sur le PC.
- **`OLYMPIADE_DATA` ne sert qu'à Docker.** Sans Docker, l'appli lit et écrit `olympiade/data/` du
  clone, vide dans un clone neuf. Sur le PC, on lance l'appli sans Docker : le
  `docker-compose.yml` est celui du serveur (il dépend du réseau de Traefik). `INSTALLER-EN-LOCAL.md`
  le dit.
- **L'icône B n'était pas dans le dépôt** : seulement dans les brouillons du serveur
  (`/home/molina/brouillons-gardes/icone-archipel-2026-12-15/`). Puisque H2 se fera depuis le PC,
  ses sources (le script et les deux SVG de la B) entrent dans `jeu-physique/outils/icone/`. Rien
  ne s'en sert encore.
- **`V2-PLAN-DE-REFONTE.md` § 3.4 disait H1 et H3 « en ligne »** : corrigé, ils sont fusionnés,
  pas en ligne.
- **Le testeur-élève ne se lance pas tel quel sur le PC** : son banc sait viser une adresse locale
  (`ARCHIPEL_ADRESSE`), mais `lancer.py` porte des chemins du serveur (`/home/molina`,
  `/root/.claude`, le conteneur). L'adapter, c'est la tranche U4 de l'usine.

## Les secrets (étape 4 du prompt U-1)

**Rien de ce qu'un clone neuf contient ne permet d'atteindre le serveur ni les comptes.** La
recherche a lu les 9 424 objets du dépôt du serveur : tout l'historique, toutes les branches, et
même les objets hors des branches, soit plus qu'un clone neuf n'en reçoit.

- **Les vraies valeurs secrètes du serveur** ont été cherchées telles quelles, sans jamais être
  affichées : le `SESSION_SECRET` de l'appli, les cinq hachages des mots de passe, le secret du
  second facteur du parent et les mots de passe des fichiers de root. **Aucune n'apparaît.**
- **Rien par motif non plus** : ni clé privée, ni jeton GitHub, Anthropic, AWS ou Scaleway, ni
  hachage bcrypt, ni `SESSION_SECRET` rempli, ni l'adresse IP du serveur, ni adresse de webhook.
- **Jamais ajoutés à un commit** : `.env` (seul `.env.example`, sans valeur), `comptes.json`,
  `appareils.json`, les progressions et les journaux des enfants.
- **Ce qui s'y trouve, sans danger :**
  - les mots de passe des comptes fictifs `zoe`, `leo` et `lou`, qui ne servent qu'aux serveurs
    d'essai locaux et n'existent pas sur le site ;
  - un lien `otpauth` d'exemple (secret `ABCD`) dans les essais ;
  - `192.168.1.12`, l'exemple d'une carte sur les adresses IP ;
  - l'adresse du site, qui est publique ;
  - deux noms sans clé, que Jérôme peut retirer s'il le souhaite, non corrigés comme demandé : le
    nom de l'alias SSH du serveur (`scw-zealous-molina`, dans l'entrée du 14/12), qui ne contient
    ni adresse ni clé, et le nom du seau de sauvegarde (`molina-backups`, dans
    `ETAT-DE-LA-PLATEFORME.md`), sans clé d'accès.
- **Un trou, qui n'est pas un secret, non corrigé** : `olympiade/.gitignore` écarte `comptes.json`,
  `appareils.json` et `journal/`, mais pas `data/progression/*.json` ni `data/devoirs/`. Sur le
  PC, un `git add` trop large enregistrerait les progressions des comptes de test locaux.
  `INSTALLER-EN-LOCAL.md` § 5 le signale ; l'ajouter au `.gitignore` est à décider par Jérôme.

## Questions ouvertes

- **Quand mettre en ligne #66 et #67**, depuis le serveur, selon `UN-SEUL-DEPOT.md` (le build du
  jeu, puis le conteneur). — Jérôme.
- **Fusionner la PR de `concordance-16-12`.** — Jérôme.
- **Écarter `olympiade/data/progression/` et `data/devoirs/` dans `.gitignore`** (voir « Les secrets ») ; retirer, ou non, les noms `scw-zealous-molina` et `molina-backups` des documents. — Jérôme.

## Suite

- Jérôme installe le dépôt sur son PC en suivant `INSTALLER-EN-LOCAL.md`, puis colle le prompt U0
  (`USINE-A-CONTENU.md` § 3).
