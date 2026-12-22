# La calculatrice partout, et un seul monde (V2-D, premier pas)

*22/12/2026, Claude Code, sur le PC. Branche `calculatrice-partout`, partie de `main` à `ecd5d11`
(V2-J fusionnée). Brief de claude.ai du 22/12 (`PROCHAINE-TRANCHE.md`). Les deux parties sont dans
une seule PR.*

## Partie A — la calculatrice partout

### Le constat

Ce matin, Jérôme a joué sur le compte de Côme : dans certains exercices, la calculatrice n'apparaissait
pas, et il a dû sortir de l'appli. Le brief avait vu juste : elle n'était montée que dans les défis du
moule (`episodes/moule/DefiDuMoule.svelte`, correctif B du 17/12), et seulement quand le défi la
proposait. Elle manquait dans « Ma séance », les ateliers, les scènes d'épisode, l'Olympiade et le
laboratoire.

### Où elle est montée désormais

- **`clavier/OutilCalculatrice.svelte`**, monté **une seule fois** par `App.svelte`, sur **tout écran
  de jeu** (`Episode !== null`). Cela couvre la séance, les épisodes faits à la main, les étapes du
  moule avec leurs ateliers et leurs défis, l'Olympiade, le laboratoire et le repère. Plus aucun écran
  n'a à penser à l'inclure.
- C'est une **pastille ronde, en bas à gauche** : une calculatrice dessinée, « Ouvrir la calculatrice »
  pour les lecteurs d'écran. Elle ouvre un **tiroir** en bas de l'écran, qui ne monte pas plus haut que
  les trois quarts de l'écran. Le tiroir contient **le même** `Calculatrice.svelte`, sans copie : la
  case, le pavé, la valeur exacte par défaut et la valeur décimale à la demande, calculées par Giac,
  hors ligne.
- **L'état du tiroir est partagé** (`clavier/outil-calculatrice.svelte.js`). La calculatrice n'est
  créée qu'à la première ouverture. Ensuite elle est seulement cachée : son calcul reste quand on
  ferme le tiroir, et d'un exercice au suivant. Quand on quitte l'écran de jeu, le tiroir se referme.
- **La place en bas.** Tant que l'outil est là, la page gagne 76 px de marge en bas, si bien que la
  pastille ne cache jamais le dernier bouton une fois la page défilée. Tiroir ouvert, la marge prend la
  hauteur du tiroir : l'enfant peut faire remonter sa case au-dessus du tiroir, et garder sous les yeux
  la question, sa case et la calculatrice.
