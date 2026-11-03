# Étape 0 — Inventaire de l'existant et proposition de généralisation

> Écrit le 03/11/2026, après lecture de tout le dépôt, pour le brief
> `prompt_claude_code_chute_libre.md` (§3). Rien n'a été modifié : ce document
> est un état des lieux et une proposition. **Arrêt obligatoire : Jérôme valide
> ou corrige avant l'étape 1.** Les questions à trancher sont en §7.
>
> Référence au moment de l'écriture : `main` à `12cf914`, 84 commits,
> `npm test` → 289 tests, 289 réussis.

## 1. Arborescence et rôle réel de chaque fichier

Le dépôt est plus petit que ce que le premier brief laissait imaginer : 18
modules clients, un serveur, deux outils. Aucun fichier de données pédagogiques
n'existe aujourd'hui : **tout le contenu est dans `gabarits.js`**, en code.

### `client/` — le jeu, servi tel quel par Express

| Fichier | Lignes | Rôle réel |
|---|---|---|
| `index.html` | 140 | La page de jeu : quatre écrans (`jeu`, `carte`, `reglages`, `defi`) commutés par `hidden`, trois dialogues (`<dialog>`) pour les noms et l'évolution. Charge `js/interface.js` en module ES. |
| `connexion.html` | — | Formulaire identifiant / mot de passe, `fetch('/api/connexion')`. |
| `style.css` | 264 | Variables CSS (clair / sombre par `prefers-color-scheme`), `[hidden] { display: none !important }`, mobile d'abord, aucune police externe. Les trous, formes, tuiles, propositions et le dragon y ont leurs classes. |
| `js/hasard.js` | 70 | Générateur mulberry32 à graine : `entier`, `entierSauf`, `choisir`. Rejouable (tests, défi). |
| `js/moteur.js` | 259 | Polynômes de degré ≤ 2 en `x` (et `y`) : objet `{ x2, xy, y2, x, y, 1 }` sans zéros ; `ajouter`, `multiplier`, `carre`, `egal`, `contenu` ; formes factorisées (tableau de `{ base, exposant }`), `developper`, `estFactorisee` ; `versHtml` avec le moins `−`. **Tout en entiers.** |
| `js/gabarits.js` | 1 037 | Les 20 gabarits des 7 niveaux, `LIBELLES_COMPETENCES` (11), `LIBELLES_ERREURS` (24), `NIVEAUX`, `FORMES` (les formes de factorisation à trous), `construireItem`, `tirerItem`. Le contenu pédagogique vit ici. |
| `js/natures.js` | 143 | Registre `NATURES` : par `sens` d'item (`developper`, `factoriser`, `resoudre`, `canonique`), comment ramener une réponse à un polynôme, l'afficher, la « décaler » (bouche-trous). `cleReponse`, `reponseJuste`. |
| `js/erreurs.js` | 101 | `diagnostiquer(item, reponse)` → `{ juste }` ou `{ juste: false, code, message, correction }`. Règles de la factorisation, puis règle unique par le registre. |
| `js/distracteurs.js` | 107 | `candidatsFaux(item)` : la table d'erreurs, puis les « formes voisines » (facteur partiel, autre identité, « aucune »). |
| `js/trous.js` | 306 | Saisie à trous : un trou = bouton de signe + champ `inputmode="numeric"` (3 chiffres max). Quatre rendus : développement (structure imposée), factorisation (boutons de forme puis trous du motif), solutions, canonique. |
| `js/tuiles.js` | 222 | Tuiles : termes ou facteurs justes + distracteurs, pose/dépose, degré ≤ 2. |
| `js/chasse.js` | 142 | Chasse l'erreur : quatre propositions, trois fausses nommées par le juge, bouche-trous par `decaler`. |
| `js/adaptatif.js` | 310 | `CONFIG` (tous les réglages), `etatCompetence`, `niveauxDebloques`, `poidsCompetence` (rappel espacé), `choisirMode`, `choisirItem`, `enregistrerTentative`, `bilanSession`, `creerProgression`. |
| `js/creature.js` | 215 | Le dragon : stades (parts du catalogue), `mettreAJourStade` (jamais en arrière), `prochainSeuil`, dessin SVG par stade. |
| `js/saisie.js` | 106 | Ce que mode calme et défi partagent : consignes par mode × nature, `rendreSaisie` (dispatch par `item.mode` puis `item.sens`), `rendreRetour`, `figerSaisie`. |
| `js/defi.js` | 406 | Le mode défi : règles pures, scène SVG, cycle avec échéance absolue ; `defisDe`, `enregistrerDefi`. |
| `js/suivi.js` | 145 | Calculs de la page parent : bilan par compétence, erreurs par code, médiane, courbe SVG, résumé. |
| `js/devoirs.js` | 86 | Avancement d'un devoir, compté dans l'historique par gabarit et dates. |
| `js/stockage.js` | 189 | `creerStockage` : localStorage d'abord, serveur ensuite, file d'envoi, base `modifieLe`, `ConflitProgression` (409), export / import. **`estProgression` exige `version === 1`.** |
| `js/interface.js` | 506 | La page de jeu : état, boucle (item → saisie → juge → enregistre → sauvegarde), Carte, devoirs, défi, réglages, démarrage, dialogues. |
| `js/parent.js` | 253 | La page parent : onglets par enfant, suivi, devoirs, réinitialisation, par `/api/parent/*`. |

