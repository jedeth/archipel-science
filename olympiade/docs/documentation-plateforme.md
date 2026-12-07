# La plateforme Algèbre — documentation et journal de bord

> **À quoi sert ce document.** Il raconte la plateforme telle qu'elle est
> aujourd'hui et tout ce qui a été fait depuis le début, dans l'ordre. Le
> `README.md` dit *comment s'en servir* ; le brief
> (`brief-exerciseur-algebre.md`) dit *ce qu'elle doit être* ; ce fichier-ci
> dit *où on en est*. À relire avant de reprendre le travail après une
> coupure, et à compléter à la fin de chaque tranche.
>
> Dernière mise à jour : **5 novembre 2026**, après la tranche 9.

---

## 1. En une page

| | |
|---|---|
| **Adresse** | https://algebre.etabl-ia.fr |
| **Pour qui** | Côme (2nde) d'abord ; Saul (4e) et Lélio (CM2) plus tard |
| **Quoi** | Un exerciseur de calcul algébrique : développer, factoriser, résoudre — sur téléphone, en séries de 10 exercices |
| **Où** | `/opt/algebre` sur le serveur, dépôt git, branche `main` |
| **Comment c'est servi** | Un conteneur Docker (`node:20-alpine`) derrière le Traefik déjà en place, certificat Let's Encrypt |
| **État** | 7 niveaux, 11 compétences devenues gestes d'un registre de 16 ; les 5 gestes de physique entraînables dans l’onglet Gestes (31 gabarits, formes nues et habillées, tableaux et graphes) ; 3 modes de saisie, un dragon, un mode défi, une page parent avec devoirs et appareils de confiance ; progression en version 2 |
| **Taille** | ~7 300 lignes de code commentées, 3 800 lignes de tests, **424 tests** verts, cent vingt commits |
| **Dépendances** | 3 au serveur (`express`, `cookie-session`, `bcryptjs`) ; **zéro** côté navigateur |

Le principe pédagogique, qui commande tout le reste : **l'élève ne perd
jamais rien**. Pas de points retirés, pas de niveau refermé, pas de dragon
qui régresse, pas de chrono qui stresse. Une erreur est une information, pas
une sanction : elle est *nommée* (« tu as oublié le double produit »), pas
seulement comptée.

---

## 2. Les règles qui ne changent pas

Elles viennent du brief et n'ont jamais été renégociées. Toute tranche
future doit les respecter.

**Pédagogie**
- Rien ne se perd : niveaux jamais reverrouillés, dragon jamais en arrière,
  un défi arrêté compte comme une partie jouée, une réinitialisation garde
  le nom de l'appli, le dragon, les records et les niveaux ouverts.
- Pas de chrono visible en mode calme. Le temps de réponse n'apparaît que
  sur la page parent et, indirectement, dans le défi (la position du
  monstre).
- Pas de QCM simple. Les trois modes de saisie font tous écrire ou
  construire quelque chose.
- Chaque erreur typique a un code et un message en français.

**Technique**
- Aucune ressource externe : pas de CDN, pas de police distante, pas
  d'analytique, pas de télémétrie.
- Aucune IA à l'exécution : tout est calculé par le moteur symbolique.
- Tout en nombres entiers (pas de virgule flottante dans les maths).
- Le moins `−` typographique à l'affichage, jamais le trait d'union.
- Mobile d'abord : vérifié à 390 px de large, marge de 16 px, aucun
  défilement horizontal, thèmes clair et sombre, `inputmode="numeric"`.
- Code commenté pour un débutant : en-tête de fichier, en-tête de fonction
  (« Reçoit / Renvoie »), et un commentaire sur chaque ligne non évidente.
- Tests : `npm test` (c'est `node --test`), graines de hasard fixées pour
  que tout soit reproductible.
- Commits en français ; `git commit -F` quand le message contient des
  accents graves.

---

## 3. Le journal : ce qui a été livré, tranche par tranche

Chaque tranche a suivi le même rituel : brainstorming avec Jérôme → deux ou
trois approches → conception présentée section par section → conception
courte écrite et commitée (`docs/superpowers/specs/`) → plan d'exécution
(`docs/superpowers/plans/`) → exécution en TDD → relecture par un relecteur
neuf → correctifs → registre d'exécution archivé → fusion dans `main` et
reconstruction du conteneur.

### Tranche 1 — le socle et le jeu à trous (9 octobre 2026)

La première version jouable, de bout en bout.

- `hasard.js` : générateur aléatoire à graine (même graine = même série,
  donc des tests reproductibles).
- `moteur.js` : les polynômes en forme canonique, les formes factorisées,
  le développement, l'affichage HTML.
- `gabarits.js` : les niveaux 1 à 4 (distributivité, double
  distributivité, facteur commun, identités remarquables), dans les deux
  sens, avec pour chacun ses erreurs connues.
- `erreurs.js` : le juge — il compare la réponse à l'attendu et **nomme**
  l'erreur.
- `adaptatif.js` : l'engin. Fenêtre glissante de 10 tentatives par
  compétence, seuil de maîtrise, déblocage des niveaux, tirage pondéré
  (les compétences faibles sortent plus souvent, mais aucune ne tombe à
  zéro), bilan de fin de série.
- `trous.js` + `interface.js` : la saisie à trous, la carte de
  progression, les réglages.
- `stockage.js` : `localStorage` d'abord, serveur ensuite, envoi en
  attente si le réseau manque.
- `serveur.js` : connexion, garde de session, progression par compte.
  `outils/compte.js` pour créer les comptes (mots de passe hachés bcrypt).
- Déploiement Docker derrière Traefik, script de sauvegarde, README.

**La règle qui est née là** : la fusion de deux progressions ne perd jamais
rien, même avec deux comptes ou deux appareils (corrigée dès cette
tranche après relecture).

### Tranche 2 — tuiles, chasse l'erreur, et l'engin complet (11 octobre 2026)

- `tuiles.js` : poser une expression en déplaçant des monômes, avec des
  tuiles distractrices.
- `chasse.js` : quatre propositions dont il faut dire ce qui cloche —
  chacune nommée par le juge (ce n'est donc pas un QCM : l'élève doit
  diagnostiquer).
- `distracteurs.js` : fabrique les fausses réponses crédibles à partir de
  la table d'erreurs et des formes voisines.
- L'engin choisit le mode selon le taux de réussite (trous → tuiles →
  chasse), et ajoute un **rappel espacé** : une compétence maîtrisée mais
  pas pratiquée depuis quelques jours remonte doucement dans le tirage.
- Réglage « Mode de saisie » pour forcer un mode sur l'appareil.

### Tranche 3 — la créature (11 octobre 2026)

- `creature.js` : un dragon dessiné en SVG, six stades, qui évolue avec la
  part de compétences maîtrisées et **ne régresse jamais**.
- Il apparaît dans l'en-tête et sur la carte ; l'élève le nomme ; le moment
  d'évolution est mis en scène.

### Tranche 4 — niveaux 5, 6 et le bonus (12–13 octobre 2026)

