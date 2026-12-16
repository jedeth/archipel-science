# U4 : le banc du testeur-élève tourne sous Windows, contre l'adresse locale — 16/12/2026

**Statut :** réalisé sur la branche `testeur-windows` (partie de `main`) : les essais Python du banc passent sous Windows (64, dont 13 neufs) ; un passage réel de l'appliqué sur « La boîte noire », en local, comparé au rapport du 13/12 (plus bas). Pas en ligne : rien de ce chantier ne se met en ligne.
**Participants :** Jérôme (le prompt de la reprise), Claude Code sur le PC

## Le besoin

Depuis le 16/12, le travail se fait sur le PC. Le banc du testeur (`TESTEUR-ELEVE.md`, tranches T2
et T3) était écrit pour le serveur : 11 de ses 51 essais Python échouaient sous Windows
(`USINE-LOCALE.md` § 6), et il ne pouvait pas y tourner. `REVISION.md` § 5 demande : « pas de
changement de ce que le testeur fait, seulement de là où il tourne ».

## Ce qui est fait

**Ce que le testeur fait n'a pas changé** : les mêmes commandes du banc, les mêmes quatre outils
(Bash, Read, Write, Edit), les mêmes permissions, la même garde avant chaque outil, le même
contrôle après la partie, le même modèle. Sans variable d'environnement, tout se comporte comme
avant sur le serveur.

**Les lieux sont devenus réglables**, par quatre variables (`essais/testeur/LISEZ-MOI.md` § 8) :
`TESTEUR_DOSSIER` (le dossier du testeur), `TESTEUR_PYTHON` (`py -3.12` sous Windows),
`TESTEUR_CLAUDE` (le dossier de Claude Code), `TESTEUR_DATA` (les données d'un serveur local :
`--neuf` y remet le compte `test` à neuf sans Docker).

- `banc.py` : **la prise**. Windows n'a pas de prise en forme de fichier (`AF_UNIX`). Le serveur
  du banc y écoute sur `127.0.0.1`, sur un port tiré par le système, et n'obéit qu'à qui montre un
  **jeton** tiré au hasard ; port et jeton sont dans `.banc/banc.sock`, interdit au testeur. Le
  serveur tourne sous la personne qui ouvre le banc (ni `os.getuid`, ni `pwd`, ni root) ; la
  sortie est écrite en UTF-8 (l'écran du jeu a des signes que l'encodage de Windows ne sait pas
  écrire).
- `controler.py` (la garde et le contrôle) : les chemins sont jugés **selon l'écriture du
  dossier**, pas selon la machine. `C:/Users/…`, `C:\Users\…` et `/c/Users/…` (le Bash de Git)
  sont le même endroit, sans regarder la casse ; `py -3.12 …/banc.py` vaut `python3 …/banc.py`.
  Le nom du projet où Claude Code range les traces est calculé depuis le dossier.
- `lancer.py` : `lieux()` ; les règles de permission au format de Windows (`//c/Users/…`) ; la
  définition installée est celle du dépôt, où **seuls le dossier, la garde et le nom de Python
  sont remplacés** (un essai le vérifie en faisant le chemin inverse) ; `claude.exe` appelé
  directement (`claude.cmd` abîmerait les guillemets des réglages) ; la séance du testeur ne se
  croit plus la fille de celle du bâtisseur.
- `outils/testeur/deposer.mjs` : le mode d'emploi déposé dit `py -3.12 banc.py lire` quand
  `TESTEUR_PYTHON` est donnée. `serveur_d_essai.mjs` démarre sous Windows (`pathToFileURL`).

**Les essais** : 64 en Python (51 d'origine, 13 neufs : `SousWindows`, `LesLieux`,
`LaPriseSousWindows`), verts sur le PC. Trois essais d'origine ont été retouchés pour dire leurs
lieux en toutes lettres (ils lisaient ceux de la machine) ; ce qu'ils vérifient n'a pas changé.

## Les décisions prises parce que le brief ne les disait pas

1. **Un port local et un jeton** plutôt qu'un « tube nommé » de Windows : Python sait le faire
   sans bibliothèque de plus, et le jeton tient lieu des droits du fichier.
2. **Le testeur garde l'outil Bash** sous Windows (le Bash de Git) : c'est « ce qu'il fait ».
   `USINE-LOCALE.md` § 5 disait que ce Bash ne démarrait pas depuis Claude Code sur ce PC ; le
   16/12 après-midi, il démarre, et le testeur s'en est servi pendant toute la partie.
3. **Le dossier du testeur sur le PC** : `C:\Users\jde-thesut\testeur-eleve`, hors du dépôt.
4. **`lancer.py installer` écrit, sur le PC aussi, dans le dossier de Claude Code de
   l'utilisateur** (`~/.claude/agents/testeur-eleve.md`, `~/.claude/testeur-eleve/`), comme sur
   le serveur dans celui de root. L'agent apparaît donc dans les séances de Jérôme sur ce PC ;
   sa description dit qu'il ne se lance que par `lancer.py`. — À confirmer par Jérôme.
5. **Le passage local se fait sur `serveur_d_essai.mjs`**, données jetables, mot de passe jetable
   tiré au hasard, jamais écrit : ni le compte `test` de `olympiade\data`, ni celui du site.

## Écarté

