# Tranche 18 — l'île « Les parenthèses » : le calcul algébrique sur la carte

> Écrite le 27/11/2026, sur les décisions de Jérôme du même jour : la carte du jeu de
> sciences devient le monde de **toutes** les activités ; on commence par le calcul
> algébrique, pour Côme ; **plus de verrou** en algèbre, le sentier conseille ; des
> **cartes à collectionner** par compétence validée ; les défis de vitesse plus tard.
> Ébauche validée (« ok pour tout ») : https://claude.ai/artifact/LoaL2tKR4wVJ2Q1bNcKxdo.
> Le dessin est gardé dans `/home/molina/esquisses/ile-parentheses-27-11.patch`.
> Deux dépôts sont touchés : celui-ci, et le jeu (`/home/molina/APK_math_physique`).

## 1. Le principe

L'algèbre devient une île de la carte du jeu. Ses onze étapes sont les onze compétences.
Toucher une étape ouvre, dans l'appli, une série sur cette seule compétence ; à la fin,
on revient sur la carte. Une étape devient dorée quand la compétence est validée.

**Une seule vérité** : la progression de l'appli. La carte la lit, elle ne tient pas un
second compte. C'est la règle du laboratoire, qui lit la collection du Chimiodex.

Pourquoi maintenant : Côme est en 2nde et n'a que le niveau 1 ouvert. Le verrou le tient
loin des identités remarquables, dont il a besoin. Saul a trois étapes à dorer d'office.

## 2. L'île

| Étape | Titre | Geste | Étape | Titre | Geste |
|---|---|---|---|---|---|
| p1 | Le champ coupé en deux | `DIST` | p7 | Le coin découpé | `IR_DIFF` |
| p2 | Le moins devant la porte | `SIGNE` | p8 | Les trois empreintes | `RECO` |
| p3 | Les quatre parcelles | `DOUBLE` | p9 | Les poupées russes | `COMPOSE` |
| p4 | Le côté partagé | `FACT_COMMUN` | p10 | Le zéro caché | `PRODUIT_NUL` |
| p5 | Le carré qui grandit | `IR_CARRE_PLUS` | p11 | Le fond de la vallée | `CANONIQUE` |
| p6 | Le carré qui rétrécit | `IR_CARRE_MOINS` | | *(p11 : embranchement après p8)* | |

Rouge `#d1495b`, sol de prairie, un portique à l'entrée, le nid du dragon en haut. Elle
se place sous le laboratoire (téléphone) ou à sa droite (écran large). Trois ponts :
p1 et « Le message codé », p5 et « Le carré de la diagonale », p11 et « Le cône coupé ».
Comme au laboratoire, une étape n'est pas un épisode : elle n'a pas d'écran dans le jeu.

## 3. La porte de l'appli

L'appli apprend à s'ouvrir sur un geste, par son adresse :
`/?geste=IR_CARRE_PLUS&retour=/jeu-physique/%3Fretour%3D%2F`.

- `geste` : un code du registre qui a au moins un gabarit. Sinon la porte est ignorée.
  Le code du geste est le vocabulaire commun aux deux projets, et le seul.
- `retour` : même règle que dans le jeu. C'est la page qui ouvre qui dit où revenir. On
  n'accepte qu'un chemin du même site qui commence par `/jeu-physique/`.
- La porte ouvre **l'atelier du geste**, qui existe depuis la tranche 8 : l'écran Jouer,
  restreint à ce geste. Le bandeau dit « Étape de la carte : … » et porte « ← La carte ».
- Après dix réponses, le bilan habituel, avec « Revenir à la carte » à côté de « Encore
  une série ». Si le geste vient d'être validé, le bilan le dit.
- En aperçu du parent, la porte est ignorée : rien ne s'y enregistre.

## 4. Plus de verrou

- **Tout geste d'algèbre se joue**, par son étape ou par l'onglet Gestes. Le bouton
  « Niveau 4 à ouvrir d'abord » disparaît ; « conseillé avant : … » reste.
