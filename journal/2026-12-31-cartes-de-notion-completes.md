# Les cartes de notion du lycée, et leurs dessins — 31 décembre 2026

Branche `cartes-de-notion-complete`, partie de `567a0d9`. Première PR du brief
`TRANCHE-CARTES-DE-NOTION-COMPLETE.md` (partie 3), faite sur le serveur à la demande de Jérôme.
**Ni fusionnée ni en ligne : Jérôme décide.** La seconde PR (partie 4, les dessins qui se jouent) attend
« fais la seconde PR ».

## Ce qui entre

- **322 cartes de notion, 23 lots, toutes validées par Jérôme** ; 321 dessins. Le zip
  `cartes-de-notion-complet.zip` a été déballé puis supprimé, il n'est pas dans le dépôt.
- `notions-neuves.patch` appliqué tel quel : trois talons de terminale (`evaporateur`,
  `compresseur-et-condenseur`, `detendeur`) et deux noms corrigés. **694 talons, dont 332 en physique.**
- Les 46 JSON sont dans `jeu-physique/outils/ocean/sources/` ; la fabrique déclare les lots dans l'ordre du
  brief (`LOTS_DES_CARTES_DE_NOTION`) et écrit un cinquième fichier, `src/ocean/dessins-de-notion.js`.
- Aucun texte de carte récrit, aucune clé renommée, aucun champ « validee » touché.

## Les dessins

- **À part des textes, chargés à la demande.** `dessins-de-notion.svelte.js` demande le fichier à la première
  carte qui a un dessin à montrer. Si la demande échoue, la carte montre sa formule, comme avant.
- **La brique va chercher son dessin elle-même**, par le champ `illustration` : aucun écran n'a changé pour
  le lui passer. Sans dessin (`comparaison-additive-multiplicative`), le recto garde la formule. La formule
  se lit toujours au verso.
- **Peints comme Jérôme les a relus** : les classes de l'ancienne carte, en couleurs, pas en deux tons.
- **Chaque pose a ses identifiants** (`dessinAutonome`) : ceux du dessin et les dégradés qu'il emprunte sont
  préfixés par un mot propre à la brique. La même carte s'affiche deux fois sur une page (l'album et la
  boîte) sans que l'une éteigne l'autre. Le banc le vérifie.
- **Les boutons sont cachés, pas retirés** : `[data-choix] { display: none }`. 119 boutons dans 40 dessins,
  tous leurs `data-…` gardés pour la seconde PR.
- **Les trois animations restent** (les organes du frigo), sauf si l'appareil demande moins d'animations.
- Un dessin est posé tel quel dans la page : un essai refuse tout script, lien, image, adresse, gestionnaire
  d'événement, et tout dégradé inconnu (`defautsDUnDessin`).

## « À lire »

- La première et la terminale n'ont pas de parcours : leurs cartes se prennent **par le cycle de la notion**
  (`1re` ; `Tle` et `TleX`). La seconde garde sa règle (les notions que ses parcours laissent sans étape).
- **« Plus loin que ma classe »**, pour tous, repliée, par classe puis par île.
- Vu au banc : seconde 26 cartes, puis 296 plus loin (première 127, terminale 169) ; terminale 169 (47 de
  maths, 6 de maths expertes, 80 de physique, 36 de chimie) ; parent 322, d'un bloc ; 4e : rien de sa
  classe, 322 plus loin. Aucune mention « en relecture ».

## Les captures

Dans `journal/2026-12-31-cartes-de-notion-completes/`, au téléphone (390 px) : trois cartes en couleurs
(`carte-combustion-incomplete.png`, `carte-montage-a-reflux.png`, `carte-synthese-soustractive.png`), la
première une fois lue (`carte-combustion-incomplete-lue.png`), « À lire » en seconde (`a-lire-seconde.png`,
`a-lire-seconde-plus-loin.png`) et en terminale (`a-lire-terminale.png`).

## Le poids

Mesuré sur `dist` après `npm run build`, avant (`567a0d9`) et après :

