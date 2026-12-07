# Épisodes 4 et 5 — scénarios détaillés

Rédigé le 19 novembre 2026, pendant que Jérôme était hors ligne.
État : **proposition, à valider par Jérôme.** Ce document ne contient aucun code et n'en autorise aucun (règle du cadrage : « aucun code sans feu vert de Jérôme »).

> **Note du 07/12/2026** : les épisodes 4, 5a et 5b sont codés et en ligne (île « Le ressort ») ; plusieurs valeurs restent marquées « à valider » dans le code. État d'ensemble : `ETAT-DE-LA-PLATEFORME.md`.


## Résumé en dix lignes

1. **Épisode 4, « Les lunes de Jupiter »** : le ressort vertical de 4 N/m, 100 g, lâché à 4 cm ; à côté, un disque vertical de rayon 4 cm dont l'ombre tombe sur un mur. À 1,007 tour par seconde, ombre et masse restent ensemble.
2. Les flèches du cercle et leurs ombres donnent la loi $a = -(2\pi/T)^2\,x$. Au niveau « prouver », on l'égale à $a = -(k/m)\,x$ et on isole $T$ ; Giac vérifie chaque geste et refuse $2\pi A\,T$ à cause des unités.
3. Défi : au sixième de la période, la masse est à 2 cm, la moitié de l'amplitude (triangle équilatéral). Trouvaille : le cosinus, ombre d'un point sur un cercle de rayon 1, compté en fractions de tour.
4. **Épisode 5, « Les deux jauges »** : le même ressort couché à l'horizontale, 100 g. À 4 cm d'amplitude, l'énergie vaut 3,2 mJ et la vitesse au passage 25,3 cm/s ; à 8 cm, elle vaut 12,8 mJ, soit quatre fois plus.
5. L'effort du doigt devient le triangle $\tfrac{1}{2}k\,x^2$. Le joueur isole $v$, et retrouve la vitesse de l'épisode 4 ; le portrait de phase redevient le cercle de l'épisode 4 (Pythagore).
6. Tous les ordres de grandeur ont été calculés avec python3. Une cinquantaine de vérifications ont été faites avec le Giac 1.9.0 du projet, refus compris (section III.2).
7. **Deux corrections d'histoire, proposées au cadrage.** Le 7 janvier 1610, Galilée voit **trois** points près de Jupiter, pas quatre. Et dans l'édition de 1740 des *Institutions de physique*, Émilie du Châtelet ne fait pas des billes de 's Gravesande son argument décisif : elle écrit que les adversaires des forces vives récusent les expériences d'enfoncement. Ses arguments forts comptent des **ressorts fermés**, ce qui sert encore mieux l'épisode 5.
8. Vérifiés sur le texte d'époque : l'anagramme de Hooke dans le livre de 1676 (qui annonce aussi « la façon de calculer la vitesse des corps mus par des ressorts ») ; le mot *energy* chez Young en 1807 (c'est $m\,v^2$, sans le ½) ; le chapitre XXI de du Châtelet.
9. L'image de la carte 4 est libre : le *Sidereus Nuncius* numérisé par la Smithsonian est sous CC0. Les pastilles (sinus, cosinus, radian, satellite, énergie, cinétique, potentielle, travail, conservation, phase) sont vérifiées dans le TLF ; le Wiktionnaire et MacTutor complètent sinus et satellite.
10. Il reste dix-huit décisions courtes (section IV). Les deux plus urgentes : la durée (chaque épisode dépasse sans doute dix minutes), et la nouvelle rédaction des deux accroches.

---

## 0. Ce que ce document reprend, et comment le lire

Lu avant d'écrire : `CADRAGE.md` (dont les scénarios validés des épisodes 4 et 5, section 6), `PARCOURS-OSCILLATEUR.md` (les neuf règles, sections 4 et 5), `CARTE.md` (jonctions M1–O5 et M5–O4, « trois idées qui traversent »), `PASTILLES-ETYMOLOGIQUES.md`, `jeu-physique/LISEZ-MOI.md`, et le code de l'épisode 3a (`donnees.js`, `histoire.js`, `Scene2Explorer.svelte`, `lib/oscillateur.js`).

Conventions de ce document :

- Chaque phase est décrite en quatre lignes : **Consigne** (ce qui est écrit en haut de l'écran), **Doigt** (ce que fait le joueur), **Voit** (ce que montre l'écran), **Sinon** (ce que montre une mauvaise réponse : sa conséquence, jamais « faux »).
- **[Proposition]** marque tout ce qui s'écarte du scénario validé, ou le précise sans que Jérôme l'ait tranché.
- Le vocabulaire fixé est respecté : « position de repos » et « extrémités ». Pour le disque, on dit « l'axe du disque » (le point fixe autour duquel il tourne) et « le pourtour » (là où est fixé le plot).
- Le monde simulé n'arrondit pas : $g = 9{,}81$ N/kg, comme dans `lib/ressort.js`. Les valeurs « admises » sont celles que le jeu donne au joueur sans les mesurer.
- Le carnet ne passe pas d'un épisode à l'autre (décision 5 du 18 novembre 2026). Ce qu'un épisode « reçoit » d'un épisode précédent est donc **rappelé à l'écran**, avec son origine, et non transmis par la mémoire de l'application.

---

# PARTIE I — ÉPISODE 4 : « Les lunes de Jupiter » (l'ombre du cercle)

## I.1 Les étapes, phase par phase

**[Proposition] Le titre** affiche « Les lunes de Jupiter » jusqu'à la trouvaille, puis « L'ombre du cercle ». C'est le schéma des épisodes 1, 2 et 3a (« Le message codé » puis « Le ressort de Hooke »…).

**Le monde de l'épisode** [Proposition, à confirmer, voir IV.1] :

- le ressort souple, 4 N/m, vertical, avec la masse de 100 g de l'épisode 2 : un aller-retour dure 0,9935 s ;
- l'amplitude est de 4 cm (le maximum de l'épisode 3a) ;
- un disque vertical de rayon 4 cm, avec un plot sur son pourtour, est placé à côté du ressort. Son axe est à la hauteur de la position de repos de la masse. Une lampe lointaine l'éclaire à l'horizontale, et l'ombre du plot tombe sur un mur placé derrière la masse, le long de la même règle.

Pourquoi ce choix : avec 100 g, le disque fait un tour par seconde (60,4 tours par minute). C'est lent pour l'œil et fluide à l'écran : 6° par image à 60 images par seconde. Avec 25 g, il ferait deux tours par seconde.

### Étape 1 — Accroche : Padoue, janvier 1610

- **Phase 1.1, la nuit du 7 janvier.**
  - Consigne : « Padoue, nuit du 7 janvier 1610. Un professeur de mathématiques braque sur Jupiter une lunette qu'il a construite lui-même, et qui grossit vingt fois. Près de la planète, il voit trois petits points alignés. »
  - Doigt : il touche « Nuit suivante ».
  - Voit : un ciel noir, Jupiter comme un disque blanc, et trois points sur une ligne horizontale. Le dessin imite celui du livre de 1610 : un rond pour Jupiter, des étoiles à cinq branches pour les points.
  - **[Proposition]** Le cadrage écrit « quatre points ». Le 7 janvier, Galilée en voit trois ; le quatrième n'apparaît que plus tard (voir I.8). L'accroche le respecte.
- **Phase 1.2, les nuits suivantes.**
  - Consigne : « Nuit après nuit, il dessine ce qu'il voit. Les points changent de place, mais ils restent sur la même ligne et ne s'éloignent jamais beaucoup de Jupiter. Un soir, il en compte quatre. »
  - Doigt : il fait défiler cinq ou six nuits, ou les fait jouer en accéléré.
  - Voit : les points vont et viennent de part et d'autre de Jupiter. Une frise en bas garde la trace des nuits déjà vues, comme les croquis du livre.
- **Phase 1.3, la question.**
  - Consigne : « Ces points restent sur une ligne et vont et viennent autour de Jupiter. Que font-ils vraiment ? »
  - Doigt : il choisit parmi trois réponses. (a) Ils se balancent de part et d'autre de Jupiter, comme une masse au bout d'un ressort. (b) Ils tournent autour de Jupiter, et nous les voyons par la tranche. (c) Ce sont des étoiles lointaines ; c'est Jupiter qui bouge devant elles.
  - Voit : sa réponse est notée dans le carnet, sans commentaire. On y répond à la trouvaille.
  - Sinon : pas de mauvaise réponse à cette étape : c'est un pari. (La réponse (a) n'est d'ailleurs pas absurde : c'est tout le sujet de l'épisode que de voir pourquoi (a) et (b) donnent la même image.)

### Étape 2 — Dispositif

- **Phase 2.1, le montage.**
  - Consigne : « À gauche, le ressort souple de l'épisode 2 et sa masse de 100 g. À droite, un disque vertical tourne à vitesse constante, entraîné par un petit moteur. Un plot est fixé sur son pourtour, à 4 cm de l'axe. Une lampe placée loin sur le côté éclaire le disque, et l'ombre du plot tombe sur le mur, juste derrière la masse. »
  - Doigt : il touche chaque élément pour lire son nom (ressort, masse, disque, plot, lampe, mur, règle).
  - Voit : le montage, sans mouvement. Une flèche dessine le trajet de la lumière, de la lampe au mur, à l'horizontale.
- **Phase 2.2, le geste vécu** [Proposition].
  - Consigne : « Tu as peut-être déjà vu cela : retourne un vélo, fais tourner une roue, et éclaire la valve avec une lampe de poche posée loin, sur le côté. Sur le mur, l'ombre de la valve ne tourne pas : elle monte et descend. »
  - Doigt : il touche « Je l'ai vu » ou « Je l'essaierai ».
  - Voit : un petit dessin de la roue et de l'ombre. **À refaire chez soi** : la roue de vélo, ou un verre posé près du pourtour d'un plateau tournant (tourne-disque, plateau à fromages).
- **Phase 2.3, ce qu'on néglige.**
  - Consigne : « Ici, on simplifie. Le bloc ci-dessous dit ce qu'on admet. »
  - Doigt : il peut ouvrir le bloc « ce qu'on admet » (I.4).
  - Voit : la liste. La règle 5 de fabrication veut que chaque scène l'ait.

### Étape 3 — Échauffement (trois questions du cadrage)

Chaque question énonce sa situation en premier. Une erreur ouvre un détour d'une ou deux phrases, puis le joueur réessaie (comme dans l'épisode 1).

- **Question 1.**
  - Consigne : « Un cercle est tracé au compas, avec un rayon de 3 cm. Combien mesure le tour complet, son périmètre ? »
  - Doigt : il choisit parmi $6\pi \approx 18{,}8$ cm, $9\pi \approx 28{,}3$ cm, $3\pi \approx 9{,}4$ cm.
  - Sinon (pour $9\pi$) : « Tu as calculé $\pi \times 3^2$, c'est l'aire du disque, en centimètres carrés. Le tour se mesure en centimètres : c'est $2\pi$ fois le rayon. » (Pour $3\pi$ : « C'est le demi-tour. »)
- **Question 2.**
  - Consigne : « Un point fait le tour d'un cercle de rayon $A$, toujours à la même vitesse. Il met un temps $T$ pour faire un tour complet. Quelle est sa vitesse ? »
  - Doigt : il choisit parmi $2\pi A/T$, $A/T$, $\pi A^2/T$.
  - Sinon : « Une vitesse, c'est une distance divisée par une durée. En un temps $T$, le point parcourt un tour, soit $2\pi A$. » Pour $\pi A^2/T$, on ajoute : « des centimètres carrés par seconde ne sont pas une vitesse ».
  - C'est la question qui **sème l'idée clé** : elle sera reprise telle quelle à la scène 3, sur un autre cercle.
- **Question 3.**
  - Consigne : « La masse oscille au bout du ressort. À quel endroit va-t-elle le plus vite : en passant par la position de repos, ou aux extrémités ? »
  - Doigt : il touche l'endroit sur le schéma (la position de repos, ou une extrémité).
  - Sinon : l'application montre la masse au ralenti, qui s'arrête un instant à l'extrémité. « Aux extrémités, la masse fait demi-tour. Pour changer de sens, sa vitesse passe par zéro. »

### Étape 4 — Scène 1, superposer (niveau « voir »)

- **Phase 1.1, le pari.**
  - Consigne : « La masse oscille au bout du ressort. Le plot tourne sur le disque, et son ombre monte et descend sur le mur. Peut-on régler la vitesse du disque pour que l'ombre et la masse restent à la même hauteur, tout le temps ? »
  - Doigt : il choisit : (a) oui, tout le temps ; (b) seulement à certains instants ; (c) jamais, ce ne sont pas les mêmes mouvements.
  - Voit : son pari est noté.
