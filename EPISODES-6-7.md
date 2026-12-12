# Épisodes 6a, 6b et 7 — fin de la zone « oscillateur harmonique »

Rédigé le 19 novembre 2026 par Claude, pour Jérôme, qui le lira hors ligne.
État : **proposition, à valider par Jérôme**. Ce document ne contient aucun code et n'en autorise aucun. Il complète `CADRAGE.md`, `EPISODE-6-PENDULE.md`, `PARCOURS-OSCILLATEUR.md`, `CARTE.md`, `LIGNE-CHIMIE-EAU.md` et `PASTILLES-ETYMOLOGIQUES.md`.

> **Note du 07/12/2026** : les épisodes 6a, 6b, 7a et 7b sont codés et en ligne (île « Le ressort ») ; les décisions listées ici n'ont pas toutes été tranchées par Jérôme. État d'ensemble : `ETAT-DE-LA-PLATEFORME.md`.


---

## Résumé en dix lignes

1. **6a, « L'horloge qui retarde »** : Richer à Cayenne (1672). Le joueur découvre que la masse ne compte pas, redresse $T^2$ en fonction de $L$, lit les deux triangles semblables, puis trouve $T = 2\pi\sqrt{L/g}$.
2. Dans 6a, **$g$ change d'origine** : admise dans l'épisode 1, elle devient calculée à partir d'une longueur lue et d'une durée lue. La fiche d'origine de $g$ se retourne devant le joueur.
3. Trouvaille de calcul : le pendule de 25 cm de l'épisode 2 avec 100 g équivaut à un ressort de 3,9 N/m. C'est presque exactement le ressort souple de l'épisode 2.
4. **Le chiffre de Richer est vérifié** : Newton écrit « 2′ 28″ par jour » (*Principia*, livre III, prop. XX), avec un pendule raccourci de « 1¼ ligne ». On trouve 0,17 % et 0,34 %. Avec la pesanteur d'aujourd'hui, on attendrait 128 s par jour, pas 148 : l'écart est à montrer.
5. **6b, « Le clou de Galilée »** : le passage est dans la troisième journée des *Discorsi* (1638). La bille remonte toujours jusqu'à la ligne CD. Le joueur trouve $m\,g\,h$ (un rectangle) et $v = \sqrt{2\,g\,h}$.
6. **7, « La liaison-ressort »** : H–Cl vu comme une bille sur un ressort. La raie infrarouge à 3,46 µm (Imes, 1919) donne une période de $1{,}16 \times 10^{-14}$ s et une raideur d'environ 500 N/m, 125 fois celle du ressort souple.
7. Effet isotopique : avec le même ressort et un hydrogène deux fois plus lourd (D–Cl), la raie passe à 4,78 µm. La loi de l'épisode 3a prévoit 4,90 µm, la masse réduite 4,83 µm. Le dernier écart vient de la liaison qui mollit quand on l'étire (Morse).
8. Accroche proposée pour 7 : Herschel et ses thermomètres au-delà du rouge (1800, l'année de la pile et de l'électrolyse). Carte : les raies doublées d'Imes et Loomis (1919–1920), c'est-à-dire les isotopes 35 et 37 du chlore. Le calcul redonne les 13 Å de Loomis.
9. Porte vers C4 : la vapeur d'eau a une raie de pliage (6,3 µm) qu'aucune molécule à deux atomes ne peut produire. Au niveau « prouver », le rapport O–H / O–D donne une masse de l'oxygène proche de 16, et pas de 8.
10. Restent à trancher : 17 décisions, regroupées en fin de document. Points non confirmés : l'aplatissement de 1/578 chez Huygens, et quelques dates secondaires, marquées « à vérifier ».

---

## 0. Méthode et conventions

