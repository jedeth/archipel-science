# Le bilan du 16/12/2026 au soir : ce qui est dans `main`, ce qui attend, comment reprendre

**Statut :** fin de séance, décidée par Jérôme (« on va s'arrêter là pour ce soir »). Rien en cours sur le PC, aucune PR ouverte une fois celle-ci fusionnée. Rien en ligne de ce qui a été fait aujourd'hui.
**Participants :** Jérôme, Claude Code sur le PC

## Ce que la journée a fait (tout est fusionné dans `main`, à `1677147`)

Première journée entière de travail sur le PC (`INSTALLER-EN-LOCAL.md`, la règle du 16/12) :

| PR | Branche | Ce qu'elle apporte | Journal |
|---|---|---|---|
| #66, #67, #68 | `hors-ligne-h3`, `premiere-et-metiers`, `concordance-16-12` | le hors-ligne (route A, H1, H3), la première et les métiers, la concordance avec claude.ai | `2026-12-16-concordance-et-passage-en-local.md` |
| #69 | `revision-a1-a2` (avec `usine-locale`) | l'usine locale (U0) ; la révision, la boîte à cartes (A1, A2) | `2026-12-16-usine-locale.md`, `2026-12-16-revision-a1-a2.md` |
| #70 | `testeur-windows` | le banc du testeur-élève sous Windows (U4) | `2026-12-16-testeur-windows.md` |
| #72 | `revision-a3` | la révision sans réseau, la ligne du parent (A3), le testeur révise (A4) | `2026-12-16-revision-a3.md`, `-a4.md` |
| #73 | `retouches-revision` | les retouches de la révision, d'après le testeur | `2026-12-16-retouches-revision.md` |
| #74 | `brique-m0` | le moule de la brique, M0 et M2 | `2026-12-16-brique-m0-m2.md` |
| #75 | `brique-m1` | les trois gestes, le relief, la brique dans le jeu | `2026-12-16-brique-m1.md` |
| #76 | `brique-m3` | le relief refait, l'album par rangées ; les tenons ramenés à 72 par Jérôme | `2026-12-16-brique-m3.md` |
| #77 | `brique-m4a` | les lots 1 et 3 au moule de la brique (seize cartes) | `2026-12-16-brique-m4a.md` |
| #78 | `brique-m4b` | la rangée repliée, le nom court, le lot 2 (neuf cartes), l'en-tête réglé par le parent | `2026-12-16-brique-m4b.md` |

Les chiffres de `main` ce soir : `commun` 57 essais, appli 815 et 7 sautés sous Windows, jeu 4 100 ;
`essais/brique.py` 669 vérifications, `revision.py` 66, `revision_hors_ligne.py` 23.
**Vingt-cinq cartes** sont au moule de la brique (les lots 1, 2 et 3 du lycée) ; **La boîte noire**
est la seule île entièrement en briques.

## Ce qui attend

- **claude.ai** : la prochaine version de `PROCHAINE-TRANCHE.md`, qui portera **M4c** (le lot 5, huit
  cartes : `tresor7`, `tresor11`, `tresor12`, `compas12`, `des11`, `sondage9`, `python7`, `python12` ;
  leurs résumés et adresses sont déjà dans la version de 20 h 15, § 2.4, dans git) et répondra aux
  cinq questions du journal de M4b.
- **Jérôme** :
  - valider les vingt-cinq cartes (captures `jeu-physique/essais/vues/brique-<etape>-recto.png` et
    `-verso.png`, ou `http://localhost:5173/#brique-<etape>`) : rien ne part en ligne avant ;
  - les cinq questions de M4b : replier par le bouton, l'album en deux colonnes au téléphone,
    « rien » en tête des cartes, Blender (l'œil qui accommode d'abord) ;
  - les images sourcées du lot 1, à choisir (tranche V2-G) ;
  - H2 (l'installation et l'icône), sur une branche à part, avant la prochaine mise en ligne ;
  - **la mise en ligne de `main`**, depuis le serveur, à sa demande (`UN-SEUL-DEPOT.md` § 6 : le build
    du jeu, puis le conteneur) ; pas avant la validation des cartes ;
  - A5 : une révision réussie allume-t-elle la route ? ; après M4c, V2-D ou la maquette de V2-C.
- Les autres questions ouvertes de `journal/README.md` restent telles quelles.

## Comment reprendre

1. `git fetch --prune`, `git checkout main`, `git pull` ; `gh pr list --state all | head` : Jérôme
   fusionne parfois sans le dire.
2. Lire `PROCHAINE-TRANCHE.md` (Jérôme le recopie depuis le Projet de claude.ai), puis
   `journal/README.md`.
3. Une tranche, une branche partie de `main` ; `npm test` vert à la racine ; l'essai navigateur
   (`jeu-physique/essais/brique.py`, avec `py -3.12`) et ses captures regardées avant le journal ;
   une PR ; Jérôme fusionne.
4. Le serveur de développement du jeu : `npm run dev --prefix jeu-physique`
   (`http://localhost:5173/`). Pour voir la page du parent, un banc jetable : l'appli par
   `creerApplication` sur un dossier temporaire, avec des comptes de test créés pour l'occasion,
   jamais ceux des enfants (voir l'essai de `olympiade/test/serveur.test.js`).

## Ménage

`brique-m4a` et `brique-m4b` sont supprimées, sur le PC et sur GitHub. Les branches de la journée
sont toutes fusionnées et supprimées.
