# La mise en ligne du 27/12 : les figures 3D, les cartes de notion, le tri des figures — 27/12/2026

**Statut :** réalisé (en ligne `22a1e68`, le 27/12 à 16 h 46, heure de Paris)
**Participants :** Jérôme (décidé), Claude Code (fait, sur le serveur)

## Le besoin

Trois PR faites sur le serveur les 26 et 27/12 étaient fusionnées dans `main` (`22a1e68`) : **#121**
(les figures 3D), **#122** (la carte de notion et la carte grise) et **#123** (le tri des figures).
Le serveur servait encore `c5c1e2d`, la veille au soir.

**#122 change `commun/journal.js`** (le fait `carte-lue` entre dans `aLaFormeDUnFait`) : c'est le seul
changement de cette tranche hors du jeu, et il suffit à imposer **le build du jeu *et* le conteneur**,
dans cet ordre, comme le dit `MISE-EN-SERVICE.md` § 3.

## Ce qui était en ligne avant

- **`c5c1e2d` (PR #120, `catalogue-v3-v4`)**, mis en ligne le 26/12 à 17 h 22, heure de Paris
  (16 h 22 à l'horloge du serveur, en UTC) : données dans
  `/root/algebre-data-avant-pr120-2026-12-26-1622`, image `algebre-algebre:avant-pr120-2026-12-26-1622`.
- Il manquait donc les 17 commits de `c5c1e2d` à `22a1e68`, soit les PR #121, #122 et #123.

## Ce qui est fait

Selon `MISE-EN-SERVICE.md`, dans une session root du serveur ; les heures sont celles du serveur (UTC) :

- **Mis de côté** (15 h 44) : les données dans `/root/algebre-data-avant-2026-12-27-1544` ; l'image en
  service (celle de `c5c1e2d`) sous `algebre-algebre:avant-2026-12-27-1544`.
- **Le clone servi** (`/home/molina/APK_math_physique`) : `git pull --ff-only`, de `c5c1e2d` à
  `22a1e68` (15 h 44 min 52 s).
- **Le jeu** reconstruit (15 h 46) : `dist/version.json` dit `{"date":"26/12","commit":"22a1e68"}` ;
  `dist/sw.js` porte **239 fichiers**, version `f9fa30542560376b` (239 aussi le 23/12).
- **Le conteneur** : `docker compose up -d --build` — image faite à 15 h 46 min 14 s, conteneur
  relancé la seconde d'après.

## Ce qui est vérifié

La session de Claude Code a été coupée juste après la mise en ligne, avant toute vérification. Tout
ce qui suit a donc été fait **après coup**, à la reprise, vers 15 h 50 ; les heures ci-dessus sont
lues dans le reflog du clone, les dates des images Docker et le journal du conteneur.

- Le conteneur est `healthy` ; son journal dit « Copie hors ligne : le jeu et l'appli s'accordent
  (9 fichiers de l'appli) » — les neuf fichiers de `commun/` de la liste de `dist/sw.js`.
- `https://algebre.etabl-ia.fr/api/etat` donne `{"enLigne":true,"version":{"date":"26/12","commit":"22a1e68"}}`.
- Sans session, `/`, `/exercices`, `/parent` et `/jeu-physique/` mènent à `/connexion`, qui répond.
- Les données sont identiques, fichier pour fichier, à la copie faite juste avant.
- `npm test` dans le clone servi, à `22a1e68` : **175 fichiers, 4 869 essais verts**.
- **Pas vérifié par Claude Code** : rien de connecté. À essayer avec le compte `test`, jamais celui
  d'un enfant, après avoir fermé puis rouvert toutes les pages du jeu : le tri des figures (#123) et
  les figures 3D (#121). Les cartes de notion (#122) ne se voient pas : aucune n'est validée.

## Ce qu'on a trouvé en passant : la seconde famille est arrivée avant la serrure

`compte.js lister` donne maintenant **sept comptes** : aux cinq d'avant (jerome, come, saul, lelio,
test) se sont ajoutés **`garance` (CM2)** et **`rodolphe` (parent)**. Aucun compte n'a de clé
`famille` ni `superAdmin` : la version en ligne est celle d'**avant** la branche `familles`.

Donc, en ligne, en ce moment : `rodolphe` voit la progression, le journal, les devoirs et l'écran de
Côme, Saül et Lélio, voit **tous** les appareils de **tous** les comptes, et peut **couper**
n'importe lequel. C'est exactement le défaut que corrige la branche `familles` (son journal,
`journal/2026-12-27-familles.md`, est sur la branche ; la PR n'est pas encore ouverte).

## Revenir en arrière

`MISE-EN-SERVICE.md` § 5, avec le commit `c5c1e2d` et l'image `algebre-algebre:avant-2026-12-27-1544` ;
les données d'avant dans `/root/algebre-data-avant-2026-12-27-1544`, seulement si elles sont en cause.

## Questions ouvertes

- **La branche `familles`** : la PR est à ouvrir, et cinq questions y attendent une réponse. Tant
  qu'elle n'est pas en ligne, `rodolphe` voit les trois garçons. — Jérôme.
- L'essai de cette version sur un appareil, avec le compte `test`. — Jérôme.

## Suite

- Mettre `familles` en ligne après la fusion, **puis** ranger les familles dans `comptes.json`
  (procédure au § 5 du journal de la tranche `familles`) : dans cet ordre, l'interrupteur
  `desFamillesSontDeclarees` rend les deux gestes sûrs.
