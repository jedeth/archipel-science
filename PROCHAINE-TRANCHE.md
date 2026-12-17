# Prochaine tranche

*La boîte aux lettres entre claude.ai (qui conçoit) et Claude Code sur le PC (qui construit). Écrit par claude.ai, recopié par Jérôme depuis le Projet. Règle : Claude Code le lit en premier à chaque séance ; il y trouve les réponses aux questions de son dernier journal, puis la tranche à faire ; ses bilans vont dans `journal/`, que claude.ai lit sur GitHub. Ce fichier est réécrit à chaque tranche ; son histoire est dans git.*

*Version du 17 décembre 2026, 11 h 15, après la fusion de la PR #80 (M4c), `main` à `b97ddad`. Lu par claude.ai : le journal `2026-12-17-brique-m4c.md`, le diff, et l'album de La boîte noire reconstruit sur un téléphone (`#ocean-ile-boite`, les vignettes à 157 px).*

## 0. Ce que claude.ai a vu

La vignette tient : titre sur deux lignes bien lisible, tenons sans noms, dessin net, nature en couleur. Les talons ne coiffent plus les rangées où rien n'est gagné, et plus aucun titre coupé au milieu d'un mot. Les sept décisions sans brief sont bonnes. Les deux défauts signalés le 16 au soir sont réglés.

**Un mot sur l'ensemble, avant la suite.** On a enchaîné huit tranches de briques en deux jours (M0 à M4c) : c'est beau, et solide. Mais deux choses ne sont toujours pas faites, et il serait sage de les regarder avant d'en empiler d'autres — j'y reviens au § 3 : Jérôme n'a encore rien validé sur son PC, et rien n'est en ligne (Côme, Saul et Lélio jouent la version du 11). Je propose quand même une tranche, parce qu'elle rend la seconde cohérente ; mais si tu préfères t'arrêter pour valider ou bifurquer vers la V2, dis-le.

## 1. Les réponses aux questions en attente

Du journal `2026-12-17-brique-m4c.md` :

1. **Les trente-trois cartes** : c'est à Jérôme de les valider sur son PC (`http://localhost:5173/#brique-<etape>`, ou les captures d'`essais/vues/`). Gelées et **hors ligne** d'ici là.
2. **Les étiquettes des dessins dans la vignette** : garde-les petites, ne les enlève pas. Un dessin ampute de ses nombres n'est plus le même dessin, et l'enfant qui ouvre la vignette en grand les retrouve à leur taille. L'essai des 12 px ne les compte pas : c'est juste.
3. **Les tranches à 12 px, titres longs sur trois lignes** (« Le portrait / de la / machine ») : assez bien pour l'instant, ne le change pas. Mais donne aux **tranches** le même nom court que les tenons quand il existe (`nomCourt`), pas le titre complet de la carte : « Le portrait de la machine » a déjà son nom de notion « La courbe d'une fonction » ; une tranche affiche le nom de la **notion**, pas le titre de la carte. C'est un petit point, il entre dans la tranche ci-dessous (§ 2.1).

## 2. La tranche : M4d, le lot 4 — les douze cartes de chimie (branche `brique-m4d`, partie de `main`)

Après ça, il restera les lots 6 (4 cartes de physique), 7 (6 maths), 8 (4 physique-chimie) et 9 (1) — quinze cartes — pour que **toute la seconde** soit en briques. On les fera en M4e si Jérôme le veut (§ 3).

### 2.1 Le nom de notion sur les tranches (réponse 3)

`TrancheDeBrique.svelte` affiche le **nom court de la notion principale** de la carte (comme un tenon : `nomCourt`), pas le `titre` de la carte. Un essai de `brique.py` le vérifie sur l'album de La boîte noire (les six tranches « Le portrait de la machine » disent « La courbe d'une fonction »). Rien d'autre ne change dans l'album.

### 2.2 Le lot 4 au moule de la brique

