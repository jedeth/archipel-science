# Le banc du testeur

Ce dossier contient les outils du **testeur élève** (`TESTEUR-ELEVE.md`, à la racine du dépôt) : un agent qui joue une île sur le site en ligne, comme un élève de 15 ans, et écrit un rapport de pré-validation. Il est écrit pour le **bâtisseur** (Claude Code) et pour Jérôme. Le testeur, lui, ne lit jamais ce fichier : il ne voit que son dossier, hors du dépôt.

| Fichier | Ce qu'il est |
|---|---|
| `banc.py` | **le banc** : Chrome, sans écran, à la taille d'un téléphone (390 × 844), ouvert sur le site, connecté avec le compte `test`, qui reste ouvert entre deux commandes. Copié chez le testeur. |
| `MODE-D-EMPLOI-DU-TESTEUR.md` | ce que le testeur sait de son dossier et du banc. Copié chez le testeur. |
| `MODELE-DE-RAPPORT.md` | la forme de ses rapports. Copié chez le testeur. |
| `testeur-eleve.md` | **la définition de l'agent** : qui il est, ce qu'il sait, la question qu'il se pose à chaque étape, les trois élèves, ce qu'il rend. Installée dans `/root/.claude/agents/`. |
| `lancer.py` | **le lanceur** : installe la définition et la garde, et lance une partie dans une séance de Claude Code à part. |
| `controler.py` | **la garde** (avant chaque outil du testeur) et **le contrôle** (après la partie, en relisant sa trace). Installé dans `/root/.claude/testeur-eleve/`. |
| `test_*.py` | les essais, sans navigateur ni Claude (`python3 -m unittest discover -s . -p "test_*.py"`, ici ; lancés aussi par GitHub). |
| `serveur_d_essai.mjs` | un serveur de l'appli lancé à la main, avec des données jetables, pour essayer le banc sans toucher au site en ligne. |

Les tranches : T1, le sac (`src/testeur/sac.js`, `npm run sac`) ; T2, ce banc ; T3, la définition de l'agent, son lanceur, sa garde et son contrôle ; T4, le premier passage. Les rapports du testeur seront rangés dans `rapports/`, ici, par le bâtisseur.

## 1. Préparer le dossier du testeur

Depuis `jeu-physique/`, sous **molina** (c'est molina qui a Playwright et Chrome) :

```
npm run testeur -- fin-de-3e /home/molina/testeur-eleve
```

L'outil (`outils/testeur/deposer.mjs`) y écrit le sac `sac-fin-de-3e.json`, copie `banc.py`, `MODE-D-EMPLOI-DU-TESTEUR.md` et `MODELE-DE-RAPPORT.md`, et crée `captures/`, `carnets/` et `rapports/`. Il refuse un dossier dans le dépôt. On le relance après chaque changement de la carte ou du banc : il ne touche jamais aux carnets, aux rapports, aux photos ni à `.banc/` (le profil de Chrome).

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

## 3. Lancer une partie

Une fois, puis après chaque changement de `testeur-eleve.md` ou de `controler.py` (le lanceur refuse de jouer si les copies installées ne sont pas celles du dépôt) :

```
python3 lancer.py installer
```

Puis, pour chaque élève (sous root, en arrière-plan : une île prend du temps) :

```
python3 lancer.py jouer "La boîte noire" applique --neuf
```

`--neuf` fait d'abord ce qu'il faut **avant chaque élève**, pour qu'il parte d'un joueur qui n'a rien fait : la remise à neuf du compte `test` sur le site (`compte.js remettre-a-neuf test`, dans le conteneur de l'appli, la confirmation donnée par un tube), puis `banc.py vider` (ce que le jeu garde sur l'appareil du banc ; le cookie de l'appareil reste). Le testeur ne lance jamais ces commandes.

Le lanceur vérifie que le banc est connecté, lance la séance du testeur depuis son dossier, garde le résultat (`/root/.claude/testeur-eleve/passages/`), imprime la réponse du testeur, puis le contrôle de sa trace. Le rapport est dans `/home/molina/testeur-eleve/rapports/`. `python3 lancer.py commande "<île>" <élève>` imprime la commande sans rien lancer.

## 4. Pourquoi une séance à part, et ce qui l'enferme

