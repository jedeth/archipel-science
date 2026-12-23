# Le calcul littéral de seconde entre dans le jeu (V2-E·c, premier temps) — 23/12/2026

*Branche `litteral-de-seconde`, partie de `main` à `dce0890` (PR #110 fusionnée). Brief de claude.ai du
23/12 (`PROCHAINE-TRANCHE.md`). Choix de Jérôme avant de commencer, gardés ici :*
1. *pas de marque « habillé » pour l'algèbre ;*
2. *le chapitre « la physique » est ouvert en entier, comme en 4e ;*
3. *l'ancienne appli pourra être désactivée quand toutes ses fonctions seront dans le jeu : le jeu doit
   donc dorer l'île « Les parenthèses » lui-même ;*
4. *en cours de route, quatre défis pour geants6, par exception.*

*Rien n'est retiré de l'ancienne appli. Rien en ligne.*

## A. Répondre par une expression

### Comment la forme est jugée

Une sorte d'attendu neuve, `expression(écriture, forme, latex)` (`olympiade/gabarits.js`). Le jugement,
`jugerUneExpression`, se fait en deux temps.

1. **L'égalité, par Giac** : `simplify((réponse) − (attendu))` doit rendre 0. Une réponse fausse est
   comparée de même aux erreurs connues du gabarit, et la première égale est nommée.
2. **La forme, sans Giac**, par `olympiade/expressions.js`. C'est un petit lecteur de l'écriture que
   rend le clavier (« 3*x*(2*x-3) »). Il garde la place des parenthèses, calcule le polynôme en
   fractions exactes, puis juge la forme.
   - **Développée** : une somme de monômes (au plus un nombre et une puissance de x chacun), sans
     parenthèse autour d'une somme, réduite (un seul terme par degré, aucun terme nul).
   - **Factorisée** (les règles de l'ancien moteur) : un produit, avec au plus un nombre en facteur. Les
     autres facteurs sont du premier degré (x, ou une parenthèse « ax + b » écrite développée),
     éventuellement au carré. Aucun n'a de diviseur commun à sortir (« 4x + 4 »). Et c'est un vrai
     produit : deux facteurs en x, ou un facteur en x et un nombre autre que ±1.

**L'ordre ne compte jamais.** « 16 + 24x + 9x² », « (5x + 4)(5x − 4) », « (−4 + 5x)(4 + 5x) »,
« (2x + 3)(2x + 3) », « x × 3(2x − 3) » sont justes. Le jugement est vérifié par un tableau de **42
écritures tapées en LaTeX** et jugées par le vrai Giac (`litteral-seconde.test.js`). Il couvre les
justes dans tous les ordres, les justes pas finies, les fausses connues et nommées, les fausses
inconnues et les illisibles.

### D'où vient le moteur choisi

L'ancien moteur (`olympiade/client/js/moteur.js`) sait développer une forme et dire si elle est
factorisée, mais il n'a jamais lu une expression tapée : l'ancienne appli faisait remplir des trous.
J'en ai repris les règles (le contenu d'un facteur, le « vrai produit ») dans un module neuf du jeu,
`olympiade/expressions.js`, qui y ajoute le lecteur. Je ne l'ai pas mis dans `commun/` : l'ancienne appli
ne s'en sert pas, et son moteur n'est pas touché.

### Le verdict « pas fini »

Une réponse égale mais pas dans la forme reçoit le verdict `pas-fini`, avec ce qui reste à faire :
- « … il reste des parenthèses à développer » ;
- « … réduis » ;
- « … on attend un produit de facteurs » ;
- « … un des facteurs se factorise encore » ;
- « … il reste un facteur commun dans une parenthèse » ;
- « … multiplie les nombres en facteur ».

**Ce n'est pas une faute.** Il passe par le chemin des réponses à reprendre (`messageAReprendre`), comme
une case vide ou une valeur approchée. L'élève reste sur le même exercice, rien n'est rangé, et la
compétence n'en souffre pas. La règle R1 du plan de 4e (la fraction irréductible) pourra rendre le même
verdict.

### Le pavé, le clavier

Le pavé « expressions » (`clavier/touches.js`) a les chiffres, x, a² (met au carré ce qui précède), × et
les parenthèses, +, −, et les flèches. Le clavier (`latexVersGiac`) accepte la lettre x **seulement**
quand on la lui permet ; une autre lettre est refusée (« Écris avec la lettre x seulement »), et les
autres exercices refusent toujours les lettres.

**Hors ligne, tout marche** : le banc a coupé l'appli, et les réponses tapées ont été jugées par le Giac
embarqué.

## B. Le programme « le calcul littéral de seconde »

Huit gabarits, dans `olympiade/litteral-seconde.js`.

| Gabarit | Forme | Erreurs nommées | Compétence de l'ancienne appli |
|---|---|---|---|
| `lit2-double` | développée | DOUBLE_PARTIELLE, CROISE_SIGNE | DOUBLE, SIGNE |
| `lit2-carre-plus` | développée | DP_OUBLIE, DP_MOITIE, CARRE_COEF | IR_CARRE_PLUS |
| `lit2-carre-moins` | développée | IR_CONFONDUES (4x² − 25), DP_OUBLIE (4x² + 25), SIGNE_CARRE | IR_CARRE_MOINS |
| `lit2-difference` | développée | DIFF_SIGNE, CARRE_COEF | IR_DIFF |
| `lit2-facteur` | factorisée | FACT_RESTE_FAUX, FACT_SIGNE | FACT_COMMUN |
| `lit2-facteur-groupe` | factorisée | COMPOSE_PRODUIT, COMPOSE_SIGNE (pour une différence) | COMPOSE |
| `lit2-factoriser-identite` | factorisée | IR_CONFONDUES, CARRE_COEF, SIGNE_CARRE | celle de l'identité tirée |
| `lit2-produit-nul` | deux solutions, dans n'importe quel ordre | PRODUIT_NUL_SIGNE, PRODUIT_NUL_COEF | PRODUIT_NUL |

- **Les codes et les messages** viennent de l'ancienne appli, revus pour le jeu (LaTeX entre `$`).
  - Trois codes sont neufs, là où le brief nomme une erreur que l'ancienne appli ne nommait pas :
    `IR_CONFONDUES`, `FACT_SIGNE` et `COMPOSE_PRODUIT`.
  - `FACT_SIGNE` est séparé de `FACT_RESTE_FAUX`, qui servait aux deux dans l'ancienne appli. Deux
    erreurs ne peuvent pas partager un code dans la chasse.
- **Les modes** :
  - les quatre développements ont la chasse à l'erreur. Leurs démarches sont des calculs en x écrits
    terme à terme (« 2x × x + 2x × (−5) + 3 × x + 3 × (−5) ») : c'est une brique neuve,
    `enExpression`, dans `demarches.js`, dont la valeur est le polynôme. Un essai vérifie que le LaTeX
    montré, relu par le clavier, et l'écriture pour Giac disent le même calcul, et que chaque démarche
    vaut l'erreur qu'elle illustre ;
  - les factorisations et le produit nul se répondent aux cases seulement : leur « démarche » serait la
    réponse ;
  - pas d'arcade.
- **Le produit nul** : deux cases « x = ☐ ou x = ☐ » (écriture `solutions`). La correction essaie les
  deux ordres (`enDesordre`), pour la bonne réponse comme pour les erreurs connues.
- **600 tirages par gabarit** :
  - l'attendu est recalculé par un autre chemin (le polynôme évalué en cinq x) ;
  - il est écrit dans la forme qu'il exige ;
  - jamais de « 1x », de « 0x » ni de « + − » ;
  - aucune erreur ne vaut la bonne réponse.

### Les compétences rangées en double

Chaque réponse est aussi rangée sous la compétence de l'ancienne appli, par un champ neuf,
`gestesNus` (`gestesNusDe` choisit selon l'exercice, pour l'identité). Elle est rangée **en forme nue** :
pas de marque `habille`, qui veut dire « des grandeurs physiques » et que l'ancienne appli lit dans ses
statistiques. La physique garde son champ `gestes`, inchangé. Le serveur accepte ces codes, puisqu'il
traite la progression comme opaque : le banc a vu `IR_CARRE_PLUS` avancer sur le serveur, en forme nue.

**L'île « Les parenthèses » se dore depuis le jeu.** J'ai vérifié : ses étapes se dorent d'après
`validees`, que seule l'ancienne appli remplissait (`noterValidees`), au moment où elle enregistre. Le jeu
le fait désormais aussi : à chaque réponse rangée, une compétence de l'ancienne appli devenue maîtrisée
(la même règle, `etatCompetence` du cœur commun) est notée dans `validees` avec sa date. La première date
reste, et un `validees` abîmé n'est pas touché. Cela vaut aussi pour les compétences de physique
(G_CARRE, G_UNITES), comme dans l'ancienne appli. Un essai le montre : à la dixième bonne réponse
d'affilée à `lit2-carre-plus`, `validees.IR_CARRE_PLUS` apparaît.

### Le chapitre du moment pour la 2nde

La mécanique de la PR #110 sert aussi la 2nde. Trois chapitres s'ajoutent dans
`commun/chapitres-du-moment.js` : `2nde-litteral`, `2nde-vecteurs`, `2nde-physique`. La page du parent les
montre pour un élève de 2nde.
- **Sans réglage, la 2nde garde exactement sa séance**, et le calcul littéral n'y entre pas.
- Le chapitre de 2nde peut prendre ses rappels dans n'importe lequel des deux autres.
- « la physique », choisie comme chapitre, est **ouverte en entier** : pas de pont découverte →
  entraînement, comme en 4e (choix 2). Sans réglage, la séance de physique garde son pont.
- Dans la séance, le chapitre l'emporte aussi quand « Ta séance » désigne un programme de la classe
  (`vecteurs`, `physique-2nde`).

## C. geants6

Un **quatrième défi**, « (10²)³ = 10 à la puissance combien ? » → 6, placé avant le piège, qui reste le
dernier. Il a un indice pour 5 (les exposants ajoutés) et un pour 8 (2³).
- Le moule exigeait exactement trois défis. Je t'ai posé la question, et tu as choisi « quatre, par
  exception » : `moule.js`, `MOULE.md` et l'essai du registre le permettent.
- La carte de geants6 n'est pas validée : son fond n'était pas gelé par le registre.

## Ce qui resterait d'unique dans `/exercices` après cette tranche

D'après l'inventaire de claude.ai et ce que j'ai vu en travaillant :
1. **La porte de l'île « Les parenthèses »** : toucher p1 à p11 ouvre encore l'atelier du geste dans
   l'ancienne appli (`hote.adresseDeLEtape`). Pour l'éteindre, ces étapes devraient ouvrir la séance du
   jeu sur la compétence.
2. **Les compétences de l'ancienne appli sans gabarit dans le jeu** :
   - DIST et SIGNE, la distributivité simple et le moins devant une parenthèse. `lit-developper` (4e) les
     couvre en partie, sans les ranger sous ces codes ;
   - RECO, un QCM, non repris ;
   - CANONIQUE, de première.
3. **Les devoirs du parent**, joués dans l'onglet « Jouer » de l'ancienne appli.
4. **Les problèmes de physique et l'atelier du détour** (onglet « Problèmes », `ecran-physique`,
   `routage`, `fiche`), dont la chute libre. Le jeu a les gabarits de physique de 2nde, pas ce parcours.
