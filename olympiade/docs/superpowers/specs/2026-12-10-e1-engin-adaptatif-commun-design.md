# Tranche E1 — l'engin adaptatif dans `commun/`

> Écrite le 10/12/2026, d'après le recadrage `CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md` (§ 4.2 et
> § 4.3), accepté par Jérôme le même jour, et sa décision « on part des vecteurs » (tranche E2).
> Branche `e1-engin-commun`, dossier de travail `/home/molina/archipel-e1`.
> **Aucun changement de comportement** : l'appli fait exactement ce qu'elle faisait, ses essais
> passent sans qu'on change une ligne. **Rien en ligne** sans l'accord de Jérôme.
> **Validée par Jérôme le 10/12/2026**, les trois points du § 9 compris (« oui, valide les trois
> points, commite et exécute »).

## 1. Pourquoi ce n'est pas un simple déplacement

Le recadrage dit : `olympiade/client/js/adaptatif.js` est « déplacé dans `commun/` », et le jeu
comme l'ancienne appli l'importent de là. Le fichier ne peut pas partir tel quel, pour deux raisons.

- **Il importe cinq modules de l'appli** : `gabarits.js` (les exercices d'algèbre et leurs
  niveaux), `chasse.js`, `migration.js`, `graphe.js` (les gestes) et `gabarits-physique.js`.
  La règle 2 de `commun/LISEZ-MOI.md` dit : « Aucun `import` ». C'est cette règle qui permet au
  jeu, au serveur et au navigateur de lire les mêmes fichiers.
- **Il lit l'horloge** : `new Date()` dans `enregistrerTentative`, `Date.now()` comme valeur par
  défaut de `poidsCompetence` et `choisirItem`. La règle 3 l'interdit : « Pas d'horloge […] : ces
  choses-là restent chez celui qui appelle. »

Le reste du fichier, en revanche, ne dépend de rien : la fenêtre de maîtrise, le poids d'une
compétence, le rappel espacé, l'échelle des modes. C'est exactement ce que le recadrage appelle
« l'engin » (§ 4.2) : « fenêtre de maîtrise, poids, rappel espacé, choix du mode ».

## 2. Le découpage

Le critère est simple : **va dans `commun/` ce qui ne connaît aucun exercice.** Ce qui a besoin
des gabarits, des niveaux ou des gestes de l'appli reste dans l'appli.

