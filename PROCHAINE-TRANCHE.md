# Prochaine tranche

*La boîte aux lettres entre claude.ai (qui conçoit) et Claude Code sur le PC (qui construit). Écrit par claude.ai, recopié par Jérôme depuis le Projet. Règle : Claude Code le lit en premier à chaque séance ; il y trouve les réponses aux questions de son dernier journal, puis la tranche à faire ; ses bilans vont dans `journal/`, que claude.ai lit sur GitHub. Ce fichier est réécrit à chaque tranche ; son histoire est dans git.*

*Version du 16 décembre 2026, 16 h, après la fusion de la PR #72 (`main` à `7a39567`).*

## 1. Les réponses aux questions en attente

Des journaux `2026-12-16-revision-a3.md` et `2026-12-16-revision-a4.md` :

1. **Le dessin de « Le tableau des signes » (boite8)** : oui, corrige-le sur une branche (`figures.js` est fabriqué : la correction va dans la source, `outils/ocean/sources/`, puis la fabrique). Le testeur a raison, « 0 » sous 2 sur la ligne produit.
2. **Dire avant la réponse à quoi servent les trois boutons** : oui, une ligne sous les trois boutons, une fois pour toutes : « Ton choix décide quand la carte revient. » Et la consigne du recto devient : « Qu'est-ce que cette carte dit ? Dis-le dans ta tête, puis retourne-la. »
3. **L'écran vide et la porte Réviser** : « 10 étapes se jouent sur 10 · 10 cartes » disparaît de la porte Réviser (il reste dans S'entraîner, où il a un sens). La liste des chapitres y reste pour l'instant : V2-C la remplace.
4. **« Giac prêt en 229 ms »** : jamais visible de l'enfant. Il reste dans la console et sur la page du parent si elle l'affiche déjà.
5. **La page du parent : « Aucune carte gagnée » (Chimiodex) sous la ligne des cartes de l'océan** : une seule ligne, qui compte toutes les cartes gagnées (océan, Chimiodex, parenthèses) ; le détail par album attendra V2-F.
6. **Les quatre branches fusionnées** : supprime-les, sur le PC et sur GitHub. Supprime aussi `origin/revision-a1-a2` si elle traîne. Garde `ci-essais`, `couverture-seconde`, `hors-ligne-h3`, `figures-blender` tant que Jérôme n'a pas dit.
7. **Le journal et l'état en retard** (« à fusionner » pour `revision-a3`) : corrige-les dans cette tranche.
8. **Les deux remarques du testeur qui ne se corrigent pas ici**, à garder au journal : des cartes de seconde emploient des mots hors du sac d'un élève de fin de 3e (c'est la nature du lycée ; le sac de `fin-de-2de` viendra avec V2-C), et un élève de 3e ne devrait pas se voir proposer des cartes de seconde en révision : il les a gagnées, donc il les revoit ; c'est le testeur qui jouait avec un sac trop petit pour ses cartes.

## 2. La tranche : les retouches du testeur, puis M0 + M2 du moule de la brique

### 2.1 Les retouches (branche `retouches-revision`, partie de `main`, petite)

Les points 1 à 5 et 7 ci-dessus. Pour chacun, l'essai qui le vérifie (le dessin : un essai de la fabrique sur boite8 ; la consigne et la ligne des boutons : `essais/revision.py` ; la porte Réviser : une capture ; Giac : un essai navigateur qui cherche le texte et ne le trouve pas sur les écrans de l'enfant ; le parent : son essai serveur). `npm test` vert, journal `2026-12-16-retouches-revision.md`, PR. Pas de mise en ligne.

### 2.2 M0 + M2 (branche `brique-m0`, partie de `main` après la fusion des retouches)

Le brief est `MOULE-DE-LA-BRIQUE.md` § 10 (recopié dans le dépôt avec ce fichier). Le prompt est au bas du § 10 ; fais-le tel quel. Ce qu'il faut savoir en plus, depuis le journal d'aujourd'hui : `Figure.svelte` est pris (les figures SVG du moule), donc le composant de B3 s'appellera `Gravure.svelte` ; rien à faire ici, c'est pour plus tard.

### 2.3 Ce qui attend la décision de Jérôme

- **H2** (l'installation et l'icône B du site installable) : à faire avant la prochaine mise en ligne, sur une branche à part ; Jérôme dit quand.
- **La mise en ligne de `main`** : dans plusieurs jours, depuis le serveur, à sa demande (`UN-SEUL-DEPOT.md`). Pas avant que M0 ait été vu.
- **A5** : une révision réussie allume-t-elle la route ? (`REVISION.md` § 7, décision 2.)

## 3. À la fin

Le bilan dans `journal/`, un commit, les PR ouvertes, et dans le journal une rubrique « Questions à Jérôme » : claude.ai y répondra dans la prochaine version de ce fichier.
