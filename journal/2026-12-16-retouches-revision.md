# Les retouches de la révision, d'après le testeur — 16/12/2026

**Statut :** réalisé sur la branche `retouches-revision` (partie de `main` à `7a39567`) : les cinq retouches décidées dans `PROCHAINE-TRANCHE.md` § 1, chacune avec son essai ; les quatre branches fusionnées supprimées ; le journal et l'état remis à jour. `npm test` vert. Pas en ligne.
**Participants :** Jérôme et Claude sur claude.ai (`PROCHAINE-TRANCHE.md`, version du 16/12 à 16 h), Claude Code sur le PC

## Le besoin

Le testeur-élève a joué une séance de révision le 16/12 (`2026-12-16-revision-a4.md`). Ses
remarques et les questions des journaux d'A3 et d'A4 ont reçu leurs réponses dans
`PROCHAINE-TRANCHE.md` § 1, la boîte aux lettres entre claude.ai, qui conçoit, et Claude Code, qui
construit. Cette tranche les applique.

## Ce qui est fait

| Réponse | La retouche | L'essai |
|---|---|---|
| 1. Le dessin de « Le tableau des signes » (boite8) | Corrigé dans la source (`outils/ocean/sources/lycee-1.js`), puis la fabrique. La ligne « produit » a son « 0 » sous 2 ; et **les signes sont maintenant entre les nombres**, les zéros sous −3 et sous 2, sur les trois lignes | `src/ocean/fabrique.test.js` relit le dessin texte par texte : les zéros sous leurs valeurs, aucun signe sous un nombre, la règle des signes colonne par colonne |
| 2. À quoi servent les trois boutons | Sous les boutons, avant de répondre : « Ton choix décide quand la carte revient. » La consigne du recto : « Qu'est-ce que cette carte dit ? Dis-le dans ta tête, puis retourne-la. » | `essais/revision.py` (la consigne, la ligne, sa place, qu'elle se voit sans défiler) |
| 3. La porte Réviser | « 10 étapes se jouent sur 10 · 10 cartes » n'y est plus ; il reste dans S'entraîner. La liste des chapitres reste | `essais/revision.py` (absent dans Réviser, présent dans S'entraîner) ; capture regardée |
| 4. « Giac prêt en 229 ms » | Plus sur aucun écran : l'état de Giac s'écrit dans la console du navigateur | `essais/revision.py` : pas de « Giac » sur l'accueil, les deux portes, le recto, le verso, la suite ; et la console dit bien « Giac prêt en … » |
| 5. La page du parent | Une seule ligne : « 12 cartes gagnées. », qui compte l'océan, le Chimiodex et les parenthèses (`cartesGagneesEnTout`) | quatre essais dans `olympiade/test/journal-du-jeu-parent.test.js`, l'essai de bout en bout de `serveur.test.js`, et `revision_hors_ligne.py` dans le navigateur |
| 6. Les branches | `usine-locale`, `revision-a1-a2`, `revision-a3`, `testeur-windows` supprimées, sur le PC et sur GitHub. Il n'y reste que `main` | `git branch -a` |
| 7. Le journal et l'état | « à fusionner » corrigé pour `revision-a3` (PR #72, fusionnée le 16/12) | — |

Les essais : `commun` 54, appli 813 et 7 sautés sous Windows, jeu 4 040 ; `revision.py` 62 ;
`revision_hors_ligne.py` 23 ; Python du banc 68.

## Les décisions prises parce que la réponse ne les disait pas

1. **Le tableau des signes est refait en entier**, pas seulement le « 0 » sous 2. Poser un zéro
   sous 2 en laissant les signes sous les nombres donnait « + 0 0 + » : plus de signe négatif,
   alors que la carte dit « négatif entre −3 et 2 ». Un signe vaut pour un intervalle, un zéro
   pour une valeur : les trois lignes sont réécrites ainsi (c'était la seconde remarque du
   testeur sur ce dessin). Le surlignage jaune ne couvre plus que le « − » du produit.
2. **Dans la porte Réviser, un chapitre ne montre plus que son titre** : « · des exercices »
   part avec le reste de la ligne.
3. **Quand Giac ne se charge pas, la console le dit** (`console.error`), plus l'écran. Les écrans
   qui ont besoin de Giac disent déjà eux-mêmes qu'il manque.
4. **Les cartes des parenthèses** se comptent d'après les compétences validées dans l'appli
   (`progression.validees`), comme dans le jeu. `commun/titres-du-jeu.js` gagne pour cela une
   partie « parentheses » (les onze compétences de l'île), fabriquée par `npm run titres`.
5. **La ligne ne donne plus les noms des cartes du Chimiodex** (« 3 cartes gagnées : EAU, … ») :
   un nombre, rien d'autre. Le détail par album attend V2-F.
6. **Un enfant qui n'a rien déposé dans le jeu n'a toujours aucune ligne**, même s'il a des
   parenthèses validées : la section dit « Rien de déposé pour l'instant. » Non changé.

## Gardé pour plus tard (réponse 8)

Deux remarques du testeur ne se corrigent pas ici :

- **Des cartes de seconde emploient des mots hors du sac d'un élève de fin de 3e** (« x ↦ x² »,
  « croissante », « intervalle », « −∞ », « valeur interdite », « Boyle-Mariotte »). C'est la
  nature du lycée ; le sac `fin-de-2de` viendra avec V2-C.
- **Un élève de 3e ne devrait pas se voir proposer des cartes de seconde en révision** : il les a
  gagnées, donc il les revoit. C'est le testeur qui jouait avec un sac trop petit pour ses cartes
  (le bâtisseur les avait semées).

Restent aussi, du premier essai d'A4 : rien, sur l'écran « Rien à revoir aujourd'hui », ne dit
d'où viennent les cartes ni quand elles reviennent ; et le texte de la porte « Réviser », à
l'accueil, ne parle pas des cartes du jour. V2-C remplace cette porte.

## À savoir

- `PROCHAINE-TRANCHE.md` et la nouvelle version de `MOULE-DE-LA-BRIQUE.md` (son § 10), recopiés
  par Jérôme dans le dossier, entrent dans le dépôt avec cette branche.
- Le pied de page qui portait le message de Giac est retiré de tous les écrans. Les captures de
  la révision ne montrent rien de coupé en bas ; les autres écrans n'ont pas été rephotographiés
  un par un.
- La suite (`PROCHAINE-TRANCHE.md` § 2.2) : M0 et M2 du moule de la brique, sur `brique-m0`.

## Questions à Jérôme

1. **Le tableau des signes refait** (décision 1) : la carte vous convient-elle ainsi ? Les cases
   sont serrées (cinq cases entre −∞ et +∞) ; « −∞ » touchait déjà le trait vertical avant la
   retouche.
2. **Un enfant sans dépôt du jeu mais avec des parenthèses validées** n'a pas de ligne de cartes
   (décision 6) : la montrer quand même ?
