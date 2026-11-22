# Jeu mobile de physique — document de cadrage pour Claude Code

Dernière mise à jour : 18 novembre 2026 (épisode 1 validé sur le téléphone ; feu vert et décisions pour l'épisode 2). Mises à jour précédentes : 17 novembre 2026 (épisode 1, scène 2 : trois flèches ; définition de la position de repos) ; 15 novembre 2026 (bascule vers une APK Android, calcul formel Giac embarqué, arbre-pivot des formules, origine des valeurs, périmètre du POC) ; 11 novembre 2026 (épisode 5, étape « dispositif », règles d'ancrage dans le monde physique).
État : **épisode 1 joué et validé par Jérôme le 18 novembre 2026 ; épisode 2 écrit, à essayer sur le téléphone.** Le code est autorisé pour les épisodes 1 et 2 (feu vert de Jérôme pour l'épisode 2 le 18 novembre 2026). Les autres épisodes restent en phase de scénarisation : aucun code sans feu vert de Jérôme.

---

## 1. Intention

Un jeu sur téléphone pour apprendre la physique (puis la chimie) en jouant, en reliant en permanence les mathématiques et la physique. Première zone : l'oscillateur harmonique à une dimension.

- **Public** : jeunes ou adultes curieux, avec des bases classiques de calcul algébrique (proportionnalité, équations simples, racine carrée, Pythagore). Pas d'analyse requise (ni dérivée, ni équation différentielle).
- **Esprit** : ludique, ouvert, sans évaluation. L'application mesure et corrige, elle ne note pas.
- **Ancrage mémoriel** : pari avant de voir, surprise, anecdote historique attachée à un calcul, retour espacé des notions.
- **Rigueur** : on ne suppose pas le substrat mathématique acquis, mais ce qui est affirmé est juste, et ce qui est admis est signalé au joueur.
- **Calculs** : ils ne sont jamais omis. Chaque épisode contient au moins un geste algébrique fait par le joueur.
- **Ambition à terme** (15 novembre 2026) : mathématiques, physique et chimie, du collège à bac+3, en diffusion gratuite, sans objectif de rémunération. On y va par étapes : le POC ne couvre que l'épisode 1.

## 2. Cible technique (décisions du 15 novembre 2026)

Ces décisions remplacent celle du 11 novembre (« application web, pas d'APK native »).

- **Application Android d'abord (APK)**, installée directement sur le téléphone. La publication sur le Play Store viendra plus tard, quand Jérôme sera satisfait de l'APK.
- **Coquille WebView avec Capacitor** : l'application est écrite en technologies web (HTML, CSS, JavaScript), puis emballée dans un projet Android que l'on ouvre dans Android Studio. Le même code pourra servir plus tard une version web sur le serveur Scaleway de Jérôme. Pas de Kotlin natif pour l'interface.
- **Entièrement hors ligne** : le moteur de calcul, les polices, les images et les données sont embarqués dans l'APK. Aucune requête réseau pendant l'utilisation.
- **Calcul formel embarqué : Giac**, le moteur de Xcas (B. Parisse et R. De Graeve, Institut Fourier, Grenoble), dans sa version WebAssembly. Jérôme connaît bien Xcas.
- **Licence** : Giac est sous GPL3. Jérôme l'accepte : l'application sera publiée sous une licence compatible avec la GPL, code source ouvert. Garder les mentions de licence de Giac et donner accès au code source de la version embarquée.
- **Pas de logique serveur, pas de compte** : la progression est enregistrée sur l'appareil. Les comptes, la synchronisation et le partage viendront plus tard (avec les obligations RGPD associées, renforcées pour un public jeune).
- **Formules** : rendu KaTeX/LaTeX obligatoire. Ne pas utiliser de caractères Unicode combinants (le point de dérivée disparaît sur l'écran de Jérôme).
- **Code exhaustivement commenté**, au niveau d'un débutant en programmation : Jérôme apprend à coder en lisant le code.
- **Images** : uniquement des sources libres (Wikimedia Commons, Gallica, Science Museum Group, Arts et Métiers, Wellcome Collection, Smithsonian, Museo Galileo, NASA). Tenir dès le départ un registre des crédits : auteur, source, licence, URL. C'est la licence de la photo qui compte, pas l'âge de l'objet photographié.
- **Outils de Jérôme** : VS Code et Android Studio, avec un agent Claude Code dans Android Studio.

### Architecture du calcul (validée le 15 novembre 2026)

Le pont entre KaTeX et Giac n'existe que dans un sens. Giac sait écrire un résultat en LaTeX (commande `latex()`), mais KaTeX ne fait qu'afficher : il ne comprend pas la formule. Et JavaScript n'échange avec Giac que des chaînes de caractères (fonction `caseval` : une chaîne en entrée, une chaîne en sortie).

- **L'arbre d'expression est la source de vérité.** La formule vit dans l'application sous forme d'arbre (égalité, produit, quotient, nombres, symboles). On ne relit jamais du LaTeX pour retrouver une formule.
- **L'arbre produit deux écritures** : la chaîne Giac, pour calculer ; le LaTeX, pour afficher avec KaTeX.
- **Chaque sous-expression est touchable** : dans le LaTeX produit, elle porte une étiquette invisible (`\htmlData` ou `\htmlId` de KaTeX, ce qui demande d'activer l'option `trust` et de desserrer l'option `strict`). Quand le joueur touche un terme, on sait quel nœud de l'arbre il désigne.
- **Giac ne tient pas la forme écrite** : il réarrange une expression dès qu'il l'évalue (`x+x` devient `2*x`). La forme que le joueur a sous les yeux est celle de l'arbre.
- **Les étapes intermédiaires sont celles du joueur** : il choisit un morceau de la formule et un geste (diviser les deux membres, développer, factoriser, remplacer par une valeur). Giac exécute le geste sur ce morceau et vérifie que l'égalité tient. Giac ne fournit pas lui-même d'étapes pédagogiques exploitables : son mode pas à pas (`step_infolevel`) ne couvre que certains calculs et sort du texte dans une console.
- **Autres rôles possibles de Giac, plus tard** : calculatrice libre offerte au joueur, générateur de variantes d'exercices.
- **Vérifier une réponse** : la comparaison numérique de deux expressions en quelques points aléatoires reste un complément robuste à la simplification symbolique.
- **Pour le POC, l'arbre se limite à ce qu'exige l'épisode 1** : égalité, produit, quotient, nombres, symboles. Pas de moteur générique anticipé.

### Origine des valeurs (décidée le 15 novembre 2026)

Intention de Jérôme : pouvoir faire le lien, et montrer la distance réelle, entre les mathématiques (algèbre, analyse) et la mesure, au sens du phénomène.

- **Toute valeur, numérique ou algébrique, porte** une unité, une dimension et une origine.
- **Trois origines possibles** :
  - *lue* sur un instrument (avec, à terme, son incertitude) ;
  - *calculée*, à partir de telles valeurs et par telle loi ;
  - *admise* (la valeur de $g$, une constante de table, une donnée du fabricant).
- **L'origine est attachée à chaque valeur, dans une activité donnée, pas à la grandeur.** Une masse peut être lue sur une balance ; dans le défi de l'épisode 1, elle est calculée à partir d'un allongement par la loi de Hooke ; dans l'épisode 3b, à partir d'une période. Une période est tantôt chronométrée, tantôt prédite par la formule, et le jeu compare les deux.
- **C'est le concepteur de l'activité qui choisit.** Il déclare les valeurs de départ (lesquelles sont lues, lesquelles sont admises) et les lois qui les relient. L'application en déduit l'origine « calculée » et garde la généalogie de chaque valeur.
- **La granularité est l'endroit où le concepteur coupe la chaîne.** L'allongement peut être « lu sur la règle », ou obtenu par deux lectures et une soustraction. La période peut être « chronométrée », ou obtenue en divisant par dix la durée de dix allers-retours. Le même épisode pourra être rejoué à grain plus fin à un niveau plus avancé.
- **Une lecture « repliée » cache un modèle** : en application de la règle « ce qui est admis est dit », le joueur doit pouvoir demander ce qu'il y a derrière une valeur.
- **Côté joueur** : il touche un nombre et voit d'où il vient.
- **Répartition technique** : Giac gère les unités et la dimension (objets-unités comme `5_m`, commande `mksa` pour ramener aux unités de base, refus d'additionner des unités incompatibles). L'origine et la généalogie sont portées par les nœuds de l'arbre. Ni Giac ni LaTeX n'ont à être modifiés.

Pistes non tranchées :

- Mesurer la « distance » entre une valeur et le phénomène par le nombre de lois traversées depuis la lecture.
- L'affichage de l'origine (couleur, pictogramme, macro KaTeX maison du type `\observable{x}`).
- Le sort des quatre statuts d'une réflexion antérieure de Jérôme (observable, dérivé, abstrait, hybride), qui étaient attachés à la grandeur. Proposition : « observable » et « dérivé » deviennent les origines ci-dessus ; « abstrait » reste attaché au concept (la vitesse instantanée, qu'aucune lecture n'atteint) ; « hybride » n'a sans doute plus de rôle. À confirmer avec Jérôme.

### Périmètre du POC (validé le 15 novembre 2026)

- **Échéance** : fin novembre 2026.
- **Livrable** : une APK installable directement sur le téléphone de Jérôme.
- **Contenu** : l'épisode 1 seul (le ressort de Hooke), complet selon la matrice : masses à suspendre, graphique qui se construit, flèches, formule en tuiles avec le geste « isoler $k$ », défi, carte souvenir sourcée.
- **Premier jour, avant tout autre code** : lever le principal risque technique. Vérifier sur le téléphone de Jérôme que Giac en WebAssembly se charge dans la WebView Android, hors ligne. Écran d'essai minimal : factoriser une expression avec Giac et l'afficher avec KaTeX. Noter le temps de chargement et le poids ajouté à l'APK (à titre indicatif, la version JavaScript de Giac annonce une douzaine de Mo). Ce point n'a pas été vérifié à ce jour.
- **Si ce test échoue** : ne pas contourner seul. Revenir vers Jérôme avec les solutions de repli (SymPy dans une application native avec Chaquopy ; Compute Engine en JavaScript, plus léger mais moins complet).

### Play Store, pour plus tard (règles relevées le 15 novembre 2026, à revérifier le moment venu)

- Compte développeur personnel créé après le 13 novembre 2023 : test fermé obligatoire, 12 testeurs inscrits sans interruption pendant 14 jours, avant de demander l'accès à la production. Les comptes d'organisation en sont dispensés, mais demandent un numéro D-U-N-S.
- Toute nouvelle application doit cibler Android 16 (API 36).
- Le Play Store attend un bundle AAB ; l'APK sert à l'installation directe.

### À décider plus tard (ne pas trancher sans Jérôme)

- Le cadre de développement côté web (framework ou JavaScript simple).
- Les gestes algébriques proposés au joueur, et la forme de l'arbre au-delà de l'épisode 1.
- La façon de vérifier que deux équations sont équivalentes (attention aux conditions cachées : diviser par $x$ suppose $x \neq 0$).
- La saisie des formules : par tuiles à assembler, sans clavier.
- La place des incertitudes de mesure.
- L'usage de l'accéléromètre du téléphone.
- Le choix précis des expériences sensibles à refaire chez soi.

## 3. Principes de conception

- **Trois vues toujours liées** : le schéma avec ses vecteurs, le graphique, la formule. Agir sur l'une met à jour les deux autres.
- **Vecteurs dès le début** : position, vitesse, accélération et force sont affichées comme des flèches sur les objets, sans prérequis d'analyse vectorielle.
- **Découverte avant le nom** : la situation fait naître le problème, la notion est nommée à la fin.
- **Ancrage dans le monde physique** : le jeu s'adresse à une personne réelle. Une expérience à l'écran ressemble à une expérience de pensée ; elle doit toujours rester reliée à la perception que le joueur a du monde sensible. Les conditions opératoires (quel montage, dans quel sens, qui agit, ce qu'on néglige) sont toujours présentées.
- **L'effort du joueur comme porte d'entrée** : c'est son doigt qui tire, comprime, lâche. La force, le travail et l'énergie potentielle élastique s'abordent par cet effort, avant de basculer vers l'énergie potentielle de pesanteur avec le pendule.
- **Deux modes de circulation** sur les mêmes épisodes : carte libre (le joueur choisit un nœud, l'échauffement vérifie les prérequis) et parcours guidé (« laisse-toi entraîner »).
- **Une zone à la fois** : on termine l'oscillateur avant de généraliser. Pas de moteur générique anticipé.

## 4. La matrice d'un épisode (provisoire)

Elle est tirée de cinq épisodes de mécanique. Elle sera mise à l'épreuve par l'épisode de chimie.

1. **Accroche** : une scène historique datée, qui pose une question.
2. **Dispositif** : le montage est montré en image et décrit (comment il est tenu, dans quel sens il bouge, qui agit dessus). Ce qu'on néglige est annoncé.
3. **Échauffement** : trois questions de prérequis, dont une qui sème l'idée clé. Une erreur ouvre un détour court, puis on revient.
4. **Pari** : le joueur s'engage avant de voir.
5. **Manipulation** : il agit, l'application mesure et chronomètre, le graphique se construit.
6. **Flèches** : les vecteurs expliquent ce que le graphique a montré.
7. **Formule** : d'abord en mots, puis en tuiles, avec un geste algébrique.
8. **Défi** : la connaissance neuve sert à résoudre un problème concret.
9. **Trouvaille** : les noms arrivent à la fin.
10. **Carte souvenir** : l'anecdote, son image sourcée, parfois un « vrai ou légende ? ».
11. **Porte** : une question qui ouvre l'épisode suivant.

### Règles transversales

- **Deux niveaux** : *voir* (suffit pour avancer) et *prouver* (facultatif, avec une carte spéciale).
- **Dix minutes au plus** par épisode, sinon on le coupe en deux.
- **Aucune note.**
- **Ce qui est admis est dit** au joueur.
- **Une anecdote porte toujours un calcul ou une idée.**
- **C'est l'application qui chronomètre** (décision prise) ; le joueur choisit, parie et lit la mesure.
- **Toute question énonce d'abord sa situation physique** (quel objet, dans quel état, à quel moment), puis demande quelque chose. On ne suppose jamais que le joueur a le contexte en tête. Quand c'est possible, la question est posée sur un schéma que le joueur touche.
- **Vocabulaire fixé** pour toute la zone : « position de repos » (là où la somme des forces qui agissent sur la masse est nulle ; pour un ressort vertical, le ressort y tire vers le haut autant que le poids tire vers le bas) et « extrémités » (là où la masse fait demi-tour). Ne pas écrire « centre » ni « bord ».
- **Une idéalisation est présentée comme telle** : « ici, pas de frottement », « ici, le ressort ne pèse rien ».
- **Un geste vécu est rappelé** dans chaque épisode (tendre un élastique, pousser une balançoire), avec si possible une version à refaire chez soi.
- **Limite du téléphone** : il ne rend pas une force. On n'a que des substituts (la masse qui suit le doigt avec retard, une vibration qui s'intensifie). L'ancrage réel vient du souvenir corporel du joueur, qu'il faut appeler explicitement.
- **Toute valeur affichée a une origine** (lue, calculée ou admise), choisie par le concepteur de l'épisode (voir « Origine des valeurs », section 2).
- S'autoriser des épisodes qui bousculent la matrice, pour qu'elle ne devienne pas prévisible.

## 5. La zone « oscillateur harmonique »

1. Le ressort de Hooke
2. L'isochronisme
3. 3a — Masse et raideur (l'expérience)
4. 3b — La formule de la période
5. L'ombre du cercle (épisode 4)
6. L'énergie qui s'échange (épisode 5)
7. Le pendule (épisode 6)
8. La liaison-ressort, passerelle vers la chimie (épisode 7)

**Ordre confirmé par Jérôme** : le ressort d'abord, le pendule ensuite. Le ressort fait entrer par l'effort (énergie potentielle élastique) ; le pendule, véritable instrument de mesure quantitative, fait ensuite basculer vers l'énergie potentielle de pesanteur. Pas d'épisode d'ouverture sur la balançoire (pas de calcul à y rattacher).

**Dispositifs**

- **Épisodes 1 à 4 : ressort vertical**, masse suspendue. C'est réel et reproductible à la maison. La pesanteur ne fait que déplacer la position de repos, l'oscillation est la même ; une scène doit le montrer.
- **Épisode 5 : ressort horizontal sans frottement**, présenté ouvertement comme une idéalisation, parce que la pesanteur n'entre alors pas dans le bilan d'énergie.

Portes visibles mais fermées pour l'instant : amortissement et frottement (vers la chaleur), résonance, oscillateurs couplés, oscillateur quantifié de Planck, réactions chimiques oscillantes (qui ne sont pas harmoniques et auront leur propre zone).

---

## 6. Scénarios validés

### Épisode 1 — Le ressort de Hooke

- **Accroche** : un message codé, *ceiiinosssttuv*, publié en 1676 par un savant anglais pour cacher une découverte. Le joueur doit la retrouver.
- **Dispositif** : un ressort vertical accroché à un support, une règle graduée à côté, des masses à suspendre.
- **Échauffement** : (1) compléter 2 → 6, 5 → 15, 8 → ? ; (2) reconnaître le graphique d'une proportionnalité ; (3) une masse pend immobile au bout d'un fil : choisir la flèche qui représente son poids.
- **Scène 1, suspendre** : le joueur accroche des masses, chaque allongement pose un point sur le graphique. Avant la quatrième masse, il touche l'endroit où le point tombera.
- **Scène 2, les flèches** (rédaction corrigée le 17 novembre 2026) : trois flèches, le poids, la force du ressort et leur somme. À la position de repos, poids et force du ressort sont deux flèches égales et opposées : leur somme est nulle. En tirant la masse vers le bas, la flèche du ressort grandit. En la soulevant, la flèche du ressort raccourcit mais reste dirigée vers le haut, tant que le ressort est étiré : c'est la somme des deux forces qui se retourne. Cette somme ramène toujours vers la position de repos.
- **Scène 3, la formule** : la loi en mots (« masse double, allongement double »), puis $F = k\,x$ en tuiles. Le joueur isole $k$ et le calcule sur ses mesures. Avec un ressort plus raide, la droite se redresse : $k$ est la pente. Le signe moins de $F = -k\,x$ se lit sur le schéma.
- **Scène 4, le défi** : peser un objet inconnu avec le ressort. En surcharge, les points quittent la droite : la loi a un domaine de validité.
- **Trouvaille** : loi de Hooke, raideur, force de rappel.
- **Carte** : l'anagramme déchiffrée, *ut tensio, sic vis*, révélée en 1678. Image : la planche des ressorts du traité de 1678. Carte « vrai ou légende ? » : aucun portrait authentifié de Hooke n'est connu.
- **Porte** : « La masse suspendue est tirée vers le bas puis lâchée : elle oscille. Si tu la tires deux fois plus loin, l'aller-retour dure-t-il plus longtemps ? »
- **Points fragiles** : l'assemblage des tuiles peut tourner au tâtonnement ; l'origine de $x$ change entre la scène 1 (longueur à vide) et la scène 2 (équilibre chargé), il faut le montrer.

### Épisode 2 — L'isochronisme

- **Accroche** : Pise, 1583, un étudiant de 19 ans chronomètre un lustre avec son pouls.
- **Dispositif** : le ressort vertical de l'épisode 1, avec une masse que l'on écarte de sa position de repos puis qu'on lâche.
- **Échauffement** : (1) on tire la masse deux fois plus loin de sa position de repos : la force de rappel est multipliée par ? ; (2) un coureur fait 100 m, un autre 200 m en allant deux fois plus vite : qui arrive le premier ? (question qui sème l'idée) ; (3) pour mesurer la durée d'un aller-retour de la masse, vaut-il mieux chronométrer 1 aller-retour ou 10 ?
- **Scène 1, parier** : amplitude double, durée plus longue, identique ou plus courte ?
- **Scène 2, chronométrer** : le joueur choisit l'amplitude et lâche, l'application chronomètre. Les points de la période en fonction de l'amplitude s'alignent à l'horizontale. Les courbes $x(t)$ superposées s'annulent aux mêmes instants. Bonus facultatif : un « mode Galilée » au pouls, sans enjeu.
- **Scène 3, les flèches** : deux masses côte à côte, l'une tirée deux fois plus loin. Ses flèches de force et de vitesse sont doubles à chaque instant : deux fois plus de chemin, deux fois plus vite. En formule, remplacer $x$ par $2x$ dans $F = -k\,x$ double tout, sauf le temps. Variante à tester : le joueur règle lui-même la vitesse de la seconde masse jusqu'à la synchronisation.
- **Scène 4, le contre-exemple** : un pendule lâché à 60° voit sa période s'allonger d'environ 7 %. L'isochronisme est la signature de la force proportionnelle.
- **Trouvaille** : période, amplitude, isochronisme. Accroche sonore : une corde pincée fort ou doucement donne la même note.
- **Carte** : « vrai ou légende ? », le récit du lustre vient de Viviani, des décennies plus tard ; Galilée croyait le pendule parfaitement isochrone, Huygens l'a corrigé. Lien : le ressort spiral des montres, dont Hooke et Huygens se sont disputé l'invention en 1675.
- **Porte** : « L'amplitude ne change rien. Alors qu'est-ce qui change la période ? »
- **Points fragiles** : la scène 3 risque d'être assénée plutôt que trouvée ; le pendule arrive tôt dans une zone centrée sur le ressort.
- **Décisions du 18 novembre 2026** (détail dans `jeu-physique/LISEZ-MOI.md`) :
  - le ressort est un nouveau ressort, plus souple (4 N/m, 100 g, un aller-retour d'environ une seconde), et non celui de l'épisode 1 : avec ce dernier, le mouvement était trop vif ou l'amplitude trop petite ;
  - l'amplitude est une valeur calculée (deux lectures et une soustraction) ; le joueur tire librement, au demi-centimètre près ;
  - l'application chronomètre dix allers-retours, et Giac divise par dix ; le chronomètre est sans dispersion ;
  - une scène « Terre et Lune » est ajoutée juste après le dispositif : c'est la scène « la pesanteur ne fait que déplacer la position de repos » ;
  - la variante de la scène 3 est retenue : le joueur règle la vitesse de la seconde masse ;
  - le geste algébrique se fait en trois gestes : remplacer $x$ par $2x$, sortir le 2, reconnaître $F$ ;
  - l'application s'ouvre sur un écran d'accueil, sans mémoire d'un épisode à l'autre.
- **Vérifié le 18 novembre 2026** : le Museo Galileo présente le récit du lustre comme une tradition (Viviani, 1654), le lustre actuel ayant été posé après le séjour de Galilée à Pise. L'accroche est donc racontée au conditionnel.

### Épisode 3a — Masse et raideur

- **Dispositif** : le même ressort vertical, avec un jeu de masses et plusieurs ressorts de raideurs différentes.
- **Échauffement** : (1) si $T^2$ est multiplié par 4, $T$ est multiplié par ? ; (2) la raideur $k$ relie la force du ressort à son allongement : dans quelle unité s'exprime-t-elle ? ; (3) on lâche la masse de plus loin : la période de l'oscillation change-t-elle ?
- **Scène 1, parier** : masse quadruplée, période inchangée, doublée ou quadruplée ?
- **Scène 2, explorer et redresser** : le joueur ajoute des masses, l'application chronomètre. $T$ en fonction de $m$ donne une courbe. Trois boutons : $\sqrt{T}$, $1/T$, $T^2$. Avec $T^2$, la courbe devient une droite. On recommence en changeant de ressort.
- **Scène 3, les flèches** : à force égale, la vitesse d'une masse lourde change plus lentement ; un ressort plus raide donne une force plus grande. On nomme ici $F = m\,a$ comme un constat, sans le démontrer.
- **Trouvaille** : « redresser une courbe » ; $T^2$ est proportionnel à $m$.
- **Porte** : « Peut-on prévoir la période sans la mesurer ? »
- **Point fragile** : les trois boutons guident beaucoup (compromis assumé).
- **Décisions du 19 novembre 2026** (détail dans `jeu-physique/LISEZ-MOI.md`) :
  - le ressort est le ressort souple de l'épisode 2 (4 N/m), avec des masses de 25, 50, 75 et 100 g ; le second ressort est quatre fois plus raide (16 N/m) ;
  - le joueur mesure les quatre masses sur chaque ressort ;
  - l'application chronomètre cinq allers-retours, et Giac divise par cinq ;
  - l'épisode n'a ni accroche historique ni carte souvenir ;
  - la courbe se redresse au graphique seulement, sans formule en tuiles.
- **Écrit le 19 novembre 2026**, à essayer sur le téléphone. Les propositions de Claude à valider sont listées dans `jeu-physique/LISEZ-MOI.md`.

### Épisode 3b — La formule de la période

- **Accroche** : station Skylab, 1973. En apesanteur, une balance n'indique rien. Comment peser un astronaute ?
- **Dispositif** : une chaise montée sur un ressort, dans la station ; l'astronaute s'y attache et la chaise oscille.
- **Échauffement** : rappel du résultat du 3a.
- **Scène, la formule par les unités** : en s'appuyant sur $F = m\,a$, le joueur décompose le newton et obtient $k$ en kg/s². Avec les tuiles $m$ et $k$, une seule combinaison donne des secondes : $\sqrt{m/k}$. Il divise ses mesures de $T$ par cette quantité et trouve toujours 6,28. Il reconnaît $2\pi$ : $T = 2\pi\sqrt{m/k}$.
- **Défi** : la chaise de l'astronaute est sur un ressort de raideur connue. Le joueur isole $m$ et calcule.
- **Trouvaille** : formule de la période, inertie, analyse dimensionnelle.
- **Carte** : la chaise oscillante de Skylab. Bonus : sur la Lune, le ressort garde sa période, le pendule ralentit.
- **Porte** : « Pourquoi le nombre du cercle se cache-t-il dans un ressort ? »
- **Points fragiles** : $F = m\,a$ est introduite vite et méritera sa propre zone ; l'analyse dimensionnelle ne démontre pas (elle suppose que seules $m$ et $k$ comptent et laisse la constante inconnue), il faut le dire au joueur.
- **Titre retenu par Jérôme le 19 novembre 2026** : « Peser un astronaute ». **Écrit le 19 novembre 2026** par Claude, à essayer sur le téléphone ; ses propositions sont listées dans `jeu-physique/LISEZ-MOI.md`. Source de première main : Thornton et Ord, NASA SP-377 (1977), qui confirme le scénario (trois allers-retours chronométrés, période vers 2 s, masse calculée au sol).

### Épisode 4 — L'ombre du cercle

- **Accroche** : Padoue, janvier 1610. Galilée voit quatre points aller et venir de part et d'autre de Jupiter : des cercles vus par la tranche.
- **Dispositif** : un disque qui tourne à vitesse constante, un plot fixé sur son bord, une lampe qui projette l'ombre du plot sur un mur ; à côté, la masse qui oscille au bout du ressort.
- **Échauffement** : (1) périmètre d'un cercle de rayon 3 ; (2) un point parcourt à vitesse constante un cercle de rayon $A$ en un temps $T$ : quelle est sa vitesse ? ; (3) pendant que la masse oscille au bout du ressort, à quel endroit va-t-elle le plus vite : en passant par la position de repos, ou aux extrémités ?
- **Niveau « voir »**
  - **Scène 1, superposer** : pari, l'ombre et la masse peuvent-elles rester ensemble tout le temps ? Le joueur règle la vitesse du disque : elles coïncident à chaque instant.
  - **Scène 2, les flèches du cercle** : position (rayon), vitesse (tangente), accélération (vers le centre du disque). Leurs ombres sont les flèches du ressort : l'accélération est opposée à la position et proportionnelle à elle.
- **Niveau « prouver »**
  - **Scène 3, le cercle des vitesses** : la flèche vitesse, redessinée depuis un point fixe, fait un tour en $T$ sur un cercle de rayon $v$. Comme $v = 2\pi A/T$, l'accélération vaut $2\pi v/T = (2\pi/T)^2 A$.
  - **Scène 4, la preuve** : loi de l'ombre $a = -(2\pi/T)^2\,x$, loi du ressort $a = -(k/m)\,x$. Le joueur les égale, isole $T$ : $T = 2\pi\sqrt{m/k}$.
- **Défi** : position au sixième de la période. Le triangle est équilatéral, $x = A/2$. L'ombre déroulée dans le temps trace la sinusoïde.
- **Trouvaille** : mouvement sinusoïdal ; cosinus défini comme l'ombre d'un point sur un cercle de rayon 1. Parler en fractions de tour plutôt qu'en radians.
- **Carte** : les croquis de Galilée dans le *Sidereus Nuncius* (1610). Bonus : Rømer, 1676, et la vitesse finie de la lumière.
- **Porte** : « Aux extrémités, la masse s'arrête un bref instant avant de faire demi-tour. Où est passé son mouvement ? »
- **Titre retenu le 19 novembre 2026** : « Les lunes de Jupiter », puis « L'ombre du cercle ». **Écrit le 20 novembre 2026**, niveau « prouver » facultatif compris, à essayer sur le téléphone ; décisions et propositions dans `jeu-physique/LISEZ-MOI.md`. **Correction de l'accroche d'après le livre de 1610** : le 7 janvier, Galilée voit trois points, et quatre pour la première fois le 13.
- **Points fragiles** : la scène 3 est abstraite ; on admet que deux mouvements de même loi d'accélération et de même départ sont identiques.

### Épisode 5 — L'énergie qui s'échange

- **Accroche** : Leyde, 1722. 's Gravesande lâche des billes de laiton dans de l'argile molle. Une bille deux fois plus rapide creuse-t-elle un trou deux fois plus profond ? Vingt ans plus tard, Émilie du Châtelet en fait un argument décisif.
- **Dispositif** : un ressort horizontal fixé à un mur, une masse posée sur une table parfaitement glissante. Idéalisation annoncée : pas de frottement, et la pesanteur n'intervient pas dans le mouvement.
- **Échauffement** : (1) aire d'un triangle de base 4 et de hauteur 6 ; (2) un triangle rectangle a des côtés de 3 et 4 : combien mesure l'hypoténuse ? ; (3) pendant que la masse oscille au bout du ressort, à quel endroit s'arrête-t-elle un bref instant : en passant par la position de repos, ou aux extrémités, quand elle fait demi-tour ?
- **Scène 1, parier** : aux extrémités, la masse s'arrête. Son mouvement est-il perdu, rangé dans le ressort ou resté dans la masse ?
- **Scène 2, les deux jauges** : « mouvement » et « ressort ». L'une se vide quand l'autre se remplit, leur somme ne bouge pas. Pari : amplitude double, le total double-t-il ? Il quadruple.
- **Scène 3, l'effort et le triangle** : le joueur comprime lui-même le ressort avec le doigt. C'est lui qui fournit l'effort : plus il pousse loin, plus ça résiste. On rappelle le geste vécu (tendre un élastique). Ce qu'il a dépensé est rangé dans le ressort, et se lit comme l'aire sous la droite $F = k\,x$ de l'épisode 1 : un triangle de base $x$ et de hauteur $k\,x$, soit $\tfrac{1}{2}k\,x^2$. La notion de travail naît de ce geste, sans scène préalable.
- **Scène 4, la formule** : $\tfrac{1}{2}m\,v^2 + \tfrac{1}{2}k\,x^2 = \tfrac{1}{2}k\,A^2$. Le joueur isole la vitesse au passage par la position de repos, $v = A\sqrt{k/m}$, et la compare à celle de l'épisode 4, $2\pi A/T$ : c'est la même.
- **Niveau « prouver », le portrait de phase** : la vitesse tracée en fonction de la position donne une ellipse. En changeant l'échelle, elle devient le cercle de l'épisode 4. La conservation de l'énergie est alors le théorème de Pythagore sur ce cercle.
- **Défi** : un lanceur de flipper. De combien comprimer le ressort pour que la bille parte à une vitesse donnée ?
- **Trouvaille** : énergie cinétique, énergie potentielle élastique, travail, conservation.
- **Carte** : Émilie du Châtelet et les billes de 's Gravesande ; la profondeur quadruple quand la vitesse double, ce qui tranche pour $m\,v^2$ contre $m\,v$. Bonus : le mot « énergie » au sens moderne date de Thomas Young, 1807.
- **Porte** : « Un pendule échange de la hauteur contre de la vitesse. Est-ce le même oscillateur, déguisé ? »
- **Écrit le 20 novembre 2026, coupé en deux épisodes** (décision de Jérôme) : 5a « Les deux jauges » (jauges, effort, triangle) et 5b « Le lanceur de billes » (formule, barrière, portrait de phase au niveau « prouver », défi). À essayer sur le téléphone ; décisions et propositions dans `jeu-physique/LISEZ-MOI.md`.
- **Points fragiles** : le facteur ½ de l'énergie cinétique n'est justifié qu'au niveau « prouver » ; le frottement est absent alors qu'un vrai ressort finit par s'arrêter (à signaler comme porte fermée vers la chaleur) ; le téléphone ne rend pas l'effort, seulement des substituts.

---

## 7. Suite prévue

- **Ligne de l'eau** : la paillasse 3D (three.js) et les épisodes C1 et C2 **écrits le 20 novembre 2026** ; l'essai 3D sur le téléphone reste à faire par Jérôme. C3 et C4 sont scénarisés.

- **POC** : test du premier jour (Giac en WebAssembly dans la WebView Android), puis développement de l'épisode 1.
- Déclarer, pour l'épisode 1, l'origine de chaque valeur de départ (lue ou admise) et les lois utilisées. C'est un choix de concepteur, à faire avec Jérôme.
- Épisodes 6a et 6b (pendule, bascule vers l'énergie potentielle de pesanteur) **écrits le 20 novembre 2026**, à essayer sur le téléphone ; épisodes 7a et 7b (la liaison-ressort, l'hydrogène lourd) **écrits le 20 novembre 2026** : toute la zone de l'oscillateur harmonique est codée, à essayer sur le téléphone.
- Ajouter dans les épisodes 1 à 4 la scène montrant que la pesanteur ne fait que déplacer la position de repos du ressort vertical.
- Tester la matrice sur l'épisode de chimie.
- Vérifier chaque anecdote et chaque image sur une source avant intégration.
- Choisir les expériences sensibles à refaire chez soi.

## 8. Références techniques (relevées le 15 novembre 2026)

- Xcas, site officiel (Giac en JavaScript, archive `giacjs.tar.gz`) : https://xcas.univ-grenoble-alpes.fr/en.html
- Xcas dans le navigateur (taille, licence) : https://www-fourier.univ-grenoble-alpes.fr//~parisse/giac/webxcas.html
- Appeler Giac depuis JavaScript (`caseval`, sortie `latex()`) : https://xcas.univ-grenoble-alpes.fr/forum/viewtopic.php?t=1266 et https://xcas.univ-grenoble-alpes.fr/forum/viewtopic.php?t=2787
- Unités dans Giac : https://www-fourier.univ-grenoble-alpes.fr/%7eparisse/giac/doc/en/cascmd_en/cascmd_en690.html
- KaTeX, fonctions prises en charge (`\htmlData`, `\htmlId`) et options (`trust`, `strict`) : https://katex.org/docs/supported et https://katex.org/docs/options
- Play Store, test fermé des nouveaux comptes personnels : https://support.google.com/googleplay/android-developer/answer/14151465
- Play Store, niveau d'API cible : https://support.google.com/googleplay/android-developer/answer/11926878
