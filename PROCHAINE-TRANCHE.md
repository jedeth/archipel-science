# Prochaine tranche

*La boîte aux lettres entre claude.ai (qui conçoit) et Claude Code sur le PC (qui construit). Écrit par claude.ai, recopié par Jérôme depuis le Projet. Règle : Claude Code le lit en premier à chaque séance ; il y trouve les réponses aux questions de son dernier journal, puis la tranche à faire ; ses bilans vont dans `journal/`, que claude.ai lit sur GitHub. Ce fichier est réécrit à chaque tranche ; son histoire est dans git.*

*Version du 17 décembre 2026, 12 h 10, après la fusion de la PR #81 (M4d), `main` à `c7414b9`. Lu par claude.ai : le journal `2026-12-17-brique-m4d.md` et le contenu des quinze cartes qui restent.*

## 0. Où on en est

Quarante-cinq cartes de seconde sur soixante sont en briques. M4e finit la seconde : les quinze dernières (lots 6, 7, 8, 9). Après, toute la seconde est au nouveau moule, et la **première** (M5) peut commencer. En parallèle, claude.ai prépare la maquette d'« Aujourd'hui » (V2-C), comme convenu.

Une note sur les textes longs : le moule garde pour cible **160 signes le résumé, 140 l'adresse** pour une carte nouvelle. Les six de M4d qui dépassaient ont été gardés sur décision de Jérôme ; ceux de M4e visent la cible, et l'essai `RESUMES_LONGS_ADMIS` / `ADRESSES_LONGUES_ADMISES` liste nommément ce qui dépasse, sans grandir en silence.

## 1. Les réponses aux questions en attente

Du journal `2026-12-17-brique-m4d.md` :

1. **Les douze cartes de M4d** : c'est à Jérôme de les valider sur son PC quand il veut. Gelées et hors ligne d'ici là. (Il a déjà validé les trente-trois de M4a-c.)
2. **M4e à lancer dès que claude.ai l'écrit** : oui, c'est ci-dessous.

## 2. La tranche : M4e, les quinze dernières cartes de la seconde (branche `brique-m4e`, partie de `main`)

Les étapes « L » des lots 6, 7, 8, 9. Mêmes règles que M4a à M4d **mot pour mot** : `moule: "brique"`, le résumé et l'adresse du § 2.2 recopiés tels quels, le dessin au cran 3 (le sujet gardé ; garder les symboles qui nomment ce qui est dessiné, point mesuré plein / prévision creuse), aucune image, l'en-tête « Lycée · seconde », les formules du § 2.2. Les îles restent **mêlées** (elles ont des cartes du collège) : leurs briques non gagnées montrent leur dos.

- **lot 6** (`lycee-6.js`, physique) : `chute11`, `chaud13`, `circuit12`, `circuit13`.
- **lot 7** (`lycee-7.js`, maths) : `balance10`, `balance11`, `geants10`, `sondage10`, `robot13`, `tresor13`.
- **lot 8** (`lycee-8.js`, physique-chimie) : `chute12`, `circuit14`, `tri13`, `carbone12`.
- **lot 9** (`lycee-9.js`, informatique) : `robot10`.

