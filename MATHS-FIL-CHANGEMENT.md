# Le fil du changement — un essai (mathématiques et monde réel)

Rédigé le 21 novembre 2026 par Claude (interface web), sur la branche `conception-claude-web`, à la demande de Jérôme.
État : **réflexion, à l'état de projet**. Ce document ne propose aucun épisode, ne contient aucun code et n'en autorise aucun.
Il ne demande aucun report dans `CADRAGE.md`, `CARTE.md`, `VUE-D-ENSEMBLE.md` ni `PASTILLES-ETYMOLOGIQUES.md`.

## Ce que Jérôme a demandé, le 21 novembre 2026

- Une réflexion sur l'enseignement des mathématiques associé à leur histoire, les sciences et les expériences réelles restant le terreau.
- Le choix de dire d'où vient chaque découverte : d'une question de pure recherche mathématique, ou d'un lien avec le monde réel.
- Du collège à bac+3, en lignes placées **à côté** de la carte actuelle, qui reste à l'état de projet.
- Accord pour commencer par un seul fil, déroulé en entier, afin d'éprouver l'idée : celui du changement, puisque la ligne du mouvement s'arrête à sa porte.

---

## 1. Ce qu'on éprouve ici

L'idée tient en une phrase : pour chaque objet mathématique, dire **d'où il vient**, **quand il a rencontré le monde**, et **ce qu'on peut en faire de réel**. Elle prolonge deux choix déjà écrits dans `CARTE.md` (section 2.2) : « une naissance racontée » et « des jonctions orientées ».

Ce document la met à l'épreuve sur un seul fil, l'analyse, de la pente d'une droite aux distributions. Pour chaque nœud, cinq cases doivent se remplir.

| Case | Ce qu'elle dit |
|---|---|
| **Naissance** | de quoi l'objet est né (section 2) |
| **Ancrage réel** | une expérience, une mesure ou un problème que l'on peut refaire |
| **Délai** | le nombre d'années entre la naissance et la rencontre avec le monde, et dans quel sens |
| **Seuil** | le bagage de calcul qu'il faut pour s'en servir, quel que soit le niveau scolaire |
| **Jonction** | l'endroit où l'objet touche la carte actuelle |

Le seuil reprend le critère que Jérôme a posé le 20 novembre pour la chaleur : ce qui compte est de pouvoir élaborer le modèle avec les calculs dont on dispose.

Si une case reste vide, le document le dit. C'est le résultat de l'essai.

## 2. Les naissances

La discussion du 21 novembre en comptait quatre. L'essai en donne six.

| Naissance | Ce qu'elle veut dire | Exemple dans ce fil |
|---|---|---|
| **D'un besoin ou d'une expérience** | le monde pose la question | la corde vibrante, la chaleur |
| **D'un métier** | un artisan, un marchand, un ingénieur en a besoin | le tonneau, les intérêts, le câble |
| **D'un défi** | un savant lance un problème aux autres | la chaînette |
| **D'une question interne** | personne n'en a besoin, et l'on cherche quand même | la fonction sans dérivée |
| **D'une crise** | l'outil marche, et l'on ne sait pas pourquoi | la rigueur |
| **D'un cours** | il faut l'enseigner, et l'on s'aperçoit qu'on ne sait pas le dire | la limite, le nombre réel |

La sixième n'était pas prévue. Elle est la trouvaille la plus nette de l'essai (section 5.2).

## 3. Le fil en un tableau

Douze nœuds, de 1330 à 1950. Tous les nombres de ce document ont été calculés avec python3 le 21 novembre 2026.