5. **Le dragon, le mode défi et ses records, les niveaux de « Jouer »** : le dragon ne revient pas
   (E·b·2, son remplaçant, attend ta décision) ; les records et les niveaux restent à décider.
6. **La géométrie de 4e de l'ancienne appli** (`gabarits-geometrie.js` : G_PYTHA, G_CARRES), que les
   gabarits `pyth-*` du jeu couvrent sans ranger sous ces codes.

## La vérification

- `npm test` à la racine : vert. `commun` 61, appli 836, jeu **4 786** (169 fichiers).
- Nouveaux essais :
  - `olympiade/expressions.test.js` ;
  - `olympiade/litteral-seconde.test.js` : 600 tirages, les démarches, le tableau de 42 écritures,
    le produit nul dans les deux ordres, un échantillon de chaque gabarit jugé par le vrai Giac ;
  - `seance/chapitres.test.js` : la 2nde, 7 + 3, le rangement en double, `validees`.
  - Les essais génériques (le clavier, le vrai Giac sur tous les programmes) savent les expressions.
- **Banc neuf `essais/litteral_de_seconde.py`, 13/13**, sur le vrai serveur avec des données jetables :
  - zoe (2nde) sans réglage : vecteurs et physique seulement ;
  - la page du parent : les trois chapitres ;
  - « le calcul littéral en ce moment, les vecteurs vus » : 7 et 3 ;
  - une réponse juste à `lit2-carre-plus`, tapée au pavé, fait avancer `IR_CARRE_PLUS` en forme nue ;
  - « 16x² − 49 » recopié est « pas fini », (4x − 7)(4x + 7) tapé au pavé est juste ;
  - hors ligne, les réponses sont jugées sans panne ;
  - la 4e et la 3e sont inchangées.
- `chapitre_du_moment.py` 18/18 (mis à jour : la 2nde a maintenant ses chapitres) ; `jouer_moule.py
  geants6` sans faute.
- Captures : `essais/captures/litteral-de-seconde-*.png`.

## Les questions

1. **Les codes neufs** IR_CONFONDUES, FACT_SIGNE et COMPOSE_PRODUIT, et leurs libellés pour la page du
   parent. — Jérôme.
2. **DIST et SIGNE** : faut-il que `lit-developper` (4e) les range aussi, pour que p1 et p2 de l'île se
   dorent depuis le jeu ? — claude.ai.
3. **La porte de l'île « Les parenthèses »** : la faire ouvrir la séance du jeu sur la compétence, dans
   la tranche qui préparera le retrait ? — claude.ai et Jérôme.
4. **La liste ci-dessus de ce qui reste unique à `/exercices`** : à confirmer avant de décider le
   retrait (les devoirs et les problèmes de physique sont les deux gros morceaux). — Jérôme.
5. **Le pavé des expressions** n'a ni fraction ni racine. Une factorisation à coefficients fractionnaires
   ne se taperait pas ; aucun gabarit n'en demande. — claude.ai.
