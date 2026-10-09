# Exerciseur de calcul algébrique — conception

> Écrite le 09/10/2026, après cadrage avec Jérôme. Elle fixe l'architecture de
> l'application entière et détaille la **tranche 1**, celle qui s'arrête au test
> sur téléphone. Les tranches suivantes auront chacune leur conception courte,
> qui s'appuiera sur celle-ci. Le découpage en tâches vient ensuite, dans un plan
> séparé.
>
> Brief d'origine : `docs/brief-exerciseur-algebre.md`. Il reste la référence
> pédagogique ; cette conception ne le répète pas, elle le traduit en structure.

## Ce qu'on construit

Un exerciseur de développement et de factorisation pour un élève de 2nde, qui
s'y connecte depuis son téléphone avec un identifiant et un mot de passe. Son
père, professeur de mathématiques et administrateur du serveur, a un second
compte pour suivre la progression et jouer les défis hebdomadaires.

Tout le jeu vit dans le navigateur. Le serveur ne fait que trois choses :
reconnaître un compte, rendre sa progression, l'enregistrer. Aucune IA à
l'exécution, aucune ressource externe, aucune télémétrie.

## Décisions de cadrage

Prises le 09/10/2026 :

- **Application séparée** de dev-aide : nouveau dépôt `/opt/algebre`, propre
  conteneur Docker, propre routeur Traefik, propre authentification. Dev-aide
  n'est pas touché.
- **Sous-domaine** `algebre.etabl-ia.fr`. Le nom affiché de l'application
  (`NOM_APP`) est choisi par l'élève ; d'ici là, un nom provisoire.
- **Serveur en Node et Express**, une centaine de lignes, pas de base de données.
- **Comptes** dans `data/comptes.json`, hors dépôt, mots de passe hachés, rôle
  `eleve` ou `parent`, gérés par un script en ligne de commande. Pas de
  réinitialisation par courriel : le parent change le mot de passe avec le script.
- **Données** dans `data/`, monté en volume Docker. Un fichier JSON de progression
  par compte, suivi par git ; un script de sauvegarde datée en complément.
- **Tranche 1 = socle déployé + jeu minimal.** L'ordre du brief (serveur en
  étape 9) est réaménagé : la connexion existe dès la première version jouable,
  parce que l'élève teste sur son téléphone, donc en ligne.
- **Frontière client / serveur** : client complet, serveur coffre-fort. Le
  serveur ne génère ni ne corrige aucun exercice. Le défi hebdomadaire se fera
  avec une graine fournie par le serveur et un tirage reproductible côté client.

## Ce que l'hôte offre

Inspecté le 09/10/2026, sans rien modifier : Node 20 et Python 3.10 ; Docker
avec Traefik et Let's Encrypt sur le réseau externe `traefik-public` ; pas de
nginx ni d'Apache ; fail2ban actif. Dev-aide y tourne déjà sur ce modèle, et son
`docker-compose.yml` sert de gabarit.

---

## 1. Arborescence et modules

Un dépôt `/opt/algebre`, tout en modules ES (`import` / `export`), lus tels
quels par le navigateur et par Node (`"type": "module"` dans `package.json`).
Pas de bundler, pas de transformation : le fichier qu'on lit est celui qui
s'exécute.

```
algebre/
  README.md               rôle de chaque dossier, chemin de lecture conseillé
  package.json            express, cookie-session, bcryptjs ; tests avec node:test
  serveur.js              connexion, progression : une centaine de lignes
  outils/compte.js        créer un compte, changer un mot de passe
  outils/sauvegarde.sh    copie datée de data/
  client/
    connexion.html        identifiant + mot de passe
    index.html            la page de jeu
    style.css             mobile d'abord, clair et sombre
    js/hasard.js          générateur aléatoire à graine
    js/moteur.js          polynômes, formes factorisées, affichage HTML
    js/gabarits.js        les gabarits des niveaux, tirage des coefficients
    js/erreurs.js         diagnostic : comparer la réponse aux erreurs connues
    js/adaptatif.js       CONFIG, fenêtre glissante, maîtrise, déblocage, tirage
    js/stockage.js        progression : serveur si joignable, localStorage en cache
    js/trous.js           le composant de saisie : trous, signes, boutons de forme
    js/interface.js       la page : écrans, boucle de jeu, carte, réglages
  test/                   un fichier de tests par module
  data/                   volume Docker : comptes.json (ignoré), progression/
  Dockerfile, docker-compose.yml, .env.example, .gitignore
  docs/                   le brief, les conceptions, les plans
```