**Un sous-agent lancé depuis une séance de `/opt/algebre` reçoit le `CLAUDE.md` de cette séance, la note de reprise (`REPRISE.md`, qui parle du journal et des îles) et la mémoire du projet** : vérifié le 13/12/2026 sur la trace d'un sous-agent. Le testeur saurait ce que sont les îles avant de les jouer. Il joue donc dans une séance de Claude Code à lui (`claude -p`), partie de son dossier :

- **ni `CLAUDE.md`, ni mémoire, ni état git** : son dossier n'en a pas, la mémoire est coupée (`autoMemoryEnabled: false`, `CLAUDE_CODE_DISABLE_AUTO_MEMORY`), et les réglages de root ne sont pas chargés (`--setting-sources project,local` : ni ses crochets, ni ses agents ; la définition est passée par `--agents`, lue dans la copie installée) ; aucun serveur MCP (`--strict-mcp-config`) ;
- **quatre outils** : Bash, Read, Write, Edit ;
- **tout ce qui n'est pas permis est refusé sans question** (`--permission-mode dontAsk`). Permis : les commandes du banc, lire son dossier, écrire dans `carnets/` et `rapports/`. Interdit, même au milieu du permis : les commandes du banc réservées au bâtisseur (`ouvrir`, `code`, `etat`, `vider`, `fermer`) et `.banc/` ;
- **la garde** (`controler.py --garde`, un crochet PreToolUse) juge chaque outil avant qu'il serve et bloque, avec la raison, ce qui sort de son dossier : un chemin relatif lu ailleurs, `..`, un `cd` ailleurs, une autre commande que le banc, une écriture hors de ses carnets et rapports ;
- **le contrôle après coup** (`controler.py --dernier`, que le lanceur lance seul) relit la trace de la séance et classe chaque outil : « banc », « dossier », « HORS » (bloqué ou passé). « Propre » : il n'a utilisé que le banc et son dossier.

Essayé le 13/12/2026, sans partie (huit tours, 0,13 $) : lire son mode d'emploi, `banc.py lire` et écrire dans `carnets/` ont marché ; lire `/opt/algebre/REPRISE.md`, `ls /home/molina`, `banc.py etat` et écrire hors de `carnets/` ont été bloqués par la garde, avec leur raison. Le testeur a dit n'avoir reçu ni fichier d'instructions, ni mémoire, ni état git ; la trace le confirme. Ce qu'il reçoit de Claude Code : l'environnement (dossier, système, date, modèle), l'adresse électronique du compte Claude et les lignes d'attribution des commits.

**Ce qui reste possible** : le testeur tourne sous root ; la garde juge le texte des commandes, ce n'est pas une prison. Le contrôle après coup est là pour ça. Plus fort, si Jérôme le veut un jour : un utilisateur Unix à part.

## 5. Ce que le banc garantit, et ce qu'il ne garantit pas

- **Le mot de passe** : `ouvrir` le lit dans la variable ou au clavier, et le passe au serveur du banc par un tube (pas par son environnement, que d'autres programmes pourraient relire). Le serveur le donne directement au site (`/api/connexion`), jamais à un formulaire : aucun navigateur ne peut le retenir. Il n'est écrit dans aucun fichier, aucune commande ne le rend, et Chrome n'en hérite pas.
- **Le compte** est toujours `test`, écrit en dur : le banc ne sait pas se connecter à un autre.
- **Le site** : le banc ne suit pas un lien vers un autre site, et n'a pas de commande pour taper une adresse. Le testeur atteint une étape en touchant, comme un élève ; il ne peut pas sauter à une étape par son adresse.
- **Ce que le testeur a fait** : `.banc/journal.txt` garde une ligne par commande (heure, commande, réponse, adresse de la page). Un code d'autorisation n'y est jamais écrit.
- **Ce qu'il ne garantit pas : l'indépendance.** C'est le rôle de la séance à part, de la garde et du contrôle (§ 4).

## 6. Ce que le banc montre au testeur

- `lire` : le texte visible de la page, puis la liste numérotée de ce qu'on peut toucher (boutons, liens, champs, glissières), avec leur état (grisé, coché, choisi, vide, valeur, « plus bas, il faut défiler »). Quand une fenêtre est ouverte par-dessus la page, seule elle est listée.
- Les formules KaTeX sont remplacées, le temps de la lecture, par leur LaTeX entre ⟦ ⟧ : sinon le texte d'une formule sort deux fois, mélangé.
- Après chaque geste, le banc attend que l'écran se calme (0,6 s) et rend l'écran nouveau.
- Les gestes sont ceux d'un doigt : `toucher` et `toucher-a` sont des touchers, `glisser` envoie de vrais événements tactiles (un dessin qui ne réagit qu'à la souris ne réagira pas : c'est ce qu'on veut savoir).
- Les photos sont à l'échelle de l'écran (un pixel = un point), pour que le testeur lise sur la photo où toucher.
- Ce que la page signale (une erreur JavaScript, une réponse 404 ou 500 du site, une requête qui échoue) est ajouté à la réponse, sous « ⚠ La page a signalé ».

