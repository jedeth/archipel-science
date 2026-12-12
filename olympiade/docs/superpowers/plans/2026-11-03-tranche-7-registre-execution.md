# Tranche 7 — le graphe des gestes et la migration — registre d'exécution

> Exécutée le 03/11/2026 sur la branche `tranche-7-graphe`, d'après
> `2026-11-03-tranche-7-graphe-et-migration.md`. Conception :
> `../specs/2026-11-03-tranche-7-graphe-et-migration-design.md`.

## Ce qui a été fait

| Tâche | Commit | Tests |
|---|---|---|
| 1. Registre et graphe | `24b0d88` | `test/graphe.test.js` (10) |
| 2. Migration | avec la 3 | `test/migration.test.js` (11), fixtures réelles anonymisées |
| 3. Client branché, seize gestes | `ac9eab7` | `creature`, `suivi`, `stockage`, `adaptatif`, `defi` adaptés |
| 4. Serveur | `ea1864d` | `serveur.test.js` : réinitialisation en version 2, geste sans gabarit accepté |
| 5. L'algèbre à l'identique | — | script Playwright hors dépôt, avant / après, captures lues |
| 6. Documentation | ce commit | — |

`npm test` : 289 → **318** tests, verts à chaque commit.

## Les écarts avec le plan

- **Tâches 2 et 3 fusionnées dans un commit** : le test de la migration
  demande un profil vierge en version 2 et un catalogue de seize gestes, donc
  `creerProgression` et `creature.js` ont dû bouger avec `migration.js`.
- **`creerProgression` porte désormais `niveauxOuverts` et `defis`** dès la
  naissance (le plan ne le disait pas) : sans cela, un profil neuf migré
  n'était pas identique à un profil neuf, et l'idempotence ne tenait pas.
  Aucun module ne s'en plaint : chacun les créait déjà s'ils manquaient.
- **Le faux serveur de `stockage.test.js` ne regarde plus la version** : il
  refusait une base périmée seulement « si `version === 1` », ce que le vrai
  serveur ne fait pas. Un test double qui connaissait trop la structure.
- **La vérification à l'identique passe par le changement de nom** dans les
  réglages pour faire écrire la progression : répondre juste à un item tiré
  au hasard n'est pas automatisable proprement, et ce n'est pas ce qu'on
  vérifie.

## L'algèbre à l'identique : ce qui a été comparé

Même profil réel (celui de Jérôme, le plus riche : 7 fenêtres, 91 items,
stade 3, un record), même compte d'essai, même dossier de données jetable,
`main` d'avant la tranche sur le port 3456 et la branche sur le 3457, à 390 px :

| | avant | après |
|---|---|---|
| en-tête (nom, série, dragon) | identique | identique |
| consigne et mode de l'item | identique (le tirage, lui, change : hasard non injectable) | |
| Carte : niveaux, verrous, défis, états des compétences | identique | identique |
| Carte : « Encore N compétences avant le stade suivant » | 6 | **10** |
| erreurs de console | aucune | aucune |
| fichier réécrit : version | 1 | 2 |
| fenêtres et historique, hors `forme` | identiques | |
| créature, défis, niveaux ouverts | identiques | |
| `physique`, `routage_en_cours` | absents | `{}`, `null` |

La seule différence visible est la phrase du stade suivant : le catalogue
compte seize gestes, le stade 4 demande 14 maîtrisés au lieu de 10. C'est
l'option A validée à l'étape 0 (question 7), à dire à Côme.

## Les « Minor » consignés

- `TOTAL_CATALOGUE` et la phrase « Encore N compétences » parlent de
  compétences alors que le catalogue compte des gestes de physique : le mot
  « geste » n'arrive à l'écran qu'à l'étape 2.
- Le script de vérification à l'identique vit hors dépôt (scratchpad), comme
  les précédents rituels de capture. À verser dans `outils/` le jour où il
  sert trois fois.
- `creerProgression` et `migrerProgression` tiennent leurs valeurs par défaut
  chacun de leur côté ; un test (profil vierge idempotent) les tient d'accord.
- `suivi.js` importe encore `GABARITS` pour `competencesVoisines` : exact tant
  que les voisines sont une notion d'algèbre.

## Relecture