| Nœud | Objet | Naissance | Ancrage réel | Seuil | Jonction |
|---|---|---|---|---|---|
| C1 | la pente d'une droite | un métier : le loch des marins | compter des nœuds | une proportion | G1 |
| C2 | la vitesse à un instant | une question interne (XIVe siècle), puis une expérience (Galilée) | une bille sur une rampe | un carré, des différences | G2 |
| C3 | l'aire par tranches | un métier : jauger un tonneau (1615) | un récipient, de l'eau, une règle | l'aire d'un disque | G2 |
| C4 | le calcul : dérivée, intégrale, et leur lien | deux naissances : Newton, Leibniz | la pente et l'aire d'un même mouvement | une puissance | porte de G |
| C5 | l'exponentielle | un métier : les intérêts (1683) ; puis une expérience : le refroidissement (1701) | une tasse, un thermomètre | une multiplication répétée | F, É, O |
| C6 | l'équation différentielle | un défi : la chaînette (1690) ; et la mécanique | une chaîne suspendue ; le ressort | une différence de différences | O, G2 |
| C7 | le calcul par petits pas | un besoin de calcul (Euler, 1768) | l'application elle-même | les quatre opérations | G7 |
| C8 | l'équation des ondes | une expérience : la corde vibrante (1746) | un monocorde, un élastique | la règle des voisins | V2, V3, M6 |
| C9 | les séries de Fourier | une expérience : la chaleur (1807) | une note analysée au micro | des sommes de sinus | F, V3 |
| C10 | la rigueur : limite, continuité, nombre réel | une crise (1734), puis un cours (1821, 1858) | **aucun ancrage physique** | la logique d'une définition | — |
| C11 | la fonction sans dérivée | une question interne (1872), rattrapée par le monde | le grain qui danse | l'idée de tangente | F8 |
| C12 | les distributions | un métier et une expérience d'abord ; les mathématiques ensuite | un choc | l'intégrale | `ATELIER-ET-IDEE.md` |

## 4. Nœud par nœud

### C1 — La pente d'une droite

- **Naissance** : un métier. Les marins mesurent une vitesse avec une corde à nœuds et un sablier, bien avant qu'un savant ne définisse le mot (`LIGNE-MOUVEMENT.md`, G1).
- **Ancrage réel** : compter des nœuds pendant qu'un sablier se vide.
- **Seuil** : une proportion.
- **Jonction** : G1. Le nœud existe déjà.

### C2 — La vitesse à un instant

