# Deux chantiers : la découverte et l'entraînement

Rédigé le 09/12/2026 par Claude (claude.ai, projet « Archipel science »), après une relecture du dépôt avec Jérôme.
**À lire par l'instance de Claude Code avant toute nouvelle séance.** Ce document recadre le travail : il passe avant le « Suite : » du dernier paragraphe de `COLLEGE-ET-LYCEE.md`.

Tableau qui va avec : https://claude.ai/artifact/JV8TVcVW2RddXiMAwToZDj

> **Accepté par Jérôme le 10/12/2026** (« oui, range-le et pose l'intégration continue »), et rangé
> ici, à la racine du dépôt, depuis `/opt/algebre/docs/brainstorming/`. Où en était le § 3 ce jour-là :
>
> - le lot de cartes en cours, le lot 5 (huit cartes du lycée et leurs fiches), est fini, fusionné
>   et en ligne le 10/12 (`COLLEGE-ET-LYCEE.md` § 57). Reste à le faire relire par Jérôme. Plus
>   de nouvelles cartes ni de nouvelles îles depuis ;
> - l'intégration continue est posée sur la branche `ci-essais` (§ 3, point 2), à fusionner quand
>   Jérôme le dira ;
> - Côme travaille **les vecteurs** en classe : la réponse à la question 3 du § 8, qui change le
>   point de départ du pilote (voir là). Jérôme a tranché le même jour : **on part des vecteurs**
>   (« on part des vecteurs »). Les § 4.1, 4.2 et 4.3 le disent maintenant.

---

## 1. Ce que Jérôme a décidé le 09/12/2026

1. **Archipel science reste un labo familial.** Pas de produit public pour l'instant. Le dépôt repasse en privé.
2. **Deux chantiers en parallèle :**
   - **la découverte** : l'intention de départ, telle que les premières îles l'ont réalisée. Faire découvrir des notions élaborées avec les outils les plus simples ;
   - **l'entraînement** : un usage utilitaire, pour que les enfants s'entraînent, révisent et progressent.
3. **On commence l'entraînement avec Côme** (seconde).
4. **Moteur d'entraînement** : la rigueur du brief (`olympiade/docs/brief-exerciseur-algebre.md`), c'est-à-dire des erreurs typées, la saisie à trous, les tuiles, la chasse à l'erreur, pas de mécanique de perte et le rappel espacé. **Giac** sert de correcteur.
5. **La progression d'entraînement vit sur le serveur.**

## 2. Pourquoi ce recadrage

Ces constats viennent de `ETAT-DE-LA-PLATEFORME.md` § 6 :

- Aucune carte n'est validée : le registre est vide.
- Le dossier `journal/` du serveur est vide.
- Les enfants ne se connectent pas.

La production de contenu a plusieurs centaines de cartes d'avance sur la validation. Chaque séance qui ajoute des cartes augmente la dette au lieu de la valeur.

Deux autres constats, faits dans le code :

- **L'entraînement existe déjà deux fois, et les deux versions divergent :**
  - l'ancien exerciseur (`olympiade/client/js/adaptatif.js`, `gabarits.js`, `chasse.js`, `tuiles.js`, `trous.js`, `erreurs.js`) applique le brief : fenêtre de maîtrise, choix du mode de saisie, rappel espacé ;
  - l'Olympiade du jeu (`jeu-physique/src/olympiade/`) corrige avec Giac, mais pose des QCM à quatre choix, que le brief interdit hors de la chasse à l'erreur. Sa progression reste sur l'appareil.
- **La porte « Réviser » montre le cours.** Relire est la façon la moins efficace de réviser. Ce qui marche : se forcer à retrouver la réponse, espacer les rappels dans le temps, et mélanger les chapitres.

## 3. Ce qu'il faut faire tout de suite

1. **Finir le lot de cartes en cours**, le committer et le faire relire, **puis s'arrêter là.** On ne crée plus de nouvelles cartes ni de nouvelles îles avant la phase 3 du § 5. Les corrections des cartes existantes restent permises, par exemple les pastilles « (à vérifier) ».
2. **Poser l'intégration continue**, sur une branche `ci-essais`. Le fichier :

   ```yaml
   # .github/workflows/essais.yml
   # À chaque push sur main et à chaque pull request, GitHub démarre une machine
   # neuve, installe le projet et lance les trois suites d'essais.
   name: Essais
   on:
     push:
       branches: [main]
     pull_request:
   jobs:
     essais:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v4
         - uses: actions/setup-node@v4
           with:
             node-version: 24
         - run: npm ci --prefix jeu-physique
         - run: npm ci --prefix olympiade
         - run: npm test
   ```

   - Vérifier que les trois suites passent sur une machine neuve : Giac en WebAssembly, chemins absolus, fichiers de `data/`. Corriger ce qui dépend du serveur de Jérôme.
   - Noter la durée de la suite. En privé, l'offre gratuite donne 2 000 minutes par mois.
   - Fusion quand Jérôme le dit.

## 4. Le chantier « Entraînement » : le pilote avec Côme

### 4.1 Ce que voit Côme

Il voit une porte **« Ma séance »**. Une séance dure **10 minutes** et contient environ dix items, tirés par le moteur adaptatif :

- les rappels qui arrivent à échéance (rappel espacé) ;
- le chapitre en cours en classe (au départ, **les vecteurs de seconde**, décidé le 10/12 : voir § 8, question 3 ; le calcul littéral, niveaux 1 à 6 du brief, vient ensuite) ;
- et plus tard, une notion venue de la découverte (§ 6).

Pas de chronomètre visible, et rien ne se perd. Une erreur montre la correction et **le nom de l'erreur**.

### 4.2 Ce qu'on réutilise, et ce qu'on change

| Pièce | Où elle est | Ce qu'on en fait |
|---|---|---|
| L'engin adaptatif : fenêtre de maîtrise, poids, rappel espacé, choix du mode | `olympiade/client/js/adaptatif.js` (`CONFIG`) | **déplacé dans `commun/`**, en logique pure, avec ses essais. Le jeu et l'ancienne appli l'importent tous les deux, comme `commun/journal.js` |
| Les gabarits du calcul littéral, avec leurs tables d'erreurs | `olympiade/client/js/gabarits.js` | gardés ; la réponse est vérifiée par Giac en plus de la comparaison existante |
| Les modes trous, tuiles et chasse à l'erreur | `olympiade/client/js/` | repris dans le jeu (Svelte), même comportement |
| Les gabarits de l'Olympiade (vecteurs, fonctions) | `jeu-physique/src/olympiade/` | phase 2 : passés aux trous et à la saisie ; le QCM ne sert plus qu'à la chasse à l'erreur. **Les vecteurs passent devant, dès la tranche E2** (décidé le 10/12) |
| La progression | serveur, `progression/<compte>.json`, routes `GET` et `PUT /api/progression` (avec la garde du `409`) | le jeu **lit et écrit** par ces routes. Aucune nouvelle route n'est nécessaire au départ |

**Proposition à valider : garder la même structure `competences`** que l'ancien exerciseur. Ainsi, une compétence travaillée dans l'ancienne appli compte aussi dans le jeu, et inversement. Pour changer la forme, il faut une version de plus dans `migration.js` (`VERSION_PROGRESSION`), avec ses essais.

### 4.3 Les tranches, chacune testée et commitée

| Tranche | Contenu | Arrêt pour Jérôme |
|---|---|---|
| E1 | `adaptatif.js` déplacé dans `commun/`, ses essais déplacés avec lui. L'ancienne appli l'importe de là. Aucun changement de comportement : les essais existants passent tels quels. **Faite le 10/12 autrement, et en ligne le même jour** (PR #49) : le fichier importait cinq modules de l'appli et lisait l'horloge, ce que `commun/` interdit. Seul son cœur, qui ne connaît aucun exercice, est passé dans `commun/adaptatif.js`, avec de nouveaux essais ; l'appli le réexporte, et ses essais n'ont pas bougé (conception : `olympiade/docs/superpowers/specs/2026-12-10-e1-engin-adaptatif-commun-design.md`) | — |
| E2 | La porte « Ma séance » dans le jeu : une séance de **vecteurs** (décidé le 10/12 ; prévu d'abord : le calcul littéral) en saisie, avec les neuf gabarits de l'Olympiade qui l'admettent, Giac qui vérifie, la progression lue puis écrite sur le serveur. Hors connexion (APK) : on peut jouer, mais rien n'est enregistré, et un message le dit. **Faite le 10/12, et en ligne le même jour** (PR #50) : conception validée, TDD, banc dans le navigateur, relecture neuve. La relecture a montré que l'appli pouvait effacer les réponses de la séance (et l'inverse) : sur décision de Jérôme, l'appli **réunit désormais les réponses** de deux copies qui ont divergé (son conteneur a été reconstruit), et la porte n'apparaît pas avant la 2nde (Saul). Conception et registre : `olympiade/docs/superpowers/specs/2026-12-10-e2-seance-vecteurs-design.md`, `olympiade/docs/superpowers/plans/2026-12-10-e2-seance-vecteurs-registre-execution.md` | **oui** : Jérôme l'essaie |
| E2 bis | **Le clavier mathématique** (demandé par Jérôme le 10/12, après son essai d'E2 : « plus jamais tapez sqrt »). Dans « Ma séance » et l'Olympiade, la réponse s'écrit dans une case MathLive (fraction, racine, puissance dessinées comme sur papier), au doigt avec un pavé de touches à l'écran, ou au clavier d'un ordinateur. Le LaTeX de la case est traduit pour Giac ; une case vide, une lettre ou une écriture illisible reçoivent chacune leur message. MathLive est chargé à la demande (216 Ko compressés). Conçue, validée, exécutée en TDD le 10/12, banc dans le navigateur (téléphone et ordinateur, les neuf gabarits jugés par le vrai Giac), relecture neuve (un Important corrigé : Entrée jugeait l'avant-dernière frappe). Conception, plan et registre : `olympiade/docs/superpowers/specs/2026-12-10-clavier-mathematique-design.md`, `olympiade/docs/superpowers/plans/2026-12-10-clavier-mathematique-plan.md`, `olympiade/docs/superpowers/plans/2026-12-10-clavier-mathematique-registre-execution.md`. Deux questions pour Jérôme (registre, points mineurs 1 et 2) : une case vide dans l'Olympiade, la tolérance des décimales ; tranchées le 11/12, elles font la tranche E2 ter. **Fusionnée par Jérôme le 11/12 et en ligne le même jour** (PR #52 ; seul le jeu a changé) | **oui** : Jérôme l'a essayée le 11/12, par un tunnel, avant la fusion ; ses retours sont à venir |
| E2 ter | **La valeur exacte et la case vide** (décidé par Jérôme le 11/12 : « oui pour la case vide, refuse les décimales »). Une décimale exacte reste juste (1,25 pour 5/4) ; une valeur approchée de la bonne réponse (4,24 pour √18) ne compte pas et se réécrit, avec la phrase « C'est une valeur approchée. Écris la valeur exacte… » ; Giac vérifie l'égalité sans arrondi. Dans l'Olympiade, une case vide, une lettre, une écriture illisible, une valeur approchée ou une panne de Giac ne coûtent plus le point : la phrase, et la question reste ouverte. TDD, vrai Giac dans Node (aucun écart), banc dans le navigateur, relecture neuve (un Important corrigé : un décimal faux d'une unité, 3,6 pour 3,5, passait pour approché). Conception, plan et registre : `olympiade/docs/superpowers/specs/2026-12-11-valeur-exacte-case-vide-design.md`, `olympiade/docs/superpowers/plans/2026-12-11-valeur-exacte-case-vide-plan.md`, `olympiade/docs/superpowers/plans/2026-12-11-valeur-exacte-case-vide-registre-execution.md`. Après une panne de Giac, « Passer cette question » (demandé par Jérôme) : la question ne compte pas, le bilan dit combien ont été passées. **Fusionnée par Jérôme le 11/12 et en ligne le même jour** (PR #54 ; seul le jeu a changé) | **oui** : Jérôme l'essaie |
| E3 | Les tuiles et la chasse à l'erreur, choisies par le moteur selon le taux de réussite (réglages existants de `CONFIG`). Conception validée par Jérôme le 11/12 : les tuiles (pas pour la distance), la chasse en quatre démarches sans résultat (jamais quatre couples de nombres), les réglages tels quels, les trois gabarits oui/non et « égaux » dans une tranche à part. `olympiade/docs/superpowers/specs/2026-12-10-e3-tuiles-chasse-design.md`. **Faite le 11/12, fusionnée (PR #55) et en ligne le même jour** (seul le jeu change) : TDD, mutants, banc (les trois façons au doigt, ce que le serveur enregistre), relecture neuve (30 000 graines par gabarit, aucun calcul faux ; deux Important corrigés : des calculs coupés à 390 px, qui rapetissent maintenant ensemble, et un double appui qui passait la correction) ; 3 410 essais dans le jeu ; registre `olympiade/docs/superpowers/plans/2026-12-11-e3-tuiles-chasse-registre-execution.md` | **oui** : Jérôme essaie (compte `test`), puis Côme |
| E4 | Page parent : pour chaque compétence de Côme, son état (jamais vue, en cours, acquise, à revoir) et la date du dernier rappel réussi. Conception validée par Jérôme le 11/12, section par section : les quatre états, partout (algèbre et vecteurs), calculés dans l'appli à partir des données existantes (l'historique rejoué avec la règle de l'engin), la façon visée et les erreurs nommées ; M4 avec elle (le verdict de la chasse dit « Ce calcul… », plus « Tu as calculé »). **Faite le 11/12** : TDD, mutants, bancs (page du parent à 390 px clair et sombre ; la chasse dans le jeu), relecture neuve (deux Important corrigés : un historique tronqué redatait les acquisitions ; un exercice joué hors du sentier comptait pour une compétence qu'il n'avait pas créditée) ; 771 essais dans l'appli, 3 453 dans le jeu. Une limite reste en algèbre, à décider par Jérôme (registre, point 1). **Fusionnée par Jérôme (PR #57) et en ligne le 12/12** (build du jeu ; conteneur de l'appli reconstruit, image d'avant gardée sous `algebre-algebre:avant-e4`). Conception, plan et registre : `olympiade/docs/superpowers/specs/2026-12-11-e4-page-parent-design.md`, `olympiade/docs/superpowers/plans/2026-12-11-e4-page-parent-plan.md`, `olympiade/docs/superpowers/plans/2026-12-11-e4-page-parent-registre-execution.md` | **oui** : Côme joue une semaine |

> **11/12/2026** : avant E4, Jérôme a fait passer la tranche « carte des notions » (la phase 0 de
> `CARTOGRAPHIE-BRIQUES-ET-ASSISTANT.md` et les trois audits des programmes : sortes, 157 talons, 27 niveaux).
> Elle ne change rien pour les enfants et n'ajoute ni carte ni île : le gel du § 3 tient, un talon est une
> notion, pas une étape. L'arcade de Saul (`JEUX-DE-CALCUL-CUBE-ET-ECHECS.md`) aura sa propre porte.
>
> **12/12/2026** : E4 est en ligne, les quatre tranches du pilote sont faites. Reste son arrêt : Côme joue
> une semaine (§ 8, question 2 : 4 séances de 10 minutes), puis la page du parent dit si le critère
> ci-dessous est tenu. La phase 2 (§ 4.2 et § 6) se découpera en tranches d'après ce qu'elle montrera.

**Le critère de réussite du pilote** est simple : une compétence acquise doit encore être réussie **sur un item neuf**, plusieurs jours plus tard. C'est ce que montre la page parent.

## 5. Le chantier « Découverte »

> **12/12/2026** : la phase 1 commence avec « La boîte noire », en même temps que l'arrêt du pilote
> (décision de Jérôme). La liste de ce qui reste « à vérifier » sur l'île est dans
> `decouverte/la-boite-noire.md` (un fichier par île). Avant la première validation, le registre
> gèle aussi la scène des ateliers du monde des fonctions (`REGISTRE-ET-JOURNAL.md`).
> Semaine 2, choisie par Jérôme le même jour : aucune autre île n'étant entièrement de seconde, Côme
> jouera les sept étapes de maths de seconde ajoutées le 09/12 à d'anciennes îles
> (`decouverte/les-sept-de-seconde.md`).

| Phase | Contenu |
|---|---|
| 0 | Finir le lot de cartes en cours, puis geler les créations (§ 3) |
| 1 | **Valider en jouant.** Une île par semaine, jouée par Côme, en commençant par « La boîte noire ». Jérôme valide, et le registre `jeu-physique/src/registre/cartes-validees.json` se remplit pour la première fois. Claude Code prépare chaque semaine la liste de ce qui reste « à vérifier » sur l'île choisie |
| 2 | **Revenir à l'intention des premières îles** (le ressort, l'eau, la mesure) : une notion élaborée, atteinte avec l'outil le plus simple possible (une règle, un chronomètre, une balance, un tableur, Giac). Écrire avec Jérôme une **grille de critères** pour une étape de découverte, puis relire les îles existantes avec cette grille avant d'en créer d'autres |
| 3 | Reprendre la création d'îles, **au rythme de la validation**, pas plus vite |

## 6. Le pont entre les deux chantiers (phase 2)

Quand un enfant traverse une étape de découverte, les notions que cette étape établit (`jeu-physique/src/notions/etapes.js`) **entrent dans sa boîte de révision.** La séance suivante les lui reproposera, par des gabarits quand il en existe pour ces notions.

Les deux chantiers restent indépendants, et la découverte nourrit l'entraînement. À terme, l'enfant n'a plus que deux portes : « Ma séance » et « Explorer ». « S'entraîner » et « Réviser » se fondent dans « Ma séance ».

## 7. Ensuite (phase 3)

- **Saul** (4e) : les niveaux 1 à 3 du brief existent déjà.
- **Lélio** (primaire) : le calcul du primaire, à concevoir.
- Le chapitre de la classe est fixé par le parent, à partir des devoirs qui existent déjà.

## 8. Questions ouvertes, avec la réponse proposée

1. On gèle les cartes juste après le lot en cours ? → *Oui.*
2. Combien de séances par semaine pour Côme ? → *4 séances de 10 minutes.*
3. Quel chapitre Côme travaille-t-il en classe en ce moment ? → *À demander à Jérôme. Par défaut, le calcul littéral.*
   **Réponse de Jérôme, le 10/12/2026 : les vecteurs.** Conséquence, à trancher avant la tranche E2 :
   les vecteurs n'ont pas de gabarits dans l'ancien exerciseur, mais douze dans l'Olympiade du jeu
   (`jeu-physique/src/olympiade/vecteurs.js`), dont neuf se répondent déjà en saisie, corrigée par
   Giac ; les trois autres ne sont qu'en QCM. Deux voies : E2 part du calcul littéral comme prévu,
   et les vecteurs viennent ensuite ; ou E2 part des vecteurs, avec les neuf gabarits en saisie,
   ce qui avance une partie de la phase 2 du § 4.2.
   **Décision de Jérôme, le 10/12/2026 : on part des vecteurs.**
4. La séance vit dans le jeu ou dans l'ancienne appli ? → *Dans le jeu, puisque Giac y est déjà.*
5. Le QCM est-il réservé à la chasse à l'erreur ? → *Oui, comme le dit le brief.*
6. Même structure `competences` pour l'ancienne appli et le jeu ? → *Oui (§ 4.2).*

## 9. Règles qui ne changent pas

- Les règles de `ETAT-DE-LA-PLATEFORME.md` § 10 s'appliquent toujours.
- Rien en ligne sans l'accord de Jérôme.
- Clés et identifiants : on ajoute, on ne renomme jamais.
- Commentaires en français, pour un lecteur débutant.
- Dater avec `git log`.
- Une fois ce document lu et accepté par Jérôme : le citer dans `ETAT-DE-LA-PLATEFORME.md` (§ 7, documents vivants, et § 9, prochaines activités). Fait le 10/12/2026.