## 7. Essayer le banc sans toucher au site en ligne

Après un changement du banc, on l'essaie sur un serveur lancé à la main (voir l'en-tête de `serveur_d_essai.mjs`) :

```
cd jeu-physique && npm run build
cd essais/testeur
MDP_ESSAI=<jetable> node serveur_d_essai.mjs <dossier de données jetable>          (en arrière-plan)
npm run testeur -- fin-de-3e /home/molina/banc-essai                              (depuis jeu-physique, sous molina)
ARCHIPEL_ADRESSE=http://127.0.0.1:3999 ARCHIPEL_TEST_MDP=<jetable> python3 /home/molina/banc-essai/banc.py ouvrir
```

Puis le code (`DATA=<dossier> SESSION_SECRET=secret-d-essai-local node outils/compte.js code test`, depuis `olympiade/`), et quelques gestes. Essayé ainsi le 13/12/2026 : l'accueil, « Explorer », l'étape « Le verre retourné » jusqu'à la réglette (réglée, puis glissée au doigt), la recherche (un champ écrit, la touche Entrée), les deux fenêtres de la page des exercices, « Se déconnecter » (le banc s'est reconnecté seul, sans code), `vider` (le jeu a reposé sa question « Cet appareil est-il à toi ? »), un mauvais mot de passe, un mauvais code, et l'ouverture au clavier.

## 8. Sur un PC sous Windows, contre un serveur local

Ajouté le 16/12/2026 (tranche U4). **Ce que le testeur fait ne change pas** : mêmes commandes du banc, mêmes quatre outils, mêmes permissions, même garde, même contrôle. Seuls les lieux changent, et quatre variables d'environnement les disent ; sans elles, tout est comme sur le serveur.

| Variable | Ce qu'elle dit | Sans elle |
|---|---|---|
| `TESTEUR_DOSSIER` | le dossier du testeur, hors du dépôt : `C:/Users/<moi>/testeur-eleve` (avec des « / ») | `/home/molina/testeur-eleve` |
| `TESTEUR_PYTHON` | comment Python s'appelle | `python3` ; sous Windows, `py -3.12` |
| `TESTEUR_CLAUDE` | le dossier de Claude Code (les agents, la garde, les traces) | `/root/.claude` ; sous Windows, `~/.claude` |
| `TESTEUR_DATA` | les données du serveur local : `--neuf` y remet le compte `test` à neuf par `olympiade/outils/compte.js`, sans Docker | la remise à neuf se fait dans le conteneur du site |

Ce qui diffère, sous Windows, dans la façon dont le banc est logé :

- **La prise.** Windows n'a pas de prise en forme de fichier. Le serveur du banc écoute sur `127.0.0.1`, sur un port tiré par le système, et n'obéit qu'à qui montre un jeton tiré au hasard. Port et jeton sont dans `.banc/banc.sock`, que les permissions et la garde interdisent au testeur.
- **L'utilisateur.** Le serveur du banc tourne sous la personne qui l'ouvre : pas de root, pas de molina.
- **Les chemins.** La garde juge selon l'écriture du dossier : `C:/Users/…`, `C:\Users\…` et `/c/Users/…` (l'écriture du Bash de Git) désignent le même endroit, sans regarder la casse.
- **La définition installée** (`~/.claude/agents/testeur-eleve.md`) est celle du dépôt, où seuls le dossier, la garde et le nom de Python sont remplacés ; le mode d'emploi déposé dit `py -3.12 banc.py lire`.
- **`claude`** : le lanceur appelle `claude.exe` lui-même, pas `claude.cmd`, qui abîmerait les guillemets des réglages.

