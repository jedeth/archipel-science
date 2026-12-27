# La visite guidée : la conception commencée, pas finie — 27/12/2026

**Statut :** conception en cours, rien de construit. Le détail est dans
[`olympiade/docs/superpowers/specs/2026-12-27-visite-guidee-design.md`](../olympiade/docs/superpowers/specs/2026-12-27-visite-guidee-design.md),
écrit pour qu'on reprenne la conversation telle quelle : Jérôme éteint le serveur quand il ne
travaille pas.

## Ce que Jérôme demande

À l'ouverture de sa page parent, un **avis** lui relate ce qui a changé dans l'appli, et lui
**propose** une **visite « tour du propriétaire »** pour aller le voir — faite seulement s'il la
demande. Son mot : « la différence entre lire une PR et voir les différences en live dans le site ».
Il fusionne lui-même les PR : il sait ce qui est arrivé, il ne l'a pas vu.

**Second usage, donné en cours de route et qui pèse autant :** ce mode visite lui servira pour ses
**démonstrations** à des collègues et à des parents, avec le compte `test` — « donc pas du tout
accessoire ».

## Ce qui est décidé

- **Les deux selon la sorte** : le **contenu** (îles, cartes, notions, figures) en **planche** — les
  nombres et un échantillon ; les **fonctionnalités** en **visite guidée**, parce qu'elles sont peu
  nombreuses. Le 26/12, 419 notions sont entrées d'un coup : une visite qui les montre une par une
  n'aurait aucun sens.
- **Un moteur, deux portes** : « les nouveautés depuis ta dernière venue » (proposée par l'avis) et
  « une visite au choix » (pour une démonstration). Une visite **se rejoue** et ne montre **rien d'un
  enfant**.
- **La visite vit dans le jeu**, pour n'importe quel compte ; l'avis reste sur la page du parent.
- **La page du parent fait partie de ce qu'il montre**, et un élève ne la voit pas : d'où la famille
  **`demo`** et son compte parent, entrés au § 5 du journal de la tranche `familles` le même soir.

## Ce que le dépôt impose

Le bandeau du code d'application sert de modèle à l'avis. L'appli ne sait pas ce que Jérôme a déjà
vu : il faudra garder un repère, et les réglages du parent sont l'endroit naturel. **Le conteneur ne
voit pas `journal/`** : le récit devra être fabriqué au build ou livré dans un fichier. **Le contenu,
lui, se compare tout seul** : `catalogue.js`, `cartes.js` et `figures.js` sont fabriqués, avec une clé
par île, carte et notion — deux versions comparées donnent la liste exacte. Les fonctionnalités, non :
une ligne écrite à la main par tranche.

## Questions ouvertes

1. **La forme des visites de démonstration** : un seul tour du propriétaire d'une dizaine d'arrêts, ou
   plusieurs visites courtes au choix selon le public ? — Jérôme. **C'est là qu'on reprend.**
2. Qui écrit la ligne d'une fonctionnalité, et quand (proposition : Claude Code, dans la tranche).
3. Ce que « depuis ta dernière venue » veut dire, et où se garde le repère.
4. La granularité de la planche du contenu.
5. À quoi ressemble un arrêt à l'écran : rien n'est esquissé.

Les approches de construction n'ont pas été posées : la conversation s'est arrêtée avant.
