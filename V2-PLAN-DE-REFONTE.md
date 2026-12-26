# Archipel science V2 : le plan de refonte, et les quinze jours qui viennent

*Archipel science — 16 décembre 2026, 03 h. Rédigé par Claude (claude.ai) à la demande de Jérôme, après le diaporama de l'histoire de la conception (`HISTOIRE.md`). Mode plan : rien ne se reconstruit demain ; on continue à travailler de la même façon, et ce document dit vers quoi.*

## 1. La boussole : quatre choses pour les enfants

Tout ce qui suit se juge à ces quatre phrases, dans cet ordre. Ce qui ne sert aucune des quatre attend.

1. **S'entraîner** : des exercices justes, corrigés exactement, qui reviennent sur ce qui est fragile.
2. **Découvrir** les notions de maths et de sciences, et aller aussi loin qu'on en a envie, sans limite de niveau.
3. **Un compte avec ses cartes** : ce qu'on a découvert est à soi, on le voit, on le garde.
4. **Des révisions régulières** qui vérifient qu'on se souvient de ce qu'on a vu.

Le public large est un objectif lointain : les enfants sont les bêta-testeurs, et à partir de maintenant les **testeurs automatiques** font le gros du travail ; Jérôme regarde de temps en temps les notions sur lesquelles ses fils travaillent.

## 2. Le diagnostic, tiré de l'histoire

Dix semaines ont empilé sept couches, chacune bonne, sans jamais réécrire le fil de l'enfant :

| Couche | Ce qu'elle apporte | Ce qu'elle laisse confus |
|---|---|---|
| Algèbre (10/10) | les comptes, le parent, le dragon, les gestes, l'arcade | une **seconde application** avec ses propres onglets (`/exercices`), un raccourci depuis le jeu, deux progressions |
| Le jeu et la carte (11/11) | les épisodes, les îles, la carte isométrique | la carte montre des îles « où l'on joue » et des îles « en construction » au même rang |
| L'océan (12/12) | tout ce qui est prévu, les 294 cartes | un second plan (mers, archipels, îles, sentiers) à côté de la carte : **deux cartes du même monde** |
| Le moule, l'atelier, les parcours | les étapes jouables, les programmes officiels | **l'aller-retour cartes ↔ parcours** : un chapitre cite des étapes de plusieurs îles, l'enfant saute d'île en île, gagne des cartes dans un album qu'il ne voit qu'ailleurs |
| Les trois portes, Ma séance (14/12) | un accueil, une séance d'exercices | trois entrées qui mènent aux mêmes objets par des chemins différents ; « Ma séance » n'existe qu'en seconde |
| Les outils (repère, recherche, cartes à imprimer) | de vrais outils | rangés là où il y avait de la place, pas là où on les cherche |
| La page du parent | tout ce qui remonte, et depuis le 15/12 la planche de relecture des cartes (353 cartes en ligne) | un inventaire, pas un tableau de bord : on ne voit pas « ce que mon fils a vu cette semaine, ce qu'il doit réviser » |

Et trois dettes de contenu : l'album et la révision à intervalles croissants sont conçus depuis le 18/11 (`CONNAISSANCES-ET-MEMOIRE.md` § 5.5) et **pas construits** ; les images sourcées se sont arrêtées au 20/11 ; la première se joue à 16 étapes sur 80.

## 3. La V2 en une phrase

**Une seule application, un seul monde, un seul fil : aujourd'hui, explorer, mon album.** L'enfant ouvre l'application et trouve sa journée ; il va dans le monde quand il veut aller plus loin ; tout ce qu'il gagne tombe dans son album, qui lui propose ses révisions.

### 3.1 Le fil de l'enfant : trois lieux au lieu de sept

| Lieu | Ce qu'on y fait | Ce qui le remplace |
|---|---|---|
| **Aujourd'hui** | une séance de 15 à 20 minutes, composée pour lui : **1 découverte** (la prochaine étape de son chemin), **1 entraînement** (une série de l'Olympiade sur ce qui est fragile), **3 révisions** (les cartes de l'album dont c'est le jour). Rien d'autre sur l'écran. | les trois portes, Ma séance, le raccourci vers les exercices de calcul |
| **Le monde** | la carte, une seule : les îles où l'on joue en clair, les autres dans la brume, les lanternes allumées ; l'océan devient le **zoom arrière** de la même carte (les mers et les archipels), pas un second plan. La recherche et le prof de colle y vivent. | la carte + l'océan + la recherche |
| **Mon album** | ses briques par rangées (les lignées), ses étoiles par archipel, les silhouettes au bout des rangées, les révisions dues ; les outils (le repère, les cartes à imprimer) rangés ici parce qu'ils servent ce qu'on possède. | l'album du Chimiodex, le carnet, le journal, la planche des cartes |