Les essais : ceux de M4d étendus aux soixante briques (la boucle de `brique.py`, les deux faces, débordements, tenons et creux, chaque carte en vignette) ; les noms courts des tenons et des talons des îles concernées (donne un `court` à ce que l'essai signale) ; la planche A6 ; `revision.py` et `revision_hors_ligne.py` verts. Les captures : recto, verso et vignette des quinze. **Regarde-les avant d'écrire le journal.** Au journal : la liste Blender du lot (`chute11` le vecteur vitesse sur la chronophotographie, et `carbone12` le schéma de Lewis en volume, sont les candidats), sans rien faire.

Note : après M4e, **La boîte noire reste la seule île entièrement en briques** (toutes ses cartes sont de seconde) ; les autres gardent leurs cartes de collège à l'ancien moule. On ne retire donc pas encore `CarteDeLOcean.svelte`.

`npm test` vert, journal `2026-12-17-brique-m4e.md`, PR, pas de mise en ligne. Supprime `brique-m4d` après sa fusion.

### 2.1 Le nom de notion sur les tranches, pour les îles de M4e

Rien de neuf à coder : la tranche prend déjà le nom court de la notion (M4d). Vérifie seulement, dans `brique.py`, que les albums de deux îles mêlées de M4e (La chute et Le circuit) affichent sur leurs tranches le nom de la notion, pas le titre de la carte.

### 2.2 Les résumés, adresses et formules

Chaque résumé ≤ 160 signes, chaque adresse ≤ 140. Ce qui est dit est admis au programme ; aucune référence inventée.

- **`chute11` · La flèche de la vitesse**
  - résumé : Le vecteur vitesse pointe dans le sens du mouvement ; sa longueur est la valeur de la vitesse. Sur une chronophotographie, on le trace d'un point au suivant.
  - adresse : Le pilote d'un drone compare à chaque instant le vecteur vitesse voulu et le vecteur réel, et incline les hélices pour corriger l'écart.
- **`chaud13` · Le prix du glaçon**
  - résumé : Changer d'état coûte de l'énergie sans changer la température : Q = m × L. Fondre un gramme de glace demande 334 J, pris à ce qui est autour.
  - adresse : Un glaçon refroidit un verre surtout en fondant : il vole à la boisson 334 J par gramme, bien plus qu'en se réchauffant d'un degré.
  - formule : `Q = m \times L`
- **`circuit12` · Ce qui entre ressort**
  - résumé : Loi des nœuds : à un carrefour, l'intensité qui arrive égale celle qui repart. Loi des mailles : sur une boucle, les tensions se compensent. Rien ne se perd.
  - adresse : Une multiprise partage le courant entre ses prises selon la loi des nœuds ; trop d'appareils, trop d'intensité dans le fil, le disjoncteur coupe.
- **`circuit13` · La carte d'identité du dipôle**
  - résumé : La caractéristique d'un dipôle est la courbe de l'intensité I selon la tension U. Une résistance donne une droite, U = R × I, la loi d'Ohm ; une diode, une courbe.
  - adresse : Le chargeur d'un téléphone suit la caractéristique de la batterie pour savoir quand ralentir : la courbe change à mesure qu'elle se remplit.
  - formule : `U = R \times I`
- **`balance10` · Changer de vedette**
  - résumé : Isoler une lettre, c'est la laisser seule d'un côté du signe égal, en faisant la même chose des deux côtés. De U = R × I, diviser par R donne I = U ÷ R.
  - adresse : Un tableur qui calcule la mensualité d'un prêt isole l'inconnue dans la formule ; tu changes le taux, il en déduit le reste.
- **`balance11` · Le sens qui se retourne**
  - résumé : On garde le sens d'une inégalité en ajoutant un nombre, ou en multipliant par un nombre positif. Par un nombre négatif, le sens se retourne : −2 × 2 > −2 × 5.
  - adresse : Un solveur d'inéquations, dans un logiciel de calcul, applique cette règle : multiplier les deux côtés par un négatif retourne le signe, sinon le résultat est faux.
- **`geants10` · Les chiffres qui comptent**
  - résumé : Les chiffres significatifs sont ceux écrits à partir du premier non nul : 0,0734 en a trois. Un résultat n'est pas plus précis que la moins précise des mesures.
  - adresse : Une balance de cuisine donne trois chiffres ; annoncer un gâteau à 253,7 g après l'avoir pesé à 254 g invente une précision qu'elle n'a pas.
- **`sondage10` · Les notes qui pèsent plus**
  - résumé : Dans une moyenne pondérée, chaque valeur compte autant de fois que son coefficient, et l'on divise par la somme des coefficients : (2×16 + 10 + 7) ÷ 4 = 12,25.
  - adresse : La note du bac est une moyenne pondérée : chaque épreuve a son coefficient, et les matières à gros coefficient pèsent plus dans le total.
  - formule : `\bar{x} = \dfrac{\sum n_i x_i}{\sum n_i}`
- **`robot13` · Un cas, puis l'autre**
  - résumé : Pour prouver une propriété pour tous les entiers, on les range en cas qui n'oublient personne et on la prouve dans chacun : n(n+1) est pair, que n soit pair ou impair.
  - adresse : Un programme qui doit traiter toutes les entrées sans faute se teste de même : vide, négatif, zéro, très grand — on couvre les cas pour n'en oublier aucun.
- **`tresor13` · Le parallélogramme écrasé**
  - résumé : Le déterminant de u(a ; b) et v(c ; d) vaut ad − bc. Sa valeur absolue est l'aire du parallélogramme qu'ils tendent ; nul, les vecteurs sont colinéaires, écrasés.
  - adresse : Un logiciel de dessin calcule l'aire d'un triangle par un déterminant ; nul, les trois points sont alignés et il n'y a pas de triangle.
  - formule : `\det(\vec u, \vec v) = ad - bc`
- **`chute12` · Dix lâchers, dix temps**
  - résumé : Mesurer dix fois la même chose donne dix valeurs : la variabilité. La moyenne estime la valeur cherchée, l'écart-type dit la dispersion ; un histogramme la montre.
  - adresse : Une usine mesure sans cesse ses pièces et suit moyenne et écart-type : si la dispersion grandit, une machine se dérègle, on l'arrête avant le rebut.
- **`circuit14` · La courbe qui donne la température**
  - résumé : Un capteur change une grandeur en une autre, facile à mesurer : la résistance d'une thermistance baisse quand elle chauffe. On l'étalonne, puis on lit sa courbe.
  - adresse : Le thermomètre d'un four est une thermistance : l'électronique mesure sa résistance et lit sur la courbe d'étalonnage la température à afficher.
- **`tri13` · Allonger le sirop**
  - résumé : Diluer, c'est ajouter du solvant : le soluté ne change pas, le volume grandit, la concentration baisse d'autant. Dix fois plus de volume, dix fois moins concentré.
  - adresse : On boit un sirop une part pour sept d'eau ; un laboratoire dilue de même un échantillon trop concentré pour que l'appareil puisse le lire.
- **`carbone12` · Des points et des traits**
  - résumé : Le schéma de Lewis dessine les électrons de valence : un trait entre deux atomes est un doublet liant, deux électrons partagés ; un trait seul, un doublet non liant.
  - adresse : Un logiciel de chimie part du schéma de Lewis d'une molécule pour prévoir sa forme et comment elle se fixera sur sa cible, un médicament par exemple.
- **`robot10` · La recette nommée**
  - résumé : Une fonction est une recette nommée : def carre(c): l'écrit une fois, avec un paramètre ; carre(20) l'appelle autant qu'on veut. return rend un résultat réutilisable.
  - adresse : Chaque bouton d'une appli appelle une fonction écrite une fois — « envoyer », « payer » — réemployée partout, plutôt que recopiée à chaque écran.

## 3. En parallèle, côté claude.ai

Je prépare la **maquette d'« Aujourd'hui »** (V2-C, le fil unique de l'écran d'accueil de la V2 : ce que l'enfant voit en ouvrant l'appli — sa séance du jour, ses révisions dues, une découverte). Elle arrivera comme un canevas Design, pour qu'on en discute avant de la coder. Rien à faire pour Claude Code là-dessus.

## 4. Ce qui attend la décision de Jérôme

- **Valider les cartes** (M4d, puis M4e) sur le PC. Rien en ligne avant.
- **Après M4e** : la **première** (M5, au rythme des tranches P1 à P6 de `PREMIERE.md`), ou V2-D (un seul monde) ? Mon conseil tient : M5 pendant qu'on regarde la maquette d'« Aujourd'hui », puis V2-D.
- **Blender** : B3 (`Gravure.svelte`) — l'œil qui accommode, la fibre, et le noyau en grappe ; claude.ai écrit la tranche quand Jérôme le dit.
- **Les images sourcées** du lot 1, **A5** (la révision allume-t-elle la route ?), **H2** (l'icône du site installable), **la mise en ligne de `main`** : en file, à ta demande.

## 5. À la fin

Le bilan dans `journal/`, un commit, la PR ouverte, la rubrique « Questions à Jérôme ». **Et si la tranche a changé la structure du dépôt** (un dossier, un rôle de fichier, une brique d'architecture nouvelle), mets `ARCHITECTURE.md` à jour dans le même mouvement, comme tu tiens `HISTOIRE.md` : c'est le plan du dépôt, il doit rester juste. M4e ne change rien à la structure ; rien à y faire cette fois.
