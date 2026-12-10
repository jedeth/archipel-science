# Plan — tranche E1, l'engin adaptatif dans `commun/`

> Conception : `docs/superpowers/specs/2026-12-10-e1-engin-adaptatif-commun-design.md` (validée le
> 10/12/2026). Branche `e1-engin-commun`, dossier de travail `/home/molina/archipel-e1`.
> En TDD : pour chaque tâche, l'essai d'abord, le voir échouer, puis le code, puis tous les essais.
> Commandes depuis la racine du dépôt, en Node 24.12.0 :
> `PATH=/home/molina/.nvm/versions/node/v24.12.0/bin:$PATH npm test` (les trois suites).

## Tâches

1. **Les essais du cœur** (`commun/adaptatif.test.js`). Ils échouent : le fichier n'existe pas.
   - l'état d'une compétence (neuve, maîtrisée, empêchée par une erreur nommée récente, pas
     empêchée par `CALCUL` ni par une erreur sans code) ;
   - le poids (fragile, maîtrisée, paliers du rappel, plafond) ;
   - le tirage pondéré, avec un hasard écrit dans l'essai ;
   - `modeSouhaite` (l'échelle, la compétence la plus faible qui décide, le hasard consommé
     seulement pour une compétence maîtrisée) et `modeAdmis` (la descente, le repli sur le
     premier mode admis) ;
   - `gabaritsEspaces` et `dejaTire` ;
   - `enregistrerTentative` (fenêtre, historique, série, contexte : forme, modèle, exercice) ;
   - l'horloge exigée : sans instant ni date, une erreur au message clair ;
   - `CONFIG` gelé, et les règles de `commun/` lues sur le texte du fichier.
2. **Le cœur** (`commun/adaptatif.js`) : les fonctions recopiées de l'appli, rendues pures,
   commentées pour un lecteur qui ne connaît pas l'appli. Les essais de la tâche 1 passent.
3. **L'appli branchée sur le cœur** (`olympiade/client/js/adaptatif.js`).
   - Essai d'abord (`olympiade/test/adaptatif-commun.test.js`) : les réglages d'accord, les noms
     réexportés sont ceux du cœur, et les deux fonctions de l'appli lisent l'horloge. Il échoue
     tant que l'appli n'importe pas le cœur.
   - Code : l'import, la réexportation, `CONFIG = { ...CONFIG_DE_L_ENGIN, … }`, `choisirMode`,
     `choisirItem` et `choisirItemGeste` qui appellent le cœur. Les 700 essais existants passent
     sans qu'on y touche.
4. **Le banc d'équivalence** (dans le dossier de brouillon, jamais commité). Il compare l'ancien
   fichier (celui de `main`, dans `/home/molina/APK_math_physique`) et le nouveau, à graine égale :
   items, modes, poids, progression après enregistrement. Aucun écart toléré.
5. **Les vérifications hors des essais.**
   - L'image Docker d'essai : construite, démarrée sur un port libre avec des données jetables,
     elle répond sur `/connexion`, sert `/commun/adaptatif.js` à un compte connecté et le refuse
     sans connexion. Puis elle est supprimée.
   - Playwright : une série jouée sur la page de l'élève, sans erreur dans la console ; la page
     du parent s'ouvre.
6. **Les documents** (§ 6 de la conception) : `commun/LISEZ-MOI.md`, `olympiade/REPRISE.md`, le
   recadrage (ligne E1), `ETAT-DE-LA-PLATEFORME.md`, le journal `COLLEGE-ET-LYCEE.md`.
7. **La relecture** par un relecteur neuf, sur le diff de la branche. Chaque « Important »
   reproduit par un essai avant d'être corrigé, chaque « Minor » consigné.
8. **Le registre d'exécution** à côté de ce plan.
