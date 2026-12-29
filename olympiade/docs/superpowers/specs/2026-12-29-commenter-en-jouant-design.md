# Commenter en jouant — conception

*Écrite le 29/12/2026 sur le serveur, par Claude Code, à la demande de Jérôme, pendant la séance qui a
mis `familles` en ligne. Chantier demandé le 28/12, conçu le 29 au petit matin, Jérôme au téléphone par
Termius. Les trois choix de forme ont été tranchés sur maquette :
https://claude.ai/artifact/PdVoLAS5W8kfyWcWiht4BG*

**Rien n'est construit. Cette conception attend l'accord de Jérôme. Le plan vient après.**

---

## 1. L'intention, et le pourquoi

Jérôme veut **laisser un commentaire à propos de n'importe quel item du parcours pédagogique, pendant
qu'il joue**, avec le compte de relecture. Puis Claude Code lit chaque commentaire, en session, et
affine le comportement en conséquence.

Ses mots, le 29/12 : « le compte qui serait utilisé pour la relecture disposerait d'un droit
particulier qui permettrait l'ouverture d'une zone de commentaire liée à l'item affiché, pour y laisser
un commentaire. Et ensuite tu serais capable de lire chaque commentaire et affiner le comportement en
suivant ce commentaire. »

Le pourquoi est écrit depuis le 12/12 dans `TESTEUR-ELEVE.md` § 1 : **ce qui limite la plateforme n'est
plus la production, c'est la validation.** Produire une île va vite ; la relire demande de la rejouer.
Le testeur élève a été construit pour en retirer une part. Ce chantier-ci est son pendant humain :
Jérôme joue, et ce qu'il voit se dépose à l'endroit exact où il l'a vu, au lieu de se perdre entre deux
séances ou de devenir un message qu'il faudra retrouver.