| Fonction | Où | Pourquoi |
|---|---|---|
| `CONFIG` (les réglages de l'engin, § 3) | `commun/` | les seuils de la maîtrise, du rappel et des modes valent pour le jeu aussi |
| `MODES` (`trous`, `tuiles`, `chasse`) | `commun/` | l'échelle du brief, la même partout |
| `etatCompetence` | `commun/` | taux, maîtrise, nombre de tentatives : ne lit que la progression |
| `poidsCompetence` (avec le rappel espacé) | `commun/` | idem ; l'instant présent devient un paramètre obligatoire |
| `tirerPondere` | `commun/`, **exportée** (elle était privée) | le tirage au sort pondéré dont la séance de E2 aura besoin |
| `modeSouhaite` (**nouvelle**, tirée de `choisirMode`) | `commun/` | l'échelle seule : la compétence la plus faible décide, trous, puis tuiles, puis chasse |
| `modeAdmis` | `commun/`, **exportée** | descendre l'échelle jusqu'à un mode que l'exercice admet ; elle reçoit la liste des modes admis au lieu de l'item |
| `gabaritsEspaces`, `dejaTire` (**nouvelles**, tirées de `choisirItem` et `choisirItemGeste`) | `commun/` | ne pas reproposer le même gabarit ni les mêmes coefficients trop tôt : les deux fonctions de l'appli écrivaient cette règle chacune de leur côté |
| `enregistrerTentative` | `commun/` | la date devient un paramètre obligatoire |
| `creerProgression` | appli | elle lit `VERSION_PROGRESSION` dans `migration.js` |
| `niveauxDebloques`, `noterValidees`, `palierPour` | appli | elles lisent les niveaux d'algèbre et les gestes |
| `neuveDepuis`, `reunirValidees` | appli | sans import, mais elles ne sont pas l'engin : ce sont les étapes dorées. Elles rejoindront `commun/` si le jeu en a besoin |
| `chasseEligible`, `choisirMode` | appli | la chasse a besoin de `chasse.js` ; `choisirMode` assemble `modeSouhaite`, `modeAdmis` et cette garde |
| `choisirItem`, `choisirItemGeste`, `bilanSession` | appli | elles tirent dans les gabarits de l'appli et lisent leurs libellés |

**L'appli ne voit pas la différence.** `olympiade/client/js/adaptatif.js` importe le cœur depuis
`commun/adaptatif.js` et **le réexporte sous les mêmes noms**. Les deux fonctions dont la
signature change dans `commun/` gardent leur ancienne signature dans l'appli : la version de
l'appli lit l'horloge, puis appelle le cœur.

```js
// olympiade/client/js/adaptatif.js, après la tranche (esquisse)
export function poidsCompetence(progression, code, maintenant = Date.now()) {
  return poidsDuCoeur(progression, code, maintenant);
}
export function enregistrerTentative(progression, item, diagnostic, tempsMs) {
  return enregistrerDansLeCoeur(progression, item, diagnostic, tempsMs, new Date().toISOString());
}
```

Les 700 essais de l'appli, les 49 de l'engin compris, importent donc les mêmes noms au même
endroit, et passent sans qu'on y touche.

## 3. Les réglages

`CONFIG` réunit aujourd'hui les réglages de l'engin et ceux du reste de l'appli (le défi, les
astéroïdes, le vaisseau, l'atelier, le détour, le dragon). Il est coupé en deux.

- **`commun/adaptatif.js`** garde les réglages de l'engin, ceux qu'un autre exerciseur lirait
  aussi : `TAILLE_FENETRE`, `SEUIL_MAITRISE`, `FENETRE_SANS_ERREUR`, `POIDS_PLANCHER`,
  `POIDS_RAPPEL`, `ITEMS_PAR_SESSION`, `ESPACEMENT_GABARIT`, `ESPACEMENT_COEFFICIENTS`,
  `TAILLE_HISTORIQUE`, `CHASSE_MIN_ERREURS_NOMMEES`, `MODE_MIN_TENTATIVES`, `MODE_TUILES_DES`,
  `MODE_CHASSE_DES`, `RAPPEL_JOURS`, `RAPPEL_PAR_PALIER`, `RAPPEL_MAX`. Ce `CONFIG` est **gelé**
  (`Object.freeze`) : deux applis le lisent, aucune ne doit pouvoir le modifier en marche.
- **L'appli** garde les autres (`PALIER_*`, `TUILES_DISTRACTEURS_MAX`, `STADES_CREATURE`, `DEFI_*`,
  `ATELIER_*`, `EXERCICES_PHYSIQUE_PAR_SESSION`, `ROUTAGE_*`, `BONUS_SERIE`, `ASTEROIDES_*`,
  `VAISSEAU_*`). Son `CONFIG` commence par recopier celui de `commun/`
  (`{ ...CONFIG_DE_L_ENGIN, … }`). Les huit autres modules de l'appli et les six fichiers d'essais
  qui lisent `CONFIG.X` ne changent donc pas.

**Le piège, et sa garde.** Si quelqu'un réécrit un jour `SEUIL_MAITRISE` dans le `CONFIG` de
l'appli, l'appli croira avoir changé le seuil, mais le cœur ne le verra pas. Un essai nouveau, dans
l'appli, vérifie que chaque réglage de `commun/` a la même valeur des deux côtés : l'erreur est
dite avant d'arriver chez un enfant.