- **Phase 1.2, régler.**
  - Consigne : « La masse est lâchée à 4 cm sous sa position de repos. Le plot part tout en bas du disque, au même instant. Règle la vitesse du disque avec la molette. »
  - Doigt : il tourne une molette, de 0,5 à 1,5 tour par seconde. **[Proposition]** Le cran est de 0,05 tour par seconde, avec un cran fin près de 1. Ce réglage reprend celui de la scène 3 de l'épisode 2 (« le joueur règle la vitesse de la seconde masse »).
  - Voit : l'ombre et la masse bougent côte à côte. Un bouton « arrêt sur image » fige tout, et une ligne horizontale relie l'ombre à la masse.
  - Sinon (disque trop rapide) : « Au bout de quelques tours, l'ombre arrive en haut avant la masse : elle a pris de l'avance. » L'arrêt sur image montre l'écart en centimètres. (Disque trop lent : l'ombre prend du retard.)
- **Phase 1.3, le constat.**
  - Consigne : « Avec 1,0 tour par seconde, compare à n'importe quel instant. »
  - Doigt : il fige l'image où il veut, autant de fois qu'il le veut.
  - Voit : l'ombre et la masse sont au même millimètre, à chaque arrêt. L'application chronomètre cinq tours du disque et cinq allers-retours de la masse : 4,97 s des deux côtés (**valeurs lues**, la mesure est faite pour le joueur et annoncée comme telle, règle 8). « Un tour du disque dure exactement un aller-retour de la masse. »
  - Sinon : si le pari était (b) ou (c), la consigne y revient : « Tu pensais qu'elles ne resteraient pas ensemble. Arrête l'image où tu veux : trouves-tu un instant où elles se séparent ? »

### Étape 5 — Scène 2, les flèches du cercle (niveau « voir »)

Le cadrage demande trois flèches et leurs ombres. Le parcours précise qu'il faut des flèches **obliques**. Le temps est arrêté ; un curseur « instant » fait avancer le plot de 1/24 de tour à chaque cran.

- **Phase 2.1, la position.**
  - Consigne : « Le temps est arrêté. Une flèche va de l'axe du disque jusqu'au plot : c'est le rayon. Son ombre sur le mur va de la hauteur de l'axe jusqu'à l'ombre du plot. »
  - Doigt : il fait glisser le curseur « instant ».
  - Voit : la flèche du rayon tourne. Son ombre est une flèche verticale qui part de la position de repos de la masse et va jusqu'à la masse : c'est **l'écart** de la masse, celui des épisodes 2 et 3a.
- **Phase 2.2, la vitesse.**
  - Consigne : « Une deuxième flèche part du plot. Elle est toujours tangente au cercle : c'est la vitesse du plot. Le plot passe tout en haut du disque. Que vaut l'ombre de sa flèche vitesse ? »
  - Doigt : il choisit : (a) la plus grande possible ; (b) zéro ; (c) la moitié.
  - Voit : à cet instant, la flèche est horizontale, et son ombre se réduit à un point. « Tout en haut, le plot va de côté : son ombre ne monte ni ne descend. C'est l'extrémité de la masse, là où elle fait demi-tour. »
  - Sinon (a) : l'écran montre la lumière horizontale qui longe la flèche : « une flèche couchée dans la lumière ne fait pas d'ombre en hauteur ». Le joueur avance alors le curseur jusqu'à l'axe : flèche verticale, ombre la plus longue. C'est la réponse à la question 3 de l'échauffement.
- **Phase 2.3, l'accélération.**
  - Consigne : « Le plot tourne à vitesse constante, mais sa flèche vitesse change sans cesse de direction. Ce qui la fait tourner s'appelle l'accélération : une troisième flèche, dirigée du plot vers l'axe du disque. Regarde son ombre. »
  - Doigt : il fait glisser le curseur, puis répond : « Quand la masse est au-dessous de sa position de repos, l'ombre de l'accélération est dirigée vers… » (le haut / le bas).
  - Voit : la flèche d'accélération garde toujours la même longueur. Son ombre est toujours opposée à l'écart, et deux fois plus longue quand l'écart est deux fois plus grand. Un petit graphique se construit point par point : l'ombre de l'accélération en fonction de l'écart donne une droite qui descend et passe par l'origine.
  - Sinon (le bas) : on montre côte à côte l'ombre de l'accélération et la flèche de la force de rappel de l'épisode 2 : « elles pointent toutes deux vers la position de repos ».
- **Phase 2.4, ce que disent les ombres.**
  - Consigne : « Une ombre d'accélération opposée à l'écart et proportionnelle à lui : c'est ce que fait la force de rappel du ressort, $F = -k\,x$. »
  - Doigt : il touche « Continuer » (ou « Prouver », pour le niveau facultatif).
  - Voit : le graphique de la phase 2.3, à côté de celui de l'épisode 1 (force en fonction de l'allongement). « Même forme : une droite par l'origine. »

### Étape 6 — Scène 3, le cercle des vitesses (niveau « prouver », facultatif)

- **Phase 3.1, recopier la flèche.**
  - Consigne : « On recopie la flèche vitesse du plot à chaque instant, en la faisant toujours partir du même point fixe, à côté du disque. »
  - Doigt : il lance l'animation et peut la ralentir.
  - Voit : la pointe des flèches recopiées trace un second cercle. Son rayon est la vitesse du plot, $v$. Elle fait un tour pendant que le plot en fait un : en $T$.
