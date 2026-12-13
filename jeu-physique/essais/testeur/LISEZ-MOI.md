# Le banc du testeur

Ce dossier contient les outils du **testeur élève** (`TESTEUR-ELEVE.md`, à la racine du dépôt) : un agent qui joue une île sur le site en ligne, comme un élève de 15 ans, et écrit un rapport de pré-validation. Il est écrit pour le **bâtisseur** (Claude Code) et pour Jérôme. Le testeur, lui, ne lit jamais ce fichier : il ne voit que son dossier, hors du dépôt.

| Fichier | Ce qu'il est |
|---|---|
| `banc.py` | **le banc** : Chrome, sans écran, à la taille d'un téléphone (390 × 844), ouvert sur le site, connecté avec le compte `test`, qui reste ouvert entre deux commandes. Copié chez le testeur. |
| `MODE-D-EMPLOI-DU-TESTEUR.md` | ce que le testeur sait de son dossier et du banc. Copié chez le testeur. |
| `test_banc.py` | les essais du banc, sans navigateur (`python3 -m unittest test_banc`, ici ; lancés aussi par GitHub). |
| `serveur_d_essai.mjs` | un serveur de l'appli lancé à la main, avec des données jetables, pour essayer le banc sans toucher au site en ligne. |

Les tranches : T1, le sac (`src/testeur/sac.js`, `npm run sac`) ; T2, ce banc ; T3, la définition de l'agent ; T4, le premier passage. Les rapports du testeur seront rangés dans `rapports/`, ici, par le bâtisseur.

## 1. Préparer le dossier du testeur

Depuis `jeu-physique/`, sous **molina** (c'est molina qui a Playwright et Chrome) :

```
npm run testeur -- fin-de-3e /home/molina/testeur-eleve
```

L'outil (`outils/testeur/deposer.mjs`) y écrit le sac `sac-fin-de-3e.json`, copie `banc.py` et `MODE-D-EMPLOI-DU-TESTEUR.md`, et crée `captures/`, `carnets/` et `rapports/`. Il refuse un dossier dans le dépôt. On le relance après chaque changement de la carte ou du banc : il ne touche jamais aux carnets, aux rapports, aux photos ni à `.banc/` (le profil de Chrome).

## 2. Ouvrir le banc

**Le mot de passe du compte `test` ne passe jamais par Claude.** C'est Jérôme qui ouvre le banc, dans un terminal à lui (une autre fenêtre tmux, pas une commande donnée à Claude) :

```
python3 /home/molina/testeur-eleve/banc.py ouvrir
```

Le banc demande le mot de passe, sans l'afficher. (S'il trouve la variable `ARCHIPEL_TEST_MDP`, il la prend sans rien demander.) Puis il lance son serveur en arrière-plan, sous molina, et se connecte.

**La première fois**, le site ne connaît pas cet appareil : le banc demande un code d'autorisation, à taper dans la même fenêtre. Le code se tire dans une autre fenêtre, valable dix minutes :

```
cd /home/molina/APK_math_physique/olympiade
docker compose exec algebre node outils/compte.js code test
```

(ou sur la page parent, « Appareils »). Si le banc a été ouvert sans terminal, le code se donne ensuite par `python3 banc.py code <six chiffres>`.

Ensuite, le banc reste ouvert jusqu'à `python3 banc.py fermer` ou un redémarrage du serveur. Pour le rouvrir, le mot de passe suffit : Chrome garde son profil dans `.banc/profil-chrome`, et le cookie de l'appareil dure quatre cents jours. L'appareil apparaît sur la page parent sous le nom « Linux · Chrome ».

`python3 banc.py etat` dit si le banc est ouvert et connecté. Si la session se ferme (une heure sans activité), le banc se reconnecte seul au geste suivant, et le dit au testeur.

## 3. Avant chaque élève

