# TRANCHE — La carte de notion : lire une notion avant de pouvoir la jouer

*Écrit par claude.ai le 24/12/2026, depuis `main` à `6993e55`. « Lis TRANCHE-CARTES-DE-NOTION.md et fais-le ». Rien en ligne sans l'accord de Jérôme. Une branche, un journal, une PR.*

*Cette tranche ne remplace pas `PROCHAINE-TRANCHE.md` (les réglages du parent, la dernière de la V2).*

## 0. Avant de commencer

**Il faut d'abord la tranche du catalogue** (`TRANCHE-CATALOGUE-V3-V4.md`) : les 26 notions de cette tranche sont des talons qu'elle apporte. Vérifie :

```
git switch main && git pull
git grep -c "produit-cartesien" jeu-physique/src/notions/talons.js
```

Si la commande ne trouve rien, arrête-toi et dis-le à Jérôme.

Les 26 cartes sont dans **`tranches-en-attente/cartes-de-notion-seconde-2026.json`**. Lis aussi `V3-ARCHITECTURE.md` § 3, § 4.1 et § 10, à la racine.

## 1. Ce que Jérôme a décidé le 24/12

1. **Une notion peut avoir sa carte de résumé avant d'avoir son étape jouable.** Aujourd'hui une carte appartient à une étape. On ajoute la carte de notion, attachée à la clé de la notion.
2. **La carte grise.** Une carte de notion lue entre dans l'album en gris : « lue, pas encore jouée ». Elle prend ses couleurs le jour où son étape existe et se joue.
3. **Pas de révision avant d'avoir joué.** Une carte grise n'entre jamais dans la boîte de révision.
4. **On commence par la seconde** : 23 notions du programme de maths de 2026 et 3 de physique-chimie. Côme est en seconde.

Une brique a donc trois états :

| État | Quand | Ce qu'on voit |
|---|---|---|
| la silhouette | la notion n'a pas été lue | comme le talon d'aujourd'hui : un contour, un nom, rien à lire |
| la carte grise | la carte de notion a été lue | la carte entière, lisible, sans couleur, avec « lue, pas encore jouée » |
| la brique en couleurs | l'étape a été jouée | comme aujourd'hui |

## 2. Les données

Le fichier `tranches-en-attente/cartes-de-notion-seconde-2026.json` donne, pour chaque carte : `notion` (la clé), `ileProposee`, `titre`, `competence`, `regle`, `resume`, `adresse`, `formule` (LaTeX, ou `null`), `pastille` (`texte`, `source`, `verifiee`, ou `null`).

- **Range-le dans les sources de la fabrique** (`jeu-physique/outils/ocean/sources/`), sous la forme qui convient, et fais-en sortir un fichier fabriqué à côté de `cartes.js`. Les textes passent par `aLaFrancaise`, comme ceux des autres cartes. Une fois rangé dans les sources, retire de `tranches-en-attente/` le fichier et ce brief, dans la même PR (`git rm`).
- **Une carte de notion n'a pas d'étape.** Ne lui invente ni clé d'étape ni numéro : ce serait renommer plus tard.
- **Une carte de notion n'a pas de dessin**, et c'est voulu (`V3-ARCHITECTURE.md` § 4.1 : la carte nomme son illustration, les vues la fournissent). Prévois un champ `illustration`, vide pour l'instant. Le recto montre alors la formule, ou le signe de la nature de la brique s'il n'y a pas de formule. Jamais un cadre vide.
- **Chaque carte porte `validee`**, à `false` pour les 26. Jérôme les relit sur `CARTES-DE-NOTION-SECONDE-2026.md` ; une tranche suivante passera à `true` celles qu'il accepte.
- **Une pastille dont `verifiee` est `false` ne s'affiche à personne**, parent compris. Quatre sont vérifiées, trois ne le sont pas, dix-neuf cartes n'en ont pas.

Un essai refuse : une carte de notion dont la notion n'existe pas ; deux cartes pour la même notion ; une carte de notion pour une notion qui a déjà la carte d'une étape ; un titre de plus de 32 signes ; une formule que KaTeX refuse.

## 3. Ce qu'on construit

### 3.1 Lire une carte de notion