**Ce qui change pour Jérôme** : pour régler l'engin (la maîtrise, le rappel, les modes), on ouvre
désormais `commun/adaptatif.js`. Pour régler le défi ou les astéroïdes, rien ne change.
`olympiade/REPRISE.md` le dit.

## 4. Les adresses

Le même fichier est lu de trois façons, comme `commun/journal.js` aujourd'hui.

| Lecteur | Il écrit | Ce qui la résout |
|---|---|---|
| L'appli, dans le navigateur | `'../../../commun/adaptatif.js'` dans `client/js/adaptatif.js` | Le navigateur ne remonte pas plus haut que la racine du site : il demande `/commun/adaptatif.js`. `serveur.js` sert déjà tous les `.js` de `commun/` (sauf les essais), à qui est connecté. Les deux pages qui chargent l'engin, celle de l'élève et celle du parent, sont derrière la connexion ; la page de connexion n'en charge aucun module |
| L'appli, dans Node (le serveur et `outils/compte.js` importent `client/js/adaptatif.js`) | la même adresse | Node, sur le disque. Dans l'image Docker, la disposition du dépôt est reproduite (`/app/olympiade/`, `/app/commun/`) : l'adresse tombe juste |
| Le jeu, **à partir de E2** | `'../../../commun/adaptatif.js'` | Vite, comme pour `commun/journal.js` |

Rien à changer dans `serveur.js`, le `Dockerfile` ni `docker-compose.yml` : `commun/` est déjà
servi, déjà copié dans l'image. Le conteneur tourne en Node 20 : le cœur n'emploie rien de plus
récent que ce que l'appli emploie déjà.

## 5. Les essais, dans l'ordre

1. **`commun/adaptatif.test.js` d'abord**, et il échoue (le fichier n'existe pas). Il essaie le cœur
   seul, avec un petit hasard écrit dans l'essai :
   - l'état d'une compétence : neuve, maîtrisée, empêchée par une erreur nommée récente, pas
     empêchée par une erreur de calcul (`CALCUL`) ;
   - le poids : fragile, maîtrisée, le rappel qui monte par paliers de trois jours, son plafond ;
   - le tirage pondéré, l'échelle des modes, la descente vers un mode admis ;
   - l'espacement des gabarits et des coefficients ;
   - l'enregistrement : fenêtre de dix, historique de deux cents, série ;
   - **l'horloge exigée** : sans instant (pour le poids) ou sans date (pour l'enregistrement), le
     cœur s'arrête avec un message clair au lieu de calculer avec une valeur vide ;
   - **les règles de `commun/`, vérifiées sur le texte même du fichier** : aucun `import`, aucun
     `Date.now`, `new Date` ni `Math.random`. L'essai dit laquelle est enfreinte.
2. **`commun/adaptatif.js`** : le cœur, recopié depuis l'appli, puis rendu pur. Les commentaires
   de l'appli le suivent, complétés pour un lecteur qui ne connaît pas l'appli.
3. **`olympiade/client/js/adaptatif.js`** : il importe le cœur, le réexporte, garde le reste.
   `choisirItem`, `choisirItemGeste` et `choisirMode` appellent les fonctions du cœur au lieu de
   leurs lignes à elles.
4. **Un essai nouveau dans l'appli** (`olympiade/test/adaptatif-commun.test.js`) : les réglages
   d'accord (§ 3) ; `etatCompetence` et `MODES` réexportés sont bien ceux du cœur ; la version de
   l'appli de `poidsCompetence` et d'`enregistrerTentative` lit bien l'horloge.
5. **Les trois suites** (`npm test` à la racine) : 8 + 700 + 3 186 essais aujourd'hui, plus les
   nouveaux. Aucun essai existant n'est modifié.

