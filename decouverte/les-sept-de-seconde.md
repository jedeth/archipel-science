# Semaine 2 : les sept étapes de seconde — valider en jouant

La découverte, phase 1 (`CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md`, § 5) : une île par semaine, jouée
par Côme, validée par Jérôme. La première semaine est La boîte noire (`la-boite-noire.md`). Après elle,
aucune île n'est entièrement de seconde : les quinze autres étapes de seconde sont réparties sur dix
îles. Le 12/12/2026, Jérôme a choisi pour la semaine 2 **les sept étapes de maths de seconde**
ajoutées à d'anciennes îles le 09/12, plutôt que le lot 5 ou une île du collège entière.

Cette semaine commence quand Côme a fini La boîte noire et que Jérôme a rempli sa grille. Ce fichier
est sa liste de ce qui reste « à vérifier » : Claude Code la prépare et la tient à jour, et on la
relit en fin de semaine.

## 1. Où en sont les sept étapes

- **Sept étapes du lycée**, chacune la dernière ou l'avant-dernière d'une île du primaire et du
  collège. Toutes en atelier, dans trois mondes : les réels, la balance, la logique. Elles sont déjà
  en ligne (le build du 12/12 les contient).
- **Sept cartes** : toutes sont validables (`npm run registre`), aucune n'est validée.
- **Côme n'y a pas encore joué.**

