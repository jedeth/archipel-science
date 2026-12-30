# Commenter en jouant — conception

*Écrite et révisée le 29/12/2026 sur le serveur, par Claude Code, à la demande de Jérôme, pendant la séance qui a
mis `familles` en ligne. Chantier demandé le 28/12, conçu le 29 au petit matin, Jérôme au téléphone par
Termius. Les trois choix de forme ont été tranchés sur maquette :
https://claude.ai/artifact/PdVoLAS5W8kfyWcWiht4BG*

*Validée par Jérôme le 30/12/2026, avec les trois dernières décisions : la forme de l'interrupteur
(§ 5.1), l'ordre de la preprod (§ 6.2) et le droit `relecteur` sur `jerome` (§ 5.7). La forme de
l'interrupteur a été tranchée sur une seconde maquette :
https://claude.ai/artifact/TKhN57Yz1Qf48kCyU9CTZC*

**Conception validée. Le plan de la première tranche s'écrit maintenant ; rien n'est encore construit.**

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
- **C'est `test`** — réponse de Jérôme le 29/12, la relecture lui ayant posé la question. Il garde donc
  son compte habituel, celui avec lequel il joue déjà, et accepte le risque que la relecture a nommé :
  `test` est aussi **le compte des démonstrations à des collègues et à des parents**, et les poignées
  s'afficheraient sous leurs yeux.
- **D'où un interrupteur dans le jeu, et non une commande sur le serveur** (ma décision le 29/12,
  **approuvée par Jérôme le 30/12**). Éteindre le droit avant une démonstration demanderait
  `compte.js relecteur test non` par `docker compose exec` : impraticable depuis un téléphone, cinq
  minutes avant de montrer l'appli à quelqu'un. Le mode a donc **son propre interrupteur dans le jeu**,
  retenu par appareil : le droit reste posé sur le compte, et Jérôme masque d'un geste tout le mobilier
  de relecture — poignées, pastilles, bandeau. Rien ne s'efface, rien ne se dépose en moins ; seul
  l'affichage se tait. C'est la différence entre « je n'ai pas le droit » et « je ne veux pas le voir
  maintenant ».
- **Sa forme : un bouton sur l'écran d'accueil** — tranchée par Jérôme le 30/12 sur la planche 2 de
  https://claude.ai/artifact/TKhN57Yz1Qf48kCyU9CTZC, contre un appui long sur le titre et contre une
  adresse `#relecture`. Une pastille « Relecture » en haut de la carte, à côté du titre : **bleu plein**
  quand le mobilier s'affiche, **gris cerné** quand il est masqué. Elle n'existe que si le compte porte
  le droit. Le réglage est **retenu par appareil**, et le téléphone de Jérôme n'est celui d'aucun
  enfant. Les deux autres formes sont écartées pour la raison même qui les rapprochait : elles ne se
  voient pas, donc elles s'oublient — un geste à retenir, ou une adresse à taper debout devant
  quelqu'un. Ce que ce choix coûte est assumé : **le bouton est visible pendant une démonstration**, et
  il faut l'éteindre avant de montrer l'écran, pas pendant. Le bâtisseur place et dessine la pastille.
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
`note-du-jeu.js` ne la touche pas. Ce qui rend ce choix tenable, c'est que **`test` n'est le compte
d'aucun enfant** : Côme, Saül, Lélio et Garance ont chacun le leur, et la consigne du dépôt est que
Jérôme n'essaie jamais avec le compte d'un enfant. Aucun enfant ne se connecte donc sur `test`, et
aucun n'ouvre cette file. Elle se vide dès que le dépôt réussit.

Un corollaire à tenir, puisque `test` sert aussi aux démonstrations : **la file en attente ne doit rien
montrer à l'écran quand l'interrupteur du § 5.1 est éteint.** Un commentaire qui attend le réseau reste
en attente, muet, et part quand même.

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

**Et une section dans la page du parent** — réponse de Jérôme le 29/12, qui la veut dans le périmètre.
« Les commentaires de relecture », à côté de « Les cartes du jeu », qui dit les fils ouverts : sur quel
item, l'étiquette, la dernière ligne du fil, et depuis quand il attend. Elle sert à reprendre après une
coupure sans avoir à repasser par chaque écran du jeu — c'est le pendant de la pastille, qui ne marque
qu'un item qu'on a sous les yeux (§ 5.5).

**Le droit se pose donc sur deux comptes, et il n'ouvre pas la même chose sur chacun** (ma déduction le
29/12, **approuvée par Jérôme le 30/12**, contre l'autre voie examinée : lier la section au
`superAdmin`) : `test`
commente en jouant, `jerome` lit la liste dans sa page. C'est la conséquence de la réponse du § 8.1 :
la page du parent n'est servie qu'au rôle `parent`, donc `test`, élève, ne la verra jamais, et sans le
droit sur `jerome` la section n'aurait eu aucun lecteur. Dit autrement : **`relecteur` veut dire « prend
part à la boucle de relecture »**, et ce qu'il ouvre dépend de l'écran où l'on se trouve. Il n'ouvre
toujours aucune vue sur un autre compte, et ne donne aucun pouvoir de parent (§ 5.1).

Deux gardes à ne pas oublier sur cette section, puisqu'elle vit dans une page que plusieurs parents
atteignent depuis le 27/12 : elle n'apparaît **que pour un parent qui porte le droit**, et la route qui
la nourrit répond 404 à tout autre. Rodolphe ne doit pas même apprendre qu'elle existe.

### 5.8 Ce qu'un enfant ne voit jamais

Sans le droit : aucune poignée, aucune pastille, aucun bandeau, et les deux routes répondent 404. Le
fichier des commentaires n'est lu par aucune route d'élève. Un essai le vérifie compte par compte, sur
le modèle des vingt et un essais de `familles.test.js`, qui prennent les dix-sept routes une par une.