### Le reste du dépôt

| Chemin | Rôle |
|---|---|
| `prive/parent.html` | La page parent, hors du dossier servi : seul le rôle `parent` la reçoit. |
| `serveur.js` (326 l.) | Express 5 + cookie-session + bcryptjs. Connexion, garde, progression, devoirs, réinitialisation, page parent. Importe `client/js/gabarits.js` (données pures) pour valider devoirs et réinitialisations. |
| `outils/compte.js`, `outils/sauvegarde.sh` | Comptes (créer, mot de passe, lister) ; copie de `data/`. |
| `data/comptes.json` (hors git), `data/progression/<id>.json`, `data/devoirs/<id>.json` | Comptes hachés ; une progression par compte ; les devoirs par élève. `data/progression/` est suivable par git (le README le propose) mais `come.json` et `jerome.json` sont **sur le disque, non commités**. |
| `test/*.test.js` (18 fichiers) | `node --test`, un fichier par module. |
| `docs/` | Brief, `documentation-plateforme.md` (journal), `superpowers/specs` et `plans` (une conception et un plan par tranche, plus un registre d'exécution). |
| `Dockerfile`, `docker-compose.yml`, `.env` | `node:20-alpine`, volume `./data`, Traefik, `SESSION_SECRET`. |

Trois absences à noter par rapport au brief :
- **Pas de script de concaténation « en un seul HTML »** (§13.10 du brief) : l'application est servie par Express, module par module. « Hors ligne une fois chargée » ne tient que par le cache du navigateur, sans service worker.
- **Pas de dossier `client/donnees/`** : le contenu pédagogique est du code.
- **Pas d'écran d'accueil** : la page s'ouvre directement sur l'écran Jouer.

## 2. Comment c'est fait

### 2.1 Une compétence

Une compétence est **une chaîne, en majuscules** : `DIST`, `SIGNE`, `DOUBLE`,
`FACT_COMMUN`, `IR_CARRE_PLUS`, `IR_CARRE_MOINS`, `IR_DIFF`, `RECO`, `COMPOSE`,
`PRODUIT_NUL`, `CANONIQUE`. Elle existe en trois endroits :

1. `LIBELLES_COMPETENCES[code]` dans `gabarits.js` : le libellé pour l'élève
   (« la distributivité »). C'est **la liste de référence** : `creature.js` compte
   ses clés (`TOTAL_CATALOGUE = 11`), le serveur s'en sert pour valider une
   réinitialisation.
2. `gabarit.competences` : chaque gabarit en entraîne une ou deux (ordre : la
   principale d'abord).
3. `NIVEAUX[i].competences` : les niveaux les groupent ; c'est par les niveaux
   que l'engin tire (il ne connaît pas une compétence hors niveau).

Dans la progression, elle est la clé de `competences[code].tentatives`. Il
n'existe aucun objet « compétence » : seulement un code, et ce qui y fait
référence.

### 2.2 Un gabarit

Un objet avec ces membres (voir `N1_DIST_DEV` pour le plus simple) :

```js
{
  id: 'N4_CARRE_PLUS_DEV',   // sert de clé partout (historique, devoirs, suivi)
  niveau: 4,
  sens: 'developper',         // la NATURE de la réponse : developper | factoriser | resoudre | canonique
  competences: ['IR_CARRE_PLUS'],
  formes: ['carre', 'diff', 'aucune'],   // facultatif : les boutons de forme offerts (factorisation)
  modes: ['trous', 'chasse'],            // facultatif : les modes de saisie admis
  tirer(hasard, options) → coefficients, // entiers, avec les exclusions (jamais 0, 1…)
  construire(coefficients) → { enonce, attendu, structure, forme, second, enonceHtml? },
  erreursConnues(item) → [{ reponse, code, message }],   // LA TABLE D'ERREURS, calculée par item
  correction(item) → ['ligne HTML', 'ligne HTML'],
}
```

Un **item** est `construireItem(id, coefficients)` : le gabarit + ses
coefficients + ce que `construire` renvoie + `formes`, `modes`, `mode`.
L'historique ne garde que `gabarit` et `coefficients` : un item est rejouable.

`structure` (développement) est la liste des monômes à remplir
(`['x2', 'x', '1']`) ; `forme` (factorisation) est la forme attendue ;
`second` vaut `'1'` ou `'y'` (seconde lettre).

### 2.3 La table d'erreurs

Elle n'est pas écrite à la main : **`erreursConnues(item)` la calcule** à partir
des coefficients tirés. Chaque entrée est une réponse fausse complète (un
polynôme, ou `{ forme, coefficients }`), un `code` (clé de `LIBELLES_ERREURS`),
un `message` en français avec les nombres de l'item. Exemple pour `k(ax + b)` :
`SIGNE_MANGE` → `polynome({ x: k·a, 1: −k·b })`.

Le diagnostic (`erreurs.js`) :
1. ramène la réponse de l'élève et l'attendu à un **polynôme** par
   `NATURES[sens].versPolynome` ;
2. égaux → juste ;
3. sinon, **la première entrée de la table** dont le polynôme coïncide donne
   son code et son message (l'ordre de la table est donc une décision :
   `SIGNE_MANGE` avant `DIST_PARTIELLE`) ;
4. sinon `CALCUL` (générique, qui ne compte pas comme « erreur nommée » pour la
   maîtrise).

La factorisation a ses règles avant : « aucune identité », forme qui redonne
l'énoncé mais incomplète (`FACT_INCOMPLETE`), mauvaise forme (`RECO_FORME`).
Les gabarits veillent à ce qu'aucune erreur ne coïncide avec la réponse juste
(tirages avec exclusion). Les tests vérifient chaque erreur sur 100 tirages.

### 2.4 La saisie à trous : une forme et ses trous

Une **forme** de factorisation (`FORMES` dans `gabarits.js`) :

```js
k: {
  libelle: 'k(…)',                                   // le bouton
  trous: ['k', 'a', 'b'],                            // les noms des coefficients
  motif: ['$k', '(', '$a', 'x', ' + ', '$b', 'S', ')'],  // jetons : $nom = trou, S = second monôme, ² = exposant, ( ) = groupe insécable
  assembler: (c, second) => [facteur(c.k), lineaire(c.a, c.b, second)],  // la forme (facteurs) qu'on développe pour juger
}
```

`trous.js` rend le motif jeton par jeton ; un **trou** est un `<span>` avec un
bouton de signe (`+` / `−`) et un `<input inputmode="numeric">` limité à trois
chiffres ; sa valeur est un entier ou `null` (vide). `lire()` renvoie
`{ forme, coefficients }` (vides → 0), ou `null` si rien n'est saisi. Le
développement n'a pas de forme à choisir : `structure` impose les monômes.

**C'est exactement la mécanique dont la physique a besoin** (« choisir la forme
`t = √(□·z/□)` puis remplir ») : il manque seulement deux jetons, la racine et
la fraction.

## 3. Le JSON de progression (version 1)

Le même objet dans `localStorage` (clé `algebre.progression.<identifiant>`) et
sur le serveur (`data/progression/<identifiant>.json`, indenté). Exemple réel,
abrégé et anonymisé (`jerome.json`, 29/10/2026) :

```json
{
  "version": 1,
  "modifieLe": "2026-10-29T09:35:00.660Z",
  "nomApp": "…",
  "serie": 8,
  "competences": {
    "DIST": { "tentatives": [
      { "juste": true, "code": null, "temps": 12292, "mode": "tuiles", "date": "2026-10-11T15:45:23.174Z" },
      { "juste": false, "code": "SIGNE_MANGE", "temps": 20410, "mode": "trous", "date": "2026-10-13T05:33:05.175Z" }
    ] },
    "SIGNE": { "tentatives": [ "…10 au plus" ] }
  },
  "historique": [
    { "gabarit": "N1_DIST_DEV", "coefficients": { "k": -4, "a": 6, "b": -1 }, "juste": true, "code": null, "temps": 15132, "date": "2026-10-11T14:51:16.317Z" }
  ],
  "sessions": [ { "date": "2026-10-11T14:52:51.190Z", "nbItems": 10, "nbJustes": 8, "suggestion": "DIST" } ],
  "niveauxOuverts": [1, 2, 3, 4],
  "creature": { "nom": "…", "stade": 3 },
  "defis": {
    "records": { "3": { "justes": 8, "date": "2026-10-13T12:32:33.631Z" } },
    "parties": [ { "niveau": 3, "justes": 5, "items": 5, "duree": 68660, "date": "2026-10-13T12:06:32.994Z" } ]
  }
}
```

| Champ | Qui l'écrit | Règles |
|---|---|---|
| `version` | `creerProgression` | Toujours `1`. `stockage.estProgression` **refuse tout autre** (lu comme vide). |
| `modifieLe` | `stockage.enregistrer` | ISO. La seule chose que le serveur compare (`X-Progression-Base`). |
| `nomApp`, `serie` | interface | Nom choisi ; réponses justes d'affilée. |
| `competences[code].tentatives` | `enregistrerTentative` | **Fenêtre glissante de 10** (`TAILLE_FENETRE`) par compétence ; une tentative = `{ juste, code, temps, mode, date }`. Un item à deux compétences est poussé dans les deux fenêtres. |
| `historique` | idem | 200 derniers items (`TAILLE_HISTORIQUE`) : `{ gabarit, coefficients, juste, code, temps, date }`. Base des devoirs, du suivi, de l'espacement. |
| `sessions` | `afficherBilan` | Une ligne par série de 10 finie. |
| `niveauxOuverts` | `niveauxDebloques` | Créé paresseusement (`??= [1]`) ; jamais retiré. |
| `creature` | `mettreAJourStade` | `{ nom, stade }` ; stade = max(mémorisé, calculé) : jamais en arrière. Créé s'il manque. |
| `defis` | `enregistrerDefi` | `records[niveau]`, `parties` (50 max). Créé s'il manque. |

Autres clés locales : `algebre.envoiEnAttente`, `algebre.modeForce`,
`algebre.devoirs.<id>`, `algebre.dernierCompte`. Les champs `niveauxOuverts`,
`creature`, `defis` ont tous été **ajoutés après coup sans migration** : les
modules les créent s'ils manquent. C'est la tradition du projet, et elle
suffit… tant que `version` ne change pas.

## 4. Les clés de `CONFIG` (`adaptatif.js`, en tête)

| Clé | Valeur | Rôle |
|---|---|---|
| `TAILLE_FENETRE` | 10 | Tentatives gardées par compétence. |
| `SEUIL_MAITRISE` | 8 | Réussites sur la fenêtre pleine pour « maîtrisée ». |
| `FENETRE_SANS_ERREUR` | 5 | Dernières tentatives sans erreur nommée pour « maîtrisée ». |
| `POIDS_PLANCHER` | 0.1 | Ajouté à (1 − taux) : aucune compétence à poids nul. |
| `POIDS_RAPPEL` | 0.1 | Poids d'une compétence maîtrisée. |
| `ITEMS_PAR_SESSION` | 10 | Longueur d'une série. |
| `ESPACEMENT_GABARIT` | 5 | Pas le même gabarit dans les N derniers items. |
| `ESPACEMENT_COEFFICIENTS` | 20 | Pas les mêmes coefficients dans les N derniers. |
| `TAILLE_HISTORIQUE` | 200 | Items gardés. |
| `PALIER_2_DES`, `PALIER_3_DES` | 0.5, 0.8 | Taux ouvrant `a = 2x, 3x`, puis la seconde lettre (niveau 4). |
| `TUILES_DISTRACTEURS_MAX` | 4 | Distracteurs dans un jeu de tuiles. |
| `CHASSE_MIN_ERREURS_NOMMEES` | 2 | Erreurs nommées distinctes pour proposer la chasse. |
| `MODE_MIN_TENTATIVES` | 3 | En dessous, toujours les trous. |
| `MODE_TUILES_DES`, `MODE_CHASSE_DES` | 0.5, 0.8 | Taux ouvrant tuiles, puis chasse. |
| `RAPPEL_JOURS`, `RAPPEL_PAR_PALIER`, `RAPPEL_MAX` | 3, 0.1, 0.5 | Rappel espacé : +0.1 de poids par tranche de 3 jours sans pratique, plafonné. |
| `STADES_CREATURE` | `[0, .15, .4, .65, .85, 1]` | Part du catalogue maîtrisée pour chaque stade. |
| `DEFI_DISTANCE`, `DEFI_SECONDES_PAR_PAS`, `DEFI_ACCELERATION`, `DEFI_PLANCHER_SECONDES`, `DEFI_PARTIES_MAX` | 6, 8, 0.93, 1.5, 50 | Le défi. |

`CONFIG` est **plat, en MAJUSCULES_SOULIGNÉES**. Le brief écrit
`CONFIG.routage.part_habillee` : je propose de rester dans la convention en
place (`ROUTAGE_PART_HABILLEE`, voir §6.5).

## 5. Les routes du serveur, et ce qu'il fait de la progression

| Route | Garde | Ce qu'elle fait |
|---|---|---|
| `GET /connexion`, `GET /style.css` | public | La page de connexion et sa feuille. |
| `POST /api/connexion` | public | bcrypt, pose `{ identifiant, role }` dans le cookie signé (1 h glissante). Échec : 500 ms d'attente, ligne de journal. |
| `POST /api/deconnexion` | public | Efface la session. |
| *(la garde)* | — | Sans session : 401 JSON sur `/api/*`, sinon redirection vers `/connexion`. |
| `GET /parent`, `/parent.html` | parent | `prive/parent.html` ; un élève est renvoyé au jeu. |
| `GET /api/parent/eleves` | parent | Les comptes de rôle élève. |
| `GET /api/parent/progression/:eleve` | parent | Le fichier tel quel. |
| `GET/POST /api/parent/devoirs/:eleve`, `PUT/DELETE …/:id` | parent | Devoirs : validés contre `NIVEAUX` et les compétences des niveaux. |
| `POST /api/parent/reinitialiser/:eleve` | parent | Une compétence (fenêtre + items de ses gabarits) ou tout. **Reconstruit un objet `version: 1`** en gardant nom, dragon, défis, niveaux ouverts. |
| `GET /api/devoirs` | session | Les devoirs de l'élève connecté. |
| `GET /api/compte` | session | `{ identifiant, role, nomAppProvisoire }`. |
| `GET /api/progression` | session | Le fichier tel quel (`{}` s'il n'existe pas). |
| `PUT /api/progression` | session | Refuse si `X-Progression-Base ≠ modifieLe` du fichier (409 + la version du serveur) ; sinon écrit atomiquement. |
| `express.static(client/)` | session | Tout le jeu. |

**Verdict sur l'opacité** : le serveur traite la progression comme opaque dans
`GET` et `PUT` : il ne regarde que `modifieLe`. Mais **deux endroits connaissent
la structure** :
- `reinitialiser` avec `tout: true` reconstruit l'objet champ par champ
  (`version: 1`, `competences`, `historique`, `sessions`, `niveauxOuverts`,
  `creature`, `defis`) : **un champ nouveau (`physique`, `routage_en_cours`)
  serait perdu, et la version retomberait à 1** ;
- `reinitialiser` d'une compétence valide le code contre
  `LIBELLES_COMPETENCES` et filtre l'historique par `GABARITS` : les nouveaux
  gestes et gabarits doivent lui être connus.

L'étape 9 du brief (« serveur : seulement si… ») est donc **nécessaire, mais
petite** : une dizaine de lignes dans `reinitialiser`, et des imports qui
pointent vers le registre élargi.

## 6. Proposition de généralisation

### 6.1 Le principe : « geste » est le nom nouveau de « compétence », pas un remplacement

Le code manipule déjà la bonne unité : une chaîne-code, une fenêtre glissante
par code, des gabarits qui pointent vers des codes. Un geste du brief *est* une
compétence au sens du code. Je propose donc :

- **Aucun renommage dans le code ni dans la progression.** La clé reste
  `competences`, les fonctions restent `etatCompetence`, `poidsCompetence`…
  Renommer 150 occurrences ne rendrait rien plus clair et mettrait la
  progression en risque pour zéro gain. Le mot « geste » apparaît dans les
  **nouveaux** modules et à l'écran, dans les nouveaux écrans.
- **Un registre de données, `client/donnees/gestes.js`**, devient la liste de
  référence des codes : les 11 compétences d'algèbre y entrent **avec leur code
  actuel**, `famille: 'algebre'`, leurs gabarits actuels en `gabarits_nus`,
  `modeles: []` (sauf `PRODUIT_NUL` → `['chute_libre']`). Les cinq gestes de la
  chute libre s'y ajoutent. `LIBELLES_COMPETENCES` reste dans `gabarits.js` et
  un test vérifie que les deux disent la même chose (le jour où l'on veut, on
  fait dériver l'un de l'autre).

Résultat pour l'élève : **rien ne change** sur les écrans d'algèbre. La Carte
lit toujours `NIVEAUX`, l'engin tire toujours dans les niveaux ouverts, la
progression existante se lit telle quelle.

### 6.2 Les données : des modules ES, pas du JSON par `fetch`

Le brief propose `gestes.json` chargé par `fetch`, ou des fichiers `.js` posant
`window.DONNEES_GESTES`. Ni l'un ni l'autre ne convient ici : l'application est
en **modules ES** (`type: module`), **le serveur et les tests importent
`gabarits.js` en Node**, où `fetch` d'un fichier local et `window` n'existent
pas. La forme qui marche partout est un module qui n'exporte qu'un objet :

```js
// client/donnees/gestes.js — rien que des données
export const GESTES = { G_ISOLER_CARRE: { nom: '…', famille: 'physique', … }, … };
```

Même chose pour `client/donnees/chute_libre.js`, `planetes.js`, `unites.js`.
Un professeur les modifie comme un JSON (ce sont des objets littéraux, pas du
programme). Les `gabarits_nus` et `gabarits_habilles` y sont des **identifiants**
de gabarits, qui restent du code (ils ont des fonctions : `tirer`,
`erreursConnues`), dans des fichiers séparés par famille (§6.4).

### 6.3 Deux colonnes

| Devient générique (travaille sur des gestes, quels qu'ils soient) | Reste propre à l'algèbre |
|---|---|
| `hasard.js` — inchangé. | `moteur.js` — les polynômes. La physique n'en a pas besoin : ses « formes » se comparent par identité de forme et de coefficients, puis numériquement. |
| `adaptatif.js` — `etatCompetence`, `poidsCompetence`, `enregistrerTentative`, `choisirMode`, `bilanSession` ne regardent que des codes : **inchangés** dans leur logique. Ajouts : la tentative porte `forme` (nue / habillée) et, s'il y a lieu, `modele`, `exercice` ; un bonus de poids par modèle ; une fonction `choisirItemPourGeste(progression, code, hasard, options)` pour l'atelier filtré (routage), qui tire parmi les gabarits nus et habillés du geste au lieu de passer par les niveaux. `choisirItem` (par niveaux) reste tel quel pour l'algèbre et le défi. | `gabarits.js` — les 20 gabarits, `FORMES`, `NIVEAUX`, `LIBELLES_*`. Il est **renommé par rien** : il devient *un* fichier de gabarits parmi d'autres (`gabarits-physique.js`, voir §6.4), et le registre les réunit. |
| `natures.js` — le registre est fait pour ça (« ajouter une nature de réponse, c'est ajouter une entrée ici »). Il faut le **généraliser d'un cran** : aujourd'hui chaque nature se définit par `versPolynome` ; les natures physiques (`isoler`, `calculer`, `unite`, `affine`) n'ont pas de polynôme. Proposition : une nature expose `cle(item, r)` (clé de dédoublonnage), `html`, `decaler`, et une optionnelle `juger(item, r, table)` ; `diagnostiquer` délègue à `juger` quand elle existe, sinon applique la règle polynomiale actuelle. `cleReponse` passe par `cle`. Les quatre natures existantes gardent `versPolynome` et gagnent `cle` dérivée de lui : **aucun changement de comportement**, les 289 tests le prouvent. | `distracteurs.js` — les formes voisines sont des notions d'algèbre (facteur partiel, autre identité). Les gestes physiques n'auront que leur table (le brief le prévoit : erreurs de forme et `erreurs_numeriques`). |
| `erreurs.js` — `diagnostiquer` : la branche factorisation reste ; la règle unique devient « `juger` de la nature si elle existe, sinon polynôme ». | `tuiles.js` — termes et facteurs : algèbre seulement, au moins au début (le brief dit « tuiles disponibles pour les formes nues » : je propose de l'écarter de l'étape 2 et d'y revenir si le besoin apparaît, voir §7). |
| `chasse.js` — ne connaît les natures que par le registre : **fonctionne pour une nature physique dès qu'elle a `cle`, `html`, `decaler`**, et que le juge nomme ses fausses. C'est la « chasse : quatre isolations, une juste » du brief, sans nouveau code. | `defi.js` — le défi reste algèbre (brief §10). |
| `trous.js` — `creerTrou`, `brancherEntree`, `lireTous`, le choix de forme par boutons : réutilisés. **Deux jetons de motif nouveaux**, `√(` … `)` et une fraction `{ num: [...], den: [...] }`, rendus par `formules.js`. Un trou physique accepte un décimal (`inputmode="decimal"`, virgule ou point) quand le gabarit le dit ; sinon il reste entier. | La Carte de progression (par `NIVEAUX`) : algèbre. Une colonne « physique » s'y ajoute (brief §10), construite depuis `chute_libre.js`. |
| `saisie.js` — `CONSIGNES` et `MESSAGES_VIDE` gagnent les natures physiques ; `rendreSaisie` dispatche vers les rendus de `formules.js` / `physique.js` pour `isoler`, `calculer`, `unite`, `affine`. | `devoirs.js` — par niveaux : les exercices de physique sont hors devoir (brief : « version ultérieure »). |
| `creature.js` — compte les clés du registre : `TOTAL_CATALOGUE` passe de 11 à 16. `mettreAJourStade` garantit déjà que le stade ne redescend pas. L'attribut visuel du premier modèle s'ajoute dans le dessin. | — |
| `stockage.js` — `estProgression` accepte `version` 1 **ou** 2 ; `charger` et `importer` passent par `migrerProgression`. | — |
| `suivi.js` — `competencesDuGabarit` cherche dans le registre réuni ; bilan par forme nue / habillée (brief §12). | — |
| `interface.js` — gagne l'accueil (deux portes, une entrée Gestes, la reprise d'un routage) et la navigation vers les écrans physique et atelier. Le cœur de la boucle (item → saisie → juge → enregistre) est **réutilisé tel quel** par l'atelier d'un geste : un item physique a la même forme qu'un item d'algèbre (`gabarit`, `competences`, `coefficients`, `mode`, `sens`, `attendu`). | — |
| `serveur.js` — `reinitialiser` apprend la version 2 (garde `physique`, remet `routage_en_cours` à `null`) et valide les codes contre le registre. Le reste ne bouge pas. | — |

### 6.4 Les nouveaux fichiers (noms alignés sur l'existant : un mot, en français)

| Fichier | Rôle |
|---|---|
| `client/donnees/gestes.js` | Le registre des nœuds « geste » (§4.1 du brief), algèbre et physique. |
| `client/donnees/chute_libre.js` | Le modèle : fiche, lois, exercices (§4.3, §6). |
| `client/donnees/planetes.js`, `unites.js` | Les `g` des planètes ; les conversions et l'homogénéité. |
| `client/js/gabarits-physique.js` | Les gabarits nus et habillés des cinq gestes (§5), même moule que `gabarits.js` : `tirer`, `construire`, `erreursConnues`, `correction`, plus `formes` (la bonne et les distracteurs, chacune avec son code) et `erreurs_numeriques`. |
| `client/js/graphe.js` | Réunit `GABARITS` + gabarits physiques et le registre : `gestesDuModele`, `modelesDuGeste`, `prerequis`, `gabaritParId` étendu. **Premier fichier du nouveau chemin de lecture.** |
| `client/js/formules.js` | Rendu HTML/CSS des racines, fractions, exposants, et des motifs à trous qui les contiennent. Formatage des nombres (virgule française, chiffres significatifs). |
| `client/js/physique.js` | Le déroulé d'un exercice en étapes (lecture / geste), le diagnostic d'une étape, la session physique. |
| `client/js/routage.js` | La machine à états du détour : entrée, critère de retour, retour, reprise après fermeture. Pure, testée. |
| `client/js/fiche.js` | L'affichage de la fiche du modèle et son ouverture ciblée (une loi, les unités). |
| `client/js/migration.js` | `migrerProgression(ancienne)` → version 2. Testée sur `come.json` et `jerome.json`. |
| `test/*.test.js` | Un fichier par nouveau module ; `gabarits-physique.test.js` vérifie chaque erreur sur 100 tirages, comme pour l'algèbre. |

Les modules nouveaux se lisent dans l'ordre `graphe → formules →
gabarits-physique → physique → routage → fiche → migration`.

### 6.5 Les réglages nouveaux, dans `CONFIG`, convention en place

`G_TERRE: 9.8`, `G_OPTION: 9.81`, `PHYSIQUE_TOLERANCE: 0.02`,
`PHYSIQUE_CHIFFRES_SIGNIFICATIFS: 2`, `EXERCICES_PHYSIQUE_PAR_SESSION: 4`,
`ROUTAGE_PART_HABILLEE: 0.6`, `ROUTAGE_REUSSITES_POUR_RETOUR: 3`,
`ROUTAGE_MAX_ITEMS: 8`, `POIDS_PAR_MODELE: 0.1`.

### 6.6 La migration vers la version 2

`migrerProgression(p)`, pure, idempotente (migrer deux fois = migrer une fois) :

1. `version` absente ou `1` → `2` ; sinon rendu tel quel.
2. Chaque tentative de `competences[*].tentatives` et chaque ligne de
   `historique` reçoit `forme: 'nue'` si le champ manque.
3. `physique ??= {}` ; `routage_en_cours ??= null`.
4. `creature`, `defis`, `niveauxOuverts` : créés s'ils manquent, comme les
   modules le font déjà.
5. Le stade de la créature n'est **pas recalculé** par la migration : c'est
   `mettreAJourStade` qui le fait au chargement, et il ne descend jamais. Avec
   un catalogue de 16, un stade calculé plus bas qu'avant est possible (Côme
   est au stade 3 avec 7 maîtrisées : 7/16 donnerait 2) ; le stade mémorisé
   gagne. Le test le vérifie sur son fichier réel.

Où elle s'applique : `stockage.charger` (local et serveur, avant la comparaison
des `modifieLe`), `stockage.importer`, et `parent.js` après
`GET /api/parent/progression/:eleve` (le parent lit des fichiers que personne
n'a migrés). Le serveur ne migre rien : il stocke ce qu'il reçoit.

Les profils réels pour le test sont **sur le disque du serveur** (non commités) :
`data/progression/come.json` (13/10) et `jerome.json` (29/10). Ils seront copiés dans `test/fixtures/`
avec `nomApp` et `creature.nom` remplacés. Un profil vierge
(`creerProgression()`) est le second cas.

### 6.7 Ce qui me paraît risqué, et comment on le traite

- **La saisie d'une racine sur téléphone** (brief : « le point le plus risqué
  ergonomiquement ») : la forme `t = √(□·z / □)` se rend en CSS (barre
  supérieure, fraction empilée) avec les trous de `trous.js` dedans ; à vérifier
  à 390 px avant l'arrêt de l'étape 2, avec captures lues.
- **Les décimaux** : le projet est « tout en entiers ». La physique en a besoin
  à l'étape « calculer » seulement. Proposition : les trous des formes restent
  **entiers** (les coefficients 2, 1, ½ se saisissent comme `2` et `1` ; la
  forme porte le ½ dans son dessin) ; le champ « calculer » est un champ à
  part, décimal, comparé avec tolérance dans `physique.js`. Le moteur ne voit
  jamais un flottant.
- **La créature ralentit pour un élève qui ne fait que de l'algèbre** : 16
  gestes au lieu de 11 pour les mêmes parts. C'est l'intention du brief
  (« l'écart se rattrape avec les nouveaux gestes »), mais c'est une décision à
  confirmer (§7).
- **Le serveur** n'est pas tout à fait opaque (§5) : on le change peu, et on le
  teste (`serveur.test.js` a déjà la réinitialisation).

## 7. Questions ouvertes

Les six du brief (§14), avec ma recommandation, puis trois que la lecture a fait apparaître.

1. **Noms des modules et des clés.** Je propose les noms du brief, en un mot
   (`graphe`, `physique`, `routage`, `fiche`, `formules`, `migration`), les
   données en modules ES dans `client/donnees/` (§6.2), les gabarits
   physiques dans `gabarits-physique.js`, et les clés de `CONFIG` plates en
   majuscules (§6.5). **D'accord ?**
2. **« Compétence » ou « geste » ?** Garder `competences` partout dans le code
   et la progression ; « geste » à l'écran dans les nouveaux écrans (Gestes,
   Physique, atelier) ; les écrans d'algèbre ne changent pas un mot. **D'accord ?**
3. **`g` par défaut :** `9,8` (c'est la valeur du brief dans tous ses exemples,
   et les ordres de grandeur 5 / 20 / 45 m sont déjà arrondis), `9,81` en option
   dans les réglages. **D'accord ?**
4. **La fiche avant le premier exercice ?** Ma recommandation : la montrer **une
   fois**, à la première entrée dans Physique (lecture guidée de trente
   secondes, avec un bouton « C'est parti »), puis seulement sur échec de
   lecture et sur demande (bouton « Fiche » toujours visible pendant un
   exercice). **D'accord, ou seulement sur échec et demande ?**
5. **Export d'un profil réel :** pas nécessaire, `come.json` et `jerome.json`
   sont dans le dépôt. Si le téléphone de Côme a une copie locale plus récente
   que le 13/10 (il jouait peut-être avant la suppression du compte), c'est
   celle-là qui serait la plus intéressante : un export depuis Réglages, si
   le compte est recréé. **Sinon, je prends ces deux fichiers.**
6. **Un nom pour la section physique (`NOM_PHYSIQUE`) ?** Je recommande **non** :
   un seul nom d'application (celui que l'élève a choisi), et deux portes aux
   libellés fixes, « Algèbre » et « Physique ». Un second nom à choisir est une
   cérémonie de plus pour peu de sens.
7. **La créature compte-t-elle tous les gestes dès l'étape 1 ?** Dès que
   `gestes.js` existe, `TOTAL_CATALOGUE` vaut 16 et le stade suivant s'éloigne
   pour un élève qui ne fait que de l'algèbre. Option A : suivre le brief (tous
   les gestes, dès l'étape 1). Option B : ne compter les gestes de physique
   qu'à partir du moment où l'élève a ouvert la porte Physique une fois
   (champ `physique.ouvert_le`). Je recommande **A**, plus simple et conforme au
   brief, en le disant à Côme (« le dragon a de nouveaux gestes à apprendre »).
8. **Les tuiles pour les gestes physiques :** le brief les mentionne pour les
   formes nues. Elles exigent de décomposer une réponse en morceaux posables,
   ce qui a un sens pour un polynôme et peu pour `x = √(2y/k)`. Je propose de
   **ne pas les faire** pour les gestes physiques (trous et chasse seulement),
   et d'en reparler si un besoin apparaît. **D'accord ?**
9. **Le chemin double de `E2`** (par `v² = 2gz` ou par `t` puis `v = gt`) : le
   brief autorise de commencer par le chemin unique. Je propose le chemin
   unique à l'étape 3, le second chemin noté comme amélioration. **D'accord ?**

---

**Prochaine étape, après validation** : l'étape 1 du brief (registre des gestes,
`graphe.js`, `migration.js`, tests, et la preuve que l'algèbre fonctionne à
l'identique sur un profil réel et un profil vierge), selon la méthode habituelle :
conception courte, plan, TDD, relecture.