- **Naissance** : double. À Oxford puis à Paris, au XIVe siècle, des savants raisonnent sur une vitesse qui grandit régulièrement, sans aucune expérience. Près de trois siècles plus tard, Galilée retrouve leur règle sur une rampe.
- **Ancrage réel** : la bille sur le plan incliné ; une vitesse moyenne prise sur une durée de plus en plus courte (30, 25, 21, puis 20,1 cm/s dans l'exemple de G2).
- **Délai** : environ 270 ans, l'idée en avance sur l'expérience.
- **Seuil** : un carré et des soustractions.
- **Jonction** : G2. Le nœud existe déjà.
- **Ce qu'on ne sait pas** : de quelle question, de philosophie ou de mathématiques, est partie la règle d'Oxford, et s'il est exact qu'aucune expérience ne l'appuyait. À vérifier chez un historien.

### C3 — L'aire par tranches

- **Naissance** : un métier. Kepler achète du vin pour son mariage. Le marchand mesure chaque tonneau en y glissant une seule tige, en biais, sans s'occuper de sa forme. Kepler s'en irrite et veut calculer le vrai volume. Il découpe le tonneau en tranches minces. Son livre paraît en 1615.
- **La chute de l'histoire** : il démontre que, pour les tonneaux autrichiens, la tige du marchand donne un résultat presque juste.
- **Ancrage réel** : un tonneau de 100 cm de long, de 30 cm de rayon aux fonds et de 36 cm au ventre. En une seule tranche, on trouve 407 litres ; en deux, 374 ; en cinq, 365,7 ; en dix, 364,6. La valeur exacte est 364,2 litres. Avec un vase et un verre doseur, le joueur vérifie en versant de l'eau.
- **Seuil** : l'aire d'un disque et une addition.
- **Jonction** : G2, où la distance est l'aire sous le graphique de la vitesse.
- **Ce qu'on ne sait pas** : Archimède avait déjà pesé des figures sur une balance imaginaire ; ce point n'a pas été vérifié.

### C4 — Le calcul

- **Naissance** : deux fois. Newton l'élabore vers 1666 et l'appelle méthode des « fluxions » : des grandeurs qui s'écoulent. Leibniz y travaille à partir de 1674 et publie en 1684 une « nouvelle méthode pour les maximums et les minimums ». Les deux titres disent deux points de départ : le mouvement pour l'un, la courbe pour l'autre. La querelle de priorité éclate en 1711.
- **Ancrage réel** : le même mouvement lu de deux façons, sa pente et son aire. Les deux se défont l'une l'autre : c'est le cœur du calcul, et le joueur de G2 l'a déjà sous les yeux.
- **Délai** : l'outil sert pendant un siècle et demi avant d'être justifié (C10).
- **Seuil** : une puissance. Giac donne la règle que le joueur a devinée.
- **Jonction** : la porte finale de la ligne G.
- **Ce qu'on ne sait pas** : la lecture « mouvement contre géométrie » est une simplification. À vérifier.

### C5 — L'exponentielle

- **Naissance** : un métier, puis une expérience. En 1683, Jacob Bernoulli étudie les intérêts composés : que devient une somme si l'on verse les intérêts de plus en plus souvent ? En 1701, Newton publie sans le signer une échelle des « degrés de chaleur », où un fer rouge refroidit dans le vent. Son texte ne contient aucune équation.
- **Ancrage réel, les intérêts** : une somme de 1, placée à 100 % par an. Versés une fois, les intérêts donnent 2 ; deux fois, 2,25 ; quatre fois, 2,44 ; douze fois, 2,61 ; chaque jour, 2,71. Le nombre ne dépasse jamais 2,718.
- **Ancrage réel, la tasse** : une boisson à 80 °C dans une pièce à 20 °C. Si l'écart avec la pièce vaut 60 au départ, puis 30 dix minutes plus tard, il vaut 15 après vingt minutes et 7,5 après trente. À durées égales, l'écart est divisé par le même nombre.
- **Le geste** : dans G2, on soustrait deux fois et l'on trouve une constante. Ici, on divise et l'on trouve une constante. C'est la même enquête, avec une autre opération.
- **Seuil** : une multiplication répétée.
- **Jonctions** : la chaleur (ligne F), la décharge d'un condensateur (ligne É), l'oscillation qui s'amortit (ligne O).
- **Ce qu'on ne sait pas** : la loi de la tasse ne vaut que pour de petits écarts de température.

### C6 — L'équation différentielle

- **Naissance** : un défi. En mai 1690, Jacob Bernoulli demande aux savants d'Europe la forme d'une chaîne suspendue par ses deux bouts. Leibniz, Huygens et Jean Bernoulli répondent en 1691. Un texte de Jungius, paru en 1669, avait déjà montré par des expériences que ce n'est pas une parabole.
- **Ancrage réel** : une chaîne photographiée, sur laquelle on pose une parabole. Pour une portée d'un mètre et un creux de 10 cm, l'écart à mi-chemin est de 0,2 mm : invisible. Avec un creux de 25 cm, 3,3 mm. Avec un creux d'un mètre, 75 mm : la parabole est fausse à l'œil nu.
- **Ce que l'expérience ne tranche pas** : une chaîne peu creusée ne distingue pas les deux courbes. Il faut la creuser, ou calculer.
- **L'autre ancrage** : le ressort. Avec $F = m\,a$ et $F = k\,x$, on écrit pourquoi il oscille. C'est la porte que la ligne du ressort laisse fermée depuis l'épisode 3a.
- **Délai** : 53 ans entre la question, que Galilée pose en 1638, et la réponse. Le monde attendait l'outil.
- **Seuil** : la différence de différences de G2.
- **Ce qu'on ne sait pas** : ce que Galilée a écrit au juste. Plusieurs sources disent qu'il a pris la chaîne pour une parabole ; une autre, qu'il la disait seulement proche d'une parabole.

### C7 — Le calcul par petits pas

- **Naissance** : un besoin de calcul. La première méthode numérique pour une équation différentielle est décrite par Euler en 1768.
- **Ancrage réel** : l'application elle-même, qui calcule ainsi tous ses mouvements. Pour le ressort de 4 N/m et la masse de 100 g, la période exacte est de 0,9935 s. Par pas de 0,05 s, le calcul donne 1,00 s ; par pas de 0,001 s, 0,994 s.
- **Le même objet, déguisé** : appliquée à une grandeur qui grandit en proportion d'elle-même, la méthode donne, avec $n$ pas, exactement $\left(1 + \tfrac{1}{n}\right)^n$. Ce sont les intérêts composés de C5.
- **Seuil** : les quatre opérations. C'est le nœud qui change le plus l'ordre des choses (section 5.2).
- **Jonction** : G7, « le petit pas ».

### C8 — L'équation des ondes

- **Naissance** : une expérience. D'Alembert écrit son mémoire sur la corde vibrante en 1746 (`LIGNE-MESURE.md`, M6).
- **Ancrage réel** : un monocorde, ou un élastique tendu sur une boîte.
- **Seuil** : la règle des voisins de `LIGNE-ONDES.md`, qui est une différence de différences prise dans l'espace.
- **Jonctions** : V2, V3, M6. Le nœud existe déjà.

### C9 — Les séries de Fourier

- **Naissance** : une expérience. Le 21 décembre 1807, le mémoire de Fourier sur la propagation de la chaleur est lu à l'Institut. Trois des quatre examinateurs y sont favorables ; Lagrange s'y oppose avec force, à cause des séries de sinus. Le mémoire n'est pas publié.
- **Ancrage réel** : une note chantée devant le micro du téléphone, décomposée en sons purs.
- **Un second ancrage, par une machine** : en 1898, Michelson et Stratton construisent un appareil qui additionne des sinus. Près d'un saut, la somme dépasse toujours la valeur attendue. Le calcul le confirme : avec 3 termes, le dépassement vaut 9,4 % du saut ; avec 10 termes, 9,0 % ; avec 80 termes, encore 8,95 %. Il ne disparaît jamais.
- **Délai** : la physique en avance. Les mathématiciens mettent des décennies à dire quand ces séries sont légitimes (C10).
- **Seuil** : une somme de sinus.
- **Jonctions** : la chaleur (ligne F), les harmoniques de V3.
- **Ce qu'on ne sait pas** : si la machine de Michelson a vraiment montré le dépassement. Une source dit qu'il l'a rencontré en la construisant ; une autre, que ses tracés n'étaient pas assez nets. Le phénomène avait été décrit dès 1848 par Wilbraham.

### C10 — La rigueur

- **Naissance** : une crise, puis des cours.
- **La crise** : en 1734, l'évêque Berkeley attaque le calcul. Que sont ces accroissements qui s'évanouissent, demande-t-il, ni finis, ni infiniment petits, ni rien ? Il ne conteste pas les résultats : il conteste qu'on sache pourquoi ils sont justes.
- **Le premier cours** : en 1821, Cauchy publie le cours d'analyse qu'il donne à l'École polytechnique. Il veut y fixer le sens exact des mots. Ses élèves protestent contre un professeur trop abstrait.
- **Le second cours** : à l'automne 1858, Dedekind enseigne pour la première fois le calcul différentiel, à Zurich. Il est gêné de devoir s'appuyer sur un dessin pour parler de continuité. Sa définition des nombres réels en sort ; il la publie en 1872.
- **Ancrage réel** : aucune expérience physique. Ce qui tient lieu d'expérience est un calcul qui surprend : le dépassement de C9, ou une somme infinie qui change de valeur quand on change l'ordre de ses termes.
- **Délai** : 87 ans entre l'objection de Berkeley et le cours de Cauchy.
- **Seuil** : la logique d'une définition. C'est le mur de la première année d'université.

### C11 — La fonction sans dérivée

- **Naissance** : une question interne. En 1872, Weierstrass donne une fonction continue qui n'a de tangente en aucun point. Elle passe pour une curiosité.
- **La rencontre** : en étudiant le mouvement brownien, Jean Perrin remarque que la trajectoire d'un grain n'a de tangente nulle part, et il la rapproche des fonctions sans dérivée des mathématiciens. Wiener le démontrera.
- **Ancrage réel** : le grain qui danse sous le microscope.
- **Délai** : une trentaine d'années, les mathématiques en avance.
- **Jonction** : F8. C'est une jonction que la carte ne portait pas.

### C12 — Les distributions

- **Naissance** : un métier et une expérience d'abord. À la fin du XIXe siècle, Heaviside résout des problèmes de physique avec des règles de calcul que les mathématiciens de son temps refusent, faute de rigueur ; les ingénieurs, eux, les adoptent. En 1930, Dirac se sert d'une « fonction » nulle partout sauf en un point, et qui n'en est pas une. Laurent Schwartz bâtit entre 1945 et 1950 la théorie qui justifie l'une et l'autre.
- **Ancrage réel** : un choc. Un coup de marteau dure très peu et pousse très fort ; seul compte le produit des deux.
- **Délai** : une quinzaine d'années après Dirac, un demi-siècle après Heaviside. La physique et le métier en avance.
- **Seuil** : l'intégrale.
- **Jonction** : « le câble de 1858 » de `ATELIER-ET-IDEE.md`.

## 5. Ce que l'essai apprend

### 5.1 Ce qui tient

Onze nœuds sur douze ont une naissance, un ancrage réel et un seuil. Dix touchent la carte, et quatre y sont déjà écrits (C1, C2, C8 et, pour moitié, C7). Le fil ne demande donc pas une seconde carte : il relie des épisodes existants et montre ceux qui manquent.

Le délai, lui, n'a de sens que pour sept nœuds. Pour les cinq autres, l'objet naît dans le monde : il n'y a rien à attendre.

### 5.2 Cinq trouvailles

1. **Une sixième naissance : le cours.** Deux des objets les plus abstraits du fil, la limite et le nombre réel, sont nés devant des étudiants. Dedekind le dit lui-même. Pour un projet d'enseignement, c'est un argument : enseigner fait avancer les mathématiques.
2. **Un objet peut naître deux fois.** Le calcul a un père physicien et un père géomètre. L'étiquette se pose donc sur une naissance, non sur un objet.
3. **L'école enseigne l'analyse dans l'ordre inverse de son histoire.** Un cours rigoureux commence par les ensembles et les nombres réels, puis vient aux limites, à la dérivée, à l'intégrale. L'histoire a commencé par l'aire et la tangente (Archimède, Kepler, Fermat), puis le calcul (Newton, Leibniz), puis la limite (Cauchy), et a fini par les nombres réels et les ensembles (Dedekind, Cantor). Le constat est celui de Hairer et Wanner, qui ont écrit un cours d'analyse dans l'ordre de l'histoire. Conséquence : dans un tel cours, ce qui vient en premier est ce qui n'a aucun ancrage réel.
4. **Le calcul par petits pas déplace le seuil.** Une équation différentielle se résout avec les quatre opérations, des années avant la dérivée. Le ressort, la tasse et les intérêts pourraient devenir accessibles dès le collège, à condition de dire que l'on calcule par pas. C'est une hypothèse, à essayer.
5. **Plus haut, l'expérience change de nature.** À partir de C9, ce que l'on refait est un calcul qui surprend, sur une machine. Le moteur Giac du projet est alors le laboratoire.

### 5.3 Ce qui résiste

- **La rigueur n'a pas d'expérience.** L'étiquette juste est « née d'une crise et d'un cours ». L'afficher autrement serait tricher.
- **Au-delà, l'idée s'épuise.** L'intégrale de Lebesgue et la théorie de la mesure n'ont pas été placées dans le fil : leur ancrage serait artificiel.
- **Les étiquettes sont parfois discutées.** Deux nœuds sur douze portent une divergence entre sources (C6, C9). Il faut une mention « discuté ».
- **La jonction ne se fait pas toute seule.** En terminale, la méthode d'Euler a été inscrite dans les deux programmes, mathématiques et physique, pour qu'ils travaillent ensemble. Une étude de didactique conclut que la continuité attendue entre les deux disciplines était, en pratique, presque inexistante. C'est l'objet même du projet.
- **Ce fil n'est pas un cours.** Douze nœuds sur six siècles : c'est une carte, pas une progression.

### 5.4 Les délais

| Objet | Né | Rencontre | Délai | Qui est en avance |
|---|---|---|---|---|
| la vitesse qui grandit régulièrement | vers 1330 | Galilée, vers 1604 | environ 270 ans | l'idée |
| la forme de la chaîne | question de 1638 | réponse de 1691 | 53 ans | le monde, qui attend l'outil |
| le calcul | 1666-1684 | justifié en 1821 | environ 150 ans | l'usage |
| les séries de Fourier | 1807 | justifiées plus tard | des décennies | la physique |
| la fonction sans dérivée | 1872 | Perrin, vers 1909 | environ 35 ans | les mathématiques |
| la « fonction » de Dirac | 1930 | Schwartz, 1945-1950 | 15 à 20 ans | la physique |

## 6. Ce que disent les programmes français

Relevé très partiel, fait le 21 novembre 2026.

- **Terminale générale, spécialité mathématiques** : les équations différentielles figurent au sommaire d'un cours en ligne ; le texte officiel n'a pas été lu.
- **Ancienne terminale S (programme de 2002)** : la méthode d'Euler est introduite en mathématiques et en physique, avec la demande d'un travail conjoint.
- **Voie technologique** : il existe un enseignement de spécialité nommé « physique-chimie et mathématiques ». Son texte dit que l'introduction des équations différentielles, en terminale, appelle une réelle collaboration entre les deux professeurs.
- **Physique-chimie** : une fiche officielle propose de programmer la méthode d'Euler pour un corps qui se met à la température de son milieu.
- **Non relevé** : la classe de première, les classes préparatoires, la licence, et les cinq autres systèmes.

## 7. Trois appuis pour la suite

- **Otto Toeplitz** : la « méthode génétique », exposée en 1926, propose d'enseigner le calcul en suivant sa genèse. Son livre paraît après sa mort.
- **Hairer et Wanner**, *Analysis by Its History* : un cours d'analyse écrit dans l'ordre de l'histoire.
- **Felix Klein**, cité en tête de ce livre : le futur professeur doit connaître la croissance historique de sa discipline.

Freudenthal et sa « réinvention guidée », ainsi que le mouvement de 1900 (Perry, Klein, Moore, Borel), sont cités de mémoire et restent à vérifier.

## 8. Ce qui reste à vérifier

Vérifié sur une source le 21 novembre 2026 : Kepler, le vin, la tige du marchand, 1615 et le résultat sur les tonneaux autrichiens ; Newton vers 1666, Leibniz en 1674 et 1684, la querelle de 1711 ; Jacob Bernoulli et les intérêts composés en 1683 ; Newton et le refroidissement en 1701, texte anonyme et sans équation ; le défi de la chaînette en 1690, les réponses de 1691, Jungius en 1669 ; Euler en 1768 ; Fourier le 21 décembre 1807, les quatre examinateurs, l'opposition de Lagrange ; Michelson et Stratton en 1898, Wilbraham en 1848 ; Berkeley en 1734 ; Cauchy en 1821 et les protestations ; Dedekind en 1858 et 1872 ; Weierstrass en 1872, la phrase de Perrin, la confirmation de Wiener ; Heaviside, Dirac en 1930, Schwartz entre 1945 et 1950 ; l'ordre inverse selon Hairer et Wanner ; Toeplitz en 1926 ; les quatre points de la section 6.

Non vérifié, à ne pas intégrer en l'état :

- l'origine de la règle d'Oxford (C2) ; Archimède et sa balance (C3) ; Fermat ;
- la lecture « mouvement contre géométrie » des deux naissances du calcul (C4) ;
- l'année du mariage de Kepler ; les limites de la loi de refroidissement (C5) ;
- le lien entre Heaviside et les câbles télégraphiques, sur lequel repose la jonction de C12 ;
- la date à laquelle les séries de Fourier sont justifiées, et par qui (C9) ;
- la date de la phrase de Perrin (1909 ?) et celle de la démonstration de Wiener (C11) ;
- le niveau scolaire auquel chaque objet est enseigné aujourd'hui, en France et ailleurs ;
- l'étude de didactique de la section 5.3 n'a été lue que par son résumé.

## 9. Questions pour Jérôme

1. Les six naissances : la liste est-elle la bonne, et faut-il une mention « discuté » ?
2. Le fil doit-il rester une carte de nœuds, ou devenir une ligne d'épisodes à côté de la carte ?
3. Le nœud C7 (résoudre par petits pas avant de savoir dériver) : est-ce l'entrée à privilégier ?
4. Que faire du nœud C10, qui n'a pas d'expérience : le montrer tel quel, ou s'arrêter avant ?
5. Quel fil ensuite : le nombre, l'inconnue, l'espace ou le hasard ?
6. Faut-il d'abord l'enquête sur 1900, pour savoir pourquoi cette idée a déjà échoué ?

## 10. Sources lues le 21 novembre 2026

- Kepler : https://old.maa.org/node/117625 ; https://maa.org/book/export/html/117621 ; https://www.lesbelleslettres.com/livre/9782251448329/nova-stereometria-dolorium-vinariorum-new-solid-geometry-of-wine-barrels
- Newton et Leibniz : https://www.wikipedia.org/wiki/Leibniz-Newton_calculus_controversy ; https://amsi.org.au/ESA_Senior_Years/SeniorTopic3/3b/3b_4history_2.html
- Les intérêts composés : https://mathshistory.st-andrews.ac.uk/HistTopics/e/ ; https://amsi.org.au/ESA_Senior_Years/SeniorTopic3/3h/3h_4history.html
- Le refroidissement : https://rd.springer.com/content/pdf/10.1007%2FBF01007129.pdf ; https://horenbergerb.github.io/2022/11/21/newtonslawofcooling.html ; https://www.wikipedia.org/wiki/Newton_cooling
- La chaînette : https://www.maa.org/node/117317 ; https://mathshistory.st-andrews.ac.uk/Curves/Catenary/ ; https://arxiv.org/pdf/2402.19104 ; https://wikipedia.com/wiki/Catenary
- Euler, 1768 : https://www.math.mcgill.ca/gantumur/docs/down/Hairer9899.pdf
- Fourier : https://mathshistory.st-andrews.ac.uk/Biographies/Fourier.html ; https://mathshistory.st-andrews.ac.uk/DSB/Fourier.pdf
- Michelson, Gibbs : https://henripoincarepapers.univ-lorraine.fr/chp/text/michelson.html ; https://en.wikipedia.com/wiki/Gibbs_phenomenon ; https://arxiv.org/pdf/2510.18203
- Berkeley : https://en.wikipedia.org/wiki/The_Analyst ; https://old.maa.org/node/655705
- Cauchy : https://mathshistory.st-andrews.ac.uk/Extras/Cauchy_Calculus ; https://www.maa.org/node/112780 ; https://link.springer.com/chapter/10.1007/978-1-4684-9491-4_4
- Dedekind : https://courses.maths.ox.ac.uk/mod/resource/view.php?id=46771 ; https://scholar.rose-hulman.edu/rhumj/vol17/iss1/9 ; https://ebsco.com/research-starters/history/richard-dedekind
- Weierstrass, Perrin, Wiener : https://arxiv.org/pdf/0705.1951 ; https://arxiv.org/pdf/chao-dyn/9811008 ; https://arxiv.org/pdf/2006.05399
- Heaviside, Dirac, Schwartz : https://link.springer.com/article/10.1007/BF00330405 ; https://www.techniques-ingenieur.fr/en/resources/article/ti052/distributions-af144 ; https://www.cfm.brown.edu/people/dobrush/am33/Maple/ch6/heaviside.html
- Hairer et Wanner : https://access.archive-ouverte.unige.ch/access/metadata/ccad056d-b488-4d47-a814-b1a08fd0b8d1/download
- Toeplitz : https://en.wikipedia.org/wiki/Genetic_method ; https://www.cambridge.org/core/journals/science-in-context/article/otto-toeplitzs-1927-paper-on-the-genetic-method-in-the-teaching-of-mathematics/F4E7C617306D1A90BAC835E6C1C7C530
- Programmes et didactique : https://emf.unige.ch/download_file/view/62/326 ; https://bibnum.publimath.fr/AAR/AAR10009.pdf ; https://bibnum.publimath.fr/AAA/AAA04007.pdf ; https://eduscol.education.fr/document/23107/download ; https://eduscol.education.fr/document/22816/download ; https://kartable.fr/terminale/mathematiques/specialite/programme-de-lannee/les-equations-differentielles