- **Phase 3.2, le même calcul, sur un autre cercle.**
  - Consigne : « À la question 2 de l'échauffement, un point faisait le tour d'un cercle de rayon $A$ en $T$ ; sa vitesse était $2\pi A/T$. Ici, la pointe fait le tour d'un cercle de rayon $v$ en $T$. Ce qui change la vitesse, c'est l'accélération : elle vaut donc… »
  - Doigt : il assemble les tuiles $2\pi$, $v$, $T$ pour écrire $a = 2\pi v/T$. Puis il remplace $v$ par $2\pi A/T$ (geste « remplacer », de l'épisode 2) et regroupe : $a = (2\pi/T)^2\,A$.
  - Voit : Giac vérifie les deux gestes. Les nombres arrivent ensuite : $v = 25{,}30$ cm/s, $a = 1{,}60$ m/s² (valeurs calculées).
  - Sinon (le joueur écrit $2\pi v\,T$) : Giac refuse de l'écrire en m/s² : « des centimètres, multipliés par des secondes par seconde… ce n'est pas une accélération ». C'est la règle 7 : le refus enseigne.
- **Phase 3.3, la confrontation.**
  - Consigne : « Le ressort donne une autre valeur de la même accélération : $(k/m)\,A$, avec $k = 4$ N/m, $m = 100$ g, $A = 4$ cm. Calcule-la. »
  - Doigt : il lance le calcul.
  - Voit : 1,60 m/s² des deux côtés (Giac : 1,59987 et 1,6). « Deux chemins, le même nombre. »

### Étape 7 — Scène 4, la preuve (niveau « prouver », facultatif)

- **Phase 4.1, deux lois.**
  - Consigne : « La loi de l'ombre : $a = -(2\pi/T)^2\,x$. La loi du ressort : $a = -(k/m)\,x$. Ce sont deux écritures de la même accélération. »
  - Doigt : il touche le geste « égaler » (nouveau, voir I.5).
  - Voit : $-(2\pi/T)^2\,x = -(k/m)\,x$.
- **Phase 4.2, simplifier par $-x$.**
  - Consigne : « Les deux membres contiennent $-x$. Peut-on diviser par $-x$ ? »
  - Doigt : il touche $x$, puis « diviser les deux membres ».
  - Voit : un rappel, comme dans l'épisode 1 : « permis, parce qu'on choisit un instant où $x$ n'est pas nul ». On obtient $(2\pi/T)^2 = k/m$.
- **Phase 4.3, enlever le carré.**
  - Consigne : « Les deux membres sont des carrés de nombres positifs. »
  - Doigt : il touche « racine carrée des deux membres » (geste de l'épisode 3b).
  - Voit : $2\pi/T = \sqrt{k/m}$. Une note rappelle que $T$ est une durée, donc positive : on garde la racine positive (Giac, lui, donne les deux, voir I.6).
- **Phase 4.4, isoler $T$.**
  - Doigt : il multiplie les deux membres par $T$, puis divise par $\sqrt{k/m}$ ; enfin il reconnaît $1/\sqrt{k/m} = \sqrt{m/k}$.
  - Voit : $T = 2\pi\sqrt{m/k}$, la formule de l'épisode 3b, qui n'était trouvée jusqu'ici que par les unités. « Le $2\pi$ du ressort est le tour du disque. »

### Étape 8 — Défi : au sixième de la période

- **Phase 8.1, prévoir.**
  - Consigne : « La masse est lâchée à 4 cm sous sa position de repos. Un aller-retour dure 0,9935 s. Où sera-t-elle au bout du sixième de ce temps, 0,166 s ? Touche la règle à l'endroit prévu. »
  - Doigt : il touche la règle. Une aide est proposée : « Pendant ce temps, le plot fait un sixième de tour. »
  - Voit : sur le disque, le plot après $1/6$ de tour (60°). Le joueur peut tracer le triangle formé par l'axe, le point de départ et le plot : ses trois côtés valent 4 cm, il est équilatéral. La hauteur de son ombre tombe au milieu du côté vertical : l'écart vaut $A/2 = 2$ cm.
- **Phase 8.2, vérifier.**
  - Doigt : il touche « lâcher ». L'application fige l'image à 0,166 s.
  - Voit : la masse à 2,0 cm sous sa position de repos.
  - Sinon (réponse proportionnelle au temps : un sixième de période, donc un tiers du trajet de 8 cm, soit 1,33 cm sous la position de repos) : l'arrêt sur image montre la masse à 2 cm, encore au-dessous de la réponse. « Elle a fait moins de chemin que tu ne pensais : au départ, elle va lentement, puis de plus en plus vite. »
- **Phase 8.3, l'ombre déroulée.**
  - Consigne : « On fait défiler le mur, comme un papier qui avance sous un crayon. »
  - Voit : l'ombre du plot trace une vague régulière, la même que la courbe $x(t)$ de l'épisode 2, superposée.
  - **[Proposition] Bonus** : au douzième et au huitième de la période, l'écart vaut $A\sqrt{3}/2 = 3{,}46$ cm et $A\sqrt{2}/2 = 2{,}83$ cm (Pythagore dans le demi-triangle équilatéral et dans le demi-carré).

### Étape 9 — Trouvaille

- **Phase 9.1, retour au pari de l'accroche.**
  - Voit : les croquis de Galilée à côté du disque vu par la tranche. « Les lunes tournent autour de Jupiter. Vues de la Terre, presque par la tranche, elles font ce que fait l'ombre du plot : elles vont et viennent sur une ligne. » La réponse (b) était la bonne ; la réponse (a) décrivait exactement ce qu'on voit.
- **Phase 9.2, les noms.**
  - « Mouvement sinusoïdal » : la vague de la phase 8.3.
  - « Cosinus » : sur un cercle de rayon 1, l'ombre du point qui a tourné d'une fraction de tour. On parle en **fractions de tour**, comme le cadrage le demande : $\cos(1/6\text{ de tour}) = 1/2$, $\cos(1/4\text{ de tour}) = 0$, $\cos(1/2\text{ tour}) = -1$.
  - « Satellite », « sinus » : pastilles en I.9.
  - L'écriture finale, pour la masse : $x = A\cos(\text{fraction de tour parcourue})$, avec une fraction égale à $t/T$.
- **Phase 9.3, les pastilles** (I.9).

### Étape 10 — Carte souvenir

Contenu détaillé et sources en I.8. Résumé : les croquis du *Sidereus Nuncius* (1610) ; bonus Rømer (1676), l'année du message de Hooke ; carte « vrai ou légende ? » à choisir (IV.7).

### Étape 11 — Porte

- Consigne (cadrage) : « Aux extrémités, la masse s'arrête un bref instant avant de faire demi-tour. Où est passé son mouvement ? »
- Doigt : il choisit : (a) il est perdu ; (b) il est rangé dans le ressort ; (c) il reste dans la masse. C'est le pari de la scène 1 de l'épisode 5, posé ici et reposé là-bas (le carnet ne passe pas).

## I.2 Le carnet de l'épisode 4

**Reçu** (rappelé à l'écran, pas transmis par la mémoire) :

| Élément | D'où il vient | Origine dans l'épisode 4 |
|---|---|---|
| $k = 4$ N/m, le ressort souple | épisodes 2 et 3a | admise (« le ressort souple que tu connais ») |
| la masse de 100 g et sa période d'environ 0,99 s | épisodes 2 et 3a | masse admise ; période relue au chronomètre à la scène 1 |
| $T = 2\pi\sqrt{m/k}$ | épisode 3b | rappelée comme « trouvée par les unités » ; elle est démontrée à la scène 4 |
| $F = -k\,x$ et la force de rappel | épisodes 1 et 2 | rappelée |
| $F = m\,a$, comme un constat | épisode 3a | rappelée |

**Écrit pendant l'épisode** :

| Scène | Ce qui entre au carnet |
|---|---|
| Accroche | le pari « que font les points ? » |
| Échauffement | $2\pi A/T$, la vitesse sur un cercle |
| Scène 1 | le pari ; $t_5$ du disque et $t_5$ de la masse (lus) ; « un tour = un aller-retour » |
| Scène 2 | « accélération opposée à l'écart, proportionnelle à lui » ; le petit graphique |
| Scène 3 | $v = 2\pi A/T$, $a = (2\pi/T)^2 A$ (calculées) |
| Scène 4 | $T = 2\pi\sqrt{m/k}$ (démontrée) |
| Défi | $x(T/6) = A/2$ |

**Transmis** (à rappeler dans l'épisode 5) : la vitesse au passage par la position de repos, $v = 2\pi A/T$ ; le cercle de rayon $A$ et son ombre ; le cosinus.

## I.3 Le tableau des valeurs de l'épisode 4

| Valeur | Nombre | Unité | Origine | Comment |
|---|---|---|---|---|
| raideur $k$ | 4 | N/m | admise | le ressort souple, annoncé |
| masse $m$ | 100 | g | admise | gravée par le fabricant (comme en 3a) |
| amplitude $A$ | 4 | cm | calculée | deux lectures sur la règle et une soustraction (comme en 2) ; ou admise si on fixe le lâcher [IV.1] |
| rayon du disque $R$ | 4 | cm | admise | donnée de construction, égale à $A$ |
| durée de 5 tours du disque | 4,97 | s | lue | chronomètre de l'application |
| durée de 5 allers-retours | 4,97 | s | lue | chronomètre de l'application |
| période $T$ | 0,994 | s | calculée | division par 5, faite par Giac |
| vitesse de rotation | 1,007 | tour/s | lue | sur la molette du moteur (réglage du joueur) |
| vitesse du plot $v$ | 25,30 | cm/s | calculée | $2\pi A/T$ |
| accélération $a$, cercle | 1,600 | m/s² | calculée | $(2\pi/T)^2 A$, ou $2\pi v/T$ |
| accélération $a$, ressort | 1,6 | m/s² | calculée | $(k/m)\,A$ |
| instant du défi $T/6$ | 0,1656 | s | calculée | |
| écart au sixième de période | 2,00 | cm | calculée (prévision), puis lue (arrêt sur image) | le jeu compare les deux |
| écarts du bonus | 3,46 et 2,83 | cm | calculées | $T/12$ et $T/8$ |

## I.4 Ce qu'on admet (épisode 4)

À afficher dans le bloc repliable, scène par scène.

- Ici, pas de frottement : la masse oscille sans jamais ralentir, et le disque tourne toujours à la même vitesse.
- Ici, le ressort ne pèse rien.
- La lampe est très loin : ses rayons arrivent parallèles, et l'ombre du plot a la même taille que son trajet. (Une lampe proche agrandirait l'ombre.)
- Le plot est un point : on ne compte pas sa taille.
- Le disque et la masse partent au même instant, du même endroit : le plot tout en bas, la masse à son extrémité basse.
- Scène 2 : sur un cercle parcouru à vitesse constante, l'accélération est dirigée vers l'axe. C'est montré au niveau « prouver » (scène 3) ; au niveau « voir », c'est admis.
- Scène 3 : la flèche vitesse garde la même longueur, et tourne au même rythme que le plot.
- Scène 4 (le point fragile du cadrage) : deux mouvements qui ont la même loi d'accélération et partent du même endroit avec la même vitesse sont identiques. On l'admet.
- Scène 4 : $F = m\,a$ est repris de l'épisode 3a, comme un constat non démontré.

## I.5 Les gestes algébriques de l'épisode 4

| Scène | Geste | De → vers | Nouveau ? |
|---|---|---|---|
| 3 | assembler en tuiles | « distance du tour / durée » → $a = 2\pi v/T$ | non (épisode 1) |
| 3 | remplacer une lettre par une expression | $v$ → $2\pi A/T$ | non (épisode 2) |
| 3 | regrouper un produit en carré | $2\pi \cdot 2\pi A / (T \cdot T)$ → $(2\pi/T)^2 A$ | **oui** : reconnaître le carré d'un quotient |
| 4 | égaler deux expressions d'une même grandeur | $a = \ldots$ et $a = \ldots$ → $\ldots = \ldots$ | **oui** (prévu au parcours, 4.5) |
| 4 | diviser les deux membres par $-x$ | → $(2\pi/T)^2 = k/m$ | non, mais avec la condition $x \neq 0$ |
| 4 | racine carrée des deux membres | → $2\pi/T = \sqrt{k/m}$ | non (épisode 3b), **avec le choix du signe** |
| 4 | multiplier par $T$, diviser par $\sqrt{k/m}$ | → $T = 2\pi/\sqrt{k/m}$ | non |
| 4 | inverser une racine | $1/\sqrt{k/m}$ → $\sqrt{m/k}$ | **oui** |
| Défi | remplacer $t$ par $T/6$ dans $A\cos(\ldots)$ | → $A/2$ | non |

**À ajouter à l'arbre d'expression** :

- un nœud « puissance » sur un quotient, $(2\pi/T)^2$ (le carré existe depuis 3a ; il s'applique ici à un quotient) ;
- un nœud « opposé » : le signe moins de l'épisode 2 sert dans les deux lois ;
- le geste « égaler » : il prend deux égalités qui ont le même membre ($a$) et en fait une troisième ;
- le geste « simplifier par un facteur commun aux deux membres », avec sa condition affichée ($x \neq 0$) ;
- la racine des deux membres avec un **choix de signe** : l'arbre garde la racine positive, et dit pourquoi ;
- le cosinus, comme fonction d'une fraction de tour, si l'écriture de la phase 9.2 entre dans l'arbre [IV.6].

## I.6 Les vérifications par Giac (épisode 4)

Faites le 19 novembre 2026 avec le `giacwasm.js` du projet (giac 1.9.0), chargé dans Node. Chaque ligne donne la commande et la réponse exacte.

| But | Commande | Réponse |
|---|---|---|
| période à partir de 5 allers-retours | `convert(4.97_s/5,_s)` | `0.994_s` |
| vitesse du plot | `convert(2*pi*4_cm/0.9935_s,_(cm/s))` | `25.2971728523_(cm/s)` |
| accélération par le cercle | `convert((2*pi/(0.9935_s))^2*4_cm,_(m/s^2))` | `1.59986738579_(m/s^2)` |
| accélération par le cercle des vitesses | `convert(2*pi*(25.30_(cm/s))/(0.9935_s),_(m/s^2))` | `1.60004618291_(m/s^2)` |
| accélération par le ressort | `convert(4_(N/m)/(100_g)*4_cm,_(m/s^2))` | `1.6_(m/s^2)` |
| **refus** : $2\pi A\,T$ n'est pas une vitesse | `convert(2*pi*4_cm*0.9935_s,_(cm/s))` | `GIAC_ERROR: Some units could not be converted to MKSA` |
| geste « remplacer $v$ » | `simplify(2*pi*(2*pi*A/T)/T-(2*pi/T)^2*A)` | `0` |
| isoler $T$ | `solve((2*pi/T)^2=k/m,T)` | `list[-2*pi*sqrt(k*m)/k,2*pi*sqrt(k*m)/k]` |
| la forme du joueur est la bonne | `simplify(2*pi*sqrt(k*m)/k-2*pi*sqrt(m/k))` | `0` |
| $\sqrt{m/k}$ en secondes | `convert(sqrt(0.1_kg/(4_(N/m))),_s)` | `0.158113883008_s` |
| défi : un sixième de tour | `simplify(A*cos(2*pi*(T/6)/T))` | `A/2` |
| instant du défi | `convert(0.9935_s/6,_s)` | `0.165583333333_s` |
| Pythagore sur le cercle | `simplify(cos(t)^2+sin(t)^2)` | `1` |

Deux remarques pour le code à venir :

- `solve` rend **deux** valeurs de $T$, dont une négative, et l'écrit $2\pi\sqrt{km}/k$. L'arbre doit garder la forme du joueur et ne demander à Giac que l'égalité (`simplify(… - …) = 0`), comme le prévoit l'architecture du cadrage.
- Giac a simplifié $2\pi\sqrt{km}/k - 2\pi\sqrt{m/k}$ en 0 sans qu'on lui dise que $k$ et $m$ sont positifs. Avec `assume(k>0);assume(m>0)`, la réponse est aussi 0. Il vaut mieux poser les hypothèses de signe pour que le code n'en dépende pas.

## I.7 Les ordres de grandeur de l'épisode 4, calculés

Calculés avec python3 le 19 novembre 2026, $g = 9{,}81$ N/kg.

**Les périodes du monde à 4 N/m et 16 N/m** :

| Ressort | Masse | $T$ (s) | 5 allers-retours (s) | tours du disque par minute | allongement au repos (cm) |
|---|---|---|---|---|---|
| 4 N/m | 25 g | 0,4967 | 2,48 | 120,8 | 6,13 |
| 4 N/m | 50 g | 0,7025 | 3,51 | 85,4 | 12,26 |
| 4 N/m | 75 g | 0,8604 | 4,30 | 69,7 | 18,39 |
| **4 N/m** | **100 g** | **0,9935** | **4,97** | **60,4** | **24,53** |
| 16 N/m | 25 g | 0,2484 | 1,24 | 241,6 | 1,53 |
| 16 N/m | 100 g | 0,4967 | 2,48 | 120,8 | 6,13 |

**L'amplitude permise** : avec 100 g sur le ressort souple, l'allongement au repos vaut 24,5 cm. La masse peut donc remonter de plus de 20 cm sans que le ressort cesse d'être étiré. La vraie limite est la règle : à vide à 6 cm, repos à 30,5 cm, règle de 38 cm, il reste 7,5 cm sous la position de repos. 4 cm tient largement.

**Le mouvement, avec 100 g et 4 cm** :

| Grandeur | Valeur |
|---|---|
| pulsation $\sqrt{k/m}$ | 6,325 par seconde |
| vitesse au passage par la position de repos | 25,30 cm/s |
| accélération aux extrémités | 1,600 m/s², soit 0,163 fois $g$ |
| force de rappel aux extrémités | 0,160 N |
| angle parcouru par le disque entre deux images (60 par seconde) | 6,04° |

**La masse aux fractions de période** (lâchée à 4 cm sous la position de repos) :

| Instant | Angle du plot | Écart (cm, sous le repos) | Vitesse (cm/s, vers le haut) |
|---|---|---|---|
| $T/12$ = 0,083 s | 30° | 3,46 | 12,65 |
| $T/8$ = 0,124 s | 45° | 2,83 | 17,89 |
| **$T/6$ = 0,166 s** | **60°** | **2,00** | **21,91** |
| $T/4$ = 0,248 s | 90° | 0 | 25,30 |
| $T/3$ = 0,331 s | 120° | −2,00 (au-dessus) | 21,91 |
| $T/2$ = 0,497 s | 180° | −4,00 (extrémité haute) | 0 |

La réponse « proportionnelle au temps » de la phase 8.2 donnerait 1,33 cm sous la position de repos au lieu de 2,00 cm : l'écart est visible à l'œil sur la règle.

**Les lunes de Jupiter**, pour la carte et les liens (demi-grands axes et périodes de la NASA, rayon de Jupiter 71 492 km) :

| Lune | Distance à Jupiter | en rayons de Jupiter | Période | un sixième de période | $P^2/a^3$ (jours² par million de km³) |
|---|---|---|---|---|---|
| Io | 421 800 km | 5,9 | 1,769 j (42,5 h) | 7,1 h | 41,71 |
| Europe | 671 100 km | 9,4 | 3,551 j | 14,2 h | 41,72 |
| Ganymède | 1 070 400 km | 15,0 | 7,155 j | 28,6 h | 41,74 |
| Callisto | 1 882 700 km | 26,3 | 16,689 j | 66,8 h | 41,74 |

Deux constats : $P^2/a^3$ est le même pour les quatre lunes (c'est la troisième loi de Kepler, et c'est un « redresser une courbe » comme dans l'épisode 3a) ; et les périodes d'Io, d'Europe et de Ganymède sont presque dans le rapport 1, 2, 4 (2,007 et 4,044). Sept heures après un passage au plus loin de Jupiter, Io est à mi-chemin : c'est le défi de l'épisode, joué par une lune.

**Rømer** : 22 minutes pour traverser le diamètre de l'orbite de la Terre donnent 226 663 km/s (Giac donne la même valeur). La valeur moderne correspond à 16,6 minutes, soit 299 783 km/s. La valeur de Huygens, 110 millions de toises par seconde, fait 214 394 km/s (avec la toise de Paris de 1,949 m). Entre le *Sidereus Nuncius* et le message de Hooke, il y a 66 ans.

## I.8 L'anecdote et la carte souvenir (épisode 4)

### Le texte proposé pour la carte

> **Les croquis de Galilée.** Du 7 janvier au début de mars 1610, à Padoue, Galilée observe Jupiter presque chaque nuit avec une lunette qui grossit vingt fois, et il dessine. La première nuit, trois petits points ; plus tard, quatre. Ils ne quittent jamais la ligne, ne s'éloignent jamais beaucoup, et changent de place d'une nuit à l'autre. Il comprend qu'ils tournent autour de Jupiter. Le 13 mars 1610, il publie à Venise un petit livre, le *Sidereus Nuncius*, « le messager des étoiles », avec ses croquis, et il nomme les quatre lunes « astres médicéens », en l'honneur des Médicis.
>
> En 2025, un physicien a repris ses 64 croquis et y a ajusté le mouvement de l'ombre d'un cercle, celui que tu viens de voir. Il retrouve les périodes des quatre lunes à quelques millièmes près.

**Bonus, Rømer, 1676.** Les lunes de Jupiter sont une horloge : on peut prédire leurs éclipses. En 1676, à Paris, le Danois Ole Rømer annonce qu'une sortie d'ombre d'Io sera vue avec dix minutes de retard sur les tables, parce que la Terre s'est éloignée de Jupiter et que la lumière met du temps à franchir la distance. Il estime à environ 22 minutes le temps que met la lumière à traverser l'orbite de la Terre. La même année, Robert Hooke publie son message codé, *ceiiinosssttuu* : 1676 est l'année du ressort et de la lumière qui « prend son temps ».

**L'idée que porte l'anecdote** (règle du cadrage) : ce que voit Galilée n'est pas un cercle, c'est une ombre de cercle. Le calcul de l'épisode (l'écart à un sixième de tour) se fait sur ses lunes comme sur le disque.

### Vrai ou légende ? Deux candidates [IV.7]

1. « Galilée a appelé ces quatre lunes des "satellites". » **Légende.** Galilée parle d'« astres médicéens ». Le mot *satellites* est employé par Kepler dans son *Narratio* sur les quatre satellites de Jupiter (observations de l'été 1610, publié en 1611 ; l'année est **à vérifier** sur la page de titre). Le TLF date le mot astronomique de 1665 en français.
2. « Le manuscrit où Galilée note ses premières observations de Jupiter, conservé à l'université du Michigan, est de sa main. » **Légende.** En août 2022, l'université a annoncé que c'était un faux du XXe siècle, sans doute de Tobia Nicotra, faussaire condamné en 1934. L'historien Nick Wilding avait relevé un filigrane qui n'existait pas avant 1770. Recommandation : cette carte, parce qu'elle montre comment on démasque une source.

### Les images libres

| Image | Où | Licence | Remarque |
|---|---|---|---|
| **le *Sidereus Nuncius* entier, 1610** | Smithsonian Libraries, `library.si.edu/digital-library/book/sidereusnuncius00gali` | **CC0 1.0**, « No Copyright – United States » | recommandée : réutilisation sans demande |
| la page des 3, 4 et 6 février 1610 | Wikimedia Commons, `File:Sidereus_Nuncius_Medicean_Stars.jpg` (334 × 500 pixels) | marque du domaine public ; mais l'université d'Oklahoma, qui a numérisé, demande un usage non commercial et une mention | petite image, et une condition à lire avec soin |
| le fac-similé de 2010 | Museo Galileo, catalogue `GalileoGalileiSidereusNunciusFacsimile` | non précisée | sert de source pour le texte, pas d'image |

À inscrire au registre `CREDITS-IMAGES.md`, comme le demande le cadrage.

### Sources consultées le 19 novembre 2026

- Dates du livre et de l'impression (impression commencée le 30 janvier, achevée le 12 mars 1610 ; 550 exemplaires ; « 44 observations des lunes, du 7 janvier au 2 mars ») : Linda Hall Library, https://www.lindahall.org/about/news/three-bright-galilean-stars-three-copies-of-sidereus-nuncius-in-kansas-city
- Trois points le 7 janvier ; grossissement de 20 fois ; publication le 13 mars 1610 à Venise chez Baglioni ; dédicace à Cosme II : Wikipédia, https://en.wikipedia.org/wiki/Sidereus_Nuncius
- Les 64 croquis, du 7 janvier au 1er mars, ajustés par un mouvement sinusoïdal : A. Longhin, « A quantitative analysis of Galilei's observations of Jupiter satellites from the Sidereus Nuncius », arXiv:2503.12543, 2025, https://arxiv.org/abs/2503.12543
- 65 observations en 46 nuits, du 7 janvier au 2 mars (d'après la traduction de Drake, 1983) : article de Bernieri, *Journal of the British Astronomical Association*, 2012, lien relevé par la recherche : https://www.arxiv.org/pdf/1206.4244 (non ouvert ; attribution à vérifier)
- Le nom *Medicea Sidera* : Museo Galileo, https://catalogue.museogalileo.it/indepth/JupitersMoonsSatellites.html
- Licence CC0 de l'exemplaire numérisé : https://library.si.edu/digital-library/book/sidereusnuncius00gali ; fichier Commons : https://commons.wikimedia.org/wiki/File:Sidereus_Nuncius_Medicean_Stars.jpg
- Rømer (prévision pour le 16 novembre 1676, sortie d'Io observée le 9 novembre, exposé à l'Académie le 21 novembre, compte rendu anonyme au *Journal des sçavans* du 7 décembre 1676, 22 minutes pour le diamètre de l'orbite, aucune vitesse donnée par Rømer lui-même, valeur de Huygens en toises) : https://en.wikipedia.org/wiki/R%C3%B8mer%27s_determination_of_the_speed_of_light
- L'anagramme de Hooke en 1676 : *A Description of Helioscopes, and some other Instruments*, Londres, 1676, transcription EEBO-TCP (identifiant A44317), https://distantreader.org/stacks/earlyprint/txt/A44317.txt, ligne : « The true Theory of Elasticity or Springiness […] And the way of computing the velocity of Bodies moved by them. c e i i i n o s s s t t u u. » ; notice : https://www.grubstreetproject.net/publications/R16365
- Le faux du Michigan : CBS News, https://www.cbsnews.com/news/galileo-manuscript-forgery-university-of-michigan ; Fine Books Magazine, https://www.finebooksmagazine.com/fine-books-news/galileo-manuscript-forgery-unmasked
- Kepler et le mot satellite : Wiktionnaire, https://fr.wiktionary.org/wiki/satellite (date 1610, source secondaire)
- Périodes et distances des lunes : NASA, Jovian Satellite Fact Sheet, https://nssdc.gsfc.nasa.gov/planetary/factsheet/joviansatfact.html

### À vérifier

- **Le nombre de croquis** : 64 (Longhin), 65 observations (Bernieri, d'après Drake), 44 observations (Linda Hall). Ces chiffres ne comptent pas la même chose. Avant d'écrire un nombre sur la carte, le compter sur l'exemplaire de la Smithsonian. Recommandation : écrire « plus de soixante croquis » ou ne pas donner de nombre.
- **La date de la dernière observation** : 1er ou 2 mars 1610.
- **La nuit où Galilée voit quatre points pour la première fois** (le 13 janvier selon le souvenir courant ; non confirmé par les pages lues).
- **L'emploi des lunes de Jupiter pour mesurer la longitude**, qui expliquerait pourquoi Rømer observait Io : idée attribuée à Galilée, non vérifiée ici.
- **La date du *Narratio* de Kepler** (1610 ou 1611).

## I.9 Les pastilles étymologiques de l'épisode 4

Format de `PASTILLES-ETYMOLOGIQUES.md` : type 1, le mot dit le sens ; type 2, le mot garde la trace d'une histoire, qu'il faut dire.

| Terme | Pastille proposée | Type | Source vérifiée le 19 novembre 2026 |
|---|---|---|---|
| **sinus** | Du latin *sinus*, « courbure, pli, creux » (comme le sinus du nez). Le mot vient d'une chaîne de traductions. En Inde, vers 500, Aryabhata appelle la demi-corde *jya*, « la corde de l'arc ». Les savants arabes l'écrivent *jiba*, un mot qui ne veut rien dire chez eux ; écrit sans voyelles, il est relu *jaib*, « pli, poche ». Les traducteurs latins traduisent ce *jaib* par *sinus*, « pli ». Le sinus n'a donc rien d'un pli : c'est une corde d'arc, mal lue. | 2 | TLF, « sinus » (sens du latin) ; MacTutor, « Trigonometric functions » (la chaîne *jya*, *jiba*, *jaib*, *sinus*) ; Wiktionnaire, « sinus » (même chaîne, avec la poitrine pour *jayb*) |
| **cosinus** | « Le sinus du complément » : *co-* pour *complementi*. Le mot *co.sinus* est proposé en 1620 par le mathématicien anglais Edmund Gunter, à la place de « sinus du complément ». En français, il apparaît dans l'*Encyclopédie* en 1754. | 1 | TLF, « cosinus » ; MacTutor (Gunter, 1620) |
| **satellite** | Du latin *satelles*, « garde du corps, escorte ». Un satellite accompagne Jupiter comme une escorte accompagne un prince ; il ne s'en éloigne jamais. Le sens d'astre qui tourne autour d'une planète est de Kepler, en 1610 ou 1611. Galilée disait « astres médicéens ». | 1 | TLF, « satellite » (latin *satelles* ; sens astronomique en français en 1665) ; Wiktionnaire, « satellite » (Kepler) |
| **radian** | De l'anglais *radian*, attesté en 1879 en trigonométrie, fait sur le latin *radius*, « rayon » : l'angle qui découpe sur le cercle un arc aussi long que le rayon. En français, en 1904. **[Proposition]** Pastille de réserve : le cadrage parle en fractions de tour ; elle ne sert que si le niveau « prouver » nomme le radian. | 1 | TLF, « radian » |
| période | déjà faite à l'épisode 2 (« le chemin autour ») ; à rappeler, car un tour de disque est littéralement « le chemin autour » | 1 | TLF (vérifiée le 18 novembre 2026) |

Une remarque à garder pour la ligne des mathématiques : le programme de première écrit lui-même que la trigonométrie des Anciens « est à l'époque fondée sur la fonction corde » (Hipparque, vers 140 av. J.-C., selon MacTutor). La pastille « sinus » est donc aussi une porte vers l'épisode M5, « la table des cordes ».

## I.10 Les liens interdisciplinaires de l'épisode 4

### Avec les mathématiques

- **Le cercle** : périmètre $2\pi R$ (échauffement 1), vitesse $2\pi A/T$ (échauffement 2). Le $2\pi$ de l'épisode 3b se lit enfin : c'est un tour.
- **Le cosinus comme ombre** : c'est la jonction **M5 – O4** de la carte (« le cosinus, ombre d'un point sur un cercle » ; les mathématiques existaient en premier). Carte de jonction proposée : « Hipparque calculait des cordes pour prévoir le ciel, vers 140 av. J.-C. Dix-sept siècles plus tard, la même corde, coupée en deux, règle un ressort. Exact dans la figure : l'ombre d'un point qui tourne régulièrement. Approché dans le monde : un vrai ressort ralentit, et un vrai disque n'est jamais parfaitement régulier. »
- **Le triangle équilatéral** du défi : $\cos(1/6 \text{ de tour}) = 1/2$. Puis Pythagore dans le demi-triangle : $\sin(1/6 \text{ de tour}) = \sqrt{3}/2$.
- **La proportionnalité** : l'ombre de l'accélération est proportionnelle à l'écart (scène 2), comme la force de Hooke.

### Avec l'astronomie

- Galilée (1610), Kepler (la troisième loi se vérifie sur les quatre lunes : $P^2/a^3$ constant, tableau I.7), Rømer (1676).
- Les lunes d'Io, d'Europe et de Ganymède ont des périodes presque dans le rapport 1, 2, 4 : une résonance que l'article de Longhin retrouve dans les croquis de Galilée.
- **À refaire chez soi** : avec de simples jumelles bien tenues, les quatre lunes de Jupiter sont visibles quand la planète est haute. Les noter trois soirs de suite, comme Galilée, et les placer sur une ligne.

### Avec la chimie

- Le mot « phase » (pastille de l'épisode 5) passe de la Lune à la chimie (phase liquide, phase gazeuse, en 1903 selon le TLF).
- Une porte vers l'épisode 7 : une liaison chimique vibre comme un ressort ; sa vibration est elle aussi l'ombre d'un cercle. À ne pas développer ici.

### Avec l'histoire

- 1610 : la même année, Galilée voit aussi les phases de Vénus et les annonce à Kepler par **une anagramme** (décembre 1610, solution envoyée le 1er janvier 1611 : *Cynthiae figuras aemulatur mater amorum*, « la mère des amours imite les figures de Cynthia », c'est-à-dire « Vénus a des phases comme la Lune »). Hooke, en 1676, cache sa loi de la même manière. **À vérifier** sur une source primaire avant usage (source lue : https://www.mathpages.com/home/kmath151/kmath151.htm).
- L'histoire d'une source : le faux du Michigan (2022).

### Avec les programmes scolaires

Voir III.3 pour les citations. En bref :

- **Saul, en quatrième** : le cercle et son périmètre (vu au cycle 3), la vitesse d'un mouvement circulaire uniforme (physique-chimie, cycle 4 : « Mouvements rectilignes et circulaires »). Le cosinus arrive en quatrième dans le programme de 2020 (**à vérifier**), mais en troisième dans le nouveau programme de 2026. L'épisode 4 lui donne le cosinus par l'ombre, en avance, sans formule.
- **Côme, en seconde** : le vecteur vitesse est au programme de physique-chimie de seconde (« Vecteur vitesse d'un point »). Mais le nouveau programme de mathématiques de seconde (rentrée 2026) ne parle **plus** de trigonométrie : le cercle trigonométrique arrive en première. L'épisode 4 lui en donne une avance « graphique », exactement dans l'esprit du nouveau programme de première (« une première approche, d'un point de vue principalement graphique, en lien avec les autres disciplines scientifiques »).
- **Première spécialité, mathématiques** : « Cercle trigonométrique. Longueur d'arc. Radian. Enroulement de la droite sur le cercle trigonométrique. […] Lier la représentation graphique des fonctions cosinus et sinus et le cercle trigonométrique. » C'est la phase 8.3 de l'épisode, presque mot pour mot.

---

# PARTIE II — ÉPISODE 5 : « Les deux jauges » (l'énergie qui s'échange)

## II.1 Les étapes, phase par phase

**[Proposition] Le titre** affiche « Les deux jauges » jusqu'à la trouvaille, puis « L'énergie qui s'échange ».

**Le monde de l'épisode** [Proposition, voir IV.11] :

- le ressort souple, 4 N/m, **couché à l'horizontale** et fixé à un mur ; la masse de 100 g glisse sur une table sans frottement ;
- la position de repos est celle où le ressort n'est ni étiré ni comprimé ; une règle horizontale est graduée de part et d'autre ;
- les amplitudes jouées sont 4 cm, puis 8 cm. **[Proposition]** Le ressort mesure 20 cm au repos, et ses spires se touchent à 8 cm : on peut le comprimer de 12 cm au plus, ce qui laisse de la marge pour 8 cm.

Pourquoi l'horizontale (cadrage, section 5) : la pesanteur n'entre plus dans le bilan. Pourquoi le même ressort et la même masse qu'à l'épisode 4 : la vitesse de passage, 25,3 cm/s, est celle de l'épisode 4, et le joueur peut la reconnaître.

### Étape 1 — Accroche : Leyde, 1722

**[Proposition de nouvelle rédaction]** Le cadrage écrit : « Vingt ans plus tard, Émilie du Châtelet en fait un argument décisif. » La lecture du texte de 1740 ne le confirme pas (voir II.8). Rédaction proposée, qui reste vraie :

- **Phase 1.1, l'argile.**
  - Consigne : « Leyde, en Hollande, 1722. Willem 's Gravesande, professeur de mathématiques et d'astronomie, laisse tomber des boules de laiton dans de l'argile molle, de plus ou moins haut. Plus la boule arrive vite, plus elle creuse. »
  - Doigt : il lâche lui-même une boule d'une hauteur, puis d'une autre (deux boutons).
  - Voit : le trou se creuse. Aucune mesure de profondeur n'est affichée encore.
- **Phase 1.2, la question.**
  - Consigne : « Une boule qui arrive deux fois plus vite creuse-t-elle un trou deux fois plus profond ? Les savants de l'époque se disputent là-dessus. Une Française, Émilie du Châtelet, y prendra parti dans un livre de physique, dix-huit ans plus tard. »
  - Doigt : il parie : deux fois plus profond / quatre fois plus profond / pareil.
  - Voit : le pari est noté. La réponse viendra à la carte souvenir, après les jauges.

### Étape 2 — Dispositif

- **Phase 2.1, le montage.**
  - Consigne : « Un ressort est couché sur une table et fixé à un mur. Au bout, une masse de 100 g. La table est parfaitement glissante : rien ne freine la masse. C'est une idéalisation ; au lycée, on s'en approche avec une table à coussin d'air. »
  - Doigt : il touche le ressort, la masse, la règle, la position de repos.
  - Voit : le montage vu de dessus, ou de côté [IV.12].
- **Phase 2.2, ce qu'on néglige** : « Ici, pas de frottement. La pesanteur tire la masse vers la table, mais la table la retient : elle n'agit pas sur le mouvement, qui est horizontal. Le ressort ne pèse rien. » Bloc « ce qu'on admet » (II.4).
- **Phase 2.3, le geste vécu** : « Pousse le ressort d'un stylo à bille entre deux doigts : plus tu l'enfonces, plus il résiste. » **À refaire chez soi** : le ressort de stylo, ou un élastique tendu entre deux doigts.

### Étape 3 — Échauffement (trois questions du cadrage)

- **Question 1.**
  - Consigne : « Un triangle a une base de 4 cm et une hauteur de 6 cm. Quelle est son aire ? »
  - Doigt : il choisit 12 cm², 24 cm² ou 10 cm².
  - Sinon (24) : on dessine le rectangle de 4 sur 6, coupé en deux par la diagonale. « Le triangle est la moitié du rectangle. »
- **Question 2.**
  - Consigne : « Un triangle rectangle a deux côtés de l'angle droit de 3 cm et 4 cm. Combien mesure le troisième côté, le plus long ? »
  - Doigt : il choisit 5 cm, 7 cm ou 12 cm.
  - Sinon (7) : on dessine les trois carrés construits sur les côtés : 9 et 16 font 25, le côté du grand carré vaut 5. « Le plus long côté est plus court que les deux autres mis bout à bout. »
- **Question 3.**
  - Consigne : « La masse oscille au bout du ressort. À quel endroit s'arrête-t-elle un bref instant : en passant par la position de repos, ou aux extrémités, quand elle fait demi-tour ? »
  - Doigt : il touche l'endroit sur le schéma.
  - Sinon : ralenti de la masse, qui passe à toute vitesse par la position de repos.

### Étape 4 — Scène 1, parier

- Consigne (cadrage) : « La masse a été écartée, puis lâchée. Aux extrémités, elle s'arrête un bref instant. Son mouvement est-il perdu, rangé dans le ressort, ou resté dans la masse ? »
- Doigt : il choisit l'une des trois réponses.
- Voit : le pari est noté. La scène 2 y répond par sa conséquence.

### Étape 5 — Scène 2, les deux jauges

- **Phase 2.1, lâcher.**
  - Consigne : « Tire la masse de 4 cm, puis lâche-la. En haut de l'écran, deux jauges : "mouvement" et "ressort". »
  - Doigt : il tire l'anneau de la masse (geste des épisodes 2 et 3a), puis lâche.
  - Voit : les deux jauges sont placées en haut de l'écran, parce que le doigt cache le bas (règle 2). Quand la masse passe par la position de repos, la jauge « mouvement » est pleine et la jauge « ressort » vide. Aux extrémités, c'est l'inverse. Un trait horizontal marque le total, qui ne bouge pas. **[Proposition]** Un bouton « ralenti × 1/4 » : à 0,99 s par aller-retour, l'échange est trop rapide pour l'œil.
- **Phase 2.2, figer.**
  - Consigne : « Fige l'image où tu veux, et compare les deux jauges. »
  - Doigt : il fige trois fois.
  - Voit : les jauges en « parts » (des carreaux), sans unité. À chaque arrêt, la somme des carreaux est la même : 16 carreaux pour 4 cm [Proposition d'échelle : 1 carreau = 0,2 mJ, révélé à la scène 3].
- **Phase 2.3, retour au pari.**
  - Voit, selon le pari : « Perdu ? S'il était perdu, la masse ne repartirait pas. Or elle repart, et va aussi loin de l'autre côté. » / « Resté dans la masse ? À l'extrémité, la jauge "mouvement" est vide : la masse est immobile. » / « Rangé dans le ressort : c'est ce que montrent les jauges. »
- **Phase 2.4, le second pari** (cadrage).
  - Consigne : « Tu vas lâcher la masse deux fois plus loin, à 8 cm. Le total des deux jauges sera-t-il le même, deux fois plus grand, ou quatre fois plus grand ? »
  - Doigt : il parie, puis tire à 8 cm et lâche.
  - Voit : le trait du total monte à 64 carreaux : quatre fois plus.
  - Sinon (deux fois) : « Deux fois plus loin, et quatre fois plus plein. Pourquoi quatre ? C'est la question de la scène suivante. »

### Étape 6 — Scène 3, l'effort et le triangle

- **Phase 3.1, comprimer au doigt.**
  - Consigne : « La masse est immobile à sa position de repos. Pousse-la lentement vers le mur, avec ton doigt. Tu comprimes le ressort. »
  - Doigt : il pousse, lentement, jusqu'à 4 cm.
  - Voit : une flèche de force qui grandit. **Limite du téléphone** (cadrage) : il ne rend pas la force ; le téléphone vibre de plus en plus fort, et la masse suit le doigt avec un léger retard. La consigne rappelle le geste vécu : « comme le ressort du stylo ». Le graphique de l'épisode 1 se construit en même temps : la force en fonction de la compression, une droite par l'origine. Il reprend le graphique de la phase « pente » de l'épisode 1 (`PARCOURS-OSCILLATEUR.md`, section 5).
- **Phase 3.2, l'effort se lit comme une aire.**
  - Consigne : « Pousser d'un millimètre avec une petite force coûte peu. Pousser d'un millimètre avec une grande force coûte plus. Ce que tu as dépensé s'additionne, millimètre par millimètre. »
  - Doigt : il fait défiler les petites bandes.
  - Voit : sous la droite, de fines bandes verticales se remplissent l'une après l'autre ; ensemble, elles forment un triangle. « Ce que tu as dépensé, c'est l'aire sous la droite. On l'appelle le travail. » (La notion de travail naît de ce geste, comme le cadrage le demande.)
- **Phase 3.3, calculer le triangle.**
  - Consigne : « La base du triangle est la compression, $x = 4$ cm. Sa hauteur est la force à 4 cm, $k\,x$. Calcule son aire. »
  - Doigt : il assemble $\tfrac{1}{2} \times x \times k\,x$, puis lance le calcul.
  - Voit : Giac rend 3,2 mJ. On nomme l'unité : « un newton qui pousse sur un mètre, c'est un joule ; ici, quelques millièmes de joule ». La jauge « ressort » de la scène 2 valait 16 carreaux : un carreau vaut 0,2 mJ.
  - Sinon (le joueur oublie le ½ et prend le rectangle) : 6,4 mJ. Conséquence montrée : « Le rectangle dépasse au-dessus de la droite. Il compte un effort que tu n'as pas fourni : au début, tu poussais presque sans force. »
  - Sinon (le joueur demande le résultat en newtons) : Giac refuse. « Ce n'est pas une force : c'est une force multipliée par une distance. »
- **Phase 3.4, pourquoi quatre.**
  - Consigne : « Avec 8 cm, la base double, et la hauteur double aussi. »
  - Voit : le petit triangle de 4 cm se loge quatre fois dans le grand triangle de 8 cm. 12,8 mJ, soit 64 carreaux. Le pari de la phase 2.4 est expliqué.

### Étape 7 — Scène 4, la formule

- **Phase 4.1, l'énergie du mouvement.**
  - Consigne : « La jauge "mouvement" se calcule elle aussi : $\tfrac{1}{2}m\,v^2$. Au niveau "voir", on l'admet ; le niveau "prouver" dira d'où vient le ½. »
  - Voit : l'équation en tuiles, $\tfrac{1}{2}m\,v^2 + \tfrac{1}{2}k\,x^2 = \tfrac{1}{2}k\,A^2$, chaque terme coloré comme sa jauge. « À chaque instant, mouvement plus ressort égale le total. »
- **Phase 4.2, à la position de repos.**
  - Consigne : « La masse passe par la position de repos : là, le ressort n'est ni comprimé ni étiré, $x = 0$. Remplace $x$ par 0. »
  - Doigt : il remplace $x$ par 0, puis enlève le terme nul.
  - Voit : $\tfrac{1}{2}m\,v^2 = \tfrac{1}{2}k\,A^2$.
- **Phase 4.3, isoler $v$.**
  - Doigt : il multiplie les deux membres par 2, divise par $m$, prend la racine des deux membres (vitesse positive : la masse va vers la droite).
  - Voit : $v = A\sqrt{k/m}$. Avec les nombres : 25,30 cm/s.
  - Sinon (le joueur divise par $k$ au lieu de $m$, et calcule $A\sqrt{m/k}$) : Giac refuse de l'écrire en cm/s. « Ce sont des centimètres multipliés par des secondes : ce n'est pas une vitesse. »
- **Phase 4.4, la mesure et l'épisode 4.**
  - Consigne : « L'application mesure la vitesse de la masse à son passage par la position de repos, avec une barrière lumineuse. »
  - Voit : 25,3 cm/s, lue [IV.13]. Puis le rappel de l'épisode 4 : $v = 2\pi A/T$, avec $T = 2\pi\sqrt{m/k}$. Giac vérifie que les deux écritures sont égales. « Deux chemins, le même nombre. »
- **Phase 4.5, ailleurs qu'à la position de repos** (le geste « retrancher » du parcours).
  - Consigne : « La masse est à 2 cm de sa position de repos. Quelle est sa vitesse ? »
  - Doigt : il retranche $\tfrac{1}{2}k\,x^2$ des deux membres, puis isole $v$.
  - Voit : $v = \sqrt{k/m}\,\sqrt{A^2 - x^2}$, soit 21,9 cm/s. C'est la vitesse du défi de l'épisode 4, au sixième de la période (tableau I.7) : la masse est à la moitié de l'amplitude, et elle a les trois quarts de son énergie en mouvement.

### Étape 8 — Niveau « prouver » : le portrait de phase

- **Phase 8.1, tracer.**
  - Consigne : « On trace un point à chaque instant : à l'horizontale, la position de la masse ; à la verticale, sa vitesse. »
  - Voit : une ellipse, de 4 cm de demi-largeur et de 25,3 cm/s de demi-hauteur.
- **Phase 8.2, changer d'échelle.**
  - Consigne : « Divise la vitesse par $\sqrt{k/m}$ (6,32 par seconde) ; autrement dit, multiplie-la par $T/2\pi$ (0,158 s). »
  - Doigt : il touche « changer l'échelle ».
  - Voit : l'ellipse devient un cercle de rayon 4 cm : le disque de l'épisode 4. Le point du portrait tourne à vitesse constante, en $T$.
- **Phase 8.3, Pythagore.**
  - Consigne : « Sur ce cercle, chaque point forme un triangle rectangle avec les deux axes. Ses côtés de l'angle droit sont $x$ et $v/\sqrt{k/m}$ ; son côté le plus long est le rayon $A$. »
  - Doigt : il écrit Pythagore en tuiles : $x^2 + \left(v/\sqrt{k/m}\right)^2 = A^2$, puis multiplie les deux membres par $\tfrac{1}{2}k$.
  - Voit : $\tfrac{1}{2}k\,x^2 + \tfrac{1}{2}m\,v^2 = \tfrac{1}{2}k\,A^2$. « Le ½ de l'énergie du mouvement vient du ½ du triangle : c'est Pythagore qui l'apporte. » C'est la jonction **M1 – O5** de la carte.

### Étape 9 — Défi : le lanceur

**[Proposition]** Le cadrage parle d'un lanceur de flipper. Une vraie bille de flipper pèse environ 81 g (calcul en II.7) et son ressort est bien plus raide que 4 N/m : sa raideur n'a pas été trouvée. On garde donc le monde du jeu : un lanceur-jouet.

- **Phase 9.1.**
  - Consigne : « Un lanceur-jouet : le ressort souple (4 N/m) pousse une bille de 25 g, la plus petite masse de l'épisode 3a. La bille quitte le ressort quand il revient à sa position de repos. De combien faut-il comprimer le ressort pour que la bille parte à 1 m/s ? »
  - Doigt : il part de $\tfrac{1}{2}m\,v^2 = \tfrac{1}{2}k\,x^2$ et isole $x$ : $x = v\sqrt{m/k}$.
  - Voit : Giac donne 7,91 cm.
  - Sinon (formule retournée, $v\sqrt{k/m}$) : Giac refuse de rendre des centimètres.
- **Phase 9.2.**
  - Doigt : il comprime de la valeur trouvée et lâche.
  - Voit : la barrière lumineuse affiche 1,00 m/s.
  - Sinon (le joueur comprime de 4 cm, en pensant à « la moitié ») : 0,51 m/s. « Deux fois moins comprimé, deux fois moins vite. La vitesse suit la compression ; c'est l'énergie qui suit son carré. »

### Étape 10 — Trouvaille

- Les noms : **énergie cinétique** (la jauge « mouvement », $\tfrac{1}{2}m\,v^2$), **énergie potentielle élastique** (la jauge « ressort », $\tfrac{1}{2}k\,x^2$), **travail** (l'effort du doigt, l'aire sous la droite), **conservation** (le trait du total qui ne bouge pas), le **joule**.
- Au niveau « prouver » : **portrait de phase**.
- Les pastilles (II.9).
- Le pari de l'accroche revient : « Une boule deux fois plus rapide creuse un trou quatre fois plus profond : 's Gravesande l'a mesuré, et c'est ce que tu as vu avec les jauges. »

### Étape 11 — Carte souvenir

Contenu et sources en II.8.

### Étape 12 — Porte

- Consigne (cadrage) : « Un pendule échange de la hauteur contre de la vitesse. Est-ce le même oscillateur, déguisé ? »
- Doigt : oui / non / en partie.

## II.2 Le carnet de l'épisode 5

**Reçu** (rappelé à l'écran) :

| Élément | D'où | Origine dans l'épisode 5 |
|---|---|---|
| $k = 4$ N/m, $m = 100$ g | épisodes 2 à 4 | admises |
| la droite $F = k\,x$ et son graphique | épisode 1 | rappelée ; redessinée à la scène 3 |
| $T = 2\pi\sqrt{m/k}$ | épisodes 3b et 4 | rappelée |
| $v = 2\pi A/T$ au passage par la position de repos | épisode 4 | rappelée, puis comparée (phase 4.4) |
| le cercle de l'épisode 4 | épisode 4 | rappelé au portrait de phase |

**Écrit pendant l'épisode** : les deux paris ; l'énergie totale à 4 cm et à 8 cm ; le travail du doigt $\tfrac{1}{2}k\,x^2$ ; la formule de conservation ; $v = A\sqrt{k/m}$ ; la vitesse à 2 cm ; la compression du défi.

**Transmis** (à rappeler dans l'épisode 6) : la conservation, et l'idée « un réservoir se vide quand l'autre se remplit ». Le pendule y remplacera le ressort par la hauteur.

## II.3 Le tableau des valeurs de l'épisode 5

| Valeur | Nombre | Unité | Origine | Comment |
|---|---|---|---|---|
| raideur $k$ | 4 | N/m | admise | |
| masse $m$ | 100 | g | admise | gravée |
| amplitudes $A$ | 4 puis 8 | cm | calculées | deux lectures sur la règle horizontale, une soustraction |
| compression du doigt $x$ | jusqu'à 4 | cm | lue | règle |
| force du ressort à 4 cm | 0,16 | N | calculée | $k\,x$ |
| travail du doigt, énergie du ressort | 3,2 | mJ | calculée | aire du triangle |
| énergie totale à 8 cm | 12,8 | mJ | calculée | |
| vitesse au passage | 25,30 | cm/s | calculée ($A\sqrt{k/m}$), et lue (barrière lumineuse) [IV.13] | le jeu compare les deux |
| énergie cinétique au passage | 3,20 | mJ | calculée | $\tfrac{1}{2}m\,v^2$ |
| vitesse à 2 cm | 21,91 | cm/s | calculée | |
| facteur d'échelle du portrait | 0,158 | s | calculé | $T/2\pi$ |
| bille du défi | 25 | g | admise | |
| vitesse voulue | 1 | m/s | admise | donnée du problème |
| compression du défi | 7,91 | cm | calculée | |
| vitesse de sortie mesurée | 1,00 | m/s | lue | barrière lumineuse |

## II.4 Ce qu'on admet (épisode 5)

- Ici, pas de frottement : la table est parfaitement glissante. Un vrai ressort finit par s'arrêter ; l'énergie part alors en chaleur (porte fermée vers la chaleur, cadrage section 5).
- Ici, le ressort ne pèse rien.
- La pesanteur et la réaction de la table se compensent : elles n'interviennent pas dans le mouvement horizontal.
- Le ressort obéit à la loi de l'épisode 1, en compression comme en extension, jusqu'à 12 cm.
- Scène 3 : on pousse lentement, sans lancer la masse : tout l'effort du doigt passe dans le ressort.
- Scène 4 : l'énergie du mouvement s'écrit $\tfrac{1}{2}m\,v^2$. Au niveau « voir », c'est admis.
- Phase 4.4 : la barrière lumineuse mesure une vitesse moyenne sur une très petite distance, que l'on prend pour la vitesse à l'instant du passage (le cadrage range la vitesse instantanée parmi les notions « abstraites »).
- Défi : la bille quitte le ressort à la position de repos ; elle part dans l'axe du ressort.

## II.5 Les gestes algébriques de l'épisode 5

| Scène | Geste | De → vers | Nouveau ? |
|---|---|---|---|
| 3 | assembler l'aire d'un triangle | → $\tfrac{1}{2}\,x\,(k\,x)$ | **oui** : la fraction ½ |
| 3 | regrouper | $x \cdot k\,x$ → $k\,x^2$ | non (le carré de 3a) |
| 4 | remplacer une lettre par un nombre | $x$ → 0 | non |
| 4 | enlever un terme nul d'une somme | $\tfrac{1}{2}m\,v^2 + 0$ → $\tfrac{1}{2}m\,v^2$ | **oui** : la somme |
| 4 | multiplier les deux membres par 2 | | non |
| 4 | diviser par $m$, racine positive | → $v = A\sqrt{k/m}$ | non |
| 4.5 | **retrancher un terme des deux membres** | → $\tfrac{1}{2}m\,v^2 = \tfrac{1}{2}k\,A^2 - \tfrac{1}{2}k\,x^2$ | **oui** (prévu au parcours, 4.5) |
| 4.5 | factoriser | $k\,A^2 - k\,x^2$ → $k\,(A^2 - x^2)$ | **oui** |
| Prouver | multiplier les deux membres par $\tfrac{1}{2}k$, remplacer $k/(k/m)$ par $m$ | Pythagore → conservation | non, mais long |
| Défi | isoler $x$ | → $x = v\sqrt{m/k}$ | non |

**À ajouter à l'arbre** : le nœud « somme » (et la différence), la fraction ½ comme nombre, le geste « retrancher des deux membres », le geste « enlever un terme nul », la factorisation simple. Au niveau « prouver », la division par une racine.

## II.6 Les vérifications par Giac (épisode 5)

Même outil, même jour.

| But | Commande | Réponse |
|---|---|---|
| énergie du ressort à 4 cm | `convert(1/2*4_(N/m)*(4_cm)^2,_mJ)` | `3.2_mJ` |
| le triangle, base × hauteur ÷ 2 | `convert(1/2*4_cm*(4_(N/m)*4_cm),_mJ)` | `3.2_mJ` |
| énergie du mouvement au passage | `convert(1/2*100_g*(25.30_(cm/s))^2,_mJ)` | `3.20045_mJ` |
| amplitude double | `simplify(1/2*k*(2*A)^2/(1/2*k*A^2))` | `4` |
| **refus** : une énergie n'est pas une force | `convert(1/2*4_(N/m)*(4_cm)^2,_N)` | `GIAC_ERROR: Some units could not be converted to MKSA` |
| **refus** : oublier le carré de $v$ | `convert(1/2*4_(N/m)*(4_cm)^2+1/2*100_g*25.30_(cm/s),_mJ)` | `GIAC_ERROR: Some units could not be converted to MKSA` |
| **accepté, et pourtant faux** : additionner les deux maxima | `convert(1/2*4_(N/m)*(4_cm)^2+1/2*100_g*(25.30_(cm/s))^2,_mJ)` | `6.40045_mJ` |
| isoler $v$ | `solve(1/2*m*v^2=1/2*k*A^2,v)` | `list[A*sqrt(k*m)/m,-A*sqrt(k*m)/m]` |
| la forme du joueur est la bonne | `assume(k>0);assume(m>0);simplify(A*sqrt(k*m)/m-A*sqrt(k/m))` | `0` |
| même vitesse qu'à l'épisode 4 | `simplify(A*sqrt(k/m)-2*pi*A/(2*pi*sqrt(m/k)))` | `0` |
| la vitesse, en nombres | `convert(4_cm*sqrt(4_(N/m)/(100_g)),_(cm/s))` | `25.2982212813_(cm/s)` |
| **refus** : $A\sqrt{m/k}$ n'est pas une vitesse | `convert(4_cm*sqrt(100_g/(4_(N/m))),_(cm/s))` | `GIAC_ERROR: …` |
| défi, isoler $x$ | `solve(1/2*m*v^2=1/2*k*x^2,x)` | `list[-v*sqrt(k*m)/k,v*sqrt(k*m)/k]` |
| défi, en nombres | `convert(1_(m/s)*sqrt(25_g/(4_(N/m))),_cm)` | `7.90569415042_(cm)` |
| **refus** : formule retournée | `convert(1_(m/s)*sqrt(4_(N/m)/(25_g)),_cm)` | `GIAC_ERROR: …` |
| la conservation, avec le mouvement de l'épisode 4 | `simplify(subst(subst(1/2*m*v^2+1/2*k*x^2,[x=A*cos(w*t),v=-A*w*sin(w*t)]),w=sqrt(k/m))-1/2*k*A^2)` | `0` |
| le portrait de phase est un cercle | `simplify(subst(x^2+(v/w)^2,[x=A*cos(w*t),v=-A*w*sin(w*t)])-A^2)` | `0` |
| vitesse ailleurs (forme retranchée) | `simplify(1/2*k*x^2+1/2*m*(sqrt(k/m)*sqrt(A^2-x^2))^2-1/2*k*A^2)` | `0` |
| ordre de grandeur : 3,2 mJ soulèvent 100 g de 3,26 mm | `convert(9.81_(N/kg)*100_g*3.26_mm,_mJ)` | `3.19806_mJ` |

**Le refus qui manque** : additionner l'énergie du ressort à l'extrémité et celle du mouvement au passage donne 6,4 mJ, et Giac l'accepte, parce que les unités vont ensemble. Giac contrôle les unités, pas le sens : ces deux énergies ne coexistent jamais au même instant. C'est le jeu qui doit le montrer (les deux jauges, figées au même instant). Point fragile n° 4 en IV.

**Un piège d'écriture** : `subst` avec une liste ne remplace pas en cascade. Il faut deux `subst` emboîtés (relevé lors de la vérification de la conservation).

## II.7 Les ordres de grandeur de l'épisode 5, calculés

**Énergie, vitesse et force selon l'amplitude** (python3, 19 novembre 2026) :

| Ressort | Masse | $A$ | Énergie | Vitesse au passage | Force au doigt à $A$ | équivaut au poids de |
|---|---|---|---|---|---|---|
| 4 N/m | 100 g | 2 cm | 0,80 mJ | 12,65 cm/s | 0,08 N | 8 g |
| **4 N/m** | **100 g** | **4 cm** | **3,20 mJ** | **25,30 cm/s** | **0,16 N** | **16 g** |
| **4 N/m** | **100 g** | **8 cm** | **12,80 mJ** | **50,60 cm/s** | **0,32 N** | **33 g** |
| 4 N/m | 25 g | 4 cm | 3,20 mJ | 50,60 cm/s | 0,16 N | 16 g |
| 16 N/m | 100 g | 4 cm | 12,80 mJ | 50,60 cm/s | 0,64 N | 65 g |

Ce que montrent ces nombres :

- **Le ressort souple est très souple** : à 4 cm, le doigt pousse avec le poids d'une petite lettre. C'est cohérent avec le substitut du téléphone (une vibration légère).
- **Le joule est grand devant ce ressort** : 3,2 mJ soulèvent la masse de 100 g de 3,3 mm seulement. Une kilocalorie alimentaire vaut 1,3 million de fois cette énergie. **[Proposition]** Afficher l'énergie en millijoules, et faire une fois la comparaison des 3,3 mm.
- La masse n'intervient pas dans l'énergie stockée, seulement dans la vitesse : 25 g et 100 g, à 4 cm, ont la même énergie ; la plus légère va deux fois plus vite (rappel de l'épisode 3a).

**Le partage au cours du mouvement** (100 g, 4 cm) :

| Écart | Énergie du ressort | part du total | Énergie du mouvement | Vitesse |
|---|---|---|---|---|
| 0 cm | 0 mJ | 0 % | 3,20 mJ | 25,30 cm/s |
| 1 cm | 0,20 mJ | 6 % | 3,00 mJ | 24,49 cm/s |
| 2 cm | 0,80 mJ | 25 % | 2,40 mJ | 21,91 cm/s |
| 3 cm | 1,80 mJ | 56 % | 1,40 mJ | 16,73 cm/s |
| 4 cm | 3,20 mJ | 100 % | 0 mJ | 0 |

À mi-chemin (2 cm), le ressort ne contient qu'un quart de l'énergie : la jauge « ressort » se remplit lentement au début, vite à la fin. C'est un bon objet de pari supplémentaire [IV.15].

**Le portrait de phase** : ellipse de demi-axes 4 cm et 25,3 cm/s ; facteur d'échelle $T/2\pi$ = 0,158 s.

**Le défi** :

| Ressort | Bille | Vitesse voulue | Compression | Énergie |
|---|---|---|---|---|
| **4 N/m** | **25 g** | **1 m/s** | **7,91 cm** | **12,5 mJ** |
| 4 N/m | 25 g | 0,5 m/s | 3,95 cm | 3,1 mJ |
| 4 N/m | 100 g | 0,5 m/s | 7,91 cm | 12,5 mJ |
| 16 N/m | 25 g | 1 m/s | 3,95 cm | 12,5 mJ |
| 4 N/m | 100 g | 1 m/s | 15,81 cm | 50 mJ (trop pour le ressort) |

Une vraie bille de flipper (acier, 1 pouce 1/16 de diamètre, masse volumique 7850 kg/m³) pèse environ 80,8 g : c'est un calcul, pas une donnée vérifiée de fabricant.

**'s Gravesande** : pour arriver à 1, 2, 3 m/s, une boule doit tomber de 5,1 cm, 20,4 cm, 45,9 cm. Une vitesse double demande une hauteur quatre fois plus grande ; or 's Gravesande trouve que l'enfoncement suit la hauteur (II.8). Les nombres exacts de ses essais n'ont pas été lus.

## II.8 L'anecdote et la carte souvenir (épisode 5)

### Ce que les textes d'époque disent, vérifié

1. **'s Gravesande, 1722.** Willem Jacob 's Gravesande (1688-1742) est professeur de mathématiques et d'astronomie à Leyde depuis 1717. En 1722, il publie l'« Essai d'une nouvelle théorie du choc des corps fondée sur l'expérience », dans le *Journal littéraire* de La Haye. Il y laisse tomber des boules de laiton de différentes hauteurs sur de l'argile molle, et conclut que la « force » d'un corps est proportionnelle à sa masse multipliée par le carré de sa vitesse. Le *Dictionary of Scientific Biography* cite sa proposition X : « La force d'un corps est proportionelle à sa masse multipliée par le quarré de sa vitesse. » Samuel Clarke l'attaque en 1728. Détail savoureux pour le thème de l'épisode : en 1721 et en 1722, 's Gravesande examine à Kassel la « machine à mouvement perpétuel » d'Orffyreus, sans parvenir à démasquer la fraude.

2. **Émilie du Châtelet, 1740.** Les *Institutions de physique* paraissent à Paris, chez Prault, en 1740, sans nom d'auteur. Le dernier chapitre, le XXIe, « De la force des corps », défend les forces vives de Leibniz. Lu dans l'exemplaire numérisé de 1740 :
   - au § 576, elle écrit que les adversaires des forces vives « rejettent […] toutes celles [des expériences] que l'on fait sur les enfoncemens des corps dans des matières molles », et elle reconnaît qu'il s'y mêle « toujours inévitablement […] des circonstances étrangères » ;
   - au § 584, elle décrit **une autre** expérience de 's Gravesande : une boule de terre glaise frappée par deux boules de cuivre, l'une de masse 3 et de vitesse 1, l'autre de masse 1 et de vitesse 3. Elles ont la même quantité de mouvement ($m\,v = 3$), mais la seconde enfonce beaucoup plus : c'est l'inégalité des forces vives ($m\,v^2$ = 3 et 9) ;
   - ses arguments les plus forts **comptent des ressorts** : « un corps avec une vitesse deux fermera trois ressorts dans la première seconde […] et dans la deuxième seconde, […] un quatrième ressort », tandis que le corps de vitesse un n'en ferme qu'un (pages 426-427 de l'édition de 1740, d'après l'OCR) ; elle reprend aussi un cas donné par Hermann, où une boule de vitesse 2 transmet 4 « degrés de force ».

   **Conséquence pour le scénario** : la phrase du cadrage « Émilie du Châtelet en fait un argument décisif » ne correspond pas à ce texte. **[Proposition]** Raconter ce qu'elle écrit vraiment : elle compte des ressorts fermés. C'est exactement l'épisode 5 : vitesse double, quatre ressorts, quatre fois plus d'énergie.

3. **Thomas Young, 1807.** Dans *A Course of Lectures on Natural Philosophy and the Mechanical Arts* (Londres, 1807, tome 1), leçon VIII, « On collisions », page 78 de l'exemplaire numérisé, Young écrit : « The term energy may be applied, with great propriety, to the product of the mass or weight of a body, into the square of the number expressing its velocity. » Plus haut (vers la page 44), il dit que le mot *energy* « indique la tendance d'un corps à monter ou à pénétrer à une certaine distance, contre une force qui le retient ». Ce qui est intéressant pour le jeu : **l'énergie de Young, c'est $m\,v^2$, sans le ½**. Il donne même un exemple en onces et en pieds par seconde.

4. **Le ½ et le travail : Coriolis, 1829.** Le TLF cite Gaspard-Gustave Coriolis, *Traité de la mécanique des corps solides*, avertissement de la première édition : « je désigne par le nom de travail la quantité qu'on appelle assez communément puissance mécanique, quantité d'action ou effet dynamique ». Le *Dictionary of Scientific Biography* ajoute qu'il appelle « force vive » la **moitié** du produit de la masse par le carré de la vitesse : c'est là qu'arrive le ½. (Ce dernier point vient d'une source secondaire : **à vérifier** sur le texte de 1829.)

5. **Les mots suivants** (TLF) : *potential energy* est introduit en anglais en 1853 ; « énergie potentielle » est chez Littré en 1869 ; « énergie cinétique et potentielle » chez Bergson en 1889 ; *conservation of energy* est attesté en anglais vers 1853.

### Le texte proposé pour la carte

> **Compter les ressorts.** En 1722, à Leyde, Willem 's Gravesande laisse tomber des boules de laiton dans de l'argile. Quand il veut qu'une boule arrive deux fois plus vite, il doit la lâcher de quatre fois plus haut, et elle creuse quatre fois plus. Il en conclut que la « force » d'un corps en mouvement suit le carré de sa vitesse.
>
> Les savants se disputent : pour les uns, c'est $m\,v$ qui compte ; pour les autres, $m\,v^2$. En 1740, Émilie du Châtelet publie un livre de physique et prend parti. Elle sait que les trous dans l'argile ne convainquent pas tout le monde. Alors elle compte des ressorts : un corps deux fois plus rapide en ferme quatre, là où l'autre n'en ferme qu'un.
>
> En 1807, l'Anglais Thomas Young donne un nom à $m\,v^2$ : l'énergie. Le ½ n'arrive qu'en 1829, avec le Français Coriolis, qui appelle « travail » ce que tu as dépensé avec ton doigt.

**L'idée que porte l'anecdote** : « deux fois plus vite, quatre fois plus » (le carré de la scène 2), et l'effort qui se compte en ressorts fermés (le travail de la scène 3).

### Vrai ou légende ? [IV.10]

« Émilie du Châtelet a démontré la formule $m\,v^2$ en lâchant elle-même des billes dans l'argile. » **Légende**, d'après son propre livre : l'expérience de l'argile est celle de 's Gravesande ; elle la rapporte, et elle écrit que ses adversaires récusent ce genre d'expérience. Ce qu'on peut lui attribuer, c'est le raisonnement (les ressorts) et le livre. (Wikipédia en français écrit qu'elle a « prouvé expérimentalement » la théorie de Leibniz : c'est cette phrase que la carte corrige.) Recommandation : garder la carte, mais relire l'édition de 1742 avant diffusion.

### Les images libres

- La page de titre des *Institutions de physique* (1740) : exemplaire numérisé d'Internet Archive, `institutionsdeph00duch` (Duke University, Sallie Bingham Center). Licence de l'image : **à vérifier** sur la notice (ouvrage du domaine public ; c'est la licence de la numérisation qui compte, selon le cadrage).
- La planche de l'appareil de 's Gravesande pour les chocs : **à chercher** (Teylers Museum ou planches de ses *Physices elementa mathematica*).
- Un portrait d'Émilie du Châtelet (Maurice Quentin de La Tour) : **à chercher** sur Wikimedia Commons, licence à vérifier.

### Sources consultées le 19 novembre 2026

- 's Gravesande, dates, Leyde, l'argile, Clarke : https://en.wikipedia.org/wiki/Willem_%27s_Gravesande
- L'essai de 1722, la proposition X, Orffyreus : *Dictionary of Scientific Biography*, notice « 'sGravesande », https://mathshistory.st-andrews.ac.uk/DSB/SGravesande.pdf
- Notice de l'édition de 1722 (La Haye, T. Johnson) : https://ci.nii.ac.jp/ncid/BB11143951?l=en
- Le texte de 1740 : *Institutions de physique*, Paris, Prault, 1740, https://archive.org/details/institutionsdeph00duch (texte OCR : chapitre XXI, §§ 571-577 et 584)
- La querelle avec Mairan (réponse de Mairan en 1741) : https://plato.stanford.edu/archives/spr2014/entries/emilie-du-chatelet/ ; https://iiif.wellcomecollection.org/pdf/b33024868
- La phrase de Wikipédia à corriger : https://fr.wikipedia.org/wiki/%C3%89milie_du_Ch%C3%A2telet
- Young, 1807 : https://archive.org/details/b33519882_0001 (texte intégral, leçon VIII)
- Coriolis et « travail » : TLF, étymologie de « travail », https://www.cnrtl.fr/etymologie/travail ; le ½ : https://en.wikipedia.org/wiki/Gaspard-Gustave_de_Coriolis et https://mathshistory.st-andrews.ac.uk/DSB/Coriolis.pdf (non ouvert)

### À vérifier

- **La relation précise trouvée par 's Gravesande** (enfoncement proportionnel à la hauteur, donc au carré de la vitesse) : rapportée par Wikipédia et le DSB, pas lue dans l'essai de 1722.
- **Ce que dit l'édition de 1742** des *Institutions*, et si du Châtelet y cite les expériences de chute (la recherche dans l'OCR de 1740 a pu manquer un nom mal lu).
- **La page exacte chez Young** : 78 dans l'exemplaire lu ; Wikipédia cite la page 52 (autre édition ?). L'emploi du mot dès 1802, dans des leçons à la Royal Institution, n'est pas vérifié.
- **Le ½ de Coriolis** sur le texte de 1829.
- **La « dispute de mots »** : l'idée, attribuée à d'Alembert (1743), que les deux camps avaient raison chacun à sa façon ($m\,v$ se conserve dans le temps, $m\,v^2$ sur la distance). Elle n'a pas été vérifiée, et ferait une belle carte de jonction.

## II.9 Les pastilles étymologiques de l'épisode 5

| Terme | Pastille proposée | Type | Source vérifiée le 19 novembre 2026 |
|---|---|---|---|
| **énergie** | Du bas latin *energia*, « force, énergie », venu du grec *energeia*, « force en action », par opposition à *dunamis*, « force en puissance ». (Le grec est fait de *en*, « dans », et *ergon*, « œuvre » : « à l'œuvre ».) Le sens de la physique arrive en anglais avec Thomas Young en 1807, et en français chez Littré en 1877. | 1 | TLF, « énergie » (le TLF ne détaille pas *en* + *ergon* : cette décomposition est celle de l'inventaire du projet, **à vérifier** dans un dictionnaire grec ou dans l'Académie) |
| **cinétique** | Du grec *kinêtikos*, « qui met en mouvement », comme dans « cinéma » (l'image qui bouge). Le mot entre en français en 1877. | 1 | TLF, « cinétique » ; le lien avec « cinéma » est de l'inventaire du projet, **à vérifier** (TLF, « cinéma ») |
| **potentielle** | Du latin *potentialis*, tiré de *potentia*, « puissance ». « Énergie potentielle » : une énergie en puissance, qui attend. C'est une pastille de type 2 : le nom réunit les deux mots qu'Aristote opposait, *energeia* (en acte) et *dunamis* (en puissance). En anglais, *potential energy* date de 1853 ; en français, « énergie potentielle » est chez Littré en 1869. | 2 | TLF, « potentiel » (pour 1853 : le TLF renvoie au *NED*, l'ancien Oxford English Dictionary) |
| **travail** | Au départ, le mot voulait dire « tourment, souffrance », et même les douleurs de l'accouchement (vers 1130). Il vient du verbe *travailler*, « faire souffrir », que le TLF fait venir d'un latin populaire *tripaliare*, « torturer », tiré de *tripalium*, un instrument à trois pieux. **Origine discutée** : Littré et Bréal ont proposé le latin *trabs*, « poutre », celui d'« entraver ». Le sens de la mécanique est de Coriolis, en 1829. | 2 | TLF, « travail » et « travailler » (*tripaliare* y est marqué d'un astérisque : mot reconstruit, jamais lu) ; Wiktionnaire, « travail » (qui cite aussi l'Académie, 9e éd.) ; la contestation vient d'un billet de blog, **à vérifier** chez Littré |
| **conservation** | Du latin *conservatio*, « action de conserver », tiré de *conservare*. En français dès 1364 (« conservation du droit »). *Conservation of energy* est attesté en anglais vers 1853. | 1 | TLF, « conservation » ; TLF, « énergie » pour 1853 |
| **phase** | Du grec *phasis*, « apparition d'une étoile, phase de la Lune », tiré de *phainomai*, « briller, paraître ». En astronomie, en français, en 1661 (chez Huygens). Le sens de la physique arrive en 1892, celui de la chimie en 1903 (Gibbs, en anglais, en 1875). Le « portrait de phase » dit à chaque instant où en est la masse de son tour, comme la phase dit où en est la Lune de son mois. | 1 | TLF, « phase » |
| élastique | déjà faite à l'épisode 1 ; à rappeler pour « énergie potentielle élastique » | 1 | Académie et TLF, 18 novembre 2026 |

## II.10 Les liens interdisciplinaires de l'épisode 5

### Avec les mathématiques

- **L'aire du triangle** (échauffement 1, scène 3) : l'aire sous une droite. C'est la première rencontre, sans le nom, avec l'idée d'intégrale : additionner des bandes fines.
- **Pythagore** (échauffement 2, portrait de phase) : jonction **M1 – O5** de la carte. Carte de jonction proposée : « Le théorème de Pythagore est exact, et il est connu depuis la tablette Plimpton 322, mille ans avant Pythagore. La conservation de l'énergie, elle, n'est exacte que sans frottement : un vrai ressort s'arrête. »
- **Le carré** : « deux fois plus loin, quatre fois plus » (épisode 3a, M4).
- **Le cercle de l'épisode 4**, retrouvé en changeant d'échelle : c'est l'idée « le même objet, déguisé » de la carte.

### Avec l'astronomie

- Une lune sur une orbite ovale échange aussi deux énergies : elle va plus vite près de sa planète. **Porte**, à ne pas ouvrir ici.

### Avec la chimie

- La jonction **O5 – C2** de la carte : « défaire coûte, refaire rend ». Une liaison chimique se comporte, pour de petits écarts, comme un petit ressort ; il faut de l'énergie pour la rompre. Ordre de grandeur, à vérifier dans une table : une liaison H–H demande environ 436 kJ par mole, soit environ $7 \times 10^{-19}$ J par molécule. Le ressort du jeu, à 4 cm, contient environ $4 \times 10^{15}$ fois plus.
- « Phase » : le même mot en chimie (phase liquide, phase gazeuse).

### Avec l'histoire

- La querelle des forces vives : Leibniz contre les cartésiens et les newtoniens ; 's Gravesande (1722), Clarke (1728), du Châtelet et Mairan (1740-1741), Young (1807), Coriolis (1829). Une querelle de cent ans sur la place d'un carré et d'un ½.
- Une femme de science au XVIIIe siècle, qui publie son livre sans nom.
- Le mouvement perpétuel d'Orffyreus, que 's Gravesande examine en 1721-1722 : la conservation dit précisément pourquoi il ne peut pas exister (du Châtelet le dit aussi, au § 570 : « tout le monde regarde le mouvement perpétuel mécanique comme impossible »).
- Hooke, 1676 : la ligne de son livre qui contient l'anagramme annonce « la façon de calculer la vitesse des corps mus » par des ressorts. C'est la phase 4.3 de l'épisode 5, cent cinquante ans avant le mot « énergie ».

### Avec les programmes scolaires

Voir III.3. En bref :

- **Saul, en quatrième** : l'aire du triangle (cinquième) et Pythagore (quatrième) sont à sa portée ; l'échauffement 2 est exactement son programme de l'année. En physique-chimie, l'énergie cinétique $\tfrac{1}{2}m\,v^2$ est au programme du cycle 4, « réservée » le plus souvent à la troisième : l'épisode 5 la lui fait rencontrer en avance, par les jauges.
- **Côme, en seconde** : il a vu $\tfrac{1}{2}m\,v^2$ en troisième ; la scène 3 lui prépare le « travail d'une force » de première. Le portrait de phase et Pythagore sont à sa portée.
- **Première spécialité, physique-chimie** : tout le chapitre « Aspects énergétiques des phénomènes mécaniques » (énergie cinétique, travail, conservation et non-conservation de l'énergie mécanique). **Une différence à connaître** : le programme de première ne nomme que l'énergie potentielle **de pesanteur** ; l'énergie potentielle élastique n'y figure pas. L'épisode 5 va donc au-delà, en s'appuyant sur l'effort du doigt, comme le cadrage le voulait.

---

# PARTIE III — CE QUI EST COMMUN AUX DEUX ÉPISODES

## III.1 Les deux épisodes et les « trois idées qui traversent »

| Idée (CARTE.md, section 6) | Épisode 4 | Épisode 5 |
|---|---|---|
| **Compter ce qui ne change pas** | la vitesse de rotation du disque ; la longueur de la flèche d'accélération | le total des deux jauges |
| **Ce que l'expérience ne tranche pas** | on admet que deux mouvements de même loi d'accélération et de même départ sont identiques | la querelle $m\,v$ contre $m\,v^2$ ; Giac accepte une somme d'énergies qui n'a pas de sens |
| **Le même objet, déguisé** | l'oscillation est l'ombre d'un cercle ; les lunes de Galilée aussi | le portrait de phase redevient le cercle de l'épisode 4 |

## III.2 Comment les vérifications Giac ont été faites

Le fichier `public/vendor/giac/giacwasm.js` du projet (giac 1.9.0) a été copié dans un dossier de travail, hors du dépôt, et chargé dans Node.js avec un petit script qui appelle `caseval`, comme le fait `src/lib/giac.js`. Une cinquantaine de commandes ont été lancées ; toutes les réponses citées dans ce document sont recopiées telles quelles. Les écritures d'unités sont celles du projet (`_(N/m)`, `_(cm/s)`, `convert(…, _unité)`). Rien n'a été modifié dans le dépôt.

## III.3 Les programmes officiels cités

| Niveau | Texte | Ce qui concerne les épisodes 4 et 5 | Lu dans |
|---|---|---|---|
| Cycle 4, physique-chimie | programme du BOEN n° 31 du 30 juillet 2020 | « Mouvements rectilignes et circulaires » ; « Mouvements uniformes et mouvements dont la vitesse varie au cours du temps en direction ou en valeur » ; « Énergies cinétique (relation Ec = ½ mv²), potentielle (dépendant de la position) » ; « Utiliser la conservation de l'énergie » ; « L'expression littérale de l'énergie cinétique peut être réservée à la classe de 3e » ; « Lumière : sources, propagation, vitesse de propagation, année-lumière » | https://spc.web.ac-grenoble.fr/sites/default/files/Media/document/Programme2020_Cycle_4_PC.pdf |
| Cycle 4, mathématiques, **nouveau programme** | BO du 5 mars 2026, en vigueur en 5e à la rentrée 2026, en 4e à la rentrée 2027 (selon l'académie de Bordeaux) | 5e : « Calculer l'aire d'un triangle » ; 4e : « Connaitre le théorème de Pythagore, sa réciproque, sa contraposée » ; 3e : « Connaitre et utiliser les lignes trigonométriques dans le triangle rectangle : cosinus, sinus, tangente » | https://ent2d.ac-bordeaux.fr/disciplines/mathematiques/wp-content/uploads/sites/3/2026/07/Programme-cycle-4-Objectifs-dapprentissage.pdf |
| Seconde, physique-chimie | programme de 2019 | « Vecteur vitesse d'un point » ; « Principe d'inertie » ; « Signal sonore périodique, fréquence et période » | https://www.snes.edu/IMG/pdf/physique_annexe_2e_bo.pdf |
| Seconde, mathématiques, **nouveau programme** | BO n° 14 du 2 avril 2026, rentrée 2026 | la partie géométrie ne mentionne « plus […] ni le projeté orthogonal, ni la trigonométrie » | présentation de l'académie de Normandie, juin 2026, https://mathematiques.ac-normandie.fr/IMG/pdf/nouveaux_programmes_lyce_es_r26_pre_sentation_ens.pdf (le BO lui-même n'a pas pu être ouvert) |
| Première spécialité, physique-chimie | programme de 2019 | « Énergie cinétique d'un système modélisé par un point matériel. Travail d'une force. […] Théorème de l'énergie cinétique. Forces conservatives. Énergie potentielle. Cas du champ de pesanteur terrestre. […] Conservation et non conservation de l'énergie mécanique. » ; « Exploiter la conservation de l'énergie mécanique dans des cas simples : chute libre en l'absence de frottement, oscillations d'un pendule en l'absence de frottement » | https://www.snes.edu/IMG/pdf/physique_spe_annexe_1eg_bo.pdf |
| Première spécialité, mathématiques | programme de 2019 ; reconduit à la rentrée 2026 avec « peu de changements » | « Cercle trigonométrique. Longueur d'arc. Radian. Enroulement de la droite sur le cercle trigonométrique. […] Cosinus et sinus d'un nombre réel. Lien avec le sinus et le cosinus dans un triangle rectangle. […] Lier la représentation graphique des fonctions cosinus et sinus et le cercle trigonométrique » ; repère historique : la trigonométrie des Anciens « est à l'époque fondée sur la fonction corde ». En 2026 : « une première approche, d'un point de vue principalement graphique, en lien avec les autres disciplines scientifiques » | 2019 : https://www.snes.edu/IMG/pdf/maths_spe_annexe_1eg_bo.pdf ; 2026 : présentation de l'académie de Normandie (ci-dessus) |

**À vérifier** : le texte même du BO n° 14 du 2 avril 2026 (le site du ministère a refusé l'accès automatique) ; la place du cosinus en quatrième dans le programme de 2020, qui s'applique encore à la classe de Saul cette année.

**Ce que cela dit pour Côme et Saul** : Saul (quatrième) a Pythagore cette année, et le cosinus plus tard ; il peut jouer le niveau « voir » des deux épisodes en entier. Côme (seconde) n'aura plus de trigonométrie en mathématiques cette année, mais le vecteur vitesse en physique : l'épisode 4 lui donne le cercle trigonométrique par l'ombre, un an avant la première.

---

# PARTIE IV — POINTS FRAGILES ET DÉCISIONS À PRENDRE AVEC JÉRÔME

## IV.0 Les points fragiles

1. **La durée.** Chaque épisode a une accroche à plusieurs phases, trois questions, quatre scènes, un défi, une trouvaille, une carte. L'épisode 5 a deux paris et un niveau « prouver » : il dépassera probablement les dix minutes du cadrage.
2. **La scène 3 de l'épisode 4 est abstraite** (cadrage). Le « même calcul, sur un autre cercle » est l'appui choisi ; il faudra voir si le joueur fait le lien seul.
3. **L'accélération sur le cercle est admise au niveau « voir »** (I.4) : c'est une affirmation forte, montrée seulement au niveau « prouver ».
4. **Giac accepte la somme des deux maxima d'énergie** (6,4 mJ) : le contrôle par les unités ne suffit pas. Le jeu doit montrer les deux jauges au même instant.
5. **Le ½ de l'énergie cinétique** n'est justifié qu'au niveau « prouver » (cadrage). Le portrait de phase le fait venir de Pythagore ; c'est élégant, mais long.
6. **Le téléphone ne rend pas l'effort** (cadrage) : la scène 3 de l'épisode 5 repose sur un substitut (vibration, retard) et sur le souvenir du ressort de stylo.
7. **L'histoire était plus propre que les textes** : deux phrases du cadrage sont à corriger (trois points le 7 janvier ; le rôle de du Châtelet).
8. **La barrière lumineuse** introduit une vitesse « lue » qui est en réalité une vitesse moyenne sur une petite distance (II.4).

## IV.1 à IV.18 Les décisions (questions à choix, avec ma recommandation)

**Épisode 4**

1. **Le monde de l'épisode 4.** (a) Ressort souple, 100 g, 4 cm, disque de rayon 4 cm. (b) 25 g, deux tours par seconde. (c) Le ressort raide. **Recommandation : (a)**, un tour par seconde, la période déjà connue.
2. **L'amplitude.** (a) Lâcher fixé à 4 cm, amplitude admise. (b) Le joueur tire, amplitude calculée comme à l'épisode 2. **Recommandation : (a)** : le rayon du disque doit être égal à l'amplitude, et le joueur a déjà fait ce geste deux fois.
3. **Le montage.** (a) Disque vertical, lampe à l'horizontale (parcours, section 5). (b) Disque horizontal vu de dessus. **Recommandation : (a)**, l'ombre bouge comme la masse.
4. **Le réglage de la vitesse du disque.** (a) Molette à crans de 0,05 tour par seconde. (b) Molette continue. (c) Quatre réglages fixes, comme à l'épisode 2. **Recommandation : (a)** : assez fin pour chercher, assez gros pour trouver.
5. **Corriger l'accroche.** (a) « Trois points, puis quatre ». (b) Garder « quatre points ». **Recommandation : (a)**, c'est ce que dit le livre de 1610.
6. **L'écriture finale du cosinus.** (a) En fractions de tour seulement. (b) Avec le radian au niveau « prouver ». **Recommandation : (a)**, comme le cadrage ; pastille « radian » gardée en réserve.
7. **La carte « vrai ou légende ? ».** (a) Le faux manuscrit du Michigan. (b) Le mot « satellite » de Kepler. (c) Les deux. **Recommandation : (a)**, et (b) passe dans la pastille « satellite ».
8. **L'image de la carte.** (a) La Smithsonian, CC0. (b) Wikimedia Commons (numérisation de l'université d'Oklahoma, conditions à lire). **Recommandation : (a)**.
9. **Le nombre de croquis sur la carte.** (a) « Plus de soixante ». (b) Pas de nombre. (c) Compter soi-même sur l'exemplaire numérisé. **Recommandation : (c), sinon (a).**

**Épisode 5**

10. **L'accroche et la carte de du Châtelet.** (a) Réécrire : elle compte des ressorts fermés (II.8). (b) Garder la phrase du cadrage. **Recommandation : (a)**, plus vrai et plus proche de l'épisode.
11. **Le montage de l'épisode 5.** (a) Le ressort souple de 4 N/m, couché, 100 g, 4 puis 8 cm. (b) Le ressort raide, pour des énergies plus grandes. **Recommandation : (a)** : c'est le même oscillateur qu'à l'épisode 4, et la vitesse se reconnaît.
12. **La vue du montage.** (a) De côté, avec la table. (b) De dessus. **Recommandation : (a)** : on voit que la table porte la masse.
13. **La vitesse au passage.** (a) Lue par une barrière lumineuse, puis comparée au calcul. (b) Seulement calculée. **Recommandation : (a)** : le jeu compare une lecture et un calcul, comme le cadrage le veut.
14. **L'unité des jauges.** (a) Des carreaux à la scène 2, des millijoules à la scène 3. (b) Des millijoules dès le début. **Recommandation : (a)** : le nom vient après la chose.
15. **Un pari de plus**, « à mi-chemin, le ressort contient-il la moitié de l'énergie ? » (réponse : un quart). (a) Oui, en phase 2.2. (b) Non, l'épisode est déjà long. **Recommandation : (b)**, sauf si l'épisode est coupé en deux.
16. **Le défi.** (a) Lanceur-jouet, bille de 25 g, 1 m/s, 7,9 cm. (b) Une vraie bille de flipper, après recherche de la raideur. **Recommandation : (a)**.

**Pour les deux épisodes**

17. **La durée.** (a) Couper l'épisode 5 en 5a (jauges, triangle) et 5b (formule, portrait de phase, défi). (b) Garder un épisode, et réserver le portrait de phase à la carte « prouver ». (c) Attendre une mesure sur le téléphone. **Recommandation : (c), puis (b)** si l'épisode dépasse dix minutes.
18. **Les titres en deux temps.** (a) « Les lunes de Jupiter » puis « L'ombre du cercle » ; « Les deux jauges » puis « L'énergie qui s'échange ». (b) Un seul titre. **Recommandation : (a)**, comme les épisodes 1 à 3a.
