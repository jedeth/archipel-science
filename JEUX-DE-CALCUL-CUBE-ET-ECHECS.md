# Jeux de calcul, cube et échecs : l'entraînement ludique

Rédigé le 10/12/2026 par Claude (claude.ai, projet « Archipel science »), après une discussion avec Jérôme.
**Validé par Jérôme le 10/12/2026 dans ses grandes lignes.** Le détail de chaque tranche reste une proposition à valider.
> **Mise à jour du 11/12/2026, après relecture du dépôt à `a86142a`.**
> - **Contradiction à trancher avant J1.** Depuis la tranche E2, « Ma séance » n'apparaît pas avant la 2nde. Or ce brief ouvre la salle d'arcade **à la fin d'une séance**, et son premier joueur est Saul, en 4e. Deux voies : (a) ouvrir « Ma séance » à la 4e, avec les gabarits de calcul littéral des niveaux 1 à 3 de l'ancien exerciseur ; (b) donner à l'arcade sa propre porte pour la 4e, sans séance avant. Proposition : (a), parce que le jeu récompense la séance et ne la remplace pas. **Tranché par Jérôme le 11/12 : (b), l'arcade a sa propre porte ; « Ma séance » reste à partir de la 2nde.** La conception de J1 en tiendra compte : ce qui suit parle encore d'une arcade ouverte à la fin d'une séance.
> - **Ce qui existe déjà et que J1 réutilise** : le cœur de l'engin adaptatif est dans `commun/adaptatif.js` (E1, fait autrement que prévu : seul le cœur, sans exercice) ; les tuiles et la chasse à l'erreur existent dans « Ma séance » (E3) ; le clavier mathématique et la règle de la valeur exacte (E2 bis, E2 ter) s'appliquent aussi aux jeux qui font taper une réponse.
> - **Ordre** : ce brief passe après la fusion d'E3 et la page parent (E4), comme prévu. E3 est fusionnée et en ligne depuis le 11/12 (PR #55) ; E4 attend la fin de la tranche « carte des notions ».

Ce document complète `CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md` : il appartient au chantier **Entraînement**, et il ne passe pas avant le pilote de Côme.

---

## 1. D'où l'on part

- **Le shoot'em up existe** dans `olympiade/client/js/asteroides.js` (tranches 13 et 14, 16/11).
  - Des astéroïdes portent des morceaux de réponse, et les pièges sont tirés des erreurs connues du gabarit.
  - Au second palier, un vaisseau tire.
  - Il ne couvre que les développements. La partie est proposée à 15 réponses justes d'affilée.
- **Le défi du dragon** existe dans `olympiade/client/js/defi.js`.
- **L'Arkanoid n'a jamais été codé.** C'était un projet de Saul ; il devient le casse-briques distributif du § 4.
- **Saul (4e) a déjà ses compétences dans le moteur** : `DIST`, `SIGNE`, `DOUBLE`, `FACT_COMMUN` (niveaux 1 à 3 du brief).
- **Le principe de conception : l'intégration intrinsèque.** Le calcul doit être la mécanique du jeu, et pas une question posée entre deux tirs. Dans une version intrinsèque, les enfants apprennent davantage et rejouent plus longtemps : c'est le résultat de Habgood et Ainsworth (2011, *Zombie Division*).

## 2. Le contrat d'un jeu de calcul

Chaque jeu suit le même contrat, sur le patron de `defi.js` et `asteroides.js` :
- **les règles**, en logique pure, testées sous Node, où le temps réel n'entre jamais ;
- **la scène**, en canvas ou en Svelte.

```js
// jeu-physique/src/jeux/<cle>/regles.js
export const JEU = {
  cle: "casse-briques",
  titre: "Le casse-briques distributif",
  competences: ["DIST", "DOUBLE", "SIGNE"], // ce que le jeu sait entraîner
  compte: "tentatives",                      // "tentatives" ou "bonus" (voir plus bas)
};
export function creerPartie(item, hasard) { /* l'état de départ, à partir d'un item du moteur */ }
export function jouer(etat, action)       { /* renvoie { etat, tentative } ; tentative peut être null */ }
// Une tentative : { gabarit, competences, juste, erreur /* code connu ou null */, forme: "construite" }
```

