# Prochaine tranche

*La boîte aux lettres entre claude.ai (qui conçoit) et Claude Code sur le PC (qui construit). Écrit par claude.ai, recopié par Jérôme depuis le Projet. Règle : Claude Code le lit en premier à chaque séance ; il y trouve les réponses aux questions de son dernier journal, puis la tranche à faire ; ses bilans vont dans `journal/`, que claude.ai lit sur GitHub. Ce fichier est réécrit à chaque tranche ; son histoire est dans git.*

*Version du 18 décembre 2026, 14 h 15, après la fusion des PR #86 (la chimie au propre) et #87 (le dessin et la 3D à parts égales), `main` à `e4fe475`. Tranche : **P4b, la chimie de première — mesurer et transformer**, les sept étapes qui restent, en deux blocs. Une branche, une PR ; commits par morceaux.*

## 0. Les réponses au journal de « la chimie au propre »

1. **Les molécules en 3D et le réglage à parts égales** : vus et validés par Jérôme. Le dessin plat (pour compter) et la molécule en volume (pour la forme) sont à parts égales dans l'atelier.
2. **Le « curseur de carbone3 qui ne marche plus »** : non reproduit (rechargement à chaud de Vite probable, ou toucher la barre au lieu du rond). Jérôme n'a pas redit le problème — on considère que c'est réglé ; si ça revient, dis-le au journal.
3. **La suite, P4b** : la voici en entier (sept étapes), puisque c'est ce qu'il te fallait pour démarrer. Deux blocs, dans l'ordre : d'abord la quantité (autour de la balance), puis les transformations (métaux, potions, carburants).

## 1. La tranche : P4b (branche `premiere-p4b`, partie de `main`)

Sept étapes, cinq îles, **sans monde neuf** : les mondes « matière » / balance et les ateliers des îles (La rouille et la pile, Le chou rouge, Vite ou jamais) existent, leurs premières étapes se jouent déjà. Un seul ajout matériel : une **burette** (réutilisée par `douzaine8` et `chou8`), et un affichage de **barres d'énergie** pour `vite7`. On ne touche pas aux étapes de collège et de seconde de ces îles.

Règles des cartes : résumé ≤ 160, adresse ≤ 140, règle ≤ 330, pastille datée en chiffres arabes et « à vérifier » (CADRAGE.md), dessins au cran 3, **symboles d'éléments en romain**, aucune référence de culture populaire. Les notions existent toutes ; vérifie leur **nature** dans `sortes.js` (ajouts proposés ci-dessous), noms courts si l'essai le demande. Les sept étapes restent dans `PARCOURS_EN_PREPARATION` (cachées aux enfants). Les îles sont mêlées.

### Bloc 1 — Mesurer : la quantité de matière (île La douzaine du chimiste)

Le fil : `douzaine6` (le réactif limitant) → `douzaine7` ; `douzaine2` (la mole) → `douzaine10` ; `douzaine4`/`douzaine5` → `douzaine8`.

- **`douzaine7` · Le carnet de bord** — tableau d'avancement — nature : une opération
  - résumé : Un tableau d'avancement suit une réaction : au départ, en cours (−x, +x), à la fin — quand le réactif limitant est épuisé, tout s'arrête.
  - adresse : Une usine chimique tient ce carnet pour chaque cuve : il dit combien de produit sortira et combien de matière première ne servira à rien.
  - règle : Le tableau d'avancement a une colonne par espèce et trois lignes : l'état initial (les quantités de départ), l'état en cours (chaque quantité ± l'avancement x fois son coefficient), l'état final. L'avancement maximal est atteint quand le réactif limitant tombe à zéro ; la réaction s'arrête là.
  - formule : `n_i = n_{i,0} \pm \nu_i\,x`
  - pastille : Suivre une réaction par un degré d'avancement vient de De Donder, qui fonde la thermodynamique chimique dans les années 1920.
  - dessin : le tableau à trois lignes (initial / en cours / final) pour 2 H₂ + O₂ → 2 H₂O, les −2x, −x, +2x, et x_max marqué où le limitant vaut 0.
  - fiche : partir d'un mélange (3 H₂ + 1 O₂) ; un curseur fait avancer x ; regarder chaque quantité descendre ou monter ; trouver x_max quand un réactif atteint zéro ; **défi** : dire lequel est limitant et ce qu'il reste de l'autre. On **admet** l'équation équilibrée.
- **`douzaine10` · Le volume du paquet** — volume molaire — nature : un objet
  - résumé : Une mole de n'importe quel gaz occupe le même volume dans les mêmes conditions : environ 24 L à 25 °C. Compter un gaz, c'est mesurer son volume.
  - adresse : Un airbag se gonfle par une réaction qui libère en quelques millisecondes assez de moles de gaz pour remplir ses dizaines de litres.
  - règle : À température et pression données, une mole de gaz occupe un volume qui ne dépend pas du gaz : le volume molaire Vm. Dans les conditions ordinaires (25 °C, pression atmosphérique), Vm ≈ 24 L/mol. On compte alors une quantité de gaz par son volume : n = V / Vm.
  - formule : `n = \dfrac{V}{V_m}`
  - pastille : Avogadro énonce en 1811 que des volumes égaux de gaz, dans les mêmes conditions, contiennent le même nombre de molécules.
  - dessin : trois ballons de gaz différents (H₂, O₂, CO₂) de même volume, chacun étiqueté « 1 mole · 24 L » ; même volume, molécules différentes.
  - fiche : trois gaz, trois ballons ; les amener au même volume ; constater que c'est la même quantité de matière ; **défi** : d'un volume lu, donner le nombre de moles ; **piège** : à température ou pression différentes, Vm change.
