# Tranche 9 — la loi affine, les unités, et les graphes — registre d'exécution

> Exécutée le 05/11/2026 sur la branche `tranche-9-affine-unites`, d'après
> `2026-11-05-tranche-9-affine-unites.md`. Conception :
> `../specs/2026-11-05-tranche-9-affine-unites-design.md`.

## Ce qui a été fait

| Tâche | Commit | Tests |
|---|---|---|
| 1. `graphes.js` | `05bad73` | `test/graphes.test.js` (4) |
| 2. Natures `affine`, `choisir` | `05bad73` | `test/natures.test.js` (+2) |
| 3. Quatorze gabarits, registre | `30202dc` | `test/gabarits-physique.test.js` (+6, générique étendu), `adaptatif.test.js` adapté |
| 4. Rendu | `f1406f8`, `0d06535` | `trous.test.js` (+1), `saisie.test.js` (+1) ; captures lues |
| 5. Documentation | ce commit | — |

`npm test` : 391 → **419** tests, verts à chaque commit.

## Les écarts avec le plan

- **Tâches 1 et 2 dans un commit** : indépendantes, écrites ensemble.
- **« 10 pour 9,8 » sur un tableau** : la conception disait 2 % ; 10 n'est pas
  non plus 9,8 arrondi à deux chiffres (9,8 a déjà deux chiffres), donc CALCUL,
  comme le Review Focus 3 l'exigeait. Le test le dit explicitement.
- **Le test de l'atelier** (`choisirItemGeste` lève sur un geste sans gabarit)
  n'a plus de geste sans gabarit : il lève désormais sur un code inconnu, et
  vérifie que `G_AFFINE` tire.
- **La tolérance d'un item** peut venir de `construire` (le graphe habillé en
  rend 5 %) : la fabrique d'items la laisse passer, et le test générique le sait.
- **L'homogénéité** : la légende des unités (« z en m, g en m/s²… ») était en
  gros titre ; après captures, la question est le titre et la légende suit.

## Vérification visuelle

Serveur de test (port 3456, données jetables, code d'autorisation généré par
`compte.js code` à chaque contexte puisqu'il ne sert qu'une fois), Playwright
à 390 px, clair et sombre, 26 captures lues : tableau et loi à trous avec
signes ; graphe nu (droite prolongée jusqu'à l'axe, 0 dans l'échelle) et son
retour ; « proportionnelle, affine ou ni l'une ni l'autre » sur `z(t)` ;
graphe habillé sur grille de 10 avec champs décimaux et son retour (9,8
calculé ligne à ligne) ; conversion et son retour ; homogénéité avec les
formules dessinées ; onglet Gestes, cinq « S'entraîner ». Aucun défilement
horizontal, aucune erreur de console.

## Relecture

(à compléter)