**Un banc d'équivalence, hors du dépôt.** Les essais de l'appli tirent leurs exercices avec un
hasard à graine. Mais pour être sûr que le comportement ne bouge pas, un script de la séance (dans
le dossier de brouillon, jamais commité) tire quelques milliers d'items avec l'ancien fichier (celui
de `main`) puis avec le nouveau, à graine égale et sur des progressions variées (neuve, à moitié
faite, maîtrisée et oubliée depuis des jours). Il compare tout : l'item, son mode, le poids de
chaque compétence et la progression après enregistrement. Le moindre écart arrête la tranche.
Le point délicat est **l'ordre des tirages** : `modeSouhaite` ne doit consommer le hasard qu'aux
mêmes moments que l'ancien `choisirMode` (quand la compétence est maîtrisée), sinon tous les
tirages suivants changent.

## 6. Les documents

- `commun/LISEZ-MOI.md` : une ligne pour `adaptatif.js` et une pour son essai dans le tableau, le
  lecteur « l'appli » et, plus tard, « le jeu ».
- `olympiade/REPRISE.md` : « les seuils de l'engin sont dans `commun/adaptatif.js` ; ceux du défi
  et des astéroïdes restent dans `CONFIG`, en haut de `client/js/adaptatif.js` ».
- `CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md` § 4.3 : la ligne E1 dit le découpage (pas un simple
  déplacement) et renvoie ici.
- `ETAT-DE-LA-PLATEFORME.md` (les nombres d'essais, la branche) et le journal
  `COLLEGE-ET-LYCEE.md` : un paragraphe à la fin de la tranche.
- Un registre d'exécution à côté du plan, dans `olympiade/docs/superpowers/plans/`.

## 7. Ce que E1 ne fait pas, et ce qu'elle prépare

E1 ne fait pas ces choses-là :
- elle ne touche pas au jeu ;
- elle ne change pas la forme de la progression (`version: 2`, pas de migration) ;
- elle n'ajoute aucune compétence ni aucun exercice ;
- elle ne déplace pas les étapes dorées (`validees`).

Elle prépare E2 de trois façons :
- le jeu pourra importer le cœur ;
- la séance de vecteurs pourra tirer une compétence au poids (rappel espacé compris), éviter les
  répétitions et enregistrer chaque réponse dans le même format que l'appli : une compétence
  travaillée d'un côté comptera de l'autre ;
- les questions propres à E2 sont notées au journal (§ 59) : le nom des compétences de vecteurs,
  la forme de la saisie, et le code d'une réponse fausse qu'aucune erreur connue n'explique (pour
  le cœur, `CALCUL` ne compte pas comme erreur nommée).

## 8. Vérifications et mise en ligne

Avant d'annoncer la tranche finie :
- les trois suites passent et le banc d'équivalence ne trouve aucun écart ;
- **l'image Docker de l'appli** est construite depuis le dossier de travail, sous un nom d'essai,
  et démarrée sur un port libre, avec des données jetables. Le serveur démarre : il importe
  l'engin au démarrage, et donc le nouveau fichier de `commun/`. `/commun/adaptatif.js` est servi
  à un compte connecté et refusé sans connexion. Puis l'image d'essai est supprimée ;
- **le navigateur** : le serveur d'essai (`creerApplication`, port 3456, comptes jetables) et
  Playwright ouvrent la page de l'élève et jouent une série. On vérifie qu'aucune erreur
  n'apparaît dans la console et que la page du parent s'ouvre. Pas de capture d'écran à lire :
  rien ne change à l'écran ;
- la relecture par un relecteur neuf, puis les correctifs, comme d'habitude.

La mise en ligne demande ton accord. Il faut fusionner la branche, puis reconstruire le conteneur
de l'appli. Le jeu n'est pas concerné : on ne le reconstruit pas.

## 9. À valider par Jérôme

1. Le découpage du § 2 : le cœur dans `commun/`, le reste dans l'appli, qui réexporte.
2. Les réglages coupés en deux (§ 3), avec l'essai qui garde les deux côtés d'accord.
3. Les étapes dorées (`neuveDepuis`, `reunirValidees`) restent dans l'appli pour l'instant.
