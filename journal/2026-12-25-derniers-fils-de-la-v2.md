# Les derniers fils de la V2 (25/12/2026)

Branche `derniers-fils-de-la-v2`, ouverte depuis `main` `74bb4c2` (la PR #118 fusionnée). Brief de claude.ai du
25/12, 18 h (`PROCHAINE-TRANCHE.md`) : la dernière tranche avant la mise en ligne qui clôt la V2. Jérôme : « suis
le brief, copie les documents ». Rien en ligne : Jérôme a encore des modifications.

**À noter d'abord** : la PR #118 a été fusionnée avec son premier commit seulement (`0a1df30`). Le second, celui
de la carte des portes (`d51b473`, poussé juste après la fusion), n'était pas dans `main` ; c'est pourquoi
claude.ai a compté 4 849 essais et `reglages.py` à 19/19. Il est repris dans cette branche (`3a78fa6`), puis
refait selon le brief (§ 1).

## 1. La carte « Ma séance » des portes dit le programme de la classe

- **Une seule source** : `entrainementDuJour` (`src/seance/aujourdhui.js`), sorti de `journeeDe`, donne
  l'entraînement du jour : le chapitre du moment s'il y en a un, sinon le programme du jour parmi ceux de la
  classe (`programmeDuJour`). « Aujourd'hui » le lit par `journeeDe` ; `App.svelte` le lit pour les portes.
- **La carte le dit et l'ouvre** : « Les puissances. Dix exercices choisis pour toi : ce qui est fragile revient,
  ce qui est su se repose. » (4e avec ce chapitre), « La course aux maths. … » (CE2), « Les vecteurs. … » (2nde) ;
  toucher la carte ouvre la séance de ce programme (avant : les programmes de la classe mêlés). La 2nde ne voit
  donc plus « Les vecteurs et la physique de 2nde » comme dans mon premier commit : le brief demande ce
  qu'« Aujourd'hui » dit.
- **Sans classe connue** (un parent qui joue pour lui) : « Dix exercices choisis pour toi : … », sans chapitre ;
  la séance garde sa règle d'avant.
- `nomDeLaSeance`, mon premier essai, jamais fusionné, est retiré.
- Vérifié : `aujourdhui.test.js` (`entrainementDuJour` égal à l'entraînement de `journeeDe` pour 2nde, 4e, CE2,
  4e avec chapitre ; null pour une 6e) ; `reglages.py` **23/23** : les portes de noe, leo et zoe disent le même
  programme que leur « Aujourd'hui », celles du parent ne nomment rien ; captures lues à 390 px.

## 2. Aucun message pendant que l'élève tape

- **Le cas du 23/12** (le message dès la première case remplie) était déjà réglé par la PR #113 : le message
  attendait que l'élève quitte les cases.
- **Mais il restait un déclencheur sans validation** : quitter les cases (toucher l'énoncé, lever le doigt du
  pavé vers la figure) affichait « Il reste une case vide… ». La règle du brief, « le jeu ne juge qu'une réponse
  rendue », l'interdit. `src/clavier/SaisieMath.svelte` : le rappel ne vient plus que si l'élève essaie de
  valider, en touchant Valider grisé (comme avant) ou par Entrée dans la dernière case (neuf : avant, Entrée ne
  faisait rien, sans rien dire). Une case vide n'est toujours pas une faute : rien n'est jugé, rien n'est écrit.
- **`case_vide.py` refait** (11/11) : première case remplie, passer à l'autre, quitter les cases : aucun
  message ; Valider grisé : le message, rien de jugé ni d'écrit ; Entrée dans la dernière case : le message ; les
  deux remplies : il s'en va, la réponse est jugée. Sa première partie jouait l'atelier de l'ancienne appli
  (`/exercices`, retirée le 23/12) : **retirée**.
- Vu sur la capture : la pastille de la calculatrice débordait sur les touches « 1 » et « 0 » du pavé de « Ma
  séance » à 390 px. **Corrigé à la demande de Jérôme** (hors brief, `a23ecbf`) : une saisie qui demande la
  calculatrice (`SaisieMath`, `raccourciCalculatrice` : la séance et l'Olympiade) pose son bouton « Calculatrice »
  (`[data-calculatrice-du-pave]`) juste au-dessus du pavé, et la pastille flottante se retire tant qu'un tel
  bouton est là (`outilCalculatrice.places`). Ailleurs, rien ne change. `calculatrice_partout.py` 33/33 : aucune
  touche couverte, la page défilée à deux hauteurs. Ce commit contient aussi, par mégarde, les cinq bancs retirés
  du § 4 (leur retrait est expliqué au commit suivant, `358ed80`).
- Vu sur la capture, pas touché : le message parle de « lettre seule » même pour des coordonnées (voir les
  questions).

## 3. Les documents du 25/12

Ils n'étaient pas à la racine : ils sont restés dans le dossier téléchargé `docs-depuis-la-pr-117`. Copiés tels
quels, sur la demande de Jérôme : `AUDIT-DEPUIS-LA-PR-117.md`, `V3-PLAN.md`, `V3-ARCHITECTURE.md`, `V3-VISION.md`,
`CARTES-DE-NOTION-SECONDE-2026.md`, `TRANCHE-FIGURES-3D.md`, `CATALOGUE-IMAGES.md`,
`audits/V3-CATALOGUE-DES-NOTIONS.md`, `audits/V4-OCEAN-DES-NOTIONS.md`, `audits/catalogue-v3-v4/`,
`tranches-en-attente/` (dont `catalogue-v3-v4.patch` et `iles-3d-kit-v3.zip`, dont j'ai lu la liste). `audits/`
existait : rien n'y a été remplacé. `V2-RESTE-A-FAIRE.md` : la version posée à la racine à 17 h 54 (celle du
dossier téléchargé date de 16 h 07). Le dépôt est public : relus avant d'entrer, aucun mot de passe, aucune
adresse, aucun nom de professeur. **Aucune tranche de `tranches-en-attente/` n'est lancée** : elles sont de la V3.
Le dossier `.github/modernize/` du téléchargement (des crochets d'un autre outil) n'est pas entré.

## 4. La recette de la V2

Les 60 scripts de `jeu-physique/essais/` (le brief en compte 61 avec le module `commun.py`) rejoués sur le jeu
assemblé (`npm run build`), un par un, le 25/12 au soir ; `jouer_moule.py`, coupé à 313 étapes sur 350 avec la
séance, a fini les 37 dernières le 26/12 sur un jeu réassemblé du même commit. Trois passes : la première a
trouvé 16 bancs en échec (plus les deux outils, qui attendent des arguments) ; aucun n'était une régression du
jeu.

**Retirés (5)** : ils décrivaient des écrans partis. Leur couverture est tenue ailleurs, `LISEZ-MOI.md` le dit.

| Banc | Première passe | Cause |
|---|---|---|
| `jouer_carte.py` | échec | écrit en novembre : il comptait le contenu d'alors (îles, étapes « en construction », mers, cartes) et ouvrait la carte comme accueil ; tenu par `un_seul_monde.py`, `jouer_moule.py`, `mon-album.py` et les essais du catalogue |
| `jouer_ocean.py` | échec | même cause |
| `jouer_nombres.py` | échec | même cause (vert à la deuxième passe une fois l'accueil contourné, mais ses comptes restaient ceux de novembre) |
| `jouer_formes.py` | échec | même cause (idem) |
| `jouer_parentheses.py` | échec | jouait l'île des parenthèses dans une fausse ancienne appli ; elle se joue dans le jeu depuis la PR #113 (`tout_dans_le_jeu.py`) |

**Mis à jour (11)** : le banc décrivait un écran d'avant, le jeu était juste.

| Banc | Bilan final | Cause de l'échec de la première passe |
|---|---|---|
| `calculatrice_partout.py` | 33/33 | le bouton au-dessus du pavé (§ 2) : le banc neuf passait sur un jeu assemblé avant lui |
| `chapitre_du_moment.py` | 18/18 | la 2nde a quatre chapitres depuis la PR #114 (« les fonctions affines »), pas trois |
| `litteral_de_seconde.py` | 13/13 | même cause ; et 60 tirages ne suffisaient pas toujours à finir la séance (120, et arrêt si elle finit sans bilan vu) |
| `imprimer_cartes.py` | 13 vraies | `pdfinfo` (Poppler) absent du PC : les deux vérifications du PDF sont sautées, et le banc le dit |
| `installable_partout.py` | 39/39 | « / » mène au jeu avec `?retour=/`, plus `/exercices` ; plus de lien « Revenir aux exercices » |
| `jouer_hors_ligne.py` | 43/43 | même cause ; ses vérifications propres à la page des exercices sont parties, celles du jeu restent |
| `pre-version.py` | 72/72 | même cause (`?retour=/`) |
| `tout_dans_le_jeu.py` | 44/44 | sa dernière vérification ouvrait l'ancienne appli (`/exercices`) : retirée |
| `jouer_m1_suite.py`, `jouer_m2_suite.py` | 38 et 18 vraies | cherchaient le bouton « Liste » de la carte-accueil ; l'accueil est les portes depuis le 14/12 : la liste s'ouvre par `#liste` |
| `jouer_parts.py` | 74 vraies | la porte de l'étape 5 mène désormais à « Les restes du frigo » (parts6 se joue) |

**Verts dès la première passe (42)**, sans rien changer :

| Banc | Bilan |
|---|---|
| `brique.py` | 1 626 vraies, aucune ratée |
| `jouer_moule.py --sans-photos` | 350 étapes sur 350, aucune fautive (313 le 25/12, 37 le 26/12 ; à la première passe, avec les photos, il dépassait le délai de 20 minutes) |
| `case_vide.py` | 11/11 (refait au § 2, avant la recette) |
| `calculatrice.py` | 5 vraies |
| `corrections_avant_retrait.py` | 12/12 |
| `entrainement_physique.py` | 19/19 |
| `installer.py` | 22/22 |
| `isoler_et_affines.py` | 14/14 |
| `lecture_a_voix_haute.py` | 27/27 |
| `reglages.py` | 23/23 |
| `retrait.py` | 37/37 |
| `revision.py` | 66 vraies |
| `revision_hors_ligne.py` | 23/23 |
| `salle_d_arcade.py` | 45/45 |
| `serveur_intermittent.py` | 15/15 |
| `tableau_de_bord.py`, `mon-album.py` | tout est vrai (18 et 20) |
| `tableau_de_valeurs.py` | 19/19 |
| `un_seul_monde.py` | 27/27 |
| `virgule_et_fonctions.py` | 13/13 |
| `photographier_regions.py` | 34 vraies |
| `interroger_giac.py` | Giac répond à chaque calcul |
| `jouer_a1.py`, `jouer_a2.py`, `jouer_b3.py` | 49, 34, 35 vraies |
| `jouer_air1.py`, `jouer_labo.py`, `jouer_chimiodex.py` | 20, 107, 65 vraies |
| `jouer_m1.py` à `jouer_m6.py`, `jouer_m3_suite.py`, `jouer_m4_volume.py` | toutes vraies |
| `jouer_v1.py` à `jouer_v6.py` | toutes vraies |

**Pas des bancs (2)** : `planche.py` (assemble des photos, attend des noms d'images) et `regarder.py`
(photographie une adresse qu'on lui donne) sortent en erreur sans arguments : c'est leur usage.

**Bilan : 53 bancs sur 53 verts** (55 scripts restent, dont deux outils), aucune régression trouvée, rien
corrigé en silence.

## 5. Les notes

- `V2-PLAN-DE-REFONTE.md` § 4 : l'état de chaque chantier au 25/12, d'après `V2-RESTE-A-FAIRE.md`.
- `ARCHITECTURE.md` : `entrainementDuJour`, la seule source de l'entraînement du jour.
- `ETAT-DE-LA-PLATEFORME.md` : la branche, et « V2 prête à être close ».

## La vérification

- `npm test` vert à la racine (26/12) : `commun` 66, appli 689 (682 passés, 7 sautés sous Windows), jeu 4 850.
- `npm --prefix jeu-physique run build` : la copie hors ligne, 239 fichiers.
- La carte des portes lue pour trois classes (CE2, 4e avec son chapitre, 2nde) et sans classe (le parent) :
  `reglages.py` 23/23, captures à 390 px lues.
- Le tableau de la recette, complet (§ 4) : 53 bancs sur 53 verts.

## Questions à Jérôme

1. **Le message de la case vide parle de « lettre seule »** même quand les cases attendent des coordonnées ou des
   nombres. Le dire autrement selon la sorte de la case (« un nombre seul », « une coordonnée ») ?
2. **Les bancs de la carte retirés** (`jouer_carte`, `jouer_ocean`, `jouer_nombres`, `jouer_formes`) : leur
   couverture est tenue ailleurs, mais aucun banc ne parcourt plus toutes les îles depuis le monde, en comptant
   ce qu'il voit. En écrire un neuf, plus court, qui lit le catalogue au lieu de chiffres écrits à la main ?
   (Proposition : en V3, quand le catalogue des notions change.)
3. **Poppler** (`pdfinfo`) n'est pas sur le PC : `imprimer_cartes.py` saute donc le compte des pages et le
   format A4 du PDF. L'installer sur le PC ou laisser le serveur (Linux, où il s'installe en
   une ligne) le vérifier ?