- **Les items viennent du moteur adaptatif**, une fois celui-ci passé dans `commun/` (tranche E1 de `CHANTIERS-…`). Le moteur choisit ce qui est fragile.
- **`compte: "tentatives"`** : le joueur **construit** la réponse. Chaque tentative entre dans les fenêtres de maîtrise, avec son erreur nommée.
- **`compte: "bonus"`** : un jeu de réflexe. Il ne touche jamais aux compétences : seul un record monte.
- **La vitesse n'entre jamais dans la maîtrise**, comme le veut le brief.
- **Les records se comptent à la façon des cubeurs** : la moyenne des 5 dernières parties et la meilleure moyenne, plutôt qu'un score unique.
- **La salle d'arcade** s'ouvre à la fin d'une séance. Le jeu récompense la séance, il ne la remplace pas.

## 3. Les tranches

| Tranche | Contenu | Arrêt pour Jérôme |
|---|---|---|
| J1 | Le contrat (§ 2) et la salle d'arcade dans le jeu. Les astéroïdes y sont portés, même comportement, mêmes essais | — |
| J2 | Les astéroïdes gagnent les factorisations (`FACT_COMMUN`) | **oui** : Saul essaie |
| J3 | **Le casse-briques distributif** (§ 4.1) | **oui** : Saul essaie, et il peut le coder avec Jérôme |
| J4 | **Le shoot'em up factoriseur** (§ 4.2) | — |
| J5 | **L'entraîneur de reconnaissance** (§ 5.1) | — |
| J6 | **Le classement Elo, d'abord en ombre** (§ 5.2) | **oui** : on regarde les chiffres avant de s'en servir |
| plus tard | Le golf des expressions, l'inspecteur, le compte est bon algébrique, le duel inversé, le rythme des signes, le calcul à l'aveugle (§ 4.3 à 4.8) | un par un, au fil des envies |
| après le livre | **L'île du cube** (§ 6), dans le chantier Découverte | **oui** |

## 4. Les jeux

### 4.1 Le casse-briques distributif

- Le mur est l'expression, par exemple 3(2x − 5).
- La balle porte le facteur 3. Quand elle frappe la brique « (2x − 5) », elle se divise en deux balles, qui cassent « 6x » et « −15 ».
- En double distributivité, deux balles frappent deux briques : quatre produits, et le rectangle de l'aire apparaît.
- **Un terme oublié reste debout** : l'erreur `DIST_PARTIELLE` se voit sans être dite.
- **Les signes sont des couleurs.** Une balle négative change de couleur à l'impact (`SIGNE_MANGE`).

### 4.2 Le shoot'em up factoriseur

