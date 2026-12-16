# Prochaine tranche

*La boîte aux lettres entre claude.ai (qui conçoit) et Claude Code sur le PC (qui construit). Écrit par claude.ai, recopié par Jérôme depuis le Projet. Règle : Claude Code le lit en premier à chaque séance ; il y trouve les réponses aux questions de son dernier journal, puis la tranche à faire ; ses bilans vont dans `journal/`, que claude.ai lit sur GitHub. Ce fichier est réécrit à chaque tranche ; son histoire est dans git.*

*Version du 16 décembre 2026, 17 h 45, après la fusion de la PR #75 (M1), `main` à `e9af849`. Lu par claude.ai : le journal `2026-12-16-brique-m1.md`, le diff, et la page `#brique-boite1` reconstruite et regardée (grande et petite brique, les quatre états, le geste de retourner).*

## 0. Ce que claude.ai a vu

Les trois gestes, le branchement dans le jeu par `CarteDuJeu.svelte`, les bandes vides comblées, la ligne du parent : tout est fait et bien fait, et les neuf décisions prises sans brief sont bonnes (surtout la 1 : la brique d'une notion est la carte dont elle est la notion principale, et la 4 : on ne glisse que dans la démonstration tant que l'album par rangées n'existe pas).

**Le relief est trop timide.** Un seul petit cylindre dans le coin en haut à gauche, un creux minuscule en bas, une tranche du bas presque blanche : on ne voit pas une brique, on voit une carte avec une bosse. L'image de référence de Jérôme (claude.ai, 16 h 37) montre une brique épaisse, des tenons larges, des creux de la même taille, bien visibles à travers la tranche translucide. La retouche est au § 2.1, avec des mesures.

## 1. Les réponses aux questions en attente

Du journal `2026-12-16-brique-m1.md` :

1. **Le réglage du compte pour la vibration** : ne le crée pas. `prefers-reduced-motion` suffit ; le réglage viendra avec la page du parent refaite (V2-F), s'il manque encore. Corrige la phrase du § 7 du moule dans ta tête : « coupée par `prefers-reduced-motion` » seulement.
2. **Une brique pas encore gagnée, entière dans l'album** : pas tant que l'île n'est pas entièrement au nouveau moule. Règle : dans l'album d'une île, une brique non gagnée se montre entière (étoiles vides) **seulement si toutes les cartes de l'île sont `moule: "brique"`** ; sinon elle montre son dos comme les autres. La démonstration et les îles passées en M4 montrent l'état « à gagner » entier. Un essai sur l'album de La boîte noire aujourd'hui (dos), et sur une île fictive toute en briques (entière).
3. **`MOULE-DE-LA-BRIQUE.md` sans ses retours à la ligne** : Jérôme le recopie proprement avec cette tranche (en téléchargeant le fichier du Projet, pas en copiant le texte à l'écran). Si celui qui arrive a toujours ses lignes à plat, rends-lui sa mise en forme sans toucher au texte, et dis-le au journal.
4. **Le relief** : les tenons à gauche, les noms à droite, « fournit » et « réclame » sur le devant : oui. Mais les proportions, non : § 2.1.

## 2. La tranche : le relief refait, puis M3, l'album par rangées (branche `brique-m3`, partie de `main`)

### 2.1 Le relief, aux bonnes proportions

En unités de la brique (800 × 1127) :

- **Les tranches** : 90 unités de haut chacune, trois faces visibles (dessus clair, devant couleur de l'île, côté à l'ombre, comme aujourd'hui), le devant occupe 55 de ces 90. Les mots « fournit » / « réclame » restent sur le devant, à gauche.
- **Les tenons** : des cylindres de **110 de diamètre et 40 de haut** (ellipses de 110 × 44, écrasées à l'isométrie), posés sur le dessus de la tranche du haut, à pas fixe : le premier centré à 100 du bord gauche, puis tous les 150. Un tenon par notion fournie (1 ou 2). Dessus du tenon clair, flanc couleur de l'île, trait d'encre.
- **Les creux** : même diamètre, même pas, mêmes positions, dans la tranche du bas, qui est **translucide à 40 %** (pas 30) ; chaque creux est une ellipse en pointillé épais (trait 3) avec, dedans, le fond pâle de l'île : on doit voir le trou. Un creux par notion réclamée (1 à 3).
- **Les noms** : à droite des tenons et des creux, comme aujourd'hui ; s'ils ne tiennent pas, plus petits, jamais coupés. Si trois creux et trois noms ne tiennent pas, les noms passent sur deux lignes sous la tranche du bas, en petit.
- **Emboîtement** : la brique du dessus descend jusqu'à ce que ses creux coiffent les tenons du dessous, qui ont le même pas : ça se voit maintenant.
- **Talon et silhouette** : même relief, en gris. Arêtes nettes, pas de chanfrein.
- L'essai de `brique.py` mesure les tenons (diamètre, pas, nombre = notions fournies) et les creux (nombre = notions réclamées), le contraste sur les deux tranches, et l'alignement tenon/creux à l'emboîtement.

Capture-la (grande et petite, recto, les quatre états, l'emboîtement) et regarde-la avant d'aller plus loin.

### 2.2 M3 : l'album par rangées

Le brief : `MOULE-DE-LA-BRIQUE.md` § 9 (M3) et § 7 décision 3 ; `CARTES-POKEMON.md` § 2 pour la lignée (la flèche, la chute, le son). En clair :

- **Une rangée par lignée** : dans l'album d'une île, les cartes `moule: "brique"` se rangent par lignée (`avantTout` réduite aux notions qui ont une carte), de la plus ancienne en bas à la plus récente en haut, emboîtées (le creux de l'une sur le tenon de l'autre). Les cartes à l'ancien moule gardent leur grille actuelle ; une île mêlée montre la grille, puis les rangées, sans mélanger.
- **Les silhouettes** : une brique de la lignée que l'enfant n'a pas encore gagnée se montre en silhouette à sa place dans la rangée (titre seul).
- **Le talon en bout de rangée** : quand il reste au plus deux briques à gagner dans une rangée et que la suivante sur la carte des notions est un talon, le talon se montre en bout de rangée, gris, « tu es à N briques » (N = ce qui manque dans la rangée). Sinon, jamais : les talons restent invisibles aux enfants.
- **Les gestes** : glisser par les tenons depuis une brique de l'album (ouverte en grand) ; emboîter quand une carte vient d'être gagnée, avec la vibration, en revenant dans l'album.
- **Ce qui ne change pas** : pas de score, pas de verrou, les étoiles disent le niveau ; les 352 cartes à l'ancien moule ne bougent pas ; la planche d'impression ne bouge pas.
- **Les essais** : `brique.test.js` pour la lignée en rangées (ordre, silhouettes, la règle du talon : montré à N ≤ 2, invisible sinon) ; `brique.py` pour l'album (une île fictive à plusieurs briques, puis La boîte noire telle qu'elle est) ; l'écran « Tu gagnes une carte » et le conférencier atteints avec boite1 en brique, que tu n'avais pas vus.

`npm test` vert, journal `2026-12-16-brique-m3.md` (ou daté du lendemain), PR. Supprime `brique-m1` après fusion. Pas de mise en ligne.

## 3. Ce qui attend la décision de Jérôme

- **H2** (l'installation et l'icône du site installable) : avant la prochaine mise en ligne, sur une branche à part ; Jérôme dit quand.
- **La mise en ligne de `main`** : dans plusieurs jours, depuis le serveur, à sa demande (`UN-SEUL-DEPOT.md`). Pas avant que Jérôme ait vu la brique sur son PC (`http://localhost:5173/#brique-boite1`).
- **A5** : une révision réussie allume-t-elle la route ? (`REVISION.md` § 7, décision 2.)
- **M4** vient après M3 : les 33 cartes des lots 1, 2, 3, 5 au nouveau moule ; claude.ai écrira les résumés et les adresses et proposera les images avant de lancer la tranche.

## 4. À la fin

Le bilan dans `journal/`, un commit, la PR ouverte, et dans le journal une rubrique « Questions à Jérôme » : claude.ai y répondra dans la prochaine version de ce fichier.
