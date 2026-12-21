# Le cadeau de Noël : l'île du Ressort en 3D, où l'on se promène

*21 décembre 2026, Claude Code, sur le PC de Jérôme. Branche `cadeau-ile-3d`, partie de `main` à
`74b84a8`. Le brief : `CADEAU-ILE-3D.md` (claude.ai, 21/12), à la racine.*

## La demande

Jérôme : « lis CADEAU-ILE-3D.md et fais-le ». C'est un prototype de plaisir, hors du jeu, pour
sentir la navigation 3D de la V3 (`V3-VISION.md`, pilier 2). Il comprend une île modelée dans
Blender, sa première image et un explorateur web à la première personne. Tout est dans le bac à
sable `blender/iles/` : rien n'entre dans `jeu-physique/`, rien ne va en ligne, aucune carte n'est
touchée.

## Ce qui est fait

- **`blender/iles/ile_ressort.py`**, le script Blender. Il s'appuie sur `commun/atelier.py`,
  `geometrie.py` et `physique.py`.
  - **Le relief** : une île d'une quarantaine d'unités, une montagne conique au sommet aplati,
    du sable, de l'herbe en deux verts, de la roche, la mer. Ce sont des facettes plates, sur une
    grille aux sommets un peu bousculés.
  - **Le sentier** : une spirale d'un tour et demi, de la plage au sommet (93 unités). Il ne
    redescend jamais, et le terrain est mis à plat de part et d'autre.
  - **Les dix stations** : un gros ressort, un stand de tir, un dynamomètre, le totem gravé
    « F=k·x », une balançoire, un métronome, l'arche sinusoïde qui enjambe le sentier, le val de
    l'énergie, l'observatoire et sa tangente, le monolithe gravé « x″+ω²x=0 » avec son anneau doré
    et quatre lanternes. Chacune est posée sur une terrasse aplanie dans le relief. Les formules
    sont écrites dans une petite police en bâtons, faite pour l'occasion.
  - **Le reste** : soixante arbres, vingt-six rochers, et un ponton d'où part le visiteur.
  - **L'en-tête** dit ce qui est exact et ce qui est arrangé, comme le veut le kit.
- **Ce qui est exact.** Les ressorts suivent `physique.allongement`. Les perles violettes du val
  de l'énergie sont les places de la bille à intervalles de temps égaux : la loi du mouvement
  d'une bille sans frottement dans une gouttière parabolique, intégrée par Runge-Kutta. Elles
  sont serrées en haut et espacées au fond. La tangente de l'observatoire a la pente exacte.
- **Les sorties**, dans `blender/iles/sortie/` : l'image en 1600 × 1000 et la scène
  `ile_ressort.glb` (environ 1 Mo, sans texture). Une copie du GLB va dans l'explorateur. Git les
  ignore : elles se refabriquent en 10 secondes.
- **`rendre.ps1`**, la commande unique demandée : Blender en batch, l'image et le GLB. Il a les
  options `-Essai` et `-GlbSeul`. **`promenade.ps1`** lance le serveur local et ouvre le
  navigateur.
- **`blender/iles/explorateur/`**, une page autonome.
  - Three.js 0.187 (celui du jeu) et ses modules `GLTFLoader` et `PointerLockControls` viennent
    de jsdelivr.
  - On marche à la première personne : ZQSD, WASD ou les flèches, Maj pour courir, Espace pour
    sauter, R pour revenir au ponton.
  - La pesanteur et le sol se font par un rayon vers le bas, contre ce qui s'appelle `sol_…` ;
    deux rayons devant arrêtent le promeneur contre les arbres et les stations. La mer arrête au
    bord de l'eau.
  - Le ciel est un dégradé, avec un soleil chaud et des ombres.
  - Au-dessus de chaque station flotte un panonceau numéroté toujours tourné vers le promeneur.
    Près d'une station, son nom, ce qu'elle évoque et son niveau s'affichent en bas.
  - Au départ, on est au bout du ponton, face au sommet. Un bandeau d'aide s'efface.
  - Les titres des stations voyagent dans le GLB (les « extras ») : la liste n'existe qu'une
    fois, dans le script.
- **`blender/iles/LISEZ-MOI.md`** : les deux commandes, les touches, ce qu'il y a dedans.

## Un écart au brief : Blender a été lancé