La règle qui supprime l'aller-retour : **une étape se termine sur sa brique, et la brique s'emboîte dans sa rangée sous les yeux de l'enfant** (le geste « emboîter » du moule). Le parcours (le programme officiel) devient ce qui **compose** la séance du jour, pas un lieu où l'on va : l'enfant ne voit jamais « chapitre 7 », il voit « aujourd'hui, la loi de Hooke ».

### 3.2 La révision : la dette la plus ancienne, la plus rentable

Déjà conçue (`CONNAISSANCES-ET-MEMOIRE.md` § 5.5, `CARTES-POKEMON.md` § 4) : la question de verso d'une carte, revue le lendemain, puis à trois jours, dix jours, un mois ; jamais imposée, proposée depuis l'album et dans « Aujourd'hui » ; une révision réussie allume la lanterne de la carte. C'est l'objectif 4, et c'est ce qui donne à l'objectif 3 (le compte) une raison d'exister tous les jours. **C'est le premier chantier de construction de la V2.**

### 3.3 Une seule application

L'ancienne appli Algèbre se dissout dans le jeu : ses exercices de calcul sont déjà l'Olympiade ; ses gestes et ses problèmes de physique deviennent des séries d'entraînement ; le dragon vit au nid de l'album ; l'arcade (les astéroïdes, le casse-briques, le livre des recettes) devient la **salle d'arcade** du monde (`JEUX-DE-CALCUL-…`). Le serveur Node reste : comptes, appareils, progression, journal, page du parent. `/exercices` disparaît quand ses trois morceaux ont leur place.

### 3.4 Hors ligne

Fait les 15-16/12 par Claude Code (route A, `journal/2026-12-15-appli-hors-ligne.md`, PR #66 fusionnée) : **un site installable** plutôt qu'une APK, sur PC et téléphone ; H1 (la copie pour jouer sans réseau sur les appareils rattachés) et H3 (jouer sans réseau, et tout part au retour) sont fusionnées dans `main` et **en ligne depuis le 20/12** ; **H2 (l'icône B, le manifeste, le bouton « Installer ») est faite le 20/12**, avec la **pré-version V2** du test des garçons (branche `pre-version-v2`, `journal/2026-12-20-pre-version-v2.md`). Celle-ci apporte aussi la case « Repartir de zéro » de la page du parent, un essai de fumée de bout en bout (`essais/pre-version.py`) et la check-list `MISE-EN-SERVICE.md`. La V2 étend la réconciliation du retour à l'album et aux révisions. Capacitor n'est plus le chemin.

**L'appli installable partout** (20/12, branche `installable-partout`, `journal/2026-12-20-installable-et-synchro.md`). Jérôme, sur son téléphone (compte parent) : « installation pas possible ». La copie, et donc le service worker dont le navigateur a besoin pour installer, n'était préparée que sur un appareil rattaché à un enfant. Elle l'est désormais sur tout appareil où le site sert le jeu, compte parent compris. Le rattachement ne règle plus que la donnée (« Cet appareil est-il à toi ? », les faits qui n'entrent dans le compte d'un enfant qu'après « Oui ») ; le bouton de retour vers l'exerciseur suit toujours l'adresse de retour. Le service worker a la portée « / », celle de l'adresse de départ du manifeste : vérifié dans Chrome pour le parent, le jeu ouvert seul, une élève depuis l'exerciseur et un appareil non rattaché. En ligne le 20/12 vers 18 h 15 (PR #99). Le même soir, Jérôme garde la copie pour tout appareil et veut installer depuis sa page : elle nomme désormais le même manifeste (PR #100, en ligne vers 19 h 37, essayée sur son téléphone ; `journal/2026-12-20-manifeste-page-parent.md`).

**La synchro pour un serveur intermittent** (20/12, branche `synchro-serveur-intermittent`, `journal/2026-12-20-synchro-serveur-intermittent.md`). Le serveur n'est allumé qu'environ un jour par semaine ; un serveur éteint ne prévient personne, c'est donc l'appli qui le **sonde** (`GET /api/etat`, public, sans session) : au lancement, au retour sur l'onglet ou du réseau, et toutes les quatre minutes tant qu'elle est visible, avec un recul de 1 à 10 minutes quand il dort. Quand il répond, la synchronisation déjà écrite part, et une version plus neuve se prépare (« Une nouvelle version du jeu est prête »). Une ligne discrète en bas de l'accueil dit « Synchronisé le… » ou « Hors ligne depuis le… ». Pas de notifications push. Deux limites, dites dans le journal : un appareil jamais ouvert le jour du serveur attend le suivant (rien n'est perdu) ; et une session d'enfant s'éteint après une heure sans activité, si bien que le dépôt attend que l'enfant se reconnecte une fois, ce jour-là.

