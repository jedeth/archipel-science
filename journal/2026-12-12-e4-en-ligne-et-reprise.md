# E4 en ligne, documents à jour, comment reprendre — 12/12/2026

**Statut :** réalisé (en ligne le 12/12 ; documents dans le commit `452e103`, branche locale `apres-e4`)
**Participants :** Jérôme (décisions), Claude Code

## Le besoin

Mettre E4 en ligne, remettre les documents d'état à jour, puis repartir sur une session neuve
sans relire la longue conversation des 11 et 12/12.

## Ce qui est décidé

- **Avant de pousser, Jérôme a voulu le résumé des étapes suivantes du plan.** Le plan
  (`CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md`) s'arrête à E4. Viennent ensuite :
  - l'arrêt du pilote : Côme joue une semaine, à 4 séances de 10 minutes ;
  - l'entraînement, phase 2 : les autres gabarits en saisie, le calcul littéral dans « Ma séance », le pont avec la découverte, et à terme deux portes (« Ma séance », « Explorer ») ;
  - l'entraînement, phase 3 : Saul, puis Lélio, avec le chapitre fixé par le parent ;
  - la découverte, en parallèle : phase 1, valider en jouant une île par semaine, en commençant par « La boîte noire ».
- **Mise en ligne** (chaque étape sur demande de Jérôme) :
  - la branche `e4-page-parent` est poussée et la PR #57 ouverte ; Jérôme l'a fusionnée (`deb30ef`) ;
  - le jeu : `git pull` et `npm run build` dans le clone servi ;
  - l'appli : conteneur reconstruit, healthy, l'image d'avant gardée sous `algebre-algebre:avant-e4` ;
  - la branche est supprimée (GitHub et locale), avec son dossier `archipel-e4`.
- **Documents d'état** (l'état de la plateforme, le recadrage, la reprise de l'appli) mis à jour à la
  demande de Jérôme. Ils sont commités sur une branche **locale, jamais poussée**, `apres-e4`, dans
  `/home/molina/archipel-suite`. **Pourquoi** : la règle de Jérôme du 11/12, « on va pas pousser à
  chaque doc » : des documents seuls partent avec la tranche suivante.
- **Le journal** (ce dossier) est créé le 12/12 sur la même branche, pour reprendre sans relire la
  conversation.

## Ce qui a été écarté

- **Une petite branche et une PR pour les documents seuls**. **Pourquoi** : la règle du 11/12
  ci-dessus (la PR #53 avait été de trop).
- **`gh pr create`**. **Pourquoi** : la version 2.4.0 du serveur refuse de fonctionner hors d'un
  dépôt git, même avec `-R`. On ouvre une PR par `gh api repos/jedeth/archipel-science/pulls`.

## Questions ouvertes

Voir la liste de l'index (`README.md`).

## Suite

- **L'arrêt du pilote** : Côme joue une semaine « Ma séance » ; Jérôme lit sur la page du parent si
  une compétence acquise est encore réussie plusieurs jours plus tard (« Dernier rappel : réussi… »).
  Pas de nouvelle tranche d'entraînement avant ce retour.
- Proposé par Claude, non confirmé : lancer en même temps la découverte, phase 1, avec « La boîte
  noire ».
- La tranche suivante partira de la branche `apres-e4` (à renommer), qui porte déjà les documents et
  ce journal.

## Pour reprendre dans une session neuve

1. Lire `journal/README.md` (l'index) dans `/home/molina/archipel-suite`.
2. Puis, selon le sujet : `ETAT-DE-LA-PLATEFORME.md` et `CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md` du
   même dossier (plus à jour que ceux du clone servi, qui est sur `main`).
3. Règles de travail : git par `sudo -u molina`, Node 24
   (`/home/molina/.nvm/versions/node/v24.12.0/bin`), rien en ligne sans l'accord de Jérôme, le code
   dans un dossier de travail et jamais dans le clone servi `/home/molina/APK_math_physique` (un
   build y met le jeu en ligne aussitôt).
