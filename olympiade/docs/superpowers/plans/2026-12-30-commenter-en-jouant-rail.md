# Commenter en jouant — première tranche : le rail

> **Pour un bâtisseur :** SOUS-COMPÉTENCE REQUISE : `superpowers:subagent-driven-development`
> (recommandée) ou `superpowers:executing-plans` pour exécuter ce plan tâche par tâche. Les étapes
> sont des cases à cocher (`- [ ]`).

**But :** depuis n'importe quel écran du jeu, le compte de relecture ouvre une zone de commentaire
attachée à l'item affiché, écrit, envoie et reprend la partie ; Claude Code lit les fils en session
sur le serveur et y répond ; Jérôme voit ce qui a été fait, là où il l'avait écrit.

**Architecture :** deux modules purs partagés (`commun/items.js` pour nommer un item,
`commun/commentaires.js` pour la forme d'un commentaire et l'état d'un fil) ; côté serveur un droit
(`relecteur`), un fichier à part (`data/commentaires/<compte>.jsonl`) et deux routes qui répondent 404
à qui n'a pas le droit ; côté jeu un second transport, **recopié et non généralisé** à partir de
`depot.js`, et du mobilier (poignée, pastille, bandeau) qu'un interrupteur par appareil masque d'un
geste. Rien ne touche ni le journal de l'enfant, ni `depot.js`, ni `aLaFormeDUnFait`.

**Technique :** Node 20+, Express 5 (`olympiade/serveur.js`), essais `node --test` dans
`olympiade/test/` ; Svelte 5 en runes et essais `vitest` dans `jeu-physique/src/`, fichier d'essai à
côté de sa source ; modules purs ES, zéro dépendance côté navigateur.

**Conception :** `olympiade/docs/superpowers/specs/2026-12-29-commenter-en-jouant-design.md`
(validée par Jérôme le 30/12/2026). Maquettes :
https://claude.ai/artifact/PdVoLAS5W8kfyWcWiht4BG et
https://claude.ai/artifact/TKhN57Yz1Qf48kCyU9CTZC

**Périmètre :** ce plan ne couvre que **la première des trois tranches** que la conception ordonne
(§ 6.2) : le rail. **La preprod** (tranche d'infrastructure, § 6.2) et **la boucle courte** (§ 6.3)
viennent après, chacune avec son plan. Ne rien construire ici qui les anticipe.

## Contraintes générales

Reprises telles quelles de la conception (§ 3) et de `CLAUDE.md`. Elles valent pour **toutes** les
tâches.

- Un commentaire n'est **jamais** un fait du jeu : `aLaFormeDUnFait` n'est pas élargi, le journal de
  l'enfant n'est pas touché, `data/journal/` non plus.
- **`depot.js` n'est pas généralisé** : le second transport est écrit à part, sans rattachement
  d'appareil ni négociation de curseur.
- Texte d'un commentaire : **400 signes au plus**. Une ligne entière doit rester sous **1 000 signes**
  en JSON et **12 champs** (plafonds du serveur) ; `sur` tient en **80 signes**.
- **Sans le droit `relecteur` : rien.** Aucune poignée, aucune pastille, aucun bandeau, et les routes
  répondent **404, jamais 403** (comme les familles).
- **Aucun nom d'item n'est navigable** dans cette tranche : un nom désigne, il ne mène nulle part.
- Clés et identifiants : **on ajoute, on ne renomme jamais.**
- Tout outil qui écrit dans `data/` **honore `DATA`** (piège du 13/10, `olympiade/REPRISE.md`).
- **Mobile d'abord, 390 px**, clair et sombre ; touches ≥ 44 px ; zéro dépendance côté navigateur,
  aucune IA à l'exécution.
- Commentaires de code et documents **en français**, exhaustifs, en-tête de fichier et de fonction
  (Reçoit / Renvoie) : Jérôme lit le code pour apprendre.
- `npm test` vert **à la racine** (les trois suites) avant de pousser. Commits en français,
  `git commit -F` si le message porte des accents graves.
- Branche : `commenter-en-jouant`, à partir de `a635c56`.

## Points de vigilance

Les cinq entrées que la conception implique sans qu'aucune tâche ne les exerce d'elle-même. Chacune a
reçu son essai dans la tâche qui tient le code concerné.

1. **Le droit retiré pendant qu'une page est ouverte** — la route répond 404 au prochain envoi ; la
   page garde son commentaire dans la file sans le perdre ni réessayer sans fin, et se tait. (Tâche 5,
   puis tâche 8.)
2. **Le même commentaire déposé deux fois** (deux appareils, ou un envoi rejoué après une coupure) —
   l'identifiant reconnaît le doublon, le fichier ne grossit pas, la réponse le compte comme connu.
   (Tâche 4.)
3. **Un `repond_a` qui ne désigne rien**, ou deux lignes qui se répondent l'une l'autre — l'état du fil
   se calcule sans boucler et la ligne orpheline n'est pas perdue : elle apparaît comme son propre fil.
   (Tâche 2.)
4. **Un `sur` dont la clé n'est plus connue des titres** (une île retirée, une clé d'un commit plus
   récent) — le libellé rend la clé brute au lieu de vider la phrase, et la liste l'affiche quand même.
   (Tâche 1.)
5. **Le fichier plein** — les lignes neuves sont refusées, la réponse dit « plein », et la page du
   parent comme l'outil de session le disent à Jérôme au lieu de l'avaler en silence. (Tâche 4,
   affichage en tâches 6 et 7.)

---

### Tâche 1 : nommer un item (`commun/items.js`)

Le module le plus bas : aucune dépendance, aucun import. Il dit ce qu'est un nom d'item, et comment on
l'écrit en clair dans le bandeau. **Nommer n'est pas naviguer** (§ 5.2) : rien ici ne construit
d'adresse.

**Fichiers :**
- Créer : `commun/items.js`
- Essai : `commun/items.test.js`

**Interfaces :**
- Consomme : rien.
- Produit :
  - `SORTES_D_ITEM: string[]` — `['etape', 'carte', 'notion', 'figure', 'ecran']`, dans cet ordre.
  - `FORME_D_UN_NOM: RegExp` — `/^(etape|carte|notion|figure|ecran):[A-Za-z0-9_-]{1,64}$/`.
  - `ECRANS: Record<string, string>` — la liste de départ des noms d'écran, clé → titre en clair :
    `'ma-seance': 'Ma séance'`, `'atelier': "L'atelier"`, `'chasse': "La chasse à l'erreur"`,
    `'portes': 'Les portes'`, `'ocean': "L'océan"`, `'ocean-cartes': 'La planche des cartes'`,
    `'reviser': 'Réviser'`, `'film': 'Le film'`, `'aujourd-hui': 'Ma journée'`, `'exercice': 'Un exercice'`.
    Les autres s'ajoutent quand une tranche couvre leur écran.
  - `estUnNomDItem(valeur: unknown): boolean` — vrai pour une chaîne qui passe `FORME_D_UN_NOM` et ne
    dépasse pas 80 signes.
  - `sorteEtCle(nom: string): { sorte: string, cle: string } | null`.
  - `libelleDeLItem(nom: string, titres: object): string` — la phrase du bandeau, `titres` étant
    `TITRES_DU_JEU` (`commun/titres-du-jeu.js`, parties `etapes`, `cartes`, `iles`) et
    `NOMS_DES_SORTES` la table interne. Rend `"Étape · Le message codé"`,
    `"Figure · Le message codé"`, `"Carte de notion · <titre>"`, `"Notion · <titre>"`,
    `"Écran · Ma séance"`. **Clé inconnue : la clé brute remplace le titre** (`"Étape · parts3"`), et
    un nom qui n'est pas un nom d'item rend la chaîne reçue telle quelle.

- [ ] **Étape 1 : écrire les essais qui échouent**

```js
// commun/items.test.js
test('estUnNomDItem : les cinq sortes, et rien d’autre', …)
  assert.equal(estUnNomDItem('etape:ep1'), true);
  assert.equal(estUnNomDItem('figure:ep1'), true);
  assert.equal(estUnNomDItem('ecran:ma-seance'), true);
  assert.equal(estUnNomDItem('ile:parts'), false, 'une sorte non déclarée n’est pas un nom');
  assert.equal(estUnNomDItem('etape:'), false);
  assert.equal(estUnNomDItem('etape:ep 1'), false, 'pas d’espace dans une clé');
  assert.equal(estUnNomDItem(`etape:${'a'.repeat(80)}`), false, 'au-delà de 80 signes, « sur » déborde');
  assert.equal(estUnNomDItem(null), false);
  assert.equal(estUnNomDItem(3), false);

test('sorteEtCle : la sorte et la clé, séparées', …)
  assert.deepEqual(sorteEtCle('carte:distributivite'), { sorte: 'carte', cle: 'distributivite' });
  assert.equal(sorteEtCle('nimportequoi'), null);

test('libelleDeLItem : l’étape et la figure se distinguent en clair', …)
  const titres = { etapes: { ep1: 'Le message codé' }, cartes: {}, iles: {} };
  assert.equal(libelleDeLItem('etape:ep1', titres), 'Étape · Le message codé');
  assert.equal(libelleDeLItem('figure:ep1', titres), 'Figure · Le message codé');
  assert.equal(libelleDeLItem('ecran:ma-seance', titres), 'Écran · Ma séance');

test('libelleDeLItem : une clé inconnue rend la clé brute (vigilance 4)', …)
  assert.equal(libelleDeLItem('etape:parts3', { etapes: {}, cartes: {}, iles: {} }), 'Étape · parts3');
  assert.equal(libelleDeLItem('ecran:inconnu', { etapes: {}, cartes: {}, iles: {} }), 'Écran · inconnu');
  assert.equal(libelleDeLItem('pas-un-nom', { etapes: {}, cartes: {}, iles: {} }), 'pas-un-nom');
```

- [ ] **Étape 2 : lancer l'essai, vérifier qu'il échoue**

Lancer : `npm run test:commun`
Attendu : ÉCHEC, « Cannot find module … commun/items.js ».

- [ ] **Étape 3 : écrire `commun/items.js`**

Une table interne `NOMS_DES_SORTES` (sorte → `'Étape'`, `'Carte de notion'`, `'Notion'`, `'Figure'`,
`'Écran'`). `libelleDeLItem` cherche le titre dans `titres.etapes` pour `etape` **et pour `figure`**
(une figure se range par clé d'étape, § 5.2), dans `titres.cartes` pour `carte` et `notion`, dans
`ECRANS` pour `ecran`.

- [ ] **Étape 4 : lancer les essais, vérifier qu'ils passent**

Lancer : `npm run test:commun` — Attendu : SUCCÈS.

- [ ] **Étape 5 : commiter**

```bash
git add commun/items.js commun/items.test.js
git commit -m "feat(items): nommer un item du parcours, sans l'adresser"
```

---

### Tâche 2 : la forme d'un commentaire et la vie d'un fil (`commun/commentaires.js`)

Écrit sur le modèle de `commun/journal.js`, **sans rien lui emprunter** : son prédicat garde la porte
de ce qu'un appareil d'enfant écrit dans un journal d'enfant, et cette porte ne s'élargit pas (§ 5.3).

**Fichiers :**
- Créer : `commun/commentaires.js`
- Essai : `commun/commentaires.test.js`

**Interfaces :**
- Consomme : `estUnNomDItem` de `commun/items.js` (tâche 1).
- Produit :
  - Les cinq sortes, une constante chacune, comme `commun/journal.js` :
    `COMMENTAIRE = 'commentaire'`, `LU = 'lu'`, `CHANGE = 'change'`, `REGLE = 'regle'`,
    `TOUJOURS_PAS = 'toujours-pas'` ; `SORTES_D_UNE_LIGNE: string[]` les réunit dans cet ordre.
  - `ETIQUETTES: string[]` — `['ca-bloque', 'ambigu', 'il-manque', 'une-idee', 'c-est-bien']` ;
    `LIBELLES_DES_ETIQUETTES: Record<string,string>` — « Ça bloque », « Ambigu », « Il manque »,
    « Une idée », « C'est bien ».
  - `SIGNES_DU_TEXTE = 400`.
  - `aLaFormeDUnCommentaire(valeur: unknown): boolean` — les dix champs du § 5.3 : `id`, `quand`,
    `qui`, `appareil`, `sorte`, `sur`, `etiquette`, `texte`, `contexte`, `repond_a`. `sur` **n'est
    jamais null** et passe `estUnNomDItem` ; `etiquette` est l'une des cinq (ou `null` pour une ligne
    qui n'est pas un `commentaire`) ; `contexte` vaut `null` ou un objet de **deux champs au plus**,
    `gabarit` (chaîne) et `graine` (entier) ; `repond_a` vaut `null` ou un identifiant.
  - `etatDuFil(lignes: object[]): 'ouvert' | 'lu' | 'attend-jerome' | 'regle'` — calculé en rejouant
    les lignes du plus ancien au plus récent (`quand`), aucune vérité dupliquée : `commentaire` et
    `toujours-pas` → `'ouvert'`, `lu` → `'lu'`, `change` → `'attend-jerome'`, `regle` → `'regle'`.
    Une liste vide rend `'ouvert'`.
  - `filsDesLignes(lignes: object[]): Fil[]` où
    `Fil = { id, sur, etiquette, contexte, lignes, etat, depuis }` : les lignes groupées par fil
    (`repond_a` remontant jusqu'à la racine), du plus ancien au plus récent, `depuis` étant le `quand`
    de la dernière ligne du fil. **Une ligne dont le `repond_a` ne désigne rien fait son propre fil**
    (vigilance 3) ; une chaîne de `repond_a` qui boucle est coupée à la première répétition.

- [ ] **Étape 1 : écrire les essais qui échouent**

```js
// commun/commentaires.test.js
const LIGNE = { id: 'c1', quand: '2026-12-30T08:00:00.000Z', qui: 'test', appareil: 'a1',
  sorte: 'commentaire', sur: 'etape:ep1', etiquette: 'ambigu', texte: 'La consigne est ambiguë.',
  contexte: { gabarit: 'DOUBLE', graine: 1234 }, repond_a: null };

test('aLaFormeDUnCommentaire : la ligne de la conception passe', …)
  assert.equal(aLaFormeDUnCommentaire(LIGNE), true);
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, contexte: null }), true, 'hors exercice, pas de contexte');

test('aLaFormeDUnCommentaire : « sur » n’est jamais null, et c’est un nom d’item', …)
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, sur: null }), false);
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, sur: 'ile:parts' }), false);

test('aLaFormeDUnCommentaire : ce qui est refusé', …)
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, sorte: 'fait' }), false);
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, etiquette: 'urgent' }), false);
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, texte: 'a'.repeat(401) }), false);
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, contexte: { gabarit: 'D', graine: 1, de_trop: 1 } }), false);
  assert.equal(aLaFormeDUnCommentaire({ ...LIGNE, contexte: { gabarit: 'D', graine: 1.5 } }), false);
  assert.equal(aLaFormeDUnCommentaire(null), false);

test('etatDuFil : la dernière ligne, en rejouant par « quand »', …)
  // les quatre états, et l’ordre d’arrivée qui ne commande pas : une ligne plus ancienne
  // rangée après une plus récente ne change pas l’état.

test('filsDesLignes : un fil, son état et depuis quand il attend', …)

test('filsDesLignes : un repond_a orphelin fait son propre fil (vigilance 3)', …)
  const orpheline = { ...LIGNE, id: 'c9', sorte: 'regle', etiquette: null, repond_a: 'jamais-vu' };
  const fils = filsDesLignes([orpheline]);
  assert.equal(fils.length, 1);
  assert.equal(fils[0].id, 'c9');

test('filsDesLignes : deux lignes qui se répondent ne font pas boucler', …)
  const a = { ...LIGNE, id: 'a', repond_a: 'b' };
  const b = { ...LIGNE, id: 'b', repond_a: 'a' };
  assert.doesNotThrow(() => filsDesLignes([a, b]));
```

- [ ] **Étape 2 : lancer l'essai, vérifier qu'il échoue**

Lancer : `npm run test:commun` — Attendu : ÉCHEC, module introuvable.

- [ ] **Étape 3 : écrire `commun/commentaires.js`**

La remontée des `repond_a` tient un `Set` des identifiants déjà vus : dès qu'un identifiant revient,
la chaîne s'arrête là et la ligne fait son propre fil. C'est le seul algorithme que la signature ne
détermine pas.

- [ ] **Étape 4 : lancer les essais, vérifier qu'ils passent**

Lancer : `npm run test:commun` — Attendu : SUCCÈS.

- [ ] **Étape 5 : commiter**

```bash
git add commun/commentaires.js commun/commentaires.test.js
git commit -m "feat(commentaires): la forme d'un commentaire, et la vie d'un fil"
```

---

### Tâche 3 : le droit de relecture (`outils/relecture.js` et `compte.js`)

Un axe différent de celui des familles, donc **un module pur à part** (§ 5.1) : ni une fonction de
plus dans `familles.js`, ni une déduction depuis le rôle.

**Fichiers :**
- Créer : `olympiade/outils/relecture.js`
- Modifier : `olympiade/outils/compte.js` (la commande `relecteur`, et `lister` qui le dit — voir
  `famille` et `super-admin`, lignes 343-365, pour le moule)
- Essai : `olympiade/test/relecture.test.js`

**Interfaces :**
- Consomme : rien (pur, comme `familles.js`).
- Produit :
  - `estRelecteur(compte: object | null | undefined): boolean` — vrai pour le seul `relecteur === true`.
  - `changerRelecteur(comptes: object[], identifiant: string, oui: boolean): object[]` — une NOUVELLE
    liste ; `oui` pose `relecteur: true`, sinon **la clé est retirée** (une seule façon d'écrire « ce
    compte est ordinaire », comme `changerSuperAdmin`). Lève si le compte est inconnu. **Un élève a le
    droit d'y prétendre** : la relecture se fait en jouant (§ 5.1).

- [ ] **Étape 1 : écrire les essais qui échouent**

```js
// olympiade/test/relecture.test.js
test('estRelecteur : vrai pour le seul « relecteur: true »', …)
  assert.equal(estRelecteur({ relecteur: true }), true);
  assert.equal(estRelecteur({ relecteur: 'oui' }), false);
  assert.equal(estRelecteur({ relecteur: 1 }), false);
  assert.equal(estRelecteur({}), false);
  assert.equal(estRelecteur(null), false);

test('changerRelecteur : un élève peut porter le droit', …)
  const apres = changerRelecteur([{ identifiant: 'test', role: 'eleve' }], 'test', true);
  assert.equal(estRelecteur(apres[0]), true);

test('changerRelecteur : retirer enlève la clé, il ne pose pas « false »', …)
  const apres = changerRelecteur([{ identifiant: 'test', role: 'eleve', relecteur: true }], 'test', false);
  assert.equal('relecteur' in apres[0], false);

test('changerRelecteur : la liste reçue ne bouge pas, un compte inconnu lève', …)
```

- [ ] **Étape 2 : lancer l'essai, vérifier qu'il échoue**

Lancer : `cd olympiade && node --test test/relecture.test.js`
Attendu : ÉCHEC, module introuvable.

- [ ] **Étape 3 : écrire `olympiade/outils/relecture.js`**

- [ ] **Étape 4 : lancer l'essai, vérifier qu'il passe**

Lancer : `cd olympiade && node --test test/relecture.test.js` — Attendu : SUCCÈS.

- [ ] **Étape 5 : ajouter la commande à `compte.js`**

`relecteur <identifiant> <oui|non>`, posée sur le moule de `famille` : elle lit les comptes, appelle
`changerRelecteur`, réécrit le fichier. `lister` ajoute une colonne qui dit `RELECTEUR` quand le droit
est posé, comme il dit la famille et le super admin. La ligne d'`Usage` (ligne 438) la nomme.

- [ ] **Étape 6 : essayer la commande sur des données jetables**

Lancer : `cd olympiade && node --test test/compte.test.js`
Attendu : SUCCÈS, l'essai neuf compris — `compte.js relecteur` pose puis retire le droit, et `lister`
l'écrit.

- [ ] **Étape 7 : commiter**

```bash
git add olympiade/outils/relecture.js olympiade/outils/compte.js olympiade/test/relecture.test.js olympiade/test/compte.test.js
git commit -m "feat(relecture): le droit de relecture, et sa commande"
```

---

### Tâche 4 : le fichier des commentaires (`outils/fichier-des-commentaires.js`)

Le pendant de `journal-du-jeu.js`, **bien plus simple** : ni rattachement d'appareil, ni négociation de
curseur (§ 5.4). On n'écrit qu'à la fin du fichier ; changer d'état, c'est ajouter une ligne (§ 5.5).

**Fichiers :**
- Créer : `olympiade/outils/fichier-des-commentaires.js`
- Essai : `olympiade/test/fichier-des-commentaires.test.js`

**Interfaces :**
- Consomme : `aLaFormeDUnCommentaire`, `filsDesLignes` de `commun/commentaires.js` (tâche 2).
- Produit :
  - `ENTETE_DES_COMMENTAIRES = 'X-Commentaires-Compte'`.
  - `LIGNES_PAR_ENVOI = 50`, `OCTETS_PAR_FICHIER = 2_000_000`, `SIGNES_PAR_LIGNE = 1000`,
    `CHAMPS_PAR_LIGNE = 12`.
  - `raisonDuRefus(valeur: unknown, compte: string): null | 'forme' | 'autre' | 'champs' | 'poids'` —
    même vocabulaire que `journal-du-jeu.js` ; `'autre'` quand `qui` n'est ni `null` ni le compte
    connecté.
  - `erreurDeLEnvoi(corps: unknown): null | string` — la forme `{ lignes: [...] }`, `LIGNES_PAR_ENVOI`
    au plus. **Pas de `depuis`** : il n'y a pas de curseur ici.
  - `lireLeFichier(texte: string): (object | null)[]` — une case par ligne, `null` pour une ligne
    abîmée, le rang conservé (comme `journal-du-jeu.js`).
  - `deposer(texte, lignes, compte, recu): { ajout, recus, connus, refuses, plein }` — `ajout` est le
    texte à écrire **à la fin** ; `qui` devient le compte connecté et `recu` l'heure d'arrivée ;
    un identifiant déjà dans le fichier est compté `connus` et **n'est pas réécrit**.
  - `tousLesFils(texte: string): { fils, lignes, illisibles, plein }` — ce que les routes et l'outil de
    session lisent, `fils` venant de `filsDesLignes`, les **fils ouverts d'abord** (état `'ouvert'` ou
    `'attend-jerome'`), puis les autres, chaque groupe du plus ancien au plus récent.

- [ ] **Étape 1 : écrire les essais qui échouent**

```js
// olympiade/test/fichier-des-commentaires.test.js
test('deposer : une ligne neuve s’ajoute à la fin, avec « qui » et « recu »', …)

test('le même commentaire deux fois : connu, le fichier ne grossit pas (vigilance 2)', …)
  const premier = deposer('', [LIGNE], 'test', RECU);
  const second = deposer(premier.ajout, [LIGNE], 'test', AUTRE_RECU);
  assert.equal(second.recus, 0);
  assert.equal(second.connus, 1);
  assert.equal(second.ajout, '');

test('deposer : une ligne refusée ne fait pas tomber les autres', …)

test('deposer : « qui » d’un autre compte est refusé (« autre »)', …)

test('le plus gros commentaire possible tient sous les plafonds (§ 5.3)', …)
  // 400 signes accentués, un contexte, les dix champs : la ligne JSON pèse moins de
  // SIGNES_PAR_LIGNE et compte au plus CHAMPS_PAR_LIGNE champs. Vérifié, pas supposé.
  const gros = { ...LIGNE, texte: 'é'.repeat(400), contexte: { gabarit: 'IR_CARRE_PLUS', graine: 2147483647 } };
  assert.equal(raisonDuRefus(gros, 'test'), null);

test('le fichier plein : les lignes neuves sont refusées et « plein » est vrai (vigilance 5)', …)

test('lireLeFichier : une ligne abîmée garde sa case', …)

test('tousLesFils : les fils ouverts d’abord', …)
```

- [ ] **Étape 2 : lancer l'essai, vérifier qu'il échoue**

Lancer : `cd olympiade && node --test test/fichier-des-commentaires.test.js`
Attendu : ÉCHEC, module introuvable.

- [ ] **Étape 3 : écrire `olympiade/outils/fichier-des-commentaires.js`**

Le compte des octets se fait avec `Buffer.byteLength(texte, 'utf8')` (« é » pèse deux octets), et la
place restante baisse ligne à ligne, comme dans `deposer` de `journal-du-jeu.js`. Un fichier qui ne
finit pas par un retour à la ligne est refermé avant qu'on ajoute.

- [ ] **Étape 4 : lancer les essais, vérifier qu'ils passent**

Lancer : `cd olympiade && node --test test/fichier-des-commentaires.test.js` — Attendu : SUCCÈS.

- [ ] **Étape 5 : commiter**

```bash
git add olympiade/outils/fichier-des-commentaires.js olympiade/test/fichier-des-commentaires.test.js
git commit -m "feat(commentaires): le fichier des commentaires, à part du journal"
```

---

### Tâche 5 : les routes, et les 404 (`serveur.js`)

Trois routes et un champ. La garde est la même partout : **404, jamais 403** (§ 5.4).

**Fichiers :**
- Modifier : `olympiade/serveur.js` — le dossier `data/commentaires/` et ses deux aides près des lignes
  230-232 (`cheminJournal`, `lireJournal` donnent le moule) ; `GET /api/compte` (ligne 1096) ; les
  routes neuves à la suite de `POST /api/journal` (ligne 1244) ; la route du parent près de
  `GET /api/parent/journal/:eleve` (ligne 757)
- Essai : `olympiade/test/commentaires-routes.test.js`

**Interfaces :**
- Consomme : `estRelecteur` (tâche 3) ; `ENTETE_DES_COMMENTAIRES`, `erreurDeLEnvoi`, `deposer`,
  `tousLesFils` (tâche 4) ; `comptesVisiblesPar` de `outils/familles.js`.
- Produit :
  - `POST /api/commentaires` — le compte connecté doit porter `relecteur`, sinon **404**. En-tête
    `X-Commentaires-Compte` **obligatoire** (400 s'il manque, 403 `autre-compte` s'il nomme un autre),
    comme `POST /api/journal`. Corps `{ lignes }`. Réponse
    `{ recus, connus, refuses, plein, fils }` : les fils complets du compte, pour que chaque appareil
    ait le fil entier.
  - `GET /api/commentaires` — même garde ; réponse `{ fils, lignes, illisibles, plein }`.
  - `GET /api/parent/commentaires` — rôle `parent` **et** droit `relecteur`, sinon 404. Réponse
    `{ comptes: [{ compte, fils, plein }] }` pour les comptes que `comptesVisiblesPar` rend **et** qui
    portent `relecteur`.
  - `GET /api/compte` rend `relecteur: true` quand le compte porte le droit (le champ est absent
    sinon) : c'est par là que le jeu l'apprend.

- [ ] **Étape 1 : écrire les essais qui échouent**

Sur un serveur à lui (`creerApplication`, port 3456, données jetables, comptes d'essai bcrypt coût 4),
sur le modèle de `test/familles.test.js`.

```js
// olympiade/test/commentaires-routes.test.js
test('sans le droit : les trois routes répondent 404, jamais 403', …)
  // compte par compte : un élève ordinaire, un parent ordinaire, un parent super admin sans le droit.
  // Les trois adresses, chacune : POST /api/commentaires, GET /api/commentaires,
  // GET /api/parent/commentaires. Aucune réponse 403, aucun indice que la route existe.

test('avec le droit : un commentaire se dépose et revient dans les fils', …)

test('l’en-tête manquant : 400 ; l’en-tête d’un autre compte : 403 autre-compte', …)

test('le droit retiré pendant la session : le prochain envoi est un 404 (vigilance 1)', …)
  // On pose le droit, on dépose, on retire le droit du fichier des comptes, on redépose.
  assert.equal(seconde.status, 404);

test('GET /api/parent/commentaires : seuls les comptes visibles et relecteurs', …)
  // Rodolphe, parent relecteur d’essai, ne voit pas les fils d’un relecteur d’une autre famille.

test('GET /api/compte : « relecteur » n’apparaît que pour qui l’a', …)

test('le commentaire n’entre pas dans le journal de l’enfant', …)
  // Après un dépôt, data/journal/<compte>.jsonl est inchangé et GET /api/parent/journal
  // ne rend aucun commentaire.
```

- [ ] **Étape 2 : lancer l'essai, vérifier qu'il échoue**

Lancer : `cd olympiade && node --test test/commentaires-routes.test.js`
Attendu : ÉCHEC — les routes répondent 404 pour la mauvaise raison (elles n'existent pas) ; les essais
du dépôt et de `GET /api/compte` échouent.

- [ ] **Étape 3 : écrire les routes**

`fs.mkdirSync(dossierCommentaires, { recursive: true, mode: 0o700 })` et
`fs.appendFileSync(…, { mode: 0o600 })`, comme le journal : lire puis écrire d'une traite, sans
`await` entre les deux. La garde du droit relit `comptes.json` à chaque requête, comme les familles :
c'est ce qui fait que la vigilance 1 tient.

- [ ] **Étape 4 : lancer les essais, vérifier qu'ils passent**

Lancer : `cd olympiade && npm test` — Attendu : SUCCÈS, la suite entière (les droits des fichiers et
`imports-presents` compris).

- [ ] **Étape 5 : commiter**

```bash
git add olympiade/serveur.js olympiade/test/commentaires-routes.test.js
git commit -m "feat(commentaires): les routes, fermées à 404 sans le droit"
```

---

### Tâche 6 : l'outil de session (`outils/commentaires.js`)

Comment Claude Code lit les fils et y répond, sur le serveur (§ 5.7).

**Fichiers :**
- Créer : `olympiade/outils/commentaires.js`
- Essai : `olympiade/test/outil-commentaires.test.js`

**Interfaces :**
- Consomme : `tousLesFils`, `deposer` (tâche 4) ; `libelleDeLItem` (tâche 1) ; `TITRES_DU_JEU`.
- Produit : deux commandes, sur le moule de `compte.js`.
  - `node outils/commentaires.js lister [--ouverts]` — un fil par bloc, les ouverts d'abord : le
    libellé de l'item en clair, l'étiquette, le contexte s'il y en a un, puis chaque ligne du fil avec
    sa sorte et depuis quand elle attend. `--ouverts` ne montre que les états `'ouvert'` et
    `'attend-jerome'`. **Dit « FICHIER PLEIN » en tête** quand `plein` est vrai (vigilance 5).
  - `node outils/commentaires.js repondre <id> <lu|change> "une phrase"` — ajoute une ligne qui
    désigne le fil par `repond_a`, `qui` valant le compte du fil, `appareil` valant `'serveur'`.
    Refuse une sorte qui n'est ni `lu` ni `change` : `regle` et `toujours-pas` appartiennent à Jérôme,
    depuis le jeu.
  - **Honore `DATA`** : le dossier des données vient de l'environnement, jamais d'un chemin écrit en
    dur (piège du 13/10).

- [ ] **Étape 1 : écrire les essais qui échouent**

```js
// olympiade/test/outil-commentaires.test.js
test('lister : les fils ouverts d’abord, l’item en clair', …)
test('lister --ouverts : un fil réglé n’apparaît pas', …)
test('repondre : une ligne « change » s’ajoute et le fil attend Jérôme', …)
test('repondre : « regle » est refusé — il appartient à Jérôme', …)
test('l’outil honore DATA et n’écrit jamais hors du dossier reçu', …)
  // Le moule est test/droits-des-fichiers.test.js : lancer l’outil avec DATA sur un dossier
  // jetable, puis vérifier qu’aucun fichier n’a été écrit ailleurs.
test('lister dit « FICHIER PLEIN » quand le fichier l’est (vigilance 5)', …)
```

- [ ] **Étape 2 : lancer l'essai, vérifier qu'il échoue**

Lancer : `cd olympiade && node --test test/outil-commentaires.test.js` — Attendu : ÉCHEC.

- [ ] **Étape 3 : écrire `olympiade/outils/commentaires.js`**

- [ ] **Étape 4 : lancer les essais, vérifier qu'ils passent**

Lancer : `cd olympiade && node --test test/outil-commentaires.test.js` — Attendu : SUCCÈS.

- [ ] **Étape 5 : commiter**

```bash
git add olympiade/outils/commentaires.js olympiade/test/outil-commentaires.test.js
git commit -m "feat(commentaires): l'outil de session, lister et répondre"
```

---

### Tâche 7 : la section de la page du parent

« Les commentaires de relecture », à côté de « Les cartes du jeu » (§ 5.7). **Deux gardes à ne pas
oublier** : la section n'apparaît que pour un parent qui porte le droit, et Rodolphe ne doit pas même
apprendre qu'elle existe.

**Fichiers :**
- Modifier : `olympiade/prive/parent.html` (une `<section id="commentaires" hidden>`, sur le moule de
  `#seance`), `olympiade/client/js/parent.js`, `olympiade/client/style.css`
- Essai : `olympiade/test/parent-commentaires.test.js`

**Interfaces :**
- Consomme : `GET /api/parent/commentaires` et `relecteur` de `GET /api/compte` (tâche 5) ;
  `libelleDeLItem` (tâche 1) ; `LIBELLES_DES_ETIQUETTES`, `etatDuFil` (tâche 2).
- Produit : la section, qui dit pour chaque fil ouvert : sur quel item (en clair), l'étiquette, la
  dernière ligne du fil, et **depuis quand il attend** (en jours, calculé comme le reste de la page).
  Elle reste masquée tant que `/api/compte` ne rend pas `relecteur`. Elle dit « Le fichier est plein »
  quand `plein` est vrai.

- [ ] **Étape 1 : écrire les essais qui échouent**

```js
// olympiade/test/parent-commentaires.test.js
test('un parent sans le droit ne reçoit pas la section', …)
  // La page est servie, la section reste hidden, et la route rend 404.
test('un parent relecteur voit les fils ouverts, l’item en clair et depuis quand', …)
test('un fil réglé n’est pas dans la section', …)
```

- [ ] **Étape 2 : lancer l'essai, vérifier qu'il échoue**

Lancer : `cd olympiade && node --test test/parent-commentaires.test.js` — Attendu : ÉCHEC.

- [ ] **Étape 3 : écrire la section**

- [ ] **Étape 4 : lancer les essais, vérifier qu'ils passent**

Lancer : `cd olympiade && npm test` — Attendu : SUCCÈS.

- [ ] **Étape 5 : vérifier à l'œil, à 390 px, clair et sombre**

Serveur d'essai par `creerApplication` (port 3456, données jetables), Playwright avec
`executablePath` forcé vers `chromium_headless_shell-1255`. Deux captures dans
`jeu-physique/essais/captures`, **chacune lue**. `fuser -k 3456/tcp` pour arrêter.

- [ ] **Étape 6 : commiter**

```bash
git add olympiade/prive/parent.html olympiade/client/js/parent.js olympiade/client/style.css olympiade/test/parent-commentaires.test.js
git commit -m "feat(commentaires): la liste des fils ouverts, dans la page du parent"
```

---

### Tâche 8 : le transport du jeu, recopié et non généralisé

Le second dépôt : une file et un envoi, rien de plus (§ 5.4). **`depot.js` n'est pas touché** — c'est
le point de la conception qu'il ne faut pas franchir.

**Fichiers :**
- Créer : `jeu-physique/src/relecture/relecture.js` (pur), `jeu-physique/src/relecture/relecture.test.js`
- Créer : `jeu-physique/src/relecture/depot-de-relecture.svelte.js`,
  `jeu-physique/src/relecture/depot-de-relecture.test.js`

**Interfaces :**
- Consomme : `aLaFormeDUnCommentaire`, `COMMENTAIRE`, `REGLE`, `TOUJOURS_PAS`, `filsDesLignes`,
  `etatDuFil` de `../../../commun/commentaires.js` ; `estUnNomDItem`, `libelleDeLItem` de
  `../../../commun/items.js` ; `adresseDeRetour` de `../lib/depot.js` (lecture seule, aucun ajout).
- Produit, dans `relecture.js` (pur, tout reçoit son `stockage` en argument, comme `depot.js`) :
  - `CLE_DE_LA_FILE = 'jeu-physique:relecture:file:v1'`,
    `CLE_DE_L_INTERRUPTEUR = 'jeu-physique:relecture:montrer:v1'`.
  - `lireLaFile(stockage): object[]`, `ecrireLaFile(stockage, lignes): void`,
    `ajouterALaFile(stockage, ligne): void`, `retirerDeLaFile(stockage, ids): void`.
  - `lireLInterrupteur(stockage): boolean` (**vrai par défaut** : le droit posé, le mobilier se montre),
    `ecrireLInterrupteur(stockage, montrer): void`.
  - `nouvelleLigne({ sorte, sur, etiquette, texte, contexte, repond_a, compte, appareil, quand }): object`
    — la ligne du § 5.3, `id` tiré au hasard (`crypto.randomUUID`).
- Produit, dans `depot-de-relecture.svelte.js` : l'état vivant `relecture` —
  `{ droit, montre, fils, enAttente, basculer(), ouvrir(nom), fermer(), envoyer(brouillon), repondre(id, sorte), synchroniser() }`.
  `droit` vient de `GET /api/compte` ; `synchroniser` envoie la file à `POST /api/commentaires` et
  range les fils rendus.

- [ ] **Étape 1 : écrire les essais qui échouent**

```js
// jeu-physique/src/relecture/relecture.test.js
test('la file survit à une déconnexion : note-du-jeu ne la touche pas (§ 5.4)', …)
  // La clé nomme la relecture, pas le jeu : elle n’est pas dans ce que l’appli efface.
test('lireLInterrupteur : vrai par défaut, et ce qu’on écrit se relit', …)
test('nouvelleLigne : la forme du § 5.3 passe aLaFormeDUnCommentaire', …)
test('un stockage absent ou abîmé ne fait pas tomber le jeu', …)

// jeu-physique/src/relecture/depot-de-relecture.test.js
test('synchroniser : la file part, puis se vide', …)
test('un 404 ne perd pas le commentaire et n’enchaîne pas les essais (vigilance 1)', …)
  // Le droit retiré : la ligne reste dans la file, le jeu se tait, aucun second envoi
  // immédiat.
test('hors ligne : la ligne attend, et part au retour du réseau', …)
test('le même commentaire n’est pas déposé deux fois', …)
```

- [ ] **Étape 2 : lancer les essais, vérifier qu'ils échouent**

Lancer : `cd jeu-physique && npx vitest run src/relecture` — Attendu : ÉCHEC, modules introuvables.

- [ ] **Étape 3 : écrire les deux modules**

Le `fetch` passe par `demander` de `../lib/depot.js` (délai de réseau et abandon déjà écrits) ; c'est
le seul emprunt, et il ne modifie rien là-bas.

- [ ] **Étape 4 : lancer les essais, vérifier qu'ils passent**

Lancer : `cd jeu-physique && npx vitest run src/relecture` — Attendu : SUCCÈS.

- [ ] **Étape 5 : commiter**

```bash
git add jeu-physique/src/relecture/
git commit -m "feat(relecture): le transport des commentaires, recopie et non generalisation"
```

---

### Tâche 9 : le mobilier — la poignée, la pastille, le bandeau

La forme a été tranchée sur maquette (https://claude.ai/artifact/PdVoLAS5W8kfyWcWiht4BG) :
**bandeau en bas, pleine largeur** ; le commentaire est une conversation.

**Fichiers :**
- Créer : `jeu-physique/src/relecture/Poignee.svelte`, `jeu-physique/src/relecture/Bandeau.svelte`
- Modifier : `jeu-physique/src/App.svelte` (le bandeau, une fois, au-dessus de tout) ; les écrans qui
  montrent un item nommé, pour y poser une poignée — l'étape d'une île, sa figure, une carte de notion
  et une notion dans leur panneau, et l'écran lui-même (le filet du § 4.1)
- Essai : `jeu-physique/src/relecture/bandeau.test.js`

**Interfaces :**
- Consomme : l'état `relecture` (tâche 8) ; `libelleDeLItem`, `TITRES_DU_JEU` ;
  `LIBELLES_DES_ETIQUETTES`.
- Produit : `<Poignee sur="etape:ep1" />` — un rond de 44 px au coin de l'item, **qui n'existe que si
  `relecture.droit` et `relecture.montre`**, et qui porte une pastille quand le fil de cet item attend
  Jérôme (état `'attend-jerome'`). Elle **marque, elle n'emmène pas** (§ 5.2). `<Bandeau />` — en bas,
  pleine largeur : le libellé de l'item en clair, le fil s'il existe, les cinq étiquettes, la zone de
  texte (400 signes, le reste compté), le bouton d'envoi ; **quand le fil attend une réponse, « C'est
  réglé » et « Toujours pas » remplacent l'envoi**.

- [ ] **Étape 1 : écrire les essais qui échouent**

```js
// jeu-physique/src/relecture/bandeau.test.js
test('sans le droit : ni poignée, ni pastille, ni bandeau', …)
test('la pastille ne paraît que sur un fil qui attend Jérôme', …)
test('le bandeau nomme l’item en clair, et distingue l’étape de sa figure', …)
test('un fil qui attend : les deux boutons remplacent l’envoi', …)
test('le texte est plafonné à 400 signes', …)
test('une poignée n’emmène nulle part : aucun changement d’adresse', …)
```

- [ ] **Étape 2 : lancer les essais, vérifier qu'ils échouent**

Lancer : `cd jeu-physique && npx vitest run src/relecture` — Attendu : ÉCHEC.

- [ ] **Étape 3 : écrire les deux composants et poser les poignées**

Le `contexte` (gabarit, graine) est lu de l'écran courant quand le commentaire naît pendant un
exercice, et vaut `null` partout ailleurs. La liste de départ des noms d'écran de `commun/items.js`
est complétée par les écrans que cette tâche couvre, si l'un manque.

- [ ] **Étape 4 : lancer les essais, vérifier qu'ils passent**

Lancer : `cd jeu-physique && npx vitest run` — Attendu : SUCCÈS, la suite entière.

- [ ] **Étape 5 : vérifier à l'œil, à 390 px, clair et sombre**

Captures dans `jeu-physique/essais/captures`, **chacune lue** : une poignée posée sur une étape, le
bandeau ouvert sur un fil neuf, le bandeau ouvert sur un fil qui attend (les deux boutons), et une
pastille sur une figure.

- [ ] **Étape 6 : commiter**

```bash
git add jeu-physique/src/relecture/ jeu-physique/src/App.svelte
git commit -m "feat(relecture): la poignee, la pastille et le bandeau du relecteur"
```

---

### Tâche 10 : l'interrupteur — le bouton sur l'écran d'accueil

Tranché par Jérôme le 30/12 sur la planche 2 de https://claude.ai/artifact/TKhN57Yz1Qf48kCyU9CTZC,
contre l'appui long et contre une adresse. **Il ne retire aucun droit** : il masque le mobilier, par
appareil. Rien ne s'efface, rien ne se dépose en moins.

**Fichiers :**
- Créer : `jeu-physique/src/relecture/Interrupteur.svelte`
- Modifier : `jeu-physique/src/App.svelte` (le bouton, à côté du titre, sur l'écran d'accueil seul)
- Essai : `jeu-physique/src/relecture/interrupteur.test.js`

**Interfaces :**
- Consomme : `relecture.droit`, `relecture.montre`, `relecture.basculer()`,
  `relecture.enAttente` (tâche 8).
- Produit : une pastille « Relecture » en haut de la carte : **bleu plein** quand le mobilier
  s'affiche, **gris cerné** quand il est masqué. `aria-pressed` dit l'état ; elle **n'existe pas** sans
  le droit. Le réglage est retenu par appareil (`CLE_DE_L_INTERRUPTEUR`).

- [ ] **Étape 1 : écrire les essais qui échouent**

```js
// jeu-physique/src/relecture/interrupteur.test.js
test('sans le droit : pas de bouton du tout', …)
test('avec le droit : bleu plein, et le mobilier s’affiche', …)
test('éteint : le mobilier disparaît, le droit reste, la file n’est pas vidée', …)
test('le réglage survit au rechargement, et ne vaut que pour cet appareil', …)
test('éteint, une ligne en attente ne montre rien à l’écran (corollaire du § 5.4)', …)
  // Un commentaire qui attend le réseau reste muet, et part quand même.
```

- [ ] **Étape 2 : lancer les essais, vérifier qu'ils échouent**

Lancer : `cd jeu-physique && npx vitest run src/relecture` — Attendu : ÉCHEC.

- [ ] **Étape 3 : écrire `Interrupteur.svelte` et le poser sur l'accueil**

- [ ] **Étape 4 : lancer les essais, vérifier qu'ils passent**

Lancer : `cd jeu-physique && npx vitest run` — Attendu : SUCCÈS.

- [ ] **Étape 5 : vérifier à l'œil, à 390 px, clair et sombre**

Quatre captures, **chacune lue** : l'accueil allumé, l'accueil éteint, et le même écran d'étape dans
les deux états — la seconde doit être **l'écran exact d'un enfant** (planche 1 de la maquette).

- [ ] **Étape 6 : commiter**

```bash
git add jeu-physique/src/relecture/Interrupteur.svelte jeu-physique/src/App.svelte
git commit -m "feat(relecture): l'interrupteur, un bouton sur l'ecran d'accueil"
```

---

### Tâche 11 : l'essai compte par compte, le banc, et le journal

La tâche qui prouve l'anti-but : **un enfant ne voit jamais rien de la relecture** (§ 5.8).

**Fichiers :**
- Créer : `olympiade/test/relecture-compte-par-compte.test.js`,
  `jeu-physique/essais/relecture.py`
- Modifier : `olympiade/REPRISE.md`, `journal/README.md`, une entrée neuve
  `journal/2026-12-30-commenter-en-jouant-rail.md`, `ETAT-DE-LA-PLATEFORME.md` si un chiffre change
- Créer : `olympiade/docs/superpowers/plans/2026-12-30-commenter-en-jouant-rail-registre-execution.md`

**Interfaces :**
- Consomme : tout ce qui précède.
- Produit : la preuve, et la trace.

- [ ] **Étape 1 : écrire l'essai compte par compte**

Sur le modèle des vingt et un essais de `test/familles.test.js`, qui prennent les dix-sept routes une
par une.

```js
// olympiade/test/relecture-compte-par-compte.test.js
test('les trois routes de la relecture, compte par compte', …)
  // Pour chacun des comptes d’essai — un élève ordinaire, l’élève relecteur, un parent
  // ordinaire, le parent relecteur, le parent super admin sans le droit — et pour chacune
  // des trois routes : le statut attendu. Aucun 403 là où un 404 est promis.
test('le fichier des commentaires n’est lu par aucune route d’élève', …)
test('l’aperçu du parent n’ouvre pas le mode (§ 5.1, hors périmètre)', …)
  // /apercu/:eleve/api/commentaires n’existe pas : un seul compte commente, un seul
  // fichier le reçoit, un fil ne traverse jamais deux fichiers.
test('« Tout effacer » ne touche pas le fichier des commentaires', …)
test('la page du parent n’affiche aucun commentaire dans « Jeu de sciences »', …)
```

- [ ] **Étape 2 : lancer l'essai, vérifier qu'il passe**

Lancer : `cd olympiade && node --test test/relecture-compte-par-compte.test.js`
Attendu : SUCCÈS. **Un échec ici est un anti-but atteint** : il se corrige avant tout le reste.

- [ ] **Étape 3 : écrire le banc de bout en bout**

`jeu-physique/essais/relecture.py`, données jetables, sur le modèle de
`jeu-physique/essais/tableau_de_bord.py` : se connecter avec le compte relecteur, ouvrir une étape,
toucher la poignée, écrire un commentaire, l'envoyer, vérifier qu'il est dans le fichier ; répondre
`change` par l'outil de session ; recharger et vérifier la pastille ; répondre « C'est réglé » ;
éteindre l'interrupteur et vérifier qu'il ne reste rien à l'écran.

- [ ] **Étape 4 : lancer la suite entière**

Lancer : `npm test` **à la racine** — Attendu : SUCCÈS, les trois suites.

- [ ] **Étape 5 : écrire le journal et le registre**

L'entrée de journal dit ce qui est construit, ce qui reste (la preprod, puis la boucle courte), et
les points mineurs assumés. `REPRISE.md` gagne la commande `compte.js relecteur` et l'outil
`commentaires.js` dans sa liste, et reste sous 150 lignes.

- [ ] **Étape 6 : commiter**

```bash
git add olympiade/test/relecture-compte-par-compte.test.js jeu-physique/essais/relecture.py olympiade/REPRISE.md journal/ ETAT-DE-LA-PLATEFORME.md olympiade/docs/superpowers/plans/
git commit -m "test(relecture): un enfant ne voit jamais rien, compte par compte"
```

---

## Ce que le § 7 de la conception laisse au bâtisseur

Ces points ne sont **pas** des décisions de ce plan : il les laisse ouverts exprès, et le bâtisseur
tranche en les consignant dans le registre d'exécution.

- La place exacte de la poignée sur chaque sorte d'item, et son dessin (tâche 9).
- Le libellé définitif des cinq étiquettes — celui de `commun/commentaires.js` vient du testeur élève
  (`TESTEUR-ELEVE.md` § 4) et peut se dire mieux (tâche 2).
- **La pagination de `GET /api/commentaires`**, sur le modèle de `LIGNES_PAR_REPONSE` du journal : le
  plan rend tous les fils, ce qui suffit au premier millier de lignes et pas au-delà (tâche 5).
- Le plafond exact du fichier et ce que le serveur répond quand il est plein — le journal dit
  « plein » ; faire pareil (tâche 4).
- Le détail de l'affichage du fil à 390 px au-delà de deux lignes (tâche 9).
- La liste de départ des noms d'écran de `commun/items.js`, à tirer des écrans que la tranche couvre
  et à allonger ensuite (tâches 1 et 9).
- La forme exacte de `contexte` : les deux champs du gabarit et de la graine, **nommés comme le jeu les
  nomme déjà** (tâches 2 et 9).

## Après l'exécution

1. **Relecture par un relecteur neuf** (le modèle le plus capable), comme toute tranche :
   chaque « Important » reproduit par un essai **avant** d'être corrigé, chaque « Minor » consigné dans
   le registre.
2. **Rien en ligne sans l'accord de Jérôme.** La mise en ligne reste le geste séparé de
   `MISE-EN-SERVICE.md` : le build du jeu d'abord, puis le conteneur.
3. **Le droit se pose à la main**, après la mise en ligne :
   `compte.js relecteur test oui` et `compte.js relecteur jerome oui`.
4. Puis **la preprod** (§ 6.2), son plan à elle ; puis **la boucle courte** (§ 6.3).

**Une dette que cette tranche aggrave sans la créer** (§ 9) : `outils/sauvegarde.sh` copie tout le
dossier des données, donc `data/commentaires/` sera sauvegardé d'office — **à condition qu'une tâche
planifiée lance enfin cette sauvegarde**, ce que `REPRISE.md` dit en attente depuis le 04/12. À dire à
Jérôme à la mise en ligne, pas à régler dans ce plan.
