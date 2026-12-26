# Les 26 cartes de notion de la seconde : la planche de relecture

*Écrites par claude.ai le 24 décembre 2026, après la décision de Jérôme : une notion peut avoir sa carte de résumé avant d'avoir son étape jouable. Ce sont les 26 notions de seconde sans étape : 23 du programme de maths de 2026, 3 de physique-chimie. **Aucune n'est montrée à un enfant avant que Jérôme l'ait validée.** Le fichier de données qui va avec est `cartes-de-notion-seconde-2026.json` ; la tranche est `TRANCHE-CARTES-DE-NOTION.md`.*

**Comment relire.** Pour chaque carte, dis « oui », ou ce qu'il faut changer. Trois choses à regarder : la règle est-elle exacte, le résumé parle-t-il à un élève de seconde, l'exemple d'« où ça sert » est-il le bon.

**Les repères d'histoire.** Quatre sont vérifiés, avec leur source. Trois viennent de ma mémoire : ils sont marqués « à vérifier » et ne seront pas montrés. Dix-neuf cartes n'en ont pas : je n'en ai pas trouvé de sûr.

**Les dessins.** Ces cartes n'ont pas encore d'illustration. C'est voulu : dans l'architecture de la V3, la carte nomme son illustration et les vues la fournissent.

## Maths (23)

### 1. Tous les couples

*`produit-cartesien` — Le produit cartésien : tous les couples, rangés dans un tableau. Île proposée : Le robot.*

- **Savoir-faire** : Former le produit cartésien de deux ensembles et compter ses éléments.
- **La règle** : Le produit cartésien A × B est l'ensemble de tous les couples (a ; b), avec a dans A et b dans B. Si A a n éléments et B en a p, alors A × B en a n × p.
- **En résumé** : On range les couples dans un tableau : une ligne par élément de A, une colonne par élément de B. Chaque case est un couple, et l'ordre compte : (1 ; 2) n'est pas (2 ; 1).
- **Où ça sert** : Un menu avec 3 entrées et 4 plats propose 12 repas. Les cases d'un échiquier, de a1 à h8, forment un produit cartésien : 8 × 8.
- **La formule** : `A\times B=\{(a\,;b)\ :\ a\in A,\ b\in B\}`
- **L'histoire** (**à vérifier**, pas montrée) : Le plan repéré est le produit ℝ × ℝ. L'idée de repérer un point par deux nombres vient de Descartes (La Géométrie, 1637) : d'où le mot « cartésien ». *Source : de mémoire.*

### 2. Entre deux décimaux

*`encadrement-decimal` — Encadrer un réel entre deux décimaux, à 10⁻ⁿ près. Île proposée : Le côté du carré.*

- **Savoir-faire** : Encadrer un nombre réel par deux décimaux à 10⁻ⁿ près.
- **La règle** : Tout réel x se coince entre deux décimaux qui ont n chiffres après la virgule et qui se suivent : d ≤ x < d + 10⁻ⁿ. L'écart entre les deux bornes, 10⁻ⁿ, est l'amplitude de l'encadrement.
- **En résumé** : Pour √2 : 1² = 1 et 2² = 4, donc 1 < √2 < 2. Puis 1,4² = 1,96 et 1,5² = 2,25, donc 1,4 < √2 < 1,5. Chaque tour de balayage gagne un chiffre.
- **Où ça sert** : Une calculatrice n'affiche jamais √2 : elle affiche un décimal qui s'en approche à 10⁻⁹ près. Toute mesure est un encadrement.
- **La formule** : `d\le x<d+10^{-n}`
- **L'histoire** (vérifiée) : En 1585, Simon Stevin publie La Disme. Il n'invente pas les décimaux, déjà connus dans le monde arabe : il convainc l'Europe de s'en servir pour compter. *Source : Wikipedia, « De Thiende » ; Briand et al., Étude de la Disme de Stevin de Bruges (bibnum.publimath.fr).*

### 3. Les chiffres qui reviennent

*`developpement-decimal-periodique` — Un tiers n'est pas décimal : les chiffres d'un rationnel finissent par se répéter. Île proposée : Les parts du gâteau.*