Relecteur neuf, sur `main...tranche-7-graphe`, conception, plan, brief et
inventaire lus, `npm test` lancé. Quatre « Important », tous fondés, chacun
reproduit par un test avant correction ; sept écarts ; dix mineurs.
`npm test` : 312 → **318**.

### Les « Important », corrigés

1. **Une progression sans numéro de version n'atteignait jamais la migration.**
   Le brief (§4.5) demande de lire « version absente ou 1 » ; `migrerProgression`
   le faisait, mais la porte de `stockage.js` exigeait 1 ou 2, et `parent.js`
   remplaçait un tel fichier par un profil vide. Un fichier retouché à la main,
   clé `version` retirée, donnait un enfant vierge au parent, et chez l'élève un
   profil neuf sauvé par le seul détour du conflit — ou écrasé si `modifieLe`
   était nul. → `versionLisible()` accepte l'absence, 1 et 2 ; `parent.js` ne
   remplace que la réponse `{}` du serveur. Tests : chargement local, serveur et
   import d'un fichier sans version → version 2, profil repris.
2. **Deux prédicats de forme qui ne disaient pas la même chose** : la porte
   acceptait `competences: null`, la migration le rendait intact, en version 1.
   → Un seul prédicat, `aLaFormeDUneProgression()`, exporté par `migration.js`
   et utilisé par la porte. Test : `competences: null` est refusé.
3. **La migration après conflit dépendait de deux sites d'appel** dans
   `interface.js`, qu'un troisième (l'atelier, étape 2) aurait dû imiter. →
   `stockage.envoyer` migre la version du serveur avant de lever
   `ConflitProgression` : une seule porte. Test : un conflit rend une version 2
   avec `forme` sur l'historique.
4. **Les tests promis pour `charger` n'étaient pas écrits.** → Trois tests :
   une version 1 locale plus récente est rendue et poussée en version 2 ; une
   version 2 complète du serveur est rendue intacte ; une version 3 donne un
   profil neuf sans toucher au serveur (Review Focus 3, enfin testé là où il
   compte).

### Les écarts, tranchés

- La conception et le plan disaient « rien ne change pour l'élève » alors que le
  catalogue à seize gestes déplace la phrase du stade suivant et le seuil du
  premier stade : **les deux documents le disent maintenant**, en renvoyant à
  l'option A validée.
- `famille` est porteur (il décide des vérifications d'algèbre) : dit dans
  l'en-tête de `gestes.js`, et **vérifié** contre `['algebre', 'physique']` par
  `verifierRegistre` (une faute de frappe est signalée ; test ajouté).
- Review Focus 2 du plan parlait de Côme pour le profil de Jérôme : corrigé.
- README et journal de bord ne s'accordaient pas sur la place de `migration.js`
  dans le chemin de lecture : le code (l'engin l'importe) donne raison au
  journal ; README corrigé.
- L'inventaire et ce registre disaient les profils réels « dans le dépôt » : ils
  sont sur le disque, non commités. Corrigé aux deux endroits.
- `REPRISE.md` et les chiffres du journal de bord : mis à jour avec la fusion.
- La page parent n'appelle jamais `mettreAJourStade` et affiche le stade
  mémorisé : exact aujourd'hui, à garder en tête à l'étape 7 (consigné).

### Les mineurs, corrigés ou consignés

Corrigés : la dernière boucle de `verifierRegistre` parcourt tous les gabarits
(un gabarit neuf cité par personne est attrapé) ; le commentaire du cycle ;
pourquoi `gabarits_nus` est écrit et non dérivé ; `competencesVoisines` lit
`TOUS_GABARITS` ; `parent.js` prend `creerProgression()` au lieu d'un littéral ;
le test de réinitialisation d'un geste sans gabarit compare le fichier entier ;
le titre du test « sans version » dit qu'il s'agit de l'appel direct ; la chaîne
`"1"` est commentée dans la migration.

Consignés : `gabaritParId` et `competencesDuGabarit` font un `find` (un `Map`
par id à l'étape 2, quand les gabarits de physique arriveront).

## Déploiement

La reconstruction du conteneur (`sudo docker compose up -d --build`) est à
lancer par Jérôme : l'outil n'a pas eu la permission de le faire. Après le
déploiement, vérifier : connexion, un item joué, `data/progression/jerome.json`
en version 2 avec tout ce qu'il avait (une copie `jerome.json.avant-tranche-7`
est posée à côté).