| | avant | après |
|---|---|---|
| le jeu assemblé, en tout | 30 748 619 octets | 32 129 797 (+ 1,38 Mo) |
| le fichier principal `jeu-*.js` | 2 961 596 (896 628 compressé) | 3 332 409 (1 029 746 compressé) |
| les dessins, à la demande | — | 983 658 (166 024 compressé) |
| la copie hors ligne | 244 fichiers | 245 fichiers, + 1,38 Mo |

Les textes des 296 cartes neuves pèsent 371 Ko dans le fichier principal. Hors ligne, les dessins sont dans la
copie : le banc ouvre une carte sans réseau, dessin compris.

## Un défaut trouvé en route, corrigé

L'album se figeait quand beaucoup de cartes étaient lues : avec 150 cartes lues, 21 s pour s'ouvrir et 15 s
pour refermer une carte (0,4 s sans carte lue). Chaque brique mesurait son verso, même une vignette grise
que rien ne retourne, et le remesurait à chaque carte refermée. Trois réglages :

- une mesure ne repart que si la carte change vraiment (par sa clé, plus par l'objet) ;
- **le verso d'une carte grise en vignette ne se mesure plus** : personne ne le voit. Les cartes d'étape
  gardent leur réglage (le banc de la brique mesure leurs versos, même cachés) ;
- une carte lue hors de l'écran n'est ni mise en place ni peinte (`content-visibility`).

Après : 5,5 s pour s'ouvrir (5 s pour un album sans carte lue, au même banc) et 1,4 s pour refermer.

## Les essais

- Jeu : 5 032 passés (4 996 avant). Appli 840, commun 110, inchangés.
- `carte-de-notion.test.js` compte **par lot** (cartes, validées, pastilles écrites, pastilles vérifiées), plus
  jamais sur le total. Le cas « en relecture » reste essayé, avec une carte fictive.
- `essais/cartes_de_notion.py`, cinq parties à lancer en même temps : 57 vérifications, toutes passées. Les
  322 cartes sont ouvertes recto et verso à 390 et 360 px : rien ne déborde, aucune formule en rouge.
  `serveur_hors_ligne.mjs` accepte des élèves en plus (`COMPTES_EN_PLUS`) : le banc y met un élève de terminale.

- Bancs voisins : `mon-album.py`, `jouer_hors_ligne.py` (43 sur 43), `visite_guidee.py`, `relecture.py` passent.
- **`brique.py` ne va pas au bout sur le serveur, et ce n'est pas cette tranche** : ses six premières parties
  passent (257 vérifications), puis la septième attend la planche des cartes 10 s. Sur ce serveur la planche
  met 26,8 s à s'ouvrir, autant sur `567a0d9` que sur cette branche (mesuré sur les deux). À relancer sur le PC.
- Lancer plus de trois bancs à la fois sur le serveur fait sauter des délais sans qu'aucune vérification échoue.

## Fautes notées, pas corrigées

- **`intersections-dans-l-espace`** : le « z » en haut de l'axe touche le bord du dessin, il est rogné d'un
  ou deux pixels. Seul mot dans ce cas sur 321 dessins.
- Je n'ai relu aucun texte de carte : le banc ne voit que ce qui déborde ou que KaTeX refuse.

## Questions pour Jérôme

- **Couleur et gris.** J'ai compris : « à lire », le dessin a ses couleurs ; « lue, pas encore jouée », il
  est gris comme la carte. C'est mon interprétation du brief.
- **« Plus loin que ma classe » au primaire et au collège** : un élève de CE2 y trouve les 322 cartes du
  lycée (repliées). Conforme au brief (« pour tous ») ; à confirmer pour Lélio.
- **Le parent** voit les 322 cartes par île, sans rangement par classe. Lui donner les trois classes ?
- **Reste de lenteur** : avec 150 cartes lues, refermer une carte prend encore 1,4 s au banc. C'est du
  rendu (le calcul de l'album prend 2 ms). À reprendre si un téléphone le montre.
- Le dessin garde sa proportion (320 × 200) : sur une carte large, deux marges crème l'encadrent.

## Noté aussi

**`567a0d9` (PR #126) est en ligne depuis le 31/12, vers 13 h 20** (heure de Paris), à la demande de Jérôme :
le jeu seul, le conteneur n'a pas été recréé. Retour arrière : `82600b3`, image et données
`avant-2026-12-31-1217-arcade-question`.
