# E4 — la page du parent : plan d'exécution

Conception : `../specs/2026-12-11-e4-page-parent-design.md` (validée le 11/12/2026).
Branche `e4-page-parent`, dossier de travail `/home/molina/archipel-e4`. Chaque tâche en TDD :
l'essai d'abord, vu en échec, puis le code ; mutants faits à la main sur les règles qui comptent.
Essais : `npx vitest run` dans `jeu-physique/`, `npm test` dans `olympiade/`, `npm test` à la racine.

## Tâche 1 — Le jeu : libellés et messages de la chasse (`vecteurs.js`)

- `libelles: { CODE: "…" }` sur chacun des douze gabarits (les neuf de la séance, et les trois en
  QCM pour que la règle soit simple : tout gabarit nomme toutes ses erreurs).
- `chasse: "Ce calcul…"` sur les 13 erreurs dont le message dit « tu » (conception § 3).
- AJOUT : le nombre avec le vrai signe moins, dans `message` et dans `chasse`.
- Essais (`src/olympiade/vecteurs-libelles.test.js`) : sur 200 tirages par gabarit, chaque code
  d'erreur de `construire` et chaque code de `demarches` a son libellé ; un libellé n'est pas vide,
  ne dit pas « tu », ne finit pas par un point ; une erreur dont le message dit « tu » a un
  message `chasse`, qui ne le dit pas ; aucun message n'écrit « -3 » avec un trait d'union.

## Tâche 2 — Le jeu : le verdict de la chasse (`modes.js`)

- `jugerChasse` rend, pour une erreur nommée, `message` = `chasse` de l'erreur, sinon son `message`.
  `Seance.svelte` prend déjà `jugement.message` en premier : il ne change pas.
- Essais (`modes.test.js`) : sur des tirages de chaque compétence de la séance, chaque calcul faux
  nommé de la chasse donne un message sans « tu » ; la recopie garde `MESSAGE_RECOPIE` ; le calcul
  juste n'a pas de message ; dans les cases (`messageDe`), le message reste celui d'avant.

## Tâche 3 — Le jeu : la partie `seance` de `commun/titres-du-jeu.js`

- `seanceDuJeu(ids, gabarits, faconsAdmises)` dans `src/lib/titres.js` → `{ id: { nom, facons,
  erreurs } }` dans l'ordre des ids ; `titresDuJeu(episodes, cartes, seance)` l'ajoute.
- L'outil (`outils/titres/titres.mjs`) passe `COMPETENCES_DE_LA_SEANCE`, `GABARIT_VECTEUR`,
  `faconsAdmises` ; `npm run titres` réécrit le fichier (jamais à la main).
- Essais (`titres.test.js`) : la partie `seance` (neuf compétences, dans l'ordre ; la distance
  sans tuiles ; chaque erreur possible nommée) ; le garde-fou « à jour » la couvre.

## Tâche 4 — L'appli : le calcul (`suivi.js`)

- `suiviDUneCompetence(progression, code, competencesDe, maintenant)` →
  `{ etat, raison, acquiseLe, dernierRappel, joursSansPratique }` (conception § 2).
- `faconVisee(progression, code, admises)` → `'trous' | 'tuiles' | 'chasse' | 'hasard'`.
- Essais (`test/suivi.test.js`) : jamais vue ; en cours ; acquise (datée) ; acquise sans date
  (historique trop court) ; à revoir sans pratique (3 jours pile ; 2 jours 23 h : encore acquise) ;
  à revoir par maîtrise perdue (justes sous le seuil ; erreur nommée récente) ; perdue puis
  regagnée (date la plus récente) ; rappel réussi, rappel raté, écart de 2 jours 23 h (pas un
  rappel), rappel sur une compétence pas encore acquise (pas un rappel) ; date illisible ; date
  future ; exercice d'algèbre à deux compétences ; `maintenant` absent → erreur. Façon : chaque
  palier, la distance sans tuiles, « hasard » sans appeler le hasard.
- Mutants : `>=` → `>` sur les 3 jours ; « acquise juste avant » → « acquise un jour » ; la date
  de la première acquisition au lieu de la dernière ; la fenêtre du rejeu à 11 ; la raison
  « justes » toujours ; le rejeu qui ignore `competencesDe`.

## Tâche 5 — L'appli : les phrases et le HTML d'une compétence (`suivi.js`)

- `bilanCompetence` et `courbeMaitrise` reçoivent `competencesDe` (par défaut celle du graphe).
- `phrasesDuSuivi(suivi, libelleDe)` → `{ mot, classe, detail }` ; `bilanDesEtats(suivis)` → la
  ligne « 3 acquises · 4 en cours · 1 à revoir · 1 jamais vue » (accords) ; `jourEtMois(iso)` en
  heure de Paris ; `htmlDUneCompetence({ nom, suivi, bilan, libelleDe, facon, courbe })`, qui
  échappe tout ce qui vient d'un fichier.
- Essais : chaque phrase (conception § 1), les accords, l'échappement, le nom de la façon.

## Tâche 6 — L'appli : la page du parent

- `prive/parent.html` : la section `#seance` (titre, note des limites, bilan, compétences) sous le
  résumé ; la note du « Suivi » dit les états.
- `client/js/parent.js` : `rendreSeance()` (les neuf compétences de `TITRES_DU_JEU.seance`, ou la
  phrase seule s'il n'y a aucune réponse de vecteurs) ; `rendreSuivi()` passe par
  `htmlDUneCompetence`. L'instant présent est lu une fois, au rendu.
- `client/style.css` : le mot de l'état et ses quatre couleurs, en clair et en sombre.
- Essais : la migration garde les compétences `vec-…` ; la page porte la section ; `parent.js`
  ne lit pas le jeu (seulement `commun/`).

## Tâche 7 — Les bancs

- Appli : `banc-e4/banc.mjs` dans le brouillon (serveur d'essai, progression fabriquée, captures
  390 px clair et sombre, grand écran). Chaque capture lue.
- Jeu : la séance jusqu'à la chasse (comme le banc d'E3), un calcul faux choisi, le verdict ;
  une réponse fausse dans les cases. Captures lues.

## Tâche 8 — Relecture, registre, documents

- Relecteur neuf (opus, general-purpose) : chaque Important reproduit par un essai avant d'être
  corrigé, chaque Minor consigné. Fichiers laissés en root : `chown -R molina:molina`.
- Registre `2026-12-11-e4-page-parent-registre-execution.md` ; `ETAT-DE-LA-PLATEFORME.md`,
  `CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md`, `olympiade/REPRISE.md` (150 lignes au plus).
- Arrêt : demander à Jérôme la poussée et la PR ; la mise en ligne (deux parties) avec son accord.