### 3.5 La page du parent : un tableau de bord, puis l'administration

Deux pages au lieu d'une :

- **Le tableau de bord** : un onglet par enfant, et sur chaque : *cette semaine* (les notions vues, les cartes gagnées, les révisions faites et dues, le temps passé), *où il en est* (sa rangée la plus avancée, ce qui est fragile d'après l'Olympiade), *ce qu'il a croisé en construction* (les étapes en brume où il a buté : c'est la liste de ce qu'il faut construire ensuite), et « voir son écran ». Trois chiffres par enfant, pas trente.
- **L'administration** : comptes, appareils et codes, remise à neuf, devoirs, cartes à imprimer, mise en ligne, et le **rapport des testeurs automatiques** (le testeur-élève) : ce qui a été pré-validé, ce qui a été rejeté, pourquoi.

### 3.6 Le contenu : la brique, les images, l'usine

- **Le moule de la brique** (`MOULE-DE-LA-BRIQUE.md`, décidé le 16) : à partir de la seconde, A6, deux tailles, les tenons, le verso avec la pastille **et son image sourcée**.
- **Les images d'histoire des sciences** : la règle du 18/11 tient (sources libres, registre des crédits, licence de la numérisation). La pratique s'est arrêtée au 20/11 avec six images, faute de chaîne. La chaîne V2 : pour chaque brique de lycée, Claude propose trois numérisations (Commons, Gallica, Wellcome, Smithsonian, Museo Galileo, NASA, CNRS Images, ESA), Jérôme en retient une d'un tap, la ligne entre au registre, l'usine recadre et intègre. Objectif : **une image par brique de lycée**, aucune carte de primaire ou de collège retouchée.
- **L'usine à contenu** (`USINE-A-CONTENU.md`) : le site en local, Blender en batch, Playwright comme yeux ; trois niveaux d'une même source pour la 3D.
- **La première** (`PREMIERE.md`) : 64 étapes à construire, 32 à créer, par tranches, au nouveau moule.

### 3.7 La qualité sans les enfants

- **Le testeur-élève** (`TESTEUR-ELEVE.md`) tourne **en local** sur chaque tranche, avec ses trois élèves (appliqué, pressé, distrait) ; son rapport est la pré-validation ; Jérôme ne lit que les rejets.
- **Des parcours d'écran automatiques** (Playwright) rejouent le fil de l'enfant de bout en bout : ouvrir, faire la séance du jour, gagner une brique, la voir s'emboîter, réviser le lendemain (avec l'horloge simulée). Ils tournent en intégration continue.
- **Les trois garçons** ne testent plus « tout » : chacun une île par semaine, choisie dans ce que la séance du jour lui propose, et Jérôme regarde cette île-là.

### 3.8 Ce que la V2 ne change pas

Giac et le calcul exact ; l'origine des valeurs toujours dite ; la carte des notions comme colonne vertébrale (1 081 notions, les talons, les filières comme information) ; les parcours comme lecture des programmes ; les règles de fabrication (rien en ligne sans accord, clés jamais renommées, commentaires en français, dates par `git log`, jamais les comptes des enfants, pas de score, pas de verrou, pas de chrono visible).

### 3.9 La lecture à voix haute