**Dépendances entre modules**, du bas vers le haut : `hasard` ← `moteur` ←
`gabarits` ← `erreurs` ← `adaptatif` ← `interface`, `stockage` ← `interface`,
et `trous` (qui ne lit que `moteur` et `gabarits`) ← `interface`.
Un module n'importe que ceux d'en dessous. Rien dans `client/js` n'importe le
serveur, et le serveur n'importe rien de `client/js`.

**Règle d'écriture** (règle 1 du brief) : chaque fichier commence par un bloc
qui dit son rôle et sa place dans la lecture ; chaque fonction a un en-tête
(ce qu'elle fait, pourquoi, ce qu'elle reçoit, ce qu'elle renvoie) ; les choix
de structure sont expliqués là où ils sont faits. Noms en français, comme dans
dev-aide.

## 2. Le générateur aléatoire à graine

`hasard.js` expose `creerHasard(graine)` qui renvoie un objet `{ entier(min, max),
choisir(liste), entierSauf(min, max, exclus) }`. Un algorithme simple et
documenté (mulberry32) : trente lignes. Deux appels avec la même graine
donnent la même suite, ce qui sert aux tests (cent tirages reproductibles) et,
plus tard, au défi hebdomadaire (même série pour les deux comptes). Sans
graine, il en tire une de `Math.random()`.

## 3. Le moteur symbolique

**Représentation.** Un polynôme est un objet `{ monôme: coefficient entier }`.
Les monômes sont des clés fixes : `x2`, `xy`, `y2`, `x`, `y`, `1`. Un
coefficient nul est absent de l'objet : c'est la **forme canonique**, et deux
polynômes sont égaux quand ils ont les mêmes clés avec les mêmes valeurs. Un
objet plutôt qu'un tableau de coefficients, parce que la seconde lettre du
niveau 4 entre alors sans cas particulier.

**Opérations** : `ajouter`, `soustraire`, `multiplier`, `multiplierParEntier`,
`carre`, `egal`, `estNul`. `multiplier` lève une erreur si le degré total
dépasse 2 : aucun gabarit n'en a besoin, et une erreur franche vaut mieux qu'un
résultat silencieusement tronqué.

**Formes factorisées.** Une forme est une liste de facteurs, chacun
`{ base: polynôme | entier, exposant: 1 | 2 }`. `developper(forme)` renvoie le
polynôme. Les formes connues de l'interface sont nommées par un identifiant :

| Identifiant | Lecture             | Trous                          |
|-------------|---------------------|--------------------------------|
| `k`         | `k(ax + b)`         | k, a, b                        |
| `x`         | `x(ax + b)`         | a, b                           |
| `kx`        | `kx(ax + b)`        | k, a, b                        |
| `carre`     | `(ax + b)²`         | a, b                           |
| `produit`   | `(ax + b)(cx + d)`  | a, b, c, d                     |
| `diff`      | `(ax + b)(cx − d)`  | a, b, c, d                     |

La forme `x(…)` s'ajoute aux cinq du brief pour que `ax² + bx` se saisisse
sans trou `k` (un trou vide vaut 0, pas 1). La forme `diff` a quatre trous :
l'élève écrit les deux parenthèses, seul le signe est imposé.

Avec une seconde lettre, les trous de `b` et `d` portent `y` : la forme
déclare, pour chaque trou, le monôme qu'il multiplie.

**Affichage.** `versHtml(polynôme)` produit par exemple `3x<sup>2</sup> − 5x + 2`
: ordre fixe des monômes (`x2`, `xy`, `y2`, `x`, `y`, `1`), `1x` devient `x`,
`−1x` devient `−x`, `+ −3` devient `− 3`, signe moins typographique (U+2212),
zéro omis, polynôme nul affiché `0`. `versHtml(forme)` affiche une forme :
`−2(3x − 4)`, `(2x + 3)<sup>2</sup>`, `(x + 3)(x − 3)`. Un facteur entier `−1`
s'affiche comme un simple signe : `−(3x − 4)`.

**Vérifier une factorisation.** La réponse de l'élève est une forme remplie de
coefficients. On la développe et on compare au polynôme attendu. Puis on vérifie
qu'elle est **réellement factorisée** : un facteur entier vaut autre chose que
0, 1 et −1, ou la forme contient au moins deux facteurs non constants. Ainsi
`2(3x + 4)` et `−2(−3x − 4)` sont tous deux justes pour `6x + 8`, mais
`1(6x + 8)` ne l'est pas. `estFactorisee(forme)` porte cette règle.

## 4. Gabarits, items, diagnostic

**Un gabarit** déclare :

```js
{
  id: 'N1_DIST_DEV',          // unique, stable, sert de clé dans l'historique
  niveau: 1,
  sens: 'developper',         // ou 'factoriser'
  competences: ['DIST', 'SIGNE'],
  forme: null,                // pour 'factoriser' : l'identifiant de la forme attendue
  structure: ['x', '1'],      // pour 'developper' : les monômes à remplir
  tirer(hasard, options)      → coefficients ; options.palier pour le niveau 4
  construire(coefficients)    → { enonce, attendu }
  erreursConnues(item)        → [ { reponse, code, message } ]
  correction(item)            → [ lignes HTML du calcul détaillé ]
}
```

`tirer` reçoit en `options` ce que l'engin décide (le palier du niveau 4), et
`construire` ne dépend que des coefficients. Les deux sont séparés pour qu'un item se **rejoue** : l'historique
et le défi hebdomadaire ne stockent que `{ gabarit, coefficients }`, et
`construire` refait le reste.

**Un item** est `{ gabarit, coefficients, enonce, attendu, mode }`. `enonce` et
`attendu` sont un polynôme ou une forme selon le sens. En tranche 1, `mode`
vaut toujours `trous`.

**Les gabarits de la tranche 1**, un par sens et par cas du brief :

- Niveau 1 : `N1_DIST_DEV` pour `k(ax + b)`, et `N1_SIGNE_DEV` pour `−(ax − b)`
  et `−k(ax − b)`, le sous-gabarit du signe mangé. Les deux en factorisation
  sont couverts par le niveau 3.
- Niveau 2 : `N2_DOUBLE_DEV` pour `(ax + b)(cx + d)`.
- Niveau 3 : `N3_FACT_K` pour `kax + kb`, `N3_FACT_X` pour `ax² + bx`,
  `N3_FACT_KX` pour `kax² + kbx`.
- Niveau 4 : pour chaque identité, un gabarit de développement et un de
  factorisation (`N4_CARRE_PLUS_DEV`, `N4_CARRE_PLUS_FACT`, et de même pour
  `CARRE_MOINS` et `DIFF`). Chacun porte un **palier** tiré selon l'état de la
  compétence : `a = x`, puis `a = 2x` ou `3x`, puis une seconde lettre
  (`b = y`, `2y`, `3y`). Le palier fait partie des coefficients.

Les plages, exclusions, compétences et codes d'erreur sont ceux du brief, §3.

**Le diagnostic** (`erreurs.js`) : `diagnostiquer(item, reponse)` reçoit la
réponse sous la même nature que l'attendu (polynôme ou forme remplie). Il
renvoie `{ juste: true }` ou `{ juste: false, code, message, correction }`.
L'ordre des vérifications, précisé le 09/10 en écrivant le plan :

- **développement** : égal à l'attendu → juste ; sinon la première erreur
  connue égale → son code ; sinon `CALCUL`.
- **factorisation** : on assemble la forme et on la développe. Si elle redonne
  l'énoncé **et** qu'elle est factorisée (`estFactorisee`) → juste, **quelle que
  soit la forme choisie** (une factorisation juste est juste). Si elle redonne
  l'énoncé sans être factorisée → `FACT_INCOMPLETE`. Sinon la première erreur
  connue de même forme dont le développement est égal → son code. Sinon, si la
  forme choisie n'est pas celle attendue → `RECO_FORME`, message qui nomme la
  bonne forme. Sinon `CALCUL`.

Dans tous les cas faux, `correction(item)` accompagne le message.

Une erreur connue est enregistrée sous forme canonique du polynôme qu'elle
produit, pour que la comparaison soit la même qu'en étape 3.

**Validation des tables d'erreurs** : un test tire cent items par gabarit avec
une graine fixe, vérifie que les coefficients respectent les plages, fabrique
chaque réponse fausse et vérifie que le diagnostic la nomme. Il vérifie aussi
qu'**aucune réponse fausse ne coïncide avec la juste** : c'est la raison des
exclusions dans les plages, et le test les fait respecter.

## 5. Serveur et comptes

**Dépendances** : express, cookie-session, bcryptjs. La session est un cookie
signé avec `SESSION_SECRET` portant `{ identifiant, role }` : aucun magasin de
sessions, les connexions survivent aux redémarrages du conteneur. Cookie
`HttpOnly`, `Secure` en production, `SameSite=Strict`, durée 30 jours prolongée
à chaque visite. `SameSite=Strict` suffit contre les requêtes forgées depuis un
autre site.

**Ordre de montage**, qui est la sécurité même du serveur (comme dans dev-aide) :

1. Routes publiques : `GET /connexion` (la page), `GET /style.css`,
   `POST /api/connexion` `{ identifiant, motDePasse }`, `POST /api/deconnexion`.
   Un échec attend une demi-seconde avant de répondre 401 et s'écrit dans le
   journal avec l'adresse source.
2. La garde : sans session, 401 en JSON sur `/api/*`, redirection vers
   `/connexion` ailleurs.
3. Derrière la garde : `client/` en statique ; `GET /api/compte` →
   `{ identifiant, role, nomAppProvisoire }` ; `GET /api/progression` → le fichier du
   compte, ou `{}` s'il n'existe pas ; `PUT /api/progression` → l'écrit.

**Écriture atomique** : fichier temporaire dans le même dossier, puis
renommage. Corps JSON limité à un mégaoctet. Le serveur ne regarde pas le
contenu : il ne connaît pas la structure de la progression, et c'est voulu.

**Réservé aux tranches suivantes**, à monter derrière la garde :
`GET /api/defi/semaine`, `POST /api/defi/resultat`,
`GET /api/parent/progression/:identifiant` filtrée sur le rôle `parent`.

**Comptes** : `data/comptes.json`, ignoré par git, de la forme
`[{ "identifiant", "hachage", "role" }]`, **relu à chaque tentative de
connexion** pour que le script agisse sans redémarrage. Le script
`outils/compte.js` offre : `creer <identifiant> <eleve|parent>`,
`mot-de-passe <identifiant>`, `lister`. Le mot de passe est demandé au clavier
sans écho, haché avec bcrypt (coût 10). En production :
`docker compose exec algebre node outils/compte.js creer <identifiant> eleve`.

## 6. Progression et stockage

**Un seul objet JSON** par compte, lisible à l'œil :

```js
{
  version: 1,
  modifieLe: '2026-10-09T15:00:00.000Z',
  nomApp: null,                       // choisi par l'élève, null tant que non choisi
  serie: 0,
  competences: {
    DIST: { tentatives: [ { juste, code, temps, mode, date } ] }   // 10 au plus
  },
  historique: [ { gabarit, coefficients, juste, code, temps, date } ],  // 200 au plus
  sessions: [ { date, nbItems, nbJustes, suggestion } ]
}
```

La fenêtre glissante vit dans `competences.<CODE>.tentatives`. L'historique
sert à l'espacement des gabarits et des coefficients, et plus tard à la page
parent. Le `temps` est en millisecondes, mesuré en silence.

**`stockage.js`** expose `charger()` et `enregistrer(progression)` :

- `charger()` demande `GET /api/progression` ; en cas d'échec réseau, il lit le
  localStorage. Si les deux existent, le plus récent par `modifieLe` gagne.
- `enregistrer` met `modifieLe` à jour, écrit d'abord le localStorage, puis
  envoie `PUT /api/progression`. En cas d'échec, l'envoi est marqué en attente
  dans le localStorage et retenté à l'enregistrement suivant et à l'événement
  `online`.
- `exporter()` et `importer(fichier)` pour les boutons des réglages.

Aucune détection de serveur : la page est toujours servie par lui, le mode
hors ligne ne couvre que les coupures.

**Règle de conflit entre appareils**, ajoutée le 09/10 après relecture de la
tranche 1 : la copie locale est rangée sous une clé **par compte**, effacée à
la déconnexion. Chaque `PUT` annonce dans l'en-tête `X-Progression-Base` le
`modifieLe` de la version qu'il a lue ; si le fichier du serveur a changé
entre-temps (autre appareil, onglet resté ouvert, chargement raté), le serveur
répond **409** avec sa version, que la page reprend en repartant sur un
nouvel item. Les envois sont sérialisés côté client. Au pire une réponse est
perdue, jamais ce qui est sur le serveur. C'est le seul champ de la
progression que le serveur regarde.

## 7. Engin adaptatif, première version

`adaptatif.js` ouvre sur l'objet `CONFIG`, commenté ligne à ligne :

```js
export const CONFIG = {
  TAILLE_FENETRE: 10,          // tentatives gardées par compétence
  SEUIL_MAITRISE: 8,           // réussites sur la fenêtre pour être maîtrisée
  FENETRE_SANS_ERREUR: 5,      // dernières tentatives sans erreur nommée
  POIDS_PLANCHER: 0.1,         // ajouté à (1 − taux) pour qu'aucune compétence ne tombe à 0
  POIDS_RAPPEL: 0.1,           // poids d'une compétence maîtrisée
  ITEMS_PAR_SESSION: 10,
  ESPACEMENT_GABARIT: 5,       // pas le même gabarit dans les N derniers items
  ESPACEMENT_COEFFICIENTS: 20, // pas les mêmes coefficients dans les N derniers
};
```

**Fonctions livrées en tranche 1** :

- `etatCompetence(progression, code)` → `{ taux, maitrisee, nbTentatives }`.
  Une compétence sans tentative a un taux de 0 et n'est pas maîtrisée.
- `niveauxDebloques(progression)` → liste des niveaux ouverts : le niveau 1
  toujours, le niveau n+1 quand toutes les compétences du niveau n sont
  maîtrisées. Un niveau débloqué ne se reverrouille jamais, même si une
  compétence redescend : le brief interdit toute perte. Pour cela, la liste
  des niveaux ouverts est **mémorisée dans la progression** (`niveauxOuverts`)
  et ne fait que grandir.
- `choisirItem(progression, hasard)` → tire une compétence parmi les niveaux
  débloqués avec le poids `(1 − taux) + POIDS_PLANCHER`, ou `POIDS_RAPPEL` si
  maîtrisée ; puis un gabarit portant cette compétence, en écartant ceux des
  `ESPACEMENT_GABARIT` derniers items ; puis des coefficients absents des
  `ESPACEMENT_COEFFICIENTS` derniers. Pour le niveau 4, le palier est choisi
  selon le taux de la compétence.
- `enregistrerTentative(progression, item, diagnostic, temps)` → met à jour les
  tentatives de chaque compétence de l'item, l'historique et la série.
- `bilanSession(progression, tentativesDeLaSession)` → une phrase et une
  suggestion unique, la compétence au taux le plus bas sur la session.

**Attendu des tranches suivantes** : le poids de rappel qui croît avec le
temps sans pratique, et le choix du mode de saisie selon l'état de la
compétence. Les deux sont des ajouts dans ce module, sans changement de
structure.

## 8. Interface à trous

**Une page, trois écrans** commutés sans rechargement : le jeu, la carte de
progression, les réglages (nom de l'application, export, import, déconnexion).
Mobile d'abord, gouttière de 16 px, pas de défilement horizontal, expressions
grandes, thème clair et sombre par `prefers-color-scheme`, aucune police
externe, aucune horloge.

**Au premier lancement**, si `nomApp` est nul, la page affiche le nom provisoire
rendu par `/api/compte` et demande à l'élève de
nommer l'application avant le premier exercice. Le nom est stocké dans la
progression.

**Un trou** est un couple : un bouton qui bascule le signe entre `+` et `−`, et
un champ `inputmode="numeric"` pour la valeur absolue. Le clavier numérique
d'iPhone n'a pas de touche moins ; le bouton de signe règle le problème sur
tous les téléphones. Un trou vide vaut zéro, mais la validation exige qu'au
moins un trou soit rempli. Sur ordinateur, taper `-` dans le champ bascule
aussi le signe. La touche Entrée passe au trou suivant, et valide sur le
dernier : un passage automatique casserait la saisie des nombres à deux
chiffres.

**Développement** : la page lit `structure` du gabarit et affiche
`[ ]x² + [ ]x + [ ]`, `[ ]x + [ ]`, ou `[ ]x² + [ ]xy + [ ]y²`.
**Factorisation** : des boutons de forme d'abord (`k(…)`, `kx(…)`, `(…)²`,
`(…)(…)`, `(… + …)(… − …)`), puis les trous de la forme choisie.

**Après validation** : si juste, la série monte, un effet discret salue les
paliers 5, 10 et 20. Si faux, l'exercice se fige, le message nommé s'affiche
avec la correction ligne à ligne, la série revient à zéro. Dans les deux cas un
bouton « Suivant ». Le temps de réponse est mesuré entre l'affichage et la
validation, jamais affiché. Au dixième item, le bilan et la suggestion, puis
« Encore une série ? ».

**La carte** liste les niveaux et leurs compétences avec trois états :
verrouillé, en cours avec le taux sur la fenêtre, maîtrisé. Les noms des
compétences sont écrits pour un élève (« le signe devant la parenthèse », pas
`SIGNE`), dans une table de libellés de `gabarits.js`.

**Accessibilité de base** : contrastes suffisants, focus visible, boutons de
forme et trous atteignables au clavier, messages d'erreur dans une zone
`aria-live`.

## 9. Tests et vérification visuelle

`node:test` et `node:assert`, lancés par `npm test`. Un fichier par module :

- `moteur` : opérations, forme canonique, égalité, affichage (chaque règle
  typographique a son cas), `estFactorisee`.
- `gabarits` : cent tirages par gabarit avec graine fixe ; plages et exclusions
  respectées ; chaque erreur connue reconnue par le diagnostic ; aucune réponse
  fausse égale à la juste ; `construire(tirer())` rejouable.
- `erreurs` : l'ordre des vérifications, `RECO_FORME`, `CALCUL`.
- `adaptatif` : maîtrise selon le seuil, déblocage et non-reverrouillage,
  espacement, tirage pondéré sur une graine fixe.
- `stockage` : avec un `fetch` et un `localStorage` factices ; le plus récent
  gagne ; envoi en attente puis retenté.
- `serveur` : démarré sur un port libre et attaqué avec `fetch` ; connexion
  réussie et échouée, garde sur page et sur API, lecture et écriture de
  progression, écriture atomique, `comptes.json` relu sans redémarrage.

L'interface n'a pas de test unitaire en tranche 1. Avant d'annoncer un écran,
on le regarde dans le Chromium présent sur la machine, en largeur téléphone et
en thème sombre.

## 10. Déploiement et sauvegarde

**Image** `node:20-alpine`, sans outils de compilation : bcryptjs est en
JavaScript pur. `docker-compose.yml` reprend celui de dev-aide : réseau
`traefik-public`, règle `Host(algebre.etabl-ia.fr)`, résolveur Let's Encrypt,
redirection HTTP vers HTTPS, volume `./data`. `.env` porte `SESSION_SECRET` et
`NOM_APP_PROVISOIRE` ; `.env.example` les documente.

**À faire par Jérôme avant le premier démarrage** : l'enregistrement DNS
d'`algebre.etabl-ia.fr` vers le serveur, sans quoi Let's Encrypt ne délivre pas
de certificat.

**Sauvegarde** : `data/comptes.json` est ignoré par git ; `data/progression/`
est suivi, et Jérôme commite quand il veut. `outils/sauvegarde.sh` copie
`data/` dans `sauvegardes/<date>/` ; le README montre la ligne de cron à poser
sur l'hôte.

## 11. Les tranches

1. **Socle déployé + jeu minimal** (cette conception) : dépôt, hasard, moteur,
   gabarits des niveaux 1 à 4, diagnostic, engin première version, stockage,
   serveur et comptes, interface à trous, déploiement. **Arrêt** : test sur
   téléphone par l'élève, retour avant toute suite.
2. Tuiles et chasse l'erreur, choix du mode par l'engin, rappel espacé.
3. Créature SVG et ses stades.
4. Gabarits des niveaux 5, 6 et bonus.
5. Mode défi (monstre ou nuage).
6. Page parent et défi hebdomadaire.

Chaque tranche a sa conception courte, qui ne reprend que ce qu'elle change.

## Ce qui est hors de cette conception

- Tout mode de saisie autre que les trous.
- La créature, le mode défi, la page parent, le défi hebdomadaire : prévus,
  nommés, pas conçus.
- Un script de concaténation en un seul fichier HTML distribuable : le brief le
  propose « si la simplicité le permet » ; avec des modules ES, il demande une
  réécriture des imports. À reconsidérer quand le jeu sera complet.
- Toute réutilisation de l'authentification de dev-aide : décision prise de
  séparer les deux applications.
