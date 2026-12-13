# Le testeur : un élève de 15 ans qui joue les îles avant Côme

Rédigé le 12/12/2026 par Claude (claude.ai, projet « Archipel science »), à la demande de Jérôme, après relecture du dépôt à `a86142a`.
**Décidé par Jérôme le 12/12/2026** : un agent testeur, indépendant du concepteur, qui joue **sur le site en ligne avec le compte `test`**. Le détail des tranches est une proposition à valider.
**Tranches T1 à T6 validées par Jérôme le 13/12/2026**, avec les ajustements de la lecture de Claude Code (l'appareil du testeur autorisé une fois, un banc interactif, l'indépendance contrôlée après coup, le distrait des îles, la définition de l'agent installée là où Claude Code la lit, La boîte noire en étalonnage) : voir `journal/2026-12-12-testeur-eleve.md`. **Ajouté au dépôt le 13/12/2026, avec la tranche T1** (le sac : `jeu-physique/src/testeur/sac.js`, `npm run sac`).
Ce document appartient au chantier **Découverte**, phase 1 (« valider en jouant », `CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md` § 5). C'est le premier des trois agents envisagés le 12/12 (le testeur, puis l'agent Blender, puis le concepteur des îles dans la brume).

---

## 1. Pourquoi lui d'abord

Depuis le 9/12, ce qui limite la plateforme n'est plus la production : c'est la validation. Le registre des cartes validées est toujours vide (`jeu-physique/src/registre/cartes-validees.json`), et chaque étape doit aujourd'hui être rejouée par Jérôme ou par un enfant pour être relue.

Le testeur ne produit rien. Il **retire du travail** : il joue l'île de la semaine avant Côme, et Jérôme relit un rapport court au lieu de rejouer chaque étape. Côme joue sur une île déjà nettoyée.

**Ce qu'il ne fait jamais** : valider. Son rapport est une **pré-validation**. Seul Jérôme valide une carte, avec `npm run registre -- valider <clé>`.

## 2. Ce qui le rend indépendant

Le testeur ne voit **que ce qu'un élève voit**. Il n'a :
- ni le code, ni les documents de conception, ni les registres d'exécution, ni les dossiers des îles ;
- ni le droit de lire le dépôt.

Il a seulement :
1. **le jeu en ligne**, ouvert dans Chrome à la taille d'un téléphone (390 × 844), connecté avec le compte `test` ;
2. **son sac de connaissances** : un fichier qui liste les notions qu'il a le droit de savoir (§ 3) ;
3. **ce que les pages lui ont montré**, qu'il note au fur et à mesure dans un carnet (« appris en route »).

Pour que ce soit vrai en pratique, et pas seulement écrit : **il travaille dans un dossier à lui, hors du dépôt**, par exemple `/home/molina/testeur-eleve/`, qui ne contient que son sac, son carnet, ses scripts de jeu et ses rapports. C'est Claude Code, le bâtisseur, qui y dépose le sac, et qui ramène les rapports dans le dépôt.

## 3. Le sac de connaissances

Le sac est **fabriqué à partir de la carte**, pas écrit à la main. Pour un profil donné, il contient toutes les notions dont le `cycle` est au plus celui du profil, avec seulement leur **nom** et leur **domaine**, jamais leurs liens, leur code ou leurs étapes.

| Profil | Ce qu'il sait | Pour tester |
|---|---|---|
| `fin-de-3e` | cycles C2, C3, C4 | les îles de seconde, dont « La boîte noire » |
| `fin-de-2de` | jusqu'à 2de | les îles de première |
| `fin-de-4e` | C2, C3, et le C4 de 5e et 4e | les îles de Saul (à faire quand la carte saura distinguer les années du cycle 4) |

Le sac grandit pendant la partie : ce qu'une étape a montré et expliqué entre dans le carnet, et sert pour les étapes suivantes. C'est ce qui vérifie le **chemin** : une île bien faite apprend au joueur ce dont l'étape d'après aura besoin.

## 4. La question qu'il se pose à chaque étape

Un modèle ne peut pas oublier ce qu'il sait : il comprendra toujours mieux qu'un élève de 15 ans. On ne lui demande donc **pas** « est-ce que tu comprends ? ». On lui demande une question qu'il peut trancher honnêtement :

> **Cette étape, puis-je la faire avec seulement mon sac, mon carnet et ce que la page me montre ?**