- **Calculs** : tous les ordres de grandeur ont été calculés avec python3 le 19 novembre 2026. Les calculs du joueur ont été repassés au **Giac embarqué dans l'APK** (giac 1.9.0, lancé dans Node le même jour). Les sorties exactes sont citées en section 6 de chaque épisode.
- **Sources** : chaque affirmation historique ou étymologique porte sa source et son URL. Ce qui n'a pas pu être confirmé est marqué **à vérifier**.
- **Vocabulaire** : « position de repos » (pour le pendule, la verticale, là où le poids et la tension du fil s'équilibrent) et « extrémités » (là où la bille fait demi-tour).
- **Gabarit des phases** : chaque scène est un tableau. Colonnes : la consigne, le geste du doigt, ce qu'on voit, et ce que montre une mauvaise réponse (sa conséquence, jamais « faux »).
- **Mémoire** : l'application ne garde rien d'un épisode à l'autre (décision 5 du 18 novembre). Le « carnet reçu » est donc ce que l'épisode **rappelle** au joueur au départ, et non ce qu'il lit dans une mémoire.
- **Titres en deux temps**, comme dans les épisodes 1 à 3a : un titre d'énigme jusqu'à la trouvaille, puis le nom de la notion.

| Épisode | Titre avant la trouvaille | Titre après |
|---|---|---|
| 6a | L'horloge qui retarde | Le pendule |
| 6b | Le clou de Galilée | Hauteur contre vitesse |
| 7 | La lumière qu'on ne voit pas | La liaison-ressort |

---

# ÉPISODE 6a — « L'horloge qui retarde »

Question de départ, posée à la porte de l'épisode 5 : « Un pendule échange de la hauteur contre de la vitesse. Est-ce le même oscillateur, déguisé ? » L'épisode 6a répond pour la **période** ; 6b répondra pour l'**énergie**.

## 6a.1 Les 11 étapes de la matrice

### Étape 1 — Accroche (Cayenne, 1672)

Une case de récit, une carte de l'Atlantique, deux points : Paris et Cayenne.

- **Texte** : « 1672. Un astronome français, Jean Richer, débarque à Cayenne, près de l'équateur. Il emporte une horloge à pendule, réglée avec soin à Paris. Là-bas, elle retarde : environ deux minutes et demie par jour. L'horloge n'est pas cassée. Que s'est-il passé ? »
- **Ce qu'on admet**, dit dès l'accroche : « Ce chiffre, nous le tenons de Newton, qui l'a publié quinze ans plus tard. »
- Le nom de Richer peut être dit dès l'accroche (c'est le témoin, pas l'auteur de la loi). La loi du pendule n'est nommée qu'à la trouvaille.

### Étape 2 — Dispositif

| Phase | Consigne | Doigt | On voit |
|---|---|---|---|
| Montage | « Une petite bille lourde pend au bout d'un fil fin. Le fil est accroché à un point fixe. » | aucun | le pendule, un rapporteur derrière le point d'attache (celui de l'épisode 2), une règle verticale pour la longueur |
| Sens du mouvement | « On écarte la bille de la verticale, puis on la lâche : elle va et vient dans un plan. » | le joueur écarte et lâche une fois, sans mesure | l'aller-retour ; les mots « position de repos » (la verticale) et « extrémités » |
| Ce qu'on néglige | « Ici, le fil ne pèse rien et ne s'allonge pas. L'air ne freine pas. La bille est toute petite. Les écarts restent petits. » | ouvrir le bloc « ce qu'on admet » | le bloc repliable |
| Geste vécu | « Chez toi : une clé au bout d'une ficelle, ou une balançoire. » | aucun | une photo ou un dessin de clé |

**Version à refaire chez soi** : une clé ou un écrou au bout d'une ficelle de 25 cm, puis de 1 m. On compte dix allers-retours avec le chronomètre du téléphone. Avec 1 m, dix allers-retours durent environ 20 s ; avec 25 cm, environ 10 s.

### Étape 3 — Échauffement

| Question | Situation et demande | Bonne réponse | Détour en cas d'erreur |
|---|---|---|---|
| 1 (sème l'idée) | « Une masse oscille au bout d'un ressort, avec la période $T = 2\pi\sqrt{m/k}$. On double à la fois la masse et la raideur. La période change-t-elle ? » | non : $2m/2k = m/k$ | une ligne : la fraction $\frac{2m}{2k}$ se simplifie par 2, la racine ne bouge pas |
| 2 | « On lâche en même temps, de la même hauteur et sans air, une bille lourde et une bille légère. Laquelle touche le sol la première ? » | ensemble | une animation : les deux tombent côte à côte. Ce qui est admis : « sans air » |
| 3 | « Dans l'épisode 2, un pendule de 25 cm était lâché de très loin, à 60°. Sa période était-elle la même qu'aux petits écarts ? » | plus longue (+7 %) | rappel : l'épisode 2 avait chronométré l'écart |

Sur l'écran, la question 1 est posée sur un ressort dessiné : le joueur touche « change » ou « ne change pas ».

### Étape 4 — Pari (scène 1)

| Phase | Consigne | Doigt | On voit | Mauvaise réponse |
|---|---|---|---|---|
| Situation | « Même fil, 25 cm. On remplace la bille de 50 g par une bille de 100 g, deux fois plus lourde. » | aucun | les deux billes côte à côte | — |
| Pari | « Un aller-retour dure-t-il plus longtemps, autant, ou moins longtemps ? Pour le ressort, doubler la masse changeait la période. » | toucher une des trois réponses | la réponse reste affichée en haut | aucune n'est jugée : le pari est gardé dans le carnet et revu en scène 2 |

### Étape 5 — Manipulation (scène 2, « explorer »)

Le joueur change **une seule chose à la fois**. L'application chronomètre cinq allers-retours ; Giac divise par cinq, comme dans l'épisode 3a.

| Phase | Consigne | Doigt | On voit | Mauvaise réponse |
|---|---|---|---|---|
| 2.1 La masse | « Fil de 25 cm. Accroche la bille de 50 g, écarte-la d'environ 5°, lâche. » | choisir la bille, tirer, lâcher | chronomètre : 5,02 s pour cinq allers-retours ; $T = 1{,}003$ s, valeur calculée | — |
| 2.2 La masse, encore | « Même chose avec la bille de 100 g. » | idem | encore 5,02 s. Le pari est relu : « Tu avais parié… » | si le joueur avait parié « plus long » : « Avec ton idée, la bille lourde aurait mis plus de 5,02 s. Le chronomètre dit 5,02 s. » |
| 2.3 L'écart | « Lâche la bille de 4°, puis de 8°. » | tirer à l'angle voulu (le rapporteur se cale au degré) | 5,02 s les deux fois | un angle au-delà de 8° est refusé ici : « Garde de petits écarts : on verra plus loin pourquoi. » |
| 2.4 La longueur | « Allonge le fil : 50 cm, 75 cm, 1 m. » | faire glisser le point d'attache le long de la règle | 7,09 s, 8,69 s, 10,03 s ; un point par longueur sur le graphique $T$ en fonction de $L$ | — |
| 2.5 La courbe | « Les points sont-ils sur une droite qui part de l'origine ? » | toucher « oui » ou « non » | la droite tracée par l'origine et le premier point ; les trois autres passent **en dessous** (comme dans le 3a) | si « oui » : la droite est tracée, les points n'y sont pas, l'écart est souligné |
| 2.6 Redresser | « Dans l'épisode 3a, tu as redressé une courbe. Essaie. » | les trois boutons $\sqrt{T}$, $1/T$, $T^2$ | avec $T^2$, les quatre points s'alignent : 1,006 ; 2,012 ; 3,018 ; 4,024 s² | les deux autres boutons montrent leur courbe (comme dans 3a) |
| 2.7 La pente | « Lis la pente de la droite avec le triangle. » | toucher deux points (geste de l'épisode 1) | pente : 4,02 s² par mètre, valeur calculée par Giac | — |

**Constat écrit** : « La masse ne change rien. Un petit écart ne change rien. La longueur change tout : quatre fois plus long, deux fois plus de temps. »

**Choix des réglages, à valider** :
- Le fil de 25 cm est celui de l'épisode 2 : le joueur le reconnaît.
- **Les écarts restent sous 8° sur le fil de 25 cm**, sinon le chronomètre au centième trahit l'écart (voir 6a.7). Sur 1 m, le seuil tombe à 5°.
- Les quatre longueurs donnent des mesures de 5 à 10 s : environ 35 s d'attente en tout.

### Étape 6 — Flèches (scène 3, « le ressort déguisé »)

C'est le passage délicat signalé par `EPISODE-6-PENDULE.md`. Il se joue sur un **grand schéma** que le joueur touche.

| Phase | Consigne | Doigt | On voit | Mauvaise réponse |
|---|---|---|---|---|
| 3.1 Deux forces | « La bille est écartée et tenue immobile. Deux forces agissent sur elle : son poids, et le fil qui la tire. » | toucher la flèche qui représente le poids | le poids vertical vers le bas ; la tension le long du fil | si le joueur touche la tension : « Cette flèche suit le fil. Le poids, lui, tire toujours vers le sol. » |
| 3.2 La part qui ramène | « Le poids se partage en deux : une part le long du fil, que le fil compense, et une part qui pousse la bille vers sa position de repos. » | faire glisser un curseur qui dessine les deux parts | un petit triangle de forces, accolé à la bille | — |
| 3.3 Deux triangles | « Regarde deux triangles : celui des longueurs (le fil $L$, l'écart $x$) et celui des forces (le poids $m\,g$, la part qui ramène $F$). » | toucher les angles égaux (ils s'allument deux à deux) | les deux triangles, l'un agrandi pour se superposer à l'autre | si le joueur associe les mauvais côtés : les triangles se superposent mal, et le dessin le montre |
| 3.4 La proportion | « Les deux triangles ont la même forme. Leurs côtés sont donc proportionnels : $\frac{F}{m\,g} = \frac{x}{L}$. » | les tuiles du rapport | $F = m\,g\,x/L$ | — |
| 3.5 La loi du ressort | « Compare avec la loi du ressort, $F = k\,x$. Quel nombre joue le rôle de $k$ ? » | assembler $k = \dfrac{m\,g}{L}$ en tuiles | la formule touchable | une autre combinaison est relue en mots (« plus le fil est long, plus le ressort serait raide ? ») |
| 3.6 Le chiffre | « Avec 100 g et 25 cm, combien vaut ce $k$ ? » | aucun : Giac calcule | 3,92 N/m. **« C'est presque le ressort souple de l'épisode 2 (4 N/m) ! »** Les deux montages oscillent côte à côte, presque en même temps (1,003 s et 0,994 s) | — |
| 3.7 Quand ça cesse | « Écarte maintenant la bille beaucoup plus loin. » | tirer jusqu'à 60° | les deux triangles ne se superposent plus : l'arc et l'écart horizontal se séparent ; la part qui ramène est trop petite | — |

**Ce qui est exact et ce qui est approché** (règle des jonctions de `CARTE.md`) : la similitude des triangles est exacte, à condition de mesurer l'écart à l'horizontale. Ce qui est approché, c'est de confondre cet écart horizontal avec le chemin de la bille le long de l'arc. Pour 10°, la différence est de 0,5 % ; pour 60°, de 17 %.

### Étape 7 — Formule (scène 4)

| Phase | Consigne | Doigt | On voit |
|---|---|---|---|
| 4.1 En mots | « La période du ressort dépend de la masse et de la raideur. Pour le pendule, remplace la raideur par ce qu'elle vaut. » | aucun | $T = 2\pi\sqrt{m/k}$ |
| 4.2 Remplacer | « Touche $k$ et remplace-le par $\frac{m\,g}{L}$. » | toucher $k$, puis la tuile $\frac{m\,g}{L}$ | $T = 2\pi\sqrt{\dfrac{m}{m\,g/L}}$ |
| 4.3 Simplifier | « Il y a $m$ en haut et en bas. » | toucher les deux $m$ | $T = 2\pi\sqrt{L/g}$. Rappel : « On peut simplifier parce que $m$ n'est pas nulle. » |
| 4.4 Comprendre | « Une bille lourde est tirée plus fort, mais elle est plus difficile à mettre en mouvement. Les deux effets se compensent exactement, comme dans la chute de l'échauffement. » | aucun | les deux billes de la scène 2 |
| 4.5 Le carré | « Élève les deux membres au carré. » | geste du 3b | $T^2 = 4\pi^2\,L/g$ : c'est la droite de la scène 2, de pente $4\pi^2/g$ |
| 4.6 **Mesurer $g$** | « Isole $g$. » | gestes : multiplier par $g$, diviser par $T^2$ | $g = 4\pi^2 L / T^2$ |
| 4.7 Le calcul | « Calcule $g$ avec ta mesure à 1 m. » | toucher la ligne « 1 m » du tableau | 9,81 N/kg |
| 4.8 **Le changement d'origine** | voir ci-dessous | toucher le nombre | la fiche d'origine se retourne |

**Mise en scène du changement d'origine de $g$** (décision ouverte n° 7 de `PARCOURS-OSCILLATEUR.md`) :
1. La fiche de $g$ de l'épisode 1 réapparaît telle quelle : « Valeur **admise**, tirée d'une table : nous ne l'avons pas mesurée. »
2. Le joueur touche la valeur qu'il vient de calculer. La fiche se retourne : « Valeur **calculée**, à partir d'une longueur **lue** sur la règle (1,00 m) et d'une durée **lue** au chronomètre (10,03 s), par deux lois : $T = t/5$ et $g = 4\pi^2 L/T^2$. »
3. La généalogie s'affiche en arbre : $g \leftarrow (L,\ T \leftarrow t)$. Deux lois traversées depuis les lectures (piste de la « distance au phénomène » du cadrage).
4. Phrase finale : « La même grandeur, deux origines. Dans l'épisode 1, on a cru la table. Ici, c'est ta mesure qui parle, et elle est d'accord avec la table. »
5. Si le joueur avait choisi $g = 10$ dans l'épisode 1, une ligne de plus : « L'arrondi à 10 se voit maintenant : ton pendule dit 9,81. »

### Étape 8 — Défi (scène 5, « l'horloge de Richer »)

| Phase | Consigne | Doigt | On voit | Mauvaise réponse |
|---|---|---|---|---|
| 5.1 Situation | « À Paris, l'horloge de Richer fait 86 400 battements de secondes par jour. À Cayenne, elle perd 148 secondes par jour. » | aucun | deux cadrans, l'un en retard | — |
| 5.2 Le pendule a ralenti | « Chaque aller-retour a duré un peu plus. De combien, en pourcentage ? » | tuiles : $148 / 86\,400$ | 0,17 % (Giac) | si le joueur divise 86 400 par 148 : « Ce nombre (584) dit combien de fois 148 s tient dans un jour, pas de combien la période s'est allongée. » |
| 5.3 Le pari | « Le fil n'a pas changé. Qu'est-ce qui a changé ? La longueur, la masse, $g$ ? » | toucher | — | « la masse » : « La scène 2 a montré que la masse ne change rien. » « la longueur » : voir « points fragiles » (la chaleur allonge un peu le fil, Newton l'a discuté) |
| 5.4 Le calcul | « Divise la formule de Cayenne par celle de Paris. » | geste nouveau : diviser deux égalités membre à membre | $\frac{T_C}{T_P} = \sqrt{\frac{g_P}{g_C}}$ ; $L$ et $2\pi$ disparaissent | — |
| 5.5 Le double | « La période a augmenté de 0,17 %. De combien $g$ a-t-elle baissé ? » | choisir : 0,17 %, 0,34 %, 0,085 % | 0,34 % (Giac donne 0,342 %). « La racine carrée divise les petits écarts par deux ; en sens inverse, on les double. » | 0,085 % : « Tu as divisé par deux, mais c'est $T$ qui est sous la racine… » ; l'écran montre $(1{,}0017)^2 = 1{,}0034$ |
| 5.6 Cayenne | « Calcule $g$ à Cayenne, avec 9,81 à Paris. » | aucun | 9,776 N/kg (Giac). Comparaison avec la valeur d'aujourd'hui (9,781) | — |

### Étape 9 — Trouvaille

- **Noms** : pendule simple ; intensité de la pesanteur $g$, que l'on sait maintenant **mesurer** ; approximation des petits écarts ; « petit angle : $\sin\theta \approx \theta$ », dit en mots (« pour un petit angle, l'arc et la corde se confondent »).
- **Le tableau du joueur** : quatre longueurs, quatre périodes, la droite $T^2(L)$, la valeur de $g$.
- **Le geste vécu revient** : la balançoire. Un enfant léger ou un adulte lourd sur la même balançoire : même rythme.
- **Pastilles** : pendule, gravité, isochrone (rappel). Voir 6a.9.

### Étape 10 — Carte souvenir

Voir 6a.8 : Richer, Newton, Huygens, la forme de la Terre ; bonus : le pendule qui bat la seconde et le mètre (1790–1791).

### Étape 11 — Porte

« Pour lancer le pendule, tu as soulevé la bille. Où est allé cet effort ? » Trois réponses à parier : « perdu », « rangé dans la hauteur », « rangé dans le fil ».

## 6a.2 Carnet reçu et transmis

| | Contenu |
|---|---|
| **Reçu** (rappelé au départ, faute de mémoire) | $T = 2\pi\sqrt{m/k}$ (3b) ; $F = k\,x$ (1) ; « redresser une courbe » (3a) ; le pendule de 25 cm et son allongement à 60° (2) ; la fiche de $g$ admise (1) |
| **Établi par les scènes** | scène 1 : le pari ; scène 2 : le tableau $(L,\ t,\ T,\ T^2)$, la pente ; scène 3 : $k = m\,g/L$ ; scène 4 : $T = 2\pi\sqrt{L/g}$, $g$ mesurée ; scène 5 : 0,17 %, 0,34 % |
| **Transmis** à 6b | la masse ne compte pas ; $g$ mesurée ; le pendule de 25 cm ; la porte (« où est allé l'effort ? ») |
| **Transmis** à 7 | « un oscillateur se reconnaît à sa force de rappel proportionnelle à l'écart » ; le geste « diviser deux formules membre à membre » |

## 6a.3 Tableau des valeurs

| Valeur | Symbole | Unité | Origine | Détail pour la fiche |
|---|---|---|---|---|
| Longueur du fil | $L$ | cm | **lue** sur la règle, du point d'attache au centre de la bille | « repliée » : on admet que la bille est assez petite pour que son centre soit le bon repère |
| Masse de la bille | $m$ | g | **admise** (gravée), 50 ou 100 g | comme dans l'épisode 3a |
| Écart au lâcher | $\theta$ | ° | **lue** sur le rapporteur | comme dans l'épisode 2 |
| Durée de cinq allers-retours | $t_L$ | s | **lue** au chronomètre, au centième | 5,02 ; 7,09 ; 8,69 ; 10,03 s |
| Période | $T_L$ | s | **calculée** : $t_L/5$ | |
| Carré de la période | $T_L^2$ | s² | **calculée** | |
| Pente de la droite | $p$ | s²/m | **calculée**, lue au triangle (deux points touchés) | 4,02 s²/m |
| Raideur équivalente | $k$ | N/m | **calculée** : $m\,g/L$ | 3,92 N/m (100 g, 25 cm) |
| Pesanteur, épisode 1 | $g$ | N/kg | **admise** (table, 9,81, ou arrondie, 10) | la fiche de l'épisode 1, reprise telle quelle |
| **Pesanteur, épisode 6a** | $g$ | N/kg | **calculée** : $4\pi^2 L/T^2$, ou $4\pi^2/p$ | 9,81 N/kg ; deux lois depuis les lectures |
| Durée d'un jour | — | s | **admise** (définition) | 86 400 s |
| Retard de l'horloge | — | s/jour | **admise** : rapportée par Newton | « lecture repliée » : Richer comparait son horloge aux passages des étoiles ; c'est une moyenne |
| Allongement de la période | — | % | **calculée** : 148/86 400 | 0,17 % |
| Baisse de $g$ | — | % | **calculée** | 0,34 % |
| $g$ à Cayenne | $g_C$ | N/kg | **calculée** | 9,776 N/kg |
| $g$ à Cayenne aujourd'hui | — | N/kg | **admise** (formule internationale de la pesanteur) | 9,781 N/kg |
| Longueur du pendule battant la seconde | $L_1$ | m | **calculée** : $g/\pi^2$ | 0,994 m |

## 6a.4 Ce qu'on admet

Bloc du montage :
- Ici, le fil ne pèse rien et ne s'allonge pas.
- Ici, l'air ne freine pas : le pendule ne ralentit pas.
- La bille est toute petite : on mesure la longueur jusqu'à son centre.
- Chaque bille fait bien la masse gravée dessus.
- Le chronomètre est parfait, au centième de seconde.

Bloc de la scène 3 :
- Pour un petit écart, on confond le chemin de la bille le long de l'arc avec son écart à l'horizontale. L'erreur sur la période reste sous 1 % jusqu'à 22° environ, et sous 0,2 % jusqu'à 10°.
- La part du poids le long du fil est compensée par le fil : on ne s'en occupe pas.

Bloc de la scène 5 :
- Le retard de 148 s par jour est le chiffre publié par Newton. Ce n'est pas une lecture faite par nous.
- On suppose que le fil de l'horloge a gardé sa longueur. En réalité, la chaleur de Cayenne l'allonge un peu (voir points fragiles).
- On prend 9,81 N/kg pour Paris.

## 6a.5 Gestes algébriques et ajouts à l'arbre

| Geste | Exemple | Nouveau dans l'arbre ? |
|---|---|---|
| Écrire une proportion entre deux triangles | $\frac{F}{m\,g} = \frac{x}{L}$ | égalité de deux quotients (existe) |
| Isoler $F$ | $F = m\,g\,x/L$ | non |
| Identifier $k$ par comparaison avec $F = k\,x$ | $k = m\,g/L$ | **oui** : « reconnaître une forme » (le geste « reconnaître $F$ » de l'épisode 2 le prépare) |
| Remplacer une lettre par une expression | $k \to m\,g/L$ | non (épisode 2) |
| Simplifier un quotient par une lettre non nulle | $\frac{m}{m\,g/L} = \frac{L}{g}$ | **oui** : simplifier un quotient de quotients, avec la condition $m \neq 0$ affichée |
| Élever au carré, isoler $g$ | $g = 4\pi^2 L/T^2$ | non (3b) |
| **Diviser deux égalités membre à membre** | $\frac{T_C}{T_P} = \sqrt{\frac{g_P}{g_C}}$ | **oui** : un nœud « rapport de deux égalités ». Il resservira dans l'épisode 7 |
| Petits écarts : $(1+\varepsilon)^2 \approx 1 + 2\varepsilon$ | $1{,}0017^2 \approx 1{,}0034$ | niveau « prouver » seulement ; au niveau « voir », Giac calcule le carré exact et le joueur constate le double |

## 6a.6 Vérifications par Giac

Passées le 19 novembre 2026 au Giac embarqué (giac 1.9.0) :

| Calcul envoyé | Réponse de Giac | Ce qu'on en tire |
|---|---|---|
| `subst(T=2*pi*sqrt(m/k),k=m*g/L)` | `T=(2*pi*sqrt(m/m/g*L))` | le remplacement marche ; la forme affichée est celle de l'arbre, pas celle de Giac |
| `simplify(2*pi*sqrt(m/(m*g/L)))` | `2*pi*sqrt(L*g)*abs(g)/g^2` | **sans hypothèse, Giac met des valeurs absolues** : il ne sait pas que $g > 0$ |
| même chose après `assume(m>0); assume(g>0); assume(L>0)` | `2*pi*sqrt(L*g)/g` | c'est bien $2\pi\sqrt{L/g}$, écrit autrement ; il faut déclarer les signes dans l'activité |
| `solve(T=2*pi*sqrt(L/g),g)` | `[4*L*pi^2/T^2]` | isoler $g$ |
| `convert(4*pi^2*1_m/(2.006_s)^2,_(N/kg))` | `9.81065219207_(N/kg)` | $g$ mesurée à 1 m |
| même calcul avec `100_cm` | `9.81065219207_(N/kg)` | Giac convertit les centimètres seul |
| `convert(sqrt(1_m/(9.81_(N/kg))),_s)` | `0.319275428407_s` | les unités de $\sqrt{L/g}$ sont des secondes |
| `convert(sqrt(1_m*9.81_(N/kg)),_s)` | **erreur** (unités incompatibles) | le refus qui enseigne : $\sqrt{L\,g}$ n'est pas une durée |
| `assume(...); simplify((2*pi*sqrt(L/g2))/(2*pi*sqrt(L/g1)))` | `sqrt(g1*g2)/g2` | le rapport des périodes, égal à $\sqrt{g_1/g_2}$ |
| `evalf(148/86400)` | `0.00171296296296` | 0,17 % |
| `evalf(1/(86400/(86400-148))^2-1)` | `-0.00342299168381` | −0,34 % pour $g$ |
| `evalf(9.81/pi^2)` | `0.993960811531` | le pendule battant la seconde mesure 0,994 m |

**Leçon technique** : dans l'épisode 6a, il faut passer à Giac les hypothèses `assume(g>0)`, `assume(L>0)` et `assume(m>0)`. C'est aussi un moment à montrer au joueur, au niveau « prouver » : « l'ordinateur ne sait pas qu'une longueur est positive ; toi, tu le sais ». Cela rejoint la décision du cadrage sur les conditions cachées (diviser par $x$ suppose $x \neq 0$).

## 6a.7 Ordres de grandeur (python3, $g = 9{,}81$ N/kg)

**Longueurs de fil et périodes**

| $L$ | $T$ | $T^2$ | $T^2/L$ | 5 allers-retours | 10 allers-retours |
|---|---|---|---|---|---|
| 25 cm | 1,003 s | 1,006 s² | 4,024 s²/m | 5,015 s | 10,03 s |
| 50 cm | 1,419 s | 2,012 s² | 4,024 | 7,093 s | 14,19 s |
| 75 cm | 1,737 s | 3,018 s² | 4,024 | 8,687 s | 17,37 s |
| 1 m | 2,006 s | 4,024 s² | 4,024 | 10,03 s | 20,06 s |
| 99,4 cm | 2,000 s | 4,000 s² | 4,024 | 10,00 s | 20,00 s |

$4\pi^2/g = 4{,}024$ s²/m : c'est la pente.

**L'écart au lâcher, calcul exact (intégrale elliptique)**

| Écart | Période / période des petits écarts | 5 allers-retours, fil de 25 cm | $\sin\theta / \theta$ |
|---|---|---|---|
| 3° | +0,017 % | 5,016 s | 0,9995 |
| 5° | +0,048 % | 5,018 s | 0,9987 |
| 8° | +0,12 % | 5,021 s | 0,9968 |
| 10° | +0,19 % | 5,025 s | 0,9949 |
| 15° | +0,43 % | 5,037 s | 0,9886 |
| 20° | +0,77 % | 5,054 s | 0,9798 |
| 30° | +1,74 % | 5,102 s | 0,9549 |
| 45° | +4,0 % | 5,216 s | 0,9003 |
| 60° | +7,32 % | 5,382 s | 0,8270 |
| 90° | +18,0 % | 5,920 s | 0,6366 |

Conséquence pour la scène 2 : à 10°, le chronomètre afficherait 5,03 s au lieu de 5,02 s. C'est pour cela que les écarts sont bornés à 8° sur 25 cm. Le « moins de 1 % jusqu'à 20° » de `EPISODE-6-PENDULE.md` est juste (0,77 % à 20° ; le seuil de 1 % est à 22° environ).

**Le pendule et le ressort de l'épisode 2**

- $k = m\,g/L = 0{,}1 \times 9{,}81 / 0{,}25 = 3{,}92$ N/m.
- Pendule de 25 cm : $T = 1{,}003$ s. Ressort souple de 4 N/m avec 100 g : $T = 2\pi\sqrt{0{,}1/4} = 0{,}994$ s.
- Les deux montages de l'épisode 2 battaient presque ensemble, à 1 % près. Ce n'était pas prévu, mais c'est un cadeau pour la scène 3.

**L'écart de Richer**

- $148 / 86\,400 = 0{,}171$ %.
- Calcul exact : $T_C/T_P = 86\,400/(86\,400 - 148) = 1{,}001716$, donc $g_C/g_P = 1/1{,}001716^2 = 0{,}99658$ : −0,342 %. L'approximation « le double » donne −0,343 %.
- Avec $g_P = 9{,}8097$ N/kg (formule internationale de 1980 au niveau de la mer, latitude 48,85°), on trouve $g_C = 9{,}776$ N/kg.
- La même formule donne pour Cayenne (latitude 4,93°) $g_C = 9{,}7807$ N/kg, soit −0,295 %. Le retard attendu serait alors de **128 s par jour**, et non 148 s.
- Le pendule raccourci de Richer : 1¼ ligne sur 440,5 lignes (longueur du pendule battant la seconde à Paris) donne **0,284 %**, plus proche de la valeur moderne (0,295 %) que les 148 s (0,342 %). Pour convertir, on a pris la ligne de Paris égale à 2,2558 mm : 1¼ ligne fait 2,82 mm. Wikipédia écrit 2,256 mm : cette conversion est fausse, elle correspond à une seule ligne.
- La chaleur allonge la tige : laiton ($19 \times 10^{-6}$ par degré), +10 °C, soit 8 s de retard par jour ; fer, 5 s. Cela ne suffit pas à expliquer l'écart de 20 s. Il faut le dire comme une distance entre la mesure de 1672 et le modèle d'aujourd'hui, sans prétendre l'expliquer.

**Pourquoi $g$ baisse vers l'équateur (géographie)**

- Différence totale entre le pôle et l'équateur : 0,0519 N/kg, soit 0,53 %.
- Effet de la rotation seule (la Terre tourne en 86 164 s) : 0,0339 N/kg à l'équateur. Entre Paris et Cayenne, elle compte pour 0,019 N/kg, sur un écart total de 0,029 N/kg. **La rotation explique les deux tiers de l'écart ; la forme aplatie, le reste.** C'est exactement le débat entre Huygens (la rotation) et Newton (la rotation, plus une Terre aplatie).

**Le pendule battant la seconde**

| $g$ | $L = g/\pi^2$ |
|---|---|
| 9,78 (équateur) | 0,991 m |
| 9,80665 (valeur conventionnelle) | 0,9936 m |
| 9,81 | 0,9940 m |
| $\pi^2 = 9{,}8696$ | 1,0000 m |

$g$ diffère de $\pi^2$ de 0,6 %. Ce n'est pas une coïncidence pure : si le mètre avait été défini par le pendule battant la seconde, on aurait exactement $g = \pi^2$ en m/s² à l'endroit choisi. Que le mètre « du méridien » tombe à 0,6 % près de cette longueur reste, lui, une coïncidence.

## 6a.8 Anecdote et carte souvenir

**Face 1 — Richer à Cayenne**

« En 1672, Jean Richer emporte à Cayenne une horloge réglée à Paris. Elle y retarde de 2 minutes 28 secondes par jour. Il doit raccourcir son pendule d'une ligne et un quart (moins de 3 mm) pour qu'il batte de nouveau la seconde. Huygens y voit l'effet de la rotation de la Terre : à l'équateur, on est emporté plus vite, et l'on pèse un peu moins. Newton y voit en plus une Terre aplatie aux pôles : son diamètre à l'équateur serait au diamètre d'un pôle à l'autre comme 230 à 229. »

Le calcul porté par l'anecdote : celui du défi (0,17 % donne 0,34 %).

**Face 2 — « Vrai ou légende ? »** proposé : « Le chiffre de 2 minutes 28 secondes vient du carnet de Richer. »
Réponse proposée : **on ne sait pas, et c'est probablement Newton**. Le chiffre est dans les *Principia* (livre III, prop. XX). Une étude citée dans les résultats de recherche (*Metascience*, 2013, « On Newton's method ») affirme qu'il ne figure ni dans le rapport de Richer ni nulle part avant les *Principia*. Richer donnait des passages d'étoiles qui variaient d'un jour à l'autre. **À vérifier** sur le texte de l'article (accès refusé ici) et sur le rapport de Richer (1679, Gallica). Tant que ce n'est pas fait, cette face reste en réserve : on peut écrire « Newton écrit… » sans trancher.

**Bonus — le pendule qui bat la seconde et le mètre**

« En 1790, Talleyrand propose à l'Assemblée de prendre pour unité de longueur le pendule qui bat la seconde, à la latitude de 45°. Pourquoi 45° ? Parce que, depuis Richer, on sait que cette longueur change avec la latitude. Le 26 mars 1791, l'Assemblée choisit autrement : le mètre sera la dix-millionième partie du quart du méridien. Delambre et Méchain partent le mesurer de Dunkerque à Barcelone. Le pendule aurait donné 0,994 m. »

Le calcul porté : $L = g/\pi^2$.

**Bonus — la Guyane aujourd'hui** (lien géographie, **à vérifier** avant intégration) : la base de lancement de Kourou est près de l'équateur parce que la rotation de la Terre y donne aux fusées le plus grand élan vers l'est. C'est la même rotation qui allégeait le pendule de Richer.

**Bonus — 1672** (petite coïncidence, sources dans 6a.9 et 7.9) : la même année, Molière écrit « centre de gravité » dans *Les Femmes savantes* (TLF), et Newton publie sa théorie de la lumière et des couleurs, avec le mot *spectrum* (TLF, d'après le NED, qui date ce mot de 1671 ; date de l'article de Newton **à recouper**).

**Images possibles** (licences à vérifier une à une, règle du cadrage) : la page de titre ou une planche des *Observations astronomiques et physiques faites en l'isle de Caïenne* (1679) sur Gallica ; une carte ancienne de la Guyane ; la page des *Principia* de la proposition XX.

**Sources vérifiées le 19 novembre 2026**

| Affirmation | Source | Statut |
|---|---|---|
| « slower… at the rate of 2′ 28″ a day » ; « shorter by 1¼ line » ; l'année 1672 ; la tige de fer de Picard qui s'allonge à la chaleur | Newton, *Principia*, livre III, prop. XX, trad. Motte (éd. 1846), Wikisource : https://en.wikisource.org/wiki/The_Mathematical_Principles_of_Natural_Philosophy_(1846)/BookIII-Prop2 | vérifié |
| Diamètres équatorial et polaire comme 230 à 229 | même page, prop. XIX | vérifié |
| Séjour de Richer à Cayenne de 1671 à 1673 ; interprétation de Huygens par la force centrifuge | Wikipédia, « Jean Richer », qui cite J. W. Olmsted, *Isis* 34 (1942) : https://en.wikipedia.org/wiki/Jean_Richer | vérifié (source secondaire) |
| Horloge réglée à Paris (48°40′), perte moyenne de 2,5 min par jour ; Huygens et la force centrifuge ; Newton et la Terre fluide | M. Ohnesorge, « How Newton Derived the Shape of Earth », *APS News*, 13 octobre 2022 : https://aps.org/apsnews/2022/10/newton-earth-shape | vérifié |
| Le chiffre de 2′ 28″ ne serait pas dans le rapport de Richer | résumé de recherche sur « On Newton's method », *Metascience* (2013) : https://link.springer.com/article/10.1007/s11016-013-9745-y | **à vérifier** (article non lu) |
| *Discours de la cause de la pesanteur* publié en 1690 ; rotation qui diminue la pesanteur, déjà calculée par Huygens en 1659 | Huygens, *Œuvres complètes*, t. XXI, DBNL : https://www.dbnl.org/tekst/huyg003oeuv21_01/huyg003oeuv21_01_0084.php | vérifié (résumé) |
| Aplatissement de 1/578 chez Huygens | aucune source lue ne le donne | **à vérifier** |
| Expédition de Maupertuis en Laponie, qui confirme l'aplatissement | G. Iurato, arXiv 1409.3858 (qui écrit « 1738 ») : https://arxiv.org/pdf/1409.3858 | **à vérifier** (l'expédition est de 1736–1737, publiée en 1738) |
| Talleyrand, 1790, pendule battant la seconde à 45° ; 1791, choix du quart du méridien | résumés de *History of the metre* (miroirs de Wikipédia) et Archives parlementaires, séance du 26 mars 1791, rapport de Talleyrand au nom du comité de constitution, lettre de Condorcet, les trois unités possibles (pendule, quart de l'équateur, quart du méridien) : https://www.persee.fr/doc/arcpa_0000-0000_1886_num_24_1_13090_t1_0379_0000_13 | vérifié pour 1791 ; **à vérifier** pour la date exacte de la proposition (9 mars ou 8 mai 1790 selon les sources) |
| Delambre et Méchain, triangulation de Dunkerque à Barcelone ; « La forme de la Terre » en enseignement scientifique de première | ressources Éduscol (juin et décembre 2019) : https://eduscol.education.fr/document/25429/download | vérifié (résumé) |

## 6a.9 Pastilles étymologiques

| Terme | Pastille proposée | Type | Source (consultée le 19 novembre 2026) |
|---|---|---|---|
| **pendule** | « Le premier nom fut *funependule*, chez Mersenne en 1646 : du latin *funis*, la corde, et *pendulus*, qui pend, de *pendere*, pendre. *Pendule* seul apparaît en 1658. Le même verbe *pendere* voulait dire aussi peser : il a donné *pensare*, peser, puis réfléchir. Peser et penser sont cousins du pendule. » | 1 | TLF, « pendule » : https://www.cnrtl.fr/etymologie/pendule ; « penser » (*pensare*, fréquentatif de *pendere*, « peser » et « réfléchir ») : https://www.cnrtl.fr/etymologie/penser ; « peser » (de *pensum*, supin de *pendere*) : https://www.cnrtl.fr/etymologie/peser |
| **gravité** | « Du latin *gravitas*, pesanteur, de *gravis*, lourd (le même mot que « grave »). Le sens de pesanteur est attesté dès 1377, chez Oresme. En 1672, l'année de Richer, Molière fait parler de « centre de gravité » dans *Les Femmes savantes*. » | 1 | TLF, « gravité » : https://www.cnrtl.fr/etymologie/gravit%C3%A9 |
| **isochrone** (rappel de l'épisode 2) | « Égal en durée : *isos*, égal, et *khronos*, le temps. Le pendule n'est isochrone que pour les petits écarts. » | 1 | déjà vérifiée le 18 novembre 2026 (TLF et Wiktionnaire), `PASTILLES-ETYMOLOGIQUES.md` |

Remarque : le TLF date de 1646 le mot *funependule* (cité d'après les *Œuvres complètes* de Huygens, où une lettre de Mersenne l'emploie). Avant diffusion, relire la notice pour la phrase exacte.

## 6a.10 Liens entre disciplines

**Mathématiques**
- **Triangles semblables** (jonction M3–O6a de `CARTE.md`) : les deux triangles, longueurs et forces, ont les mêmes angles, donc des côtés proportionnels. Exact dans la figure ; dans le monde, seulement pour les petits écarts.
- **La racine carrée** : quatre fois plus long, deux fois plus de temps. Et à l'envers : une petite variation sous la racine est divisée par deux (Richer).
- **$\sin\theta \approx \theta$, dit simplement** : « pour un petit angle, l'arc que parcourt la bille et l'écart à la verticale ont presque la même longueur ». Le tableau de 6a.7 donne la mesure de ce « presque » : 0,13 % à 5°, 2 % à 20°, 17 % à 60°.
- **Le carré caché** (jonction M4) : $T^2$ et $L$, comme $T^2$ et $m$ dans le 3a.

**Géographie** : la forme de la Terre, la latitude, la rotation. Cayenne, Paris, la Laponie et le Pérou. La Guyane (Kourou, à vérifier).

**Histoire du mètre** : 1790, le pendule ; 1791, le méridien ; Delambre et Méchain.

**Chimie** : aucun lien direct dans 6a. On le dit et on n'en force pas. Le lien vers la chimie passe par 6b (l'énergie qu'il faut rendre pour défaire, `LIGNE-CHIMIE-EAU.md`, C2) et surtout par l'épisode 7.

**Programmes scolaires français** (textes officiels lus le 19 novembre 2026 ; détail en fin de document, section « Programmes ») :
- **Cycle 4, physique-chimie** (BOEN n° 31 du 30 juillet 2020) : « Force de pesanteur et son expression P=mg », « Pesanteur sur Terre et sur la Lune, différence entre poids et masse (unités) ». Saul est dans ce programme : la scène 3 s'appuie sur $P = m\,g$.
- **Cycle 4, mathématiques** (nouveau programme, BO du 5 mars 2026, en 4e à partir de 2027–2028) : racine carrée en 4e (« Comprendre et connaitre la définition de la racine carrée d'un nombre positif ») ; théorème de Thalès en 3e (« configurations des triangles emboités ») ; sinus en 3e. Les **triangles semblables du pendule, ce sont des triangles emboîtés de Thalès** : Saul ne les verra officiellement qu'en 3e. La scène 3 doit donc tenir au niveau « voir », avec l'agrandissement montré, sans le mot « Thalès ».
- **Seconde** : « poids », « force exercée par un support et par un fil » ; « Utiliser l'expression vectorielle du poids d'un objet, approché par la force d'interaction gravitationnelle s'exerçant sur cet objet à la surface d'une planète ». Côme a tout ce qu'il faut pour la scène 3.
- **Enseignement scientifique de première** : thème « La Terre, un astre singulier », « la forme de la Terre », la méridienne de Delambre et Méchain (ressources Éduscol). C'est la carte souvenir, presque mot pour mot.
- **Première spécialité** : « oscillations d'un pendule en l'absence de frottement » (énergie), qui relève plutôt de 6b.

## 6a.11 Points fragiles et décisions

**Points fragiles**
1. **La scène 3 reste le passage délicat.** Pour Saul (4e), les triangles semblables arrivent avant Thalès. Proposition : la superposition animée (un triangle qui s'agrandit jusqu'à recouvrir l'autre) au niveau « voir », la proportion écrite au niveau « prouver ».
2. **Le chronomètre au centième trahit l'écart au-delà de 8°** (fil de 25 cm). Il faut borner les écarts, ou bien montrer le décalage et dire « presque ».
3. **148 s et 128 s** : le chiffre historique ne colle pas à la physique d'aujourd'hui. On peut le cacher ou le montrer. Le montrer, c'est rester fidèle au projet (« la distance réelle entre les mathématiques et la mesure »).
4. **La longueur et la chaleur** : à la question 5.3, un joueur qui répond « la longueur » n'a pas tort. Newton discute lui-même l'allongement de la tige par la chaleur. La réponse doit être accueillie : « Newton y a pensé aussi. L'effet existe, mais il est cinq fois trop petit. »
5. **Durée** : quatre longueurs, deux masses, deux écarts, soit huit mesures de 5 à 10 s, plus la scène 3 et le défi. L'épisode risque de dépasser dix minutes. Piste : supprimer la longueur de 75 cm (trois points suffisent pour une droite, mais un redressement demande plutôt quatre points).
6. **Le mot « petit »** : « petit écart » doit toujours être chiffré (« moins de 10° »).

**Décisions pour 6a** (avec ma recommandation)
- **D1. Mettre en scène le changement d'origine de $g$ ?** (a) oui, la fiche qui se retourne ; (b) une phrase seulement ; (c) non. → **(a)**.
- **D2. Chronométrer combien d'allers-retours ?** (a) cinq, comme le 3a ; (b) dix, comme l'épisode 2. → **(a)** : à 1 m, dix allers-retours font déjà 20 s d'attente.
- **D3. Écarts permis dans la scène 2 ?** (a) jusqu'à 8° ; (b) jusqu'à 10°, en acceptant un centième d'écart et en le commentant. → **(a)**.
- **D4. Montrer l'écart entre 148 s (Richer) et 128 s (aujourd'hui) ?** (a) sur la carte, en bonus ; (b) dans le défi ; (c) jamais. → **(a)**.
- **D5. Le « vrai ou légende ? » sur l'origine du chiffre de Newton ?** (a) oui, après vérification ; (b) non, on écrit « Newton rapporte ». → **(b)** tant que l'article de *Metascience* n'a pas été lu.

---

# ÉPISODE 6b — « Le clou de Galilée »

Question de départ, posée à la porte de 6a : « Pour lancer le pendule, tu as soulevé la bille. Où est allé cet effort ? »

## 6b.1 Les 11 étapes de la matrice

### Étape 1 — Accroche (Leyde, 1638)

- **Texte** : « 1638. Galilée a 74 ans. Il est aveugle et assigné à résidence près de Florence. Son dernier livre paraît en Hollande, à Leyde. On y lit une expérience faite avec presque rien : un mur, une balle de plomb, un fil, et un clou. »
- **La question** : « Le fil se prend dans un clou planté sous le point d'attache. La balle remonte-t-elle moins haut ? »
- **À vérifier avant intégration** : la cécité de Galilée en 1638 et son assignation à résidence à Arcetri (faits classiques, non relus aujourd'hui).

### Étape 2 — Dispositif

| Phase | Consigne | Doigt | On voit |
|---|---|---|---|
| Le mur | « Un mur, un clou en haut, un fil de 50 cm, une petite bille de plomb. Le fil pend à deux doigts du mur. » | aucun | le montage décrit par Galilée, au même dessin que le pendule de 6a |
| La ligne CD | « On trace sur le mur une ligne horizontale, à la hauteur d'où l'on lâche la bille. Galilée l'appelle CD. » | le joueur pose la ligne à la hauteur voulue | une ligne fine, le repère de hauteur |
| Le second clou | « On peut planter un second clou sous le point d'attache, sur la verticale. » | faire glisser le clou le long de la verticale | le clou se cale tous les 5 cm |
| Ce qu'on néglige | « Ici, l'air ne freine pas. Le fil ne pèse rien. Il ne glisse pas sur le clou. » | ouvrir le bloc | — |
| Geste vécu | « Soulève un sac de courses : il pèse toujours autant, du bas jusqu'en haut. Rien à voir avec un élastique, qui résiste de plus en plus. » | aucun | deux dessins : le sac, l'élastique |

**Version à refaire chez soi** : une clé au bout d'une ficelle de 50 cm, accrochée à une punaise sur un cadre de porte ; un crayon tenu à l'horizontale sous le point d'attache joue le clou. Coller un ruban adhésif horizontal à la hauteur du lâcher.

### Étape 3 — Échauffement

| Question | Situation et demande | Bonne réponse | Détour |
|---|---|---|---|
| 1 | « Un rectangle a pour côtés 3 et 4. Son aire ? Et celle d'un triangle rectangle de mêmes côtés ? » | 12 et 6 | rappel du triangle de l'épisode 5 |
| 2 (sème l'idée) | « Tu montes un sac de 1 kg de 2 m, puis de 4 m. L'effort dépensé est-il le même, double, ou quadruple ? » | double | « Le sac pèse autant à chaque marche : deux fois plus de marches, deux fois plus d'effort. » |
| 3 | « Dans l'épisode 5, la masse au bout du ressort s'arrêtait aux extrémités. Où était passé son mouvement ? » | rangé dans le ressort | rappel des deux jauges |

### Étape 4 — Pari (scène 1)

| Phase | Consigne | Doigt | On voit | Mauvaise réponse |
|---|---|---|---|---|
| Sans clou | « Lâche la bille depuis la ligne CD. Jusqu'où remonte-t-elle de l'autre côté ? » | tirer jusqu'à la ligne, lâcher | elle remonte jusqu'à la ligne | — |
| Pari | « On plante le clou 20 cm sous le point d'attache. Le fil se raccourcit en plein mouvement. La bille remonte-t-elle moins haut, jusqu'à la ligne, ou plus haut ? » | toucher | la réponse est gardée | aucune n'est jugée maintenant |

### Étape 5 — Manipulation (scène 2, « la ligne CD »)

| Phase | Consigne | Doigt | On voit | Mauvaise réponse |
|---|---|---|---|---|
| 2.1 Le clou | « Clou à 20 cm. Lâche depuis la ligne. » | lâcher | la bille décrit un arc plus serré et s'arrête **exactement** sur la ligne | si le pari était « moins haut » : « Avec ton idée, la bille se serait arrêtée sous la ligne. Elle la touche. » |
| 2.2 Déplacer le clou | « Essaie d'autres places. » | déplacer le clou : 10, 20, 30 cm | toujours la ligne. L'angle change, la hauteur ne change pas | — |
| 2.3 Les deux jauges | « Deux jauges : "hauteur" et "mouvement". » | aucun | l'une se vide quand l'autre se remplit ; leur somme ne bouge pas (comme dans l'épisode 5) | — |
| 2.4 Trop bas | « Plante le clou très bas, 40 cm sous le point d'attache, avec le lâcher à 25 cm. » | idem | le fil ne peut plus monter jusqu'à la ligne : **il saute par-dessus le clou et s'enroule autour**, comme l'écrit Galilée | — |
| 2.5 La masse | « Change de bille. » | 50 g ou 100 g | rien ne change | — |

**Constat** : « Le chemin ne compte pas. Seule compte la hauteur. »

### Étape 6 — Flèches (scène 3, « l'effort du doigt »)

| Phase | Consigne | Doigt | On voit | Mauvaise réponse |
|---|---|---|---|---|
| 3.1 Soulever | « Soulève la bille avec le doigt, tout droit, de la position de repos jusqu'à la ligne. » | glisser vers le haut | une flèche « effort du doigt » qui garde **la même longueur** de bas en haut | — |
| 3.2 Le graphique | « Le graphique de l'effort en fonction de la hauteur se construit. » | aucun | un trait horizontal : la surface dessous est un **rectangle**, de largeur $h$ et de hauteur $m\,g$ | — |
| 3.3 Comparer | « Rappelle-toi le ressort de l'épisode 5. » | toucher le bon dessin | à gauche, le triangle $\tfrac{1}{2}k\,x^2$ ; à droite, le rectangle $m\,g\,h$ | si le joueur choisit le triangle pour la bille : « Avec un triangle, la bille deviendrait plus lourde en montant. Ton doigt a senti le contraire. » |
| 3.4 Le chemin | « Soulève maintenant la bille le long de l'arc, en tenant le fil tendu. » | glisser le long de l'arc | l'effort varie le long de l'arc, mais la surface sous la courbe « effort utile en fonction de la hauteur » reste le même rectangle | — |

La scène 3.4 est facultative (niveau « prouver ») : elle justifie que le chemin ne compte pas.

### Étape 7 — Formule (scène 4)

| Phase | Consigne | Doigt | On voit |
|---|---|---|---|
| 4.1 En mots | « Ce que la hauteur a rangé, le mouvement le rend en bas. » | aucun | les deux jauges |
| 4.2 En tuiles | « Écris-le. » | assembler $\tfrac{1}{2}m\,v^2 = m\,g\,h$ | la formule touchable |
| 4.3 Simplifier | « $m$ est des deux côtés. » | toucher les deux $m$ | $\tfrac{1}{2}v^2 = g\,h$. « La masse s'en va encore : comme dans la chute, comme dans 6a. » |
| 4.4 Multiplier par 2 | | geste | $v^2 = 2\,g\,h$ |
| 4.5 La racine | « Prends la racine carrée des deux membres. » | **geste nouveau** | $v = \sqrt{2\,g\,h}$. Giac propose aussi $-\sqrt{2\,g\,h}$ : « On compte ici la vitesse sans son sens : on garde la valeur positive. » |

### Étape 8 — Défi (scène 5)

| Phase | Consigne | Doigt | On voit | Mauvaise réponse |
|---|---|---|---|---|
| 5.1 Prévoir | « Lâchée de 20 cm au-dessus de la position de repos, à quelle vitesse la bille passera-t-elle en bas ? » | calculer en tuiles, avec $g$ mesurée en 6a | 1,98 m/s, soit environ 7 km/h, l'allure d'un piéton pressé | si le joueur met 20 au lieu de 0,20 : Giac rend 19,8 m/s, et l'écran ajoute : « 71 km/h pour une bille lâchée d'une main ? Vérifie les unités. » |
| 5.2 Vérifier | « Mesure-la. » | lâcher | une « barrière » au point bas affiche 1,98 m/s (mesure faite pour le joueur, et annoncée comme telle) | — |
| 5.3 La balançoire | « Une balançoire de 2,5 m lâchée à 45° : quelle vitesse en bas ? » | idem | $h = 73$ cm, $v = 3{,}8$ m/s, soit 14 km/h | — |
| 5.4 Retour sur 6a (prouver) | « À 60°, la formule de la période de 6a ne marchait plus. Et celle-ci ? » | lâcher à 60° | elle marche toujours : 2,21 m/s pour 25 cm de hauteur | — |

La phase 5.4 donne une idée forte : **l'échange d'énergie tient pour tous les écarts ; c'est la formule de la période qui demandait de petits écarts.**

### Étape 9 — Trouvaille

- **Noms** : énergie potentielle de pesanteur, $m\,g\,h$ ; « le travail du poids ne dépend que de la hauteur » ; conservation de l'énergie (rappel de l'épisode 5).
- **Le geste vécu revient** : le sac de courses ; le toboggan (on arrive en bas à la même vitesse, qu'il soit droit ou tournant, si rien ne frotte).
- **Pastille** : potentielle.

### Étape 10 — Carte souvenir

Voir 6b.8.

### Étape 11 — Porte

Proposition : « Le ressort range l'effort dans un triangle, la pesanteur dans un rectangle. Entre deux atomes collés l'un à l'autre, y a-t-il aussi un ressort ? »
Porte secondaire, vers la zone électricité (jonction O6b–É6 de `CARTE.md`) : « Une pile fait monter des charges comme ton doigt a monté la bille. Sa tension est-elle une hauteur ? »

## 6b.2 Carnet reçu et transmis

| | Contenu |
|---|---|
| **Reçu** | $g$ mesurée (6a) ; « la masse ne compte pas » (6a) ; les deux jauges et $\tfrac{1}{2}k\,x^2$ (5) ; $\tfrac{1}{2}m\,v^2$ (5) |
| **Établi** | le pari ; « la ligne CD est toujours atteinte » ; le rectangle $m\,g\,h$ ; $v = \sqrt{2\,g\,h}$ ; la vitesse prévue et mesurée |
| **Transmis** à 7 | les deux formes d'énergie rangée (triangle et rectangle) ; « défaire coûte, refaire rend » (C2) ; le geste « racine des deux membres » |
| **Transmis** à É6 | le rectangle $m\,g\,h$, cousin de la tension |

## 6b.3 Tableau des valeurs

| Valeur | Symbole | Unité | Origine | Détail |
|---|---|---|---|---|
| Hauteur de la ligne CD au-dessus de la position de repos | $h$ | cm | **lue** sur la règle verticale | la hauteur de la bille, repérée en son centre |
| Position du clou | $d$ | cm | **lue** | 10, 20, 30, 40 cm sous le point d'attache |
| Longueur du fil | $L$ | cm | **lue** | 50 cm |
| Masse de la bille | $m$ | g | **admise** | 50 ou 100 g |
| Pesanteur | $g$ | N/kg | **calculée dans 6a** ; ici reprise | si 6a n'a pas été joué, **admise** (table), et la fiche le dit |
| Hauteur de remontée | $h'$ | cm | **lue** | égale à $h$ |
| Énergie rangée dans la hauteur | $m\,g\,h$ | J | **calculée** | 0,196 J pour 100 g et 20 cm |
| Vitesse au point bas, prévue | $v$ | m/s | **calculée** : $\sqrt{2\,g\,h}$ | 1,98 m/s |
| Vitesse au point bas, mesurée | $v$ | m/s | **lue** sur une barrière lumineuse | « lecture repliée » : la barrière divise la largeur de la bille par la durée de passage |

## 6b.4 Ce qu'on admet

- Ici, l'air ne freine pas, et le fil ne frotte pas sur le clou. En vrai, la bille remonte un tout petit peu moins haut à chaque fois.
- Le fil ne pèse rien et ne s'allonge pas.
- L'effort du doigt est juste assez grand pour soulever la bille sans l'accélérer.
- La barrière lumineuse du point bas est un instrument parfait.
- Ce qui arrive quand le fil s'enroule autour du clou est montré, mais pas expliqué : il faudrait le mouvement circulaire, qui a sa propre porte fermée.

## 6b.5 Gestes algébriques et ajouts à l'arbre

| Geste | Exemple | Nouveau ? |
|---|---|---|
| Aire d'un rectangle sous un graphique | $m\,g \times h$ | produit (existe) |
| Égaler deux énergies | $\tfrac{1}{2}m\,v^2 = m\,g\,h$ | non (4, 5) |
| Simplifier par $m$ des deux côtés | $\tfrac{1}{2}v^2 = g\,h$ | diviser les deux membres (existe) |
| Multiplier les deux membres par 2 | $v^2 = 2\,g\,h$ | non |
| **Racine carrée des deux membres, avec choix du signe** | $v = \sqrt{2\,g\,h}$ | **oui** : la racine des deux membres, et un choix explicite de la solution positive |

## 6b.6 Vérifications par Giac

| Calcul envoyé | Réponse | Ce qu'on en tire |
|---|---|---|
| `solve(1/2*m*v^2=m*g*h,v)` | `[sqrt(2)*sqrt(g*h), -sqrt(2)*sqrt(g*h)]` | deux solutions : le choix du signe est un vrai geste |
| `convert(0.1_kg*9.81_(N/kg)*0.2_m,_J)` | `0.1962_J` | l'énergie rangée |
| `convert(sqrt(2*9.81_(N/kg)*0.2_m),_(m/s))` | `1.98090888231_(m/s)` | la vitesse au point bas |
| même chose en `_(km/h)` | `7.1312719763_(km/h)` | la vitesse en km/h |
| `convert(sqrt(2*9.81_(N/kg)*0.2_kg),_(m/s))` | **erreur** (unités) | le refus qui enseigne : une masse à la place d'une hauteur |
| `convert(sqrt(2*10_(N/kg)*0.2_m),_(m/s))` | `2.0_(m/s)` | avec $g$ arrondie à 10 |
| **`convert(sqrt(2*9.81_(m/s^2)*0.2_m),_(m/s))`** | **erreur** | **piège** : écrite en m/s², $g$ fait échouer la racine. `sqrt(3.924_(m^2/s^2))` rend `1.98…_(m/abs(s))`, que `convert` refuse |
| `convert(sqrt(mksa(2*9.81_(m/s^2)*0.2_m)),_(m/s))` | `1.98090888231_(m/s)` | parade : passer par `mksa` avant la racine |

**Leçon technique** : sous une racine, Giac ne sait pas que le temps est positif et écrit `abs(s)`. Il faut soit écrire $g$ en N/kg (comme dans les épisodes 1 à 6a, et ça marche), soit appliquer `mksa` avant la racine. Sinon, un calcul juste serait « refusé », ce qui enseignerait le contraire de la vérité.

## 6b.7 Ordres de grandeur (python3)

**Vitesse au point bas, $v = \sqrt{2\,g\,h}$**

| Hauteur | $v$ ($g = 9{,}81$) | en km/h | $v$ ($g = 10$) |
|---|---|---|---|
| 1 cm | 0,44 m/s | 1,6 | 0,45 m/s |
| 5 cm | 0,99 m/s | 3,6 | 1,00 m/s |
| 10 cm | 1,40 m/s | 5,0 | 1,41 m/s |
| 20 cm | 1,98 m/s | 7,1 | 2,00 m/s |
| 25 cm | 2,21 m/s | 8,0 | 2,24 m/s |
| 50 cm | 3,13 m/s | 11,3 | 3,16 m/s |
| 1 m | 4,43 m/s | 15,9 | 4,47 m/s |
| 2 m | 6,26 m/s | 22,5 | 6,32 m/s |

Quatre fois plus haut, deux fois plus vite (le carré caché de la jonction M4–O6b).

**Hauteur de lâcher d'un pendule, $h = L(1 - \cos\theta)$**

| Pendule | Écart | $h$ | $v$ en bas |
|---|---|---|---|
| 50 cm | 10° | 0,76 cm | 0,39 m/s |
| 50 cm | 30° | 6,7 cm | 1,15 m/s |
| 50 cm | 60° | 25,0 cm | 2,21 m/s |
| 50 cm | 90° | 50,0 cm | 3,13 m/s |
| 1 m | 20° | 6,0 cm | 1,09 m/s |
| balançoire 2,5 m | 30° | 33,5 cm | 2,56 m/s |
| balançoire 2,5 m | 45° | 73,2 cm | 3,79 m/s |

**Le clou trop bas.** Pour que la bille fasse le tour du clou sans que le fil se détende, il faut que la longueur de fil restante $r$ sous le clou soit au plus $\tfrac{2}{5}h$. Avec $L = 50$ cm et un lâcher à 90° ($h = 50$ cm), cela donne $r \le 20$ cm : le clou doit être au moins à 30 cm sous le point d'attache. Avec un lâcher à 25 cm, $r \le 10$ cm, soit un clou à 40 cm. Ce résultat demande la force qui courbe la trajectoire (porte fermée « le mouvement »). Il reste donc dans les notes du concepteur.

**Énergie** : 100 g soulevés de 20 cm rangent $0{,}1 \times 9{,}81 \times 0{,}2 = 0{,}196$ J, que l'on retrouve en $\tfrac{1}{2} \times 0{,}1 \times 1{,}98^2 = 0{,}196$ J.

## 6b.8 Anecdote et carte souvenir

**Face 1 — Le clou de Galilée**

Texte proposé, d'après la traduction de Crew et de Salvio : « Imagine que cette page soit un mur vertical, avec un clou planté dedans. Au clou pend une balle de plomb d'une ou deux onces, au bout d'un fil fin de quatre à six pieds. Sur le mur, trace une ligne horizontale. […] Plante un clou près de la verticale, en E ou en F : la balle remonte toujours exactement jusqu'à la ligne CD. Mais si le clou est si bas que le reste du fil ne peut atteindre la hauteur de CD, alors le fil saute par-dessus le clou et s'enroule autour. »

L'idée portée : Galilée se sert de ce montage pour rendre plausible son postulat, « les vitesses acquises en descendant des pentes différentes sont égales quand les hauteurs sont égales ». Le calcul porté : $v = \sqrt{2\,g\,h}$ ne dépend que de $h$.

**Face 2 — « Vrai ou légende ? »** proposé : « La balle remonte *exactement* jusqu'à la ligne. »
Réponse : **presque**. Galilée l'écrit « exactement », mais un vrai pendule perd un peu à chaque aller-retour : l'air freine, le fil frotte sur le clou. C'est la porte fermée vers la chaleur. P. Palmieri (*British Journal for the History of Science*, 2009) a refait les expériences de Galilée sur les pendules et juge ses preuves moins décisives que le livre ne le laisse croire (résumé lu ; article non lu en entier).

**Image possible** : la figure du pendule au clou dans l'édition de Leyde de 1638 (p. 167 selon une source italienne). Elle est dans le domaine public ; la licence de la numérisation est à vérifier (Museo Galileo, Wikimedia Commons, Gallica).

**Sources vérifiées le 19 novembre 2026**

| Affirmation | Source | Statut |
|---|---|---|
| Le passage est dans la troisième journée, Dover p. 170–171, Édition nationale [206]–[207] ; les citations « two finger-breadths », « four to six feet long », « at E or F » ; le but : le postulat des hauteurs égales | Galilée, *Two New Sciences*, trad. Crew et de Salvio, texte en ligne, université de Virginie : https://galileoandeinstein.phys.virginia.edu/tns_draft/tns_160to243.html | vérifié |
| « the rise of the ball always terminating exactly on the line CD » ; « the thread leaps over the nail and twists itself about it » | citation de Crew et de Salvio (Dover, 1954), Simon Fraser University : https://www.sfu.ca/phys/demos/demoindex/mechanics/mech1m/stopped_pendulum.html | vérifié |
| *Discorsi*, Leyde, 1638, p. 167 ; le pendule « interrompu » | S. Sgrignoli, université de Pavie : https://fisica.unipv.it/percorsi/pdf/perdono.pdf | vérifié (résumé) |
| Galilée et ses pendules, preuves moins décisives que le texte ne le dit | P. Palmieri, *BJHS* (2009) : https://www.cambridge.org/core/journals/british-journal-for-the-history-of-science/article/phenomenology-of-galileos-experiments-with-pendulums/494C00BA710DB3244C683CDE216457B9 | résumé seulement |
| Galilée aveugle et à Arcetri en 1638 | — | **à vérifier** |

## 6b.9 Pastille étymologique

| Terme | Pastille | Type | Source |
|---|---|---|---|
| **potentielle** | « Du latin *potentialis*, de *potentia*, la puissance. Ce qui est "en puissance" n'agit pas encore, mais pourrait agir. "Énergie potentielle" apparaît en français en 1869 ; l'anglais *potential energy*, en 1853 ; le latin *vis potentialis*, en 1744. Chez Aristote, l'*energeia* (l'acte) s'opposait à la *dunamis* (la puissance). L'expression réunit les deux. Ne pas la prendre au pied de la lettre : l'énergie potentielle n'est pas "pas encore de l'énergie". » | 2 | TLF, « potentiel » : https://www.cnrtl.fr/etymologie/potentiel. L'opposition chez Aristote vient de `PASTILLES-ETYMOLOGIQUES.md` : **à recouper** |

## 6b.10 Liens entre disciplines

- **Mathématiques** : aire d'un rectangle et aire d'un triangle (épisode 5) ; la racine carrée ; le carré caché $v^2$ et $h$ (jonction M4–O6b). Ce qui est exact dans la figure (la ligne CD) est approché dans le monde (le frottement).
- **Chimie** : « défaire coûte, refaire rend » (C2) ; monter la bille ressemble à séparer deux atomes, avec une différence que 7 montrera : la bille ne revient pas toute seule si on la pose sur une étagère, la liaison rompue non plus.
- **Électricité** : jonction O6b–É6, la tension comme hauteur.
- **Vie courante** : toboggans, balançoire, montagnes russes (la boucle et le clou trop bas).
- **Programmes** :
  - cycle 4 : « Énergies cinétique (relation Ec = ½ mv²), potentielle (dépendant de la position) » ; « Utiliser la conservation de l'énergie » (BOEN 2020) ;
  - **première spécialité** (BO spécial n° 1 du 22 janvier 2019) : « Établir et utiliser l'expression de l'énergie potentielle de pesanteur pour un système au voisinage de la surface de la Terre » ; « Exploiter la conservation de l'énergie mécanique dans des cas simples : chute libre en l'absence de frottement, oscillations d'un pendule en l'absence de frottement » ; « Expression du travail dans le cas d'une force constante ». Le programme ajoute : « l'étude de la mécanique fournit d'excellentes opportunités de faire référence à l'histoire des sciences ». L'épisode 6b est presque une séance de première, faite avec un collégien.

## 6b.11 Points fragiles et décisions

**Points fragiles**
1. **« Exactement »** : Galilée l'écrit, la simulation le fait, le monde ne le fait pas. Il faut le dire sur la carte.
2. **Le clou trop bas** : c'est le moment le plus spectaculaire, et on ne peut pas l'expliquer. Le montrer sans l'expliquer respecte la règle « ce qui est admis est dit ».
3. **La racine et son signe** : $v$ négatif peut troubler un collégien. Formule proposée : « la vitesse sans son sens ».
4. **Le piège Giac des m/s²** (6b.6).
5. **Durée** : l'épisode est plus court que 6a. Il peut absorber la phase « prouver » 3.4.

**Décisions pour 6b**
- **D6. Expliquer la condition $r \le \tfrac{2}{5}h$ du clou trop bas ?** (a) non, montrer seulement ; (b) au niveau « prouver ». → **(a)** : elle demande la force centripète, qui est derrière une porte fermée.
- **D7. Mesurer la vitesse au point bas avec une barrière (lecture repliée) ?** (a) oui, mesure faite pour le joueur ; (b) non, seulement la prévoir. → **(a)** : la règle « prévoir puis comparer » du cadrage.
- **D8. Écrire $g$ en N/kg partout pour éviter le piège Giac ?** (a) oui ; (b) écrire m/s² et appliquer `mksa` en coulisse. → **(a)**, cohérent avec les épisodes 1 à 6a.

---

# ÉPISODE 7 — « La liaison-ressort »

Passerelle vers la chimie. Question de départ, posée à la porte de 6b : « Entre deux atomes collés l'un à l'autre, y a-t-il aussi un ressort ? »

## 7.0 Ce que j'ai vérifié avant de scénariser

Les idées de la commande, examinées une par une :

| Idée | Verdict | Pourquoi |
|---|---|---|
| Une molécule diatomique comme deux masses reliées par un ressort | **retenue** | modèle classique, et le seul qui relie directement la zone à la chimie |
| La vibration d'une liaison, sa fréquence, la spectroscopie infrarouge | **retenue** | les nombres sont dans les tables (NIST, Huber et Herzberg) et la spectroscopie IR est au programme de première et de terminale |
| La raideur en N/m, comparée au ressort du jeu | **retenue** | H–Cl : 480 à 516 N/m, selon qu'on part de la raie observée ou de la constante corrigée. C'est « quelques centaines de N/m », comme annoncé. C–O : 1 900 N/m |
| La masse réduite | **niveau « prouver »** | au niveau « voir », le chlore, 35 fois plus lourd, sert de mur ; l'erreur est de 3 % |
| L'effet isotopique H–Cl contre D–Cl | **retenue, comme défi** | c'est exactement le 3a (même ressort, autre masse), et les tables montrent que la raideur ne change pas (516 N/m les deux) |
| Morse, la liaison qui casse | **retenue, en scène courte** | elle explique l'écart restant de l'effet isotopique et se rattache à « l'énergie de liaison » de seconde |
| Accroche datée : Herschel (1800), Coblentz (1905), premiers spectres | **Herschel pour l'accroche ; Imes et Loomis (1919–1920) pour la carte** | voir 7.8 |
| La porte vers C4 | **retenue**, sous deux formes | la raie de pliage de l'eau (voir), et le rapport O–H / O–D qui donne 16 et pas 8 (prouver) |

## 7.1 Les 11 étapes de la matrice

### Étape 1 — Accroche (Slough, près de Londres, 1800)

- **Texte** : « 1800. William Herschel, l'astronome qui a découvert la planète Uranus, fait passer la lumière du Soleil dans un prisme. Il pose des thermomètres aux bulbes noircis dans chaque couleur. Le rouge chauffe plus que le bleu. Puis il pose un thermomètre juste après le rouge, là où l'on ne voit plus rien. Il chauffe encore plus. »
- **La question** : « Une lumière qu'on ne voit pas. Qu'est-ce qu'elle secoue, quand elle chauffe ? »
- **Lien avec la carte** : 1800 est aussi l'année de la pile de Volta et de l'électrolyse (C1). Ce serait la troisième ligne à toucher cette date (`CARTE.md`, section 7).

### Étape 2 — Dispositif

Deux mondes, comme dans la ligne de l'eau : ce qu'on voit et ce qu'on modélise.

| Phase | Consigne | Doigt | On voit |
|---|---|---|---|
| Le spectromètre | « Un tube de verre rempli de chlorure d'hydrogène, un gaz. D'un côté, une lampe qui donne de la lumière infrarouge. De l'autre, un détecteur qui mesure ce qui traverse, couleur par couleur. » | aucun | le montage, et un graphique vide : « lumière qui traverse » en fonction de la longueur d'onde, de 2 à 6 µm |
| La molécule | « Dans le gaz, des molécules faites de deux atomes : un hydrogène (petit, blanc) et un chlore (gros, vert). Les couleurs sont une convention (épisode C3). » | toucher la molécule pour la faire tourner | deux boules de modèles moléculaires |
| Le modèle | « On remplace la liaison par un petit ressort. » | aucun | la tige devient un ressort |
| Ce qu'on admet | « Ici, la molécule ne tourne pas sur elle-même. Le ressort obéit à $F = k\,x$ pour de petits écarts. La lumière agit sur la molécule comme une main qui pousse en rythme. » | ouvrir le bloc | le bloc |
| L'échelle | « Tout ce que tu vas voir est agrandi cent millions de fois, et ralenti cent mille milliards de fois. » | aucun | une règle graduée en nanomètres ; un chronomètre en femtosecondes |
| Geste vécu | « Pousse une balançoire : si tu pousses au bon rythme, elle monte haut ; à contretemps, elle ne monte pas. » | aucun | dessin d'une balançoire |

**Version à refaire chez soi** : l'expérience de Herschel. Un prisme, trois thermomètres aux bulbes peints en noir, une boîte en carton posée au soleil. Selon le protocole du Caltech, la différence apparaît en une minute environ ; l'exemple donné passe de 76 °F à l'ombre à 80 °F dans le bleu, 83 °F dans le jaune et 86 °F juste après le rouge. Convertis : environ 24 °C, puis 27, 28 et 30 °C. **Sécurité** : ne jamais regarder le Soleil, ni à travers le prisme.

### Étape 3 — Échauffement

| Question | Situation et demande | Bonne réponse | Détour |
|---|---|---|---|
| 1 | « Une masse oscille au bout d'un ressort, $T = 2\pi\sqrt{m/k}$. On la remplace par une masse deux fois plus lourde. La période est multipliée par ? » | $\sqrt{2} \approx 1{,}41$ | rappel du 3a : masse quadruplée, période doublée |
| 2 (sème l'idée) | « Un ressort relie un camion et une bille. On l'étire, puis on lâche. Qui bouge le plus ? » | la bille | les deux reçoivent la même force (seconde : actions réciproques) ; la bille, plus légère, change de vitesse plus vite (3a) |
| 3 | « Un aller-retour dure un dix-millième de seconde. Combien d'allers-retours en une seconde ? » | 10 000 | une ligne : diviser 1 par la durée d'un aller-retour. On prépare $f = 1/T$ |

### Étape 4 — Pari (scène 1)

| Phase | Consigne | Doigt | On voit | Mauvaise réponse |
|---|---|---|---|---|
| La raie | « La lumière traverse le gaz partout, sauf vers 3,5 µm : là, elle est presque arrêtée. » | aucun | le spectre de H–Cl, avec un creux à 3,46 µm | — |
| Le pari | « À ton avis, que fait la molécule avec cette lumière-là ? Rien ; elle la renvoie ; elle s'en sert pour vibrer. » | toucher | gardé dans le carnet | aucune n'est jugée maintenant |

### Étape 5 — Manipulation (scène 2, « pousser au bon rythme »)

| Phase | Consigne | Doigt | On voit | Mauvaise réponse |
|---|---|---|---|---|
| 2.1 Pousser | « Tu es la lumière. Pousse la molécule en rythme : tourne la molette du rythme. » | une molette, de 2 à 6 µm (ou de 50 à 150 000 milliards de poussées par seconde) | la molécule vibre à peine, sauf à un rythme : alors l'étirement grandit de poussée en poussée | — |
| 2.2 Le creux | « Note le rythme où elle vibre le plus. » | relâcher la molette sur le maximum | un point se pose sur le spectre : c'est le creux à 3,46 µm. « La lumière est absorbée quand elle pousse au rythme de la liaison. » | si le joueur s'arrête loin du maximum : la molécule vibre peu, et la lumière passe |
| 2.3 La lecture | « Combien de poussées par seconde ? » | toucher la valeur | $f = c/\lambda = 8{,}65 \times 10^{13}$ Hz, calculée par Giac à partir de la longueur d'onde lue et de la vitesse de la lumière admise | — |
| 2.4 La durée | « Combien dure un aller-retour de la liaison ? » | tuiles : $T = 1/f$ | $1{,}16 \times 10^{-14}$ s, soit 11,6 femtosecondes | si le joueur multiplie : « Ton calcul donne un aller-retour de 86 mille milliards de secondes : plus de deux millions d'années. » |
| 2.5 Le pari relu | | | « La molécule s'en sert pour vibrer » : relu avec la conséquence des autres réponses | — |

### Étape 6 — Flèches (scène 3, « le mur de chlore »)

| Phase | Consigne | Doigt | On voit | Mauvaise réponse |
|---|---|---|---|---|
| 3.1 Deux forces | « Le ressort est étiré. Il tire l'hydrogène vers le chlore et le chlore vers l'hydrogène. » | toucher la flèche la plus longue | les deux flèches sont **égales** | si le joueur choisit l'une : « Si l'une était plus grande, la molécule partirait toute seule d'un côté. » |
| 3.2 Qui bouge ? | « Même force, mais le chlore est 35 fois plus lourd. » | lâcher | l'hydrogène fait presque tout le chemin ; le chlore bouge 35 fois moins | — |
| 3.3 Le mur | « Le chlore bouge si peu qu'on peut le prendre pour un mur. » | aucun | la molécule devient le ressort horizontal de l'épisode 5 : un mur, un ressort, une petite masse | — |
| 3.4 (prouver) La masse réduite | « Si l'on tient compte du chlore qui bouge un peu, la masse qui oscille vaut $\mu = \dfrac{m_1\,m_2}{m_1+m_2}$. » | carte « prouver » | 0,980 u au lieu de 1,008 u : 3 % de moins | — |

### Étape 7 — Formule (scène 4, « la raideur d'une liaison »)

| Phase | Consigne | Doigt | On voit |
|---|---|---|---|
| 4.1 En mots | « On connaît la masse de l'hydrogène et la durée d'un aller-retour. On cherche la raideur. » | aucun | $T = 2\pi\sqrt{m/k}$ |
| 4.2 Isoler $k$ | « Élève les deux membres au carré, puis isole $k$. » | gestes du 3b | $k = \dfrac{4\pi^2 m}{T^2}$ |
| 4.3 Calculer | « Avec $m = 1{,}674 \times 10^{-27}$ kg (une valeur de table) et ton $T$. » | toucher les valeurs | 495 N/m (Giac) |
| 4.4 Comparer | « Ton ressort souple de l'épisode 2 faisait 4 N/m. » | aucun | **124 fois plus raide.** « Accroche un litre d'eau à cette liaison, si elle tenait : elle s'allongerait de 2 cm. Mais elle casserait avant (scène 6). » |
| 4.5 (prouver) | « Avec la masse réduite : » | carte | 481 N/m. Les tables donnent 516 N/m : la différence vient de la scène 6 |

### Étape 8 — Défi (scène 5, « l'hydrogène lourd »)

| Phase | Consigne | Doigt | On voit | Mauvaise réponse |
|---|---|---|---|---|
| 5.1 Situation | « Il existe un hydrogène deux fois plus lourd, le deutérium : un neutron de plus dans le noyau. Les électrons, qui font la liaison, ne changent pas. Le ressort reste le même. » | aucun | D–Cl à côté de H–Cl | — |
| 5.2 Pari | « Où sera la raie de D–Cl ? Au même endroit, plus loin vers les grandes longueurs d'onde, ou plus près ? » | toucher | — | — |
| 5.3 Le calcul | « Divise la formule de D–Cl par celle de H–Cl, comme tu as fait pour l'horloge de Richer. » | geste « diviser deux égalités » | $\dfrac{T_D}{T_H} = \sqrt{\dfrac{m_D}{m_H}} = 1{,}41$ ; $k$ disparaît | si le joueur prévoit « deux fois » : « Avec deux fois plus de temps, la raie serait à 6,9 µm. Regarde où elle est. » |
| 5.4 La prévision | « Une période 1,41 fois plus longue donne une longueur d'onde 1,41 fois plus grande. » | aucun | prévision : $3{,}465 \times 1{,}414 = 4{,}90$ µm |
| 5.5 La mesure | « Voici le spectre de D–Cl. » | aucun | raie observée à 4,78 µm. **Écart : 2,4 %** |
| 5.6 (prouver) | « Le chlore n'est pas un mur. » | carte | avec la masse réduite, la prévision tombe à 4,83 µm : il reste 1 %. « Ce dernier pour-cent, c'est la liaison qui mollit (scène 6). » |

La scène redonne trois nombres, du plus simple au plus fin : **4,90 (mur) ; 4,83 (masse réduite) ; 4,78 (mesure)**. C'est la « distance entre les mathématiques et la mesure » que Jérôme veut montrer, rendue visible deux fois.

### Scène 6 — La liaison qui casse (avant la trouvaille)

| Phase | Consigne | Doigt | On voit |
|---|---|---|---|
| 6.1 Étirer | « Tire l'hydrogène loin du chlore, avec le doigt. » | glisser | au début, l'effort grandit comme pour un ressort ; puis il **cesse de grandir**, diminue, et la liaison lâche. La vibration du téléphone suit (substitut de force, règle du cadrage) |
| 6.2 Deux courbes | « Compare l'énergie rangée dans un vrai ressort et dans la liaison. » | aucun | la parabole du ressort (épisode 5) et la courbe de Morse, qui se couche et plafonne : c'est l'**énergie de liaison** |
| 6.3 Le chiffre | « Pour casser une liaison H–Cl, il faut environ 431 kJ par mole de molécules. » | aucun | soit $7{,}2 \times 10^{-19}$ J pour une seule molécule |
| 6.4 Ce que ça explique | « Plus on étire, plus le ressort mollit. Un ressort plus mou vibre plus lentement : la raie est un peu plus loin que prévu. » | aucun | retour sur le défi : les 1 % restants |

### Étape 9 — Trouvaille

- **Noms** : liaison chimique (covalente), vibration d'une liaison, spectre d'absorption, infrarouge, effet isotopique, énergie de liaison ; au niveau « prouver », la masse réduite.
- **Le nom de toute la zone arrive ici** : « Une masse, une force qui ramène proportionnelle à l'écart, une vibration sinusoïdale : c'est un **oscillateur harmonique**. Tu en as vu cinq : le ressort, le pendule, l'ombre du cercle, la balançoire, la liaison. » (À valider : voir D15.)
- **Le geste vécu revient** : la balançoire poussée au bon rythme.
- **Pastilles** : liaison, molécule, atome, spectre, infrarouge, isotope, harmonique.

### Étape 10 — Carte souvenir

Voir 7.8 : Imes et Loomis, les raies doublées et les isotopes du chlore. « Vrai ou légende ? » : l'air laisse passer l'infrarouge (Tyndall, 1859).

### Étape 11 — Porte vers C4

| Phase | Consigne | Doigt | On voit |
|---|---|---|---|
| Porte « voir » | « Voici le spectre de la vapeur d'eau. Deux raies vers 2,7 µm : des liaisons O–H qui s'étirent. Une raie vers 6,3 µm : quelque chose **plie**. Avec deux atomes et un ressort, peut-on plier ? » | toucher une réponse : oui, non | la molécule à deux atomes ne peut que s'étirer ; l'animation de l'eau qui plie, en V |
| La question | « Combien d'atomes faut-il pour plier ? Et qui a décidé que l'eau en a trois ? » | — | lien vers C4, « Pourquoi $\mathrm{H_2O}$ et pas $\mathrm{HO}$ ? » |
| Carte « prouver » | « Le chimiste mesure la raie O–H, puis O–D, où un deutérium remplace l'hydrogène. Le rapport des deux dépend de la masse de l'oxygène. Si l'oxygène pesait 8, le rapport vaudrait 1,342 ; s'il pesait 16, 1,374. On mesure 1,374. » | — | « Le spectre vote pour 16 : la réponse de Cannizzaro, cent ans plus tard, par une autre voie. » |
| Clin d'œil | « $\mathrm{HO}$ existe : c'est le radical hydroxyle, dans les flammes et la haute atmosphère. Ce n'est pas l'eau. » | — | sa raie à 2,8 µm |

**Prudence** : la carte « prouver » de la porte est un anachronisme assumé. Le spectre de O–H et O–D date du XXe siècle, la question de C4 de 1808–1860. Elle sert à dire que la réponse de C4 est confirmée par une voie indépendante, pas que Cannizzaro avait ces mesures. De plus, elle ne marche qu'avec les constantes **corrigées** des tables (rapport 1,3741). Avec les raies brutes (rapport 1,356), la même formule donne 10,6 et ne tranche plus. Il faut donc dire « les tables », pas « la raie ».

## 7.2 Carnet reçu et transmis

| | Contenu |
|---|---|
| **Reçu** | $T = 2\pi\sqrt{m/k}$ (3b) ; « même ressort, autre masse » (3a) ; le ressort horizontal contre un mur (5) ; la parabole $\tfrac{1}{2}k\,x^2$ (5) ; « défaire coûte » (6b, C2) ; le geste « diviser deux égalités » (6a) ; le modèle à boules (C1 à C3, si la ligne de l'eau a été jouée) |
| **Établi** | le pari ; $\lambda$, $f$, $T$ de H–Cl ; $k \approx 500$ N/m ; la prévision et la mesure pour D–Cl ; la courbe de Morse |
| **Transmis** à C4 | « une molécule à deux atomes ne peut que s'étirer » ; la raie de pliage de l'eau ; au niveau « prouver », le rapport O–H / O–D qui vote pour 16 |
| **Transmis** aux portes fermées | la résonance (la balançoire), l'oscillateur quantifié de Planck (les niveaux de vibration), l'effet de serre (enseignement scientifique) |

## 7.3 Tableau des valeurs

| Valeur | Symbole | Unité | Origine | Détail |
|---|---|---|---|---|
| Longueur d'onde absorbée par H–Cl | $\lambda_H$ | µm | **lue** sur le spectre | « lecture repliée » : le spectromètre contient un prisme ou un réseau. Valeur : 3,465 µm (raie mesurée par Imes en 1919 : 3,46 µm) |
| Vitesse de la lumière | $c$ | m/s | **admise** | $2{,}998 \times 10^8$ m/s |
| Fréquence | $f$ | Hz | **calculée** : $c/\lambda$ | $8{,}65 \times 10^{13}$ Hz |
| Période de la vibration | $T$ | s | **calculée** : $1/f$ | $1{,}156 \times 10^{-14}$ s |
| Masse de l'atome d'hydrogène | $m_H$ | kg | **admise** (table) | $1{,}674 \times 10^{-27}$ kg ; « c'est la ligne de l'eau, et sa balance, qui diront d'où vient ce nombre » |
| Raideur (modèle du mur) | $k$ | N/m | **calculée** : $4\pi^2 m_H / T^2$ | 495 N/m |
| Masse du chlore, en masses d'hydrogène | — | — | **admise** | 35 (34,97 u) |
| Masse réduite (prouver) | $\mu$ | u | **calculée** | 0,980 u |
| Raideur (masse réduite) | $k$ | N/m | **calculée** | 481 N/m |
| Raideur des tables | $k_e$ | N/m | **admise** (calculée par d'autres, à partir de $\omega_e = 2990{,}95$ cm⁻¹) | 516 N/m ; « corrigée de la liaison qui mollit » |
| Masse du deutérium | $m_D$ | — | **admise** | 2,014 u, soit 2 fois l'hydrogène à 0,1 % près |
| Longueur d'onde prévue pour D–Cl (mur) | — | µm | **calculée** | 4,90 µm |
| Longueur d'onde prévue (masse réduite) | — | µm | **calculée** | 4,83 µm |
| Longueur d'onde mesurée pour D–Cl | $\lambda_D$ | µm | **lue** | 4,78 µm (2091 cm⁻¹) |
| Énergie de liaison H–Cl | $D$ | kJ/mol | **admise** (table) | 431 kJ/mol, valeur courante des manuels, **à recouper** |
| Énergie pour une molécule | — | J | **calculée** : $D/N_A$ | $7{,}2 \times 10^{-19}$ J |

## 7.4 Ce qu'on admet

Bloc du dispositif :
- Ici, la molécule ne tourne pas sur elle-même. En vrai, elle tourne aussi, et la raie se découpe en dizaines de petites raies. C'est ce qu'Imes a vu en 1919.
- Un atome n'est pas une boule, une liaison n'est pas un ressort. C'est un modèle, et la scène 6 montre où il cesse de marcher.
- La lumière pousse la molécule comme une main pousse une balançoire. Pourquoi elle peut le faire : parce que la molécule H–Cl porte des charges un peu séparées (le chlore attire les électrons). Une molécule faite de deux atomes identiques, comme l'azote ou l'oxygène de l'air, n'est pas poussée.
- En vrai, la vibration d'une molécule ne peut prendre que certaines énergies, par paliers. C'est une porte fermée : l'oscillateur de Planck.

Bloc de la scène 4 :
- La masse de l'atome d'hydrogène est une valeur de table. Nous ne l'avons pas pesée.
- On prend le chlore pour un mur (niveau « voir »).

Bloc de la scène 5 :
- Le deutérium ne change pas la liaison : seule la masse change. C'est ce que disent les tables (516 N/m pour H–Cl comme pour D–Cl).

Bloc de la scène 6 :
- L'énergie de liaison est une valeur de table.
- La courbe de Morse est un modèle, elle aussi : plus juste que le ressort, pas exacte.

## 7.5 Gestes algébriques et ajouts à l'arbre

| Geste | Exemple | Nouveau ? |
|---|---|---|
| Calculer une fréquence, puis une période | $f = c/\lambda$ ; $T = 1/f$ | **oui** : l'inverse d'une grandeur, avec les puissances de 10 |
| Isoler $k$ dans $T = 2\pi\sqrt{m/k}$ | $k = 4\pi^2 m / T^2$ | non (3b) |
| Diviser deux égalités membre à membre | $\frac{T_D}{T_H} = \sqrt{\frac{m_D}{m_H}}$ | non (introduit dans 6a) |
| Multiplier une longueur d'onde par un rapport | $4{,}90 = 3{,}465 \times 1{,}414$ | non |
| (prouver) La masse réduite | $\mu = \dfrac{m_1\,m_2}{m_1+m_2}$ | **oui** : quotient d'un produit par une somme |
| (prouver) Résoudre pour la masse de l'oxygène | $R^2 = \dfrac{2(x+1)}{x+2}$, donc $x = \dfrac{2 - 2R^2}{R^2 - 2}$ | **oui** : une équation où l'inconnue est en haut et en bas ; Giac résout |
| L'arbre doit afficher les puissances de 10 | $1{,}16 \times 10^{-14}$ | **oui** : la notation scientifique dans les nombres |

## 7.6 Vérifications par Giac

| Calcul envoyé | Réponse | Ce qu'on en tire |
|---|---|---|
| `convert(2.998e8_(m/s)/3.465e-6_m,_Hz)` | `8.65223665224e+13_Hz` | la fréquence de H–Cl |
| `convert(2.998e8_(m/s)/4.78e-6_m,_Hz)` | `6.2719665272e+13_Hz` | celle de D–Cl |
| `solve(T=2*pi*sqrt(m/k),k)` | `[4*m*pi^2/T^2]` | isoler $k$ |
| `convert(4*pi^2*1.674e-27_kg/(1.156e-14_s)^2,_(N/m))` | `494.537833821_(N/m)` | la raideur, modèle du mur |
| `convert(4*pi^2*1.674e-27_kg*(8.652e13_Hz)^2,_(N/m))` | `494.70717807_(N/m)` | même chose en partant de $f$ |
| `convert(4*pi^2*1.674e-27_kg*(8.652e13_Hz)^2,_(N/kg))` | **erreur** (unités) | un refus qui enseigne : une raideur n'est pas une pesanteur |
| `convert(4*pi^2*(1.0078*34.969/(1.0078+34.969))*1.66054e-27_kg/(1/(8.652e13_Hz))^2,_(N/m))` | `480.70333487_(N/m)` | la raideur avec la masse réduite |
| `assume(k>0);assume(mH>0);assume(mD>0);simplify((2*pi*sqrt(mD/k))/(2*pi*sqrt(mH/k)))` | `sqrt(mD*mH)/mH` | $k$ disparaît du rapport : c'est $\sqrt{m_D/m_H}$ |
| `evalf(2885.98/sqrt(2.014102/1.007825))` | `2041.48…` | prévision du mur en cm⁻¹, soit 4,90 µm |
| `subst(m1*m2/(m1+m2),[m1,m2],[1.007825,34.968853])` | `0.979592509201` | la masse réduite de H–Cl |
| `convert(9.81_(N/kg)/516_(N/m),_cm)` | **erreur** (unités) | il manque la masse accrochée : avec 1 kg, on trouve 1,9 cm. Ce refus est utile à la phase 4.4 |
| `solve(R^2=2*(x+1)/(x+2),x)` | `[(-2*R^2+2)/(R^2-2)]` | la masse de l'oxygène tirée du rapport |
| même formule avec $R = 3737{,}76/2720{,}24$ | `15.86` | 16, et pas 8 (avec H = 1 et D = 2 ; avec les masses exactes, python3 donne 16,2) |

Remarque : `evalf(simplify(…) | m1=… and m2=…)` a laissé une lettre non remplacée, et Giac a signalé que `m2` était déjà une variable globale. Dans le jeu, il faut employer `subst` et des noms de variables propres à chaque activité.

## 7.7 Ordres de grandeur (python3)

**Raideurs et fréquences des liaisons**

Les nombres d'onde fondamentaux $\tilde\nu_0$ sont ceux des raies observées. Les constantes $\omega_e$ sont celles des tables, corrigées de la liaison qui mollit (Huber et Herzberg, via le NIST). On a $k = \mu\,(2\pi c\,\tilde\nu)^2$.

| Liaison | $\mu$ (u) | $\tilde\nu_0$ (cm⁻¹) | $\lambda$ | $f$ | $T$ | $k$ (raie) | $k$ (table, $\omega_e$) |
|---|---|---|---|---|---|---|---|
| H–³⁵Cl | 0,980 | 2886 | 3,465 µm | $8{,}65 \times 10^{13}$ Hz | 11,6 fs | 481 N/m | 516 N/m ($\omega_e = 2990{,}95$) |
| D–³⁵Cl | 1,904 | 2091 | 4,782 µm | $6{,}27 \times 10^{13}$ Hz | 16,0 fs | 491 N/m | **516 N/m** ($\omega_e = 2145{,}16$) |
| C–O (monoxyde de carbone) | 6,856 | 2143 | 4,666 µm | $6{,}43 \times 10^{13}$ Hz | 15,6 fs | 1856 N/m | 1902 N/m ($\omega_e = 2169{,}81$) |
| O–H (radical) | 0,948 | 3570 | 2,801 µm | $1{,}07 \times 10^{14}$ Hz | 9,3 fs | 712 N/m | 780 N/m ($\omega_e = 3737{,}76$) |
| O–D (radical) | 1,789 | 2632 | 3,799 µm | $7{,}89 \times 10^{13}$ Hz | 12,7 fs | 730 N/m | 780 N/m ($\omega_e = 2720{,}24$) |
| H–H | 0,504 | 4161 | 2,403 µm | $1{,}25 \times 10^{14}$ Hz | 8,0 fs | 514 N/m | 575 N/m |
| H–F | 0,957 | 3961 | 2,524 µm | $1{,}19 \times 10^{14}$ Hz | 8,4 fs | 885 N/m | 966 N/m |
| N≡N (azote) | 7,002 | 2330 | 4,292 µm | $6{,}99 \times 10^{13}$ Hz | 14,3 fs | 2239 N/m | 2295 N/m |

Ce que ce tableau montre :
- **Quelques centaines de N/m pour une liaison simple** (H–Cl, H–H, O–H) ; environ 2 000 N/m pour une liaison triple (C≡O, N≡N). Une liaison triple est environ quatre fois plus raide qu'une liaison simple : une belle question pour la ligne de l'eau (« pourquoi des liaisons doubles ? », décision 5 de `LIGNE-CHIMIE-EAU.md`).
- **H–Cl et D–Cl ont la même raideur dans les tables** (516 N/m) : le deutérium ne change pas le ressort. C'est l'hypothèse du défi, et elle est vérifiée.
- **H–H et N≡N n'absorbent pas l'infrarouge** (deux atomes identiques) : leurs nombres viennent d'autres mesures (Raman). C'est le « vrai ou légende ? » de la carte.

**Comparaisons pour l'enfant**
- Ressort souple du jeu : 4 N/m. H–Cl : 495 N/m (mur), soit **124 fois plus raide**.
- 1 kg (9,81 N) accroché à un ressort de 516 N/m : allongement de **1,9 cm**.
- En une seconde, la liaison H–Cl fait $8{,}65 \times 10^{13}$ allers-retours. Une horloge qui bat la seconde mettrait **2,7 millions d'années** pour battre autant de fois.

**L'effet isotopique**

| Modèle | Rapport $\lambda_D/\lambda_H$ | Prévision pour D–Cl |
|---|---|---|
| le chlore est un mur : $\sqrt{m_D/m_H}$ | 1,4137 | 4,90 µm (2041 cm⁻¹) |
| masse réduite : $\sqrt{\mu_D/\mu_H}$ | 1,3943 | 4,83 µm (2070 cm⁻¹) |
| raie observée | 1,3802 | **4,78 µm** (2091 cm⁻¹) |
| constantes corrigées des tables ($\omega_e$) | 1,3943 | identique à la masse réduite |

La masse réduite prévoit exactement le rapport des constantes corrigées (1,3943 contre 1,3943). L'écart restant avec la raie brute vient donc de la liaison qui mollit. C'est la meilleure preuve à montrer au niveau « prouver ».

**Les isotopes du chlore (carte)** : entre H–³⁵Cl et H–³⁷Cl, l'écart relatif vaut $1 - \sqrt{\mu_{35}/\mu_{37}} = 7{,}57 \times 10^{-4}$. Sur la raie de 1,76 µm étudiée par Imes, cela fait **13,3 Å**. Loomis annonçait 13 Å en 1920. Sur la raie de 3,46 µm, l'écart vaut 26 Å, soit 2,2 cm⁻¹. Le chlore naturel contient environ trois fois plus de ³⁵Cl que de ³⁷Cl (75,8 % et 24,2 %, **à recouper**) : la raie satellite est environ trois fois plus faible.

**La liaison qui casse (Morse)**
- Énergie pour casser une liaison H–Cl : $D_e = 4{,}618$ eV (valeur de spectroscopie, **à recouper**), soit $7{,}40 \times 10^{-19}$ J. Avec 431 kJ/mol : $7{,}16 \times 10^{-19}$ J par molécule.
- Si la liaison était un vrai ressort de 516 N/m, cette énergie serait atteinte pour un étirement de 0,054 nm, soit **42 % de la longueur de la liaison** (0,127 nm).
- Avec le modèle de Morse ajusté sur ces nombres, la force que la liaison peut opposer plafonne à environ **7 nanonewtons**, atteints pour un étirement de 0,037 nm. Un vrai ressort opposerait 19 nN au même étirement.
- Mesure réelle, pour une liaison silicium–carbone tirée par un microscope à force atomique : **2,0 nN** (Grandbois et coll., 1999). Même ordre de grandeur. La valeur calculée ici est un plafond théorique : à température ordinaire, la liaison casse avant.

**L'eau et l'air (porte et carte)**

| Molécule | Vibration | Nombre d'onde | Longueur d'onde |
|---|---|---|---|
| H₂O | étirement symétrique | 3657 cm⁻¹ | 2,73 µm |
| H₂O | **pliage** | 1595 cm⁻¹ | **6,27 µm** |
| H₂O | étirement antisymétrique | 3756 cm⁻¹ | 2,66 µm |
| CO₂ | étirement antisymétrique | 2349 cm⁻¹ | 4,26 µm |
| CO₂ | pliage | 667 cm⁻¹ | 15,0 µm |

La Terre rayonne surtout vers 10 µm (loi de Wien, à 288 K) ; le Soleil, vers 0,5 µm. Le pliage de CO₂ à 15 µm tombe en plein dans le rayonnement de la Terre. Ce calcul est à garder pour une porte vers l'effet de serre, pas pour cet épisode.

## 7.8 Anecdote et carte souvenir

**L'accroche — Herschel, 1800**
- Herschel publie ses expériences en trois articles dans les *Philosophical Transactions* de 1800 (vol. 90). Le premier, « Investigation of the powers of the prismatic colours to heat and illuminate objects », occupe les pages 255–283. Le deuxième, « Experiments on the refrangibility of the invisible rays of the Sun », occupe les pages 284–292 ; il est lu le 24 avril 1800. Herschel conclut que la chaleur rayonnante pourrait être faite en partie d'une lumière invisible.
- Les dates de lecture des articles (17 ou 27 mars, 24 avril 1800) varient selon les sources : il faut les relire sur les numérisations, **à vérifier** avant d'en citer une.
- Les sources ne disent pas si le thermomètre au-delà du rouge était un hasard ou un essai délibéré. Une page de vulgarisation (ICMM-CSIC) affirme que c'était délibéré : à ne pas trancher sans lire Herschel.

**La carte — face 1 : « Les raies doublées »**

« 1919, université du Michigan. Elmer Imes mesure la lumière infrarouge absorbée par le chlorure d'hydrogène, avec une précision jamais atteinte. La raie se découpe en dizaines de petites raies : la molécule tourne en même temps qu'elle vibre, et elle ne tourne qu'à certaines vitesses, comme le prévoit la toute jeune théorie des quanta. Et chaque petite raie a une petite sœur, plus faible, juste à côté. En 1920, F. W. Loomis explique ces raies sœurs : le chlore existe sous deux formes, l'une de masse 35, l'autre de masse 37. Même ressort, masse un peu différente, raie un peu décalée : de 13 ångströms, calcule Loomis. »

- Le calcul porté : celui du défi, en plus fin. Le joueur peut refaire les 13 Å en une ligne, au niveau « prouver ».
- L'humain : Imes a été le deuxième Afro-Américain docteur en physique aux États-Unis (1918), plus de quarante ans après Edward Bouchet, et le premier à mener une recherche importante. À dire simplement, comme un fait, sans en faire la leçon.
- Image possible : la figure du spectre de HCl dans l'article d'Imes (*Astrophysical Journal*, 1919). Publiée avant 1929, elle est probablement dans le domaine public aux États-Unis : **à vérifier**.

**La carte — face 2 : « Vrai ou légende ? »** : « L'air que nous respirons arrête la lumière infrarouge. »
Réponse : **légende, pour l'essentiel de l'air**. En 1859, John Tyndall montre à Londres que l'oxygène, l'azote et l'hydrogène laissent passer presque toute la chaleur rayonnante, alors que la vapeur d'eau et le « gaz carbonique » l'arrêtent. Une molécule de deux atomes identiques n'a pas de charges séparées : la lumière ne la pousse pas. Trois ans plus tôt, en 1856, l'Américaine Eunice Foote avait observé que le gaz carbonique et la vapeur d'eau retiennent la chaleur, sans que Tyndall en ait eu connaissance, semble-t-il. C'est une porte vers le climat.

**Bonus** : Coblentz publie en 1905 son grand recueil de spectres infrarouges (Carnegie Institution, publication n° 35). Il montre que des groupes d'atomes, comme O–H, absorbent toujours vers les mêmes longueurs d'onde, quelle que soit la molécule. C'est la base de la spectroscopie infrarouge du lycée. Le lien précis entre les tables de groupes et le volume de 1905 est **à vérifier**.

**Bonus** : la liaison qui casse sous 2 nanonewtons (Grandbois et coll., *Science*, 1999).

**Sources vérifiées le 19 novembre 2026**

| Affirmation | Source | Statut |
|---|---|---|
| Herschel, thermomètres noircis, au-delà du rouge plus chaud ; expérience à refaire chez soi, avec ses chiffres | Caltech/IPAC, « Herschel experiment » : https://ipac.caltech.edu/Outreach/Edu/Herschel/backyard.html | vérifié |
| Les trois articles de 1800 dans les *Phil. Trans.* (vol. 90, p. 255–283 et 284–292) ; lecture le 24 avril 1800 ; la conclusion sur la lumière invisible | numérisations de l'UCSB : https://web.physics.ucsb.edu/~lecturedemonstrations/Linked%20files/Phil%20Trans%201800%20pp%20284-292.pdf ; *APS News*, février 2024 : https://www.aps.org/apsnews/2024/02/william-herschel-invisible-light | vérifié (résumés) ; dates de lecture **à vérifier** |
| Imes, doctorat en 1918 au Michigan, laboratoire de H. Randall ; premier article en novembre 1919 ; deuxième Afro-Américain docteur en physique ; HCl, HBr, HF ; preuve de deux isotopes du chlore ; rotation quantifiée | *APS News*, « This Month in Physics History », novembre 2008 : https://www.aps.org/apsnews/2008/11/elmer-imes-publishes-infrared-spectroscopy | vérifié |
| Bandes de HCl à 1,76 et 3,46 µm ; titre « Measurements on the near-infrared absorption of some diatomic gases », *Astrophysical Journal*, novembre 1919 | résumé de recherche ; *Physics Today*, « The life and work of Elmer Samuel Imes » : https://physicstoday.aip.org/features/the-life-and-work-of-elmer-samuel-imes | vérifié (résumé) |
| Loomis, « Absorption spectrum of hydrogen chloride », *Nature* 106, 179–180 (1920) : satellites des raies d'Imes à 1,76 µm, écart calculé de 13 Å | résumé de l'article : https://www.nature.com/articles/106179d0 | vérifié (résumé) ; la part de Kratzer, **à vérifier** |
| Coblentz, *Investigations of infra-red spectra*, Carnegie Institution, publication n° 35, octobre 1905 | archive.org : https://www.archive.org/download/carnegieinstitut35carn/carnegieinstitut35carn_bw.pdf ; *Spectroscopy Online*, 2025 : https://www.spectroscopyonline.com/view/william-weber-coblentz-american-physicist-and-pioneer-of-infrared-spectroscopy | vérifié (notices) |
| Tyndall, janvier 1859 : oxygène, azote et hydrogène presque transparents ; vapeur d'eau et gaz carbonique absorbants ; conférence du 10 juin 1859 à la Royal Institution ; Eunice Foote en 1856 | NASA Earth Observatory : https://earthobservatory.nasa.gov/features/Tyndall ; Royal Institution : https://www.rigb.org/node/3085 ; Climate Lab Book : https://www.climate-lab-book.ac.uk/?p=5509 | vérifié (sources secondaires) |
| Grandbois, Beyer, Rief, Clausen-Schaumann, Gaub, « How strong is a covalent bond? », *Science* 283, 1727–1730 (1999) : Si–C, 2,0 ± 0,3 nN ; Au–S, 1,4 nN | notice : https://www.citedrive.com/en/discovery/how-strong-is-a-covalent-bond | vérifié (notice) |
| Constantes de H³⁵Cl ($\omega_e = 2990{,}9463$ ; $\omega_e x_e = 52{,}8186$ ; $r_e = 1{,}2746$ Å) | NIST Chemistry WebBook (Huber et Herzberg, 1979) : https://webbook.nist.gov/cgi/cbook.cgi?ID=C7647010&Mask=1000 | vérifié |
| D³⁵Cl ($\omega_e = 2145{,}163$ ; $\omega_e x_e = 27{,}18$) | NIST : https://webbook.nist.gov/cgi/cbook.cgi?ID=C7698057&Mask=1000 | vérifié |
| ¹²C¹⁶O ($\omega_e = 2169{,}81$ ; $\omega_e x_e = 13{,}29$) | NIST : https://webbook.nist.gov/cgi/cbook.cgi?ID=C630080&Mask=1000 | vérifié |
| OH ($\omega_e = 3737{,}761$) ; OD ($\omega_e = 2720{,}24$) | NIST : https://webbook.nist.gov/cgi/cbook.cgi?ID=C3352576&Mask=1000 ; NIST CCCBDB : https://cccbdb.nist.gov/expdiatomics.asp | vérifié |
| Eau : 3657, 1595, 3756 cm⁻¹ | NIST CCCBDB : https://cccbdb.nist.gov/exp2x.asp?casno=7732185 | vérifié |
| Fondamentaux 2886 (HCl), 2091 (DCl), 2143 (CO), 3570 (OH), 2632 (OD) | calculés : $\omega_e - 2\,\omega_e x_e$, à partir des constantes ci-dessus | calculé ; valeurs observées de HCl et CO à recouper |
| HCl : 431 kJ/mol ; $D_e = 4{,}618$ eV ; CO₂ (2349 et 667 cm⁻¹) ; abondances du chlore | — | **à recouper** |

## 7.9 Pastilles étymologiques

Toutes consultées le 19 novembre 2026.

| Terme | Pastille proposée | Type | Source |
|---|---|---|---|
| **liaison** | « De *lier*, peut-être sous l'influence du latin *ligatio*. Le premier emploi connu, vers 1260, est un mot de maçon (Villard de Honnecourt) : la liaison, c'est ce qui assemble les pierres d'un pilier. La liaison chimique assemble des atomes. » | 1 | TLF : https://www.cnrtl.fr/etymologie/liaison. La date du sens chimique n'est pas donnée par le TLF : **à vérifier** |
| **molécule** | « Formé sur le latin *moles*, la masse, sur le modèle de *corpuscule* : une "petite masse". Attesté en 1674, au sens de "partie très petite d'un corps". » | 1 | TLF : https://www.cnrtl.fr/etymologie/mol%C3%A9cule |
| **atome** | « Du grec *atomos*, "qu'on ne peut pas couper", par le latin *atomus*. Le mot est français vers 1350–1400. Au XXe siècle, on a découvert que l'atome se coupe : le mot garde le nom d'une idée abandonnée. » | 2 | TLF : https://www.cnrtl.fr/etymologie/atome (le TLF donne le grec *ἄτομος* sans détailler le verbe *temnein*) |
| **spectre** | « Du latin *spectrum*, de *specere*, regarder : une apparition, un fantôme. Newton emploie *spectrum* pour l'image colorée que donne un prisme (1671 en anglais, 1720 en français, dans la traduction de son *Optique*). Le même mot veut dire fantôme et arc-en-ciel de laboratoire. » | 2 | TLF : https://www.cnrtl.fr/etymologie/spectre |
| **infrarouge** | « *Infra*, en dessous, et rouge. Le mot apparaît en 1873, chez Edmond Becquerel. Herschel avait posé son thermomètre *au-delà* du rouge, sur la table ; "en dessous" veut dire ici en dessous en fréquence : la lumière infrarouge vibre moins vite que la rouge. » | 2 | TLF : https://www.cnrtl.fr/etymologie/infrarouge. Le sens de *infra* (« au-dessous ») est classique, mais n'a pas été relu : **à recouper** |
| **isotope** | « Du grec *isos*, égal, et *topos*, le lieu : "à la même place" dans le tableau des éléments. Le mot est proposé en anglais par Frederick Soddy en 1913 et paraît en français en 1914. Même place, même chimie, même ressort ; masse différente, raie décalée. » | 1 | TLF : https://www.cnrtl.fr/etymologie/isotope |
| **harmonique** | « Du latin *harmonicus*, du grec *harmonikos*, "conforme aux lois des accords" ; lui-même de *harmonia*, l'union, la jonction (du verbe *harmozô*, joindre). C'est d'abord un mot de musique : une corde pincée donne un son pur. Un oscillateur harmonique vibre comme cette corde, régulièrement. Et le mot grec voulait déjà dire "jonction" : la liaison est un oscillateur harmonique. » | 2 | TLF : https://www.cnrtl.fr/etymologie/harmonique ; Wiktionnaire, *ἁρμονία* (« union, jonction ») et *ἁρμόζω* (« joindre, unir ») : https://fr.wiktionary.org/wiki/%E1%BC%81%CF%81%CE%BC%CE%BF%CE%BD%CE%AF%CE%B1. L'origine de l'expression « oscillateur harmonique » en physique n'a pas été trouvée : **à vérifier** |

## 7.10 Liens entre disciplines

**Chimie** (le lien le plus fort de la zone)
- La liaison du modèle à boules (C1 à C3), que le doigt étire ici : jonction O7–C4 de `CARTE.md`.
- « Défaire coûte » (C2) devient un nombre : l'énergie de liaison, 431 kJ/mol.
- Liaisons simples et triples : la raideur double ou quadruple. Une piste pour « montrer une liaison double » (décision 5 de la ligne de l'eau).
- La raie de pliage de l'eau, porte vers C4 ; au niveau « prouver », 16 et pas 8.
- Les isotopes : la masse atomique du chlore, 35,5, n'est pas entière parce que le chlore est un mélange de 35 et de 37. Une porte vers « la balance » (porte fermée de `CARTE.md`, section 8).

**Mathématiques**
- Les puissances de 10, qui arrivent pour la première fois dans le jeu.
- La racine carrée de 2 ; le rapport de deux formules.
- La masse réduite, au niveau « prouver » : $\frac{1}{\mu} = \frac{1}{m_1} + \frac{1}{m_2}$ est la même forme que deux résistances en parallèle (à garder pour la zone électricité).

**Géographie et climat** : Tyndall et Foote, la vapeur d'eau, l'effet de serre (porte fermée).

**Histoire** : 1800, l'année de Herschel, de Volta et de l'électrolyse.

**Programmes scolaires** (textes officiels lus le 19 novembre 2026)
- **Seconde** (BO spécial n° 1 du 22 janvier 2019) : « Modèle de Lewis de la liaison », « Approche de l'énergie de liaison » : « Associer qualitativement l'énergie d'une liaison entre deux atomes à l'énergie nécessaire pour rompre cette liaison » ; « Isotopes. Identifier des isotopes » ; « Caractériser un rayonnement monochromatique par sa longueur d'onde » ; « Dispersion de la lumière blanche par un prisme ». **Tout l'épisode 7 tient dans le programme de seconde de Côme**, sauf la fréquence de la lumière ($c = \lambda f$), qui est en première.
- **Première spécialité** : « Identification des groupes caractéristiques par spectroscopie infrarouge » : « Exploiter, à partir de valeurs de référence, un spectre d'absorption infrarouge » ; « Utiliser des modèles moléculaires ou des logiciels pour visualiser la géométrie de molécules ».
- **Terminale spécialité** : « Spectroscopie infrarouge et UV-visible » : « Exploiter, à partir de données tabulées, un spectre d'absorption infrarouge ou UV-visible pour identifier un groupe caractéristique ». Aucun pendule, aucun oscillateur dans ce programme (recherche faite sur l'annexe).
- **Cycle 4** : les molécules et les atomes ; l'énergie et ses formes. Pour Saul, l'épisode 7 se joue au niveau « voir » : le mur, la balançoire, le chiffre de 124 fois.
- **Enseignement scientifique de terminale** (le climat, l'effet de serre) : lien probable, mais le texte n'a pas été relu. **À vérifier**.

## 7.11 Points fragiles et décisions

**Points fragiles**
1. **La résonance est une porte fermée** (`CADRAGE.md`, section 5), et l'épisode 7 s'appuie dessus. Proposition : l'admettre ouvertement, par la balançoire, sans calcul.
2. **Les quanta** : l'image du ressort classique est fausse en détail (les niveaux de vibration). Le bloc « ce qu'on admet » doit le dire en une ligne, sans l'expliquer.
3. **Les unités des chimistes** : le nombre d'onde en cm⁻¹ est l'unité des spectres du lycée, mais il est déroutant. Proposition : longueur d'onde en µm pour tous, et le nombre d'onde en pastille « comment l'écrivent les chimistes », pour Côme.
4. **Les trois raideurs (481, 495, 516 N/m)** : trop de nombres pour un même objet. Au niveau « voir », un seul nombre (environ 500 N/m, « quelques centaines ») ; au niveau « prouver », les trois, avec ce que chacun suppose.
5. **La porte vers C4 au niveau « prouver » ne marche qu'avec les constantes corrigées.** Avec les raies brutes, on trouve 10,6 au lieu de 16. Il faut le dire, ou ne pas proposer cette carte.
6. **L'échelle de temps** : « ralenti cent mille milliards de fois » est vrai, mais vertigineux. À essayer sur Saul.
7. **Durée** : l'épisode a six scènes. Il dépassera dix minutes si tout est au niveau « voir ». Piste : la scène 6 (Morse) peut devenir la carte « prouver » du défi.
8. **Matrice** : l'étape « flèches » tient ici (deux forces égales et opposées), contrairement aux épisodes de chimie de la ligne de l'eau. L'épisode 7 est bien la charnière.

**Décisions pour 7**
- **D9. Un épisode ou deux ?** (a) un seul, avec les cartes « prouver » ; (b) 7a (le ressort et la raie) et 7b (l'isotope et la liaison qui casse). → **(a)** d'abord ; couper en deux si le chronométrage dépasse dix minutes.
- **D10. Accroche ?** (a) Herschel (1800) ; (b) Imes (1919) ; (c) Tyndall (1859). → **(a)** pour l'accroche, à refaire chez soi ; **(b)** pour la carte.
- **D11. Unités montrées au joueur ?** (a) µm et Hz ; (b) cm⁻¹ comme au lycée ; (c) µm, avec les cm⁻¹ en pastille. → **(c)**.
- **D12. La résonance ?** (a) admise, par la balançoire ; (b) une scène de résonance avant l'épisode 7. → **(a)**.
- **D13. Dire que la vibration est quantifiée ?** (a) une ligne dans « ce qu'on admet » ; (b) rien. → **(a)**, avec la porte fermée de Planck.
- **D14. Masse réduite ?** (a) mur au niveau « voir », masse réduite au niveau « prouver » ; (b) masse réduite pour tous. → **(a)**.
- **D15. Nommer « oscillateur harmonique » seulement à la trouvaille de 7, pour toute la zone ?** (a) oui ; (b) non, le nom a déjà été donné plus tôt. → **(a)**, si les épisodes 1 à 6b ne l'ont pas nommé (à vérifier dans leurs trouvailles).
- **D16. La carte « prouver » de la porte (16 et pas 8) ?** (a) oui, avec « d'après les tables » ; (b) non, trop fragile. → **(a)**, avec la mention de l'anachronisme.
- **D17. Le raideur affichée au niveau « voir » ?** (a) 495 N/m, le calcul du joueur ; (b) 516 N/m, la table ; (c) « environ 500 ». → **(a)**, puis (c) à la trouvaille.

---

## Programmes officiels lus (19 novembre 2026)

| Niveau | Texte | Extrait utilisé | Où lu |
|---|---|---|---|
| Cycle 4, physique-chimie | BOEN n° 31 du 30 juillet 2020 | « Force de pesanteur et son expression P=mg » ; « Pesanteur sur Terre et sur la Lune » ; « Énergies cinétique (relation Ec = ½ mv²), potentielle (dépendant de la position) » ; « Utiliser la conservation de l'énergie » | copie de l'académie de Grenoble : https://spc.web.ac-grenoble.fr/sites/default/files/Media/document/Programme2020_Cycle_4_PC.pdf. Un projet de nouveau programme date du 10 juillet 2025 : à suivre |
| Cycle 4, mathématiques | nouveau programme, BO du 5 mars 2026 ; en 5e en 2026–2027, en 4e en 2027–2028, en 3e en 2028–2029 | 4e : « Comprendre et connaitre la définition de la racine carrée d'un nombre positif » ; « Connaitre le théorème de Pythagore » ; 3e : « Connaitre et appliquer le théorème de Thalès […] (configurations des triangles emboités et configuration dite du papillon) » ; « Connaitre et utiliser les lignes trigonométriques dans le triangle rectangle : cosinus, sinus, tangente » | tableau des objectifs, académie de Bordeaux : https://ent2d.ac-bordeaux.fr/disciplines/mathematiques/wp-content/uploads/sites/3/2026/07/Programme-cycle-4-Objectifs-dapprentissage.pdf. **Saul (4e en 2026–2027) suit encore l'ancien programme** de 2020 en 4e : à vérifier pour lui |
| Seconde | BO spécial n° 1 du 22 janvier 2019 | poids, fil, Lewis, énergie de liaison, isotopes, spectres, longueur d'onde, prisme (extraits en 6a.10 et 7.10) | annexe officielle : https://cache.media.education.gouv.fr/file/SP1-MEN-22-1-2019/98/9/spe634_annexe_1062989.pdf |
| Première spécialité | BO spécial n° 1 du 22 janvier 2019 | énergie potentielle de pesanteur, pendule, travail, histoire des sciences, spectroscopie IR (extraits en 6b.10 et 7.10) | annexe : https://www.snes.edu/IMG/pdf/physique_spe_annexe_1eg_bo.pdf |
| Terminale spécialité | BO spécial n° 8 du 25 juillet 2019 | spectroscopie IR et UV-visible | annexe : https://perso.ens-lyon.fr/fabrice.fourcade/Lec%cc%a7ons/Programmes%20chimie/PCtermgenerale.pdf.pdf |
| Enseignement scientifique, première | programme de 2019 | « La Terre, un astre singulier », la forme de la Terre, la méridienne | ressources Éduscol : https://eduscol.education.fr/document/25429/download (texte du programme non relu) |

## Ce que Côme et Saul peuvent y trouver

- **Saul (4e)** : 6a au niveau « voir » (la masse ne compte pas, quatre fois plus long et deux fois plus de temps, $P = m\,g$) ; 6b presque en entier (le sac de courses, le rectangle, la ligne CD, le clou à refaire sur une porte) ; 7 au niveau « voir » (la balançoire, le mur de chlore, « 124 fois plus raide »). Les triangles semblables de 6a arrivent avant Thalès : à essayer sur lui en priorité. L'expérience de Herschel se fait à deux un jour de soleil.
- **Côme (seconde)** : 6a en entier ; 6b au niveau « prouver » (c'est son programme de première) ; 7 en entier : Lewis, énergie de liaison, isotopes, spectres, tout est dans son programme de l'année. La masse réduite et la carte « 16 et pas 8 » sont faites pour lui.

## Récapitulatif des décisions

| N° | Question | Recommandation |
|---|---|---|
| D1 | Mettre en scène le changement d'origine de $g$ (6a) | oui, la fiche qui se retourne |
| D2 | Allers-retours chronométrés (6a) | cinq |
| D3 | Écarts permis (6a) | jusqu'à 8° |
| D4 | Montrer 148 s contre 128 s (6a) | oui, sur la carte |
| D5 | « Vrai ou légende ? » sur le chiffre de Newton (6a) | pas tant que l'article n'est pas lu |
| D6 | Expliquer le clou trop bas (6b) | non, montrer seulement |
| D7 | Mesurer la vitesse au point bas (6b) | oui, mesure faite pour le joueur |
| D8 | $g$ en N/kg partout (6b, piège Giac) | oui |
| D9 | Épisode 7 en un ou deux morceaux | un, puis couper si plus de dix minutes |
| D10 | Accroche de 7 | Herschel ; Imes pour la carte |
| D11 | Unités spectrales | µm, avec cm⁻¹ en pastille |
| D12 | Résonance | admise, par la balançoire |
| D13 | Vibration quantifiée | une ligne dans « ce qu'on admet » |
| D14 | Masse réduite | niveau « prouver » |
| D15 | Nommer « oscillateur harmonique » à la fin de 7 | oui, si ce n'est pas déjà fait |
| D16 | Carte « 16 et pas 8 » | oui, en précisant « d'après les tables » |
| D17 | Raideur affichée | 495 N/m, puis « environ 500 » |

## Restent à vérifier avant intégration

1. L'aplatissement de 1/578 attribué à Huygens.
2. L'article de *Metascience* (2013) selon lequel le chiffre de 2′ 28″ n'est pas dans le rapport de Richer ; le rapport lui-même (1679).
3. La date exacte de la proposition de Talleyrand (9 mars ou 8 mai 1790).
4. Les dates de l'expédition de Laponie (1736–1737).
5. Galilée aveugle et à Arcetri en 1638.
6. Kourou et la rotation de la Terre.
7. Les dates de lecture des articles de Herschel ; le caractère délibéré de son essai au-delà du rouge.
8. La part de Kratzer dans l'explication des raies doublées.
9. Le lien entre Coblentz (1905) et les tables de groupes caractéristiques.
10. 431 kJ/mol et 4,618 eV pour H–Cl ; les abondances du chlore ; les nombres d'onde de CO₂.
11. La date de l'article de Newton sur la lumière (1672) et le mot *spectrum*.
12. Le sens chimique de « liaison » ; le sens de *infra* ; l'origine de « oscillateur harmonique » ; l'opposition *energeia* et *dunamis* chez Aristote.
13. Le programme d'enseignement scientifique de terminale (effet de serre) ; le programme de 4e que suit Saul cette année.
14. Les licences de toutes les images proposées.
