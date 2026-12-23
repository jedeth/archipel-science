# PROCHAINE TRANCHE — Les dernières corrections, puis le retrait de l'ancienne appli (V2-E·c, fin)

*Écrit par claude.ai le 23/12/2026, 22 h 30, depuis `main` à `77a0a47`. « Lis PROCHAINE-TRANCHE.md et fais-le ». Rien en ligne sans l'accord de Jérôme. **Deux PR, dans l'ordre** : la première corrige, la seconde retire.*

> **Vérifie d'abord que ce fichier est le bon** : son titre parle du retrait. La PR #114 a été faite d'après la version précédente du brief ; la correction des devoirs, demandée dans la version suivante, n'y est donc pas.

## Où on en est

La PR #114 (isoler, lois affines, inventaire) est fusionnée. Essais relancés : 4 843 pour le jeu, 853 pour l'appli, 66 pour le commun, tous verts. L'inventaire est clair et complet. En ligne : `de126e9` (PR #112). Les #113 et #114 attendent la première PR de cette tranche.

Réponses aux questions :

- **La preuve à compléter d'`aff-nature`** : non. Le choix suivi de la preuve à lire convient.
- **« (x + ☐)² + ☐ »**, et **DIST, SIGNE, RECO rangés partout** : d'accord.
- **« Fait, en retard »** : la page du parent affiche la date de fin, sans autre mot.
- **Dorer hors ligne** : oui, tout de suite.

---

# PREMIÈRE PR — Les corrections

## 1. Un devoir fini le reste

**Le défaut**, reproduit par claude.ai sur `77a0a47` avec `avancementDuDevoir` et `enregistrerTentative` : l'historique garde 200 réponses (`TAILLE_HISTORIQUE`). Un devoir de 20, fini, puis 190 autres réponses : il retombe à **10 sur 20, « en retard »**. Après 200 : 0 sur 20. L'enfant le voit revenir dans « Aujourd'hui ».

- **L'avancement ne redescend jamais.** Le serveur garde le plus haut compte atteint et, au quota, la date de fin (`faitLe`), que la page du parent affiche. Un devoir fini ne revient pas.
- **Ne pas agrandir l'historique** : cela ne ferait que repousser le défaut.
- **Attention au dépôt groupé** après plusieurs jours hors ligne : compter avant que l'historique soit coupé, ou tenir le compte à part. Dire le choix au journal.
- Les devoirs déjà enregistrés, sans `faitLe`, restent valides. « Tout réinitialiser » se comporte comme aujourd'hui.
- **L'essai** : les trois cas ci-dessus, plus 250 réponses faites hors ligne et déposées d'un coup.

## 2. L'étape se dore tout de suite

Quand une série de l'île fait passer sa compétence au seuil, l'étape se dore aussitôt, même hors ligne. L'hôte confirme au retour du réseau. Une étape dorée ne se dédore pas.

## 3. Pythagore range ses gestes

Les gabarits `pyth-*` de 4e rangent aussi `G_PYTHA_HYPOTENUSE`, `G_PYTHA_COTE`, `G_PYTHA_RECIPROQUE`, chacun le sien. `G_CARRES` : le ranger là où un gabarit du jeu fait vraiment ce geste ; sinon le laisser, et le dire.

## 4. La mise en ligne

`MISE-EN-SERVICE.md` devient court et général, sans nom de branche. `sudo npm` ne trouve pas Node sur le serveur : faire d'abord `export PATH=/home/molina/.nvm/versions/node/v24.12.0/bin:$PATH`, lancer `npm` sans `sudo` dans la session `root`, puis rendre `dist/` et `node_modules/` à `molina`.

**Ouvre la PR ici.** Continue sur une branche partie de la première ; ne pas attendre la fusion.

---

# SECONDE PR — Le retrait

## 5. Ce qui part, ce qui reste

*Proposé par claude.ai d'après l'inventaire. **Avant de commencer cette PR, demande à Jérôme son accord sur ce tableau**, sauf s'il l'a déjà donné en te lançant.*