Une précision qu'il a donnée le 28/12 et qui commande tout : **pas seulement les cartes — les parcours
qui aboutissent aux cartes.** La planche de relecture des cartes existe depuis le 15/12 (`#ocean-cartes`,
PR #64) et ne couvre que les cartes. Le besoin est ailleurs : dans le chemin.

Son ambition, dite le 29/12 : à terme, **voir le changement tout de suite**, « une sorte de mode
WYSIWYG où tu serais dans la boucle ». Cette conception y mène en deux temps (§ 4).

## 2. Les buts, les non-buts, les anti-buts

**Les buts.**

1. Depuis n'importe quel écran du jeu, avec le droit de relecture, ouvrir une zone de commentaire
   **attachée à ce qui est affiché**, écrire, envoyer, reprendre la partie.
2. Un commentaire **survit à tout** : au hors-ligne, à la fermeture de la page, au « Tout effacer »,
   à une mise en ligne.
3. Claude Code **lit les commentaires en session sur le serveur**, sait lesquels sont urgents, lesquels
   il a déjà traités, et peut répondre à l'endroit même.
4. Jérôme **voit ce qui a été fait de son commentaire**, là où il l'avait écrit, et tranche.

**Les non-buts.**

- Pas un outil pour d'autres que Jérôme. Pas de notion de plusieurs relecteurs qui se répondent.
- Pas un remplaçant du testeur élève : l'agent continue de jouer et de rendre ses rapports. Les deux se
  complètent — lui est systématique, Jérôme est l'œil qui décide.
- Pas la manipulation directe de l'interface (déplacer un élément et que ce soit enregistré) : § 3.
- Pas un chemin pour faire remonter autre chose que des commentaires.

**Les anti-buts** — ce qui rendrait ce chantier raté même s'il marche.

- **Un enfant qui voit quoi que ce soit de la relecture** : une poignée, une pastille, un bandeau, un
  commentaire. Rien, jamais.
- **Un commentaire perdu** parce que le réseau était coupé ou la page fermée.
- **Un commentaire qu'on ne peut plus exploiter** trois semaines plus tard, faute de savoir sur quoi il
  portait.
- **Élargir ce qu'un appareil d'enfant a le droit d'écrire sur le serveur.** Les règles du journal du
  jeu ne doivent pas s'assouplir pour loger un commentaire (§ 5.4).

## 3. Les contraintes

Relevées dans le dépôt, le 29/12, et toutes vérifiées dans le code.

| Contrainte | Où | Conséquence |
|---|---|---|
| Un fait pèse 1 000 signes au plus, 12 champs au plus | `olympiade/outils/journal-du-jeu.js` (`SIGNES_PAR_FAIT`, `CHAMPS_PAR_FAIT`) | Le texte d'un commentaire est plafonné (§ 5.3) |
| `sur` fait 80 signes au plus | même fichier (`SIGNES_DU_SUJET`) | L'adresse d'un item doit tenir en 80 signes |
| « Tout effacer » masque les faits antérieurs | `commun/journal.js` (`depuisLeDernierEffacement`) | **Un commentaire ne peut pas vivre dans le journal de l'enfant** |
| Le journal est par compte et la page du parent l'affiche | `data/journal/<compte>.jsonl`, section « Jeu de sciences » | Idem : les commentaires auraient fui dans une page de suivi |
| 2 Mo par journal | `OCTETS_PAR_JOURNAL` | Les commentaires ne partagent pas ce plafond |
| Les fichiers fabriqués ne se modifient jamais à la main | `CLAUDE.md` | Pas de WYSIWYG qui écrit dans l'interface (§ 4) |
| Zéro dépendance côté navigateur, aucune IA à l'exécution | `olympiade/REPRISE.md` | Le bandeau est écrit à la main ; rien n'appelle un modèle depuis la page |
| Une page, un compte | `compte-de-la-page.js`, en-tête `X-Progression-Compte` | La route des commentaires annonce son compte comme les autres |
| On ajoute, on ne renomme jamais | `CLAUDE.md` | Les clés d'étapes et de notions sont des adresses stables : c'est ce qui rend ce chantier possible |
| Mobile d'abord, 390 px | `olympiade/REPRISE.md` | Le bandeau et la poignée se pensent au pouce |
| Le serveur s'éteint hors séance | décision de Jérôme, 27/12 | Rien d'essentiel ne vit seulement sur le disque du serveur |

## 4. Les approches

Trois décisions de forme, chacune prise sur maquette par Jérôme le 29/12.

### 4.1 À quoi s'attache un commentaire — **retenu : l'item nommé, l'écran compris dedans**

| | Ce que c'était | Pourquoi écarté, ou retenu |
|---|---|---|
| **L'écran** | une poignée unique, le commentaire porte l'adresse de l'écran | Trop grossier seul : « le bouton est trop bas » ne dit pas quel bouton. **Gardé comme filet** : tout écran reste commentable. |
| **L'item nommé** | une poignée sur tout ce qui porte déjà une clé — étape, carte, notion, figure | **Retenu.** La clé est stable par règle du dépôt, donc le commentaire reste exploitable même quand l'écran change. |
| **Le pointeur** | « Commenter », puis toucher n'importe quoi | Écarté pour l'instant : ce qu'on touche n'a souvent aucun nom stable, et le mode prend la main pendant le jeu. **En réserve** : si Jérôme écrit souvent « le bouton d'à côté », c'est qu'il manque. |

### 4.2 Ce que contient un commentaire — **retenu : une conversation**

| | Ce que c'était | Pourquoi écarté, ou retenu |
|---|---|---|
| **Un mot jeté** | du texte seul | Écarté : à quarante commentaires, plus rien ne dit lequel est urgent ni lequel est traité. |
| **Une fiche** | texte + une étiquette | **Étape de construction**, pas l'arrivée. |
| **Une conversation** | la fiche + la vie du commentaire, et la réponse de Jérôme | **Retenu.** Sans état, la boucle courte du § 4.3 ne peut pas exister : Claude Code changerait sans que Jérôme sache quoi, et Jérôme redirait ce qui est déjà corrigé. |

### 4.3 À quelle vitesse la boucle se referme — **retenu : le rail d'abord, la boucle courte ensuite**

| | Ce que c'était | Pourquoi écarté, ou retenu |
|---|---|---|
| **Différé** | commentaires déposés, lus plus tard en session | **Première tranche.** A de la valeur seul, marche en production et au téléphone. |
| **Boucle courte** | Jérôme joue sur un serveur de développement, une session de Claude Code voit les commentaires arriver et change sous ses yeux | **Seconde tranche**, posée sur la première sans rien jeter. C'est le « WYSIWYG » demandé, à ceci près que la main qui modifie est celle de Claude Code. |
| **Manipulation directe** | déplacer dans la page, et que ce soit écrit | Écarté : en guerre avec la règle des fichiers fabriqués, et l'interface vient en grande partie d'une source plus une fabrique. |

## 5. Ce qui est décidé

### 5.1 Le droit de relecture

Une clé **`relecteur: true`** sur un compte de `data/comptes.json`, à côté de `superAdmin`. Elle
n'ouvre rien d'autre que le mode de commentaire : elle ne donne aucune vue sur un autre compte, aucun
pouvoir de parent. C'est un axe différent de celui des familles, donc **un module pur à part**,
`olympiade/outils/relecture.js` (`estRelecteur`), et non une fonction de plus dans `familles.js`.

- Commande : `compte.js relecteur <identifiant> <oui|non>`.
- `compte.js lister` dit le droit, comme il dit la famille et le super admin.
- **Un compte d'élève peut le porter**, parce que la relecture se fait en jouant. Le droit ne se déduit
  donc jamais du rôle, et seule la commande, nommant le compte, le pose.
- **Mais pas `test`** (tranché après la relecture, qui l'a vu). Depuis le 27/12, `test` est l'enfant
  unique de la famille `demo`, et c'est **le compte des démonstrations à des collègues et à des
  parents** : lui donner le droit, ce serait afficher poignées et pastilles devant des visiteurs. Il
  faut donc **un compte de relecture à lui seul** — proposition : `relecture`, élève, dans la famille
  `demo`, à côté de `demo` et de `test`. C'est la question 1 du § 8.
- **La relecture se fait en se connectant à ce compte, jamais par l'aperçu du parent.** Un parent
  n'ouvre le jeu que sous `/apercu/:eleve/`, où le dépôt du journal est un 403 délibéré et où le jeu
  lit son hôte à côté de l'adresse de retour. Ouvrir le mode là-bas demanderait une route de plus et
  poserait la question de savoir dans quel fichier atterrit un commentaire écrit en regardant l'écran
  d'un enfant. **Hors périmètre** : un seul compte commente, un seul fichier le reçoit, un fil ne
  traverse jamais deux fichiers.
- Le défaut est fermé, et il n'y a pas d'interrupteur à la `desFamillesSontDeclarees` : aucune version
  antérieure n'a jamais montré ce mode, donc il n'y a rien à ne pas casser.

### 5.2 Le nom d'un item — et pourquoi ce n'est pas une adresse

*Section récrite le 29/12 après la relecture par un bâtisseur neuf, qui a trouvé là une contradiction
avec la conception de la visite guidée. Ce qui suit la lève.*

**Nommer n'est pas naviguer.** La visite guidée a tranché le 28/12 que « le vocabulaire des adresses de
l'océan s'arrête à l'île » : ni une notion ni une carte n'a d'adresse, elles se montrent dans un panneau
à l'intérieur d'un écran, et inventer une adresse par notion « serait une tranche entière côté jeu ».
C'est juste, et ce chantier-ci ne la remet pas en cause.

Un commentaire a donc besoin d'autre chose : **un nom, pas une adresse.** Un nom désigne, il ne mène
nulle part. Il tient dans les 80 signes de `sur`, et prend la forme `<sorte>:<clé>` :

    etape:parts3                  une étape d'île, par son identifiant
    carte:distributivite          une carte de notion, par la clé de sa notion
    notion:distributivite         une notion de la carte
    figure:parts3                 la figure d'une étape, rangée par clé d'étape
    ecran:ocean-cartes            l'écran lui-même, le filet du § 4.1

Les sortes s'ajoutent, ne se renomment pas, comme le reste du dépôt.

Trois précisions que la relecture a imposées :

- **Une figure se range par clé d'étape** (`FIGURES`, `jeu-physique/src/ocean/figures.js`), pas par
  numéro : `figure:parts3` et non `figure:12`. Le `numero` de la fabrique n'est que le rang dans l'île.
  `figure:parts3` et `etape:parts3` coexistent donc : commenter la figure, c'est parler de l'image ;
  commenter l'étape, c'est parler de ce qu'elle demande. Le bandeau dit lequel des deux, en clair.
- **Aucun nom n'est navigable dans cette tranche.** La pastille du § 5.5 marque l'item là où il est
  montré ; elle n'emmène nulle part. Si le besoin de sauter à un item apparaît à l'usage, il viendra
  avec la navigation de la visite guidée, pas avant.
- **`ecran:<nom>` est un nom que nous donnons, pas une adresse que le jeu connaît déjà.** Les seules
  adresses que le jeu sait lire sont `#portes`, `#brique`, `#chapitre-<clé>`, `#film`, `#reviser`,
  `#ocean-…` : « Ma séance », l'atelier, la chasse et un exercice n'en ont aucune. Comme un nom ne mène
  nulle part, cela n'empêche rien : on leur en donne un (`ecran:ma-seance`, `ecran:atelier`), et la
  liste des noms d'écran vit dans `commun/items.js` avec les autres. **Tout écran du jeu est donc
  commentable**, comme le promet le but 1, sans ajouter une seule adresse de navigation.
- **Le module n'est donc pas celui de la visite.** Les noms s'écrivent dans `commun/items.js` (pur),
  les adresses de navigation restent où la visite les mettra. Là où une adresse de visite existe déjà
  (une île), elle fait un nom valable : les deux vocabulaires se recouvrent sans se confondre.

**Conséquence sur l'ordre des deux chantiers** : ils ne partagent plus de couche à construire. Ce
chantier n'attend donc plus la visite, et la visite n'attend pas celui-ci (§ 8).

### 5.3 La forme d'un commentaire

Même squelette qu'un fait du jeu — c'est ce qui permet de réemployer le transport et la file d'attente
hors ligne — plus deux champs :

    id        identifiant tiré au hasard, qui reconnaît un doublon
    quand     l'instant, à l'heure universelle
    qui       le compte qui commente
    appareil  l'appareil d'où il écrit
    sorte     "commentaire", "lu", "change", "regle" ou "toujours-pas"  (§ 5.5)
    sur       le nom de l'item (§ 5.2), jamais null
    etiquette « ça bloque », « ambigu », « il manque », « une idée », « c'est bien »
    texte     400 signes au plus
    contexte  de quoi refabriquer à l'identique ce qui était à l'écran, ou null
    repond_a  l'id du commentaire auquel cette ligne répond, ou null

**Le contexte**, ajouté après la relecture. C'est en plein exercice que naissent les remarques que
Jérôme écrit le plus volontiers (« la consigne est ambiguë », « le bouton est trop bas »), et un
exercice est tiré d'un gabarit **et d'une graine**. Sans elles, le commentaire est illisible trois
semaines plus tard — l'anti-but exact du § 2. `contexte` porte donc le gabarit et la graine quand le
commentaire est écrit pendant un exercice, et rien sinon. Deux champs dans un objet, pas davantage : il
sert à **refaire** l'écran, pas à le décrire.

400 signes de texte et un contexte court laissent la ligne entière sous le plafond de 1 000 une fois
écrite en JSON, avec de la marge pour des accents (qui pèsent deux octets) ; dix champs restent sous
les douze permis. Le bâtisseur vérifie ce calcul par un essai qui écrit le plus gros commentaire
possible, plutôt que de s'en remettre à cette phrase.

**Un commentaire n'est pas un fait du jeu**, et `aLaFormeDUnFait` n'est pas élargi. C'est délibéré :
ce prédicat garde la porte de ce qu'un appareil d'enfant peut écrire dans le journal d'un enfant
(anti-but du § 2). Le commentaire a son propre prédicat, dans un module pur neuf,
`commun/commentaires.js`, écrit sur le modèle de `commun/journal.js`.

### 5.4 Où ils vivent, et comment ils arrivent

- **Le fichier** : `data/commentaires/<compte>.jsonl`, une ligne par commentaire, qu'on ne fait
  qu'allonger. Son propre plafond, sur le modèle du journal. Hors git, comme le reste de `data/`.
- **La route** : `POST /api/commentaires`, refusée (404, jamais 403, comme les familles) à qui n'a pas
  `relecteur`. Elle annonce son compte par un en-tête, comme `POST /api/journal` et
  `PUT /api/progression`. Elle rend les commentaires des autres appareils, comme le journal, pour que
  le fil soit complet sur chaque appareil. `GET /api/commentaires` les lit.
- **Hors ligne** : l'appareil garde ses commentaires en attente et les dépose au retour du réseau,
  exactement comme les faits du jeu. C'est la raison de réemployer cette forme.
- **La survie** : parce que le fichier n'est pas le journal, « Tout effacer » ne le touche pas, la page
  du parent ne l'affiche pas, et le plafond de 2 Mo du journal n'est pas entamé.

**Le transport est recopié, pas généralisé** (tranché après la relecture). `depot.js` est noué au
journal : la clé de stockage, le compte suivi, le rattachement « Cet appareil est-il à toi ? », le
curseur, les sept prudences de la relecture du 04/12. Le généraliser reviendrait à modifier **le chemin
le plus sensible du dépôt — celui par où passent les journaux des enfants — pour une fonction de
relecture**, en tension directe avec l'anti-but du § 2. On écrit donc un second dépôt, bien plus
simple : ni rattachement d'appareil, ni négociation de curseur, une file et un envoi. Deux transports à
tenir est le moindre mal ; la frontière est le point de la conception qu'il ne faut pas franchir.

**La file d'attente survit à une déconnexion** (tranché après la relecture, qui a vu la contradiction).
L'appli efface la note du jeu à chaque connexion et déconnexion (`note-du-jeu.js`), parce qu'un appareil
est partagé. Si la file des commentaires était effacée de même, un commentaire écrit hors ligne serait
perdu — l'anti-but n° 2. Elle survit donc, sous une clé qui nomme le compte de relecture, et
`note-du-jeu.js` ne la touche pas. Ce qui rend ce choix tenable, c'est que **le compte de relecture
n'est le compte d'aucun enfant** (§ 5.1) : aucun enfant ne se connecte dessus, donc aucun n'ouvre cette
file. Elle se vide dès que le dépôt réussit.

### 5.5 La vie d'un commentaire

Le fichier ne s'allonge que : **changer d'état, c'est ajouter une ligne** qui désigne la première par
`repond_a`. Rien n'est jamais récrit.

| Sorte | Qui l'écrit | Ce qu'elle dit |
|---|---|---|
| `commentaire` | Jérôme, depuis le jeu | le commentaire d'origine |
| `lu` | Claude Code, en session | « vu, je m'en occupe » |
| `change` | Claude Code, en session | ce qui a été changé, en une phrase, à revérifier |
| `regle` | Jérôme, depuis le jeu | « c'est réglé » |
| `toujours-pas` | Jérôme, depuis le jeu | ça ne va toujours pas, et pourquoi |

L'état courant d'un commentaire se calcule en lisant son fil, comme le suivi des compétences se calcule
en rejouant l'historique (`client/js/suivi.js`) : aucune vérité dupliquée.

**La pastille.** Un item dont le fil attend Jérôme (dernier état `change`) porte une pastille dans le
jeu, visible du seul relecteur, **là où cet item est montré** — elle marque, elle n'emmène pas (§ 5.2).
C'est ce qui fait que la boucle se referme sans qu'il ait à chercher, tant qu'il repasse par l'écran.
Pour retrouver un fil sans repasser par son écran, il y a l'outil du § 5.7.

### 5.6 Le bandeau

**En bas, pleine largeur**, comme celui de la visite guidée — décision de Jérôme du 28/12, reprise ici
pour que le jeu n'ait qu'une seule façon de parler au relecteur. Il porte, de haut en bas : l'adresse
de l'item en clair (« SUR L'ÉTAPE 3 · LA CONSIGNE »), le fil s'il y en a un, les cinq étiquettes, la
zone de texte, et le bouton d'envoi. Quand le fil attend une réponse, les deux boutons « C'est réglé »
et « Toujours pas » remplacent l'envoi.

La poignée qui l'ouvre est un petit rond au coin de l'item. Elle n'existe que si le compte porte le
droit.

### 5.7 Comment Claude Code les lit

En session sur le serveur — route tranchée par Jérôme le 28/12 : rien ne descend sur le PC, c'est le
travail qui monte.

    outils/commentaires.js lister [--ouverts]      le fil de chacun, les ouverts d'abord
    outils/commentaires.js repondre <id> <lu|change> "une phrase"

Comme tout outil qui écrit dans `data/`, il honore `DATA` — le piège du 13/10, où `compte.js` a écrit
des comptes de test en production, et que `REPRISE.md` dit de vérifier pour tout nouvel outil.

### 5.8 Ce qu'un enfant ne voit jamais

Sans le droit : aucune poignée, aucune pastille, aucun bandeau, et les deux routes répondent 404. Le
fichier des commentaires n'est lu par aucune route d'élève. Un essai le vérifie compte par compte, sur
le modèle des vingt et un essais de `familles.test.js`, qui prennent les dix-sept routes une par une.

## 6. La seconde tranche : la boucle courte

Hors du périmètre de la première, décrite ici parce qu'elle commande des choix de la première (l'état
d'un commentaire, § 5.5) et qu'elle est le vrai but de Jérôme.

Jérôme joue sur **un serveur de développement** (Vite, sur `localhost` du serveur, atteint par un
tunnel SSH depuis Termius — jamais `--host`, règle de `MISE-EN-LIGNE-CONSIGNE.md` § 3). Une session de
Claude Code tourne en même temps et regarde le fichier des commentaires s'allonger. Elle change la
source, le jeu se recharge sous ses yeux, elle écrit une ligne `change`. Jérôme répond « C'est réglé »
ou « Toujours pas » sans quitter l'écran.

Deux décisions prises d'avance :

- **Le serveur de développement pointe sur des données jetables et un compte d'essai**, jamais sur
  `/opt/algebre/data`. Une boucle qui se trompe ne doit pas pouvoir toucher aux données des enfants.
- **Ce qui est changé dans la boucle n'est pas en ligne pour autant.** La boucle produit des commits sur
  une branche ; la mise en ligne reste le geste séparé qu'elle a toujours été, avec l'accord de Jérôme.

## 7. Ce qui est laissé au bâtisseur

- La place exacte de la poignée sur chaque sorte d'item, et son dessin.
- Le libellé définitif des cinq étiquettes (celui de la maquette vient du testeur élève, § 4 de
  `TESTEUR-ELEVE.md` ; il peut se dire mieux).
- La pagination de `GET /api/commentaires`, sur le modèle de `LIGNES_PAR_REPONSE`.
- Le plafond exact du fichier des commentaires, et ce que le serveur répond quand il est plein (le
  journal dit « plein » ; faire pareil).
- Le détail de l'affichage du fil à 390 px quand il compte plus de deux lignes.
- La liste de départ des noms d'écran de `commun/items.js` : la tirer des écrans que la première
  tranche couvre, et l'allonger ensuite.
- La forme exacte de `contexte` (§ 5.3) : les deux champs du gabarit et de la graine, nommés comme le
  jeu les nomme déjà.

## 8. Questions à Jérôme

Trois, après la relecture. Les deux de la première version qui portaient sur la couche de nommage et
sur l'ordre des chantiers sont tombées : § 5.2 les a réglées.

1. **Quel compte relit ?** `test` ne peut pas le faire : c'est ton compte de démonstration devant des
   collègues et des parents, et il porterait poignées et pastilles sous leurs yeux (§ 5.1).
   Proposition : **un compte `relecture`**, élève, dans la famille `demo`. Un mot de passe de plus à
   taper, et une progression qui repart de zéro — c'est le prix, et il est volontaire : relire en
   jouant veut dire jouer vraiment.
2. **Où joues-tu pour l'éprouver — en production, ou en local ?** En production, la tranche ne vaut
   rien tant qu'elle n'est pas en ligne : le plan doit alors prévoir le build du jeu, la reconstruction
   du conteneur et le dossier `commentaires/` dans `/opt/algebre/data`. En local, elle s'achève sur une
   PR et des captures, et tu ne commentes pas depuis ton téléphone. Proposition : **la production**,
   parce que tout l'intérêt est que tu commentes en jouant pour de bon, au téléphone, hors ligne
   compris.
3. **Veux-tu la liste des commentaires dans `/parent` ?** Une section « Les commentaires de relecture »
   qui dirait les fils ouverts. Utile pour reprendre après une coupure, inutile si tu ne relis qu'en
   jouant. **Hors périmètre pour l'instant** ; dis-le si tu la veux dedans.

## 9. Ce que la relecture a changé

Un bâtisseur neuf a lu cette conception le 29/12, sans pouvoir parler à son auteur, et a rendu sept
questions. Quatre ont été tranchées ici et sont marquées comme telles dans le texte :

| Ce qu'il a trouvé | Ce qui a été décidé |
|---|---|
| § 5.2 contredisait la visite guidée : elle refuse d'adresser une notion ou une carte | **Nommer n'est pas naviguer.** Un nom désigne, il ne mène nulle part ; `commun/items.js` pour les noms, les adresses restent à la visite. Les deux chantiers ne partagent plus rien à construire. |
| `figure:12` ne désigne rien | Une figure se range par clé d'étape : `figure:parts3`. |
| Beaucoup d'écrans n'ont aucune adresse, et les remarques naissent en plein exercice | Un nom d'écran est donné, pas emprunté au jeu ; et le commentaire porte un `contexte` (gabarit, graine) pour qu'on puisse refaire l'écran. |
| Généraliser `depot.js` toucherait le chemin des journaux des enfants | **Recopier, pas généraliser.** La frontière de l'anti-but ne se franchit pas. |
| La file hors ligne contredisait l'effacement de la note du jeu | Elle survit, sous une clé nommant le compte de relecture, tenable parce que ce compte n'est celui d'aucun enfant. |
| `test` est le compte des démonstrations | Un compte de relecture à part : question 1 du § 8. |
| Produire pour la production ou pour le local change la fin du plan | Question 2 du § 8. |

Il a aussi noté, et c'est vrai sans travail supplémentaire : `outils/sauvegarde.sh` copie tout le
dossier des données, donc `commentaires/` sera sauvegardé d'office — **à condition qu'une tâche
planifiée lance enfin cette sauvegarde**, ce que `REPRISE.md` dit toujours en attente depuis le 04/12.
