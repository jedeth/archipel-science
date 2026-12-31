# Le bouton « Suivant » de la visite, masqué par « Commenter l'écran » — 31 décembre 2026

Commentaire de Jérôme, déposé depuis le jeu (compte `test`, écran 1440 × 731, fil `382134f8`) : « le
bouton suivant de la visite guidée est masqué par celui de la demande d'ouverture de commentaire ».
Branche `bouton-suivant-visite`, partie de `9abf5d4`.

## La cause

Pendant une visite, `#app` reçoit une marge basse de la hauteur du bandeau. **Un élément `fixed` ou
`sticky` ne suit pas cette marge** : chacun restait à son `bottom` d'origine, sur le bandeau (« Commenter
l'écran ») ou dessous (« Salle d'arcade », la calculatrice et son tiroir, la fiche de la carte, la
question de l'appareil, l'ascenseur). Le banc ne mesurait que la marge, et aucun compte d'essai n'avait à
la fois la visite et les commentaires, comme le vrai compte `test`.

## Ce qui change

- Tout ce qui est fixé en bas lit `--hauteur-de-la-visite` dans son propre `bottom`. Hors visite, elle
  vaut `0px` : rien ne bouge.
- **Même sans visite**, « Commenter l'écran » masquait « Salle d'arcade » sur l'océan et un bout de
  « Jouer » sur la carte. Ces deux boutons portent `data-coin-bas-droit` ; le crayon se pose au-dessus.
- `demo-eleve-essai` est relecteur ; `visite_guidee.py` a un pas 10 (deux tailles, quatre arrêts, la
  séance, la calculatrice), rouge avant la correction.
- `relecture.py` échouait depuis le 31/12 à 10 h : une réponse datée en dur passait avant le commentaire.

## Reste

Sur téléphone, dans l'océan, « Salle d'arcade » (z-index 20) recouvre le « Non » de « Cet appareil est-il à
toi ? » (z-index 8). D'avant cette branche, et un enfant peut le voir sur un appareil neuf.