- **Savoir-faire** : Reconnaître si un nombre est décimal, et lire la période d'un rationnel.
- **La règle** : Un nombre est décimal s'il s'écrit a ÷ 10ⁿ avec a entier. 1/3 n'est pas décimal. L'écriture décimale d'un rationnel est finie, ou bien elle répète sans fin le même groupe de chiffres : sa période.
- **En résumé** : Si 1/3 valait a ÷ 10ⁿ, on aurait 10ⁿ = 3a : 10ⁿ serait un multiple de 3. Or la somme de ses chiffres vaut 1 : impossible. Et quand on pose 1 ÷ 7, il n'y a que six restes possibles : ils finissent par revenir, et les chiffres avec eux.
- **Où ça sert** : 1/3 = 0,333… ; 1/7 = 0,142857142857… Un nombre dont les chiffres ne se répètent jamais, comme π ou √2, n'est pas une fraction.
- **La formule** : `\dfrac{1}{7}=0{,}\overline{142857}`

### 4. De combien, ou combien de fois

*`comparaison-additive-multiplicative` — Comparer deux quantités : par leur différence ou par leur quotient. Île proposée : La même recette.*

- **Savoir-faire** : Comparer deux quantités par leur différence ou par leur quotient.
- **La règle** : Comparer a et b, c'est calculer a − b (de combien a dépasse b) ou a ÷ b (combien de fois a contient b). Les deux réponses sont justes : elles ne disent pas la même chose.
- **En résumé** : Un prix passe de 2 € à 4 €, un autre de 100 € à 102 €. La même différence : 2 €. Mais le premier a doublé, et le second a pris 2 %.
- **Où ça sert** : Les titres de presse jouent là-dessus : « le risque double » peut vouloir dire qu'il passe de 1 cas sur un million à 2.
- **La formule** : `a-b\qquad\dfrac{a}{b}`

### 5. La moyenne qui gagne

*`inegalite-des-moyennes` — Moyenne arithmétique, moyenne géométrique : laquelle est la plus grande ? Île proposée : Le côté du carré.*

- **Savoir-faire** : Comparer la moyenne arithmétique et la moyenne géométrique de deux nombres positifs.
- **La règle** : Pour deux nombres positifs a et b : √(ab) ≤ (a + b) ÷ 2. Il y a égalité seulement si a = b.
- **En résumé** : Tout vient d'un carré : (√a − √b)² ≥ 0. On développe : a + b − 2√(ab) ≥ 0. Un carré n'est jamais négatif, et c'est toute la preuve.
- **Où ça sert** : À périmètre fixé, le rectangle de plus grande aire est le carré. Une hausse de 10 % puis une de 30 % rapportent moins que deux hausses de 20 %.
- **La formule** : `\sqrt{ab}\le\dfrac{a+b}{2}`
- **L'histoire** (**à vérifier**, pas montrée) : Euclide construit la moyenne géométrique de deux longueurs à la règle et au compas, dans un demi-cercle (Éléments, livre VI, proposition 13). *Source : de mémoire.*

### 6. Là où la formule a un sens

*`ensemble-de-definition` — L'ensemble de définition : là où la formule a un sens. Île proposée : La mesure.*

- **Savoir-faire** : Déterminer l'ensemble de définition d'une fonction.
- **La règle** : L'ensemble de définition d'une fonction f est l'ensemble des nombres x pour lesquels f(x) existe. Deux interdits au lycée : diviser par zéro, prendre la racine carrée d'un nombre négatif.
- **En résumé** : Avant de calculer, on cherche les valeurs interdites. Pour 1 ÷ (x − 3), le nombre 3 est exclu. Pour √(x − 3), il faut x ≥ 3.
- **Où ça sert** : Une formule de physique a aussi son domaine : une durée ne peut pas être négative, une concentration non plus. Un modèle dit où il vaut.
- **La formule** : `f(x)=\dfrac{1}{x-3}\quad D_f=\mathbb{R}\setminus\{3\}`

### 7. L'équation quotient

*`equation-quotient` — L'équation quotient A(x)/B(x) = k : résoudre sans jamais diviser par zéro. Île proposée : La boîte noire.*

