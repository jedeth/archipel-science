# Tranche 10 — la fiche du modèle et les exercices E1 à E4 (étape 3 du brief)

> Écrite le 08/11/2026, validée par Jérôme le 09/11 : cinquième onglet « Physique »
> (§2, A) ; calcul de t et v sous `G_ISOLER_CARRE`, de la hauteur sous `G_CARRE` (§3) ;
> contenu des quatre exercices tel quel (§5), sans retouche demandée. Brief : §4.3, §4.4, §6.1 à §6.4, §7.1, §8, §9, §13 (étape 3). Décisions déjà
> prises à l'étape 0 : `g = 9,8` ; fiche montrée **une fois** à la première entrée en
> Physique, puis sur échec de lecture et à la demande ; pas de nom propre pour la
> physique ; E2 par le seul chemin `v² = 2·g·z` ; données en modules ES dans
> `client/donnees/`.
> L'arrêt de l'étape 2 (Côme saisit `t = √(2z/g)` sur son téléphone) a lieu en
> parallèle : son retour peut retoucher la saisie d'isolation, que cette tranche réutilise.

## 1. Ce qu'on construit, ce qui ne bouge pas

**On construit** : `client/donnees/chute_libre.js` (la fiche, les lois, les quatre
exercices : des données) ; `client/js/fiche.js` (la fiche à l'écran, ouvrable à un
endroit précis) ; `client/js/physique.js` (le déroulé d'un exercice en étapes de
lecture et de geste, le jugement d'une étape, la session de quatre exercices) ;
l'**entrée Physique** ; le champ `physique` de la progression, enfin rempli.

**Ne bouge pas** : l'algèbre, l'atelier, l'onglet Gestes, le défi, les devoirs, la
page parent, le serveur. Les natures `isoler`, `calculer` et `choisir` servent telles
quelles : une étape d'exercice **est un item**, rendu par `rendreSaisie`, jugé par
`diagnostiquer`. `physique.js` ne fait qu'enchaîner les items. **Pas de routage** :
un échec de geste affiche la correction et l'exercice continue (le détour vers
l'atelier est l'étape 4).

## 2. Où est la physique à l'écran — **décidé : A**

L'application n'a pas d'accueil : elle s'ouvre sur Jouer (étape 0, §2). Deux façons :

- **A. Un cinquième onglet « Physique »** (Jouer · Physique · Carte · Gestes ·
  Réglages). L'algèbre ne change pas d'un geste à l'ouverture. Cinq onglets à
  390 px : à vérifier en capture, quitte à raccourcir « Réglages » en icône.
  L'accueil à portes du brief vient à l'étape 4, quand il aura une vraie raison
  d'exister (« reprendre : temps de chute »).
- **B. L'accueil du brief dès maintenant** : deux portes, Algèbre et Physique, et
  Gestes plus discret. Fidèle au brief, mais Saül, qui ne fait que de l'algèbre,
  gagne un écran à chaque ouverture.

**Recommandation : A.**

## 3. Une étape = un item — **décidé : calcul sous le geste dont viennent ses erreurs**

Chaque étape du brief (§4.4) devient un item construit à partir des **valeurs de
l'exercice**, tirées une fois au début :

| Type | Nature | Comment elle est construite | Enregistrée où |
|---|---|---|---|
| lecture `LOI`, `GRANDEUR`, `UNITE` | `choisir` | options lues dans `chute_libre.js`, chacune avec son code | `progression.physique` seulement |
| geste « isoler » | `isoler` (sans calcul) | les formes et les erreurs du gabarit habillé existant (`GH_ISOLER_T`, `GH_ISOLER_V`) | fenêtre du geste, `forme: 'habillee'`, `exercice` |
| geste « calculer » | `calculer` | la valeur exacte et les valeurs fausses prévisibles, à partir des valeurs de l'exercice | fenêtre du geste, idem |

Les gabarits habillés gagnent une seconde façon de se construire, **depuis des
valeurs données** (`h = 37 m`) au lieu de tirer les leurs : même formes, mêmes
erreurs, même correction. Rien n'est dupliqué.