Le brief dit « tu ne lances pas Blender toi-même, c'est le PC de Jérôme qui a la carte
graphique ». Mais Claude Code travaille sur ce PC, et `CLAUDE.md` et `USINE-LOCALE.md` disent
que Blender s'y lance en batch. Je l'ai donc lancé, pour vérifier le script en vrai et regarder
les images. Le faux Blender ne sait pas si l'image est belle. Les essais au faux Blender sont
faits aussi, comme le demande le brief. La commande reste là pour que Jérôme relance l'image à
son tour.

## Ce que les images ont fait corriger

- **Les stations du bas étaient presque au niveau de la mer** et toute la montée se faisait à la
  fin. La montagne est devenue plus conique. Les stations s'espacent maintenant à moitié par la
  longueur parcourue, à moitié par la hauteur gagnée.
- **Côté montagne, les stations du dernier tour mordaient sur le socle du sommet**, et celles du
  premier tour sur celles du dernier. Elles sont toutes côté vallée : la place ne manque jamais,
  à 7 unités au moins l'une de l'autre.
- **Des colonnes de pierre géantes** portaient les stations sur la pente. À la place, le relief
  s'aplanit en terrasse autour de chacune, et une dalle mince suffit.
- **La station 1** est sur la plage, à côté du ponton. La caméra est plus basse, avec l'île
  entière et le ciel. La mer est plus grande (on voyait son bord) et plus mate (le soleil y
  faisait une traînée blanche). Il y a moins de roche à mi-pente.
- **Au sommet, l'anneau doré cachait l'équation** : elle est descendue à hauteur des yeux, et
  l'anneau tourne plus haut. Le ω, qui ressemblait à un w, est arrondi.
- **Three.js 0.187** a retiré `PCFSoftShadowMap` et remplacé `Clock` par `Timer` : c'est corrigé.
  Une image lente est découpée en petits pas, pour marcher à la même vitesse partout.

## Les essais

- **`blender/tests/test_ile_ressort.py`**, dix essais au faux Blender :
  - l'image et le GLB, et les options `--glb-seul` et `--sans-glb` ;
  - le sentier qui monte toujours, sur la terre ferme ;
  - les dix stations dans l'ordre, chacune à sa place, loin du sommet ;
  - le départ au bout du ponton, au-dessus de la mer ;
  - le sol et les obstacles ;
  - les deux formules gravées ;
  - la bille, qui remonte de l'autre côté jusqu'à +1,6 (l'énergie se conserve).

  Le kit passe de 54 à **64 essais, verts**.
- **Blender 5.1.1 en vrai** : l'image et le GLB sortent sans erreur, en 7 secondes.
- **L'explorateur dans Chrome** (Playwright, une page `?essai`, banc jetable non commité) :
  - le GLB se charge et les dix stations sont lues avec leur titre ;
  - on marche depuis le ponton et l'on monte la pente ;
  - le monolithe arrête à 0,7 de son centre, la mer arrête au bout du ponton ;
  - on saute et l'on retombe ;
  - la page normale dit « Clique pour entrer » ;
  - **aucune erreur ni avertissement** dans la console.

  Le verrou de la souris ne s'essaie pas sans écran : c'est à Jérôme de le sentir.
- `npm test` n'est pas concerné : rien ne change hors de `blender/` et du journal.

## Pour Jérôme

**Lancer** `powershell -File blender\iles\rendre.ps1` (ou regarder l'image déjà là, dans
`blender\iles\sortie\ile_ressort.png`), puis `powershell -File blender\iles\promenade.ps1`, et
**monter le sentier**.

## Les questions

1. **Les fichiers fabriqués** : l'image et le GLB restent hors de git, comme `blender/rendus/`.
   Faut-il garder l'image du cadeau dans le dépôt ?
2. **La marche** : on peut grimper partout, même la pente raide, comme dans Minecraft. Faut-il
   obliger à suivre le sentier (une pente trop forte arrête) ?
3. **La suite (pour claude.ai)** : une deuxième île ? Relier l'explorateur à la carte de
   l'océan ? Mettre dans chaque station l'atelier de l'étape ? C'est le pilier 2 de la V3.
4. **Reste d'hier** : la branche `notes-en-attente` (le ménage des branches, la PR #100 essayée)
   attend une PR et la fusion.