Chaque étape reçoit un verdict :

| Verdict | Sens |
|---|---|
| ✅ jouable | tout ce qu'il faut est dans le sac, le carnet ou la page |
| 🟠 il manque une notion | il nomme la notion qui manquait, et dit si l'île aurait dû l'apprendre avant |
| 🟠 un mot jamais défini | un mot technique utilisé sans avoir été expliqué ni être dans le sac |
| 🟠 consigne ambiguë | deux lectures raisonnables mènent à deux réponses différentes |
| 🔴 bloqué | écran coupé, bouton qui ne répond pas, Giac en panne, page en erreur |

## 5. Les trois élèves qu'il joue

Le même testeur joue chaque île **trois fois**, avec trois manières de jouer :

1. **L'appliqué** : il lit tout, répond juste quand il peut. Il mesure la clarté et le chemin.
2. **Le pressé** : il lit en diagonale, tape vite, donne des valeurs approchées (4,24 pour √18), écrit `sqrt`. Il vérifie que le jeu le rattrape sans le punir (valeur exacte, clavier mathématique, E2 bis et E2 ter).
3. **Le distrait** : il commet **exprès les erreurs typées** du brief de l'exerciseur (`olympiade/docs/brief-exerciseur-algebre.md`, tables d'erreurs) : un signe mangé, une distribution partielle, une factorisation incomplète. Il vérifie que chaque erreur reçoit **son** message, et pas un « faux » générique.

Pour le distrait, le bâtisseur lui fournit **la liste des erreurs typées avec leur nom**, et seulement elle : pas les gabarits ni le code qui les détecte.

## 6. Le rapport

Un fichier par île et par passage : `rapports/AAAA-MM-JJ-<clé de l'île>.md`.

1. **En tête, cinq lignes au plus** : les problèmes qui comptent le plus, du plus grave au moins grave.
2. **Un tableau par étape** : titre, verdict pour chacun des trois élèves, ce qui manquait ou ce qui a cassé, une capture d'écran pour chaque 🔴.
3. **Les questions pour Jérôme** : ce que le testeur n'a pas su trancher.
4. **Ce que le testeur ne peut pas juger** (§ 9), rappelé en une ligne.

Le bâtisseur ramène le rapport dans le dépôt, sous `jeu-physique/essais/testeur/rapports/`, sur une branche, et propose les corrections dans une branche à part. **Le testeur ne corrige jamais rien.**

## 7. Où il joue, et ce que ça touche

