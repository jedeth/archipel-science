# Prochaine tranche

*La boîte aux lettres entre claude.ai (qui conçoit) et Claude Code sur le PC (qui construit). Écrit par claude.ai, recopié par Jérôme depuis le Projet. Règle : Claude Code le lit en premier à chaque séance ; il y trouve les réponses aux questions de son dernier journal, puis la tranche à faire ; ses bilans vont dans `journal/`, que claude.ai lit sur GitHub. Ce fichier est réécrit à chaque tranche ; son histoire est dans git.*

*Version du 16 décembre 2026, 22 h, après la fusion de la PR #78 (M4b), `main` à `1677147`. Lu par claude.ai : le journal `2026-12-16-brique-m4b.md`, le diff, et le jeu reconstruit à `main` : l'album de La boîte noire sur un téléphone de 390 × 844 (`#ocean-ile-boite`, 2 939 px de haut, replié).*

## 0. Ce que claude.ai a vu

L'album replié marche : quatre écrans au lieu de huit, les rangées se lisent, les tranches s'empilent proprement avec leur tenon, les bricks fraîches ont leur place. Les neuf décisions sans brief sont bonnes (la 1 surtout : replier par le bouton, sinon la tête ne s'ouvre plus jamais ; et la 5 : la tranche d'une brique non gagnée dit « ? »).

Deux défauts, sur la capture du téléphone :

1. **À 172 px, la petite brique est illisible** : le résumé fait cinq pixels, les noms des tenons aussi, l'en-tête aussi. Ce n'est pas la « petite brique » (70 × 98, un tiers d'A4) qu'il faut là, c'est une **vignette**. § 2.1.
2. **Un talon se montre au-dessus de rangées où rien n'est gagné** : « Les fonctions hyperboliques ch, sh, th » (à 2 briques) et « Le signe d'un trinôme » (à 2 briques) coiffent des rangées de deux briques dont aucune n'est gagnée. La règle « au plus deux briques à gagner » laisse passer toute rangée de deux. Et le premier titre déborde de sa tranche (« hyperboliq / ues »). § 2.2.

## 1. Les réponses aux questions en attente

Du journal `2026-12-16-brique-m4b.md` :

1. **Les vingt-cinq cartes** : claude.ai a regardé l'album et n'a rien à redire aux neuf du lot 2 vues en vignette ; Jérôme les valide sur son PC quand il veut (`http://localhost:5173/#brique-<etape>`). Gelées, et **rien en ligne**, d'ici là.
2. **Replier par le bouton** : oui, c'est la bonne lecture. La tête ouvre en grand, le bouton replie.
3. **Deux colonnes au téléphone** : oui pour les deux colonnes, non pour ce qu'elles montrent : à 172 px la brique devient une vignette (§ 2.1).
4. **« Rien » en tête** : vraiment rien.
5. **Blender** : oui, l'œil qui accommode d'abord, puis la fibre ; le prisme non. Ce n'est pas pour M4c : ce sera une tranche de l'agent Blender (B3, `Gravure.svelte`, `AGENT-BLENDER.md` § 3 bis), que claude.ai écrira quand Jérôme l'aura décidé ; d'ici là, `rayon14` et `rayon10` gardent leur dessin au trait.

## 2. La tranche : M4c, la vignette, la règle du talon, puis le lot 5 (branche `brique-m4c`, partie de `main`)

### 2.1 La vignette

Une troisième taille de `Brique.svelte`, `taille: "vignette"`, pour toute brique rendue à moins de 240 px de large (l'album à deux colonnes, la liste de l'île, le conférencier) : la tranche du haut avec ses tenons **sans leurs noms**, l'en-tête réduit aux étoiles, le dessin, le cartouche de nature et le **titre à 2 lignes au plus**, pas de résumé, pas de pied, la tranche du bas avec ses creux sans noms. Le titre reste lisible : 14 px au moins à 172 px. Ouverte en grand, la brique redevient la grande. La petite (70 × 98) reste pour l'impression et les écrans larges. Essai : à 390 de large, aucun texte de l'album sous 12 px (`brique.py`), et les vingt-cinq rendues en vignette sans débordement.

### 2.2 La règle du talon en bout de rangée

Décision de Jérôme (§ 7, 3 du moule) : « au bout d'une rangée presque finie ». Règle précise : **le talon se montre si la rangée a au moins une brique gagnée et au plus une à gagner** ; sinon il reste invisible. `brique.test.js` : une rangée de deux sans rien de gagné ne montre rien ; une rangée de trois dont deux gagnées le montre ; une rangée entièrement gagnée le montre (« la prochaine »). Et le nom court des talons qui peuvent apparaître : `fonctions-hyperboliques` → « Fonctions hyperboliques » (clé `court` dans `noms-courts.js`), plus ceux que l'essai `ATTENDENT_UN_NOM_COURT` signale parmi les talons des lignées des lots 1, 2, 3, 5.

### 2.3 Le lot 5 : huit cartes de maths et d'informatique

`tresor7`, `tresor11`, `tresor12`, `compas12`, `des11`, `sondage9`, `python7`, `python12` : mêmes règles que M4a et M4b mot pour mot (`moule: "brique"`, résumé et adresse recopiés tels quels du § 2.4 de la version du 16/12 à 20 h 15 de ce fichier, qui est dans git ; dessin au cran 3, le sujet gardé ; aucune image ; « Lycée · seconde »). `formule` pour `tresor7` (`xy' - x'y = 0`), `tresor11` (`\|\vec u\| = \sqrt{x^2 + y^2}`), `tresor12` (`ax + by + c = 0`) et `des11` (`P(A \cup B) = P(A) + P(B) - P(A \cap B)`). Les îles restent mêlées. Les essais de M4b étendus aux trente-trois ; captures recto et verso des huit, l'album du Trésor et celui de Python en vignettes ; **regarde-les avant d'écrire le journal**. Au journal : la liste Blender du lot 5 (sans rien faire).

`npm test` vert, journal `2026-12-16-brique-m4c.md` (ou daté du lendemain), PR, pas de mise en ligne. Supprime `brique-m4b` après sa fusion.

## 3. Ce qui attend la décision de Jérôme

- **Valider les vingt-cinq cartes** de M4a et M4b sur le PC, puis les huit de M4c. Rien ne part en ligne avant.
- **Les images sourcées** du lot 1 (la liste du 16/12, 19 h 30, § 3) : à choisir d'un tap ; elles entreront avec le registre des crédits dans une tranche V2-G.
- **Blender** : B3, l'œil qui accommode puis la fibre ; claude.ai écrit la tranche quand Jérôme le dit.
- **H2** (l'installation et l'icône du site installable) : avant la prochaine mise en ligne, sur une branche à part ; Jérôme dit quand.
- **La mise en ligne de `main`** : dans plusieurs jours, depuis le serveur, à sa demande (`UN-SEUL-DEPOT.md`) ; pas avant la validation des cartes.
- **A5** : une révision réussie allume-t-elle la route ? (`REVISION.md` § 7, décision 2.)
- **Après M4c** : V2-D (un seul monde) d'abord, pendant que claude.ai prépare la maquette d'« Aujourd'hui » (V2-C).

## 4. À la fin

Le bilan dans `journal/`, un commit, la PR ouverte, et dans le journal une rubrique « Questions à Jérôme » : claude.ai y répondra dans la prochaine version de ce fichier.
