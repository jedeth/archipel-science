# Tranche 5 — mode défi : conception courte

> Écrite le 13/10/2026, après cadrage avec Jérôme. Elle s'appuie sur la
> conception générale (`2026-10-09-exerciseur-algebre-design.md`) et sur
> celles des tranches 2 à 4, et ne reprend que ce que la tranche change.
> Brief : §8 (mode défi), §7 (engin), §11 (interface).

## Ce qu'on construit

Le **mode défi**, thème **monstre** : sur un niveau dont toutes les
compétences sont maîtrisées, un monstre avance vers le dragon toutes les N
secondes sans réponse, recule à chaque bonne réponse, s'endort sur une
erreur (le temps est gelé, la correction s'affiche) ; quand il arrive, la
partie est finie et le score (bonnes réponses) devient un record personnel
par niveau. Un jeu bonus, jamais une perte. Rien d'autre : pas de nuage,
pas de page parent, pas de défi hebdomadaire.

## Décisions de cadrage

- **Un seul thème, le monstre** (approche 1 : module `defi.js` et écran à
  part). Le nuage n'est pas construit.
- **Le défi se joue sur un niveau** choisi sur la Carte, réservé aux
  niveaux entièrement maîtrisés (brief §8). Le bonus y a droit.
- **Les tentatives du défi ne touchent pas les fenêtres de maîtrise** :
  jouer vite n'est pas s'entraîner, et une erreur sous pression ne doit pas
  pouvoir refermer le défi. Seuls `progression.defis` les garde.
- **Le score est le nombre de bonnes réponses** avant l'arrivée, pas le
  nombre d'items : une erreur gèle, elle ne rapporte pas.
- **Le délai entre deux pas se resserre** à chaque bonne réponse, pour que
  le monstre finisse toujours par arriver et que le record ait un sens.
- **Arrêter compte comme une partie** : rien ne distingue une partie
  arrêtée d'une partie finie.

## 1. Modules et couches

```
client/js/defi.js        règles pures (creerDefi, avancer, reussir, rater, reprendre,
                         secondesParPas, estRecord, enregistrerDefi, defisDe),
                         scène SVG (dessinerMonstre, dessinerScene), cycle (lancerDefi)
client/js/adaptatif.js   CONFIG.DEFI_* ; choisirItem accepte { niveaux, historique }
client/js/interface.js   bouton « Défi » sur la Carte, écran defi, gel quand l'écran se cache,
                         enregistrement à la fin
client/index.html        section #ecran-defi ; client/style.css : scène, monstre, variables --monstre*
```

Couches : `… ← creature ← defi ← interface`. `defi.js` importe `creature.js`
(le dragon de la scène), `adaptatif.js` (engin, CONFIG), `erreurs.js` (juge),
`trous.js`, `tuiles.js`, `chasse.js` (saisie).

## 2. Les règles

`CONFIG` gagne : `DEFI_DISTANCE: 6` (pas entre le monstre et le dragon),
`DEFI_SECONDES_PAR_PAS: 8`, `DEFI_ACCELERATION: 0.93` (facteur par bonne
réponse), `DEFI_PLANCHER_SECONDES: 1.5`, `DEFI_PARTIES_MAX: 50`.

Un défi : `{ niveau, position: 0, justes: 0, items: 0, gele: false,
fini: false, joues: [] }`.
- `avancer(defi)` : si ni gelé ni fini, `position + 1` ; `fini` quand
  `position ≥ DEFI_DISTANCE`.
- `reussir(defi)` : `justes + 1`, `items + 1`, `position = max(0, position − 1)`.
- `rater(defi)` : `items + 1`, `gele = true`. `reprendre(defi)` : `gele = false`.
- `secondesParPas(defi) = max(PLANCHER, SECONDES_PAR_PAS × ACCELERATION^justes)`.
- Le temps réel n'entre jamais dans la partie pure : l'écran appelle
  `avancer` sur un minuteur à échéance absolue, fixée à chaque pas (et au
  départ, et au retour d'un gel) ; **une réponse ne la repousse pas**, sinon
  un élève plus rapide que le délai tiendrait le monstre à distance pour
  toujours. Le minuteur est suspendu, temps restant gardé, quand le défi est
  gelé, quand l'écran défi n'est pas affiché, ou quand l'onglet est caché.
  Plancher à 1,5 s.

Les items : `choisirItem(progression, hasard, { modeForce, niveaux: [niveau],
historique: defi.joues })` ; `niveaux` restreint les compétences et les
gabarits à ces niveaux, `historique` remplace celui de la progression pour
l'espacement (gabarits et coefficients). Le mode de saisie reste celui de
l'engin (mode forcé compris) ; le juge est le même.

## 3. Le monstre et la scène

Bande SVG `viewBox 0 0 360 100`, pleine largeur, en haut de l'écran :
dragon à droite (`dessinerDragon(stade)` réduit, stade courant de la
progression), monstre à gauche, `DEFI_DISTANCE` jalons (points) entre eux,
le monstre au jalon de sa position, transition CSS `transform 400 ms`.

`dessinerMonstre({ etat })`, même famille que le dragon : corps rond,
deux cornes, un œil, quatre pattes, couleurs `--monstre-corps`,
`--monstre-corne`, `--monstre-oeil` (clair et sombre). Trois états :
`marche` (œil ouvert, oscillation `respiration`), `endormi` (œil fermé,
« z » au-dessus), `arrive` (assis près du dragon, qui souffle une petite
flamme). Le dragon ne subit jamais rien.

`dessinerScene(defi, stade)` renvoie le SVG avec `role="img"` et un
libellé : « Le monstre est à N pas du dragon. », « Le temps est arrêté. »,
« Le monstre est arrivé. ».

Sous la bande : compteur « 7 bonnes réponses · record 12 » en discret, puis
consigne, énoncé, saisie, retour (mêmes composants qu'en calme), « Arrêter ».
Aucune barre, aucun chiffre de temps : la position du monstre est le temps.

## 4. L'écran et le parcours

- **Carte** : chaque niveau dont toutes les compétences sont maîtrisées
  (`etatCompetence(...).maitrisee` pour chacune) montre un bouton « Défi »
  (« Défi · record 12 » s'il y a un record). Pas de bouton sinon, sauf une
  partie en cours sur ce niveau : « Reprendre le défi », même si la maîtrise a
  baissé. Lancer un défi sur un autre niveau arrête (et enregistre) la partie
  en cours.
- **Écran `ecran-defi`** : bande, compteur, item, « Arrêter ». Les onglets
  restent ; quitter l'écran gèle le défi, y revenir le reprend.
- **Déroulé** : le minuteur part à l'affichage du premier item. Bonne
  réponse : recul, « Juste » en vert un instant, item suivant tout seul.
  Erreur : gel, monstre endormi, correction, « Suivant » reprend. Saisie
  vide : le rappel du mode calme, sans gel. Arrivée : l'item en cours est
  abandonné, scène « arrivé », panneau de fin « Le monstre est arrivé après
  14 bonnes réponses. » puis « Nouveau record ! » ou « Ton record reste
  20. », boutons « Rejouer » et « Retour à la Carte ». « Arrêter » : même
  panneau, même enregistrement.
- `lancerDefi({ niveau, progression, hasard, elements, modeForce, surFin })`
  dans `defi.js` porte le cycle ; `interface.js` commute l'écran, gèle quand
  il se cache, enregistre à la fin.

## 5. Progression et stockage

Champ nouveau `defis: { records: { "4": { justes, date } }, parties: [{ niveau,
justes, items, duree, date }] }`, `parties` bornée à `DEFI_PARTIES_MAX`
(les plus récentes en fin), `duree` en ms hors gel. **Version 1 inchangée** ;
`defisDe(progression)` répare un champ absent ou abîmé (records non entiers
ignorés, parties non objets écartées, record recalculé depuis les parties
s'il manque). `enregistrerDefi(progression, defi, duree)` ajoute la partie et
monte le record (jamais à la baisse) ; l'écran passe ensuite par
`stockage.enregistrer` ; sur un 409, la version du serveur gagne et la partie
y est rejouée (une partie s'ajoute, un record ne fait que monter : rien ne se
perd). Export et
import emportent `defis`. Dragon, Carte et engin ne lisent pas ce champ.

## 6. Tests et vérification

- `test/defi.test.js` : règles (positions, gel, fin exacte à la distance,
  pas de recul sous zéro) ; accélération (décroissante, plancher, un élève
  parfait voit le monstre arriver en un nombre fini d'items) ; record
  (premier, jamais à la baisse, égalité non record), `parties` bornée,
  `defisDe` sur champ absent ou abîmé ; `dessinerScene` : SVG bien formé,
  monstre au bon jalon, libellé par état.
- `test/adaptatif.test.js` : `niveaux` restreint sur cent tirages ;
  `historique` propre respecte l'espacement.
- Import/export et créature : une progression avec ou sans `defis` passe.
- Écran (Playwright, 390 px, clair et sombre, niveau 4 maîtrisé seul) :
  Carte avec « Défi » sur le 4 seulement, puis avec record ; départ ; après
  une bonne réponse ; après une erreur (endormi, correction, Suivant) ;
  arrivée par minuteur accéléré (`CONFIG` surchargé par le script) et
  panneau « Nouveau record ! » ; « Arrêter ». Aucune erreur console, pas de
  défilement horizontal, libellé accessible qui change.

## Hors de cette tranche

Le nuage, la page parent, le défi hebdomadaire, le script de concaténation.