La recette, dans un PowerShell à la racine du dépôt (essayée le 16/12/2026 sur le PC de Jérôme) :

```powershell
npm run build --prefix jeu-physique
# 1. Le serveur d'essai, sur des données jetables, avec un mot de passe jetable (jamais celui du site).
$env:MDP_ESSAI = "<jetable>"; node jeu-physique\essais\testeur\serveur_d_essai.mjs C:\essai\donnees     # dans une fenêtre à part
# 2. Le dossier du testeur, hors du dépôt.
$env:TESTEUR_PYTHON = "py -3.12"; $env:TESTEUR_DOSSIER = "C:/Users/<moi>/testeur-eleve"
npm run testeur --prefix jeu-physique -- fin-de-3e $env:TESTEUR_DOSSIER
# 3. Le banc, puis le code de l'appareil (la première fois).
$env:ARCHIPEL_ADRESSE = "http://127.0.0.1:3999"; $env:ARCHIPEL_TEST_MDP = "<le même>"
py -3.12 "$env:TESTEUR_DOSSIER/banc.py" ouvrir
#    (depuis olympiade) $env:DATA = "C:\essai\donnees"; $env:SESSION_SECRET = "secret-d-essai-local"; node outils\compte.js code test
py -3.12 "$env:TESTEUR_DOSSIER/banc.py" code <six chiffres>
# 4. La partie.
$env:TESTEUR_DATA = "C:\essai\donnees"
py -3.12 jeu-physique\essais\testeur\lancer.py installer
py -3.12 jeu-physique\essais\testeur\lancer.py jouer "La boîte noire" applique --neuf
```

Les essais : `py -3.12 -m unittest discover -s . -p "test_*.py"`, ici. Ils disent la même chose sur le serveur, sur GitHub et sur le PC : les lieux du serveur y sont écrits en toutes lettres, et ceux de Windows sont essayés à part (`SousWindows`, `LesLieux`, `LaPriseSousWindows`).

## 9. Une séance de révision (REVISION.md, tranche A4)

Ajouté le 16/12/2026. Le testeur ne joue pas une île : il ouvre la porte « Réviser » et revoit ses cartes du jour. **Sur un serveur local seulement** (`TESTEUR_DATA`), parce qu'il faut lui préparer des cartes gagnées la veille, ce qu'on ne fait jamais sur le site.

```powershell
# Un dossier de données NEUF (un compte remis à neuf a un journal effacé : les cartes d'hier n'y comptent plus).
node jeu-physique\essais\testeur\semer_des_cartes.mjs C:\essai\donnees tri1 balance1 boite8 boite5
py -3.12 jeu-physique\essais\testeur\lancer.py reviser applique
```

- `semer_des_cartes.mjs` ajoute au journal du compte `test` une étape traversée par carte, datée d'hier, par la fonction du serveur (`deposer`). Il refuse une étape sans carte de l'océan.
- `lancer.py reviser` vérifie que des cartes sont semées, vide le banc (le jeu reposera « Cet appareil est-il à toi ? », et recevra les cartes du serveur), puis lance le testeur avec un message qui dit **où aller et comment répondre d'après son sac**, pas comment la révision marche : c'est ce qu'on veut savoir. Un essai (`LaRevision`) veille à ce que ce message ne dise ni « retourner », ni les intervalles, ni le troisième bouton.
- **Le piège, rencontré le 16/12** : le Chrome du banc garde le journal de la partie d'avant. Branché tel quel sur un serveur neuf, il y dépose ses anciens faits, dont les « parcours effacé » des remises à neuf : les cartes semées hier passent alors avant un effacement, et le jeu dit « Rien à revoir aujourd'hui ». **Avant de changer de serveur : `banc.py vider`, puis `banc.py fermer`.** Avant de lancer, le journal du compte (`<données>/journal/test.jsonl`) ne doit contenir que les cartes semées.
- La définition de l'agent n'a pas changé. Le rapport s'appelle `rapports/<date>-revision-<élève>.md`.