*(Ajouté le 21/12/2026 avec le chantier V2-J : le brief de claude.ai y renvoyait.)* Pour un enfant qui lit encore lentement (Lélio, CM2), un 🔊 discret près d'une consigne la lui lit, avec la voix de l'appareil (`SpeechSynthesis`), donc hors ligne et sans rien envoyer au réseau. Le parent l'allume pour chaque enfant sur sa page ; ce n'est jamais imposé (un bouton, pas de lecture automatique). Il est posé d'abord sur l'énoncé de « Ma séance » et sur la découverte de « Ta séance » ; les cartes et les pastilles d'histoire viendront ensuite. **Fait le 21/12** (`journal/2026-12-21-lecture-a-voix-haute.md`).

## 4. Les chantiers de la V2, et leur ordre

| Chantier | Contenu | Dépend de | Taille |
|---|---|---|---|
| **V2-A La révision** | la boîte à cartes : question de verso, intervalles, proposition depuis l'album et dans « Aujourd'hui », la lanterne qui s'allume | rien (tout est conçu) | 4 séances |
| **V2-B Le moule de la brique** | M0 → M5 de `MOULE-DE-LA-BRIQUE.md` ; l'album par rangées ; le geste « emboîter » | A pour la question de verso | 8 séances |
| **V2-C Aujourd'hui** | la séance composée (1 découverte, 1 entraînement, 3 révisions) ; les parcours deviennent le compositeur ; les trois portes disparaissent | A, B (le moule) | 5 séances |
| **V2-D Un seul monde** | l'océan devient le zoom arrière de la carte ; la recherche et le prof de colle (catalogue d'abord, sans IA) dans le monde ; **premier pas fait le 22/12** (`monde/LeMonde.svelte` : la carte et l'océan à un zoom partagé, « Vue d'ensemble » et « entrer », la place gardée ; restent le canevas unique à zoom continu et le prof de colle, `journal/2026-12-22-calculatrice-partout.md`) | rien | 4 séances |
| **V2-E Une seule application** | l'ancienne appli dissoute : gestes et problèmes en séries, dragon au nid, salle d'arcade ; `/exercices` retiré. En trois temps (`V2E-OLYMPIADE-REFLEXION.md`, 22/12) : **E-a fait le 22/12** (l'entraînement de physique de seconde dans « Ma séance », onze gabarits, plusieurs programmes par classe, le pont découverte → entraînement : `journal/2026-12-22-entrainement-physique.md`) ; E-b la salle d'arcade et un compagnon neutre à la place du dragon ; E-c `/exercices` retiré | C | 5 séances |
| **V2-F Le parent** | le tableau de bord, puis l'administration avec le rapport des testeurs | A, et le testeur en local | 4 séances |
| **V2-G Les images** | la chaîne de proposition-choix-registre-intégration ; une image par brique de lycée | l'usine (U0) | au fil de l'eau |
| **V2-H Hors ligne** | la réconciliation du journal et des révisions au retour | A | 3 séances |
| **V2-I La première** | P1 → P7 de `PREMIERE.md`, au nouveau moule | B | 20 séances, au fil de l'eau |
| **V2-J La lecture à voix haute** | un 🔊 sur les consignes, réglé par enfant sur la page du parent, la voix de l'appareil hors ligne (§ 3.9) ; **fait le 21/12** | rien | 1 séance |

Ordre : **A, puis B et D en parallèle, puis C, puis F, E, H**, et G, I en continu. Une séance = une tranche en branche, essais verts, testeur-élève passé, relecture de Jérôme sur les rejets seulement.

**L'état de chaque chantier, au 25/12/2026** (d'après `V2-RESTE-A-FAIRE.md` du 25/12, 18 h ; la V2 est prête à être close après la branche `derniers-fils-de-la-v2`, `journal/2026-12-25-derniers-fils-de-la-v2.md`) :