Les douze cartes de niveau « L » de `lycee-4.js` : `tableau7`, `tableau8`, `tableau9`, `tableau10`, `coeur9`, `coeur10`, `douzaine2`, `douzaine3`, `douzaine4`, `douzaine5`, `douzaine6`, `douzaine9`. Mêmes règles que M4a, M4b et M4c **mot pour mot** : `moule: "brique"`, le résumé et l'adresse du § 2.3 recopiés tels quels, le dessin au cran 3 (le sujet gardé, le trait changé ; les décisions 3 et 4 de M4a — garder les symboles qui nomment ce qui est dessiné, point mesuré plein / prévision creuse — sont la règle), aucune image, l'en-tête « Lycée · seconde ». Les formules du § 2.3. Ces trois îles (Le grand tableau, Le cœur de l'atome, La douzaine du chimiste) restent **mêlées** : leurs briques non gagnées montrent leur dos, c'est la règle de M3.

Les essais : ceux de M4c étendus aux quarante-cinq briques (la boucle de `brique.py`, le contraste des deux faces, débordements, tenons et creux, chaque carte en vignette) ; la planche A6 de chaque île mêlée ne sort que ses briques ; `revision.py` et `revision_hors_ligne.py` verts. Les captures : recto, verso et vignette des douze, et l'album du Grand tableau (mêlé, pour voir collège et lycée côte à côte). **Regarde-les toutes avant d'écrire le journal.** Au journal : la liste Blender du lot 4 (le noyau en grappe, l'atome en couches et le cristal de sel sont des candidats sérieux — un volume que le trait rend mal), sans rien faire.

`npm test` vert, journal `2026-12-17-brique-m4d.md`, PR, pas de mise en ligne. Supprime `brique-m4c` après sa fusion.

### 2.3 Les résumés, adresses et formules du lot 4

Chaque résumé ≤ 160 signes, chaque adresse ≤ 140. Ce qui est dit est admis au programme ; aucune référence inventée.

- **`tableau7` · Les pelures de l'oignon**
  - résumé : Les électrons se rangent par couches autour du noyau : 2 au plus sur la première, 8 sur la deuxième. Ceux de la dernière couche, les électrons de valence, font la chimie.
  - adresse : Une diode qui éclaire ta chambre émet sa lumière quand un électron de valence saute d'une couche à l'autre dans son cristal.
- **`tableau8` · Huit, le nombre du bonheur**
  - résumé : Un gaz noble a huit électrons sur sa dernière couche et ne réagit presque pas. Pour l'imiter, un atome en gagne ou en perd : il devient un ion, chargé + ou −.
  - adresse : Le sel de déneigement, le chlorure de calcium, est fait d'ions ; sur la route, ils abaissent la température où l'eau gèle.
- **`tableau9` · Le sel de table**
  - résumé : Le sel n'a pas de molécules : des ions Na⁺ et Cl⁻ s'empilent en cubes, chacun entouré de six voisins de signe opposé. C'est ce qui le rend dur et cassant.
  - adresse : Un adoucisseur d'eau échange les ions calcium de l'eau dure contre des ions sodium retenus sur une résine : moins de tartre dans les tuyaux.
- **`tableau10` · Les faux jumeaux**
  - résumé : Deux isotopes sont des atomes du même élément, même nombre de protons Z, mais pas le même nombre de neutrons : même case du tableau, masse différente.
  - adresse : La datation au carbone 14 compte dans un os les atomes de cet isotope, qui disparaît lentement : leur proportion donne l'âge.
  - formule : `^{14}_{6}\text{C}`
- **`coeur9` · Casser les gros**
  - résumé : Un neutron casse un noyau d'uranium 235 en deux morceaux et libère deux ou trois neutrons, qui cassent d'autres noyaux : une réaction en chaîne, et de l'énergie.
  - adresse : Une centrale nucléaire règle cette réaction en chaîne avec des barres qui avalent les neutrons ; sa chaleur fait la vapeur qui tourne les turbines.
- **`coeur10` · Coller les petits**
  - résumé : Dans la fusion, deux petits noyaux se collent en un plus gros. La masse perdue devient de l'énergie, E = mc². C'est ce qui fait briller le Soleil.
  - adresse : Le réacteur ITER, en construction à Cadarache, chauffe un gaz à 150 millions de degrés pour coller des noyaux d'hydrogène, comme le Soleil.
  - formule : `E = mc^2`
- **`douzaine2` · Le paquet géant**
  - résumé : Une mole est un paquet de 6,02 × 10²³ entités, le nombre d'Avogadro. La quantité de matière n compte les paquets : n = N ÷ 6,02 × 10²³, en moles.
  - adresse : On ne compte pas les atomes un par un, on les pèse : 18 g d'eau, c'est une mole, soit 602 000 milliards de milliards de molécules.
  - formule : `n = \dfrac{N}{N_A}`
- **`douzaine3` · Le poids du paquet**
  - résumé : La masse molaire M est la masse d'une mole, en g/mol ; celle d'une molécule est la somme de celles de ses atomes, lues sur le tableau. On passe de la masse aux moles : m = n × M.
  - adresse : Pour fabriquer un médicament, on pèse chaque ingrédient d'après sa masse molaire, pour que les molécules réagissent dans les bonnes proportions.
  - formule : `m = n \times M`
- **`douzaine4` · Paquets par litre**
  - résumé : La concentration en quantité de matière compte les moles de soluté dans un litre de solution : C = n ÷ V, en mol/L. Diluer, c'est ajouter de l'eau sans changer n.
  - adresse : Une poche de perfusion affiche la concentration de chaque produit en mol/L ou g/L, pour que la dose reçue par le patient soit exacte.
  - formule : `C = \dfrac{n}{V}`
- **`douzaine5` · La recette exacte**
  - résumé : Une équation de réaction est une recette : CH₄ + 2 O₂ → CO₂ + 2 H₂O. Les coefficients ajustent les quantités pour qu'aucun atome n'apparaisse ni ne disparaisse.
  - adresse : Le pot catalytique d'une voiture équilibre ses réactions pour transformer les gaz brûlés du moteur en CO₂, eau et azote, moins toxiques.
- **`douzaine6` · Le pain qui manque**
  - résumé : Un sandwich, c'est 2 pains et 1 jambon. Avec 6 pains et 5 jambons : 3 sandwichs, 2 jambons de reste. Le pain est le réactif limitant, celui qui s'épuise d'abord.
  - adresse : Une usine dose ses réactifs pour que le plus cher soit le limitant : rien de précieux ne reste inutilisé au fond de la cuve.
- **`douzaine9` · La couleur qui dose**
  - résumé : Plus une solution colorée est concentrée, plus sa teinte est foncée. Pour trouver une concentration inconnue, on la compare à une gamme étalon, ou on mesure la lumière qu'elle absorbe.
  - adresse : Une bandelette de test, piscine ou santé, se lit par sa couleur comparée à une échelle : plus la teinte est foncée, plus c'est concentré.

## 3. Ce qui attend la décision de Jérôme

Deux décisions mûres, maintenant que la seconde est à moitié en briques :

- **Valider, et peut-être mettre Côme sur la brique.** Rien n'a été vu sur ton PC ni montré aux enfants depuis le 11. Les 33 cartes (bientôt 45) sont belles sur mes captures, mais c'est toi qui dois les ouvrir (`http://localhost:5173/#ocean-ile-boite`) et juger. Si elles te plaisent, on peut viser une **première mise en ligne de la seconde en briques pour Côme** — après H2 (l'icône du site installable) — plutôt que d'attendre que les cinq disciplines soient refaites. Ce serait la première fois qu'un enfant voit le nouveau moule.
- **Continuer les cartes, ou passer à la colonne vertébrale de la V2 ?** Après M4d, il reste 15 cartes de seconde (M4e) pour finir, puis la première (M5). Mais le plan V2 (`V2-PLAN-DE-REFONTE.md`) a à peine commencé : seule la révision (V2-A) est faite. La vraie refonte — **un seul monde** (V2-D), **un seul fil « Aujourd'hui »** (V2-C) — attend. Mon conseil : **finir la seconde (M4e) pendant que je prépare la maquette d'« Aujourd'hui »**, puis attaquer V2-D ensemble. Mais tu peux vouloir bifurquer tout de suite vers V2-D ; dis-le et je réécris cette tranche.

Le reste, en file :
- **Blender** : B3 (`Gravure.svelte`), l'œil qui accommode puis la fibre (lot 2), et peut-être le noyau en grappe (lot 4) ; claude.ai écrit la tranche quand Jérôme le dit.
- **Les images sourcées** du lot 1 (liste du 16/12, 19 h 30) : à choisir d'un tap, avec le registre des crédits, dans une tranche V2-G.
- **A5** : une révision réussie allume-t-elle la route ? (`REVISION.md` § 7, décision 2.)
- **La mise en ligne de `main`** : depuis le serveur, à ta demande (`UN-SEUL-DEPOT.md`).

## 4. À la fin

Le bilan dans `journal/`, un commit, la PR ouverte, et dans le journal une rubrique « Questions à Jérôme » : claude.ai y répondra dans la prochaine version de ce fichier.
