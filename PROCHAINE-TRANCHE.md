# Prochaine tranche

*La boîte aux lettres entre claude.ai (qui conçoit) et Claude Code sur le PC (qui construit). Écrit par claude.ai, recopié par Jérôme depuis le Projet. Règle : Claude Code le lit en premier à chaque séance ; il y trouve les réponses aux questions de son dernier journal, puis la tranche à faire ; ses bilans vont dans `journal/`, que claude.ai lit sur GitHub. Ce fichier est réécrit à chaque tranche ; son histoire est dans git.*

*Version du 16 décembre 2026, 20 h 15, après la fusion des PR #76 (M3, avec les tenons ramenés à 72 par Jérôme) et #77 (M4a), `main` à `42aba6c`. Lu par claude.ai : les journaux `2026-12-16-brique-m3.md` (sa question 5, ajoutée après coup) et `2026-12-16-brique-m4a.md`, le diff, et le jeu reconstruit à `main` : l'album réel de La boîte noire sur téléphone (`#ocean-ile-boite`), et les briques `boite9`, `racine9`, `recette9`, `robot11` (`#brique-<etape>`).*

## 0. Ce que claude.ai a vu

**Les seize cartes sont belles.** Le cran 3 tient sa promesse : deux couleurs, un seul sujet, les nombres utiles ; la courbe de freinage avec son point creux à 130, les familles de nombres en bandes, l'aller-retour de recette9 en trois flèches, les deux ronds de robot11. Les sept décisions sans brief sont bonnes ; la 3 (garder « x² », « ∀ », « ℕ » comme noms de ce qui est dessiné) et la 4 (point mesuré plein, prévision creuse) deviennent la règle, je les porte dans le moule.

**L'album de La boîte noire est trop long**, comme tu le signales : 6 400 pixels sur un téléphone, huit écrans, trente-trois briques pour neuf cartes, « Le portrait de la machine » six fois. Ce n'est pas l'arbre qu'il faut (six filles côte à côte ne tiennent pas sur 390 points), c'est **la rangée repliée** : § 1, réponse 3, et § 2.1.

**Un défaut vu sur `recette9`** : le tenon du haut dit « Taux d'évolution, coefficient multiplicateur, évolution réciproque », en minuscule, parce que le nom de la notion n'a pas de « : ». Un nom de tenon ne doit pas dépasser une trentaine de signes : § 2.2.

## 1. Les réponses aux questions en attente

Du journal `2026-12-16-brique-m4a.md` :