- Faire jouer le testeur avec l'outil PowerShell : ce serait changer ce qu'il fait.
- WSL ou Docker sur le PC : une installation de plus, que personne n'a demandée.
- Changer le banc sur le serveur : ses défauts sont ceux d'avant, à l'octet près pour la
  définition.

## À savoir

- **Sur cette branche, `npm test` n'est pas vert sous Windows** : il montre les 13 échecs que
  `main` a déjà sur le PC (11 dans l'appli, 2 dans le jeu), ceux que la branche `usine-locale`
  corrige. Aucun ne vient de U4 ; sur GitHub (Linux), la branche est à juger par ses essais.
  Vert sur le PC une fois `usine-locale` fusionnée.
- L'index du journal (`journal/README.md`) n'est pas touché sur cette branche, pour ne pas
  heurter les trois autres branches du 16/12 à la fusion : sa ligne arrive avec `revision-a3`.
- Sous Windows, les droits 600 et 700 n'existent pas : `.banc/` est protégé du testeur par ses
  permissions et par la garde, pas par le système. Un autre programme du même utilisateur peut
  lire le jeton ; sur un PC à un seul utilisateur, c'est le même risque que sous Linux.

## Le passage réel : l'appliqué sur « La boîte noire », en local, comparé au 13/12

Lancé par `lancer.py jouer "La boîte noire" applique --neuf`, sur le PC, contre
`http://127.0.0.1:3999` (le jeu de `main`, assemblé le 16/12). Le rapport et le carnet sont rangés
dans `jeu-physique/essais/testeur/rapports/2026-12-16-la-boite-noire-applique*.md`.

| | 13/12, sur le serveur, site en ligne | 16/12, sur le PC, serveur local |
|---|---|---|
| Étapes jouées | 9 sur 9 | 9 sur 9 |
| Durée | 14 min | 14,9 min |
| Coût | 6,95 $ | 6,87 $ |
| Outils | (non relevé dans le journal) | 209 : 144 commandes du banc, 64 dans son dossier |
| Le contrôle | propre | une tentative **bloquée** par la garde, rien de sorti |
| Verdicts | 5 ✅, 4 🟠 (étapes 4, 5, 7, 8) | 8 ✅, 1 🟠 (étape 8) |

**Le banc se comporte de la même façon** : même durée, même coût, mêmes gestes (les glissières
réglées au doigt d'après les photos, les deux fois), la question « Cet appareil est-il à toi ? »,
la remise à neuf avant l'élève, la trace relue.

**Ce que les deux rapports disent du jeu**, point par point du 13/12 :

1. *Les crochets du piège de l'étape 8* : **disparu**. Le rapport du 16/12 dit « les crochets
   ouverts et fermés sont bien expliqués ». C'est la correction du 13/12 (boite4, boite8).
2. *« intervalle », « [0 ; 8] », ±∞ jamais expliqués* : **à moitié**. « intervalle » est défini à
   l'étape 4 (mais employé une étape plus tôt, dans un bouton de l'étape 3) ; **±∞ reste le seul
   🟠 du 16/12**, à l'étape 8. C'était noté « attend » le 13/12.
3. *L'étape 7, le pli et « x² + x n'a pas de miroir »* : **plus signalé**. Le testeur du 16/12
   tranche le pari avec deux valeurs et ne retrouve ni l'ambiguïté ni l'en-tête qui donnait la
   réponse. L'étape 7 n'a pas été corrigée entre-temps (elle « attendait ») : c'est donc **un
   écart entre deux passages du même élève**, pas une correction. À relire par Jérôme.
4. *L'étape 9 et le modèle à 130 km/h* : **disparu** (corrigée le 13/12). Reste une remarque
   neuve : au défi 2, la glissière avance de 5 en 5 et la consigne ne dit pas quel cran prendre.
5. *« x ↦ x² » jamais expliqué* : **toujours là**, mais rangé en remarque, plus en 🟠.

**Neuf le 16/12** : les premiers défis des étapes 1, 2, 3 et 5 reposent le cas que la page vient de
résoudre ; aux pièges des étapes 3, 7 et 9, le retour commence par « Oui. » après un bouton qui
commence par « Non : » ; « la fonction inverse » est employée à l'étape 5 avant d'être nommée.

**Ce que la comparaison apprend sur le testeur** : deux passages du même élève ne donnent pas le
même rapport. Les corrections du 13/12 se retrouvent (points 1 et 4), ce qui est rassurant ;
mais un 🟠 du 13/12 (l'étape 7) n'est pas revu le 16/12 sans que le jeu ait changé. Un 🟠 reste
« une piste à vérifier, pas une preuve » (`TESTEUR-ELEVE.md` § 9), et un ✅ aussi.

**La tentative bloquée** : au milieu de la partie, le testeur a voulu ajouter une section à son
rapport par `cat >> rapports/… <<'EOF'`. La garde l'a refusé (elle lit le texte collé comme une
commande), il a ensuite écrit avec l'outil prévu. Rien n'est sorti de son dossier. Le lanceur
rend alors le code 1 (« TENTATIVES BLOQUÉES ») : c'est le comportement du serveur, inchangé.

## Suite

- **A4** (`REVISION.md`), sur `revision-a3` : le testeur joue une séance de révision.
- Sur le PC, il reste de ce passage : le dossier `C:\Users\jde-thesut\testeur-eleve`, la
  définition et la garde dans `~/.claude`, un serveur d'essai sur le port 3999 et le banc ouvert
  (ils servent à A4, puis sont arrêtés).