| Séance | Étape | Île | Carte | Monde | Ce que l'enfant y fait |
|---|---|---|---|---|---|
| 1 | zero8 | Sous zéro | Entre deux crochets | réels | écrire et lire un intervalle ; [−2 ; 3[ n'a pas de plus grand nombre |
| 1 | zero9 | Sous zéro | La distance, sans le signe | réels | la valeur absolue comme distance ; \|x − 5\| ≤ 2 devient [3 ; 7] |
| 1 | racine9 | Le côté du carré | Un tiers n'a pas de virgule | réels | quand 1/q s'arrête ; ranger un nombre dans ℕ, ℤ, 𝔻, ℚ, ℝ |
| 2 | recette9 | La même recette | Le chemin du retour | réels | taux d'évolution, évolution réciproque, hausses successives |
| 2 | balance8 | La balance | Deux solutions, une ou zéro | balance | x² = a : deux solutions, une ou aucune |
| 3 | robot11 | Le robot | Dedans ou dehors | logique | ensembles : appartenir, ∩, ∪, complémentaire |
| 3 | robot12 | Le robot | Pour tous, ou pour un seul | logique | ∀ et ∃ ; un contre-exemple démolit un « pour tout » |

## 2. Comment Côme joue

Comme pour La boîte noire (`la-boite-noire.md`, § 2) : depuis l'appli de la famille, connecté avec
son compte, par la porte « Explorer ». Pas depuis l'APK. Deux différences :

- **Les étapes sont sur cinq îles.** Rien n'est verrouillé sur la carte : Côme touche directement
  l'étape (par exemple l'étape 8 de « Sous zéro »), sans faire les précédentes, qui sont du primaire
  et du collège.
- **Le rythme** (accepté par Jérôme le 12/12) : trois séances, dans l'ordre du tableau. La
  première réunit les nombres (zero9 se sert des intervalles de zero8), la deuxième les calculs
  (balance8 se sert de √), la troisième la logique. Sept étapes de 10 à 15 minutes : trois, deux,
  puis deux par séance, en plus des séances de « Ma séance » du pilote.

## 3. Ce que la relecture de Claude a vérifié (12/12)

- **Tous les calculs** des sept fiches et des sept cartes ont été refaits. Ils sont justes :
  - les cinq entiers de [−2 ; 3[ ;
  - \|−3 − 4\| = 7, et \|x + 5\| ≤ 2 donne [−7 ; −3] ;
  - 1/7 = 0,142857… (le dixième chiffre est 8), 1/8 = 0,125, et six q de 1 à 12 dont la division
    s'arrête ;
  - 80 € + 25 % puis − 20 % ; + 30 % de 50 à 65 € ; 1,1³ = 1,331 ; 1,2⁴ = 2,07 et − 52 % au retour
    (la phrase de Daft Punk) ; la règle de 72 ;
  - 1,414213562² ≈ 1,999999999 ; 88 ÷ 9,8 ≈ 9, donc environ 3 s ; trois tours de la moyenne pour √2 ;
  - 12 + 9 − 5 = 16, 15 + 11 − 6 = 20, et les sept nombres de 1 à 20 ni pairs ni multiples de 3 ;
  - 40² + 40 + 41 = 1 681 = 41 × 41, et 56 = 7 × 8.
- **Chaque défi d'atelier peut être réussi** : la valeur attendue tombe sur un cran de la glissière
  (−2, 3 et 7, une remise de 20 %, les six q, −3 et 3, les cinq élèves 2, 4, 9, 14 et 19, les
  contre-exemples 2, 6 et 10).
- **Les sept étapes se jouent de bout en bout** : le script d'essai
  (`essais/jouer_moule.py zero8 zero9 recette9 racine9 balance8 robot11 robot12`) les a jouées dans
  Chromium le 12/12. Aucune étape fautive, aucune erreur de page. Sur les photos
  (`jeu-physique/essais/vues/moule-<étape>-*.png`), chaque compteur dit ce que dit le texte.
- **La scène des trois mondes est gelée** depuis le 12/12, comme celle des fonctions
  (`REGISTRE-ET-JOURNAL.md`, « La scène d'un atelier »). Leurs compteurs n'ont ni hasard ni horloge,
  et leur curseur va par crans. Le gel de la balance vaut aussi pour balance3 à balance7.

## 4. Ce que la relecture a trouvé, et ce qui est corrigé

**Corrigé le 12/12**, sur la réponse de Jérôme (« 1 à 13 ok, rythme ok »), sur la branche
`decouverte-semaine-2` (l'ancienne `apres-boite-noire`), tel que proposé ci-dessous, mot pour mot. Les cartes sont refabriquées ; un
essai vérifie désormais qu'aucune des sept pastilles ne dit « à vérifier ». Les trois suites passent
(4 275 essais), et les sept étapes ont été rejouées par le script dans Chromium, sans faute.
**Pas encore en ligne** : la correction partira avec la PR de la branche.

Ce qui suit est la relecture telle qu'elle a été proposée. Les mentions « (à vérifier) »
s'affichaient telles quelles dans le jeu : Côme les aurait lues dans cinq pastilles sur sept. Le lot
5 a posé la règle : une anecdote est recoupée sur des sources avant d'entrer.

### 4.1 Dans le fond : à trancher avant de valider la carte

1. **zero8, la règle.** « ]−∞ ; 0[ [est l'ensemble] des négatifs. » En France, 0 est à la fois
   positif et négatif : ]−∞ ; 0[ est l'ensemble des nombres **strictement** négatifs. Proposition :
   « … [0 ; +∞[ est l'ensemble des nombres positifs ou nuls, ]−∞ ; 0[ celui des nombres strictement
   négatifs. »
2. **robot12, la phrase.** « Chuck Norris a compté jusqu'à l'infini, deux fois. » n'est pas un
   « il existe » : c'est une phrase sur un homme nommé. Sur une carte de logique, la nuance compte.
   Proposition : « « Quelqu'un a compté jusqu'à l'infini : Chuck Norris, deux fois. » C'est un « il
   existe » : un seul exemple suffit, encore faut-il qu'il soit vrai. « Tous les nombres pairs sont
   divisibles par 4 » est un « pour tout » : le 6 le démolit tout seul, sans avoir compté jusqu'à
   l'infini. »
3. **robot11, la phrase.** « Mon cousin la réunion prend tout le monde ; il ne sait pas dire non. »
   La carte montre le contraire : quatre élèves restent dehors. Proposition, qui dit en plus que le
   « ou » est inclusif : « Mon cousin la réunion est moins difficile : le foot ou la musique, et il
   prend même ceux qui font les deux. »
4. **racine9, le premier défi.** Il attend six valeurs de q, dont 1. Le pari annonce « 2, 4, 5, 8,
   10… » et le texte de réussite dit « six nombres faits seulement de 2 et de 5 », alors que 1 n'en
   contient aucun. Côme risque de chercher le sixième. Proposition pour le texte de réussite :
   « Oui : 1, 2, 4, 5, 8 et 10. 1/1 = 1 s'arrête tout de suite, et les cinq autres ne sont faits que
   de 2 et de 5. Avec 3, 6, 7, 9, 11 ou 12, un reste revient et les chiffres tournent sans fin. »

### 4.2 Hors du fond : des corrections libres

5. **zero8, pastille, « fixée par Bourbaki en 1939 (date à vérifier) ».** Bourbaki est bien à
   l'origine de ]a ; b[ ; l'année ne se trouve dans aucune source consultée. Proposition, sans
   année douteuse : « Les crochets tournés vers l'extérieur, ]0 ; 1[, viennent de Bourbaki, un
   mathématicien qui n'a jamais existé : un groupe de Français, fondé en 1934. Ailleurs, on écrit
   (0, 1). »
6. **zero9, pastille, Weierstrass et Argand (à vérifier).** Les deux barres sont dans un texte de
   Weierstrass daté de 1841, mais imprimé en 1894 seulement (un article de 2020 doute même qu'il
   n'ait pas été retouché). Argand dit « module » dès son essai de 1806 : c'est confirmé.
   Proposition : « 1841 : Weierstrass écrit \|x\| avec deux barres, dans un texte imprimé en 1894
   seulement. Argand appelait déjà « module » la distance au zéro, en 1806, pour les nombres
   complexes. »
7. **recette9, pastille, le signe % « au XVIIᵉ siècle (à vérifier) ».** Il naît plus tôt : un
   manuscrit italien des années 1420-1430 abrège « per cento » en « p cº ». La barre oblique
   n'arrive qu'au XIXᵉ siècle. Proposition : « 1202 : Fibonacci, dans le Liber abaci, enseigne les
   intérêts aux marchands de Pise. Le signe % naît au XVᵉ siècle de « p cº », l'abréviation italienne
   de « per cento ». »
8. **racine9, pastille, « ℕ, ℤ, ℚ, ℝ viennent de Dedekind et de Peano, 1895 (à vérifier) ».** C'est
   faux en partie : Dedekind note N les entiers en 1888 (et R les rationnels en 1872) ; Z et Q
   viennent de Bourbaki, d'après l'allemand *Zahl* et *Quotient*. Proposition : « 1872 : Dedekind
   définit les réels par des coupures, et la droite n'a plus de trou. Il note N les entiers en 1888 ;
   Z et Q, de l'allemand Zahl et Quotient, viennent de Bourbaki. »
9. **balance8, pastille et « à refaire », Babylone.** On ignore comment les scribes ont trouvé la
   valeur de YBC 7289 : la « méthode de la moyenne » est une reconstruction moderne. Proposition :
   « Vers 1800 av. J.-C., la tablette babylonienne YBC 7289 donne √2 avec six décimales justes.
   Comment ? On l'ignore : la « méthode de la moyenne » qu'on lui prête est une hypothèse. » Et, dans
   « à refaire », « comme à Babylone » devient « par la méthode qu'on prête à Babylone ».
10. **robot12, pastille (à vérifier).** Tout est confirmé : Frege 1879, ∃ chez Peano en 1897, ∀ chez
    Gentzen en 1935. Proposition : retirer « (à vérifier) ».
11. **balance8, le pont** (et la lanterne de `parcours/seconde-maths.js`, qui doit dire mot pour mot
    la même phrase). « t² = 2 × 44 ÷ 9,8, donc t = 3 s » : 88 ÷ 9,8 ≈ 8,98. Le défi dit bien
    « environ ». Proposition : « donc t ≈ 3 s ».
12. **robot12, « à refaire ».** Démolir « on fait toujours au moins 3 » demande un double 1, et
    prouver « un lancer fait 12 » un double 6 : une chance sur 36 chacun, soit 36 lancers en moyenne
    pour chaque phrase. Proposition : « au moins 4 » (démoli par 1-1, 1-2 ou 2-1, une chance sur 12)
    et « un lancer qui fait 11 » (une chance sur 18).
13. **zero8, deuxième geste, la description du dessin.** Elle dit « la droite de −5 à 5 », mais avec
    [18 ; 22] la droite va de 15 à 25. Proposition : « La droite des nombres et un intervalle. »

**Vérifié et laissé tel quel :**
- Fibonacci et le Liber abaci, 1202 (recette9) ; Dedekind et ses coupures, 1872 (racine9) ;
- YBC 7289, six décimales justes (balance8) ;
- Venn 1880, Euler et ses *Lettres à une princesse d'Allemagne*, 1768, Cantor 1874 (robot11) ;
- Euler et n² + n + 41, 1772 (robot12) ;
- la zone froide du réfrigérateur, de 0 à 4 °C (zero8).

Sources consultées : les tables de Jeff Miller sur MacTutor (symboles de la théorie des nombres, de
la théorie des ensembles et de la logique) ; Wikipédia (*YBC 7289*, *Percent sign*, *Interval*) ;
l'article de 2020 sur le texte de Weierstrass de 1841 (*Archive for History of Exact Sciences*).

## 5. Pendant que Côme joue : ce que Jérôme note

Une ligne par étape, après la séance. C'est ce qui décide la validation.

| Étape | Jouée le | Accroche comprise ? | Pari | Défis du premier coup | Où il a buté | Faux, obscur ou ennuyeux | Validée ? |
|---|---|---|---|---|---|---|---|
| zero8 | | | | /3 | | | |
| zero9 | | | | /3 | | | |
| racine9 | | | | /3 | | | |
| recette9 | | | | /3 | | | |
| balance8 | | | | /3 | | | |
| robot11 | | | | /3 | | | |
| robot12 | | | | /3 | | | |

Un pari raté n'est pas un défaut : il est fait pour surprendre. Un défaut, c'est une accroche qu'il ne
comprend pas, un défi qu'il réussit sans comprendre, ou une phrase qu'il juge fausse. À regarder en
particulier : s'il trouve q = 1 seul au premier défi de racine9 (point 4) ; s'il lit le « ou » de
robot11 comme un « ou bien ».

## 6. Valider une carte

Comme pour La boîte noire (`la-boite-noire.md`, § 6) :

```
npm run registre -- voir zero8       # montre le fond, tel qu'il sera gelé
npm run registre -- valider zero8    # l'écrit au registre, à la date du jour
```

Avec la scène des ateliers, une carte ajoute de 210 à 370 lignes au registre
(`src/registre/cartes-validees.json`). Le diff se relit, puis il est commité.

## 7. Suivi

- 12/12 : Jérôme choisit les sept étapes de seconde pour la semaine 2. Relecture de Claude faite
  (§ 3 et § 4) : quatre points dans le fond, neuf hors du fond, rien de corrigé. Les réels, la
  balance et la logique sont gelés dans le registre (branche locale `apres-boite-noire`, essais au
  vert). En attente : la réponse de Jérôme aux treize points et au rythme, puis la fin de la
  semaine de La boîte noire.
- 12/12, ensuite : Jérôme accepte les treize points et le rythme (« 1 à 13 ok, rythme ok ») ;
  corrections faites le même jour (§ 4), essais au vert, étapes rejouées. Pas encore en ligne :
  elles partiront avec la PR de la branche, quand Jérôme la demandera. La semaine commence
  quand Côme a fini La boîte noire.
- 12/12 : sur la demande de Jérôme, la branche devient `decouverte-semaine-2`, poussée, et sa PR est
  ouverte. Reste la fusion (Jérôme), puis la mise en ligne.
- 12/12 : Jérôme fusionne la PR (#60, `55eff86`).
- 13/12 : sur la demande de Jérôme, **les sept étapes sont en ligne** (build du jeu ; rejouées dans
  Chrome sur le jeu construit, aucune fautive). Côme peut les jouer quand il a fini La boîte noire.