## 6. Une preprod d'abord, la boucle courte ensuite

*Section récrite le 29/12 : à la question « en production ou en local ? », Jérôme a répondu ni l'un ni
l'autre — « ce serait plus judicieux de penser cette démarche sur une preprod ». Il a raison, et cela
remplace le serveur de développement que cette section décrivait.*

### 6.1 Pourquoi la preprod est le bon lieu, et pas seulement pour ce chantier

Les deux réponses que je proposais étaient mauvaises, chacune à sa façon. **La production** : relire en
commentant veut dire se tromper, essayer, revenir en arrière — sur le serveur où jouent quatre enfants.
**Le serveur de développement par tunnel SSH** : Jérôme travaille depuis son téléphone, par Termius, et
un tunnel vers `localhost` y est hors de portée — on l'a vérifié le matin même, `gh auth login` n'a pas
abouti depuis ce téléphone.

Une preprod n'a ni l'un ni l'autre défaut : **un vrai site, atteint depuis le téléphone comme la
production**, avec ses propres données jetables et ses propres comptes. C'est le seul lieu où la boucle
courte du § 6.3 peut exister sans tunnel et sans risque.

Elle sert bien au-delà de ce chantier : la visite guidée, les îles neuves, toute tranche qui touche à
l'interface. C'est l'outil qui manquait à la plateforme, et ce chantier est l'occasion de le poser.

### 6.2 Ce qu'elle demande — état des lieux au 29/12

**Archipel science n'a pas de preprod** : vérifié ce jour, son `docker-compose.yml` ne déclare qu'un
service, `algebre`, et qu'un domaine, `algebre.etabl-ia.fr`.

Mais **le modèle existe sur ce même serveur** : Molina Factures a la sienne,
`preprod-molina.etabl-ia.fr`, avec ses propres conteneurs et sa propre base. Il y a donc un précédent à
recopier, pas une invention à faire.

Ce qu'il faudra, et qui n'est pas dans la première tranche :

- un second service dans le `docker-compose.yml`, avec son conteneur, son image et son dossier de
  données à lui — **jamais `/opt/algebre/data`** ;
- le domaine `preprod-algebre.etabl-ia.fr` derrière le Traefik en place ;
- **un enregistrement DNS A explicite**, piège déjà rencontré et noté dans `olympiade/REPRISE.md` : le
  joker d'`etabl-ia.fr` pointe ailleurs, et sans l'enregistrement explicite Let's Encrypt échoue ;
- ses comptes : un parent et un élève d'essai, et le droit de relecture posé dessus ;
- de quoi dire d'un coup d'œil qu'on est en preprod et non en production — sinon un commentaire sera un
  jour écrit au mauvais endroit, ou pire, une donnée d'enfant touchée en croyant être en preprod.

**C'est une tranche d'infrastructure à part entière, et elle vient entre les deux tranches de ce
chantier** — tranché par Jérôme le 30/12. Donc : le rail d'abord, éprouvé comme toute tranche du dépôt
depuis un an (essais et captures) ; la preprod ensuite ; la boucle courte en dernier, la seule à en
avoir vraiment besoin.

### 6.3 La boucle courte, une fois la preprod là

Jérôme joue sur la preprod, depuis son téléphone. Une session de Claude Code tourne en même temps sur
le serveur et regarde le fichier des commentaires de la preprod s'allonger. Elle change la source,
reconstruit, écrit une ligne `change` ; Jérôme recharge, voit, et répond « C'est réglé » ou « Toujours
pas » sans quitter l'écran.

Deux décisions qui tiennent toujours :

- **Rien de ce que la boucle change n'est en ligne pour autant.** Elle produit des commits sur une
  branche ; la mise en ligne reste le geste séparé qu'elle a toujours été, avec l'accord de Jérôme et
  selon `MISE-EN-SERVICE.md`.
- **La preprod ne lit jamais les données de la production.** Pas de copie des journaux des enfants pour
  « avoir des données réalistes » : des comptes d'essai, et rien d'autre.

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

## 8. Les réponses de Jérôme, et ce qui reste

Les trois questions de la relecture lui ont été posées le 29/12 ; voici ses réponses, déjà écrites dans
les sections concernées.

| Question | Sa réponse | Où c'est écrit |
|---|---|---|
| Quel compte relit ? | **`test`**, son compte habituel, le risque des démonstrations accepté | § 5.1, avec l'interrupteur que j'en ai déduit |
| Où l'éprouver ? | **Ni la production ni le local : une preprod** | § 6, récrit en entier |
| La liste dans la page du parent ? | **Oui, dans le périmètre** | § 5.7 |

Les deux questions de la première version — la couche de nommage, l'ordre avec la visite guidée — sont
tombées : le § 5.2 les a réglées.

**Les trois dernières, tranchées le 30/12 — la première sur maquette**
(https://claude.ai/artifact/TKhN57Yz1Qf48kCyU9CTZC) :

| Question | Sa réponse | Où c'est écrit |
|---|---|---|
| Quelle forme pour l'interrupteur ? | **Un bouton sur l'écran d'accueil**, contre l'appui long et contre l'adresse | § 5.1, dernier point |
| La preprod, avant la première tranche ou entre les deux ? | **Entre les deux** | § 6.2 |
| Le droit `relecteur` aussi sur `jerome` ? | **Oui, sur les deux comptes**, contre la voie du `superAdmin` | § 5.7 |

**Plus rien n'attend.** L'ordre des trois tranches est donc : **le rail**, puis **la preprod**, puis
**la boucle courte**. Le plan de la première s'écrit à la suite de cette validation.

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