Chaque élève (l'appliqué, le pressé, le distrait) part d'un joueur qui n'a rien fait :

```
cd /home/molina/APK_math_physique/olympiade
docker compose exec algebre node outils/compte.js remettre-a-neuf test     (retaper « test » pour confirmer)
python3 /home/molina/testeur-eleve/banc.py vider
```

La remise à neuf efface le parcours du compte `test` sur le serveur ; `vider` efface ce que le jeu garde sur l'appareil du banc (le stockage local), sans toucher au cookie de l'appareil. Le testeur ne lance jamais ces commandes.

## 4. Ce que le banc garantit, et ce qu'il ne garantit pas

- **Le mot de passe** : `ouvrir` le lit dans la variable ou au clavier, et le passe au serveur du banc par un tube (pas par son environnement, que d'autres programmes pourraient relire). Le serveur le donne directement au site (`/api/connexion`), jamais à un formulaire : aucun navigateur ne peut le retenir. Il n'est écrit dans aucun fichier, aucune commande ne le rend, et Chrome n'en hérite pas.
- **Le compte** est toujours `test`, écrit en dur : le banc ne sait pas se connecter à un autre.
- **Le site** : le banc ne suit pas un lien vers un autre site, et n'a pas de commande pour taper une adresse. Le testeur atteint une étape en touchant, comme un élève ; il ne peut pas sauter à une étape par son adresse.
- **Ce que le testeur a fait** : `.banc/journal.txt` garde une ligne par commande (heure, commande, réponse, adresse de la page). Un code d'autorisation n'y est jamais écrit.
- **Ce qu'il ne garantit pas : l'indépendance.** Le testeur tourne sous root, comme Claude Code : rien ne l'empêche matériellement de lire le dépôt. Le contrôle se fait après chaque passage, en relisant ce qu'il a ouvert (voir `TESTEUR-ELEVE.md` et le journal du 12/12/2026).

## 5. Ce que le banc montre au testeur

- `lire` : le texte visible de la page, puis la liste numérotée de ce qu'on peut toucher (boutons, liens, champs, glissières), avec leur état (grisé, coché, choisi, vide, valeur, « plus bas, il faut défiler »). Quand une fenêtre est ouverte par-dessus la page, seule elle est listée.
- Les formules KaTeX sont remplacées, le temps de la lecture, par leur LaTeX entre ⟦ ⟧ : sinon le texte d'une formule sort deux fois, mélangé.
- Après chaque geste, le banc attend que l'écran se calme (0,6 s) et rend l'écran nouveau.
- Les gestes sont ceux d'un doigt : `toucher` et `toucher-a` sont des touchers, `glisser` envoie de vrais événements tactiles (un dessin qui ne réagit qu'à la souris ne réagira pas : c'est ce qu'on veut savoir).
- Les photos sont à l'échelle de l'écran (un pixel = un point), pour que le testeur lise sur la photo où toucher.
- Ce que la page signale (une erreur JavaScript, une réponse 404 ou 500 du site, une requête qui échoue) est ajouté à la réponse, sous « ⚠ La page a signalé ».

## 6. Essayer le banc sans toucher au site en ligne

Après un changement du banc, on l'essaie sur un serveur lancé à la main (voir l'en-tête de `serveur_d_essai.mjs`) :

```
cd jeu-physique && npm run build
cd essais/testeur
MDP_ESSAI=<jetable> node serveur_d_essai.mjs <dossier de données jetable>          (en arrière-plan)
npm run testeur -- fin-de-3e /home/molina/banc-essai                              (depuis jeu-physique, sous molina)
ARCHIPEL_ADRESSE=http://127.0.0.1:3999 ARCHIPEL_TEST_MDP=<jetable> python3 /home/molina/banc-essai/banc.py ouvrir
```

Puis le code (`DATA=<dossier> SESSION_SECRET=secret-d-essai-local node outils/compte.js code test`, depuis `olympiade/`), et quelques gestes. Essayé ainsi le 13/12/2026 : l'accueil, « Explorer », l'étape « Le verre retourné » jusqu'à la réglette (réglée, puis glissée au doigt), la recherche (un champ écrit, la touche Entrée), les deux fenêtres de la page des exercices, « Se déconnecter » (le banc s'est reconnecté seul, sans code), `vider` (le jeu a reposé sa question « Cet appareil est-il à toi ? »), un mauvais mot de passe, un mauvais code, et l'ouverture au clavier.