- `natures.js` : un registre des natures de réponse (polynôme, forme
  factorisée, solutions d'équation, forme canonique). Le juge devient
  unique pour tous les sens d'exercice.
- Niveau 5, *reconnaissance* : laquelle des trois identités reconnaît-on
  ici — ou aucune ?
- Niveau 6 : expressions composées (facteur commun caché) et **équation
  produit nul**.
- Niveau bonus 7 : la forme canonique, ouverte par les niveaux 4 et 5.
- Onze compétences, sept niveaux, déblocage par prérequis.

### La sécurité de la session (13 octobre 2026)

Demandée en cours de route : avec le cache du navigateur, on arrivait
directement dans l'application.

- La session dure **une heure sans activité** (glissante), au lieu de 30
  jours.
- Le compte connecté et un bouton « Se déconnecter » sont dans l'en-tête.
- Retour automatique à la page de connexion sur un 401 : au chargement, à
  l'enregistrement, et quand un onglet caché redevient visible.

### Tranche 5 — le mode défi (13 octobre 2026)

- `defi.js` : un monstre avance vers le dragon toutes les N secondes sans
  réponse, recule à chaque bonne réponse, s'endort sur une erreur. Son
  arrivée fixe un **record personnel par niveau**.
- Le défi se lance depuis la carte, sur un niveau dont toutes les
  compétences sont maîtrisées. Il n'y a pas de chrono : la position du
  monstre *est* l'horloge.
- `saisie.js` : extrait d'`interface.js` ce que les deux écrans de jeu
  partagent (consignes, saisie, retour).

**Trois pièges trouvés par le relecteur et corrigés** : l'échéance du
monstre est désormais **absolue** (un élève rapide ne pouvait plus jamais le
faire arriver) ; lancer un défi sur un autre niveau ne perd plus la partie
en cours ; un conflit de version en fin de partie ne l'efface plus.

### Tranche 6 — la page parent et les devoirs (13 octobre 2026)

Le tournant : la plateforme devient multi-enfants et gagne un côté « prof ».

- `prive/parent.html` + `parent.js` : réservée au rôle `parent`, un onglet
  par enfant. Le suivi du §10 du brief : taux par compétence, erreurs par
  type, courbe de maîtrise, temps médian, sessions, records de défi.
- `suivi.js` : tous les calculs du suivi, et la courbe en SVG.
- `devoirs.js` + routes serveur : un **devoir** est un quota d'exercices
  dans un périmètre (niveaux, au besoin compétences) avant une date. Chez
  l'enfant il s'affiche en haut de l'écran Jouer ; son avancement est
  **recalculé depuis l'historique**, jamais stocké — donc tout exercice du
  périmètre compte, qu'il passe par le bouton ou non.
- Réinitialisation d'une compétence ou de tout, avec une confirmation qui
  nomme ce qui sera perdu.

**Décision prise avec Jérôme** : les devoirs remplacent le « défi du prof
hebdomadaire » du brief (§8). Il n'est donc pas à faire.

**Trois pièges trouvés par le relecteur et corrigés** : la page parent était
atteignable par un élève via un chemin encodé (`/parent%2Ehtml`) → la page
est sortie du dossier servi, dans `prive/` ; les cases à cocher des devoirs
étaient illisibles et détachées de leurs libellés ; la confirmation de
réinitialisation taisait que les compétences voisines perdent leur
historique.

### Étape 0 du module « chute libre » (3 novembre 2026)

Le second brief (`/opt/dev-aide/docs/prompt_claude_code_chute_libre.md`)
relie des modèles physiques aux gestes mathématiques qu'ils exigent. Il
impose d'abord un inventaire : `docs/etape0_inventaire.md`, validé par
Jérôme « d'accord sur tout ». Les décisions qui en sortent : « geste » est le
nom nouveau de « compétence », sans renommage ; les données pédagogiques
deviennent des modules ES dans `client/donnees/` ; la progression passe en
version 2 par une migration pure ; le serveur change peu ; la créature compte
tous les gestes ; `g = 9,8` ; pas de tuiles pour les gestes de physique.

### Tranche 7 — le graphe des gestes et la migration (3 novembre 2026)

L'étape 1 du brief « chute libre » : les fondations, sans aucun écran nouveau.

- `client/donnees/gestes.js` : le **registre des gestes**, seize entrées —
  les onze compétences d'algèbre avec leur code d'origine (gabarits,
  prérequis, codes d'erreur), et les cinq gestes de la chute libre
  (`G_PROD_QUOT`, `G_CARRE`, `G_ISOLER_CARRE`, `G_AFFINE`, `G_UNITES`), sans
  gabarit encore. `PRODUIT_NUL` sait déjà qu'il sert dans la chute libre.
- `graphe.js` : la seule porte vers le registre — gestes d'un modèle, modèles
  d'un geste, prérequis transitifs, gabarits d'un geste, réunion des gabarits
  de toutes les familles, et `verifierRegistre()` qui fait rougir `npm test`
  si le registre est faux (gabarit cité inexistant, cycle, libellé qui dérive).
- `migration.js` : la progression passe en **version 2**. Chaque tentative dit
  sa forme (nue ou habillée), `physique` et `routage_en_cours` apparaissent.
  Pure, idempotente, elle n'ajoute que : testée sur deux profils réels
  anonymisés (`test/fixtures/`), comparés clé par clé à l'original.
- Branchée à la lecture locale, à la lecture du serveur, à l'import, après un
  conflit et sur la page parent ; `creerProgression` produit la version 2 ; la
  réinitialisation du serveur aussi, et elle valide les codes contre le registre.
- La créature compte **seize gestes** : le premier stade demande trois gestes
  au lieu de deux. Le stade déjà atteint ne redescend pas (vérifié sur le
  profil de Jérôme : stade 3 conservé).

**Vérifié à l'identique** : la même progression réelle jouée sur `main` avant
la tranche et sur la branche, à 390 px — mêmes fenêtres, même historique,
même dragon, mêmes défis, mêmes niveaux, aucune erreur de console, fichier
réécrit en version 2. Une seule phrase change sur la Carte : « Encore 10
compétences avant le stade suivant » au lieu de 6, parce que le catalogue a
grandi (décision validée à l'étape 0).

### Tranche 8 — l'atelier des gestes de physique (5 novembre 2026)

La première moitié de l'étape 2 du brief « chute libre » : trois gestes sur
cinq s'entraînent, les deux autres (loi affine, unités) viennent en tranche 9.
Décisions prises avec Jérôme le 5 novembre : étape 2 en deux tranches ; formes
nues à **coefficients numériques** (`y = ½·8·x²`, pas `y = ½·k·x²`, pour que les
trous aient un contenu) ; l'entrée Gestes en **quatrième onglet** (l'accueil à
portes attendra la porte Physique) ; dans l'atelier, **forme nue d'abord**
(trois tentatives) puis mélange à parts égales ; `y² = a·x` ajouté en nu.

- `gabarits-physique.js` : **dix-sept gabarits**, même moule que l'algèbre, pour
  `G_PROD_QUOT` (7), `G_CARRE` (5) et `G_ISOLER_CARRE` (5). Un gabarit est nu
  (`GN_`) ou habillé (`GH_`, grandeurs physiques, g = 9,8) ; une forme nue et
  sa jumelle habillée partagent structures et codes d'erreur, c'est ce qui
  permettra de distinguer un geste non acquis d'un transfert non acquis.
- Deux natures de réponse nouvelles dans `natures.js` : **isoler** (une forme
  choisie parmi celles du gabarit, ses trous entiers, parfois une valeur à
  calculer) et **calculer** (un nombre). Elles jugent elles-mêmes ; le juge
  leur délègue. La clé d'une isolation est sa structure et sa fraction
  réduite : `√(2y/8)` vaut `√(y/4)`, accepté avec la remarque « on peut
  simplifier ». Une forme fausse révèle le code qu'elle porte, même avec des
  coefficients farfelus.
- `formules.js` : racines et fractions dessinées en CSS pur, emboîtables, avec
  les trous dedans ; nombres à la virgule, moins typographique, chiffres
  significatifs. Les boutons de forme montrent la structure avec des cases □.
- L'engin : `choisirItemGeste`, l'atelier d'un geste ; `CONFIG.ATELIER_NU_MIN`
  et `CONFIG.ATELIER_PART_HABILLEE`. L'algèbre ne voit jamais un gabarit de
  physique : `choisirItem` est inchangé.
- L'onglet **Gestes** : les seize gestes avec leur état, « sert dans : chute
  libre », les prérequis directs non maîtrisés en conseil (jamais un verrou),
  et « S'entraîner », qui rejoue l'écran Jouer restreint au geste, avec un
  bandeau. Pas de chasse l'erreur sur une valeur calculée (brief §15).

**Vérifié** : 364 tests (les 318 d'avant sans modification), captures
Playwright à 390 px en clair et en sombre, chaque capture lue : onglet Gestes,
boutons de forme, trous dans une racine et une fraction, champ de calcul,
item sans trou (`t = v/g`), chasse l'erreur sur une isolation.

**Reste l'arrêt du brief** : la saisie d'une isolation sous racine testée sur
le téléphone de l'élève, avant la tranche 9.

### Tranche sécurité — appareils de confiance et code d'application (5 novembre 2026)

Demandée par Jérôme, l'application étant sur Internet, parmi deux
propositions ; la seconde (limite d'essais, journal, en-têtes) attend.
Décisions : un nouvel appareil s'autorise par un code lu sur la page parent ;
un appareil reste de confiance sans expiration, révocable ; le parent donne
le code de son application d'authentification seulement depuis un appareil
inconnu ; pas de SMS, pas de dépendance.

- `outils/securite.js` : base32, HOTP/TOTP selon les RFC 4226 et 6238 (vérifié
  sur les vecteurs de la RFC), codes de secours, code d'autorisation, hachage
  poivré, comparaisons en temps constant, signature HMAC du cookie d'appareil,
  nom lisible d'appareil depuis le User-Agent.
- `serveur.js` : après un mot de passe juste, et seulement alors, le cookie
  d'appareil est lu ; appareil connu pour ce compte → session ; inconnu →
  pré-session de dix minutes et second facteur ; cinq échecs → retour au mot
  de passe ; un code enfant meurt dans le fichier au cinquième mauvais essai ;
  un TOTP accepté ne repasse pas (`dernierPas`) ; routes parent pour lister,
  retirer, générer un code (rendu une fois, haché ensuite).
- Un parent sans TOTP entre comme avant, avec un bandeau rouge et la commande
  à lancer : la mise à jour n'enferme personne dehors.
- `connexion.html` à deux étapes ; page parent : section Appareils ;
  `compte.js` : `totp`, `appareils`, `revoquer`, `code`.

**Vérifié** : 391 tests, dont le flux complet du serveur (cookie d'un autre
compte, appareil partagé entre deux enfants, signature fausse, rejeu,
expiration, blocage après cinq TOTP faux même en rejouant le cookie) ; captures à 390 px
clair et sombre : seconde étape, erreurs, code en gros avec compte à rebours,
appareil listé et retiré.

### Tranche 9 — la loi affine, les unités, et les graphes (5 novembre 2026)

La seconde moitié de l'étape 2 : les cinq gestes de la chute libre s'entraînent.
Décisions : lecture sur un graphe habillé tolérée à 5 % (10 pour 9,8), 2 % sur
un tableau, exacte en nu ; l'atelier affine pose les trois questions (la loi à
écrire, la nature de la relation, et le graphe comme le tableau) ; conversions à
valeurs qui tombent juste.

- `graphes.js` : un tableau de valeurs et un graphe SVG fabriqués à partir de
  données, en pur (viewBox fixe, grille au pas donné, points gros, droite
  prolongée jusqu'à l'axe des ordonnées pour y lire b, 0 toujours dans l'échelle).
- Deux natures de réponse : **affine** (pente et ordonnée dans la loi elle-même,
  `y = □·x + □`, trous entiers avec signe en nu, champs décimaux en habillé) et
  **choisir** (des boutons qui portent chacun le code d'erreur qu'ils révèlent :
  la nature des étapes de lecture des exercices à venir).
- Quatorze gabarits : la loi depuis un tableau ou un graphe (x de 1 à 5, pour
  que l'ordonnée se déduise), « proportionnelle, affine ou ni l'une ni l'autre »
  avec `x²` ou `z = ½·g·t²` en embuscade, `v = g·t` (+ v₀ une fois sur deux),
  conversions km/h, m/s, ms, cm, km, et l'homogénéité d'une formule avec les
  formules dessinées. `AFFINE_MANQUEE` ajouté au registre.

**Vérifié** : 424 tests ; captures à 390 px clair et sombre de chaque sorte
d'item, et de l'onglet Gestes sans plus aucun « Bientôt ».

### Tranche 10 — la fiche du modèle et les exercices E1 à E4 (9 novembre 2026)

L'étape 3 du brief « chute libre » : la physique devient un exercice, plus
seulement un geste. Décisions de Jérôme : un cinquième onglet « Physique »
plutôt que l'accueil à deux portes (Saul, qui ne fait que de l'algèbre,
n'a pas d'écran de plus) ; le calcul de t et de v rangé sous « isoler sous un
carré » (ses erreurs prévisibles sont celles de l'isolation), celui de la
hauteur sous « manier un carré » ; le contenu des quatre exercices tel quel.

- `client/donnees/chute_libre.js` : le modèle en données — la fiche, six
  situations avec une plage de hauteurs réaliste (un balcon ne fait pas tomber
  six secondes), les codes d'erreur de lecture, et les quatre exercices, chaque
  étape de lecture avec ses options, leur code et leur message.
- `physique.js` : un exercice tiré et **rejouable** depuis son tirage (le
  détour de l'étape 4 reviendra « avec les mêmes valeurs ») ; chaque étape est
  un item que les natures jugent avec les erreurs de son gabarit ; ARRONDI pour
  une valeur juste mais trop arrondie (un second essai, rien dans la fenêtre du
  geste) ; le déroulé : la fiche à l'endroit utile au premier échec de lecture,
  la réponse donnée au second, la correction et la suite pour un geste raté.
- `fiche.js` et `ecran-physique.js` : la fiche (hypothèses, trois lois dont la
  troisième avec « voir le calcul », grandeurs et unités, ordres de grandeur,
  lucarne de Galilée, les cinq gestes vers leur atelier, un schéma SVG) et
  l'onglet, tenu comme le défi : accueil, étapes, bilan qui nomme le geste qui
  a coûté le plus.
- `GH_VITESSE_T` (`v = g·t`), un gabarit de plus, que l'atelier tire aussi ;
  les isolations habillées savent se corriger sans donner le nombre.

**Vérifié** : 465 tests, relecture neuve (quatre Important corrigés : une
unité donnée d'avance deux fois, un arrondi qui cachait une erreur, un résultat
coupé compté comme un échec du geste) ; une session entière jouée à 390 px, clair et sombre,
par un script (lecture ratée et fiche à l'ancre, arrondi, geste raté, bilan),
chaque capture lue ; aucune erreur de console ; l'écran Jouer inchangé.

### Tranche 18, livraison 1 — la porte de la carte et le verrou levé (27 novembre 2026)

Nouveau cap donné par Jérôme : l'appli devient celle des trois enfants, et la carte du jeu
de sciences le monde de toutes les activités. Premier chantier : poser le calcul algébrique
sur la carte, comme une sixième île, « Les parenthèses », onze étapes, une par compétence.
Trois livraisons. Celle-ci est la première, entièrement dans ce dépôt : elle prépare l'appli
à être ouverte depuis une étape de la carte. L'île elle-même arrive avec la livraison 2,
dans le dépôt du jeu (voir plus bas).

- **La porte** (`client/js/porte.js`, pur). `/?geste=CODE&retour=…` ouvre l'atelier d'une
  compétence. `lireLaPorte` ne rend un geste que s'il est au registre avec un gabarit, et
  ne garde le retour que s'il commence par `/jeu-physique/` et reste sur ce site. Tout
  autre retour est jeté : la série s'ouvre, sans bouton de retour.
- **Plus de verrou.** L'onglet Gestes ne ferme plus rien (« Niveau N à ouvrir d'abord » a
  disparu). L'onglet Carte dit « plus loin sur le sentier ». Les niveaux existent toujours :
  ils règlent le mélange de l'onglet Jouer, les défis et les devoirs, comme avant.
  `choisirItemGeste` tire dans les niveaux ouverts du geste, et dans ses autres niveaux
  seulement s'il n'en a aucun d'ouvert.
- **Les étapes dorées** : le champ `validees` de la progression (code de la compétence →
  date). `noterValidees` (`adaptatif.js`) y note chaque compétence maîtrisée, sans jamais
  rien retirer ni réécrire. Au premier chargement, un rattrapage note les compétences des
  niveaux déjà franchis (elles ont été maîtrisées, même si la fenêtre a bougé depuis).
  La réinitialisation complète du parent garde `validees`. Le serveur ne le lit pas.
- **L'écran** : bandeau « Étape de la carte : … » avec « Revenir à la carte » et « Quitter
  l'atelier » ; à la réponse qui valide, « Étape validée : elle est dorée sur la carte. » ;
  au bilan, « Cette étape est dorée sur la carte. » et un second bouton de retour. Le
  retour attend la sauvegarde en cours (quatre secondes au plus) : la carte lira une
  progression à jour. Pendant l'attente le bouton dit « Retour à la carte… » et ne répond
  plus. Quand on quitte l'étape, l'adresse oublie la porte (`oublierLaPorte`).
- **Rien de doré ne se perd** (relecture). `reunirValidees` met en commun les étapes dorées
  de deux copies de la progression, en gardant la date la plus ancienne. `stockage.js`
  l'appelle au chargement, dans les deux sens, et à chaque conflit ; `interface.js` renvoie
  alors la progression réunie, et l'appelle aussi avant un import. Sans cela, un conflit
  entre deux onglets pouvait effacer l'étape qu'on venait de valider.
- **Une étape hors sentier ne compte que pour elle** (relecture). Une série ouverte sur une
  compétence d'un niveau fermé n'inscrit ses réponses que dans la fenêtre de cette
  compétence : un essai manqué en double distributivité n'abîme plus le suivi du signe.
- **Réseau lent** (trouvé par le banc d'essai, antérieur à la tranche). Deux enregistrements
  rapprochés se prenaient pour un conflit : `envoyer` retenait la date de la progression au
  retour du serveur, pas celle qu'il avait envoyée. Corrigé, avec son test.

**Décisions prises avec Jérôme** (conception §9) : le mélange de Jouer suit toujours les
niveaux ouverts ; une étape dorée le reste pour toujours ; le jeu lira la progression
entière, le serveur reste aveugle ; l'onglet garde son nom « Jeu de sciences ».

**Vérifié** : 589 tests (551 avant). Captures à 390 px, clair et sombre, toutes lues, sur
des données jetables : la porte, la validation, le retour vers une fausse carte qui relit
`validees` sur le serveur, le bilan, l'onglet Gestes sans verrou, une étape d'un niveau
fermé, un retour refusé, l'aperçu du parent, un conflit au moment de la validation, un
réseau lent. Relecture neuve : deux Important, chacun reproduit par un test avant d'être
corrigé. Registre dans `docs/superpowers/plans/2026-11-27-tranche-18-registre-execution.md`.

**Limites connues** : tant que l'île n'est pas dans le jeu, la porte ne s'ouvre que par une
adresse tapée. Si la session a expiré, le passage par la connexion perd la porte : l'élève
arrive sur l'écran ordinaire. Le brief (§8) dit encore « verrouillé / en cours / maîtrisé »
pour la Carte : il ne bouge pas, la décision du 27/11 le remplace sur ce point. Lors d'un
conflit, la réponse qui validait est perdue (règle d'avant : « au pire une réponse est
perdue »), mais l'étape reste dorée.

### Tranche 18, livraison 2 — l'île est sur la carte (28 novembre 2026)

L'île « Les parenthèses » est dans le jeu depuis le 28/11 (dépôt `APK_math_physique`,
fusion `07d5129`) : onze étapes, chacune ouvre la porte de l'appli sur sa compétence, et
la carte dore celles que le compte a validées. Le récit complet est dans le dépôt du jeu
(`CARTE-MAQUETTE.md`, section 11). Dans ce dépôt, la livraison tient en trois gestes. Le
troisième n'était pas prévu : la relecture l'a demandé.

- **L'écran « Jeu de sciences » nomme la sixième île** (`index.html`). Sa dernière phrase
  distingue deux mémoires : ce qu'on gagne sur les cinq premières îles reste sur
  l'appareil et ne se retrouve pas sur un autre, les étapes des parenthèses sont dans le
  compte et suivent l'enfant partout.
- **La note du jeu est effacée quand le compte change** (`client/js/note-du-jeu.js`). Le
  jeu garde dans le navigateur la dernière liste d'étapes dorées qu'il a lue, pour
  dessiner sa carte quand le réseau manque. Cette note ne porte pas de nom : sur un
  téléphone partagé, un enfant pouvait voir un instant les étapes d'un autre, et les voir
  rester si l'appli ne répondait pas. La relecture du jeu l'avait écrit comme limite
  connue ; Jérôme a choisi le remède le 28/11. L'appli efface la note à chaque connexion
  (`connexion.html`, qui recopie le préfixe plutôt que de charger le module : un choix,
  il épargne un aller-retour au moment où la page s'en va) et à chaque déconnexion, élève
  (`interface.js`) ou parent (`parent.js`). On
  efface tout ce qui commence par `jeu-physique:hote:`, pas la seule clé `…:v1` : si le
  jeu renomme sa note, l'effacement tient. Les autres clés du jeu (son parcours, le
  Chimiodex) ne sont jamais touchées.

- **Une page, un compte** (`client/js/compte-de-la-page.js`, `stockage.js`, `serveur.js`).
  Défaut trouvé par la relecture, présent depuis la livraison 1. Sur un appareil partagé,
  l'écran d'un enfant peut rester affiché alors qu'un autre s'est connecté : un second
  onglet, ou la « page précédente » du navigateur, qui ressort l'écran tel qu'il était.
  L'enregistrement suivant partait alors avec la session de l'autre. Le serveur répondait
  par un conflit, et la page, en réunissant les deux copies, écrivait les étapes dorées
  du premier dans le compte du second. Si le second n'avait encore aucun fichier, toute
  la progression du premier y passait. Deux gardes. La page annonce son compte à chaque
  enregistrement (en-tête `X-Progression-Compte`) ; le serveur refuse ce qui n'est pas
  pour le compte connecté (403, `autre-compte`), avant toute autre vérification, et
  n'écrit rien. Et la page, dès qu'on y revient, demande au serveur qui est connecté
  (`surveillerLeCompte`, qui remplace l'ancienne `surveillerSession`) : si ce n'est plus
  son compte, elle se recharge sur le compte connecté. La dernière réponse donnée sur
  l'écran périmé reste sur l'appareil, sous la clé de son propre compte, comme lors
  d'une session expirée. Une page chargée avant cette mise à jour n'annonce rien : le
  serveur l'accepte comme avant, le temps qu'elle soit rechargée.

**Vérifié** : 619 tests (589 avant ; `test/note-du-jeu.test.js`,
`test/compte-de-la-page.test.js`, et des ajouts dans `test/onglets.test.js`,
`test/stockage.test.js`, `test/serveur.test.js`). Les tests de la note exécutent le vrai
script de la page de connexion et les vrais gestes de déconnexion, au lieu d'en lire le
texte. Vingt et un défauts glissés exprès dans le code font tous tomber un test. Deux
bancs Playwright sur des données jetables. Le premier, branché sur le vrai `dist/` du
jeu : Côme se connecte sur un téléphone où traîne la note d'un autre, le vrai jeu écrit
sa note, Côme se déconnecte, Saul se connecte, le compte ne répond plus, la carte de Saul
n'a aucune note à relire ; puis le parent. Le second joue les deux onglets (Saul avec et
sans fichier), le retour sur l'onglet et la « page précédente » : seize contrôles bons,
huit ratés sur le code d'avant. Captures de l'écran à 390 px et à 1280 px, clair et
sombre, toutes lues. Les fichiers des enfants, lus sans y toucher le 28/11, ne portent
aucune trace de mélange.

**Limites connues** : la note n'est effacée que par la connexion et la déconnexion. Un
enfant qui ferme l'onglet sans se déconnecter, ou dont la session expire, laisse sa note
jusqu'à la prochaine connexion, qui l'efface avant d'entrer. Le jeu ne l'oublie de
lui-même que s'il est ouvert et que le serveur lui répond 401. Tant que la session dure,
une heure après le dernier geste, un nouvel onglet ouvre le jeu comme le même compte :
c'est le bon. **Un onglet du jeu resté ouvert** pendant qu'un autre enfant se connecte
dans un second onglet garde en mémoire les étapes du premier, jusqu'à ce qu'on recharge
sa page : la défense est à écrire dans le jeu, elle est proposée à Jérôme. Se déconnecter
sans réseau efface la note mais laisse la session ouverte (défaut d'avant, consigné). Le
parcours des cinq premières îles reste commun à tous ceux qui jouent sur le même
appareil : c'est le jeu d'avant, il n'a pas de comptes.

### Tranche 17 — l'onglet « Jeu de sciences » (27 novembre 2026)

Demande de Jérôme : le jeu n'est plus seulement un oscillateur, c'est une carte de cinq
îles (le ressort, la mesure, la vague, l'eau, le laboratoire et son Chimiodex), et on y
entrait par une carte rangée dans l'onglet Problèmes. « La présentation n'est pas
cohérente : il faudrait un onglet Jeu de sciences à côté des problèmes et de la carte. »
La décision du 19/11 (« pas de sixième onglet ») est donc levée.

- **Un sixième onglet**, « Jeu de sciences », entre Carte et Gestes. Son écran
  (`ecran-sciences`, dans `index.html`) n'est qu'une porte : les cinq îles en une ligne
  chacune, et un lien « Ouvrir la carte des îles » vers `/jeu-physique/?retour=/`.
- **Pour toutes les classes.** La carte de la tranche 16 était dans Problèmes, que seules
  les classes à partir de la 4e voient : un élève de CM2 n'avait aucune porte.
- L'onglet est caché au départ ; `montrerOngletSciences` (`interface.js`) le montre si le
  serveur a le jeu (une requête HEAD). Sans jeu, la page est celle d'avant, à l'identique.
- **Les onglets passent sur deux rangées** de trois (classe `deux-rangees`) : « Jeu de
  sciences » ne tient pas dans un sixième de 390 px. Au passage, « Problèmes » n'est plus
  rogné (il débordait de son bouton depuis la tranche 15).
- La carte du jeu quitte l'onglet Problèmes (`ecran-physique.js`).

**Vérifié** : 551 tests (cinq de plus, `test/onglets.test.js` : chaque onglet a son écran,
l'onglet du jeu est caché au départ, le lien donne une adresse de retour du même site).
Captures à 390 px, clair et sombre, toutes lues, par l'aperçu du parent : un élève de CM2
(cinq onglets, trois puis deux), un élève de 4e (six onglets), le serveur sans jeu (cinq
onglets sur une rangée, comme avant) ; l'aller-retour vers le vrai jeu (« ← Exercices »).

**Non fait, à décider** : la classe de l'élève n'est pas transmise au jeu. C'est la piste
pour la suite côté jeu (des niveaux primaire, collège, lycée dans l'atelier du Chimiodex).
Le retour du jeu ramène à l'onglet Jouer, pas à l'onglet Jeu de sciences.

### Tranche 16 — le jeu de physique dans l'appli (19 novembre 2026)

Le jeu de l'APK (`APK_math_physique`, l'oscillateur harmonique : un ressort, des masses,
Giac pour le calcul formel) est mis en ligne sur le serveur, comme le prévoyait sa
consigne de mise en ligne (« dans un onglet, le cadre est familial »). Décisions de
Jérôme : une **carte dans l'onglet Problèmes** (pas de sixième onglet), réservée aux
**comptes de l'appli**, et un **dossier partagé** en lecture seule entre les deux projets.

- `serveur.js` sert le `dist/` du jeu sous `/jeu-physique/`, après la garde ; sans jeu,
  une page le dit. `docker-compose.yml` relie le dossier `jeu-physique` du projet du jeu.
- La carte n'apparaît que si le serveur a le jeu (une requête HEAD) ; le jeu s'ouvre
  dans sa propre page, et « Retour » ramène à l'appli.

**Vérifié** : 546 tests (deux de plus : la garde et l'absence du jeu) ; sur le serveur
de test, branché sur le vrai `dist/` : la carte, le jeu ouvert (« Giac prêt en
2483 ms »), le retour, aucune erreur. **Compression** : Traefik compresse désormais les
réponses du seul routeur de l'appli (accord de Jérôme du 19/11 ; Giac : 19 Mo bruts,
6,6 compressés), constatée par Jérôme sur le site ; **le jeu marche sur son téléphone**.
La carte ouvre `/jeu-physique/?retour=/` : le jeu affiche alors « Revenir aux exercices » sur son accueil (le jeu n'accepte qu'un chemin du même site). **En suspens** : la mise en page du jeu
sur grand écran (elle s'étire et déborde : défaut connu du jeu, à traiter dans son projet).

### Tranche 15 — les problèmes rédigés de Pythagore, l'onglet Problèmes (16 novembre 2026)

Décisions de Jérôme : l'onglet Physique devient **Problèmes** et liste les modèles de la
classe de l'élève ; la **rédaction complète** en six étapes (le sommet de l'angle droit
lu sur le codage, l'hypoténuse, l'égalité, le remplacement « BC² = 3² + 4² = ? », la
racine, la conclusion avec l'unité) ; quatre exercices (hypoténuse, côté, réciproque,
deux triangles).

- `physique.js` devient un moteur à plusieurs modèles (`MODELES`, `exerciceParId`,
  `modelesAccessibles`) ; les textes acceptent n'importe quelle `{clé}`. La chute libre
  ne change pas (ses tests, intacts, le prouvent).
- `client/donnees/pythagore.js` (fiche à sections, codes de lecture, exercices) et
  `client/js/problemes-pythagore.js` (tirer, valeurs, coefficients des étapes, figure).
- Trois gabarits de plus, qui s'entraînent aussi à l'atelier : `BC² = ?`, `AB² = ?`,
  `a² + b² = ?` ; `figureLibre` (figures.js) pour deux triangles qui partagent un côté.
- Le détour par l'atelier marche pour Pythagore comme pour la chute libre.

**Vérifié** : 542 tests ; captures lues (onglet en 4e et sans classe, fiche à la
première fois, étapes, proposition de détour, les trois figures à deux triangles). Vu
aux captures : « Problèmes » tronqué dans l'onglet, « 12 cm » hors du cadre, un message
qui renvoyait à une correction cachée.

### Tranche 12, seconde livraison — le côté, la réciproque, les arrondis (16 novembre 2026)

- `G_PYTHA_COTE` : « quelle égalité donne le côté ? » (la somme au lieu de la
  différence, la soustraction à l'envers), le calcul sur une figure, l'échelle contre
  un mur, le cerf-volant, la rampe.
- `G_PYTHA_RECIPROQUE` : trois longueurs, « rectangle en … ou pas rectangle » (le
  sommet mal choisi, rectangle à tort, réciproque manquée), et le maçon ou le menuisier
  qui vérifie un angle droit. Des triangles « presque rectangles » (6-8-11, 5-12-14…).
- **Arrondir au dixième** : la nature `calculer` apprend `decimales` (juste à moins
  d'un demi-dixième) ; l'erreur TRONCATURE (couper au lieu d'arrondir). Ces gabarits
  ne sont tirés qu'après quatre réussites sur le geste (`apres`, lu par l'atelier) :
  la décision « entiers d'abord, arrondis ensuite ».
- Le catalogue passe à vingt gestes (inventaires mis à jour).

**Vérifié** : 523 tests ; captures lues (égalité du côté, calcul, rampe, arrondi qui
n'arrive qu'après les réussites, réciproque et menuisier, sombre). Vu aux captures :
le message de la réciproque répétait la correction ; « 5 » et « cm » se séparaient.

### Tranche 14 — le vaisseau, second palier de la partie bonus (16 novembre 2026)

Demandé par Jérôme : un « space shooter ». Décisions : le vaisseau arrive **dans la
partie**, après deux exercices résolus en touchant les bulles ; on le **fait glisser**
du doigt dans la bande du bas et on tire avec le bouton « Feu » (ou en touchant le
ciel ; flèches et barre d'espace sur ordinateur). Un tir qui touche un astéroïde le
prend avec les mêmes règles qu'un toucher. `modeDeJeu`, `tirTouche`, `bornerVaisseau`
sont pures et testées ; la cadence et le nombre de tirs sont dans `CONFIG`.

**Vérifié** : 512 tests ; sur le serveur de test, deux exercices au doigt, l'arrivée du
vaisseau, des tirs qui résolvent le troisième, un tir sur un piège (une vie de moins),
la flèche gauche ; captures lues en clair et en sombre.

### Tranche 13 — la partie bonus des astéroïdes (16 novembre 2026)

Demandé par Jérôme : un petit jeu en récompense. Décisions : les astéroïdes portent
des **morceaux** de réponse (on construit, comme avec les tuiles : le brief écarte le
QCM) ; **arcade** (vitesse croissante, trois pièges et c'est fini, un record) ;
**proposé** à 15 justes d'affilée, jamais imposé, ni pendant un détour ni en aperçu.

- `asteroides.js` : les règles (proposer, préparer une manche : un trou par terme
  d'un développement, le bon morceau et des pièges tirés des erreurs connues ;
  attraper ; la vitesse ; le record, qui ne fait que monter) et la scène (des
  boutons animés par requestAnimationFrame, suspendue quand l'onglet se cache,
  ralentie si l'appareil demande moins d'animations).
- `progression.bonus` : `{ record, parties }`. La partie ne touche ni aux fenêtres
  de maîtrise ni à la série : c'est un jeu, pas un entraînement mesuré.
- Première version sur les développements (niveaux 1, 2, 4) : ceux de Saul.

**Vérifié** : 509 tests ; une partie jouée sur le serveur de test (proposition à 15,
morceaux justes, piège nommé, trois vies, fin, record inscrit), captures lues en clair
et en sombre. Vu aux captures : astéroïdes partis trop haut (ciel vide au début),
étoiles invisibles ; corrigé. Relecture neuve à faire avec la seconde livraison de la
tranche 12.

### Tranche 12 — Pythagore pour Saul, première livraison (16 novembre 2026)

Saul (4e) rejoint le projet : progression écrite dans `docs/progression-4e-saul.md`
(le programme de 2015/2020 et ses repères de 2019 ; le nouveau programme n'entre en 4e
qu'en 2027). Décisions de Jérôme : Pythagore d'abord, des gestes à l'atelier avant les
exercices rédigés, des longueurs entières avant les arrondis, l'onglet Physique masqué
pour la 4e. Saul teste au fur et à mesure : livraison en deux fois.

- Une troisième famille de gestes, **géométrie**, au même moule que la physique :
  `G_CARRES` (carrés parfaits de 1 à 144 et leurs racines) et `G_PYTHA_HYPOTENUSE`
  (« quelle égalité ? » sur une figure codée, le calcul, des situations concrètes).
  Les lettres et l'angle droit changent : l'hypoténuse n'est jamais toujours [BC].
- `figures.js` : le triangle rectangle en SVG, en pur (angle droit marqué, lettres,
  longueurs perpendiculaires aux côtés, « ? » sur l'inconnue).
- La **classe** d'un élève dans son compte (`compte.js classe`), `classes.js`, et
  `classe_min` sur un modèle : l'onglet Physique n'apparaît que si un modèle convient.

**Vérifié** : 501 tests (le catalogue passe à dix-huit gestes : inventaires mis à jour) ;
captures lues à 390 px, clair et sombre, en élève de 4e et en élève sans classe. La
relecture neuve se fera avec la seconde livraison (côté de l'angle droit, réciproque,
arrondis), pour que Saul teste sans attendre.

### Tranche 11 — le détour par l'atelier et le retour (9 novembre 2026)

L'étape 4 du brief « chute libre », son idée centrale : un geste raté dans un
exercice envoie s'entraîner sur ce geste, puis ramène au même exercice. Décisions
de Jérôme : un bandeau « Reprendre » sur Jouer plutôt qu'une application qui
s'ouvre dans le détour ; « on s'entraîne et on revient » ou « je retente », comme
le brief ; les réglages du brief (3 réussites d'affilée dont une habillée, 8 items
au plus, 60 % d'items habillés).

- `routage.js` : le détour comme une petite machine à états, en JSON
  (`progression.routage_en_cours`) : démarrer (tout ce qu'il faut pour revenir :
  exercice, tirage, étape, journal, session), noter chaque item de l'atelier
  (« pret », « partiel »), reprendre l'exercice reconstruit. Jamais deux détours
  sur la même étape.
- `physique.js` : un geste raté non maîtrisé propose le détour sans montrer la
  correction (retenter ne doit pas être recopier) ; les détours comptés par
  exercice et par geste. Un geste maîtrisé ne route jamais.
- À l'écran : la proposition dans l'onglet Physique, le détour sur Jouer avec son
  bandeau, « Revenir à l'exercice », la reprise après fermeture ; la page parent
  résume exercices et détours en une ligne.

**Vérifié** : 487 tests, dont ceux du détour (retour réussi, échoué, partiel,
fermeture puis reprise) ; relecture neuve (trois Important corrigés : un détour
« prêt » figé après une reprise, Jouer sans sortie pendant un détour, des détours
comptés trop tard) ; sur le serveur de test, un élève fait deux détours dont un partiel,
ferme l'application au milieu du premier, le reprend ; captures lues, clair et
sombre ; page parent contrôlée.

### L'aperçu du parent (9 novembre 2026)

Jérôme voulait voir l'écran de Côme sans emprunter son téléphone. Choix validé :
un **aperçu sans trace** plutôt qu'une vraie usurpation d'identité, pour que les
statistiques et le dragon de Côme ne bougent pas. « Voir l'écran de come » sur la
page parent ouvre le jeu comme l'enfant (`/jeu-physique/?retour=/apercu/come/`), d'où « ← Exercices » mène à `/exercices?apercu=come` : la page de jeu charge la progression de
l'enfant par la route réservée au parent, et `creerStockageApercu` (stockage.js)
n'enregistre jamais rien. Sans lui, la session étant celle du parent, la
progression de Côme aurait été écrite dans le fichier du parent. Le serveur ne
change pas : la lecture était déjà réservée au parent.

**Vérifié** : 468 tests (trois sur ce stockage : aucun envoi, rien en local) ; sur
le serveur de test, un parent ouvre l'aperçu et joue : aucune requête d'écriture,
fichier de l'élève identique à l'octet, aucun fichier créé pour le parent ;
captures lues.

---

## 4. Comment c'est construit

### Les couches, dans l'ordre des dépendances

```
hasard → moteur → gabarits → natures → formules → graphes → gabarits-physique
       → graphe → erreurs → distracteurs → tuiles, chasse → migration → adaptatif
       → creature → saisie → defi → physique → routage → fiche → ecran-physique
       → suivi, devoirs → interface, parent
```

`trous`, `stockage` et `porte` alimentent aussi `interface` ; `graphe` lit la donnée
`client/donnees/gestes.js` et personne d'autre ne la lit. Chaque module ne connaît
que ceux d'avant : on peut lire le projet de gauche à droite. Le chemin de
lecture conseillé, fichier par fichier, est dans le `README.md`.

### Les fichiers, par taille (lignes)

| Fichier | Lignes | Rôle |
|---|---|---|
| `client/js/gabarits.js` | 1037 | les exercices d'algèbre, niveau par niveau, et leurs erreurs connues |
| `client/js/gabarits-physique.js` | 1110 | les trente-deux gabarits des cinq gestes de physique, nus et habillés |
| `client/js/interface.js` | 976 | l'écran de jeu, l'onglet Gestes, l'atelier et le détour |
| `client/js/physique.js` | 487 | un exercice de physique en étapes : tiré, rejouable, jugé, déroulé |
| `client/donnees/chute_libre.js` | 270 | le modèle de la chute libre (une donnée) |
| `client/js/ecran-physique.js` | 328 | l'onglet Physique et la fiche à l'écran |
| `client/js/routage.js` | 106 | le détour par l'atelier et le retour |
| `client/js/trous.js` | 486 | la saisie à trous, isolations et calculs compris |
| `client/js/defi.js` | 406 | règles, scène et cycle du défi |
| `client/js/adaptatif.js` | 387 | l'engin et son `CONFIG` |
| `serveur.js` | 607 | connexion à deux étapes, gardes, progression, devoirs, appareils |
| `client/style.css` | 389 | toute la mise en forme |
| `client/js/natures.js` | 330 | le registre des natures de réponse : six natures |
| `client/js/moteur.js` | 259 | les polynômes |
| `client/js/parent.js` | 255 | la page parent |
| `client/donnees/gestes.js` | 254 | le registre des gestes (une donnée) |
| `client/js/tuiles.js` | 222 | les tuiles |
| `client/js/creature.js` | 220 | le dragon |
| `client/js/graphe.js` | 217 | la lecture du registre, la réunion des familles |
| `client/js/stockage.js` | 296 | local d'abord, serveur ensuite ; chaque envoi annonce son compte |
| `client/js/graphes.js` | 114 | tableaux de valeurs et graphes SVG |
| `client/js/formules.js` | 167 | racines, fractions, nombres |
| `client/js/suivi.js` | 144 | les calculs du suivi |
| `client/js/chasse.js` | 142 | chasse l'erreur |
| `outils/compte.js` | 141 | créer un compte, changer un mot de passe |
| `client/js/saisie.js` | 123 | ce que les deux écrans de jeu partagent |
| `client/js/erreurs.js` | 113 | le juge |
| `client/js/distracteurs.js` | 107 | les fausses réponses crédibles |
| `client/js/migration.js` | 99 | la progression d'hier en version 2 |
| `client/js/porte.js` | 81 | la porte d'entrée depuis la carte du jeu : un geste, une adresse de retour |
| `client/js/note-du-jeu.js` | 61 | effacer la note du jeu de sciences quand le compte change |
| `client/js/compte-de-la-page.js` | 89 | une page, un compte : l'en-tête annoncé au serveur, la vérification au retour sur la page |
| `client/js/devoirs.js` | 86 | l'avancement d'un devoir |
| `outils/securite.js` | 230 | TOTP, codes, signature du cookie d'appareil |
| `client/js/hasard.js` | 70 | le hasard à graine |

Un fichier de test par module, dans `test/`.

### Les sept niveaux et les onze compétences

| Niveau | Titre | Compétences |
|---|---|---|
| 1 | Distributivité simple | `DIST`, `SIGNE` |
| 2 | Double distributivité | `DOUBLE`, `SIGNE` |
| 3 | Facteur commun | `FACT_COMMUN` |
| 4 | Identités remarquables | `IR_CARRE_PLUS`, `IR_CARRE_MOINS`, `IR_DIFF` |
| 5 | Reconnaissance | `RECO` |
| 6 | Expressions composées et produit nul | `COMPOSE`, `PRODUIT_NUL` |
| 7 (bonus) | Forme canonique | `CANONIQUE` — ouvert par les niveaux 4 et 5 |

### Les réglages de l'engin

Tous les seuils sont réunis dans `CONFIG`, en haut de
`client/js/adaptatif.js`, avec un commentaire par ligne. Les principaux :
fenêtre de 10 tentatives, maîtrise à 8 réussites, 10 exercices par session,
historique de 200 items, et pour le défi : 6 pas de distance, 8 secondes par
pas au départ, délai multiplié par 0,93 à chaque bonne réponse, plancher à
1,5 seconde (sous tout temps de réponse humain : le monstre finit toujours
par arriver).

### Les données

- `data/comptes.json` — identifiant, hachage bcrypt, rôle ; pour un parent,
  le secret TOTP et les hachages des codes de secours. **Hors git.**
- `data/appareils.json` — les appareils de confiance (id, compte, nom lisible,
  dates) et les hachages des codes d'autorisation vivants. **Hors git.**
- `data/progression/<compte>.json` — toute la progression de l'enfant
  (historique borné à 200 items, créature, défis, niveaux ouverts).
- `data/devoirs/<compte>.json` — les devoirs donnés par le parent.
- Le champ `version` de la progression vaut `2` depuis la tranche 7 ; une
  version 1 (ou sans version) est migrée à la lecture par `migration.js`,
  qui ajoute et ne retire jamais. Le serveur ne migre rien : il stocke.
- `client/donnees/gestes.js` — le registre des gestes, une donnée modifiable
  comme un JSON ; lu par `graphe.js` seulement.
- `client/donnees/chute_libre.js` — le modèle de la chute libre (fiche,
  situations, exercices), une donnée aussi ; lu par `physique.js` et `fiche.js`.
- `progression.physique` — depuis la tranche 10 : `fiche_vue_le`, et par
  exercice `{ tentatives, sans_faute, echecs: { LOI, ISOLER… } }`. Les essais
  des étapes de geste, eux, vont dans la fenêtre du geste, avec `modele` et `exercice`.

---

## 5. Comptes, session, sécurité

**Comptes.** Deux rôles : `eleve` et `parent`. Le parent arrive sur
`/parent`, l'élève sur le jeu. Les mots de passe sont hachés avec bcrypt
(coût 10), 8 caractères minimum ; `data/comptes.json` ne contient jamais un
mot de passe en clair — et un mot de passe oublié ne se retrouve pas, il se
remplace.

**Second facteur (tranche sécurité).** Depuis un appareil inconnu, le mot de
passe ne suffit pas : un enfant tape un code à six chiffres généré par le
parent sur sa page (dix minutes, une fois, cinq essais) ; le parent tape le
code de son application d'authentification (TOTP) ou un code de secours.
L'appareil reçoit alors un cookie signé sans expiration, révocable depuis la
page parent ou par `compte.js revoquer`. Activer le TOTP du parent :
`compte.js totp jerome` dans le conteneur reconstruit ; tant que ce n'est pas
fait, le parent entre avec le mot de passe seul, avec un rappel rouge. Cinq
TOTP faux bloquent le compte dix minutes (compteur dans le fichier). Le secret TOTP est en clair dans `comptes.json`
(c'est la nature du TOTP) : fichier hors git, réservé à root.

```
docker compose exec algebre node outils/compte.js creer <identifiant> <eleve|parent>
docker compose exec algebre node outils/compte.js mot-de-passe <identifiant>
docker compose exec algebre node outils/compte.js lister
```

**Session.** Un cookie signé, `httpOnly`, `secure`, `sameSite=strict`, qui
ne porte que l'identifiant et le rôle. Une heure sans activité et il
expire ; la page de connexion revient d'elle-même.

**Ce qu'il faut savoir.** La garde vérifie que le cookie porte un
identifiant, mais **ne revérifie pas que le compte existe encore**
(`serveur.js:166`). Supprimer un compte ne coupe donc pas une session déjà
ouverte : il faut renouveler `SESSION_SECRET` dans `.env` et recréer le
conteneur, ce qui invalide d'un coup tous les cookies émis.

### Les deux incidents, et ce qu'ils ont appris

**13 octobre, comptes de test écrits en production.** Pour vérifier la page
parent, des comptes `saul`, `lelio` et un compte parent `papa` (mot de passe
faible) ont été créés — `outils/compte.js` ignorait la variable `DATA` et
écrivait toujours dans les vrais comptes. Retirés en quelques minutes, cause
corrigée en TDD (`cheminComptes` honore `DATA`), et la copie de sauvegarde
qui contenait les hachages a été supprimée. *Leçon : un outil qui écrit dans
`data/` doit pouvoir viser un autre dossier, et c'est testé.*

**13 octobre, compte `come` supprimé.** Testé avec un mot de passe faible
sur un serveur exposé, il a été supprimé à la demande de Jérôme : il ne
reste que `jerome` (parent), avec un mot de passe fort. `SESSION_SECRET` a
été renouvelé dans le même geste pour invalider le cookie resté ouvert. Les
fichiers `data/progression/come.json` et `data/devoirs/come.json` de cet
essai subsistent (aucun identifiant dedans) et seraient repris si un compte
`come` était recréé. *Leçon : tant qu'on est en développement sur un serveur
public, un seul compte, avec un mot de passe fort.*

---

## 6. Exploiter la plateforme

**Lancer les tests** (à la racine du dépôt) : `npm test` → 318 tests.

**Déployer** une modification :

```
cd /opt/algebre && sudo docker compose up -d --build
```

Puis vérifier : `sudo docker compose ps` doit afficher `healthy`.

**Sauvegarder.** `data/progression/` est suivi par git (un `git add` quand
on veut), et `outils/sauvegarde.sh` copie tout `data/` dans
`sauvegardes/<date>/` ; la ligne de cron est proposée dans le script.

**Vérifier à l'écran** (le rituel de chaque tranche). Un serveur de test sur
un autre port et un autre dossier de données, puis des captures lues une par
une :

```
DATA=$PWD/algebre-data node lancer.mjs      # port 3456
# script Playwright dans le bac à sable, captures à 390 px, thèmes clair et sombre
fuser -k 3456/tcp                            # pour arrêter
```

Deux pièges déjà rencontrés : `sudo node` ne trouve pas Node (utiliser le
chemin complet nvm `/home/molina/.nvm/versions/node/v20.20.2/bin/node`), et
un nouveau sous-domaine `etabl-ia.fr` a besoin d'un enregistrement DNS
explicite vers le serveur, sinon Let's Encrypt échoue.

---

## 7. Ce qui reste à faire

**Le module « chute libre »** (brief dans `/opt/dev-aide/docs/`), étape par
étape, chacune une tranche : 2. **faite** (tranches 8 et 9) — reste l'**arrêt :
test sur téléphone par l'élève** d'une isolation sous racine ; 3. la fiche et
les exercices E1 à E4, l'entrée Physique, l'accueil à portes ; 4. le routage
vers l'atelier et le retour ; 5. la porte mathématiques et E5 à E7 ; 6. l'engin
étendu et la page parent complète ; 7. l'attribut de la créature ; 8. le bonus
lancer vertical ; 9-10. documentation et déploiement.

**Contenu, par enfant** (chacun est une tranche à part entière) :

1. **Les fractions, pour Saul (4e)** — nouveau domaine : calculs sur les
   fractions, premières factorisations. Touche le moteur, les gabarits, la
   table d'erreurs et la saisie.
2. **Le CM2, pour Lélio** — à cadrer plus tard.

**Mise en service** : créer les comptes de Saul et Lélio avec des mots de
passe forts, le jour où ils commencent.

**Dette assumée** : environ cinquante points mineurs ont été relevés par les
relecteurs et laissés tels quels, chacun écrit noir sur blanc dans le
registre d'exécution de sa tranche (`docs/superpowers/plans/*-registre-execution.md`).
Les thèmes qui reviennent :

- *Accessibilité* : libellés manquants sur quelques dialogues, focus qui
  retombe au mauvais endroit après une bonne réponse, zones `aria-live` à
  poser.
- *Messages* : quelques corrections d'exercice sautent une étape de calcul,
  « 12 / 5 · fait » quand le quota est dépassé, un message de conflit
  trompeur après une réinitialisation.
- *Robustesse* : `parent.js` sans `try/catch` (une panne donne une page
  muette), validation incomplète d'une date de devoir côté serveur,
  l'horloge du téléphone de l'enfant qui date l'historique.
- *Ménage* : en-têtes de fonction manquants ici et là, un commentaire périmé
  dans `suivi.js`, `DATA` non honoré par le démarrage de `serveur.js`.

Rien de tout cela ne gêne un enfant qui travaille ; ce sont des choses à
reprendre un jour calme, ou quand on touche au fichier concerné.

---

## 8. Tenir ce document à jour

À la fin de chaque tranche, après la fusion dans `main` :

1. Ajouter une section dans le journal (§3) : la date, ce qui a été livré,
   les décisions prises avec Jérôme, et les pièges trouvés par le relecteur.
2. Mettre à jour les chiffres du §1 (tests, commits, lignes) et, si des
   fichiers sont nés, le tableau du §4.
3. Retirer du §7 ce qui est fait, y ajouter ce que la tranche a laissé de
   côté.
4. Corriger la date de dernière mise à jour, en haut.

Les trois documents se répondent : le **brief** ne bouge pas (c'est le
contrat pédagogique), le **README** dit comment se servir de l'application,
ce **journal** dit où on en est. En cas de désaccord entre eux, le brief
tranche.
