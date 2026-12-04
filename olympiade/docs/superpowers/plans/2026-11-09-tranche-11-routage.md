# Tranche 11 — le détour par l'atelier et le retour — plan d'implémentation

**Goal :** une étape de geste ratée sur un geste non maîtrisé propose un détour par
l'atelier de ce geste, puis ramène à la même étape, avec les mêmes valeurs, même après
une fermeture de l'application.

**Spec :** `docs/superpowers/specs/2026-11-09-tranche-11-routage-design.md`

## Global Constraints

- Les tests existants restent verts ; ceux de la tranche 10 sur « un geste raté
  continue » restent vrais pour un geste maîtrisé, et s'adaptent pour un geste non
  maîtrisé (c'est le changement voulu, consigné au registre).
- `routage.js` est pur et sérialisable : `routage_en_cours` est du JSON.
- Le tirage de l'atelier ordinaire ne change pas (même consommation du hasard).
- Captures lues à 390 px, clair et sombre ; une vraie fermeture au milieu d'un détour.

## Review Focus

1. Jamais deux détours sur la même étape, même après une fermeture.
2. Le critère exige qu'une forme habillée soit dans la série d'affilée.
3. La reprise reconstruit l'exercice, la session et le journal à l'identique.
4. La correction n'est pas montrée avant « Je retente ».
5. L'atelier ordinaire et l'algèbre sont inchangés.

## Tâches

1. `routage.js` : démarrer, noter un item du détour, critère, partiel, sérialiser,
   reconstruire. `choisirItemGeste` apprend `partHabillee`. Tests.
2. `physique.js` : le déroulé apprend « proposer », « détour », le retour réussi ou
   échoué, et les détours dans `enregistrerExercice`. Tests.
3. `suivi.js` : le résumé physique de la page parent. Tests.
4. L'écran : proposition, détour dans Jouer, retour, bandeau de reprise, page parent.
   Captures.
5. Documentation, relecture neuve, Important reproduits puis corrigés, fusion.