- **Savoir-faire** : Résoudre une équation de la forme A(x) ÷ B(x) = k.
- **La règle** : Un quotient est nul quand son numérateur est nul et que son dénominateur ne l'est pas. Pour A(x) ÷ B(x) = k : on écarte d'abord les x qui annulent B(x), puis on résout A(x) = k × B(x).
- **En résumé** : (2x + 1) ÷ (x − 3) = 5. Valeur interdite : 3. Puis 2x + 1 = 5(x − 3), soit 2x + 1 = 5x − 15, donc x = 16/3. Ce n'est pas la valeur interdite : c'est la solution.
- **Où ça sert** : Une vitesse moyenne est un quotient : chercher la durée qui donne 80 km/h sur 200 km, c'est résoudre 200 ÷ t = 80.
- **La formule** : `\dfrac{A(x)}{B(x)}=0\iff A(x)=0\ \text{et}\ B(x)\ne 0`

### 8. La courbe en V

*`fonction-valeur-absolue` — La fonction valeur absolue : une courbe en V. Île proposée : Sous zéro.*

- **Savoir-faire** : Connaître la fonction valeur absolue, sa courbe et ses variations.
- **La règle** : |x| vaut x si x ≥ 0, et −x si x < 0. La fonction x ↦ |x| décroît sur ]−∞ ; 0], croît sur [0 ; +∞[, et sa courbe est un V dont la pointe est à l'origine.
- **En résumé** : |x| est la distance de x à 0 sur la droite graduée, et |a − b| la distance entre a et b. Une distance n'est jamais négative : la courbe ne passe jamais sous l'axe.
- **Où ça sert** : Un écart, une erreur de mesure, une tolérance : « 50 mm à 2 mm près » s'écrit |x − 50| ≤ 2.
- **La formule** : `|x|=\begin{cases}x&\text{si }x\ge 0\\-x&\text{si }x<0\end{cases}`

### 9. Le plus haut, le plus bas

*`extremums` — Maximum et minimum : le plus haut et le plus bas d'une courbe sur un intervalle. Île proposée : La pente.*

- **Savoir-faire** : Lire et justifier le maximum ou le minimum d'une fonction sur un intervalle.
- **La règle** : f admet un maximum sur un intervalle, atteint en a, si f(x) ≤ f(a) pour tout x de l'intervalle. Pour un minimum, on retourne l'inégalité.
- **En résumé** : Dans le tableau de variations, un maximum est au bout d'une flèche qui monte, suivie d'une flèche qui descend. Il dépend de l'intervalle où l'on regarde.
- **Où ça sert** : Avec 20 m de grillage, quel enclos rectangulaire est le plus grand ? L'aire x(10 − x) est maximale pour x = 5 : un carré de 25 m².
- **La formule** : `f(x)\le f(a)\ \text{pour tout }x\in I`

### 10. La pente entre deux points

*`taux-d-accroissement` — Le taux d'accroissement : la pente entre deux points d'une courbe. Île proposée : La carte au trésor.*

- **Savoir-faire** : Calculer le taux d'accroissement d'une fonction entre deux nombres.
- **La règle** : Le taux d'accroissement de f entre a et b (avec a ≠ b) est (f(b) − f(a)) ÷ (b − a). C'est la pente de la droite qui passe par les deux points de la courbe. Pour une fonction affine, il est toujours le même : c'est son coefficient directeur.
- **En résumé** : On divise ce que la fonction a gagné par ce dont x a avancé. Positif : entre les deux points, la courbe a monté. Négatif : elle a descendu.
- **Où ça sert** : Une vitesse moyenne est un taux d'accroissement : la distance gagnée divisée par la durée. En première, on rapprochera les deux points : ce sera le nombre dérivé.
- **La formule** : `\dfrac{f(b)-f(a)}{b-a}`

### 11. La relation de Chasles

*`relation-de-chasles` — La relation de Chasles : AB + BC = AC, on enchaîne les déplacements. Île proposée : La carte au trésor.*

- **Savoir-faire** : Additionner des vecteurs mis bout à bout.
- **La règle** : Pour trois points A, B et C quelconques, la somme des vecteurs AB et BC est le vecteur AC. Le point d'arrivée du premier doit être le point de départ du second.
- **En résumé** : Aller de A à B puis de B à C, c'est aller de A à C. Le détour par B ne compte pas : seuls comptent le départ et l'arrivée.
- **Où ça sert** : Un avion poussé par le vent : sa vitesse par rapport au sol est la somme de sa vitesse dans l'air et de la vitesse du vent.
- **La formule** : `\overrightarrow{AB}+\overrightarrow{BC}=\overrightarrow{AC}`

### 12. La longueur d'un vecteur

*`norme-d-un-vecteur` — Base orthonormée et norme : la longueur d'un vecteur par Pythagore. Île proposée : La carte au trésor.*

- **Savoir-faire** : Calculer la norme d'un vecteur dans une base orthonormée.
- **La règle** : Dans une base orthonormée, le vecteur de coordonnées (x ; y) a pour norme √(x² + y²). La distance AB est la norme du vecteur AB.
- **En résumé** : Les coordonnées x et y sont les deux côtés d'un triangle rectangle, et le vecteur son hypoténuse : c'est le théorème de Pythagore. Si la base n'est pas orthonormée, la formule est fausse.
- **Où ça sert** : La vitesse qu'affiche un GPS est la norme du vecteur vitesse. L'intensité d'une force est la norme du vecteur force.
- **La formule** : `\|\vec u\|=\sqrt{x^2+y^2}`

### 13. Parallèles ou sécantes ?

*`positions-relatives-droites` — Parallèles ou sécantes : le décider par le calcul, et trouver le point commun. Île proposée : La carte au trésor.*

- **Savoir-faire** : Décider si deux droites sont parallèles ou sécantes, et trouver leur point commun.
- **La règle** : Deux droites sont parallèles quand leurs vecteurs directeurs sont colinéaires : leur déterminant est nul. Sinon elles sont sécantes, et les coordonnées du point commun sont la solution du système formé par les deux équations.
- **En résumé** : Pour y = 2x + 1 et y = −x + 4 : les pentes diffèrent, donc les droites se coupent. 2x + 1 = −x + 4 donne x = 1, puis y = 3.
- **Où ça sert** : Deux tarifs qui se croisent, deux trajectoires qui se coupent : le point d'intersection dit quand, et à quel prix.
- **La formule** : `\det(\vec u,\vec v)=xy'-x'y=0`

### 14. Un côté de la droite

*`regions-du-plan` — Une inégalité découpe le plan : demi-plans et régions. Île proposée : La carte au trésor.*

- **Savoir-faire** : Représenter les points du plan qui vérifient une inégalité.
- **La règle** : Une droite partage le plan en deux demi-plans. Les points dont les coordonnées vérifient ax + by + c > 0 sont tous du même côté. Pour savoir lequel, on essaie un point : l'origine, si la droite n'y passe pas.
- **En résumé** : Pour y > 2x + 1 : on trace la droite y = 2x + 1, puis on essaie (0 ; 0). « 0 > 1 » est faux : l'origine n'est pas dans la région, c'est donc l'autre côté.
- **Où ça sert** : Un budget, une limite de poids, une zone autorisée : chaque contrainte coupe le plan. Plusieurs contraintes ensemble découpent un polygone.
- **La formule** : `ax+by+c>0`

### 15. Le point d'équilibre

*`barycentre` — Le barycentre : le point d'équilibre de points pesants. Île proposée : La carte au trésor.*

- **Savoir-faire** : Construire le barycentre de deux ou trois points pondérés.
- **La règle** : Le barycentre G des points A et B, de masses a et b (avec a + b ≠ 0), vérifie a GA + b GB = 0, en vecteurs. Il est sur la droite (AB) et, si les masses sont positives, entre A et B, plus près du point le plus lourd.
- **En résumé** : C'est une moyenne pondérée de positions. Avec deux masses égales, on trouve le milieu. Avec trois masses égales aux sommets d'un triangle, son centre de gravité.
- **Où ça sert** : Sur une balançoire, l'adulte s'assoit plus près de l'axe. Le centre de gravité d'une grue, d'un camion chargé ou d'un avion est un barycentre.
- **La formule** : `a\,\overrightarrow{GA}+b\,\overrightarrow{GB}=\vec 0`
- **L'histoire** (vérifiée) : En 1827, August Möbius publie Der barycentrische Calcul : il repère un point du plan par les trois masses qu'il faut poser aux sommets d'un triangle pour qu'il en soit le centre de gravité. *Source : Möbius, Der barycentrische Calcul, Leipzig, 1827 (page de titre, goobi.tib.eu) ; « Across the Rhine – Möbius's Algebraic Version of Projective Geometry » (Springer, 2010).*

### 16. L'aire par le sinus

*`aire-par-le-sinus` — L'aire d'un triangle par le sinus : ½ ab sin C. Île proposée : Les parenthèses.*

- **Savoir-faire** : Calculer l'aire d'un triangle avec deux côtés et l'angle qu'ils forment.
- **La règle** : Dans un triangle ABC, avec a = BC, b = AC et l'angle aigu en C : aire = ½ × a × b × sin C.
- **En résumé** : La hauteur issue de A vaut b × sin C : c'est le côté opposé à l'angle C dans un triangle rectangle. On la reporte dans « base × hauteur ÷ 2 ».
- **Où ça sert** : Le géomètre mesure deux distances et un angle depuis un seul point : il a l'aire du terrain sans le traverser.
- **La formule** : `\mathcal{A}=\tfrac12\,ab\sin\widehat{C}`

### 17. Trois droites, un seul point

*`concours-des-droites-du-triangle` — Hauteurs, médianes, médiatrices : trois droites, un seul point. Île proposée : Règle et compas.*

- **Savoir-faire** : Connaître les points de concours des droites remarquables d'un triangle.
- **La règle** : Dans tout triangle, les trois médiatrices se coupent en un point, le centre du cercle circonscrit. Les trois médianes aussi : c'est le centre de gravité, aux deux tiers de chaque médiane en partant du sommet. Les trois hauteurs aussi : c'est l'orthocentre.
- **En résumé** : Deux droites se coupent presque toujours ; que la troisième passe au même point n'a rien d'évident. Pour les médiatrices : un point à égale distance de A et de B, puis de B et de C, l'est aussi de A et de C.
- **Où ça sert** : Où creuser un puits à égale distance de trois maisons ? Au point de concours des médiatrices.
- **La formule** : `\overrightarrow{AG}=\tfrac23\,\overrightarrow{AA'}`
- **L'histoire** (vérifiée) : En 1765, Euler montre que trois de ces points sont alignés : le centre du cercle circonscrit, le centre de gravité et l'orthocentre. Leur droite porte son nom. *Source : Wikipedia, « Euler line » ; Proceedings of the Edinburgh Mathematical Society, « Euler's line ».*

### 18. Mesurer une courbe

*`longueur-d-une-courbe` — La longueur d'une courbe : l'approcher par des segments de plus en plus courts. Île proposée : La carte au trésor.*

- **Savoir-faire** : Approcher la longueur d'une portion de courbe par une ligne brisée.
- **La règle** : On place des points sur la courbe et on additionne les longueurs des segments qui les relient. Plus les points sont nombreux, plus la somme s'approche de la longueur de la courbe, par en dessous.
- **En résumé** : Un segment est le plus court chemin entre deux points : la ligne brisée est donc toujours un peu trop courte. On double le nombre de points, on recommence, et on regarde les chiffres qui ne bougent plus.
- **Où ça sert** : C'est ainsi qu'une application calcule la longueur d'une randonnée : elle additionne les segments entre deux positions du GPS.
- **La formule** : `L\approx\sum\sqrt{(x_{k+1}-x_k)^2+(y_{k+1}-y_k)^2}`
- **L'histoire** (**à vérifier**, pas montrée) : Archimède encadre π avec deux polygones de 96 côtés, l'un dans le cercle, l'autre autour : entre 3 + 10/71 et 3 + 1/7. *Source : de mémoire.*

### 19. La boîte à moustaches

*`boite-a-moustaches` — La boîte à moustaches : résumer une série en cinq nombres, et comparer deux séries d'un coup d'œil. Île proposée : Le sondage.*

- **Savoir-faire** : Construire et lire un diagramme en boîte, comparer deux séries.
- **La règle** : La boîte va du premier quartile Q1 au troisième quartile Q3, un trait y marque la médiane, et les moustaches vont jusqu'au minimum et au maximum. La boîte contient la moitié centrale des données ; sa longueur, Q3 − Q1, est l'écart interquartile.
- **En résumé** : Cinq nombres résument la série. Une boîte courte : des valeurs serrées. Une médiane décentrée : une série qui penche. Deux boîtes l'une sous l'autre se comparent d'un coup d'œil.
- **Où ça sert** : Les temps de trajet de deux lignes de bus, les notes de deux classes, les températures de deux villes.
- **La formule** : `Q_3-Q_1`
- **L'histoire** (vérifiée) : Le statisticien américain John Tukey fait connaître ce diagramme dans son livre Exploratory Data Analysis, en 1977. *Source : M. Le Guen, « La boîte à moustaches pour sensibiliser à la statistique », BMS, 2002 (HAL) ; EBSCO Research Starters, « Box plots ».*

### 20. Ranger par classes

*`classes-et-frequences-cumulees` — Regrouper en classes : l'histogramme, les fréquences cumulées, la classe médiane. Île proposée : Le sondage.*

- **Savoir-faire** : Regrouper une série en classes et lire les fréquences cumulées.
- **La règle** : On regroupe les valeurs en intervalles : les classes. La fréquence cumulée croissante d'une valeur est la part des données qui lui sont inférieures ou égales. La classe médiane est celle où la fréquence cumulée franchit 50 %.
- **En résumé** : Mille tailles ne se lisent pas ; dix classes, si. On y perd le détail : dans une classe, on ne sait plus où sont les valeurs. On calcule alors avec le centre de la classe.
- **Où ça sert** : La pyramide des âges, les tranches de revenus, les tailles de vêtements.

### 21. Le tableau croisé

*`tableau-croise` — Le tableau croisé : fréquences marginales et fréquences conditionnelles. Île proposée : La même recette.*

- **Savoir-faire** : Lire un tableau croisé : fréquences marginales et fréquences conditionnelles.
- **La règle** : Un tableau croisé compte une population selon deux caractères. Les totaux, dans les marges, donnent les fréquences marginales. La fréquence conditionnelle de A parmi B se calcule dans la seule ligne (ou colonne) de B : l'effectif de « A et B » divisé par l'effectif de B.
- **En résumé** : Tout est dans le dénominateur. « 30 % des licenciés du club sont des filles » et « 30 % des filles sont licenciées au club » ne se lisent pas dans la même ligne, et ne disent pas la même chose.
- **Où ça sert** : Les sondages, les enquêtes de santé, les statistiques d'un club : dès qu'on croise deux questions.
- **La formule** : `f_B(A)=\dfrac{\text{effectif de }A\cap B}{\text{effectif de }B}`

### 22. La loi de probabilité

*`loi-de-probabilite` — La loi de probabilité : une probabilité pour chaque issue, et le total fait 1. Île proposée : Les dés.*

- **Savoir-faire** : Définir une loi de probabilité sur un ensemble fini d'issues.
- **La règle** : Une loi de probabilité donne à chaque issue un nombre entre 0 et 1, et la somme de tous ces nombres vaut 1. La probabilité d'un événement est la somme des probabilités des issues qui le réalisent. Si toutes les issues ont la même probabilité, on parle d'équiprobabilité.
- **En résumé** : On dresse un tableau : les issues en haut, leurs probabilités en dessous, et on vérifie le total. Un dé truqué a encore six issues ; elles n'ont simplement plus la même chance.
- **Où ça sert** : La somme de deux dés va de 2 à 12, mais 7 sort six fois plus souvent que 2 : 6 chances sur 36, contre 1.
- **La formule** : `p_1+p_2+\dots+p_n=1`

### 23. Positif, mais pas malade

*`faux-positifs-sensibilite` — Faux positifs, faux négatifs : ne pas confondre la probabilité de B sachant A et celle de A sachant B. Île proposée : Les dés.*

- **Savoir-faire** : Distinguer la probabilité de B sachant A de celle de A sachant B.
- **La règle** : La sensibilité d'un test est la part des malades qu'il déclare positifs. Sa spécificité est la part des non-malades qu'il déclare négatifs. Ni l'une ni l'autre ne dit la chance d'être malade quand le test est positif : elle dépend aussi de la part de malades dans la population.
- **En résumé** : 1 000 personnes, dont 10 malades. Un test sensible à 90 % en repère 9. Spécifique à 90 %, il se trompe pour 99 des 990 autres. Sur 108 positifs, 9 malades : un sur douze.
- **Où ça sert** : Dépistages, alarmes, filtres contre les courriers indésirables : un bon test appliqué à un événement rare donne surtout de fausses alertes.
- **La formule** : `P_T(M)\ne P_M(T)`

## Physique (1)

### 24. Le grandissement

*`grandissement` — Le grandissement : combien de fois l'image est plus grande que l'objet, et dans quel sens. Île proposée : Le rayon.*

- **Savoir-faire** : Calculer et interpréter le grandissement d'une image.
- **La règle** : Le grandissement γ est le quotient de la taille de l'image par celle de l'objet. C'est aussi le quotient de leurs distances à la lentille. Si sa valeur dépasse 1, l'image est agrandie ; sinon elle est réduite. Compté avec son signe, en première, il est négatif quand l'image est renversée.
- **En résumé** : Le rayon qui passe par le centre de la lentille n'est pas dévié. Il dessine deux triangles de même forme, l'un du côté de l'objet, l'autre du côté de l'image : c'est le théorème de Thalès.
- **Où ça sert** : Un vidéoprojecteur a un grand grandissement, l'objectif d'un appareil photo un tout petit : un visage de 20 cm tient sur un capteur de 2 cm.
- **La formule** : `\gamma=\dfrac{A'B'}{AB}=\dfrac{OA'}{OA}`

## Chimie (2)

### 25. De quoi c'est fait

*`composition-d-un-melange` — La composition d'un mélange : en masse, en volume, en pourcentage. Île proposée : Le grand tri.*

- **Savoir-faire** : Exprimer la composition d'un mélange en pourcentage massique ou volumique.
- **La règle** : Le pourcentage massique d'une espèce est sa masse divisée par la masse totale du mélange. Son pourcentage volumique est son volume divisé par le volume total. L'air sec contient en volume environ 78 % de diazote et 21 % de dioxygène.
- **En résumé** : On dit toujours de quel pourcentage on parle : en masse ou en volume, les nombres diffèrent. La composition de l'air n'est pas une règle : c'est une mesure.
- **Où ça sert** : L'étiquette d'une boisson (« 12 % vol. »), l'or à 18 carats (75 % d'or en masse), l'air d'une bouteille de plongée.
- **La formule** : `w=\dfrac{m_{\text{espèce}}}{m_{\text{mélange}}}`

### 26. Autant de plus que de moins

*`formule-d-un-solide-ionique` — Écrire la formule d'un solide ionique : autant de charges plus que de charges moins. Île proposée : Le grand tableau.*

- **Savoir-faire** : Écrire la formule d'un solide ionique à partir de ses ions.
- **La règle** : Un solide ionique est électriquement neutre : les charges positives de ses cations compensent exactement les charges négatives de ses anions. Sa formule donne les proportions qui assurent cette neutralité, le cation d'abord, sans écrire les charges.
- **En résumé** : Ca²⁺ porte deux charges, Cl⁻ une seule : il faut deux Cl⁻ pour un Ca²⁺, et on écrit CaCl₂. Pour Al³⁺ et O²⁻ : 2 × 3 = 3 × 2, donc Al₂O₃.
- **Où ça sert** : Le sel de table NaCl, le calcaire CaCO₃, le fluorure de sodium NaF des dentifrices, le sel de déneigement CaCl₂.
- **La formule** : `\mathrm{Ca^{2+}}+2\,\mathrm{Cl^-}\longrightarrow\mathrm{CaCl_2}`