- **`douzaine8` · La goutte de trop** — titrage — nature : une opération
  - résumé : Pour trouver une concentration inconnue, on verse goutte à goutte un réactif connu jusqu'à l'équivalence — l'instant où les deux réactifs sont en proportions exactes.
  - adresse : Un laboratoire mesure l'acidité d'un vin ou le chlore d'une piscine par titrage : une burette, et la goutte qui fait virer la couleur.
  - règle : Titrer, c'est verser depuis une burette un réactif de concentration connue dans un volume mesuré de solution inconnue, jusqu'à l'équivalence : le point où les deux ont réagi dans les proportions de l'équation. Un virage de couleur ou un saut de pH le repère ; la relation C·V = C′·V′ donne alors la concentration cherchée.
  - formule : `C_A\,V_A = C_B\,V_B`
  - pastille : Gay-Lussac met au point le titrage de précision à la burette vers 1824, pour contrôler la pureté de l'argent.
  - dessin : une burette au-dessus d'un bécher, la goutte, le bécher qui vire de couleur à l'équivalence ; le volume versé marqué.
  - fiche : remplir la burette (concentration connue) ; verser goutte à goutte dans le bécher (volume inconnu mesuré) ; guetter le virage ; lire le volume à l'équivalence ; **défi d'atelier** : en déduire la concentration par C·V = C′·V′ (la calculatrice Giac si le défi l'autorise). Origine : le volume **lu** sur la burette, la concentration **calculée**.

### Bloc 2 — Transformer : électrons, protons, énergie

- **`rouille6` · Le voleur d'électrons** — oxydant et réducteur — nature : une loi — île La rouille et la pile (atelier de métaux et de bains ; reçoit `classement-des-metaux`, collège)
  - résumé : Dans une oxydoréduction, un réactif cède des électrons — le réducteur — et l'autre les prend — l'oxydant. La rouille, le feu, la pile : le même échange.
  - adresse : La pile d'une télécommande vit de ce vol d'électrons : un métal les cède, un autre les capte, et le courant passe tant qu'il en reste.
  - règle : Une oxydoréduction est un transfert d'électrons entre deux espèces. Le réducteur est celui qui les cède (il est oxydé), l'oxydant celui qui les capte (il est réduit). « Oxydant » et « réducteur » sont des rôles : un même élément peut tenir l'un ou l'autre selon le partenaire.
  - formule : `\mathrm{Red} \rightleftharpoons \mathrm{Ox} + n\,e^-`
  - pastille : Lavoisier nomme l'oxydation en 1777 ; qu'il s'agisse d'un échange d'électrons ne se comprendra qu'après leur découverte, en 1897.
  - dessin : deux espèces, une flèche d'électrons (e⁻) de l'une à l'autre, le réducteur étiqueté « cède », l'oxydant « capte ».
  - fiche : tremper un métal dans le bain d'un ion métallique (le clou qui rougit, déjà vu au collège, relu en électrons) ; dire qui cède, qui capte ; **défi** : classer deux couples ; **piège** : le même cuivre est réducteur face à l'argent, oxydant face au zinc.
- **`rouille7` · Les demi-équations** — nature : une opération — reçoit `rouille6` et l'équilibrage (seconde)
  - résumé : On écrit une oxydoréduction en deux demi-équations — le don, la prise —, équilibrées en électrons, puis on les additionne pour que les électrons s'annulent.
  - adresse : Qui conçoit une batterie écrit ces demi-équations pour savoir combien d'électrons chaque gramme de matière peut rendre, donc son autonomie.
  - règle : Une demi-équation écrit le don ou la prise d'électrons d'un couple : Ox + n e⁻ ⇌ Red. On équilibre les atomes, puis les charges avec les électrons. L'équation complète s'obtient en additionnant les deux demi-équations, multipliées pour que les électrons cédés égalent les électrons captés.
  - formule : `\mathrm{Ox} + n\,e^- \rightleftharpoons \mathrm{Red}`
  - pastille : Nernst relie en 1889 la tension d'un couple à ses concentrations ; les demi-équations en sont l'écriture de base.
  - dessin : deux demi-équations (Cu²⁺ + 2 e⁻ → Cu ; Zn → Zn²⁺ + 2 e⁻) et leur somme, les électrons barrés quand ils s'annulent.
  - fiche : écrire la demi-équation de chaque couple ; ajuster les électrons ; additionner ; **défi d'atelier** : équilibrer un échange où les nombres d'électrons diffèrent (il faut multiplier). On **admet** les couples donnés.
- **`chou8` · Le couple** — couple acide-base — nature : un objet — île Le chou rouge (atelier de potions, la burette du bloc 1 ; reçoit `neutralisation`, collège)
  - résumé : Un acide cède un proton H⁺ ; ce qu'il devient est sa base conjuguée. Les deux forment un couple acide/base, comme l'acide acétique et l'ion acétate.
  - adresse : Le sang garde un pH stable grâce à un couple acide/base — l'acide carbonique et l'hydrogénocarbonate — qui absorbe les protons en trop.
  - règle : Un acide est une espèce qui peut céder un proton H⁺ ; une base, une espèce qui peut en capter un. À chaque acide correspond la base qu'il devient en cédant son proton : son couple acide/base, noté AH/A⁻. Une réaction acide-base est un échange de proton entre deux couples.
  - formule : `\mathrm{AH} \rightleftharpoons \mathrm{A^-} + \mathrm{H^+}`
  - pastille : Brønsted et Lowry donnent, chacun de son côté en 1923, cette définition de l'acide comme donneur de proton.
  - dessin : l'acide AH cédant H⁺ pour devenir A⁻, la flèche réversible, le couple AH/A⁻ encadré ; exemple acide acétique / ion acétate.
  - fiche : partir d'un acide (le vinaigre) ; lui faire céder son proton ; nommer la base conjuguée ; apparier acides et bases en couples ; **défi** : donner la base conjuguée d'un acide donné ; **piège** : l'eau peut être l'un ou l'autre.
- **`vite7` · Le carburant** — énergie de combustion — nature : un objet — île Vite ou jamais (reçoit `combustion-equation` et l'exo/endothermique)
  - résumé : Brûler un carburant libère de l'énergie : chaque kilogramme d'essence, de bois ou d'hydrogène en donne une quantité propre — son énergie de combustion.
  - adresse : L'étiquette énergie d'un aliment, en kilojoules, est une énergie de combustion : ce que le corps en tire en le « brûlant » lentement.
  - règle : Une combustion est une réaction exothermique : elle libère de l'énergie, surtout en chaleur. L'énergie libérée par kilogramme de combustible — son pouvoir calorifique, en kJ/kg ou MJ/kg — dépend du carburant : l'hydrogène en donne plus qu'aucun autre à masse égale, le bois bien moins que l'essence.
  - formule : `E = m \times P_c`
  - pastille : Lavoisier et Laplace mesurent la chaleur des combustions au calorimètre à glace en 1783, et voient la respiration comme une combustion lente.
  - dessin : trois carburants (hydrogène, essence, bois), une barre d'énergie par kilogramme pour chacun (l'hydrogène la plus haute), la flamme.
  - fiche : choisir un carburant ; lire son énergie par kilogramme sur la barre ; calculer l'énergie d'une masse donnée ; **défi d'atelier** : comparer deux carburants à énergie égale (lequel pèse le moins ?) ; **piège** : à volume égal, le classement change (l'hydrogène est léger mais encombrant).