1. **Les seize cartes** : claude.ai les a regardées (quatre de près, l'album pour les neuf de La boîte noire) et n'a rien à corriger. Jérôme les valide sur son PC quand il veut ; d'ici là elles restent gelées, et **elles ne partent pas en ligne**.
2. **Les neuf règles trop longues** : on ne les raccourcit pas (gelées, et elles sont justes). La limite du moule devient **330 signes pour toute carte nouvelle, et au plus 410 pour une carte existante**, l'essai listant nommément celles qui dépassent 330, comme tu l'as fait ; si une carte dépasse 410 (aucune aujourd'hui), elle se raccourcit. Je corrige le § 3 du moule.
3. **L'album trop long : ni une rangée par lignée telle quelle, ni l'arbre. La rangée se replie.** Dans l'album, une rangée montre **sa brique de tête entière** et, dessous, **ses ancêtres repliés : une tranche par brique**, de la hauteur de la tranche du haut (90 unités sur 1 127), à la couleur de l'île, avec son tenon et son titre écrit à droite, empilées comme des briques vues par la tranche. Toucher la tête (ou une tranche) **déplie** la rangée : les briques entières, emboîtées, comme aujourd'hui ; toucher de nouveau la replie. Une seule rangée dépliée à la fois. La brique fraîchement gagnée arrive dans une rangée dépliée, descend et s'emboîte (M3, décision 6), puis la rangée reste dépliée jusqu'à ce que l'enfant la replie ou quitte l'album. Les silhouettes et les « à gagner » se replient comme les autres (une tranche grise, ou pâle avec le titre) ; le talon en bout de rangée reste une tranche grise au-dessus de la tête. Sous `prefers-reduced-motion`, le dépliage est instantané. La règle « une rangée par lignée, l'ancêtre répété » ne change pas : replié, ça ne coûte plus rien. La démonstration `#brique-boite1` montre une rangée repliée et une dépliée.
4. **Blender** : d'accord, rien pour M4a. Pour M4b, liste les candidats au journal, sans rien faire ; ta règle est la bonne (un volume ou une matière que le trait ne dit pas, ou quelque chose qui se manipule) et l'œil qui accommode en est un.
5. **Le niveau scolaire paramétrable** (M3, question 5) : **A, tout de suite, dans M4b** : un réglage sur la page du parent, par enfant, « En tête des cartes : la classe · le cycle · les deux · rien », clé `enTeteDesCartes` dans la progression (ajoutée, jamais renommée), valeur par défaut « la classe » (ce que M4a affiche), lue par `Brique.svelte` ; la planche d'impression suit le même réglage. **B** (corriger le niveau d'une notion depuis la page du parent) : non, pas par une table côté serveur ; le niveau d'une notion est dans les sources de la carte des notions, et c'est là qu'il se corrige, par une tranche, quand Jérôme en signale un ; je lui proposerai une liste à cocher dans le Projet plutôt qu'un écran. **C** (le niveau selon la classe de l'enfant) : avec les programmes de 2026, plus tard.

## 2. La tranche : M4b, la rangée repliée, puis le lot 2 (branche `brique-m4b`, partie de `main`)

Deux morceaux, dans cet ordre, pour que La boîte noire soit regardable sur un téléphone avant d'ajouter des briques ailleurs. Le lot 5 (huit cartes) sera M4c, la prochaine version de ce fichier.

### 2.1 La rangée repliée (réponse 3)

- `RangeesDeBriques.svelte` : chaque rangée a un état `depliee` ; repliée par défaut ; la tête entière (la taille de l'album d'aujourd'hui), les autres en **tranches** : un composant `TrancheDeBrique.svelte` (ou une variante de `Brique.svelte` avec `taille: "tranche"`), qui dessine la tranche du haut seule, son tenon (ou son creux pour un talon), le titre à droite, les étoiles pleines ou vides à droite du titre ; même largeur que la tête pour que les tenons s'alignent. Un bouton « Déplier la rangée » / « Replier » (accessible : le titre de la tête est le bouton, `aria-expanded`).
- Le dépliage : les tranches deviennent des briques (une transition de hauteur de 300 ms, rien d'autre ne bouge) ; replié : l'inverse. `prefers-reduced-motion` : d'un coup.
- L'emboîtement de la brique fraîche : la rangée se déplie d'abord, puis la descente et la vibration comme en M3.
- L'album fictif de la démonstration : deux rangées dépliées, les autres repliées.
- Essais : `brique.test.js` (l'état par défaut, une seule rangée dépliée) ; `brique.py` : l'album de La boîte noire **tient en moins de quatre écrans de téléphone** (hauteur de page < 3 400 px à 390 × 844), le dépliage au doigt et au clavier, la rangée reste dépliée après l'emboîtement, les tranches ont le contraste et aucun titre n'est coupé (plus petit s'il faut, jamais coupé).

### 2.2 Le nom court des tenons

Dans les notions (`src/notions/…`, la source de la carte des notions), une clé facultative **`court`** (ajoutée, jamais renommée) : le nom qu'écrit un tenon quand le nom coupé au « : » dépasse **32 signes**. `nomCourt(notion)` la prend d'abord. Un essai de `brique.test.js` liste toutes les notions qui ont une carte et dont le nom court dépasse 32 signes sans `court` ; dans cette tranche, donne un `court` à celles des lots 1, 2, 3 et 5 (au moins : « Taux d'évolution » pour la notion de recette9, « Les fonctions carré et inverse » tient). Rien d'autre ne change dans les notions.

### 2.3 Le lot 2 : neuf cartes de physique au moule de la brique

Les cartes de niveau « L » de `lycee-2.js` : `tambour2`, `tambour3`, `tambour4`, `tambour5`, `tambour7`, `rayon9`, `rayon10`, `rayon11`, `rayon14` (les deux cartes du collège du tambour ne bougent pas). Mêmes règles que M4a, mot pour mot (`PROCHAINE-TRANCHE.md` du 16/12, 19 h 30, § 2.1, qui est dans git) : `moule: "brique"`, le résumé et l'adresse du § 2.4 ci-dessous recopiés tels quels, le dessin au cran 3 (le sujet gardé, le trait changé ; les décisions 3 et 4 de M4a sont la règle), aucune image, l'en-tête « Lycée · seconde ». `formule` pour deux cartes seulement : `tambour2` (`f = \frac{1}{T}`) et `rayon9` (`n_1 \sin i_1 = n_2 \sin i_2`). Ces îles restent mêlées (elles ont des cartes du collège) : leurs briques non gagnées montrent leur dos, c'est la règle de M3.

Les essais : ceux de M4a étendus aux neuf (la boucle de `brique.py` sur les vingt-cinq briques, le contraste des deux faces, débordements, tenons et creux) ; la planche A6 de chaque île mêlée ne sort que ses briques ; `revision.py` et `revision_hors_ligne.py` toujours verts. Les captures : recto et verso des neuf en grand, l'album de La boîte noire replié et déplié, l'album du Tambour (mêlé). **Regarde-les toutes avant d'écrire le journal.**

Au journal, en plus : la liste Blender du lot 2 (réponse 4), et les candidats du § 2.2 qui restent sans `court`.

`npm test` vert, journal `2026-12-16-brique-m4b.md` (ou daté du lendemain), PR, pas de mise en ligne. Supprime `brique-m4a` après sa fusion.

### 2.4 Les résumés et les adresses du lot 2 (M4b) et du lot 5 (M4c)

Les neuf premiers sont M4b ; les huit suivants (`tresor7` à `python12`) attendent M4c, mais la source peut les recevoir dès maintenant, sans `moule: "brique"`.

- **`tambour2` · Le tic-tac**
  - résumé : Un signal périodique répète un motif. Sa période T : la durée du motif ; sa fréquence f = 1/T, en hertz : les motifs par seconde. Plus f monte, plus c'est aigu.
  - adresse : Le courant de la prise alterne à 50 Hz, période 20 ms. Le processeur d'un téléphone bat à 3 GHz : trois milliards de motifs par seconde.
- **`tambour3` · Le coup de pistolet**
  - résumé : Le son voyage à environ 340 m/s dans l'air. Deux micros, un bruit sec, le retard entre les deux : v = d ÷ Δt. La lumière, elle, arrive tout de suite.
  - adresse : Le capteur de recul d'une voiture envoie un ultrason et chronomètre l'écho : à 340 m/s, six millièmes de seconde aller-retour font un mètre.
- **`tambour4` · Le mur du bruit**
  - résumé : Le décibel compte les zéros : + 10 dB, dix fois plus de puissance ; + 30 dB, mille fois. Deux sources identiques : + 3 dB seulement. 0 dB, le plus faible son.
  - adresse : Au travail, en France, dès 80 dB sur huit heures l'employeur fournit des protections ; à 85, les porter devient obligatoire (à vérifier).
- **`tambour5` · La même note, deux voix**
  - résumé : Même note, même fondamentale, donc même hauteur. Ce qui change d'un instrument à l'autre, c'est le timbre : le dosage des harmoniques, que le spectre dessine.
  - adresse : Shazam reconnaît une chanson à son spectre : les pics d'harmoniques de quelques secondes, comparés à ceux de sa base. Une empreinte sonore.
- **`tambour7` · Ce que l'oreille n'entend pas**
  - résumé : L'oreille entend de 20 Hz à 20 kHz, et le plafond baisse avec l'âge. En dessous, les infrasons ; au-dessus, les ultrasons : chien, chauve-souris, échographie.
  - adresse : L'échographie d'un bébé avant sa naissance : des ultrasons de plusieurs mégahertz, renvoyés en écho, dessinent une image sans rien ouvrir.
- **`rayon9` · La loi du verre**
  - résumé : De l'air au verre, la lumière se rapproche de la normale : n₁ sin i₁ = n₂ sin i₂, l'indice de chaque milieu, l'angle avec la normale. La paille cassée, mesurée.
  - adresse : Chaque lentille d'un objectif photo dévie la lumière selon cette loi ; le logiciel du fabricant empile les surfaces jusqu'à l'image nette.
- **`rayon10` · Le rayon prisonnier**
  - résumé : Du verre vers l'air, au-delà d'un angle limite, rien ne sort : tout est réfléchi. La fibre optique en vit : le rayon rebondit dans le fil sur des kilomètres.
  - adresse : Les câbles sous-marins qui portent Internet entre les continents sont des fibres : la lumière y rebondit sur des milliers de kilomètres.
- **`rayon11` · Le code-barres des étoiles**
  - résumé : La lumière d'une étoile, étalée par un prisme, est striée de raies noires : chaque élément absorbe ses couleurs. Lire les raies, c'est lire l'étoile.
  - adresse : Le télescope James Webb lit l'atmosphère des exoplanètes dans les raies de la lumière de leur étoile qui la traverse : eau, CO₂, méthane.
- **`rayon14` · L'œil, un appareil photo**
  - résumé : Le cristallin est une lentille, la pupille un diaphragme, la rétine un écran où l'image se forme à l'envers. Pour voir net de près, le cristallin accommode.
  - adresse : La chirurgie de la myopie au laser rabote la cornée de quelques dizaines de micromètres, pour ramener l'image exactement sur la rétine.
- **`tresor7` · Les rails**
  - résumé : Deux vecteurs sont colinéaires quand l'un est un multiple de l'autre. Un calcul le dit, le déterminant : xy′ − x′y = 0. Parallèles, alignés : même test.
  - adresse : Un GPS teste avec ce déterminant si un point est sur une route : zéro, il est dessus ; sinon, le signe dit de quel côté il se trouve.
- **`tresor11` · La flèche étirée**
  - résumé : Multiplier un vecteur par un nombre multiplie ses deux coordonnées ; −1 le retourne. Sa longueur, la norme, sort de Pythagore : √(3² + 2²) = √13.
  - adresse : Dans un jeu vidéo, la vitesse du personnage est un vecteur : « courir » le multiplie par 2, et sa norme est ce que le compteur affiche.
- **`tresor12` · La droite en trois nombres**
  - résumé : Toute droite a une équation ax + by + c = 0 : un point est dessus quand l'égalité tient, et (−b ; a) la dirige. Pas unique ; la verticale a la sienne.
  - adresse : Quand un logiciel recadre une image, chaque bord du cadre est une équation ax + by + c = 0, et son signe dit de quel côté est chaque pixel.
- **`compas12` · L'ombre au pied du mur**
  - résumé : Le projeté orthogonal de A sur la droite d est le pied H de la perpendiculaire : le point de d le plus proche de A. La distance de A à d, c'est AH.
  - adresse : L'appli de randonnée mesure ton écart au sentier en projetant ta position sur le tracé : la distance au sentier, c'est AH.
- **`des11` · Ou bien, et aussi**
  - résumé : « A ou B », la réunion ; « A et B », l'intersection. P(A ∪ B) = P(A) + P(B) − P(A ∩ B) : on retire ce qu'on a compté deux fois. Le contraire de A : 1 − P(A).
  - adresse : Un avion à deux moteurs : la panne des deux, c'est P(A ∩ B), minuscule ; « au moins un moteur qui tourne », son contraire, 1 − P(A ∩ B).
- **`sondage9` · Cent pièces, cent résultats**
  - résumé : D'un échantillon à l'autre, la fréquence change : la fluctuation. Plus l'échantillon est grand, moins elle s'écarte de p : au plus 1/√n, dans 95 % des cas.
  - adresse : Un sondage sur 1 000 personnes est donné « à 3 points près » : 1/√1 000 ≈ 0,03. Diviser l'erreur par deux demande quatre fois plus de gens.
- **`python7` · La liste**
  - résumé : Une liste range plusieurs valeurs dans une seule variable ; chaque élément a un indice, à partir de 0 ; len() compte, for parcourt, append() ajoute au bout.
  - adresse : Une liste de lecture est une liste : la chanson d'indice 0 démarre, « suivante » passe à l'indice d'après, l'ajout arrive au bout.
- **`python12` · Le dé dans la machine**
  - résumé : randint(1, 6) imite un dé ; une boucle en lance mille, un compteur garde les six. Le résultat bouge autour de 167 : la fluctuation. Mille gestes, une boucle.
  - adresse : La météo à dix jours : des milliers de simulations lancées avec de petits hasards au départ ; « 70 % de pluie » compte celles où il pleut.
## 3. Ce qui attend la décision de Jérôme

- **Valider les seize cartes de M4a** sur le PC (`http://localhost:5173/#brique-<etape>`, ou les captures d'`essais/vues/`). Rien ne part en ligne avant.
- **Les images sourcées** du lot 1 (la liste du 16/12, 19 h 30, § 3 : dix propositions, toutes « à vérifier ») : à choisir d'un tap ; elles entreront avec le registre des crédits dans une tranche V2-G.
- **Blender** : la liste du lot 2 arrivera avec le journal de M4b ; l'œil qui accommode est le premier candidat.
- **Le niveau d'une notion à corriger** (réponse 5, B) : si tu en vois un faux en relisant les cartes, dis-le à claude.ai, qui tiendra la liste dans le Projet pour une tranche.
- **H2** (l'installation et l'icône du site installable) : avant la prochaine mise en ligne, sur une branche à part ; Jérôme dit quand.
- **La mise en ligne de `main`** : dans plusieurs jours, depuis le serveur, à sa demande (`UN-SEUL-DEPOT.md`) ; pas avant la validation des cartes de M4a et la rangée repliée.
- **A5** : une révision réussie allume-t-elle la route ? (`REVISION.md` § 7, décision 2.)
- **Après M4c** : V2-D (un seul monde) ou la maquette d'« Aujourd'hui » (V2-C) ? L'ordre du plan dit D d'abord ; claude.ai préparera la maquette de C pendant que Claude Code fait D.

## 4. À la fin

Le bilan dans `journal/`, un commit, la PR ouverte, et dans le journal une rubrique « Questions à Jérôme » : claude.ai y répondra dans la prochaine version de ce fichier, qui portera M4c.
