# Tranche 15 — registre de la relecture (problèmes rédigés de Pythagore, onglet Problèmes)

> Relecture neuve du 16/11/2026 sur `b270a9e..HEAD` (hors docs), après fusion pour que
> Saul teste. Le relecteur a vérifié TOUS les tirages de P1 et P2 (1 944 chacun), les
> 1 008 de P3, les trois de P4, et la chute libre à l'identique (300 graines × 4
> exercices, même JSON, même ordre, même fiche). 542 tests au départ, **544** après.

## Les « Important »

1. **Plus moyen de changer de modèle après un bilan** (on restait sur le bilan, « Une
   autre session » relançait le même modèle) : bouton « Choisir un autre problème », et
   l'onglet rouvert après un bilan revient à l'accueil. Vérifié à l'écran.
2. **Une lecture ratée une première fois donnait la réponse** (« …en F », « [AB] mesure
   5 cm ») : l'élève relisait la fiche puis recopiait, et l'échec n'était jamais compté.
   Messages réécrits sans la réponse ; un test le garde sur tous les exercices.
3. **Au détour proposé, le message donnait la réponse** (« …c'est en C », « 9 + 16 ») et
   la retente comptait comme une réussite du geste. Le moteur ne montre plus que le
   libellé général de l'erreur (registre des gestes), ou « Ce n'est pas la bonne
   réponse » pour un choix ; les libellés du registre perdent leurs exemples chiffrés
   (« 7² = 49 » tombait sur une réponse attendue). Un test le garde sur tous les
   exercices, chute libre comprise.

## Mineurs corrigés

`GN_SOMME_CARRES` tire à partir de 3 ; la page parent dit « Problèmes » ; les gestes
de géométrie « servent dans : pythagore » ; les deux calculs de P4 ont des clés
distinctes (`CALCULER_AC`, `CALCULER_AD`, `TRIANGLE_2`) ; espaces insécables ;
commentaires à jour (en-têtes de `ecran-physique.js`, `physique.js`, `classes.js`).

## Mineurs consignés

- En P1, la question nomme la longueur cherchée, qui est l'hypoténuse : l'étape « quelle
  est son hypoténuse ? » se devine. C'est la rédaction réelle d'une copie ; l'étape
  garde son intérêt en P2 et en P4.
- Les longueurs vont jusqu'à 29 (29², √841) au-delà des carrés de la fiche (1 à 144) :
  la calculatrice est admise en 4e.
- Le message « Ce n'est pas le bon résultat » au détour proposé vaut aussi pour Côme.