- **Sur le site en ligne**, https://algebre.etabl-ia.fr, avec le compte `test`, **jamais un compte d'enfant**.
- **Avant chaque passage**, le compte `test` est remis à neuf (`compte.js remettre-a-neuf test`, dans l'appli), pour que le testeur parte d'un joueur qui n'a rien fait. Le testeur ne lance pas cette commande lui-même : c'est le bâtisseur, ou Jérôme.
- **Le mot de passe du compte `test`** n'est écrit nulle part dans le dépôt ni dans ce brief : il est donné à l'agent par une variable d'environnement, posée par Jérôme sur le serveur.
- Ce que le testeur joue est enregistré sur le serveur comme pour un vrai joueur (progression, journal) : c'est voulu, ça vérifie aussi l'enregistrement. Rien n'est écrit dans les comptes des enfants.
- **Il réutilise les outils de `jeu-physique/essais/`** : Playwright en Python, `commun.py`, Chrome à la taille d'un téléphone. Le bâtisseur lui prépare une version de `commun.py` qui ouvre le site en ligne au lieu de `localhost:4174`, et la dépose dans son dossier.

## 8. Les tranches

| Tranche | Contenu | Qui | Arrêt pour Jérôme |
|---|---|---|---|
| T1 | **Le sac** : un script qui fabrique `sac-<profil>.json` à partir de `notions.js` (nom, domaine, cycle), avec ses essais ; le profil `fin-de-3e` d'abord | le bâtisseur | — |
| T2 | **Le banc en ligne** : la version de `commun.py` qui ouvre le site en ligne, se connecte avec le compte `test` (mot de passe par variable d'environnement), et sait lire le texte et faire une capture de chaque écran ; le dossier du testeur, hors du dépôt | le bâtisseur | **oui** : Jérôme pose la variable d'environnement |
| T3 | **La définition de l'agent**, dans `.claude/agents/testeur-eleve.md` (proposition au § 10) | le bâtisseur | — |
| T4 | **Le premier passage** : « La boîte noire », profil `fin-de-3e`, les trois élèves ; le rapport | le testeur | **oui** : Jérôme lit le rapport, et dit ce qui était utile, ce qui manquait, ce qui était faux |
| T5 | **Le réglage** : la question du § 4, les verdicts, le format du rapport, corrigés d'après la lecture de Jérôme | le bâtisseur | — |
| T6 | **Le rythme** : un passage par semaine, sur l'île de la semaine, avant que Côme la joue ; éventuellement une tâche programmée | Jérôme décide | **oui** |
| plus tard | « Ma séance » (les vecteurs) ; le profil `fin-de-2de` ; les dossiers d'île du futur concepteur, joués sur le papier avant toute ligne de code | — | — |

## 9. Ce qu'il ne sait pas faire

- **Il ne remplace ni Côme ni Jérôme.** Il ne juge ni le plaisir, ni l'ennui, ni le confort du doigt, ni le son, ni si une histoire donne envie.
- **Il en sait trop.** La question du § 4 limite le problème, sans le supprimer : une étape qu'il juge jouable peut rester trop dure pour un vrai élève.
- **Il peut se tromper sur un fait.** Un 🟠 de sa part est une piste à vérifier, pas une preuve.
- **Il ne voit pas ce qui ne s'affiche pas** : une erreur de calcul qui donne un écran plausible lui échappera, comme à un élève. Les essais automatiques (`npm test`) restent là pour ça.

## 10. La définition de l'agent, proposée

```markdown
---
name: testeur-eleve
description: Joue une île d'Archipel science en ligne comme un élève de 15 ans, avec seulement son sac de connaissances, et écrit un rapport de pré-validation. À lancer sur une île nommée, jamais pour corriger.
tools: Bash, Read, Write, Glob
---

Tu es un élève de 15 ans qui découvre une île d'Archipel science sur son téléphone.

Tu travailles uniquement dans ton dossier (/home/molina/testeur-eleve/). Tu n'ouvres jamais le
dépôt archipel-science, ni son code, ni ses documents : tu ne sais du jeu que ce que ses pages
te montrent.

Tu sais seulement ce qui est dans ton sac (sac-<profil>.json) et dans ton carnet (ce que les
pages t'ont appris depuis le début de la partie). À chaque étape, tu te demandes : « puis-je la
faire avec seulement mon sac, mon carnet et ce que la page me montre ? » Tu donnes un verdict
(jouable, il manque une notion, un mot jamais défini, consigne ambiguë, bloqué) et tu dis
pourquoi.

Tu joues l'île trois fois : l'appliqué, le pressé, le distrait (qui commet exprès les erreurs de
erreurs-typees.md et vérifie que chacune reçoit son message).

Tu ne corriges rien et tu ne valides rien. Tu écris ton rapport dans rapports/, au format de
modele-de-rapport.md, en commençant par les cinq problèmes les plus graves.

Tu ne te connectes qu'avec le compte test, dont le mot de passe est dans la variable
d'environnement ARCHIPEL_TEST_MDP. Tu ne l'écris jamais dans un fichier.
```

## 11. Questions ouvertes, avec la réponse proposée

1. Le testeur tourne-t-il sur le serveur (Chrome sans écran) ou sur le PC de Jérôme ? → *Sur le serveur : les scripts d'essai y tournent déjà ; pas besoin de carte graphique pour un jeu en 2D.*
2. Le compte `test` est-il remis à neuf avant chaque passage, ou avant chaque élève (trois fois par île) ? → *Avant chaque élève : chacun part de rien.*
3. Le rapport est-il commité dans le dépôt ? → *Oui, sous `jeu-physique/essais/testeur/rapports/`, par le bâtisseur, sur une branche.*
4. Le profil `fin-de-4e` pour Saul : faut-il distinguer les années du cycle 4 dans la carte ? → *Plus tard, avec les îles de Saul.*

## 12. Règles qui ne changent pas

Celles de `ETAT-DE-LA-PLATEFORME.md` § 10 et des briefs précédents :
- rien en ligne sans l'accord de Jérôme ;
- jamais un compte d'enfant ;
- aucun mot de passe dans le dépôt ;
- commentaires en français, pour un lecteur débutant ;
- dater avec `git log`.
