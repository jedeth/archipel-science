# La mise en ligne du 23/12 : tout jusqu'au retrait de l'ancienne appli — 23/12/2026

**Statut :** réalisé (en ligne `2f595f4`, le 23/12 vers 23 h 36, heure de Paris)
**Participants :** Jérôme (décidé), Claude Code (fait, sur le serveur)

## Le besoin

Le soir du 23/12, sur le serveur, Jérôme : « regarde le dépôt sur GitHub, il a changé ». Les PR #101
à #116, faites sur le PC du 21 au 23/12, étaient fusionnées dans `main` (`2f595f4`). Claude Code a
proposé de les vérifier d'abord dans le conteneur d'essai, comme le 20/12. Jérôme : « non, mets en
ligne comme ça, c'est déjà vérifié sur la version PC ».

## Ce qui était en ligne avant

- **`de126e9` (PR #112, `case-vide`)**, mis en ligne le 23/12 vers 17 h 55, heure de Paris (16 h 55 à
  l'horloge du serveur, en UTC), selon la procédure de `MISE-EN-SERVICE.md` : données copiées dans
  `/root/algebre-data-avant-pr112-2026-12-23-1655`, image d'avant `algebre-algebre:avant-pr112`.
  Aucune entrée de ce journal ne le disait ; c'est noté ici.
- Il manquait donc #113 (`tout-dans-le-jeu`), #114 (`isoler-et-affines`), #115
  (`corrections-avant-retrait`) et #116 (`retrait-ancienne-appli`). #116 change le serveur (la
  route `POST /api/progression/copie-de-l-appli`) : il fallait le build du jeu **et** le conteneur.

## Ce qui est fait

Selon `MISE-EN-SERVICE.md`, dans une session root du serveur :

- **Mis de côté** : les données dans `/root/algebre-data-avant-pr116-2026-12-23-2233` ; l'image en
  service (celle de `de126e9`) sous `algebre-algebre:avant-pr116`.
- **Le clone servi** (`/home/molina/APK_math_physique`) : `git pull --ff-only`, de `de126e9` à
  `2f595f4`.
- **Le jeu**, avec la Node 24.12 de molina : `npm ci`, `npm test` (174 fichiers, **4 847 essais
  verts**), `npm run build` : `dist/sw.js : la copie hors ligne, 239 fichiers` (268 le 20/12 :
  l'ancienne appli n'y est plus) ; `dist/` et `node_modules/` rendus à molina.
- **Le conteneur** : `docker compose up -d --build`, relancé à 23 h 36 (heure de Paris).

## Ce qui est vérifié

- Le conteneur est `healthy` ; son journal dit « Copie hors ligne : le jeu et l'appli s'accordent
  (9 fichiers de l'appli) ».
- `https://algebre.etabl-ia.fr/api/etat` donne `{"enLigne":true,"version":{"date":"23/12","commit":"2f595f4"}}`.
- Sans session, `/`, `/exercices`, `/parent` et `/jeu-physique/` mènent à `/connexion`, qui répond.
  `POST /api/progression/copie-de-l-appli` répond 401 : la route existe et demande une session.
- `compte.js lister` : les cinq comptes (jerome, come en 2nde, saul en 4e, lelio en CE2, test).
- Les données sont identiques, fichier pour fichier, à la copie faite juste avant.
- **Pas vérifié par Claude Code** : rien de connecté (ni parent ni élève). Jérôme essaie le soir même
  l'appli installée sur son téléphone, en appli autonome.

## Ce qui a été écarté

- **La vérification dans le conteneur d'essai** (image à part, port 4792, copie des données, comme le
  20/12). **Pourquoi** : Jérôme a déjà vérifié la version sur le PC.

## Revenir en arrière

`MISE-EN-SERVICE.md` § 5, avec le commit `de126e9` et l'image `algebre-algebre:avant-pr116` ; les
données d'avant dans `/root/algebre-data-avant-pr116-2026-12-23-2233`, seulement si elles sont en
cause.

## Questions ouvertes

- L'essai sur le téléphone, en appli autonome : ce qui marche, ce qui manque. — Jérôme.

## Suite

- Repartir de la branche `notes-en-attente` (poussée sur GitHub, sans PR) : cette note part avec la
  tranche suivante.