- C'est l'inverse du jeu actuel. Des vaisseaux « 6x » et « −15 » arrivent en formation.
- On choisit son canon, par exemple ×3 ou ×2x. Un tir réussi divise le vaisseau ; si le facteur n'est pas commun, il ricoche.
- La formation détruite s'écrit 3(2x − 5).
- Erreurs visibles : `FACT_INCOMPLETE` (le facteur choisi n'est pas le plus grand possible), `FACT_RESTE_FAUX`.

### 4.3 Le golf des expressions

- On part d'une expression et on doit atteindre la forme cible en un minimum de gestes : distribuer, factoriser, réduire.
- Giac calcule le nombre de gestes du parcours idéal.
- Développer tout quand factoriser suffisait coûte des coups : c'est l'erreur `COMPOSE_DEV_INUTILE` du brief, devenue une règle de jeu.

### 4.4 L'inspecteur

- Une copie corrigée contient une erreur, tirée **des erreurs passées de l'enfant** (historique de sa progression).
- Il doit trouver la ligne fautive.

### 4.5 Le compte est bon algébrique

Avec les termes 2x, 3, x et −1, fabriquer 2x² + x − 3. L'esprit de Mathador, appliqué au calcul littéral.

### 4.6 Le duel inversé

L'enfant fabrique un piège pour son père. Giac vérifie que l'exercice est juste et que la « mauvaise réponse » correspond bien à une erreur connue.

### 4.7 Le rythme des signes

Le produit de relatifs, sur un rythme. Réservé à une règle déjà acquise : c'est de l'automatisation, en `compte: "bonus"`.

### 4.8 Le calcul à l'aveugle

Une chaîne de deux ou trois opérations à tenir en tête, sans rien écrire, comme une variante aux échecs. Il entraîne la mémoire de travail.

## 5. Deux pièces pour le moteur

### 5.1 L'entraîneur de reconnaissance

C'est le modèle des entraîneurs de recettes des cubeurs : on travaille séparément la **reconnaissance** du cas et son **exécution**.
- Une forme s'affiche, par exemple x² − 9 ou 4x² + 4x + 1.
- On nomme le cas (identité, facteur commun, aucune), puis on factorise.
- Le temps de reconnaissance est mesuré en silence, à part. Il sert à la page parent, jamais à la maîtrise.
- Compétence : `RECO` (niveau 5 du brief) ; plus tard, les cas de 4e.

### 5.2 Le classement Elo

C'est le modèle des problèmes d'échecs de Lichess et de *Rekentuin* (*Math Garden*, Klinkenberg et al., 2011).
- Chaque gabarit, à chaque palier de difficulté, a un classement. Chaque enfant en a un aussi.
- Après chaque tentative, les deux bougent.
- **D'abord en ombre** : on calcule et on affiche sur la page parent, mais l'engin ne s'en sert pas encore pour choisir.
- Ensuite, si les chiffres sont sensés, l'engin choisit des items proches du niveau de l'enfant. Les fenêtres de maîtrise restent en place.
- Réglages dans `CONFIG` : le coefficient K, le classement de départ.

## 6. L'île du cube (chantier Découverte)

**Elle attend « Le livre des recettes »**, que Saul écrit avec Jérôme : la méthode de résolution, en notation, chaque recette avec son inverse. L'île sera tirée du livre, pas l'inverse.

Ce que l'île fera :
- **un cube en 3D** (Three.js, déjà dans le projet), que l'on tourne ;
- **une formule tapée en notation** (R, U, F, L, D, B ; ' pour l'inverse ; 2 pour un demi-tour), que le cube joue ;
- **l'inverse d'une formule**, que l'enfant écrit lui-même (on défait dans l'ordre inverse). Le pont annoncé est la résolution d'équations ;
- **l'ordre d'une formule** : combien de répétitions ramènent le cube au départ. L'enfant le prédit en suivant les cycles des pièces, puis le jeu vérifie. L'ordre est le PPCM des longueurs des cycles : c'est le pont vers la décomposition en facteurs premiers (4e) ;
- **le dénombrement** : 43 252 003 274 489 856 000 positions, environ 4,3 × 10¹⁹, que l'on retrouve à partir des coins et des arêtes. C'est le pont vers les puissances et la notation scientifique (4e).

La logique du cube est **pure et testée** : une permutation des 20 pièces mobiles, avec leur orientation. Les essais attendus :
- ordre de R = 4 ;
- ordre de R U R' U' = 6 ;
- ordre de R U = 105 ;
- une formule suivie de son inverse ramène toujours au départ.

## 7. Questions ouvertes, avec la réponse proposée

1. Saul code-t-il lui-même le casse-briques, avec Jérôme et Claude Code ? → *Oui, c'était son projet.*
2. La salle d'arcade s'ouvre-t-elle à chaque fin de séance, ou de temps en temps ? → *À chaque fin de séance, une partie.*
3. Le classement Elo est-il montré à l'enfant ? → *Non, d'abord à la page parent seulement.*
4. Quelle méthode de résolution Saul utilise-t-il (couche par couche, ou autre) ? → *À lui demander pendant la séance du livre.*

## 8. Règles qui ne changent pas

Ce sont celles de `ETAT-DE-LA-PLATEFORME.md` § 10 et de `CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md` § 9 :
- rien en ligne sans l'accord de Jérôme ;
- clés et identifiants : on ajoute, on ne renomme jamais ;
- commentaires en français, pour un lecteur débutant ;
- dater avec `git log`.
