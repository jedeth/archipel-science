# Chantier 3 — registre d'exécution (le journal du jeu gardé par l'appli, le dépôt, la page du parent)

> Exécution du 04/12/2026, d'après la conception
> `docs/superpowers/specs/2026-12-04-chantier-3-journal-du-jeu-design.md` et le plan
> `2026-12-04-chantier-3-journal-du-jeu.md` (16 tâches). Deux dépôts, deux branches :
> ici `chantier-3-journal-du-jeu` (depuis `a410fbe`), dans le jeu `depot-du-journal`
> (depuis `ca7c776`). TDD, puis relecture neuve du code des deux côtés.
> **Rien n'est en ligne, rien n'est fusionné. Aucune donnée d'enfant touchée.**

## Les chiffres

| | Au départ | Après le code | Après la relecture |
|---|---|---|---|
| Essais de l'appli (`npm test`) | 619 | 647 | **652** |
| Essais du jeu (`vitest`) | 1609 | 1709 | **1733** |
| Banc de bout en bout | | 18 contrôles | **18 bons, 0 raté** |

Le banc lance le vrai serveur (`creerApplication`, dossier de données jetable, comptes
d'essai `eleve`, `eleve2`, `parent`) devant le jeu construit, et joue neuf scènes dans un
vrai navigateur : la question, le « Oui », un deuxième appareil qui reçoit, « Tout
effacer » vu de l'autre appareil, un autre enfant sur l'appareil du premier, la page du
parent, le parent dans le jeu. Neuf captures, toutes lues.

## La relecture : 0 critique, 4 importants, 9 mineurs

Le relecteur a écrit treize essais qui reproduisaient ses constats. Après les correctifs,
neuf ne se reproduisent plus ; quatre restent, et sont des limites assumées (plus bas).

### Les « Important »

Chacun a d'abord été reproduit par un essai qui échouait, puis corrigé.

1. **S1 — un compte élève pouvait remplir le disque.** 150 envois de 200 gros faits
   donnaient un journal de 27 Mo, relu en entier à chaque dépôt. Ce disque est aussi celui
   de la production de Molina. Correction : `OCTETS_PAR_JOURNAL`, 2 Mo par journal. Au
   plafond, les faits neufs sont refusés et comptés, la réponse porte `plein`, la page du
   parent le dit. Essais : le plafond en unité et par HTTP, la taille cumulée de 150
   envois. Commit `4b7c6f0`.
2. **J2a — une longue réception coupée au milieu laissait les doubles en retard.** Le
   carnet et la collection n'étaient remis d'accord avec le journal qu'à la fin de la
   synchronisation. Une réception de plus de 500 faits, coupée entre deux paquets,
   laissait un journal à jour et un carnet ancien ; la reprise du démarrage suivant
   recopiait alors le carnet dans le journal. Correction : l'accord se fait à chaque
   paquet, dans le geste `recevoir`. Essai « UNE LONGUE RÉCEPTION ».
3. **J2b — deux onglets : un « Tout effacer » pouvait être défait.** L'onglet resté ouvert
   gardait son carnet d'avant et le réécrivait ; au démarrage suivant, la reprise en
   refaisait des faits. Correction en quatre points : la reprise n'a lieu qu'une fois, sur
   un journal vide ; le carnet redit le journal, au démarrage et à chaque écriture ; le
   journal de l'appareil est relu avant d'écrire et au début de chaque synchronisation
   complète ; une garde (`journal.garde`) dit si le journal a pu être écrit. Essais « DEUX
   ONGLETS » (avec et sans hôte) et « LA REPRISE N'A LIEU QU'UNE FOIS ».
4. **K2 — la conception et le code ne disaient pas la même chose de la session éteinte.**
   La conception écrivait « les faits gardent le nom du joueur » ; le code rendait
   l'appareil à son propriétaire. Le code est gardé : une session éteinte ne dit plus qui
   joue, et un nom retenu sans preuve serait pire. La conception est corrigée (règle 1,
   section 7), le jeu redemande qui joue à l'entrée de chaque épisode, et deux essais
   fixent la règle (« AVANT LA PREMIÈRE RÉPONSE DE L'HÔTE », « LA SESSION S'ÉTEINT »).
   **Choix à confirmer par Jérôme.**

### Mineurs corrigés (dans le jeu, commit `109797f`)

- **J7 — une requête qui ne répond jamais bloquait la file.** Chaque demande a quinze
  secondes (`demander`, `DELAI_DU_RESEAU_MS`), puis elle est coupée. Six essais.
- **J8 — « Oui » sans réseau ne disait rien.** La question reste, avec l'avis « Pas de
  réseau : réessaie dans un instant. »
- **J5 — un « Non » donné pendant une synchronisation était écrasé** par la page que
  celle-ci écrivait à la fin. Le refus est relu juste avant l'écriture.
- **J5bis — « Ce n'est pas mon appareil » pendant une synchronisation** : le joueur est
  relu dans le stockage au moment de conclure.
- **J6 — un journal qui ne peut pas être écrit** (stockage plein) : les faits n'étaient
  pas gardés mais le curseur avançait. Désormais ni curseur ni « déposé », et le carnet
  garde ce qu'il sait.
- **J4 — un stockage qui refuse d'écrire** : le « Oui » ne tenait pas et la question
  revenait sans fin. Le jeu le dit, et ne repose pas la question de la visite.
- **J4bis — pas de stockage du tout** : même traitement, le jeu reste jouable.

### Limites assumées, à reprendre si l'usage le demande

- **K2 et K2bis — l'appareil compte pour son propriétaire** quand la session s'est éteinte
  ou que l'appli n'a pas répondu depuis l'ouverture du jeu. Un autre enfant qui y jouerait
  à ce moment-là verrait ses faits rangés chez le propriétaire. Fenêtre réduite par la
  vérification à l'entrée de chaque épisode et par le délai de quinze secondes.
- **K3 — des faits sans nom peuvent finir chez deux enfants** : l'un répond oui, se
  détache, un autre répond oui. Il faudrait marquer sur l'appareil les faits déjà donnés.
- **S3 — une restauration suivie de nouveaux dépôts passe inaperçue** si le fichier a
  retrouvé sa longueur. Piste : un jeton d'époque, changé à chaque restauration.
- **S2 — la vérité est déclarative** : le serveur ne vérifie pas qu'une étape ou une carte
  existe. Un enfant curieux peut déposer un fait inventé à son propre nom. Le parent le
  verrait tel quel. À reprendre avec le registre partagé du chantier 4.
- **J9 — le jeu ignore `refuses` et `plein`** : il tient pour déposé ce que le serveur a
  refusé. Les règles de forme sont écrites deux fois, jusqu'au chantier 4.
- **Un retour à une version du jeu d'avant le journal** : ce qui y serait joué n'est pas
  repris au retour.
- **Un stockage où le journal ne s'écrit jamais mais le carnet si** : la reprise
  recommence à chaque visite et peut déposer des doublons. Cas dégénéré.
- **« Ce n'est pas mon appareil » sur un stockage qui refuse** : échec sans message.

## Ce qui n'est pas de ce chantier, mais qu'il rend visible

- **La sauvegarde n'est pas planifiée.** `outils/sauvegarde.sh` copie `data/`, donc le
  journal, mais aucune tâche ne le lance et aucun dossier `sauvegardes/` n'existe. La
  vérité des enfants n'a donc qu'un exemplaire. À décider avec Jérôme.
- **L'APK ne dépose pas** : chantier 5.

## Pour mettre en ligne (sur accord)

1. Jérôme ouvre et fusionne la PR du jeu (`depot-du-journal`), et fusionne ici
   `chantier-3-journal-du-jeu`. L'ordre est libre : chaque moitié marche sans l'autre.
2. Jeu : dans le clone servi, `git pull --ff-only origin main`, essais, `npm run build`.
3. Appli : `sudo docker compose up -d --build`, puis `sudo docker compose ps` (« healthy »).
4. Premier essai réel : un enfant ouvre le jeu depuis l'appli, répond à la question ; le
   parent regarde la section « Jeu de sciences » de sa page.