- Là où l'album montre aujourd'hui la silhouette d'un talon, la silhouette devient **touchable** quand la notion a une carte de notion que l'enfant a le droit de voir. Elle ouvre la carte en grand.
- **Qui a le droit de voir** : l'enfant voit les cartes `validee: true`. Le parent, et l'enfant pour qui le parent a coché « montrer les étapes en préparation », voient aussi les autres, avec la mention « en relecture ». Aujourd'hui les 26 sont en relecture : **aucun enfant ne voit rien de neuf tant que Jérôme n'a pas validé.**
- **La carte est lue** quand l'enfant la retourne ou la referme après l'avoir ouverte : choisis le geste le plus simple, et dis lequel au journal. Pas de score, pas de chrono, pas de question.

### 3.2 Le fait « carte lue »

- Une sorte de fait de plus dans `commun/journal.js` : `carte-lue`, qui porte la clé de la notion. Un seul par notion : relire n'en ajoute pas.
- Il suit les règles du journal : il part à la synchronisation, et un « tout effacer » l'efface.
- L'aperçu du parent (« voir son écran ») n'écrit toujours rien.

### 3.3 La carte grise dans l'album

- `briqueDeLaNotion` (`ocean/brique.js`) rend aujourd'hui une carte ou un talon. Ajoute le cas de la carte de notion, avec son état : à lire, ou lue.
- Dans « Mon album », une carte lue apparaît à sa place dans la rangée de sa notion, en gris. **Elle ne doit pas se confondre avec la silhouette** : la silhouette ne se lit pas, la carte grise se lit en entier.
- Elle ne compte pas dans le nombre de cartes gagnées. Si tu affiches un compte, c'est à part : « 3 lues ».
- Une île où l'enfant n'a rien gagné mais a lu une carte : décide si elle entre dans l'album, et dis-le dans la PR.

### 3.4 Où Côme les trouve

Les silhouettes ne se montrent qu'en bout de rangée, quand l'enfant est tout près. C'est trop peu pour 26 cartes. **Une fois validées, Côme doit pouvoir atteindre les cartes de sa classe en deux gestes depuis l'accueil.**

Les talons d'une classe sont déjà connus : `trousDuParcours(parcours)`. Propose un endroit simple, par exemple une section « À lire » dans le parcours de la classe ou dans « Mon album », rangée par île d'accueil (`ileProposee`). Fais une capture : Jérôme choisira.

### 3.5 La révision

Rien à changer : la boîte ne prend que les cartes gagnées. Ajoute l'essai qui le garantit : une carte lue n'entre jamais dans `cartesDuJour`.

### 3.6 Le jour où l'étape arrive

Quand une étape sera construite pour une de ces notions, sa carte d'étape reprendra les textes de la carte de notion, et la carte de notion sera retirée des sources (l'essai du § 2 y oblige). Le fait `carte-lue` reste au journal : la brique passe de « lue » à « à gagner », puis à « gagnée ». Écris l'essai de ce passage avec une notion fictive.

## 4. Vérifier

| Quoi | Attendu |
|---|---|
| `npm test` à la racine | vert |
| les 26 cartes | fabriquées, 26 notions de seconde, 0 défaut |
| un compte d'enfant sans « en préparation » | ne voit aucune carte de notion (elles sont toutes en relecture) |
| le compte du parent | ouvre une carte, la lit, la retrouve en gris dans l'album |
| la boîte de révision | ne propose jamais une carte lue |
| un « tout effacer » | efface aussi les cartes lues |
| hors ligne | les cartes s'ouvrent sans réseau ; le fait part au retour |
| à la largeur d'un téléphone | la carte la plus longue (`faux-positifs-sensibilite`) se lit sans débordement |

Captures pour la PR : la silhouette, la carte ouverte, la carte grise dans l'album, l'endroit « À lire ».

## 5. Ce que la tranche ne fait pas

- Aucune carte n'est validée : `validee` reste `false` partout.
- Aucune étape, aucun atelier, aucun exercice.
- Rien dans « Aujourd'hui » : proposer une lecture du jour se décidera plus tard.
- Rien sur la page du parent, sauf ce qui casserait.
- Aucun dessin pour ces cartes.
- Aucune notion déplacée ni renommée.

## 6. Le journal et la PR

`journal/2026-12-24-cartes-de-notion.md` : ce qui est construit, le geste retenu pour « lue », l'endroit proposé pour « À lire », les captures, et ce qui t'a surpris. Mets `ARCHITECTURE.md` à jour : la carte de notion, le fait `carte-lue`, les trois états d'une brique.

## 7. Si quelque chose cloche

Un texte de carte qui te paraît faux, une formule qui s'affiche mal : ne corrige pas en silence. Note-le au journal, pour que claude.ai le reprenne avec Jérôme.
