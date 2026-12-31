# « Salle d'arcade » ne recouvre plus la question de l'appareil — 31 décembre 2026

Branche `arcade-et-question`, partie de `82600b3`. Suite de
`2026-12-31-bouton-suivant-de-la-visite.md`, dont c'était le reste. **Pas en ligne.**

## Le défaut

Dans l'océan, au téléphone, « Salle d'arcade » (z-index 20) recouvrait le « Non » de « Cet appareil est-il à
toi ? » (z-index 8) : un enfant sur un appareil neuf ouvrait la salle au lieu de répondre.

## Ce qui change

- « Salle d'arcade » passe à 7 : sous la question (8) et sous la recherche (20), au-dessus du reste.
- « Visite » (famille `demo` seulement) recouvrait le « Oui » et la calculatrice des exercices. Elle se pose
  au-dessus des deux ; la question donne sa hauteur mesurée (`--hauteur-de-la-question`).
- `visite_guidee.py`, pas 11 : chaque bouton est sondé en neuf points, à 384 × 694. Rouge avant la correction.

## Noté aussi

**`82600b3` (PR #125) est en ligne depuis le 31/12, 13 h 07** (heure de Paris), à la demande de Jérôme : le jeu
seul, le conteneur n'a pas été recréé. Le clone servi est revenu sur `main`. Retour arrière : `0768197`, image
et données `avant-2026-12-31-1205-bouton-suivant`.