**Le point à trancher.** Le brief range l'étape de calcul de E1 et E2 sous
`G_CARRE`. Or les valeurs fausses prévisibles de ce calcul (`2z/g`, `√(z/g)`,
`√(2z)/g`…) sont celles d'**isoler sous un carré** : ce sont ses codes d'erreur.
Je propose de ranger le calcul sous **`G_ISOLER_CARRE`** pour E1 et E2, et sous
`G_CARRE` pour E3 (là, on évalue vraiment `½·g·t²`). Sinon le registre refuse des
codes qui n'appartiennent pas au geste.

## 4. Les valeurs et le jugement des nombres

- **Valeurs réalistes**, pas des valeurs qui tombent juste : `h` de 2 à 120 m, `t`
  de 0,5 à 6 s au dixième, et une situation tirée au sort (pont, balcon, puits,
  falaise, tour, grue).
- Réponse attendue à **2 chiffres significatifs**, affichés sous le champ. Juste si
  l'écart est d'au plus 2 % **ou** si c'est l'arrondi correct à deux chiffres (sans
  ça, `1,1` serait refusé pour `1,05`).
- **`ARRONDI`** : une valeur juste mais trop arrondie (`3` pour `2,7`) reçoit son
  message et **un second essai**, sans rien inscrire dans la fenêtre du geste.