| Élément | Décision |
|---|---|
| Le défi chronométré et ses records | part : la règle est « pas de chrono » |
| La carte des gestes | part : la carte des îles la remplace |
| Le nom de l'appli et du dragon, l'export et l'import | partent : les données vivent sur le serveur, qui est sauvegardé |
| Le détour et le choix libre d'un geste | partent : l'île et la séance les remplacent |
| **Les problèmes en étapes** (chute libre, Pythagore) | l'écran part, **le contenu reste** : garder `physique.js`, `problemes-pythagore.js` et les deux fichiers de données. Ils reviendront dans le jeu en V3, avec Giac |
| **Le dragon** | il ne s'affiche plus dans le jeu (nid, album). Ses données restent intactes. Son remplaçant neutre est en V3 |

**Aucune donnée d'enfant n'est effacée** : records, dragon, nom, historique restent dans les fichiers de progression, même si plus aucun écran ne les montre.

## 6. Les adresses, toutes ensemble

- `/` mène l'élève au jeu, le parent à sa page. L'adresse de retour du jeu devient `/`.
- **`/exercices` reste une adresse vivante** : elle renvoie au jeu, avec ou sans question. Des favoris et des icônes déjà installées y mènent.
- `/apercu/:eleve/` ouvre le jeu en aperçu. L'aperçu n'écrit toujours rien.
- La page de connexion : `?suite=/exercices` mène au jeu.
- « ← Exercices » disparaît du jeu. Pour un parent en aperçu, « ← Ma page ».

## 7. Les fichiers et la copie hors ligne

- Retirer les fichiers de la liste du journal du 23/12 et leurs essais propres. Déplacer `defisDe` hors de `defi.js`, puis retirer aussi `defi.js`, `saisie.js`, `trous.js`, `tuiles.js` si plus rien ne les lit. **Refaire le calcul des imports avant**, ne pas se fier à la liste seule.
- Un essai gardé vérifie que le serveur, ses outils et la page du parent n'importent aucun fichier absent.
- La copie hors ligne ne contient plus l'ancienne appli ; `copie-du-jeu.js` suit.
- **Le passage de l'ancienne copie à la nouvelle est le point le plus délicat.** Un appareil qui a l'ancienne version, installée, avec des réponses en attente faites hors ligne dans l'ancienne appli **ou** dans le jeu, puis mis à jour : rien ne se perd, tout remonte. Trouver où chacune range ce qui attend (`stockage.js` pour l'ancienne appli). Si le jeu ne sait pas déposer les réponses de l'ancienne appli, lui apprendre avant de retirer.

---

## Ce qu'on ne fait pas

Pas de compagnon neuf, pas de nouvelle île, rien dans `blender/`. Codes, clés, compétences : on ne renomme ni ne retire rien, même ceux qui ne servent plus.

## La vérification

- **Première PR** : les cas du § 1 sur le vrai serveur ; une étape dorée hors ligne, qui le reste après la synchronisation ; `npm test` vert.
- **Seconde PR**, sur le vrai serveur, données jetables, à 390 px, captures lues :
  - une journée entière d'un élève de CE2, de 4e et de 2nde, en ligne puis hors ligne, sans jamais voir l'ancienne appli ;
  - les étapes dorées et les devoirs avancent **sans qu'aucun code de l'ancienne page ne tourne** : vérifier qui inscrit `validees` ;
  - la page du parent entière, et l'aperçu des trois ;
  - une ancienne installation mise à jour, avec des réponses en attente des deux côtés ;
  - `/exercices`, `/?geste=DIST`, `/exercices?apercu=…` et `?suite=/exercices` arrivent tous au bon endroit ;
  - un fichier de progression ancien (dragon, records, nom) traverse une séance sans perdre un champ.
- `npm test` vert à la racine. Dire au journal combien d'essais sont partis, et pourquoi chacun.

## Les journaux

Un par PR. `REPRISE.md`, `ETAT-DE-LA-PLATEFORME.md` et `CLAUDE.md` décrivent l'appli d'après le retrait. Commentaires en français. Dater par `git log`. Jamais les comptes des enfants.
