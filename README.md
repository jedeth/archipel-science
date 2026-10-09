# Algèbre — exerciseur de calcul algébrique

Développer, factoriser, sans jamais rien perdre. Pour un élève de 2nde, sur téléphone.

## Lancer les tests

    npm test

## Chemin de lecture conseillé

1. `client/js/hasard.js` — le générateur aléatoire à graine
2. `client/js/moteur.js` — les polynômes et leur affichage
3. `client/js/gabarits.js` — les exercices et leurs erreurs connues
4. `client/js/erreurs.js` — le diagnostic
5. `client/js/adaptatif.js` — qui choisit l'exercice suivant
6. `client/js/stockage.js` — où va la progression
7. `client/js/trous.js` puis `client/js/interface.js` — la page
8. `serveur.js` — ce que fait le serveur (presque rien)
