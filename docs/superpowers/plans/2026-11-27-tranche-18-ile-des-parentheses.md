# Tranche 18 — l'île « Les parenthèses » — plan d'implémentation

**Goal :** depuis la carte du jeu, toucher une étape de l'île ouvre dans l'appli une
série sur cette seule compétence, puis ramène sur la carte, où l'étape est dorée dès que
la compétence est validée. Plus aucun geste d'algèbre n'est fermé à clé.

**Spec :** `docs/superpowers/specs/2026-11-27-tranche-18-ile-des-parentheses-design.md`

**Trois livraisons**, chacune avec sa branche, sa relecture neuve et sa demande de
fusion. On s'arrête après chacune : Jérôme fusionne, puis donne son accord pour mettre
en ligne. L'appli passe d'abord : « Jouer » ne doit jamais mener nulle part.

| Livraison | Dépôt | Ce qu'on voit à la fin |
|---|---|---|
| L1 la porte | `algebre` | une adresse ouvre une série sur un geste et sait revenir ; plus de verrou |
| L2 l'île | le jeu, puis une ligne dans `algebre` | l'île sur la carte, ses étapes dorées, ses trois ponts |
| L3 les cartes et le nid | les deux | une carte par geste validé, un album, le dragon dans son nid |

## Global Constraints

- Les tests existants restent verts : 551 dans l'appli, 1287 dans le jeu. Six tests de
  la carte du jeu comptent les îles, les étapes et les ponts : ils changent, et le
  registre dit lesquels et pourquoi.
- Le mélange de l'écran Jouer ne change pas : même tirage, même consommation du hasard.
- Le serveur reste aveugle à la progression. `validees` s'ajoute, la version reste 2,
  la migration reste pure et ne fait qu'ajouter.
- L'adresse de retour ne sort jamais du site. Aucun secret dans un fichier suivi.
- Le jeu : git par l'utilisateur `molina` ; aucun build dans le clone servi avant la
  fusion et l'accord ; essais avec un build dans un dossier à part.
- L'appli : aucune reconstruction du conteneur avant la fusion et l'accord. Les essais
  n'écrivent jamais dans les données des enfants (`DATA` vers un dossier jetable).
- Captures lues à 390 px, clair et sombre, et sur écran large pour la carte.
- Commentaires en français, complets (Reçoit / Renvoie), comme le reste du code.

## Review Focus

1. Rien ne se perd : `validees` ne rétrécit jamais, et survit à la réinitialisation.
2. La porte n'accepte qu'un geste connu et qu'un retour du même site ; en aperçu du
   parent, elle ne fait rien.
3. Le mélange de Jouer, les niveaux et les défis sont inchangés ; seul le tirage d'un
   geste choisi sort des niveaux ouverts, et seulement s'il n'a pas le choix.
4. La carte ne tient pas de second compte : une étape est dorée parce que l'appli le dit.
5. Sans appli autour (APK, jeu ouvert seul, réseau coupé), rien ne casse.
6. Les cinq îles, leurs épisodes et leurs vingt-trois ponts sont intacts.

## Tâches

### L1 — la porte et le verrou levé (dépôt `algebre`, cette branche)

1. `porte.js`, pur : `lireLaPorte(recherche)` renvoie `{ geste, retour }` ou `null`.
   Tests : geste inconnu, geste sans gabarit, retour hors du site, retour absent.
2. `adaptatif.js` : `choisirItemGeste` pioche dans les niveaux ouverts du geste, sinon
   dans ses autres niveaux. `noterValidees(progression)` ; `validees` dans
   `creerProgression`. Tests, dont « le mélange ordinaire tire comme avant ».
3. `migration.js` : `validees` ajouté et rattrapé. `serveur.js` : la réinitialisation
   le garde. Tests des deux.
4. L'écran : la porte ouvre l'atelier du geste, le bandeau nomme l'étape, le bilan
   propose « Revenir à la carte » et dit la validation. L'onglet Gestes ne ferme plus
   rien ; l'onglet Carte dit « plus loin sur le sentier ». Captures.
5. Documentation (`REPRISE.md`, décisions), relecture neuve, Important reproduits puis
   corrigés, registre. **Arrêt : fusion et reconstruction par accord de Jérôme.**

### L2 — l'île (dépôt du jeu, branche `ile-des-parentheses`)

6. Le dessin : repartir du correctif de l'ébauche, sans son raccourci `?esquisse`.
   Ligne `parentheses`, onze pictogrammes, portique, nid, place de l'île, trois ponts.
7. `src/lib/hote.js`, pur : adresse de la progression, adresse d'une étape, lecture
   prudente de `validees` et du compte des dernières réponses, dernière lecture gardée.
   Tests : réponse absente, réponse abîmée, pas d'adresse de retour.
8. `src/carte/parentheses.js`, sur le modèle de `laboratoire.js` : étape ↔ geste,
   étapes traversées d'après l'hôte. La carte et la liste s'en servent. Tests.
9. `App.svelte` et la fiche : une étape de l'île note le dernier choix puis ouvre la
   porte ; au retour, le pion est sur l'étape. Sans hôte, la fiche le dit, sans bouton.
10. Les six tests de la carte mis à jour, `essais/jouer_carte.py` aussi ; un essai de
    bout en bout avec une fausse appli. `CARTE.md`. Captures téléphone et écran large.
11. Relecture neuve, corrections, registre. **Arrêt : fusion, puis build par accord.**
12. Dans `algebre` : l'écran « Jeu de sciences » nomme la sixième île. Petite branche.

### L3 — les cartes à collectionner et le nid (les deux dépôts)

13. **Ébauche d'abord** : les onze cartes, recto et verso avec leur figure d'aire, et
    le nid aux six stades, montrés à Jérôme sur une page. Rien n'est codé avant son avis.
14. Les cartes dans la fiche d'une étape dorée, l'album, le dragon au nid. Le jeu lit
    `creature` chez l'hôte, rien de plus. Tests, captures.
15. Relecture neuve, corrections, registre, fusion, build par accord.