- Chaque exercice finit par sa ligne de **vérification** (« en 2 s on tombe
  d'environ 20 m… ») sous la correction.

## 5. Les quatre exercices (le contenu, à valider ligne à ligne)

**E1 `E1_TEMPS_DE_CHUTE`** — `h` donné, `t` cherché.
1. `LOI` « Quelle loi relie la hauteur de chute et sa durée ? » : `z = ½·g·t²` ✔ ·
   `z = g·t` LOI_LINEAIRE · `z = g·t²` LOI_DEMI_OUBLIE · `v = ½·g·t²` LOI_MAUVAISE_GRANDEUR
2. `GRANDEUR` « Quelle grandeur dois-tu isoler ? » : `t` ✔ · `z` GRANDEUR_DONNEE
   (« c'est la hauteur, on la connaît ») · `g` GRANDEUR_CONSTANTE
3. geste isoler `t` (`G_ISOLER_CARRE`, formes de `GH_ISOLER_T`)
4. geste calculer `t` pour `h` (`G_ISOLER_CARRE`, erreurs numériques de `GH_ISOLER_T`)
5. `UNITE` : `s` ✔ · `m` · `m/s` · `m/s²` (UNITE_FAUSSE, avec ce que l'unité choisie mesure)

**E2 `E2_VITESSE_IMPACT`** — `h` donné, `v` à l'arrivée cherché.
1. `LOI` : `v² = 2·g·z` ✔ · `v = 2·g·z` LOI_CARRE_SUR_V · `v² = g·z` LOI_FACTEUR_OUBLIE ·
   `v² = 2·g·t` LOI_MAUVAISE_GRANDEUR. Écartés exprès : `v = g·t` et `z = ½·g·t²`,
   justes et utilisables (le second chemin) ; les compter faux serait mentir.
2. `GRANDEUR` : `v` ✔ · `z` · `g`
3. geste isoler `v` (`G_ISOLER_CARRE`, formes de `GH_ISOLER_V`)
4. geste calculer `v` (`G_ISOLER_CARRE`)
5. `UNITE` : `m/s` ✔ · `m` · `s` · `m/s²`

**E3 `E3_HAUTEUR`** — `t` donné, `h` cherché. Pas d'étape `GRANDEUR` : `z` est
déjà seul.
1. `LOI` : les quatre de E1
2. geste calculer `z` (`G_CARRE`, erreurs de `GH_CHUTE_Z` : DEMI_OUBLIE,
   CARRE_OUBLIE, CARRE_SUR_PRODUIT)
3. `UNITE` : `m` ✔ · `s` · `m/s` · `m²`

**E4 `E4_VITESSE_APRES_T`** — `t` donné, `v` puis `v` en km/h.
1. `LOI` : `v = g·t` ✔ · `v = g/t` LOI_QUOTIENT · `v = ½·g·t²` LOI_MAUVAISE_GRANDEUR ·
   `v = g·t²` LOI_CARRE_EN_TROP
2. geste calculer `v` (`G_PROD_QUOT` : `g/t` QUOTIENT_AU_LIEU_PRODUIT, `t/g` QUOTIENT_INVERSE)
3. `UNITE` : `m/s` ✔ · `m` · `s` · `km/h` (« c'est juste une autre unité de vitesse, mais
   le calcul avec g en m/s² donne des m/s »)
4. geste convertir en km/h (`G_UNITES`, erreurs de `GH_IMPACT_KMH` : KMH_MS_INVERSE,
   PUISSANCE_DIX)

Les codes de lecture (LOI_*, GRANDEUR_*, UNITE_FAUSSE) vivent dans `chute_libre.js`,
pas dans le registre des gestes : une erreur de lecture est une erreur de modèle.

## 6. Le déroulé et la fiche

- **En tête d'exercice** : la situation (« Une pierre lâchée dans un puits de
  37 m »), « Étape 2 sur 5 », et un bouton **Fiche** toujours visible.
- **Échec de lecture** : la fiche s'ouvre à l'endroit utile (la loi en question,
  ou le tableau des unités) ; on la referme, on retente. **Second échec** : la
  réponse est donnée avec une phrase, l'étape est comptée échouée, on continue.
- **Échec de geste** : l'erreur nommée, la correction, on continue avec la bonne
  réponse pour la suite (pas de second essai, pas de détour à cette étape).
- **La fiche** (`fiche.js`, écran plein, bouton « Revenir à l'exercice ») :
  hypothèses ; les trois lois, la troisième avec « voir le calcul » (trois
  lignes) ; ordres de grandeur ; la lucarne de Galilée (1, 4, 9 : la fonction
  carré) ; le tableau des unités ; les cinq gestes, chacun cliquable vers son
  atelier. Un petit schéma SVG : un point qui tombe, l'axe `z` vers le bas, `g`.
  Montrée d'office à la **première** entrée en Physique (« C'est parti »).
- **Session** : quatre exercices, E1 à E4 dans un ordre tiré au hasard. Bilan : les
  exercices réussis sans faute, et **le geste qui a coûté le plus d'échecs**, avec
  un bouton vers son atelier (sans retour automatique : c'est l'étape 4).

## 7. La progression

`progression.physique` (déjà créé vide par la migration) reçoit, sans rupture :

    { fiche_vue_le: "2026-11-08",
      exercices: { E1_TEMPS_DE_CHUTE: { tentatives: 3, sans_faute: 1,
                   echecs: { LOI: 1, ISOLER: 2 } } } }

(Les clés sont celles des étapes : LOI, GRANDEUR, UNITE pour les lectures, ISOLER,
CALCULER, CONVERTIR pour les gestes ; une clé n'apparaît qu'au premier échec. Corrigé
après relecture : ce brouillon écrivait CALCUL et des zéros.)

Les étapes de geste écrivent dans la fenêtre du geste comme l'atelier, avec en plus
`modele: 'chute_libre'` et `exercice`. Le dragon en profite donc tout seul.
`reinitialiser` (serveur) remet `physique` à `{}` lors d'une réinitialisation complète
(corrigé après relecture : ce brouillon disait qu'il la gardait) ; la fiche se
remontre alors d'office. Rien à changer dans cette tranche.

## 8. Tests et vérification

- `test/physique.test.js` : chaque exercice sur cent tirages (valeurs dans les
  plages, options distinctes, chaque code de lecture reconnu, chaque erreur de geste
  reconnue à partir des valeurs de l'exercice) ; le déroulé (second échec de lecture,
  échec de geste qui continue, `ARRONDI` qui redonne un essai) ; l'écriture dans
  `physique`. `test/fiche.test.js` : chaque ancre existe. Les 424 tests actuels
  restent verts tels quels.
- Vérification visuelle à 390 px, clair et sombre : l'entrée Physique, la fiche et
  son ouverture ciblée, chaque type d'étape, la fin d'exercice, le bilan. Chaque
  capture lue.

## Hors périmètre

Le routage et le retour (étape 4), l'accueil à portes si on choisit A, la porte
mathématiques et E5 à E7 (étape 5), le second chemin de E2, la page parent physique.
