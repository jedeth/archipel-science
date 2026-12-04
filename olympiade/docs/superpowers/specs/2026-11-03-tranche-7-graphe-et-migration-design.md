# Tranche 7 — le graphe des gestes et la migration (étape 1 du brief « chute libre »)

> Écrite le 03/11/2026, après la validation de `docs/etape0_inventaire.md`
> (« d'accord sur tout ») : les décisions ci-dessous y sont argumentées, ce
> document ne fait que les fixer. Brief : §4.1, §4.5, §13 (étape 1).

## Ce qu'on construit

Le **registre des gestes** (`client/donnees/gestes.js`), le module qui le
lit et le relie aux gabarits (`client/js/graphe.js`), et la **migration de la
progression vers la version 2** (`client/js/migration.js`), branchée partout
où une progression entre dans l'application. Les onze compétences d'algèbre
deviennent des gestes du registre **sans changer de code**, et les cinq gestes
de la chute libre y sont déclarés, sans gabarit encore (ils viennent à l'étape 2).

**Pour l'élève, rien ne change** : mêmes écrans, même tirage, même dragon au
même stade. Un profil enregistré avant la tranche se charge sans erreur et sans
rien perdre. C'est la condition de sortie, vérifiée sur deux profils réels et un
profil vierge. **Une seule chose bouge, et c'est voulu** (option A de l'étape 0) :
le dragon compte seize gestes, donc le prochain stade s'éloigne — « Encore N
compétences avant le stade suivant » grandit, et le premier stade demande trois
gestes au lieu de deux. Le stade déjà atteint ne redescend jamais.

## Les décisions

- **« Geste » est le nom nouveau de « compétence », pas un remplacement.**
  Aucun renommage dans le code ni dans la progression : `competences`,
  `etatCompetence`, `LIBELLES_COMPETENCES` restent. Le registre reprend les
  codes tels quels.
- **Les données sont des modules ES** qui n'exportent qu'un objet littéral :
  le serveur et les tests importent déjà les gabarits en Node.
- **`graphe.js` est la seule porte vers le registre.** Les autres modules ne
  lisent pas `gestes.js` directement : ils demandent au graphe.
- **La migration est pure et idempotente** ; elle ne recalcule pas le stade de
  la créature (c'est `mettreAJourStade`, qui ne redescend jamais).
- **Le catalogue compte 16 gestes dès cette tranche** (option A de l'étape 0).
- **Le serveur change peu** : la réinitialisation apprend la version 2, les
  codes se valident contre le registre.

## `client/donnees/gestes.js`

```js
export const GESTES = {
  DIST: {
    nom: 'la distributivité',          // = LIBELLES_COMPETENCES.DIST, vérifié par test
    tache: 'Développer k(ax + b)',
    famille: 'algebre',
    annee_maths: '4e',
    prerequis: [],
    modeles: [],
    gabarits_nus: ['N1_DIST_DEV', 'N1_SIGNE_DEV'],   // = les GABARITS qui le citent, vérifié par test
    gabarits_habilles: [],
    erreurs: { DIST_PARTIELLE: 'distributivité incomplète', SIGNE_MANGE: '…' },  // ⊂ LIBELLES_ERREURS
  },
  …
  G_ISOLER_CARRE: {
    nom: 'isoler sous un carré',
    tache: 'Isoler une variable qui apparaît au carré, puis prendre la racine',
    famille: 'physique',
    annee_maths: '2nde',
    prerequis: ['G_PROD_QUOT', 'G_CARRE'],
    modeles: ['chute_libre'],
    gabarits_nus: [],          // étape 2
    gabarits_habilles: [],     // étape 2
    erreurs: { RACINE_OUBLIEE: '…', FACTEUR_2_OUBLIE: '…', RACINE_PARTIELLE: '…', QUOTIENT_INVERSE: '…', DEMI_MAL_PASSE: '…' },
  },
};
```

Les onze gestes d'algèbre dans l'ordre des niveaux ; `PRODUIT_NUL` porte
`modeles: ['chute_libre']` (bonus, §6.5 du brief). Les cinq gestes de physique
(`G_PROD_QUOT`, `G_CARRE`, `G_ISOLER_CARRE`, `G_AFFINE`, `G_UNITES`) avec les
prérequis et les erreurs du §5 du brief. Les messages d'erreur des gestes de
physique sont écrits pour l'élève (la table de l'étape 2 les reprendra) ; ceux
d'algèbre sont les libellés du parent, puisque les messages d'algèbre se
calculent par item.

## `client/js/graphe.js`

Importe `GESTES` et `GABARITS` (algèbre ; les gabarits de physique s'y
ajouteront à l'étape 2). Exporte :

| Fonction | Renvoie |
|---|---|
| `GESTES`, `CODES_GESTES` | le registre, et ses codes dans l'ordre du fichier |
| `gesteParCode(code)` | l'entrée, ou lève (un code inconnu est une faute de programme) |
| `gestesDuModele(idModele)` | les codes dont `modeles` contient l'id, dans l'ordre du registre |
| `modelesDuGeste(code)` | la liste `modeles` |
| `prerequisDe(code)` | les prérequis **transitifs**, sans doublon, sans le code lui-même |
| `gabaritsDuGeste(code)` | `{ nus: [gabarits], habilles: [gabarits] }` (les objets, pas les ids) |
| `TOUS_GABARITS`, `gabaritParId(id)` | la réunion des familles ; lève si inconnu |
| `competencesDuGabarit(id)` | les codes d'un gabarit, `[]` s'il est inconnu (remplace celle de `suivi.js`) |
| `verifierRegistre()` | la liste des incohérences (vide si tout va bien) : nom ≠ libellé, gabarit cité inexistant, prérequis inconnu, cycle de prérequis, gabarit dont une compétence n'est pas un geste, `gabarits_nus` d'un geste d'algèbre ≠ gabarits qui le citent, code d'erreur d'algèbre absent de `LIBELLES_ERREURS` |

`verifierRegistre` est appelée par les tests, pas à l'exécution : un registre
faux doit faire échouer `npm test`, pas planter l'élève.

## `client/js/migration.js`

`VERSION_PROGRESSION = 2` et `migrerProgression(p)` :

1. `p` nul ou sans forme de progression → rendu tel quel (c'est `estProgression` qui refuse) ;
2. `version` absente ou `1` → `2` ; `2` → on passe quand même les étapes 3 et 4 (idempotence, et un fichier retouché à la main se répare) ;
3. chaque tentative de `competences[*].tentatives` et chaque ligne de `historique` reçoit `forme: 'nue'` si elle n'en a pas ;
4. `physique ??= {}`, `routage_en_cours ??= null`, `niveauxOuverts ??= [1]`, `creature ??= { nom: null, stade: 0 }`, `defis ??= { records: {}, parties: [] }`, `sessions ??= []`.

Travaille **sur place** et renvoie l'objet (comme les autres fonctions du
projet qui touchent la progression). Rien n'est retiré, jamais.

Où elle s'applique : `stockage.lireLocal`, `stockage.lireServeur`,
`stockage.importer` ; `creerProgression` produit directement la version 2 ;
`parent.js` après la lecture d'une progression d'élève ; `interface.js` après
un `ConflitProgression` (la version du serveur peut venir d'une
réinitialisation). `estProgression` accepte `version` 1 ou 2.

## Les modules existants touchés

| Module | Changement |
|---|---|
| `adaptatif.js` | `creerProgression` en version 2 ; `enregistrerTentative` écrit `forme: item.habille ? 'habillee' : 'nue'` et, s'ils existent sur l'item, `modele` et `exercice`, dans la tentative et dans l'historique. |
| `creature.js` | `TOTAL_CATALOGUE` et `nombreMaitrisees` comptent `CODES_GESTES` (16). |
| `suivi.js` | `competencesDuGabarit` vient du graphe. |
| `stockage.js` | version 1 ou 2 ; migration à la lecture et à l'import. |
| `interface.js`, `parent.js` | migration après conflit / après lecture. |
| `serveur.js` | `reinitialiser` : `tout` reconstruit en version 2 (`physique: {}`, `routage_en_cours: null`) ; un code de compétence se valide contre `CODES_GESTES` ; le filtre d'historique passe par `competencesDuGabarit` du graphe. |
| `README.md` | chemin de lecture : `graphe.js` après `gabarits.js`, `migration.js` après `stockage.js`. |

## Les tests

- `test/graphe.test.js` : `verifierRegistre()` vide ; les onze codes d'algèbre
  présents avec leur libellé ; `gestesDuModele('chute_libre')` = les cinq de
  physique + `PRODUIT_NUL` ; `prerequisDe('G_ISOLER_CARRE')` =
  `['G_PROD_QUOT', 'G_CARRE']` ; un cycle artificiel est détecté ;
  `gabaritParId` lève sur un inconnu.
- `test/migration.test.js` : sur `test/fixtures/progression-v1-eleve.json`
  (Côme, anonymisé) et `…-parent.json` (Jérôme) : version 2, toutes les
  tentatives et lignes d'historique portent `forme: 'nue'`, **aucune clé
  d'origine perdue ni modifiée** (comparaison profonde après retrait des
  ajouts), stade inchangé après `mettreAJourStade` avec 16 gestes ;
  idempotence ; profil vierge ; progression sans `creature` ni `defis`.
- Tests existants adaptés : `creature` (16 au lieu de 11), `suivi` (total 16),
  `stockage` (la version 1 locale est migrée au chargement ; un import en
  version 2 passe), `serveur` (la réinitialisation rend la version 2 et
  accepte un code de geste).
- **Vérification à l'identique** : serveur de test sur un autre port et un
  autre dossier de données, compte d'essai dont la progression est la copie de
  `come.json`, captures Playwright de l'écran Jouer et de la Carte avant et
  après la tranche, aucune erreur de console, et le fichier réécrit par
  l'application relu en version 2 avec les mêmes compétences, le même
  historique, le même stade.

## Hors périmètre

Les gabarits des gestes de physique, `formules.js`, l'écran Gestes, l'accueil
(étape 2 et suivantes). Le bonus de poids par modèle (étape 6).
