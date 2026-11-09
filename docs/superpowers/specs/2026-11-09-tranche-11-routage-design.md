# Tranche 11 — le détour par l'atelier et le retour (étape 4 du brief)

> Écrite le 09/11/2026, validée par Jérôme le même jour : reprise par un bandeau sur
> Jouer (§5, A), « retenter ou détour » comme le brief (§6, A), réglages du brief
> (3 réussites dont une habillée, 8 items, 60 % habillé). Brief : §4.5
> (`routage_en_cours`), §7.2 (routage), §7.4 (reprendre), §12 (page parent), §13
> (étape 4). S'appuie sur la tranche 10 : un exercice se reconstruit depuis son tirage.

## 1. Ce qu'on construit, ce qui ne bouge pas

**On construit** : `client/js/routage.js` (pur : la machine à états du détour) ; le
détour à l'écran (l'atelier du geste, avec un bandeau « retour vers : temps de chute »
et un bouton de retour quand le critère est atteint) ; `routage_en_cours` dans la
progression, pour reprendre après une fermeture ; la reprise au lancement ; les
détours sur la page parent, en quelques lignes.

**Ne bouge pas** : l'algèbre, les lectures (un échec de lecture ne route jamais :
fiche, puis réponse donnée, comme en tranche 10), l'atelier ordinaire (onglet
Gestes), le serveur (il stocke la progression sans la lire).

## 2. Quand une étape de geste échoue

| Le geste est… | Ce qui se passe |
|---|---|
| **maîtrisé** (fenêtre glissante) | Comme aujourd'hui : l'erreur nommée, la correction, on continue. Pas de détour. |
| **pas maîtrisé**, premier échec | L'erreur nommée et son message, **sans la correction** (sinon retenter serait recopier). Deux boutons : « On s'entraîne sur ce geste et on revient » et « Je retente ». |
| pas maîtrisé, échec après « Je retente » | Le détour part de lui-même (brief : « au second échec, le détour est automatique »). |
| ARRONDI | Inchangé : un second essai, jamais de détour. |

Chaque essai s'inscrit dans la fenêtre du geste, comme en tranche 10.

## 3. Le détour

- L'écran Jouer, en atelier du geste, avec le bandeau « Détour : isoler sous un carré
  — retour vers : temps de chute ». Pas de série de 10, pas de bilan.
- Le tirage : celui de l'atelier, mais **forme habillée 6 fois sur 10** dès le premier
  item (`CONFIG.ROUTAGE_PART_HABILLEE = 0.6`) : l'élève vient d'échouer en habillé.
- **Critère de retour** : 3 réussites d'affilée sur ce geste, dont au moins une en
  forme habillée (`ROUTAGE_REUSSITES_POUR_RETOUR = 3`). Ce n'est pas la maîtrise :
  le détour doit rester court. Atteint : « Tu tiens le geste. On retourne à *temps de
  chute* » et un bouton.
- **Après 8 items sans y arriver** (`ROUTAGE_MAX_ITEMS = 8`) : la correction du dernier
  item, puis deux boutons, « Revenir à l'exercice quand même » et « Continuer à
  m'entraîner ». Le retour est noté **partiel** pour la page parent.
- **Quitter le détour** (onglet, bouton) n'efface rien : il attend d'être repris.

## 4. Le retour

- L'exercice se rouvre **à l'étape échouée, avec les mêmes valeurs**, et la même
  situation. Une phrase de contexte : « On reprend : un caillou est lâché d'un pont,
  37 m au-dessus de l'eau. Tu en étais à isoler t. »
- Étape réussie : retour **réussi**. Étape ratée : la correction complète, retour
  **échoué**, et on continue. **Jamais deux détours sur la même étape.**
- La suite de l'exercice et de la session reprend normalement ; le bilan compte l'étape.

## 5. La reprise après fermeture — **décidé : A**

`progression.routage_en_cours` garde de quoi tout reconstruire : l'exercice et son
tirage, l'étape, le geste, les réussites d'affilée, le nombre d'items, si une forme
habillée a été réussie, et la session en cours (l'ordre des exercices, le rang, le
journal des étapes déjà faites). Il est effacé au retour.

Où l'élève le retrouve en rouvrant l'application ? L'application s'ouvre sur Jouer.

- **A. Un bandeau en haut de Jouer** : « Un détour est en cours : isoler sous un carré,
  pour revenir à *temps de chute* — Reprendre ». L'onglet Physique le propose aussi.
  Rien ne change pour qui n'a pas de détour.
- **B. L'application s'ouvre directement dans le détour.** Plus direct, mais Côme qui
  voulait faire de l'algèbre ce jour-là se retrouve en physique sans l'avoir demandé.

**Recommandation : A.**

## 6. Le choix après un premier échec — **décidé : A**

Le brief laisse le choix « On s'entraîne et on revient » ou « Je retente » (puis
détour automatique). Deux variantes :

- **A. Comme le brief** (§2 ci-dessus).
- **B. Détour direct**, sans « Je retente » : plus simple, mais l'élève qui a fait une
  faute d'inattention part en atelier pour rien.

**Recommandation : A.**

## 7. La progression et la page parent

- `progression.physique.exercices[id].detours` :
  `{ declenches, reussis, echoues, partiels, items }` (items : le total joué en détour,
  pour la moyenne par détour).
- Page parent, en tête de l'onglet de l'enfant : « Le geste qui provoque le plus de
  détours : isoler sous un carré (3) ». Et, sous le suivi, une ligne par exercice :
  détours, retours réussis, items par détour en moyenne. Le reste de la page parent
  physique (nu / habillé côte à côte) est l'étape 6.
- La réinitialisation complète remet déjà `routage_en_cours` à `null` (serveur.js).

## 8. Tests et vérification

- `test/routage.test.js` (le brief les nomme) : retour réussi, retour échoué, retour
  partiel, fermeture puis reprise (sérialiser, relire, continuer), jamais deux détours
  sur la même étape, geste maîtrisé sans détour, ARRONDI sans détour, critère qui exige
  une forme habillée.
- `test/physique.test.js` : le déroulé apprend « détour proposé » et « retenter ».
- Captures à 390 px, clair et sombre : la proposition de détour, le bandeau du détour,
  le critère atteint, les 8 items, le retour avec sa phrase, le bandeau de reprise,
  la page parent. Une fermeture réelle du navigateur au milieu d'un détour.
- **Arrêt** (brief) : Côme fait un cycle complet échec → atelier → retour.

## Hors périmètre

La porte mathématiques et E5 à E7 (étape 5), l'engin étendu et la page parent complète
(étape 6), le conflit de sauvegarde pendant la physique (consigné en tranche 10 : à
reprendre si un cas réel se présente).
