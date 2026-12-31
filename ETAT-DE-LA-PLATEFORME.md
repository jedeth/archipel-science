# État de la plateforme Archipel-science, au 16/12/2026

Rédigé le 07/12/2026 par Claude, à la demande de Jérôme : « j'ai besoin d'y voir plus clair ». Mis à jour le même soir après la mise à l'abri (§ 6 et § 9), puis le 08/12 : le dépôt s'appelle désormais `archipel-science` (§ 1 et § 8), l'audit des routes est fait, corrigé et en ligne (§ 5, § 6 point 8, § 9 point 4) ; puis le 09/12 : « La boîte noire » et sept étapes de seconde d'autres îles sont fusionnées et en ligne (§ 2.4, § 3, § 4, § 5) ; le soir, les cartes et les huit fiches du lot 5 ; le 10/12, elles sont fusionnées et en ligne (§ 3, § 4, § 5, § 9). Le même jour, Jérôme accepte le recadrage « découverte et entraînement » (`CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md`, § 7 et § 9), et l'intégration continue est posée sur une branche (§ 5). Le soir, la tranche E2 bis (le clavier mathématique) est faite et relue ; le 11/12, Jérôme l'a fusionnée (PR #52) et elle est en ligne (§ 5 et § 9). Le même jour, ses deux questions ont donné la tranche E2 ter (la valeur exacte, la case vide), fusionnée (PR #54) et en ligne le 11/12 (§ 9). Puis la tranche E3 (les tuiles et la chasse à l'erreur dans « Ma séance ») : conçue, validée, faite et relue le 11/12, fusionnée par Jérôme (PR #55) et en ligne le même jour (§ 5 et § 9). Le soir, la tranche « carte des notions » (la phase 0 de `CARTOGRAPHIE-BRIQUES-ET-ASSISTANT.md` et les trois audits des programmes) : décidée, faite et relue, fusionnée par Jérôme (PR #56) le même soir, sans build (rien de visible) (§ 3, § 5, § 8 et § 9). Puis la tranche E4 (la page du parent dit l'état de chaque compétence) : conçue, validée, faite et relue le 11/12, fusionnée par Jérôme (PR #57) et en ligne le 12/12 (§ 2.2, § 3, § 5, § 8 et § 9). Le même jour, Jérôme lance la découverte, phase 1, avec « La boîte noire » : relecture de l'île, dix corrections acceptées, et le registre gèle désormais la scène des ateliers du monde des fonctions (§ 2.3 et § 9) ; fusionné par Jérôme (PR #58) et en ligne le même jour (§ 5 et § 9). Le 15/12 : les PR #63 (le conférencier), #64 (la planche dans la page du parent) et #65 (le chantier « compléter la seconde et la 4e ») fusionnées et en ligne, le ménage des branches (§ 4 et § 5), l'audit de l'appli pour téléphone et de la synchronisation, et la route A décidée (journal du 15/12).
Plusieurs projets se sont succédé, des branches sont restées en suspens, beaucoup de cartes et de zones ont été créées.

Ce document sert deux lecteurs :
- **Jérôme**, pour décider des prochaines activités ;
- **Claude**, pour repartir d'une base juste à chaque nouvelle séance.

Il **remplace `VUE-D-ENSEMBLE.md`** (arrêté au 19/11) comme carte d'entrée du dépôt.

Tous les chiffres sont **recalculés depuis le code** de `main` (`9abe1a4`) ou relevés sur le serveur le 07/12/2026. Ils ne sont pas recopiés des journaux. Ceux que les fusions du 09/12 et du 10/12 changent (îles où l'on joue, étapes jouables, moule, cartes du lycée, essais du jeu) sont relus dans les essais de `main` (`e523359`, puis `2d7ee0e`).

> ⚠️ **Dates.** Les documents parlaient du « 8 au 14 décembre » pour du travail fait du **05 au 07/12/2026**. Ils ont été corrigés le 07/12 (date du commit de chaque ligne). Restent fausses : 163 mentions dans les **commentaires du code** et les messages de commit. Seul `git log` fait foi pour les dates.

---

## 1. La plateforme en une image

```
                    https://algebre.etabl-ia.fr   (Traefik → conteneur « algebre »)
                                     │
                ┌────────────────────┴────────────────────┐
                │  L'APPLI (olympiade/serveur.js, Node)    │   données : /opt/algebre/data
                │  connexion · comptes · appareils · TOTP  │◄──── comptes.json, appareils.json
                │  page du parent · exercices de calcul    │◄──── progression/<compte>.json
                │  devoirs · réception du journal du jeu   │◄──── devoirs/<élève>.json
                └───────┬───────────────────────┬──────────┘◄──── journal/<élève>.jsonl
                        │ sert /jeu-physique/   │ sert /exercices, /parent
                        ▼                       ▼
     ┌──────────────────────────────┐   ┌─────────────────────────────┐
     │ LE JEU (jeu-physique/dist)   │   │ Ancienne appli « algèbre »  │
     │ Svelte, Giac (calcul exact)  │──►│ exercices de calcul, gestes,│
     │ trois portes · carte · océan │   │ dragon, devoirs, problèmes  │
     │ épisodes · moule · labo      │   └─────────────────────────────┘
     │ repère · Olympiade · recherche│
     └──────────────┬───────────────┘
                    │ commun/ (règles du journal, titres des étapes) lu par les deux
                    ▼
        stockage du navigateur de l'appareil (journal, carnet, Chimiodex…)
        → dépôt du journal vers le serveur quand un élève est connecté
```

Un **seul dépôt** depuis le 04/12 : `jedeth/archipel-science` (renommé le 08/12 ; il s'appelait `APK_math_physique`, et GitHub redirige l'ancienne adresse). Il est cloné dans `/home/molina/APK_math_physique` : le dossier garde son ancien nom, parce que le conteneur y lit le jeu. Ce clone **est** la production :
- le conteneur est construit depuis `olympiade/` ;
- le jeu est servi directement depuis `jeu-physique/dist` du clone, en lecture seule.

`/opt/algebre` n'est plus que le **dossier des données** et le **retour arrière** de la bascule.

| Dossier | Rôle | Mode d'emploi |
|---|---|---|
| `olympiade/` | l'appli : serveur Node, comptes, page du parent, exercices de calcul | `olympiade/README.md`, `olympiade/docs/routes.md` |
| `jeu-physique/` | le jeu : Svelte + Vite ; APK par Capacitor, fabriqué sur le PC | `jeu-physique/LISEZ-MOI.md` |
| `commun/` | ce que les deux lisent : règles du journal, titres des étapes, chapitres du moment, compte des devoirs | `commun/LISEZ-MOI.md` |
| `chimiodex/` | données YAML des 49 cartes du Chimiodex | `chimiodex/LISEZ-MOI.md` |
| `.md` de la racine | conception et journaux, voir § 7 | ce document |

---

## 2. Les flux

### 2.1 Un enfant se connecte

1. Il ouvre `algebre.etabl-ia.fr`, puis tape son identifiant et son mot de passe (`/connexion`).
2. Si l'appareil est inconnu, il doit saisir un **code à 6 chiffres** donné par le parent. Le parent l'obtient depuis la section « Appareils » de sa page, ou par `compte.js code <élève>`. L'appareil est alors mémorisé 400 jours.
3. Il arrive sur `/jeu-physique/?retour=/exercices`, c'est-à-dire **les trois portes** :

| Porte | Ce qu'elle ouvre |
|---|---|
| **Explorer** | la carte des îles, et de là l'océan, la recherche et les étapes |
| **S'entraîner** | les chapitres de seconde, avec les séries de l'Olympiade |
| **Réviser** | les chapitres de seconde, avec le cours (règles des cartes) |

4. Le raccourci « Les exercices de calcul » mène à l'ancienne appli, sur `/exercices` : onglets Jouer, Problèmes, Carte, Jeu de sciences, Gestes, Réglages ; les devoirs y apparaissent, et, depuis le 23/12 (branche `tout-dans-le-jeu`), aussi dans « Aujourd'hui » du jeu, où ils se font. **Depuis le retrait du 23/12 (branche `retrait-ancienne-appli`), cette page n'existe plus** : `/exercices` mène au jeu, les devoirs se font dans « Aujourd'hui ».
5. La session dure **une heure sans activité**.

### 2.2 Le parent

- `/` envoie le parent sur `/parent`, protégé par TOTP. La page contient :
  - un onglet par enfant : résumé, « Ma séance » (les neuf compétences de vecteurs), suivi (l'algèbre), dernières sessions. Depuis le 12/12 (tranche E4), chaque compétence a l'un de quatre états (jamais vue, en cours, acquise, à revoir, avec la raison), sa date d'acquisition, son dernier rappel, la façon de répondre visée par l'engin et ses erreurs nommées ;
  - les **cartes à imprimer** ;
  - le **jeu de sciences** : étapes, cartes, dernier dépôt du journal ;
  - les devoirs, la remise à zéro et les appareils.
- « **Voir son écran** » ouvre le jeu comme l'enfant le voit, en lecture seule (`/apercu/<élève>/…`).

### 2.3 Ce que le jeu enregistre, et où

| Donnée | Où elle vit | Remonte au serveur ? |
|---|---|---|
| Journal de faits : étape traversée, carte gagnée, parcours effacé, série de l'Olympiade | appareil (`jeu-physique:journal:v1`) | **oui**, déposé dans `journal/<élève>.jsonl` quand un **élève** est connecté |
| Carnet des étapes (copie du journal) | appareil (`jeu-physique:parcours:v1`) | non |
| Collection du Chimiodex, détail des séries de l'Olympiade, pages A1/A2/B3 | appareil | non (seuls les faits du journal partent) |
| Progression des exercices de calcul : dragon, compétences, étapes dorées `validees` | serveur, `progression/<compte>.json` | c'est l'appli qui l'écrit ; le jeu la **lit**, et, depuis le 10/12 (tranche E2), « Ma séance » y range aussi ses réponses de vecteurs. L'appli réunit les réponses quand les deux copies ont divergé |

- Dans l'**APK**, il n'y a pas d'adresse de retour : tout reste sur le téléphone.
- Le **registre des cartes validées** (`jeu-physique/src/registre/cartes-validees.json`) est **vide** : aucune carte n'est encore validée par Jérôme. Les premières seront celles de « La boîte noire » (découverte, phase 1, lancée le 12/12 ; `decouverte/la-boite-noire.md`). Depuis le 12/12, pour un atelier du monde des fonctions, le registre gèle aussi sa scène, ce que dit le compteur à chaque cran (`REGISTRE-ET-JOURNAL.md`) ; le même jour, les réels, la balance et la logique ont suivi, pour la semaine 2 de la découverte (les sept étapes de maths de seconde, `decouverte/les-sept-de-seconde.md`).

### 2.4 Comment un contenu arrive en ligne

```
outils/ocean/sources/*.js ──node outils/ocean/fabriquer.mjs──► src/ocean/catalogue.js, cartes.js, figures.js  (FABRIQUÉS, ne pas éditer)
src/episodes/moule/contenus/<île>.js  (fiches du moule, écrites à la main)
src/episodes/<épisode>/               (épisodes sur mesure)
src/carte/monde.js, iles/, episodes.js (dessin de la carte)
src/notions/*.js, src/parcours/*.js   (notions, parcours de seconde)
        │
        ▼  npm test (vitest) → npm run build dans jeu-physique/ → en ligne AUSSITÔT (dist monté dans le conteneur)
```

- Le **jeu** se met à jour par un simple `npm run build` dans le clone. Ce build revient à Jérôme : il le lance avec `!`, ou le demande expressément à Claude (le 09/12 : « mets en ligne ») ; puis Claude compare le sha256 de `dist/index.html` dans le conteneur.
- **`dist/` doit appartenir à molina.** Une commande lancée avec `!` tourne en root : le build du 07/12 avait laissé `dist/` à root, et le build suivant, lancé en molina, ne pouvait plus le vider (`EACCES`, rien de changé en ligne). Rendu à molina le 09/12 (`chown -R molina:molina dist`). Pour lancer le build avec `!`, depuis `jeu-physique/` : `sudo -u molina env PATH=/home/molina/.nvm/versions/node/v24.12.0/bin:$PATH npm run build`.
- L'**appli** se met à jour par `sudo docker compose up --build -d` dans `olympiade/`.
- **Quand la route A sera en ligne** (jouer sans réseau, branche `hors-ligne-h1`) : la liste de la copie et les empreintes des fichiers de l'appli sont dans `dist/sw.js`. Quand `olympiade/client/` ou `commun/` change, il faut donc **le build du jeu, puis le conteneur**, jamais le conteneur seul : sinon les appareils rattachés gardent l'ancienne page des exercices, en ligne comme hors ligne. Le serveur le vérifie à son démarrage ; lire la ligne « Copie hors ligne : le jeu et l'appli s'accordent » dans `sudo docker compose logs`. Le retour arrière vers une version d'avant la route A passe d'abord par le service worker d'arrêt (conception de la route A, § 5.11).
- Il n'y a **pas d'intégration continue** : les essais ne tournent qu'à la main (`npm test` à la racine).

---

## 3. Le contenu en chiffres (calculés depuis le code le 16/12/2026, sur `main` à `862ebf7`)

Les lignes marquées « non recalculé » gardent leur valeur et leur date d'avant. Les autres sont
lues dans le code du jeu (`src/notions/`, `src/carte/`, `src/ocean/`, `src/parcours/`) par un
script, pas recopiées des documents.

| Quoi | Nombre | Détail |
|---|---|---|
| Mers | 4 | école, barre du bac, grand large, machines |
| Archipels | 24 | |
| Îles prévues | **85** | 54 dessinées sur la carte + 31 seulement « dans la brume » (des étapes rêvées, sans île dessinée) |
| Îles où l'on joue | **47** | sur les 54 dessinées ; 7 sont entièrement en chantier |
| Étapes dessinées | **582** | et 297 étapes dans la brume (`etapes-en-brume.js`), hors carte |
| Étapes **jouables** | **374** | le détail par classe est ci-dessous |
| Cartes de l'océan | **353** | primaire 107 (toutes gagnables), collège 186 (**152** gagnables), lycée 60 (**59** gagnables) |
| Cartes du Chimiodex | 49 | 18 se gagnent sur le sentier du labo ; non recalculé le 16/12 |
| Cartes des parenthèses | 11 | jouables seulement depuis l'appli, pas dans l'APK ; non recalculé le 16/12 |
| Notions | **1 107** | dont **278 talons** (des notions des programmes sans étape, invisibles aux enfants) : maths 56, physique 154, chimie 68 ; par classe : 1re 47, Tle 53, TleX 4, U1 121, U2 53. Par discipline : maths 398, physique 369, chimie 219, informatique 121. 94 ponts ; chaque notion a sa sorte de brique. 13 filières (`filieres.js`, une information) |
| Lanternes (liens entre étapes) | **150** | 28 à la main, 122 déduites |
| Olympiade | 24 gabarits | 12 vecteurs, 12 fonctions ; 3 chapitres d'entraînement seulement ; non recalculé le 16/12 |
| « Ma séance » | 4 programmes, 46 compétences | les vecteurs (9, 2nde à Tle), le calcul de 4e (14, 4e et 3e), la course aux maths (12, CE2 à CM2), la physique de 2nde (11, depuis le 22/12) ; la 2nde a deux programmes |
| Parcours | **10** + 2 en préparation | de la 6e à la seconde, en maths et en physique-chimie (`PARCOURS`) ; la première, maths et physique-chimie, dans `PARCOURS_EN_PREPARATION` (le jeu ne les lit pas encore). Le détail est ci-dessous |
| Cartes **validées par Jérôme** | **0** | registre vide |
| Essais automatiques | **6 193** | commun 110, appli 840, jeu 5 243 (le 31/12, sur la branche `etablis-a-l-ecran` ; 6 155 sur `main` `09c2c90` ; 6 081 sur `main` `d2a6a59` ; 6 078 sur `main` `f205c0f` ; 5 982 le même jour sur `main` `1b55b2f` ; 5 833 le 30/12 sur `main` `3a89ce1`) ; et, en Python, les essais du kit de figures 3D (`blender/`), ceux du banc du testeur (`jeu-physique/essais/testeur/`) et les bancs Playwright de `jeu-physique/essais/` (non recomptés) |

### Les 374 étapes jouables, par classe

La classe d'une étape est celle de sa notion principale (`classeDeLEtape`). La carte range le
collège par cycle : C4 réunit la 5e, la 4e et la 3e ; C3 le CM1, le CM2 et la 6e ; C2 le CP, le CE1
et le CE2.

| Classe | Jouables | Dessinées |
|---|---|---|
| C2 | 3 | 3 |
| C3 | 93 | 93 |
| C4 | 171 | 207 |
| 2de | 81 | 99 |
| 1re | 18 | 84 |
| Tle | 7 | 87 (et 2 en TleX) |
| U1 | 0 | 6 |
| U2 | 1 | 1 |
| **Total** | **374** | **582** |

### Les parcours

Une étape peut servir dans plusieurs parcours : un parcours de seconde reprend des étapes du
collège quand le programme les reprend.

| Parcours | Chapitres | Étapes | Jouables | Trous (talons promis) |
|---|---|---|---|---|
| 6e, maths | 14 | 35 | 35 | 0 |
| 6e, physique-chimie | 12 | 25 | 25 | 0 |
| 5e, maths | 11 | 49 | 49 | 0 |
| 5e, physique-chimie | 8 | 28 | 28 | 0 |
| 4e, maths | 15 | 62 | 62 | 0 |
| 4e, physique-chimie | 10 | 36 | 36 | 0 |
| 3e, maths | 10 | 40 | 40 | 0 |
| 3e, physique-chimie | 7 | 25 | 25 | 0 |
| 2de, maths | 11 | 81 | 81 | 0 |
| 2de, physique-chimie | 13 | 88 | 88 | 0 |
| 1re, maths (en préparation) | 12 | 44 | 26 | 9 |
| 1re, physique-chimie (en préparation) | 13 | 61 | 41 | 38 |

Dans les dix parcours en service, toute notion promise est touchée par une étape qui se joue ;
dans ceux de première, chaque notion promise qui n'est pas un talon est touchée par une étape
dessinée, et 47 talons attendent leur étape.

---

## 4. Les projets, du premier au dernier

| Dates (git) | Projet | Où on en est |
|---|---|---|
| 09/10 → 28/11 | **Appli « algèbre »** : exerciseur de calcul, tranches 1 à 18 (TOTP, appareils, gestes de physique, dragon, devoirs, île des parenthèses) | ✅ en ligne (aujourd'hui `olympiade/`). Branche `tranche-18-l3-registre` (2 commits de documentation, 29/11) fusionnée le 07/12 |
| 17 → 22/11 | **Épisodes sur mesure** : le ressort (ep1 à ep7b), l'eau (C1 à C4), la mesure (M1 à M6), la vague (V1 à V6) | ✅ en ligne, mais la plupart marqués « à essayer sur le téléphone » et pleins de « proposition de Claude, à valider » |
| 20 → 22/11 | **Lignes rêvées** : chaleur, mouvement, optique, arts du feu, courant (É1 à É6) | 💤 **jamais codées** en épisodes. Leurs thèmes vivent maintenant dans les îles du moule (chaud, chute, rayon, circuit…) |
| 22 → 23/11 | **Parcours analytique** (« du ressort à Hamilton ») | ⏸️ **en suspens depuis le 23/11** : A1, A2, B3 codés « à l'essai », hors carte ; C1 à E3 non faits |
| 25 → 27/11 | **Chimiodex** : données, saisie, île du labo, 3D, paillasse | ✅ en ligne ; 6 questions de conception ouvertes (`ZONE-CHIMIODEX.md` § 9) |
| 28 → 29/11 | **Pont jeu ↔ appli** : île des parenthèses, onglet « Jeu de sciences » | ✅ en ligne |
| 30/11 → 02/12 | **Océan des notions** : mers, archipels, îles ; archipels Nombres et Formes ; île de l'air ; Parts du gâteau | ✅ en ligne |
| 02 → 03/12 | **Figures Blender** | ⏸️ en pause jusqu'au 12/12, **repris par Jérôme** ce jour-là (`AGENT-BLENDER.md`) : tranche B0 fusionnée le 13/12 (PR #61, `00db025`) ; B1 à B6 à valider |
| 03 → 04/12 | **Chantiers de la plateforme 1 à 4** : registre des cartes validées, journal par enfant, dépôt du journal sur le serveur, un seul dépôt | ✅ en ligne ; bascule du serveur faite le 04/12 |
| 04/12 | **Remise à neuf du compte `test`** | ✅ fusionnée et en ligne le 07/12 (`compte.js remettre-a-neuf test`) |
| 04/12 | **Tout le primaire** : 106 cartes jouables par le moule, cartes à imprimer, catalogue du matériel | ✅ en ligne ; **aucun contenu validé par Jérôme** |
| 04 → 06/12 | **Collège** : 155 cartes, moule du collège, **ateliers** (pousser, chute, ciel, air, chaud, étincelle, rayon, matière, nombres, balance) | ✅ en ligne (72 étapes jouables) ; « un archipel par semaine » pour la validation, scénario de coût A/B/C en attente |
| 06 → 07/12 | **Seconde** : parcours de maths et de physique-chimie, cartes du lycée façon Pokémon (lots 1 à 3 sur 6) | ✅ données en ligne ; écrans de la seconde et lots 4 à 6 à faire |
| 07/12 | **Lanternes, moteur de recherche** | ✅ en ligne |
| 07/12 | **Exerciseur de seconde** : le repère (mini GeoGebra), l'Olympiade (vecteurs, fonctions), trois portes, accueil des enfants sur l'Archipel | ✅ en ligne ; suite (droites, réels, stats/probas, algèbre du collège) à faire |
| 08/12 | **Compléter les îles de seconde** : comparaison au programme (`COUVERTURE-SECONDE.md`, une liste de contrôle, « lien souple »), décision « un atelier partout » au lycée, « La boîte noire » en ateliers : le prototype (boite1, boite2, monde des fonctions) le matin, les sept autres étapes le soir ; puis sept étapes de seconde d'autres îles (zero8, zero9, racine9, recette9, balance8, robot11, robot12 ; mondes des réels et de la logique) | ✅ fusionnées (PR #46) et en ligne le 09/12, sauf `couverture-seconde`, pas dans `main` ; à faire essayer à Côme |
| 09/12 | **Cartes du lycée, lot 5** : Les Formes, Le Hasard, Le python (tresor7, 11, 12, compas12, des11, sondage9, python7, python12), anecdotes recoupées sur des sources avant d'entrer | ✅ fusionnées (PR #48) et en ligne le 10/12 |
| 09/12 | **Les huit fiches du lot 5**, en ateliers, dans trois mondes neufs : le repère (les rails, la flèche étirée, la droite, le projeté), le hasard (les événements d'un dé, les échantillons), le python (la liste, la boucle, le dé simulé) | ✅ fusionnées (PR #48, `2d7ee0e`) et en ligne le 10/12 : 258 étapes jouables ; à faire essayer à Côme |
| 11/12 | **La carte des notions** : la sorte de brique de chaque notion, 157 talons (des notions des programmes sans étape, invisibles aux enfants), un domaine « mesure », 27 niveaux corrigés, 33 inversions listées comme avertissements, les trous des parcours de seconde | ✅ fusionnée (PR #56, `9ddbbab`) le 11/12 ; clone servi mis à jour, pas de build (rien de visible) |

| 14/12 | **Le conférencier** : le film d'un chapitre, prototype sur la seconde en maths (`jeu-physique/src/conferencier/`) | ✅ fusionné (PR #63, `b883062`) et en ligne le 15/12 |
| 14 → 15/12 | **Compléter jusqu'à la seconde** (gel levé par Jérôme pour ce chantier) : les dix parcours de la 6e à la seconde, sans trou ni manque nommé ; fiches du collège, ateliers du lycée, île « La maquette », cartes des lots 4 et 6 du lycée et 20 à 26 du collège ; 582 étapes, 374 à jouer, 353 cartes | ✅ fusionné (PR #65, `54552c7`) et en ligne le 15/12 ; **aucun contenu validé par Jérôme** |
| 15/12 | **La planche de relecture des cartes dans la page du parent** (« Les cartes du jeu », `#ocean-cartes`) | ✅ fusionnée (PR #64, `4a64f91`) et en ligne le 15/12 |
| 15/12 | **Audit de l'appli pour téléphone et de la synchronisation hors ligne** (journal du 15/12) | 💤 décidé par Jérôme : la route A d'abord (le site installable et hors ligne, PWA, PC et Android ; pas d'iPhone) ; pas commencée |
Légende : ✅ fait et en ligne · ⏸️ commencé puis arrêté · 💤 resté à l'état d'idée.

---

## 5. Branches qui ne sont pas dans `main`

Tout ce qui est sur `main` jusqu'à `2f595f4` est en ligne (le 23/12) ; `74bb4c2` (PR #117 et #118) ne l'est pas encore. Le reste se range ainsi :

| Branche | Contenu | Proposition |
|---|---|---|
| `essai-3d` | en local seulement (18/11) : modèles moléculaires avec three.js ; pas dans `main` | **garder** : Jérôme la garde « pour plus tard » (15/12) |
| `apres-le-15-12`, `hors-ligne-h1`, `hors-ligne-h3` | fusionnées le 16/12 par Jérôme (PR #66, `d4a7f8a`) : le journal du 15/12, la conception de la route A, H1 et H3 ; `hors-ligne-h3` est aussi sur GitHub | à supprimer quand Jérôme le demande |
| `premiere-et-metiers` | le travail de claude.ai de la nuit du 15 au 16/12 (`PREMIERE.md` § 2 bis), arrivé par un bundle, poussé le 16/12 | **fusionnée** le 16/12 (PR #67, `862ebf7`), supprimée sur GitHub et en local |
| `concordance-16-12` | ouverte le 16/12 depuis `862ebf7` : la tranche U-1 (le journal du 16/12, `INSTALLER-EN-LOCAL.md`, `CLAUDE.md`, `.nvmrc`, l'icône B, ces chiffres), poussée avec sa PR | **fusionnée** le 16/12 (PR #68, `b2e154e`) |
| `usine-locale` | ouverte le 16/12 sur le PC depuis `b2e154e` : la tranche U0 (`regarder.py`, `USINE-LOCALE.md`, les essais rendus portables sous Windows), poussée le 16/12 | **fusionnée** le 16/12, avec `revision-a1-a2` qui la contient (PR #69) |
| `revision-a1-a2` | ouverte le 16/12 sur le PC depuis `usine-locale` : la révision, tranches A1 et A2 de `REVISION.md` (le fait `carte-revisee`, `src/revision/`, « Tes cartes du jour » dans la porte Réviser) ; essais : `commun` 54, appli 800, jeu 4 033 ; poussée le 16/12 | **fusionnée** le 16/12 (PR #69, `94407a8`) |
| `revision-a3` | ouverte le 16/12 sur le PC depuis `revision-a1-a2` : la tranche A3 (l'essai sans réseau `revision_hors_ligne.py`, la ligne « Révisions » de la page du parent, la boîte dans `commun/boite-a-cartes.js`) ; puis A4 (le testeur-élève révise quatre cartes en local ; une révision part dès la réponse) ; essais : `commun` 54, appli 816, jeu 4 038, Python du banc 68 | **fusionnée** le 16/12 (PR #72, `7a39567`) |
| `testeur-windows` | ouverte le 16/12 sur le PC depuis `b2e154e` : la tranche U4 (le banc du testeur sous Windows, contre l'adresse locale ; un passage réel sur La boîte noire) | **fusionnée** le 16/12 (PR #70, `776a742`) |
| `retouches-revision` | ouverte le 16/12 sur le PC depuis `7a39567` : les retouches décidées dans `PROCHAINE-TRANCHE.md` § 1 (le dessin de boite8, la ligne sous les trois boutons, la porte Réviser, Giac hors de l'écran, toutes les cartes gagnées en une ligne sur la page du parent) ; essais : `commun` 54, appli 820, jeu 4 040 | **fusionnée** le 16/12 (PR #73, `05f967d`) |
| `brique-m0` | ouverte le 16/12 sur le PC depuis `retouches-revision` : le moule de la brique, tranches M0 et M2 (`Brique.svelte`, `src/ocean/brique.js`, deux polices, la planche A6, les clés de la fabrique ; première brique, boite1) ; essais : `commun` 54, appli 820, jeu 4 066 | **fusionnée** le 16/12 (PR #74, `e79ca2e`) |
| `brique-m1` | ouverte le 16/12 sur le PC depuis `e79ca2e` : le moule de la brique, tranche M1 (retourner, glisser par les tenons, emboîter ; les tenons en relief ; boite1 en brique dans le jeu par `CarteDuJeu.svelte` ; la ligne des cartes du parent sans dépôt) ; essais : `commun` 54, appli 821, jeu 4 073 | **fusionnée** le 16/12 (PR #75, `e9af849`) |
| `brique-m3` | ouverte le 16/12 sur le PC depuis `e9af849` : le relief refait aux mesures du § 7, la règle de l'île mêlée, M3 (l'album par rangées : `rangeesDeLIle`, `RangeesDeBriques.svelte`, les silhouettes, le talon en bout de rangée, les gestes dans l'album) ; essais : `commun` 54, appli 821, jeu 4 079 | **fusionnée** le 16/12 (PR #76, `e2eebdb`) |
| `brique-m4a` | ouverte le 16/12 sur le PC depuis `e2eebdb` : M4a, les seize cartes des lots 1 et 3 au moule de la brique, dessins au cran 3, La boîte noire entièrement en briques ; essais : `commun` 54, appli 821, jeu 4 086 | **fusionnée** le 16/12 (PR #77, `42aba6c`) |
| `brique-m4b` | ouverte le 16/12 sur le PC depuis `42aba6c` : M4b, la rangée repliée, le nom court des tenons, les neuf cartes de physique du lycée en briques, l'en-tête des cartes réglé par le parent ; essais : `commun` 57, appli 815 et 7 sautés sous Windows, jeu 4 100 | **fusionnée** le 16/12 (PR #78, `1677147`) |
| `brique-m4c` | ouverte le 17/12 sur le PC depuis `733bc21` : M4c, la vignette (toute brique de moins de 240 px), la règle du talon (une gagnée au moins, une à gagner au plus), trois noms courts de talons, les huit cartes du lot 5 (maths et informatique) en briques : trente-trois cartes au moule de la brique ; essais : `commun` 57, appli 815 et 7 sautés sous Windows, jeu 4 103 | **fusionnée** le 17/12 (PR #80, `b97ddad`) |
| `brique-m4d` | ouverte le 17/12 sur le PC depuis `b97ddad` : M4d, le nom court de la notion sur les tranches de l'album, les douze cartes de chimie du lot 4 en briques : quarante-cinq cartes au moule de la brique (les trente-trois de M4a à M4c validées par Jérôme le 17/12) ; essais : `commun` 57, appli 815 et 7 sautés sous Windows, jeu 4 103 | **fusionnée** le 17/12 (PR #81, `c7414b9`) |
| `brique-m4e` | ouverte le 17/12 sur le PC depuis `c7414b9` : M4e, les quinze dernières cartes de la seconde (lots 6 à 9) en briques : **toute la seconde au moule de la brique, soixante cartes** (les quarante-cinq de M4a à M4d validées par Jérôme) ; douze noms courts ; essais : `commun` 57, appli 815 et 7 sautés sous Windows, jeu 4 103 | **fusionnée** le 17/12 (PR #82, `1af7c97`) |
| `premiere-p1` | ouverte le 17/12 sur le PC depuis `1af7c97` : la première, P1, la dérivation : le monde neuf « pente » (`mondes/pente.js`, cinq modes), les fiches et les cartes (moule de la brique) de pente3 à pente6 et chute6, jouables, dans les parcours en préparation ; **379 étapes jouables, 358 cartes** ; essais : `commun` 57, appli 815 et 7 sautés sous Windows, jeu 4 124 | **fusionnée** le 17/12 (PR #83, `e435cb8`) |
| `confort-et-p2` | ouverte le 17/12 sur le PC depuis `e435cb8` : la netteté des ateliers, Giac source de vérité du monde « pente », les étapes du lycée en préparation cachées aux enfants (réglage du parent), la calculatrice adossée à Giac, puis P2, la trigonométrie (le monde « roue », roue2 à roue7) ; **385 étapes jouables, 364 cartes, 71 briques** ; `ARCHITECTURE.md` créé ; essais : `commun` 57, appli 816 et 7 sautés sous Windows, jeu 4 148 | **fusionnée** le 17/12 (PR #84, `2bcf645`) |
| `premiere-p4a` | ouverte le 17/12 sur le PC depuis `2bcf645` : la première, P4a, la chimie, le bloc structure (cinq modes du monde de l'atome dans `mondes/molecules.js`), les fiches et les cartes (moule de la brique) de tableau11 et carbone2 à carbone5, jouables, cachées aux enfants ; **390 étapes jouables, 369 cartes, 76 briques** ; essais : `commun` 57, appli 816 et 7 sautés sous Windows, jeu 4 161 | fusionnée (PR #85, 18/12) |
| `chimie-au-propre` | ouverte le 18/12 sur le PC depuis `33b9cc5` : la chimie au propre, les molécules en volume (`lib/geometrie-alcanes.js`, `Molecule3D` sur les briques carbone2, carbone3, carbone5 et dans l'atelier), les symboles d'éléments en romain, l'espace fine insécable de la fabrique sur toutes les cartes, l'adresse de carbone5 ; les comptes ne changent pas ; essais : `commun` 57, appli 816 et 7 sautés sous Windows, jeu 4 181 | fusionnée (PR #86 et #87, 18/12) |
| `premiere-p4b` | ouverte le 18/12 sur le PC depuis `e4fe475` : la première, P4b, la chimie, mesurer et transformer (six modes du monde de la mole dans `mondes/transformations.js`, la burette, les barres d'énergie), les fiches et les cartes (moule de la brique) de douzaine7, douzaine8, douzaine10, rouille6, rouille7, chou8 et vite7, jouables, cachées aux enfants ; **397 étapes jouables, 376 cartes, 83 briques** ; essais : `commun` 57, appli 816 et 7 sautés sous Windows, jeu 4 202 | fusionnée (PR #88, 18/12) |
| `aujourd-hui` | ouverte le 18/12 sur le PC depuis `388da1d` : V2-C, « Aujourd'hui », premier pas : le compositeur de la journée (`seance/aujourdhui.js`), l'écran (`accueil/Aujourd-hui.svelte`), accueil par défaut d'un compte d'enfant, additif ; les cinq corrections de chimie de P4b et l'espace insécable nombre-unité de la fabrique ; essais : `commun` 57, appli 816 et 7 sautés sous Windows, jeu 4 217 | fusionnée (PR #89, 18/12) |
| `mon-album` | ouverte le 19/12 sur le PC depuis `ad63863` : V2-C, « Mon album » unifié, le troisième lieu : `album/album.js` (`monAlbum`) et `album/MonAlbum.svelte`, `#mon-album`, le bouton « Mon album » d'« Aujourd'hui » y mène ; J11 : les portes restent ; essais : `commun` 57, appli 816 et 7 sautés sous Windows, jeu 4 230 | **fusionnée** le 19/12 (PR #90, `7dd66b8`) |
| `parent-f1` | ouverte le 19/12 sur le PC depuis `7dd66b8` : V2-F, première tranche, le tableau de bord du parent (`olympiade/client/js/tableau-de-bord.js`, section `#tableau` de `prive/parent.html`, l'inventaire d'avant replié) ; le fait `etape-en-construction` (`commun/journal.js`, noté par la carte du jeu) ; les îles dans `commun/titres-du-jeu.js` ; essais : `commun` 57, appli 829 et 7 sautés sous Windows, jeu 4 235 | **fusionnée** le 19/12 (PR #91, `9107ec8`) |
| `premiere-p3` | ouverte le 19/12 sur le PC depuis `7dd66b8` : la première, P3, l'algèbre et les probabilités, **sans brief** : sept modes en paquets (`mondes/algebre-et-hasard.js`, `brancherLesModes`), les fiches et les cartes (moule de la brique) d'escaliers9, boule5, balance9, tresor8, tresor9, des7 et des10, jouables, cachées aux enfants ; **404 étapes jouables, 383 cartes, 90 briques** ; essais : `commun` 57, appli 816 et 7 sautés sous Windows, jeu 4 261 | **fusionnée** le 19/12 (PR #92, `eb9c9ac`) |
| `charges-et-p5` | ouverte le 19/12 sur le PC depuis `eb9c9ac` : la fin de P5 (chaud9, circuit11, `mondes/travail-et-capteur.js`) et l'île neuve « Les charges » (le monde du champ, charges1 construite ; l'électrostatique sortie de l'aimant, les ondes EM d'aimant12 à aimant10 ; la loi de Coulomb sortie des talons, étape charges2) ; `pousser4` laissée en terminale ; **583 étapes, 407 jouables, 386 cartes, 93 briques, 55 îles** ; essais : `commun` 57, appli 829 et 7 sautés sous Windows, jeu 4 283 | à fusionner par Jérôme |
| `lecture-a-voix-haute` | ouverte le 21/12 sur le PC depuis `492ac2d` : V2-J, la lecture à voix haute (brief de claude.ai du 21/12) : la case « Lire les consignes à voix haute » par enfant sur la page du parent (`POST /api/parent/lecture-a-voix-haute/:eleve`), `lib/voix.js` (la voix de l'appareil, hors ligne) et `composants/BoutonLire.svelte` sur l'énoncé de « Ma séance » et la découverte de « Ta séance » ; banc `lecture_a_voix_haute.py` 27/27 ; essais : `commun` 58, appli 835 et 7 sautés sous Windows, jeu 4 489 | fusionnée le 21/12 (PR #103), pas encore en ligne |
| `calculatrice-partout` | ouverte le 22/12 sur le PC depuis `ecd5d11` : la calculatrice partout (`clavier/OutilCalculatrice.svelte`, monté une fois par `App.svelte` sur tout écran de jeu ; `\frac13` enfin calculé) et V2-D, premier pas, un seul monde (`monde/LeMonde.svelte`, `monde/zoom.js` : la carte et l'océan à un zoom partagé, la place gardée) (brief de claude.ai du 22/12) ; bancs `calculatrice_partout.py` 31/31 et `un_seul_monde.py` 27/27 ; essais : `commun` 58, appli 835 et 7 sautés sous Windows, jeu 4 504 | fusionnée le 22/12 (PR #104), pas encore en ligne |
| `entrainement-physique` | **fusionnée** le 22/12 (PR #105, `2e8dfa5`) ; ouverte le 22/12 sur le PC depuis `fea8967` : V2-E·a, l'entraînement de physique de seconde dans « Ma séance » (brief de claude.ai du 22/12) : onze gabarits (`olympiade/physique-seconde.js`, une réponse avec son unité, vérifiée exactement par Giac), plusieurs programmes par classe (`PHYSIQUE_SECONDE` pour la 2nde, `programmeDuJour`), le pont découverte → entraînement (`gabaritsEntrainables`) ; `hote.js` lit enfin les comptes de la séance ; banc `entrainement_physique.py` 19/19 ; essais : `commun` 58, appli 835 et 7 sautés sous Windows, jeu 4 562 | à fusionner par Jérôme |
| `archipel-courant` | **fusionnée** le 22/12 (PR #106, `b42fb2a`) ; ouverte le 22/12 sur le PC depuis `2e8dfa5` : l'océan des notions appliquées (`MER-INTERIEURE-PRO-TECHNO.md`, une mer `appliquee`), l'archipel du Courant (quatre îles) et l'île « Le courant qui tourne » construite (`alternatif1` à `5`, le monde de la sinusoïde dérivé de la roue, cinq briques), gelée pour les enfants (`ILES_APPLIQUEES_VALIDEES`) ; cinq talons sortis, 272 restent ; **588 étapes, 412 jouables pour le parent, 391 cartes, 98 briques, 56 îles sur la carte, 59 dans l'océan** ; essais : `commun` 58, appli 842 et 7 sautés sous Windows, jeu 4 605 | fusionnée |
| `valider-alternatif` | **fusionnée** le 23/12 (PR #107, `8187287`) ; ouverte le 22/12 sur le PC depuis `b42fb2a` : **Jérôme valide « Le courant qui tourne »** ; `alternatif` entre dans `ILES_APPLIQUEES_VALIDEES`, ses cinq étapes s'ouvrent aux enfants, la région « Le Courant » et « L'autre océan » leur apparaissent (les trois autres îles restent en préparation) ; essais : `commun` 58, appli 842 et 7 sautés sous Windows, jeu 4 605 | fusionnée |
| `salle-d-arcade` | **fusionnée** le 23/12 (PR #108, `62a163a`) ; ouverte le 23/12 sur le PC depuis `b42fb2a` : V2-E·b·1, la salle d'arcade (brief de claude.ai du 23/12) : la partie bonus des astéroïdes de l'ancienne appli portée dans le jeu (`src/arcade/` : `arcade.js` pur et testé, `Asteroides.svelte` seule couche d'écran, `SalleDArcade.svelte` le lieu) ; le crochet facultatif `morceaux(c, reponse)` au moule des gabarits, donné à `lit-developper` et `lit-reduire` (les pièges tirés de leurs `erreurs`) ; la salle dans le monde (pastille), dans « Aujourd'hui » et à `#arcade` ; l'invitation de « Ma séance » à 15, 30, 45 bonnes réponses d'affilée, « Plus tard » ; le record, un fait `partie-arcade` du journal, jamais la progression ; pas de dragon ; banc `salle_d_arcade.py` 36/36 ; essais : `commun` 58, appli 835, jeu 4 627 | fusionnée, pas en ligne |
| `tableau-de-valeurs` | **fusionnée** le 23/12 (PR #109, `2968a60`) ; ouverte le 23/12 sur le PC depuis `62a163a` (brief de claude.ai du 23/12) : **A**, le tableau de valeurs du portrait du monde des fonctions (`avecTableau`, `tableau`, `garder` dans `mondes/fonctions.js`, écrit par `Atelier.svelte` : dessous le repère, à côté quand l'atelier a 600 px ; le double sens curseur ↔ ligne ; la colonne f(x) exacte par Giac, « — » sans image ; changer de machine le recalcule) ; **B**, les finitions de l'arcade : le crochet `morceaux` aux six gabarits de vecteurs à réponse entière (un morceau peut porter `coordonnee`), le texte du message « 1x » de `lit-reduire`, la calculatrice cachée dans la salle ouverte depuis la séance ; bancs `tableau_de_valeurs.py` 19/19 (neuf) et `salle_d_arcade.py` 45/45 ; essais : `commun` 58, appli 835, jeu 4 656 | fusionnée, pas en ligne |
| `4e-puissances` | **fusionnée** le 23/12 (PR #110, `dce0890`) ; ouverte le 23/12 sur le PC depuis `2968a60` (brief de claude.ai du 23/12, plan `ENTRAINEMENT-4E-MATHS.md`) : le chapitre du moment (`commun/chapitres-du-moment.js`, `chapitresDuMoment`, `POST /api/parent/chapitres/:eleve`, la séance 7 + 3 `seanceDuChapitre`, cinq chapitres de 4e) ; cinq gabarits de puissances et `pyth-reciproque` (`GABARITS_QUATRIEME_LOT_1`, écritures `scientifique` et `membres`), la virgule qui glisse, geants6 au parcours de 4e (63 étapes, 53 notions) ; le geste « Une fonction, deux visages » de boite6 (le moule passe à quatre gestes au plus) ; la classe retenue relue hors ligne par la séance ; bancs `chapitre_du_moment.py` 18/18, `virgule_et_fonctions.py` 13/13 ; essais : `commun` 61, appli 836, jeu 4 714 | fusionnée, pas en ligne |
| `litteral-de-seconde` | **fusionnée** le 23/12 (PR #111, `bfabceb`) ; ouverte le 23/12 sur le PC depuis `dce0890` (brief de claude.ai du 23/12, V2-E·c premier temps) : la réponse par expression (`expression(…)`, `olympiade/expressions.js`, verdict « pas fini », pavé « expressions ») ; huit gabarits `lit2-*` (`olympiade/litteral-seconde.js`), rangés aussi sous les compétences de l'ancienne appli en forme nue (`gestesNus`), `validees` noté par le jeu (l'île « Les parenthèses » se dore sans l'ancienne appli) ; trois chapitres de 2nde ; geants6 à quatre défis (le moule : quatre au plus, par exception) ; rien de retiré ; banc `litteral_de_seconde.py` 13/13 ; essais : `commun` 61, appli 836, jeu 4 786 | fusionnée, pas en ligne |
| `case-vide` | **fusionnée** le 23/12 (PR #112, `de126e9`) ; ouverte le 23/12 sur le PC depuis `bfabceb` (brief de claude.ai du 23/12, partie D) : **une case vide n'est jamais une faute**. Dans l'ancienne appli, une case vide ne vaut plus 0 (`trous.js` : `caseVide`, `reponseDesTrous`) : la réponse n'est pas jugée, le message « Il reste une case vide… » s'affiche (`saisie.js` : `MESSAGE_CASE_VIDE`), le curseur va dans la case vide, rien n'est enregistré, au mode calme, au défi et en physique ; `q` de la forme canonique aussi ; après une réponse juste, « 1 × g s'écrit simplement g » ; dans le jeu, le même message quand une case sur deux est remplie (`rappelDeCaseVide`), et la remarque pour `1x` (`remarqueDesUns`) ; essais généraux (tous les gabarits à cases, les vingt de l'audit) ; banc `case_vide.py` 12/12 ; essais : `commun` 61, appli 843, jeu 4 792 | fusionnée, pas en ligne |
| `tout-dans-le-jeu` | **fusionnée** le 23/12 (PR #113, `dcaa295`) ; ouverte le 23/12 sur le PC depuis `de126e9` (brief de claude.ai du 23/12, V2-E·c second temps, parties B et C ; A et D dans une seconde PR) : le message de la case vide attend que l'élève quitte les cases ; **l'île « Les parenthèses » se joue dans le jeu** (onze programmes `parentheses-p1`…, plus de passage par `/exercices` ; `lit1-canonique`, l'écriture « (x + ☐)² + ☐ ») ; **les devoirs dans le jeu** (des chapitres du jeu dans un devoir, `commun/devoirs.js`, les compétences des chapitres dans `commun/chapitres-du-moment.js`, « Aujourd'hui » montre le devoir, la séance le fait, hors ligne aussi ; un devoir en retard compte encore) ; rien de retiré ; bancs `tout_dans_le_jeu.py` 45/45, `case_vide.py` 16/16 ; essais : `commun` 66, appli 846, jeu 4 822 | fusionnée, pas en ligne |
| `isoler-et-affines` | **fusionnée** le 23/12 (PR #114, `77a0a47`) ; ouverte le 23/12 sur le PC depuis `dcaa295` (brief de claude.ai du 23/12, V2-E·c second temps, parties A et D) : **isoler une grandeur** (`iso-produit`, `iso-carre` : l'élève écrit la formule, sorte `formule`, Giac juge l'égalité, `paveDeFormule` n'a que les lettres de la loi) et **les lois affines** (`aff-tableau`, `aff-graphe`, `aff-nature`, un choix sur l'écran de la chasse) dans `olympiade/isoler-et-affines.js` ; chapitres `2nde-physique` (complété) et `2nde-fonctions` (neuf) ; **l'inventaire avant retrait** dans le journal ; rien de retiré ; banc `isoler_et_affines.py` 14/14 ; essais : `commun` 66, appli 846, jeu 4 843 | fusionnée, pas en ligne |
| `corrections-avant-retrait` | **fusionnée** le 23/12 (PR #115, `095f5ef`), en ligne le 23/12 ; ouverte le 23/12 sur le PC depuis `77a0a47` (brief de claude.ai du 23/12, 22 h 30, première PR) : **un devoir fini le reste** (`meilleur` et `faitLe` gardés par le serveur, `tenirLesDevoirs` à chaque lecture et à chaque dépôt ; le compte du jeu tenu à part, `comptesDesDevoirs`) ; **l'étape se dore tout de suite**, même hors ligne (`validees` locales) ; Pythagore range G_PYTHA_* ; `MISE-EN-SERVICE.md` court et général ; banc `corrections_avant_retrait.py` 12/12 ; essais : `commun` 66, appli 847, jeu 4 848 | fusionnée, en ligne le 23/12 |
| `retrait-ancienne-appli` | **fusionnée** le 23/12 (PR #116, `2f595f4`), **en ligne le 23/12** (`journal/2026-12-23-mise-en-ligne.md`) ; ouverte le 23/12 sur le PC depuis `corrections-avant-retrait` (brief de claude.ai du 23/12, 22 h 30, seconde PR ; tableau du § 5 accepté par Jérôme) : **le retrait de l'ancienne appli** : 12 fichiers partis (`client/index.html`, `interface.js`, `stockage.js`, `defi.js`, `saisie.js`, `trous.js`, `tuiles.js`…), `defisDe` sorti dans `defis.js` ; `/`, `/index.html`, `/exercices` → le jeu (`?retour=/`, `?geste=` compris), `/apercu/:eleve/` → le jeu en aperçu (« ← Ma page ») ; la copie en attente d'un appareil mis à jour réunie par le serveur (`POST /api/progression/copie-de-l-appli`), la séance garde sa copie ; copie hors ligne sans l'appli ; dragon caché dans le jeu ; aucune donnée effacée ; banc `retrait.py` 37/37 ; essais : `commun` 66, appli 672 (858 → 679, voir le journal), jeu 4 847 | fusionnée, en ligne le 23/12 |
| `reglages-du-parent` | **fusionnée** le 25/12 (PR #118, `74bb4c2`, avec son premier commit seulement : le second, la carte des portes, est repris dans `derniers-fils-de-la-v2`), **pas en ligne** ; ouverte le 25/12 sur le PC depuis `6993e55` (brief de claude.ai du 23/12, 23 h 45) : **les réglages du parent ne s'effacent plus** : le serveur en est maître (`olympiade/outils/reglages-du-parent.js`, la liste écrite une fois), `PUT /api/progression` et `copie-de-l-appli` remettent les siens et ignorent ceux qui arrivent, « tout réinitialiser » s'en sert, un essai garde la liste ; **l'aperçu connaît la classe** (`/apercu/:eleve/api/compte`) et ouvre « Aujourd'hui », comme l'enfant, avec « ← Ma page » ; bancs `reglages.py` 19/19, `retrait.py` 37/37 ; essais : `commun` 66, appli 689, jeu 4 849 | fusionnée, pas en ligne |
| `familles` | ouverte le 27/12 **sur le serveur** depuis `22a1e68` (demande de Jérôme, sans brief de claude.ai : une seconde famille est arrivée sur l'appli) : **chaque parent ne voit que ses enfants** — clé `famille` sur chaque compte, `superAdmin: true` sur celui de Jérôme, le point de contrôle de `:eleve` (17 routes), les deux listes du parent filtrées, la révocation d'un appareil vérifiée ; la règle s'allume à la première famille déclarée, puis le défaut ferme ; 404 et non 403 ; `olympiade/outils/familles.js` (pur), commandes `famille` et `super-admin` ; essais : `commun` 66, appli 710, jeu 4 869 | à fusionner par Jérôme ; **la protection n'agit qu'une fois les familles rangées dans `comptes.json`** (`journal/2026-12-27-familles.md` § 5) |
| `commenter-en-jouant` | **fusionnée et en ligne le 30/12** (`b95c8e6`, poussée sans PR, fusion ordinaire en local) ; ouverte le 30/12 **sur le serveur** depuis `43105a3` (conception du 29/12, plan du rail, exécutée d'un bloc sans sous-agents) : **commenter en jouant, le rail** — nommer un item sans l'adresser (`commun/items.js`), la forme et la vie d'un fil (`commun/commentaires.js`), le droit `relecteur` (`olympiade/outils/relecture.js`, commande `compte.js relecteur`), le fichier append-only `data/commentaires/<compte>.jsonl` et ses trois routes, l'outil de session `olympiade/outils/commentaires.js`, la section « Les commentaires de relecture » de la page du parent ; côté jeu `src/relecture/` (la file hors ligne, la poignée, la pastille, le bandeau, le filet, l'interrupteur des deux écrans d'accueil) ; **sans le droit, les trois routes répondent 404, jamais 403**, prouvé 3 routes × 5 comptes ; un commentaire porte la version du jeu et la taille de l'écran, et **n'est jamais un ordre** ; bancs `relecture.py` et `commentaires_parent.py` ; essais : `commun` 104, appli 789, jeu 4 935 | **en ligne le 30/12** ; droit `relecteur` posé sur `test` et `jerome` ; retour arrière `43105a3`, image `algebre-algebre:avant-2026-12-30-commenter-en-jouant` |
| `battement-de-la-relecture` | **fusionnée et en ligne le 30/12** (`e14b52e`) ; ouverte le 30/12 sur le serveur depuis `40483fd`, **à la demande de Jérôme pendant qu'il jouait** : la relecture n'allait chercher les fils qu'au démarrage, au changement d'écran et après un envoi — il devait recharger la page pour lire une réponse. `BATTEMENT_MS = 20 s` et `leBattementEstUtile({ droit, visible })` (`jeu-physique/src/relecture/relecture.js`, purs et testés) ; le minuteur d'`App.svelte` **ne s'arme que si le compte porte le droit**, et un onglet à l'arrière-plan ne bat pas ; pas « 7 ter » de `relecture.py` : la page reste OUVERTE et la réponse paraît sans un seul rechargement ; essais : `commun` 104, appli 789, jeu 4 940 | **en ligne le 30/12** |
| `espace-avant-valider` | **fusionnée et en ligne le 30/12** (`3a89ce1`) ; **premier défaut trouvé PAR la boucle de relecture**, signalé par Jérôme en jouant tri4 : le bouton d'action collait à la dernière case d'un défi (**0 px mesuré**), et un bouton bleu plein sous une pastille cernée se lit comme une sixième case déjà cochée ; **trois défis** partageaient le défaut (`cocher`, `ranger`, `atelier`, via `.liste` de `DefiDuMoule.svelte`), une règle de 16 px les répare ; banc `espace_avant_valider.py`, à l'écran de Jérôme (384 × 694), qui **mesure** l'écart au lieu de le regarder : 0 px avant, 16 px après | **en ligne le 30/12** |
| `derniers-fils-de-la-v2` | ouverte le 25/12 sur le PC depuis `74bb4c2` (brief de claude.ai du 25/12, 18 h, la dernière avant la mise en ligne qui clôt la V2) : la carte « Ma séance » des portes dit et ouvre l'entraînement du jour d'« Aujourd'hui » (`entrainementDuJour`, une seule source) ; aucun message pendant que l'élève tape (le rappel de la case vide seulement après Valider grisé ou Entrée) ; la calculatrice posée au-dessus du pavé pendant une saisie (la pastille couvrait « 1 » et « 0 », demandé par Jérôme) ; les documents du 25/12 entrés tels quels (V3, V4, `tranches-en-attente/`, aucune tranche lancée) ; **la recette de la V2** (les 60 scripts d'essai rejoués, cinq retirés, onze mis à jour, aucune régression : 53 bancs sur 53 verts, `jouer_moule.py` 350 étapes sur 350 ; `journal/2026-12-25-derniers-fils-de-la-v2.md`) ; essais : `commun` 66, appli 689, jeu 4 850 | à fusionner par Jérôme ; **après elle, la V2 est prête à être close** : une seule mise en ligne de ce `main`-là (le jeu, puis le conteneur), l'essai de clôture (`V2-RESTE-A-FAIRE.md`), puis la tranche « La clôture » ; pas tout de suite : Jérôme a d'autres modifications |
| `etabli-voir-la-scene` | ouverte le 31/12 **sur le serveur** depuis `b2d4dfd`, après deux remarques de Jérôme en relecture : dans les trois établis, l'écran remonte seul au dessin quand on touche le bouton qui lance (`src/etabli/voir.js`) ; l'ordre du prototype ne change pas | ⏳ PR ouverte, ni fusionnée ni en ligne : Jérôme décide (`journal/2026-12-31-etabli-voir-la-scene.md`) |
| `etablis-a-l-ecran` | ouverte le 31/12 **sur le serveur** depuis `09c2c90` (brief de claude.ai, deuxième des trois tranches de l'établi des modèles) : `jeu-physique/src/etabli/`, les trois établis (canon, onde, électrons) portés à l'écran à l'identique, visibles d'un relecteur seulement (raccourci sous l'interrupteur, `#etabli`, `#etabli-canon`, `#etabli-onde`, `#etabli-electrons`) ; seules les lectures importent `src/physique/` ; 31 essais, le banc `essais/etabli.py` ; ni serveur ni `commun/` touchés | **fusionnée** le 31/12 par Jérôme (PR #132, `b2d4dfd`), **en ligne le 31/12** à 20 h 58 (`journal/2026-12-31-etabli-voir-la-scene.md`) |
| `noyaux-de-l-etabli` | ouverte le 31/12 **sur le serveur** depuis `d2a6a59` (brief de claude.ai, première des trois tranches de l'établi des modèles) : `jeu-physique/src/physique/`, trois noyaux sans écran (canon, onde, électrons), un seul calcul pas à pas, 74 essais dont Giac en direct, le premier essai de frontière ; aucun écran ne change | **fusionnée** le 31/12 par Jérôme (PR #131, `09c2c90`), pas en ligne : rien à montrer (`journal/2026-12-31-noyaux-de-l-etabli.md`) |
| `retouches-cartes-de-notion` | ouverte le 31/12 **sur le serveur** depuis `f205c0f` (brief de claude.ai, deux retouches décidées par Jérôme) : « Plus loin que ma classe » seulement à partir de la 4e ; le « z » d'`intersections-dans-l-espace` à 4 unités du bord, sur le dessin fixe et sur la figure qui tourne | **fusionnée** le 31/12 par Jérôme (PR #130, `d2a6a59`), **en ligne le 31/12** à 18 h 42 (`journal/2026-12-31-noyaux-de-l-etabli.md`) |
| `dessins-qui-se-jouent` | ouverte le 31/12 **sur le serveur** depuis `1b55b2f` (seconde PR du même brief, partie 4) : les 54 dessins qui vivent sur la carte ouverte en grand (42 jeux, 12 figures qu'on tourne), en sept familles chargées à la demande (`src/ocean/jeux/`) ; de vrais boutons de 44 px sous la brique ; jouer n'écrit rien, la carte reste grise ; le brief et `tranches-en-attente/cartes-de-notion/` sont retirés | **fusionnée** le 31/12 par Jérôme (PR #128, `c8de922`), **en ligne le 31/12** (`journal/2026-12-31-mise-en-ligne-cartes-de-notion.md`) |
| `cartes-de-notion-complete` | ouverte le 31/12 **sur le serveur** depuis `567a0d9` (brief de claude.ai, `TRANCHE-CARTES-DE-NOTION-COMPLETE.md`, première PR) : les 322 cartes de notion du lycée en 23 lots, toutes validées par Jérôme, et leurs 321 dessins (`src/ocean/dessins-de-notion.js`, fabriqué, chargé à la demande) ; trois talons neufs (694, dont 332 en physique) ; « À lire » par le cycle de la notion pour la première et la terminale, et « Plus loin que ma classe » ; le verso d'une carte grise en vignette ne se mesure plus | **fusionnée le 31/12** par Jérôme (PR #127, `1b55b2f`), **en ligne le 31/12** avec la #128 (`journal/2026-12-31-mise-en-ligne-cartes-de-notion.md`) |

Ménage du 16/12 : `usine-locale`, `revision-a1-a2`, `revision-a3` et `testeur-windows`, puis `retouches-revision`, `brique-m0`, `brique-m1`, `brique-m3`, `brique-m4a` et `brique-m4b`, fusionnées, supprimées sur le PC et sur GitHub ; le 17/12, `journal-16-12-soir` (PR #79) et `brique-m4c` (PR #80), `brique-m4d` (PR #81) `brique-m4e` (PR #82) et `premiere-p1` (PR #83).

Ménage du 07/12 : `remise-a-neuf` et `tranche-18-l3-registre` fusionnées ; 42 branches supprimées sur GitHub (toutes les fusionnées, plus `essai-3d`, dont une copie locale reste dans le clone) ; 17 branches locales supprimées. `conception-claude-web` fusionnée puis supprimée le même soir (`PARCOURS-ANALYTIQUE-FIL-NUMERIQUE.md` et son script `calculs-parcours-analytique/nombres_fil.py`).

Le 08/12, `audit-routes` et `sessions-et-en-tetes` ont été fusionnées (`abf44eb`), puis supprimées sur GitHub et en local avec leur dossier de travail. Le 09/12, `boite-noire-ateliers` et `seconde-maths-ateliers`, fusionnées par Jérôme (PR #46, `e523359`), ont été mises en ligne, puis supprimées de même. Le 10/12, `seconde-lot5-ateliers`, qui contenait `cartes-lot-5`, fusionnée par Jérôme (PR #48, `2d7ee0e`), a été mise en ligne, puis les deux branches supprimées de même, avec le dossier de travail `archipel-lot5` (ses feuilles de cartes et ses photos, hors git, sont copiées dans `jeu-physique/essais/vues/` du clone servi). Le même jour, `e1-engin-commun` (la tranche E1 du recadrage, le cœur de l'engin adaptatif dans `commun/`), fusionnée par Jérôme (PR #49, `92a53dd`), a été mise en ligne (conteneur de l'appli reconstruit ; l'image d'avant gardée sous `algebre-algebre:avant-e1`), puis supprimée de même, avec le dossier de travail `archipel-e1`. Toujours le 10/12, `e2-seance-vecteurs` (la tranche E2, « Ma séance »), fusionnée par Jérôme (PR #50, `38d73cd`), a été mise en ligne (conteneur de l'appli reconstruit, l'image d'avant gardée sous `algebre-algebre:avant-e2` ; build du jeu), puis supprimée de même, avec le dossier de travail `archipel-e2`. Le 11/12, `clavier-mathematique` (la tranche E2 bis, le clavier mathématique), essayée par Jérôme par un tunnel puis fusionnée par lui (PR #52, `f58e884`), a été mise en ligne (build du jeu seul, après `npm ci` qui installe MathLive ; l'appli n'a pas changé), puis supprimée de même, avec le dossier de travail `archipel-clavier`. Toujours le 11/12, `e3-tuiles-chasse` (la tranche E3, les tuiles et la chasse à l'erreur dans « Ma séance »), fusionnée par Jérôme (PR #55, `a86142a`), a été mise en ligne (build du jeu seul), puis supprimée de même, avec le dossier de travail `archipel-e3`. Le même soir, `carte-des-notions` (la phase 0 de la cartographie), fusionnée par Jérôme (PR #56, `9ddbbab`), a été tirée dans le clone servi sans build (rien de visible), puis supprimée de même, avec le dossier `archipel-carte`. Le 12/12, `e4-page-parent` (la tranche E4, la page du parent), fusionnée par Jérôme (PR #57, `deb30ef`), a été mise en ligne (build du jeu ; conteneur de l'appli reconstruit, l'image d'avant gardée sous `algebre-algebre:avant-e4`), puis supprimée de même, avec le dossier `archipel-e4`. Toujours le 12/12, `decouverte-boite-noire` (l'ancienne `apres-e4` : les documents d'après E4, le journal, les dix corrections de la boîte noire et la scène gelée des ateliers), fusionnée par Jérôme (PR #58, `520b339`), a été mise en ligne (build du jeu seul : l'appli n'a pas changé), puis supprimée en local ; son dossier `archipel-suite` sert à la branche suivante. Le 13/12, à la demande de Jérôme, les cinq branches fusionnées (`ci-essais`, `couverture-seconde`, `decouverte-boite-noire`, `decouverte-semaine-2` et `figures-blender`) ont été supprimées sur GitHub et en local, avec les dossiers de travail `archipel-ci`, `archipel-couverture` et `archipel-blender` (propres : rien hors de git, à part les bibliothèques installées).

Le 15/12, sur les demandes de Jérôme, après la fusion des PR #63, #64 et #65 : supprimées sur GitHub et en local `planche-pour-le-parent`, `completer-seconde-4e`, `conferencier`, `testeur-sac` et la branche Dependabot de Capacitor (sa PR #37, fusionnée le 12/12) ; en local seulement `testeur-suite`, `contenu-ajouts-lycee`, `contenu-cartes-4-6`, `contenu-formes`, `contenu-python-robot`, `contenu-sondage-roue`, `contenu-son`, `contenu-tableau`, `ile-maquette`, `etapes-4e-maths`, `etapes-4e-pc`, avec tous leurs dossiers de travail. Un brouillon jamais commité (un premier état du monde de l'atome) est gardé dans `/home/molina/brouillons-gardes/`. Sur GitHub, il ne reste que `main`.

Un seul dossier de travail est ouvert à côté du clone servi : `/home/molina/archipel-suite`, recréé le 15/12 pour `apres-le-15-12`, puis passé à `hors-ligne-h1` le même jour, puis à `hors-ligne-h3`, puis le 16/12 à `concordance-16-12` (il a servi à `decouverte-semaine-2`, à `testeur-sac`, à `testeur-suite` puis à `conferencier`). Le jeu d'avant la semaine 2 est gardé hors du clone, dans `/home/molina/dist-jeu-avant-semaine-2`, et celui d'avant la PR #62 dans `/home/molina/dist-jeu-avant-pr62` (pour revenir en arrière sans reconstruire). Le dossier du testeur, `/home/molina/testeur-eleve/` (depuis le 13/12, tranche T2), est hors de git exprès : le testeur n'ouvre jamais le dépôt ; il se refait par `npm run testeur -- fin-de-3e /home/molina/testeur-eleve`.

---

## 6. Constats qui comptent pour décider

1. **Les enfants n'utilisent pas encore la plateforme.** D'après `appareils.json` (dernière connexion de chaque appareil) :
   - Côme ne s'est pas connecté depuis le **09/11** ;
   - Saul pas depuis le **16/11** ;
   - Lélio **jamais** : son compte existe, mais aucun appareil n'est rattaché.

   Le dossier `journal/` du serveur est **vide** : aucun dépôt du jeu n'a eu lieu depuis la mise en service du 04/12. Les 234 étapes et les 286 cartes n'ont donc été parcourues par aucun enfant.
2. **Rien n'est validé.** Le registre des cartes validées est vide. Les contenus du moule, des ateliers et des cartes du lycée sont tous « à valider par Jérôme ».
3. **La production de contenu a pris de l'avance sur la validation**, d'environ 300 cartes et 200 étapes en une semaine. Chaque nouvelle séance ajoute du contenu non relu.
4. ✅ **Sauvegarde : réglé le 07/12.** `/opt/molina/scripts/backup.sh` archive chaque nuit à 2 h `/opt/algebre/data` (`/opt/molina/backups/archipel_*.tar.gz`, en 600, 30 gardées) et l'envoie sur Object Storage (`scw-s3:molina-backups/archipel/`, 30 jours). Un échec déclenche l'alerte critique ; `check-backups.sh` vérifie chaque matin que la dernière a moins de 25 h. Essayé le 07/12 : restauration depuis S3 identique aux données. `outils/sauvegarde.sh` reste inutilisé.
5. ✅ **Droits : réglé le 07/12.** `/opt/algebre/data` est en 750 (molina et root seuls), ses sous-dossiers en 700, tous les fichiers en 600. Depuis la reconstruction du 07/12 au soir, le serveur et `compte.js` écrivent eux-mêmes en 600 et créent les dossiers en 700 (`test/droits-des-fichiers.test.js`). Les dumps de Molina dans `/opt/molina/backups` sont passés en 600 le même jour. Le secret TOTP du parent reste en clair dans `comptes.json`.
6. **Pas d'intégration continue.** Les ≈ 3 800 essais ne tournent qu'à la main.
7. ✅ **Documentation : remise d'aplomb le 07/12.** Les dates des documents sont corrigées, `UN-SEUL-DEPOT.md` et `REPRISE.md` disent que la bascule est faite, et les en-têtes périmés (`OLYMPIADE.md`, `REPERE.md`, `CARTE.md`, `EPISODES-*.md`, `ZONE-CHIMIODEX.md`, `LIGNE-AIR.md`, `PARCOURS-OSCILLATEUR.md`, `EPISODE-6-PENDULE.md`, `VUE-D-ENSEMBLE.md`) portent une note datée. `olympiade/REPRISE.md` est remis à jour le 08/12, sur la branche `sessions-et-en-tetes`.
8. ✅ **Routes de l'appli : auditées, corrigées et en ligne le 08/12.** L'audit (`olympiade/docs/audit-routes.md`) : les portes tiennent, mais le serveur ne vérifiait pas les sessions (un cookie copié valait 30 jours ; retirer un appareil ne coupait rien). La tranche « sessions et en-têtes » corrige cela et les autres constats, sauf C6, C7 et la CSP :
   - session vérifiée à chaque requête (âge, compte, appareil) ;
   - 10 échecs de connexion en 15 minutes par adresse, puis 429 ;
   - en-têtes de sécurité, corps lu après la garde, adresses anciennes redirigées.

   Registre : `olympiade/docs/superpowers/plans/2026-12-08-sessions-et-en-tetes-registre-execution.md`. **En ligne depuis le 08/12** (`main` `abf44eb`). L'adresse notée par la limite est bien celle du client (vérifié). Chacun retape son mot de passe une fois.
9. **Restes visibles dans le jeu** :
   - le titre de l'onglet dit « Jeu de physique » ;
   - l'identifiant Android est encore `fr.jeuphysique.essaigiac`, avec un versionCode à 1 ;
   - `public/maquettes/` est livré dans le build ;
   - les stations A1, A2 et B3 sont « à l'essai », hors carte ;
   - aucune PWA, alors que l'appli installable sous Windows était le choix du 02/12.

---

## 7. Quels documents font foi

**Vivants**, à lire et à tenir à jour :

| Document | Rôle |
|---|---|
| `ETAT-DE-LA-PLATEFORME.md` | ce document : la carte d'entrée |
| `CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md` | **le recadrage du 09/12, accepté le 10/12** : deux chantiers, la découverte et l'entraînement ; plus de nouvelles cartes ni de nouvelles îles avant sa phase 3 ; il passe avant le « Suite : » du journal |
| `LISEZ-MOI.md` | les tiroirs du dépôt |
| `COLLEGE-ET-LYCEE.md` | **journal principal** depuis le 04/12 ; son dernier paragraphe donne le point de reprise |
| `OCEAN.md`, `NOTIONS.md` | l'océan et la carte des notions |
| `MOULE.md`, `ATELIER.md` | les étapes du primaire et du collège, les ateliers |
| `SECONDE.md`, `CARTES-POKEMON.md` | la seconde et les cartes du lycée |
| `OLYMPIADE.md`, `REPERE.md`, `RECHERCHE.md` | l'exerciseur, le repère, la recherche |
| `REGISTRE-ET-JOURNAL.md`, `UN-SEUL-DEPOT.md` | la plateforme |
| `MATERIEL.md`, `PASTILLES-ETYMOLOGIQUES.md`, `jeu-physique/CREDITS-IMAGES.md` | références transversales |
| `olympiade/docs/routes.md`, `olympiade/docs/brief-exerciseur-algebre.md` | l'appli |

**Conception réalisée**, archives utiles : `CADRAGE.md` (ses règles valent toujours), `PARCOURS-OSCILLATEUR.md`, `EPISODES-4-5.md`, `EPISODES-6-7.md`, `LIGNE-MESURE.md`, `LIGNE-CHIMIE-EAU.md`, `LIGNE-ONDES.md`, `LIGNE-VAGUE-CODE.md`, `ZONE-CHIMIODEX.md`, `LIGNE-AIR.md`, `LIGNE-PARTS.md`, `CARTE.md`, `CARTE-MAQUETTE.md`, `JOUR-1-*.md`, `MISE-EN-LIGNE-*.md`.

**Idées jamais réalisées**, réservoir de scénarios : `LIGNE-CHALEUR*.md`, `LIGNE-MOUVEMENT.md`, `LIGNE-OPTIQUE.md`, `LIGNE-ARTS-DU-FEU.md`, `ZONE-ELECTRICITE.md`, la partie É de `LIGNES-COURANT-EAU-SCENARIOS.md`, F2 et F5 de `LIGNES-VAGUE-FEU-SCENARIOS.md`, `PARCOURS-ANALYTIQUE-*.md` (sauf A1, A2, B3), `ATELIER-ET-IDEE.md`, `MATHS-FIL-CHANGEMENT.md`, `SIX-SYSTEMES-GEOMETRIE-ALGEBRE.md`, `CONNAISSANCES-ET-MEMOIRE.md` (en partie réalisé).

**Périmés** : `VUE-D-ENSEMBLE.md` (remplacé par ce document), `EPISODE-6-PENDULE.md` (remplacé par `EPISODES-6-7.md`).

---

## 8. Décisions qui attendent Jérôme

**L'appli hors ligne** (audit du 15/12, `journal/2026-12-15-appli-hors-ligne.md`) :
- la route A est décidée (le jeu installable et utilisable hors ligne, sur PC et téléphone Android) ; sa conception est proposée (`olympiade/docs/superpowers/specs/2026-12-15-route-a-jeu-hors-ligne-design.md`) : D2 à D6 validées le 15/12 (dont l'ouverture hors ligne sans mot de passe, exception à la règle d'une heure), D1 révisée par Jérôme (tout ce qui se joue, exercices compris), la révision validée le 15/12 ; **H1 faite le 15/12** (la copie pour jouer sans réseau, sur la branche `hors-ligne-h1`, relue et corrigée le même jour, fusionnée avec H3 le 16/12, pas en ligne ; registre `olympiade/docs/superpowers/plans/2026-12-15-route-a-h1-registre-execution.md`) ; décidé par Jérôme le 15/12 : l'icône B (avec l'étoile), et H3 avant H2 ; **H3 faite le 15/12** (rien ne se perd sans réseau, branche locale `hors-ligne-h3`, au-dessus de `hors-ligne-h1`, relue et corrigée le même jour ; poussée sur GitHub le 16/12 avec H1 et fusionnée par Jérôme le même jour (PR #66, `d4a7f8a`), pas en ligne ; registre `olympiade/docs/superpowers/plans/2026-12-15-route-a-h3-registre-execution.md`) ; le bouton « Ouvrir la nouvelle version » de D4 : on s'en passe (Jérôme, 16/12) ; à décider : quand mettre en ligne H1 et H3 (ensemble, avec `premiere-et-metiers`, PR #67) ; puis H2 et H4, **depuis le PC** (`INSTALLER-EN-LOCAL.md` § 7) ;
- pour l'APK, plus tard : la fabriquer sur GitHub ? une clé de signature fixe ; l'identifiant et le nom définitifs (aujourd'hui `fr.jeuphysique.essaigiac`, « Jeu de physique »).

**Exploitation**, rapide :
- ~~sauvegarde planifiée~~, ~~droits 600~~, ~~fusions de `remise-a-neuf` et `tranche-18-l3-registre`~~, ~~ménage des branches sur GitHub~~, ~~écriture en 600 dans `serveur.js`~~ : faits le 07/12 ;
- sort de `/opt/algebre` ;
- ~~renommage du dépôt en `archipel-science`~~ : fait le 08/12 par Jérôme sur GitHub, clone repointé le même jour ;
- archivage de l'ancien dépôt de l'appli sur GitHub (`assistant-pedago-famille`, cloné dans `/opt/algebre`) ;
- renommage du dossier du clone (`/home/molina/APK_math_physique`) : à faire en même temps qu'une reconstruction du conteneur, qui y lit le jeu ;
- nom visible (`NOM_APP_PROVISOIRE`).

**Validation des contenus** :
- la cartographie (`CARTOGRAPHIE-BRIQUES-ET-ASSISTANT.md`) : les 33 inversions de niveau, une par une, en phase 3 (`npm run notions -- controle`) ; l'audit de l'informatique, pas fait ; les dix trous de seconde (`npm run notions -- talons`), dont `isoler-une-variable`, à jouer un jour sans nouvelle île ;
- rythme de validation (« un archipel par semaine » ?) ;
- scénario de coût A / A+ / B / C et ordre des ateliers (`COLLEGE-ET-LYCEE.md`) ;
- film du moule ;
- questions du moule (`MOULE.md` § 8) ;
- relecture de la carte des notions (87 ponts, cycles, disciplines vides : le vivant, la Terre) ;
- la page du parent (E4) : noter dans chaque ligne de l'historique les compétences qu'elle a créditées (un champ ajouté, l'engin commun change), pour qu'un exercice joué hors du sentier ne fausse plus l'état d'une compétence d'algèbre (registre d'E4, point consigné 1) ;
- îles restées dans « Les premières îles » ;
- doublon « Le verre retourné ».

**Seconde** :
- forme des étapes du lycée ;
- affichage de la classe ;
- six points de `CARTES-POKEMON.md` § 7 ;
- images sourcées à choisir ;
- « Le cœur de l'atome » ;
- ordre des lots 4 à 6.

**Anciennes zones** :
- 6 questions du Chimiodex (`ZONE-CHIMIODEX.md` § 9) ;
- valeurs « à valider » des épisodes 1 à 7 et M1 à M5 ;
- sort du parcours analytique (reprendre, ou ranger dans le réservoir).

**Mis de côté par Jérôme**, ne pas relancer sans lui : SNT, mBot2, micro:bit et Arduino, jeu de cartes à deux, étape « air2 », génération d'exercices réflexive ou interdisciplinaire. (Les figures Blender, mises de côté le 03/12, ont été reprises par Jérôme le 12/12 : `AGENT-BLENDER.md`.)

---

## 9. Prochaines activités possibles (avis de Claude)

**Depuis le 10/12, l'ordre est celui de `CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md`**, accepté par Jérôme :

- le lot 5 est fini et en ligne : le faire relire par Jérôme. Plus de nouvelles cartes ni de nouvelles îles avant la phase 3 du recadrage ; les corrections des cartes existantes restent permises (les huit pastilles « à vérifier ») ;
- l'intégration continue : fusionnée le 12/12 (PR #59) ; les essais du kit de figures s'y ajoutent avec la tranche B0 ;
- deux agents décidés par Jérôme le 12/12 : le testeur (`TESTEUR-ELEVE.md`, tranches T1 à T6 validées le 13/12 ; T1, le sac, T2, le banc, et T3, la définition de l'agent et son lanceur, faites le 13/12 ; le banc ouvert sur le site en ligne par Jérôme le même jour ; T4, le premier passage, La boîte noire jouée par l'appliqué le 13/12, rapport dans `jeu-physique/essais/testeur/rapports/` ; fusionné, PR #62, et en ligne le 13/12), puis l'agent Blender (`AGENT-BLENDER.md`, tranche B0 faite le 12/12, à côté du testeur) ;
- puis deux chantiers en parallèle. **L'entraînement**, avec Côme d'abord : il travaille les vecteurs en classe, et **l'entraînement part des vecteurs** (décidé par Jérôme le 10/12, recadrage § 8, question 3) : la tranche E1 (le cœur de l'engin adaptatif dans `commun/`) est en ligne depuis le 10/12 ; la suivante, E2, une séance de vecteurs en saisie (« Ma séance »), est en ligne depuis le 10/12 : **arrêt du recadrage, Jérôme l'essaie** (avec le compte `test`, jamais ceux des enfants), puis Côme commence quand il le dit. Son essai a donné, le même jour, **E2 bis : le clavier mathématique** (« plus jamais tapez sqrt »), en ligne depuis le 11/12 (PR #52) ; ses deux questions (une case vide dans l'Olympiade, les décimales de calculatrice) ont donné **E2 ter**, en ligne le 11/12 (PR #54) ; restent ses retours d'essai. **E3** (les tuiles et la chasse dans « Ma séance », choisies par l'engin selon la réussite) est en ligne depuis le 11/12 (PR #55) : Jérôme l'essaie, puis Côme. Le 11/12, Jérôme a fait passer avant E4 la tranche « carte des notions » (la phase 0 de `CARTOGRAPHIE-BRIQUES-ET-ASSISTANT.md` et les trois audits des programmes, `audits/`), fusionnée le 11/12 (PR #56) ; **E4** (la page du parent : l'état de chaque compétence, la date d'acquisition, le dernier rappel, « Ma séance » sur la page ; la chasse ne dit plus « tu ») est en ligne depuis le 12/12 (PR #57) : les quatre tranches du pilote sont faites, **arrêt du pilote : Côme joue une semaine** « Ma séance » (4 séances de 10 minutes, recadrage § 8), et Jérôme lit sur la page du parent si une compétence acquise est encore réussie plusieurs jours plus tard ; l'arcade de Saul (`JEUX-DE-CALCUL-CUBE-ET-ECHECS.md`) aura sa propre porte. **La découverte** : valider en jouant, une île par semaine, en commençant par « La boîte noire » : **lancée le 12/12** en même temps que l'arrêt du pilote. Côme la joue en trois séances de trois étapes ; Jérôme note ce qu'il voit dans la grille de `decouverte/la-boite-noire.md`, puis valide carte par carte. La relecture de Claude y a trouvé dix corrections, acceptées par Jérôme, faites et en ligne depuis le 12/12 (PR #58) : Côme peut jouer l'île.

La liste ci-dessous, du 07/12, reste pour mémoire. Par ordre de priorité :

1. **Mettre l'existant à l'abri.** Fait le 07/12 : sauvegarde de nuit, droits, branches locales, documents. Branches fusionnées et ménage GitHub faits le même soir, conteneur reconstruit.
2. **Faire jouer les enfants avant d'ajouter du contenu.**
   - Rattacher l'appareil de Lélio et ceux de Côme et Saul, vérifier qu'un dépôt du journal arrive bien sur le serveur.
   - Faire travailler Côme sur S'entraîner et Réviser (vecteurs).
   - Leurs retours diront si le moule, les portes et l'Olympiade tiennent.
3. **Valider un petit bloc** (par exemple l'archipel du primaire de Lélio) et remplir pour la première fois le registre des cartes validées : c'est ce qui rend le contenu stable.
4. ~~**Audit des routes** de l'appli~~ : fait, corrigé et en ligne le 08/12 (§ 6, point 8).
5. Ensuite seulement, reprendre le contenu :
   - Olympiade : droites, réels, stats/probas ;
   - écrans de la seconde ;
   - lots 4 et 6 des cartes du lycée (le 5 est écrit le 09/12, en ligne le 10/12 ; la suite est gelée par le recadrage jusqu'à sa phase 3) ;
   - archipels du collège à rendre jouables.

---

## 10. Pour Claude, à chaque nouvelle séance

- **Depuis le 16/12/2026, le travail se fait sur le PC de Jérôme** (`INSTALLER-EN-LOCAL.md`, `CLAUDE.md`) ; le serveur ne reçoit plus que des mises en ligne. Les lignes sur `sudo -u molina` et le Node de `/home/molina/.nvm` ne valent que sur le serveur.
- Lire ce document, puis le **dernier paragraphe** de `COLLEGE-ET-LYCEE.md`.
- Vérifier les chiffres avant de les citer : ils vieillissent vite.
- **Dater avec `date` ou `git log`**, jamais en ajoutant un jour au dernier point de reprise.
- Rien en ligne sans l'accord de Jérôme. Le build du jeu dans le clone servi le met en ligne aussitôt.
- Git via `sudo -u molina`, Node 24 :
  ```
  PATH=/home/molina/.nvm/versions/node/v24.12.0/bin:$PATH
  ```
- Les fichiers fabriqués (`src/ocean/catalogue.js`, `cartes.js`, `figures.js`, `commun/titres-du-jeu.js`) ne se modifient jamais à la main.
- Clés de notions et identifiants d'étapes : **on ajoute, on ne renomme jamais**.
- **Tenir ce document à jour** à la fin d'un chantier qui change un chiffre du § 3, une ligne du § 4 ou une branche du § 5. Le dater en tête.