### La carte des notions

Natures à vérifier/ajouter dans `sortes.js` : `tableau-d-avancement` opération, `volume-molaire` objet, `titrage` opération, `oxydant-reducteur` loi, `demi-equations` opération, `couple-acide-base` objet, `energie-de-combustion` objet.

## 2. Essais, captures, journal

`npm test` vert (les sept cartes, les fiches, le tableau d'avancement et l'équivalence calculés, `parcours.test.js` étendu) ; `brique.py` sur les sept cartes ; captures des sept étapes (la burette au virage, les barres d'énergie, les demi-équations qui s'additionnent) et des sept cartes. **Regarde-les avant le journal.** Si un texte dépasse la cible du moule, dis-le nommément. Journal `2026-12-18-premiere-p4b.md`, PR, pas de mise en ligne. Supprime `chimie-au-propre` si elle traîne encore (sinon rien). Mets `ARCHITECTURE.md` à jour si la burette ou les barres d'énergie deviennent des composants.

## 3. Ce qui vient après

La chimie de première est alors **finie** (toute La douzaine, La rouille, Le chou rouge au niveau première, Vite ou jamais). Restent, pour une autre fois : P3 (algèbre et probabilités), P5 (le reste de la physique), P6 (les talons), P7 (l'informatique). Mais le vrai prochain grand pas vers tes garçons, une fois cette tranche validée, c'est l'écran **« Aujourd'hui »** (V2-C), déjà maquetté et décidé : le moment où l'appli devient leur journée.

## 4. Ce qui attend Jérôme

- Valider les sept cartes et étapes de P4b sur le PC.
- Après : **« Aujourd'hui » (V2-C)**, ou une autre tranche de première (P3, P5) ? Mon conseil : « Aujourd'hui », maintenant que le contenu de première a du corps.

## 5. À la fin

Le bilan dans `journal/`, un commit (ou plusieurs, lisibles), la PR, la rubrique « Questions à Jérôme ».
