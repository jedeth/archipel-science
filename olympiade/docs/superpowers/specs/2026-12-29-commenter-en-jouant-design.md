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
- **Un compte d'élève peut le porter** : c'est le cas de `test`, avec lequel Jérôme joue. Le droit ne
  se déduit donc jamais du rôle, et seule la commande, nommant le compte, le pose.
- Le défaut est fermé, et il n'y a pas d'interrupteur à la `desFamillesSontDeclarees` : aucune version
  antérieure n'a jamais montré ce mode, donc il n'y a rien à ne pas casser.

### 5.2 L'adresse d'un item

Un commentaire porte une adresse dans son champ `sur`, en 80 signes au plus, de la forme
`<sorte>:<clé>` :

    etape:parentheses-p1          une étape d'île
    carte:distributivite          une carte de notion
    notion:distributivite         une notion de la carte
    figure:12                     une figure
    ecran:#ocean-cartes           l'écran lui-même, le filet du § 4.1

Les sortes s'ajoutent, ne se renomment pas, comme le reste du dépôt.

**Cette couche est commune avec la visite guidée**, dont la conception du 27/12 a déjà tranché qu'« un
arrêt est une adresse » (`allerALAdresse`, `estUneAdresseDeVisite`). Les deux chantiers ont besoin de
nommer un endroit du jeu. **Elle s'écrit une fois, dans `commun/adresses.js`, pur, et les deux la
lisent** — celui des deux chantiers qui passe en premier la construit pour l'autre. C'est le seul
endroit où ces deux chantiers se touchent, et c'est une raison de les faire l'un après l'autre plutôt
qu'en parallèle.

### 5.3 La forme d'un commentaire

Même squelette qu'un fait du jeu — c'est ce qui permet de réemployer le transport et la file d'attente
hors ligne — plus deux champs :

    id        identifiant tiré au hasard, qui reconnaît un doublon
    quand     l'instant, à l'heure universelle
    qui       le compte qui commente
    appareil  l'appareil d'où il écrit
    sorte     "commentaire", "lu", "change", "regle" ou "toujours-pas"  (§ 5.5)
    sur       l'adresse de l'item (§ 5.2), jamais null
    etiquette « ça bloque », « ambigu », « il manque », « une idée », « c'est bien »
    texte     500 signes au plus
    repond_a  l'id du commentaire auquel cette ligne répond, ou null

500 signes de texte laissent la ligne entière sous le plafond de 1 000 une fois écrite en JSON, avec de
la marge pour des accents (qui pèsent deux octets).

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
jeu, visible du seul relecteur. C'est ce qui fait que la boucle se referme sans qu'il ait à chercher.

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

## 8. Questions à Jérôme

1. **Quels comptes portent le droit ?** Proposition : `test`, avec lequel tu joues, et `jerome`, pour
   pouvoir commenter depuis ta propre session. Aucun autre, jamais les enfants.
2. **Veux-tu voir la liste des commentaires dans `/parent` ?** Une section « Les commentaires de
   relecture », à côté de celle des cartes du jeu, qui dirait les fils ouverts. Utile pour reprendre
   après une coupure ; inutile si tu ne relis qu'en jouant. Je ne l'ai pas mise dans le périmètre.
3. **Par où commence la première tranche ?** Le coût est dans le rail, le bandeau et la couche de
   nommage, pas dans le nombre d'écrans : une fois la poignée faite, la poser ailleurs est mécanique.
   Proposition : une île de bout en bout — l'île des parenthèses — pour l'éprouver en jouant vraiment,
   puis l'étendre.
4. **Et l'ordre avec la visite guidée ?** Toujours pas tranché depuis le 28/12. Les deux veulent la
   couche de nommage du § 5.2 ; le premier des deux la construit.