- Le tirage d'un geste reste sur le sentier quand il le peut : il pioche dans les
  niveaux ouverts qui entraînent ce geste, et seulement s'il n'y en a aucun, dans les
  autres. « Le moins devant la porte » ne sert donc pas de double distributivité à qui
  n'en est pas là.
- **Le mélange de l'écran Jouer ne change pas** : il suit les niveaux gagnés. Raison :
  l'engin insiste sur ce qui est fragile ; un geste essayé par curiosité et raté
  reviendrait sans cesse. La curiosité passe par la carte, l'entraînement par Jouer.
- L'onglet Carte de l'appli ne dit plus « (verrouillé) » mais « (plus loin sur le
  sentier) ». Les niveaux continuent de s'ouvrir comme avant, et les défis avec eux.

## 5. Ce qui est validé le reste

Nouveau champ de la progression : `validees`, `{ "DIST": "2026-11-28T…" }`, la date de la
première maîtrise de chaque geste. Il ne fait que grandir : une étape dorée ne redevient
jamais grise, même si la maîtrise baisse (« rien ne se perd »). `noterValidees` le tient
à jour partout où le stade du dragon l'est. Rattrapage au premier chargement : les
gestes maîtrisés aujourd'hui, plus ceux des niveaux qui en ont ouvert un autre. La
réinitialisation par le parent garde `validees`, comme elle garde les niveaux ouverts.
Le serveur reste aveugle au reste. La version de la progression reste 2.

## 6. Ce que le jeu demande à l'appli qui le sert

Le jeu ne savait rien de l'appli, sauf l'adresse de retour. Il apprend deux choses,
rangées dans un seul fichier (`src/lib/hote.js`) :

1. **lire** : `GET <retour>api/progression`. Il n'y prend que `validees` et, pour une
   étape pas encore dorée, le compte des dernières réponses (« 7 réussites sur tes 10
   dernières réponses »). Il garde la dernière lecture pour les jours sans réseau.
2. **ouvrir une étape** : l'adresse du §3, avec sa propre adresse comme retour.

Sans adresse de retour (l'APK, le jeu ouvert seul), l'île est dessinée mais ne se joue
pas : sa fiche dit « Cette île se joue dans l'appli de la famille ». « Tout effacer »,
dans le jeu, ne touche pas à l'île : sa mémoire est dans l'appli.

## 7. Les cartes à collectionner et le nid (troisième livraison)

Une carte par geste validé. Recto : le pictogramme et le titre de l'étape. Verso : la
règle en lettres, avec **sa figure d'aire**. C'est là que vit l'image du champ ; les
séries restent des calculs écrits, sans figure en tête. La fiche d'une étape dorée
montre sa carte ; un album les réunit. Le nid montre le dragon à son stade.
Onze dessins sont à faire : **une ébauche à valider avant de coder**, comme pour l'île.

## 8. Ce qui ne bouge pas

L'engin, les trois modes de saisie, le dragon et ses seuils, les devoirs, le défi, la
page parent, les problèmes. Les cinq îles du jeu, leurs épisodes, leurs vingt-trois
ponts, le Chimiodex. La progression du jeu reste dans le navigateur, pour l'instant.

## 9. Choisi sans demander, à confirmer à la relecture

1. Le mélange de Jouer suit toujours les niveaux (§4). L'autre choix : y faire entrer
   tout geste essayé.
2. La figure d'aire vit sur la carte à collectionner, pas en tête de série (§7).
3. Hors de l'appli, l'île se voit mais ne se joue pas (§6).
4. Une étape dorée le reste pour toujours (§5).
5. Le jeu lit la progression entière de l'appli, plutôt qu'une route faite pour lui :
   le serveur reste aveugle, c'est une décision à ne pas remettre en cause.
6. L'onglet s'appelle encore « Jeu de sciences ». Il changera avec la page de démarrage.

## 10. Hors périmètre

Les défis de vitesse sur l'île. Le compte de Lélio et le tableau des activités du
parent. La progression du jeu dans le compte. La synchronisation hors connexion. Un
monde qui défile ou se range par archipels. Les ponts suivants.