- **Pourquoi à gauche, et sans mot.** Le brief disait « un coin bas ». En bas à droite, la première
  capture du banc montrait la pastille posée sur la touche « Valider » du pavé de « Ma séance » (tant
  qu'on ne fait pas défiler). Dans le jeu, les actions principales sont presque toujours à droite. À
  gauche, elle couvre au pire la touche « ← ».

### Comment `DefiDuMoule` s'y fond

Son tiroir à lui est supprimé, avec l'import de `Calculatrice` et l'état `calculatriceOuverte`. Le
bouton « Calculatrice » reste sur les défis qui la proposent (`calculatriceProposee`, inchangé) : ce
n'est plus qu'un **raccourci**, posé près de la case du défi, qui ouvre **le tiroir commun** (« Fermer
la calculatrice » quand il est ouvert). Il n'ouvre pas le tiroir de lui-même : le tiroir couvrirait le
défi. Sur un défi qui ne la propose pas (`calculatrice: false`, ou un défi « choix »), il n'y a pas de
raccourci, mais la pastille reste joignable.

### Les contextes masqués

L'outil n'est pas monté sur les écrans de passage, où rien ne se calcule : « Ta séance », le monde
(la carte et l'océan), les portes, « Mon album », les chapitres et la révision. La révision est une
mémoire, pas un calcul : l'enfant retourne la carte et dit s'il savait. Partout où l'on résout quelque
chose, la pastille est là par défaut, même là où elle sert peu (une scène de lecture d'épisode, le
repère) : le brief disait « en cas de doute, montre-la ».

### Un défaut de la calculatrice, trouvé en route (corrigé)

Le banc a trouvé un défaut antérieur à cette tranche : **1/3 + 1/6, tapé au pavé, rendait
« frac13+frac16 »** au lieu de 1/2. MathLive écrit `\frac13` sans accolades pour une fraction de deux
chiffres, et `latexVersCalcul` ne lisait que `\frac{1}{3}`. Les essais du 17/12 ne passaient que par
des formes avec accolades (cos(π/6) donne `\frac{\pi}{6}`). C'est probablement aussi ce qu'a rencontré
Jérôme dans les défis. La correction est dans `calculatrice.js` : une petite fonction,
`accoladerLesArguments`, pose d'abord les accolades autour des arguments d'un seul signe de `\frac`,
`\sqrt` et `^`, à toutes les profondeurs. La suite de la traduction ne change pas, ni le jugement des
exercices : la calculatrice ne juge toujours rien.

## Partie B — un seul monde (V2-D, premier pas)

### Le lieu « Le monde »

- **`monde/LeMonde.svelte`** tient la carte (`carte/Carte.svelte`, le près) et l'océan
  (`ocean/Ocean.svelte`, le loin) à un **niveau de zoom partagé** (`"pres"` / `"loin"`). Les deux dessins
  restent deux rendus : les fondre en un seul canevas à zoom continu, c'est pour plus tard.
- **`monde/zoom.js`** contient la logique, sans écran : `lieuDuRecul(etape)` donne l'archipel de l'île de
  l'étape ; `peutEntrer(cle)` ne laisse entrer que dans une île où l'on joue ; `ouvertureDeLaCarte(...)`
  dit sur quelle étape la carte se rouvre ; `zoomDeDepart` lit l'adresse.
- **`App.svelte`** : les vues `carte` et `ocean` deviennent une seule vue, `monde`. `voirLOcean` et
  `voirLaCarte` ne font plus que régler le zoom avant d'entrer. `#carte` et `#chercher` ouvrent le monde
  de près, `#ocean…` de loin. (Au passage : `#chercher` tombait sur les portes depuis le 14/12 ; il
  ouvre de nouveau la carte avec la recherche.)

### Le zoom avant et arrière

- **Reculer** : sur la carte, « Vue d'ensemble » (une loupe « − ») remplace le bouton « Océan ». Il pose
  l'océan **sur l'archipel de l'île de l'étape choisie**, pas en haut de l'océan.
- **Avancer** : sur l'océan, **toucher une île où l'on joue y entre**, et la carte s'ouvre sur cette
  île, dans sa région. « De près » (une loupe « + ») remplace « ← Carte » et revient sur la carte, à
  l'étape qu'on y regardait. La fiche d'une île jouable reste à un toucher, par un petit bouton
  « Sa fiche » sous l'île ; son bouton s'appelle désormais « Entrer sur l'île » (c'était « Voir l'île
  sur la carte »).
- **Une île en construction, en préparation ou dans la brume garde l'océan** : sa fiche, sans bouton
  pour entrer. Cela vaut aussi pour les îles dessinées sur la carte sans étape jouable (serveur, site,
  données…), qui avaient jusque-là « Voir l'île sur la carte » : le brief le demandait ainsi.
- Les deux barres disent **« Le monde »**. Le fil d'Ariane de l'océan reste la navigation du loin
  (« L'océan › La mer d'école › Les Nombres »). Sur un petit téléphone (400 px et moins), les deux
  boutons de zoom n'ont que leur loupe, et leur nom reste dit aux lecteurs d'écran.

### La place partagée et gardée

`App.svelte` garde trois choses : le zoom, le lieu de l'océan (comme avant) et un **souvenir de la
carte** (`{ etape, dernier }`, que la carte envoie par `auRegarder` chaque fois que l'étape choisie
change). En revenant dans le monde, on retrouve donc le même zoom au même endroit : la même étape de
près, le même archipel de loin. Une exception : si un épisode a été ouvert entre-temps, le pion a
bougé, et la carte le suit, comme avant. En entrant dans l'île qu'on regardait, on retrouve aussi son
étape.

### Les entrées

- Le lieu « **Le monde** » d'« Aujourd'hui » entre maintenant dans le monde. Jusque-là, il ouvrait les
  portes. Les portes restent derrière « Revenir à l'ancien accueil » et `#portes` (décision J11).
- **« Accueil »**, de la carte comme de l'océan, quitte le monde **vers l'endroit d'où l'on y était
  entré** : « Ta séance » pour un enfant, les portes sinon. Jusque-là, le bouton de la carte menait
  toujours aux portes. L'océan n'avait pas de sortie.
- Dans « Ta séance », quand la séance est finie, « Explorer l'océan » et « La carte des îles » sont
  gardés : ce sont deux entrées dans le même monde, l'une de loin, l'autre de près (voir la question 3).
- « Explorer » des portes, la liste et les chapitres entrent dans le monde de près, comme avant.

### La recherche (et le prof de colle)

La recherche est joignable des deux côtés (« Chercher » dans chaque barre), comme avant. Une étape
trouvée depuis l'océan s'ouvre de près, sur elle. **Le prof de colle n'existe pas encore dans le
code** : c'est le chantier C de `CARTOGRAPHIE-BRIQUES-ET-ASSISTANT.md`. Rien n'est donc branché pour
lui, mais sa place est dans « Le monde » (question 2).

Le pincement (zoom à deux doigts) n'est pas fait : sur la carte, il entrerait en conflit avec le zoom
du navigateur. Le geste reste celui des deux boutons.

## Rien d'autre ne change

Ni la progression, ni les cartes, ni les états d'étape, ni les clés. Aucune clé n'a été renommée. Pas
de score, pas de verrou, pas de chrono. Le jeu marche hors ligne.

## La vérification

- **`src/monde/zoom.test.js`** (14 essais) : reculer se pose sur l'archipel, pour chaque étape de chaque
  île de la carte ; seule une île jouable fait entrer ; la place est gardée (et le pion suivi après un
  épisode) ; une étape cherchée passe avant tout ; l'adresse.
- **`src/clavier/calculatrice.test.js`** (un essai de plus et un cas avec le vrai Giac) : `\frac13`,
  `\sqrt2`, `\frac{\pi}6`, `\frac\pi6`, `2^3` ; 1/3 + 1/6 tapé au pavé rend 1/2 et 0,5.
- **Le banc `jeu-physique/essais/calculatrice_partout.py`**, avec le vrai serveur, des données
  jetables et zoe (2nde) : **31/31**. Il vérifie que la pastille est absente des écrans de passage.
  Dans « Ma séance », une scène de l'épisode 2 et l'atelier des gestes de pente3, elle est là, et
  1/3 + 1/6 donne 1/2 puis 0,5. Le calcul est gardé quand on ferme et rouvre le tiroir. La marge du bas
  est là. Le raccourci du défi « nombre » ouvre le même tiroir, et la case du défi remonte au-dessus
  du tiroir ouvert. Le défi « choix » n'a pas de raccourci, mais la pastille reste. **Hors ligne**, le
  jeu rouvert depuis l'appareil calcule encore. Captures : `essais/captures/calculatrice-partout-*.png`.
- **Le banc `jeu-physique/essais/un_seul_monde.py`**, avec le jeu compilé, sans hôte : **27/27**. Il
  suit un chemin d'enfant : « Le monde » ouvre la carte ; « Vue d'ensemble » mène à l'océan sur
  l'archipel des Nombres. Toucher « Sous zéro » y entre, à cette île. « Sa fiche » et « Entrer sur
  l'île » marchent ; « serveur », en construction, garde l'océan. On quitte puis on revient, de près
  comme de loin, et on retrouve l'endroit. La recherche marche des deux côtés, et une étape trouvée de
  loin s'ouvre de près. Captures : `essais/captures/un-seul-monde-*.png`.
- **Les anciens bancs** mis aux nouveaux noms de boutons : `calculatrice.py` (vert), `jouer_ocean.py`,
  `jouer_nombres.py`, `jouer_formes.py`. Ces trois derniers avaient déjà des chiffres dépassés (le
  nombre d'îles prévues, « cinq îles en construction ») ; seuls les boutons y ont été changés.
  `pre-version.py` et `lecture_a_voix_haute.py` ont été relancés (voir le bilan de la PR).
- **`npm test` à la racine : vert**. `commun` 58 ; appli 842, dont 835 réussis et 7 sautés sous
  Windows ; jeu 4 504 (161 fichiers).
- **Le testeur-élève n'est pas passé.** Il joue une île en ligne, environ 7 $ et 15 min par passage, et
  ne se lance que si Jérôme le demande (`essais/testeur/LISEZ-MOI.md`). Les deux bancs jouent les
  mêmes chemins à sa place.

## Les questions

1. **La pastille en bas à gauche, sans mot** : est-ce que ça convient sur le téléphone de Côme et sur
   celui de Lélio ? Ou faut-il le mot « Calculatrice » à côté de l'icône, quitte à ce que la pastille
   couvre une touche de plus ? — Jérôme, à l'essai.
2. **Le prof de colle** n'existe pas encore. Faut-il le construire maintenant, dans le monde (le
   catalogue des vingt grandes questions, sans IA), ou après V2-E ? — Jérôme et claude.ai.
3. **« Explorer l'océan » et « La carte des îles »** (« Ta séance », séance finie) : garder les deux
   entrées, ou n'en laisser qu'une, « Explorer le monde » ? — Jérôme.
4. **Les îles dessinées sans étape jouable** (les Applications, serveur, chemin, ia) n'ont plus de
   bouton vers la carte depuis l'océan, comme le brief le demandait. Elles restent sur la carte, et
   on peut les y voir en entrant dans une île voisine. Est-ce que ça convient ? — Jérôme.
5. **Toucher une île jouable dans l'archipel y entre directement**, et la fiche est derrière « Sa
   fiche ». L'autre lecture du brief était de passer toujours par la fiche, puis « Entrer sur l'île ».
   — Jérôme, à l'essai.
