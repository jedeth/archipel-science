# Épisode 6 — Le pendule (proposition, à valider par Jérôme)

Ce document complète `CADRAGE.md` et suit sa matrice. Dernière mise à jour : 11 novembre 2026.
État : **proposé, pas encore validé**. L'épisode est coupé en deux (règle des dix minutes) : 6a pour la période, 6b pour l'énergie.

> **Note du 07/12/2026** : document remplacé par `EPISODES-6-7.md` ; l'épisode 6 est codé et en ligne. État d'ensemble : `ETAT-DE-LA-PLATEFORME.md`.


---

## Épisode 6a — Le ressort déguisé

- **Accroche** : Cayenne, 1672. L'astronome Jean Richer a réglé son horloge à pendule à Paris. Près de l'équateur, elle retarde d'environ deux minutes et demie par jour. L'horloge n'est pas cassée. Que s'est-il passé ?
- **Dispositif** : une petite bille lourde suspendue à un fil fin de longueur $L$, accroché à un point fixe. On l'écarte un peu de la verticale et on la lâche. Idéalisations annoncées : le fil ne pèse rien, l'air ne freine pas, les écarts restent petits. Version à refaire chez soi : une clé au bout d'une ficelle.
- **Échauffement**
  1. Une masse oscille au bout d'un ressort, avec la période $T = 2\pi\sqrt{m/k}$. On double à la fois la masse et la raideur : la période change-t-elle ? (question qui sème l'idée)
  2. On lâche en même temps, de la même hauteur et sans air, une bille lourde et une bille légère : laquelle touche le sol la première ?
  3. Dans l'épisode 2, un pendule était lâché de très haut (60°) : sa période était-elle la même qu'aux petits écarts, ou plus longue ?
- **Scène 1, parier** : on remplace la bille par une bille deux fois plus lourde, au bout du même fil. La période est-elle plus longue, identique ou plus courte ? (Pour le ressort, elle changeait.)
- **Scène 2, explorer** : le joueur change la masse (rien ne bouge), l'écart de départ tant qu'il reste petit (rien ne bouge), puis la longueur du fil : la période change. Il redresse la courbe avec le geste de l'épisode 3a : $T^2$ est proportionnel à $L$.
- **Scène 3, les flèches** : le poids (vers le bas) et la tension du fil (le long du fil). La part du poids qui ramène la bille vers sa position de repos se lit sur deux triangles semblables : pour un petit écart $x$, elle vaut $m\,g\,x/L$. C'est la loi du ressort, $F = -k\,x$, avec $k = m\,g/L$. Le pendule est un ressort déguisé.
- **Scène 4, la formule** : le joueur remplace $k$ par $m\,g/L$ dans $T = 2\pi\sqrt{m/k}$. La masse se simplifie : $T = 2\pi\sqrt{L/g}$. Une bille lourde est tirée plus fort, mais elle est plus difficile à mettre en mouvement, et les deux effets se compensent exactement, comme dans la chute libre.
- **Défi** : l'horloge de Richer retarde de 148 secondes sur les 86 400 d'une journée. La période s'est allongée de 0,17 %. Comme $T$ varie comme $1/\sqrt{g}$, la pesanteur a baissé du double : environ 0,34 %. Le joueur fait ce calcul.
- **Trouvaille** : pendule simple, intensité de la pesanteur $g$, approximation des petits écarts.
- **Pastilles étymologiques** : pendule (*pendere*, pendre ; famille de peser, poids, penser) ; gravité (*gravis*, lourd).
- **Carte souvenir** : Richer à Cayenne. Newton et Huygens y ont vu la preuve que la Terre est aplatie aux pôles (la rotation de la Terre joue aussi). Bonus : le pendule qui bat la seconde, proposé en 1790 comme définition du mètre ; sa longueur vaut $g/\pi^2 \approx 0{,}994$ m, d'où la coïncidence $g \approx \pi^2$.
- **Porte** : « Pour lancer le pendule, tu as soulevé la bille. Où est allé cet effort ? »
- **Ce qui est admis** : l'égalité approchée des deux triangles, valable seulement pour les petits écarts (l'erreur sur la période reste sous 1 % jusqu'à 20° environ).
- **Points fragiles** : la scène 3 (triangles semblables entre forces et longueurs) est le passage délicat ; il faut y montrer clairement quand l'approximation cesse d'être bonne.

## Épisode 6b — Hauteur contre vitesse (esquisse)

- **Accroche** : Galilée, 1638. Un clou planté sous le point d'attache raccourcit le fil en plein mouvement. La bille remonte-t-elle moins haut ?
- **Dispositif** : le même pendule, avec un clou que le joueur peut déplacer.
- **L'idée centrale** : soulever la bille demande un effort contre le poids, qui est constant. Le travail fourni est un rectangle, $m\,g\,h$, là où celui du ressort était un triangle. C'est la bascule de l'énergie potentielle élastique vers l'énergie potentielle de pesanteur.
- **Manipulation** : deux jauges, « hauteur » et « mouvement », qui s'échangent. Avec le clou, la bille remonte exactement à la hauteur de départ.
- **Formule** : $\tfrac{1}{2}m\,v^2 = m\,g\,h$, donc $v = \sqrt{2\,g\,h}$ au point le plus bas. La masse se simplifie à nouveau.
- **Défi** : prévoir la vitesse au point bas pour une hauteur de lâcher donnée.
- **Pastilles** : potentielle (*potentia*, puissance).
- **Porte** : vers l'épisode 7, la liaison chimique comme ressort.