| Chantier | État |
|---|---|
| V2-A La révision | fait |
| V2-B Le moule de la brique | fait, l'album par rangées compris |
| V2-C Aujourd'hui | fait, devoirs compris ; les portes restent en menu secondaire (décision J11) et leur carte « Ma séance » dit l'entraînement du jour, comme « Aujourd'hui » (25/12) |
| V2-D Un seul monde | fait, sauf le prof de colle (au fil de l'eau) |
| V2-E Une seule application | fait : l'ancienne appli est retirée (23/12) ; le repère neutre à la place du dragon passe en V3 |
| V2-F Le parent | tableau de bord fait ; les réglages ne s'effacent plus (PR #118) ; la page d'administration et le rapport des testeurs, au fil de l'eau |
| V2-G Les images | catalogue fait ; choix et intégration en V3 |
| V2-H Hors ligne | fait |
| V2-I La première | P1 à P5 faits ; P6, P7 au fil de l'eau (45 notions sans étape, parcours encore en préparation) |
| V2-J La lecture à voix haute | faite ; ses finitions en V3 |

## 5. Les quinze jours : du 16 au 31 décembre

Le principe : chaque jour, **Claude Code construit une tranche sur le PC** (l'usine), **Claude (ici) prépare la suivante** et tient `HISTOIRE.md`, **Jérôme lance, relit les rejets, tranche**. Jamais plus d'une décision par jour pour Jérôme. Les deux jours de fête sont libres.

| Jours | Claude Code (le PC) | Claude (ici) | Jérôme |
|---|---|---|---|
| **J1-J2** (16-17) | **U0** : l'usine locale (le prompt de `USINE-A-CONTENU.md`) ; H2, l'icône du site installable | relire le résultat d'U0 ; préparer V2-A (la révision) au format des briefs | lancer U0 ; fusionner `premiere-et-metiers` (4 012 + 798 essais verts) |
| **J3-J4** (18-19) | **V2-A** la révision : question de verso, intervalles, album, lanterne ; parcours d'écran Playwright « réviser le lendemain » | préparer M0 (la brique) ; écrire la commande des 10 premières images (seconde, lot 1) | décider le mot qui remplace « sorte » |
| **J5-J6** (20-21) | **M0 + M2** : `Brique.svelte` deux tailles, la fabrique avec `resume`, `adresse`, `image` ; la première carte de seconde au nouveau moule, capturée | proposer 3 numérisations par image pour le lot 1 (30 liens) ; préparer V2-D | choisir 10 images d'un tap chacune |
| **J7-J8** (22-23) | **M1 + M3** : les trois gestes, l'album par rangées, les silhouettes ; le testeur-élève tourne en local sur La boîte noire au nouveau moule | préparer V2-C (Aujourd'hui) avec une maquette Design de l'écran | regarder la maquette, une décision : la composition de la séance (1 + 1 + 3 ?) |
| **24-25** | — | — | — |
| **J9-J10** (26-27) | **V2-D** un seul monde : l'océan en zoom arrière, la recherche dans le monde | préparer V2-F (le parent) avec une maquette Design du tableau de bord | regarder la maquette |
| **J11-J12** (28-29) | **V2-C** Aujourd'hui : la séance composée, les parcours en compositeur ; parcours d'écran « une journée » | préparer V2-E et V2-H ; images du lot 2 | une décision : les trois portes disparaissent-elles tout à fait ? |
| **J13-J14** (30-31) | **V2-F** le tableau de bord du parent ; M4 commence (lot 1 refait au nouveau moule) | `HISTOIRE.md` et le diaporama à jour ; le plan de janvier | relire le tableau de bord ; regarder une île avec chaque garçon |

À la fin des quinze jours, si tout tient : la révision existe, la brique existe avec ses images, l'album montre les rangées, la séance du jour compose, le parent voit sa semaine, et l'usine a produit ses premières cartes vérifiées sans que les enfants aient servi de testeurs. La première et la dissolution de l'ancienne appli sont les chantiers de janvier.

## 6. Les décisions à prendre, une par jour

1. (J1) Fusionner `premiere-et-metiers` ? → refaite le 16 au matin sur `main` à jour, essais verts : oui.
2. ~~(J3) Le mot qui remplace « sorte »~~ **Décidé le 16/12 : « nature »**, quatre natures de briques (objet, opération, loi, instrument). Dans le code, `natureDeLaNotion` arrive avec M0, `sorteDeLaNotion` reste en alias.
3. (J5) Les dix images du lot 1.
4. (J7) La composition de la séance du jour : 1 découverte + 1 entraînement + 3 révisions, ou autre dosage.
5. (J11) Les trois portes : disparaissent, ou restent comme menu secondaire sous « Aujourd'hui ».
6. (J13) Le tableau de bord : les trois chiffres par enfant.

## 7. Ce que ce plan suppose

Que l'usine tourne dès J2 (sinon tout glisse d'un jour, rien ne casse) ; que Jérôme ne relise que les rejets du testeur et les maquettes ; et qu'on garde la règle : **jamais plus vite que la relecture**, même quand c'est un agent qui relit.
