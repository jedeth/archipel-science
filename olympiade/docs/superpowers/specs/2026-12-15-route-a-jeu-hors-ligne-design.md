# La route A : jouer sans réseau, le jeu et les exercices installables — conception

**Statut :** proposé par Claude Code le 15/12/2026. **D2 à D6 validées par Jérôme le 15/12 ; D1
révisée par lui le même jour** : « je voudrais que tout ce qui peut être joué sans accès réseau
soit disponible hors ligne aussi, j'ai besoin que mes enfants puissent jouer sans réseau ». La
conception ci-dessous en tient compte ; **cette révision est validée par Jérôme le 15/12** (« je valide
… lance H1 »). **H1 est codée** le 15/12 (branche `hors-ligne-h1`, registre :
`../plans/2026-12-15-route-a-h1-registre-execution.md`) ; ce qu'elle a appris est noté ici, « précisé
pendant H1 ». Sa relecture par un relecteur neuf a trouvé sept défauts, corrigés le même jour : ils
sont notés ici « précisé à la relecture de H1 ».
**Origine :** l'audit du 15/12 et la décision de Jérôme, « la route A d'abord », sur PC et téléphone
Android, sans iPhone (`journal/2026-12-15-appli-hors-ligne.md`).

---

## 1. En une phrase

Sur l'appareil d'un enfant, le navigateur garde une copie de tout ce qui se joue (le jeu, les
exercices de calcul, l'île des parenthèses). L'enfant l'installe comme une appli, la lance sans
réseau, joue, et ce qu'il a fait rejoint son compte la prochaine fois qu'il est connecté.

## 2. Ce que verra l'enfant

1. **Chez lui, avec le wifi**, Côme se connecte comme d'habitude et arrive sur le jeu. Il a déjà
   répondu « oui » à « Cet appareil est-il à toi ? ».
2. Le jeu prépare la copie en arrière-plan. En bas de la liste : « Préparation pour jouer sans
   réseau : 40 % », puis « **Prêt à jouer sans réseau.** » et le bouton « **Installer le jeu sur cet
   appareil** » (si le navigateur le permet). Une icône « Archipel-science » apparaît sur l'écran du
   téléphone ou du PC.
3. **Dans le train, sans réseau**, Côme touche l'icône. Le jeu s'ouvre sur sa carte et son parcours.
   En bas : « Pas de réseau : ton parcours reste sur cet appareil, le dépôt reprendra tout seul »
   (phrase qui existe déjà). Il peut :
   - jouer les étapes et les ateliers, gagner des cartes, faire l'Olympiade, regarder l'océan ;
   - faire une série de « Ma séance » ;
   - toucher « ← Exercices » : la page des exercices s'ouvre, avec sa progression, son dragon et ses
     devoirs tels qu'ils étaient à sa dernière connexion. Il fait des exercices, des défis, des
     problèmes ;
   - jouer une étape de l'île des parenthèses, qui s'ouvre dans la page des exercices et revient
     au jeu.
   Tout est gardé sur l'appareil.
4. **De retour chez lui**, le réseau revient :
   - si sa session est encore ouverte (moins d'une heure), tout part tout seul : le journal du jeu,
     les réponses de « Ma séance », la progression des exercices ;
   - sinon, le jeu dit : « Personne n'est connecté. Cet appareil est celui de Côme : ce qui se fait
     ici entrera dans son compte à sa prochaine connexion » (phrase existante), avec un bouton neuf,
     « **Me connecter** ». La page des exercices dit de même : « Ta session est terminée : tes
     réponses restent sur cet appareil », avec le même bouton. Après la connexion, tout part.

   **Précisé pendant H3 :** « tout part tout seul » dans cet ordre. Le journal du jeu part au
   dépôt suivant. La progression des exercices part dès le retour du réseau si leur page est
   restée ouverte, sinon à sa prochaine ouverture. Les réponses de « Ma séance » partent après elle,
   au dépôt suivant du jeu (§ 5.7) : elles ne doivent pas passer devant (sinon la page des
   exercices perdrait ce qui n'est pas une réponse).
5. **Quand une nouvelle version est en ligne**, l'appareil la télécharge en arrière-plan la
   prochaine fois qu'il est connecté. Sur la carte : « Une nouvelle version du jeu est prête : elle
   s'ouvrira au prochain lancement. » Rien ne change au milieu d'une étape ou d'un exercice.
6. **Ce qui demande toujours le réseau** : la connexion, la page du parent et l'aperçu de l'écran
   d'un enfant. Ce ne sont pas des jeux.

## 3. Les décisions

### D1. Le périmètre : tout ce qui se joue — révisée par Jérôme le 15/12

*Proposé d'abord : le jeu seul.* **Révisé par Jérôme le 15/12 : tout ce qui peut se jouer sans
réseau.**

**Disponible hors ligne :**
- le jeu entier (`/jeu-physique/`) : la carte, l'océan, les étapes et les ateliers, « Ma séance »,
  l'Olympiade, la recherche, la planche des cartes et les cartes à imprimer ;
- la page des exercices (`/exercices`) : l'atelier de calcul, les gestes, les défis, les problèmes,
  la physique, le dragon, le suivi, et les devoirs dans leur dernier état connu ;
- l'île des parenthèses, qui se joue dans la page des exercices.

**Toujours en ligne :** la connexion, la page du parent, l'aperçu de l'écran d'un enfant, et tout
ce qui passe par l'API (le serveur reste la seule vérité).

**Ce que cela entraîne :**
- une seule copie couvre tout le site, mais elle ne répond que pour ses fichiers et pour les trois
  pages de jeu (§ 5.3). La page du parent, la connexion et l'API ne sont jamais gardées : la règle
  du 08/12 (rien d'un enfant ne reste dans le cache d'un appareil partagé) tient toujours ;
- deux retouches, pour que rien de ce qui est joué hors ligne ne se perde : « Ma séance » ouverte
  sans réseau (§ 5.7) et la page des exercices au retour du réseau (§ 5.8) ;
- un poids à peine plus lourd : 44 fichiers de plus, 227 Ko à télécharger.

### D2. Qui reçoit la copie : les appareils rattachés à un enfant — validée le 15/12

La copie n'est préparée que sur un appareil **rattaché** à un enfant (il a répondu « oui » à « Cet
appareil est-il à toi ? »). « Ce n'est pas mon appareil » l'efface. Un parent, ou un appareil non
rattaché, garde le jeu en ligne seulement. Pour essayer, Jérôme utilise le compte `test`.

**Pourquoi :** l'identité hors ligne y est déjà réglée (les faits portent le nom du propriétaire) ;
10 Mo ne se téléchargent pas sur chaque PC où quelqu'un ouvre le jeu une fois.

**Élargie le 20/12/2026** (brief de claude.ai, « rendre l'appli installable partout » ;
`journal/2026-12-20-installable-et-synchro.md`). Jérôme, sur son téléphone, compte parent :
« installation pas possible ». Sans copie, pas de service worker, et le navigateur n'installe pas.
Depuis, **la copie se prépare sur tout appareil où le site sert le jeu** (une page sous
`/jeu-physique/`), rattaché ou non, compte parent compris ; « Ce n'est pas mon appareil » détache
l'appareil, mais ne l'efface plus. Le rattachement ne règle plus que la donnée (les faits sans nom ne
partent que chez le propriétaire, la séance et la page des exercices hors ligne), sans changement.
L'APK et `vite preview` n'inscrivent toujours rien. Conséquence de D3 : hors ligne, le jeu et la page
des exercices s'ouvrent désormais depuis la copie sur tout appareil qui l'a, sans mot de passe ; sur
un appareil non rattaché, la page des exercices montre le dernier compte vu (§ 5.8). Le service
worker d'arrêt reste le moyen de tout retirer.

### D3. Hors ligne, le jeu installé s'ouvre sans mot de passe — validée le 15/12

La session s'éteint toujours après une heure sans activité, et **en ligne rien ne change** : le jeu
installé demande d'abord la page au serveur, qui renvoie vers la connexion si la session est
éteinte. **Hors ligne, sur un appareil rattaché, le jeu et les exercices s'ouvrent sans mot de
passe**, avec seulement ce qui est déjà sur l'appareil. C'est une exception, acceptée par Jérôme, à
sa règle d'une heure. Écartés : un code local (il s'oublie et ne protège rien de plus) ; une limite
de N heures (elle casse les trajets et les vacances).

### D4. La mise à jour au prochain lancement — validée le 15/12, sans le bouton depuis le 16/12

La nouvelle version se télécharge en arrière-plan quand l'appareil est connecté : seuls les
fichiers changés, en général 1 à 2 Mo (Giac, 6,5 Mo, ne se retélécharge pas). Elle s'ouvre au
lancement suivant, jamais au milieu d'une étape. Sur la carte, une ligne l'annonce, avec « Ouvrir
la nouvelle version ». En bas de la liste : « Version du jeu : 15/12, 54552c7 ».

**Décidé par Jérôme le 16/12 : on se passe du bouton** (« on s'en passe du bouton D4 »). Il ne sera
pas fait ; la ligne reste (« Une nouvelle version du jeu est prête : elle s'ouvrira au prochain
lancement. »), et fermer l'appli puis la rouvrir suffit. Ce qui avait été relevé :

**Pas fait en H3 (relevé à la relecture de H3) :** la ligne est là, le bouton
« Ouvrir la nouvelle version » non. Ouvrir la nouvelle version quand une autre page reste ouverte
(la page des exercices dans un autre onglet) mêlerait deux versions dans cette page, ou la
rechargerait au milieu d'un exercice. Proposé par Claude Code : s'en passer (fermer l'appli et la
rouvrir suffit, et la phrase le dit), ou le faire en H2, en rechargeant toutes les pages du jeu
d'un coup, seulement quand aucune n'est au milieu d'une étape.

### D5. Une copie d'un bloc, et l'état affiché — validée le 15/12

Tant que tous les fichiers ne sont pas arrivés, la copie n'existe pas ; elle se reprend à la visite
suivante. L'état est affiché (« Préparation… 40 % », « Prêt à jouer sans réseau »). Le tout premier
lancement demande le réseau : se connecter, rattacher l'appareil, attendre « Prêt ».

**Le poids :** 255 fichiers, environ **10 Mo à télécharger** (27 Mo bruts ; le serveur compresse),
dont 6,5 Mo pour Giac et 0,2 Mo pour les exercices. Une fois, puis 1 à 2 Mo par mise à jour.

### D6. Le nom « Archipel-science » et une icône — validée le 15/12

Le nom « Archipel-science » (court : « Archipel »), une île sur la mer aux couleurs du jeu, en deux
tailles et une version découpable pour Android. L'onglet du navigateur, qui dit aujourd'hui « Jeu
de physique », prend le même nom. **Reste à dire :** qui dessine l'icône (Claude Code en SVG, ou
l'agent Blender). **Dit le 15/12** : Claude Code, en SVG, inspirée de l'île de Númenor ; deux
variantes montrées, **Jérôme choisit la B** (l'île en étoile et l'étoile qui guide). Elle entre avec
H2.

---

## 4. Ce qui existe déjà et qu'on garde

| Déjà là | Où | Ce que ça donne hors ligne |
|---|---|---|
| Le journal de faits du jeu, déposé et reçu dans les deux sens (chantier 3) | `jeu-physique/src/lib/depot.js` | sans réseau : « injoignable », les faits attendent, au nom du dernier joueur connu ; session éteinte : « personne », les faits entrent chez le propriétaire de l'appareil à sa prochaine connexion |
| « Ma séance » garde ses réponses quand l'hôte cesse de répondre en cours de séance | `jeu-physique/src/seance/chez-l-hote.js` (« en attente ») | les réponses attendent, puis partent ; **mais pas si la séance s'ouvre déjà sans réseau** (§ 5.7) |
| La page des exercices écrit d'abord sur l'appareil, puis au serveur | `olympiade/client/js/stockage.js` | une copie locale par compte ; un envoi raté attend, et repart au retour du réseau (événement `online`) ; deux copies qui ont divergé sont réunies |
| Hors ligne, la page des exercices reprend le dernier compte vu sur l'appareil | `olympiade/client/js/interface.js` (`algebre.dernierCompte`) | elle s'ouvre sur la progression de l'enfant |
| Les devoirs gardés sur l'appareil | `interface.js`, `chargerDevoirs` | hors ligne : leur dernier état connu |
| Le jeu se sert depuis n'importe quel dossier ; aucun appel extérieur | `vite.config.js` (`base: "./"`), `src/lib/giac.js`, `src/clavier/mathlive.js` | la copie marche telle quelle |
| La session, la garde, `no-store` sur l'API | `olympiade/serveur.js` | inchangés |

## 5. Comment c'est fait

### 5.1 Les pièces

```
jeu-physique/
  hors-ligne/sw.js                 le service worker, écrit à la main (classique, sans module)
  outils/hors-ligne/fabriquer.mjs  après « vite build » : la liste des fichiers et leurs
                                   empreintes, glissée dans dist/sw.js
  src/hors-ligne/regles.js         la logique pure : que faire d'une requête, quels fichiers
                                   retélécharger, quelle phrase afficher (essayée sous Vitest)
  src/hors-ligne/hors-ligne.svelte.js  la partie vivante : inscrire ou effacer le service worker,
                                   suivre la préparation, « Installer », le stockage persistant
  public/manifest.webmanifest      le nom, l'icône, l'adresse de départ, la portée « / »
  public/icones/                   192 et 512 pixels, et la version découpable
olympiade/serveur.js               deux ajouts (§ 5.5)
```

`npm run build` devient `vite build && node outils/hors-ligne/fabriquer.mjs` : la mise en ligne et
la CI gardent la même commande.

### 5.2 La liste

Au build, `fabriquer.mjs` dresse la liste de ce que l'appareil doit garder, chaque fichier avec
l'empreinte de son contenu :
- tous les fichiers de `jeu-physique/dist/` (sauf `sw.js`), sous `/jeu-physique/` ;
- la page des exercices : `/exercices` (le fichier `olympiade/client/index.html`), `/style.css`,
  `/js/*.js`, `/donnees/*.js` ;
- les modules de `commun/` que le serveur sert (`/commun/*.js`, sans les essais).

Elle l'écrit dans `dist/sw.js`, avec une empreinte de version : le navigateur voit une nouvelle
version dès qu'un fichier a changé.

**Une conséquence pour la mise en ligne. Précisé à la relecture de H1 (15/12) : la version d'avant
de ce paragraphe se trompait.** Les fichiers des exercices sont servis par le conteneur, ceux du jeu
par le dossier `dist/`, mais **leur liste et leurs empreintes sont dans `dist/sw.js`**, que seul le
build du jeu refait. Aujourd'hui, quand seule l'appli change, on reconstruit le conteneur sans
recompiler le jeu : avec la route A, ce n'est plus possible. Sans le build du jeu, `sw.js` ne change
pas, le navigateur ne voit aucune nouvelle version, et les appareils rattachés gardent l'ancienne page
des exercices et ses modules, **en ligne comme hors ligne, sans limite** ; un appareil nouveau ne
finit jamais sa préparation (les empreintes ne correspondent plus). D'où la règle :
- **quand `olympiade/client/` ou `commun/` change, on fait les deux, dans cet ordre** : le build du
  jeu (`npm run build` dans `jeu-physique/`), puis le conteneur (`sudo docker compose up --build -d`
  dans `olympiade/`) ;
- **le serveur vérifie l'accord à son démarrage** (`olympiade/outils/copie-du-jeu.js`) : il compare
  les empreintes de `dist/sw.js` aux fichiers qu'il sert, et écrit dans son journal « Copie hors
  ligne : le jeu et l'appli s'accordent (43 fichiers de l'appli). », ou bien « COPIE HORS LIGNE EN
  RETARD… » avec les fichiers en écart. Après une mise en ligne, on lit cette ligne
  (`sudo docker compose logs` dans `olympiade/`).

Entre les deux étapes, l'écart est sans danger : les appareils gardent leur copie entière, et la
nouvelle s'installe une fois les deux faites.

### 5.3 Ce que répond le service worker

Il couvre tout le site (portée « / »), mais ne répond que pour ce qu'il connaît. Pour tout le reste,
il laisse faire le navigateur, comme s'il n'existait pas.

| Requête | Réponse |
|---|---|
| Un fichier de la liste (JS, CSS, Giac, images, polices, modules communs) | la copie, sans réseau |
| La page du jeu (`/jeu-physique/…`) | **le réseau d'abord**, 4 secondes au plus (une redirection vers la connexion est suivie) ; sans réponse : la page gardée |
| La page des exercices (`/exercices…`, `?geste=…` compris) | même règle, avec la page des exercices gardée |
| L'accueil `/?geste=…` (la porte d'une étape des parenthèses) | le réseau d'abord ; sans réponse : vers `/exercices?geste=…`, comme le fait le serveur |
| L'accueil `/` | le réseau d'abord ; sans réponse : vers le jeu, comme le fait le serveur pour un élève |
| `HEAD /jeu-physique/` (la page des exercices vérifie que le jeu existe, pour son onglet « Jeu de sciences ») | sans réseau : « oui » si la copie est prête |
| **Tout le reste** : `/api/…`, `/connexion`, `/parent`, `/apercu/…` | **le service worker n'intervient pas** |

La dernière ligne est une règle de sécurité, vérifiée par un essai : la copie ne contient jamais une
réponse de l'API, la page du parent, l'aperçu ni la connexion.

**Précisé pendant H1 (15/12).** Deux règles s'ajoutent pour les pages :
- **une page reçue du réseau, différente de celle de la copie**, est remplacée par celle de la copie.
  C'est qu'une nouvelle version est en ligne, pas encore installée ici. Les fichiers de la page des
  exercices ont des adresses fixes (`/js/interface.js`) : une page neuve avec des modules anciens de
  la copie se mélangerait. La session a quand même été vérifiée par le serveur (D3), et la nouvelle
  version s'ouvre au lancement suivant (D4) ;
- **une erreur du serveur** (500 et plus : ce que rend le relais quand l'appli redémarre) vaut une
  absence de réseau : l'enfant a la copie, pas une page d'erreur.

**Précisé à la relecture de H1 (15/12).** Trois règles encore :
- **un fichier de la liste ouvert comme une page** (`/jeu-physique/index.html`,
  `/jeu-physique/imprimer-les-cartes.html`) suit la règle des pages : le réseau d'abord. En ligne,
  sans session, il mène donc à la connexion (D3) ; avant, il s'ouvrait depuis la copie ;
- **les fichiers de la liste ne sont servis par la copie qu'aux pages de jeu** : le jeu
  (`/jeu-physique/…`) et la page des exercices (`/exercices`). La page du parent, la connexion,
  l'aperçu et `/exercices/` (avec la barre finale), qui viennent du réseau, chargent aussi
  `/style.css`, `/js/…` ou `/commun/…` : ils les reçoivent du réseau, sinon une page neuve tournerait
  avec des modules anciens. Une demande dont la page est inconnue (fermée entre-temps) reçoit la
  copie ;
- **un corps de page coupé en route** (ou qui tarde plus de 4 secondes) : la page de la copie.

### 5.4 Préparer et mettre à jour

- **Préparer** : le service worker télécharge tous les fichiers de la liste dans une copie neuve. Il
  **vérifie l'empreinte de chacun** : si la session s'éteint pendant la préparation, le serveur
  renverrait la page de connexion à la place d'un fichier, et cette page ne doit jamais entrer dans
  la copie. S'il manque un fichier, ou si une empreinte ne correspond pas, il abandonne et recommence
  à la visite suivante. Il annonce l'avancement à la page (« 40 % »).
- **Mettre à jour** : la nouvelle copie reprend de l'ancienne les fichiers dont l'empreinte n'a pas
  changé, et ne télécharge que les autres. Elle attend que l'appli soit fermée, puis remplace
  l'ancienne, qui est effacée.
- **Session éteinte** : la vérification de `sw.js` est alors renvoyée vers la connexion, et le
  navigateur la refuse. L'appareil garde sa version et se met à jour à la connexion suivante.

**Précisé à la relecture de H1 (15/12).** Une copie installée peut disparaître sans que le navigateur
réinstalle quoi que ce soit : « Ce n'est pas mon appareil » puis « C'est mon appareil » dans la même
page (le navigateur reprend alors l'inscription qui se défaisait), ou une version qui se met en service
pendant qu'une plus neuve se prépare (elle effaçait la copie en cours). Dans les deux cas, le jeu
disait « Prêt » sur une copie vide. Donc :
- **la page demande au service worker en service si sa copie est complète** (le message
  « état ? ») ; il compte ses fichiers, répond « prête » ou « incomplète », et **refait aussitôt une
  copie incomplète**, en ne téléchargeant que ce qui manque ;
- **une version qui se met en service n'efface pas les autres copies pendant qu'une autre version
  s'installe ou attend** : la suivante fera le ménage en se mettant en service ;
- une préparation reprise d'une copie plus ancienne **recalcule l'empreinte** de chaque fichier repris :
  un script de la page pourrait réécrire une entrée de la copie, en-tête compris.

### 5.5 Les deux ajouts au serveur

- **La portée.** Le service worker vit dans le jeu (`/jeu-physique/sw.js`), mais il doit couvrir
  aussi `/exercices` et `/`. Le serveur l'y autorise par un en-tête, `Service-Worker-Allowed: /`, posé
  sur ce seul fichier. Le fichier reste derrière la garde.
- **Le manifeste et les icônes, sans connexion.** Les navigateurs vont chercher le manifeste **sans
  cookie** ; derrière la garde, ils tomberaient sur la page de connexion et l'installation
  échouerait. Le serveur sert donc, avant la garde, `/jeu-physique/manifest.webmanifest` et
  `/jeu-physique/icones/*` : un nom et trois images. Le reste du jeu et des exercices reste derrière
  la garde.
  *Le 20/12/2026, décision de Jérôme : la page du parent nomme aussi ce manifeste (il l'annonçait
  déjà dans le jeu et la page des exercices). Le parent installe l'appli depuis sa page ; c'est la
  même appli (« / » pour identité et pour adresse de départ). Chrome la juge installable même avant
  qu'un service worker n'existe sur l'appareil (`essais/installable_partout.py`). La page du parent
  reste hors de la copie (`/parent`, adresse interdite).*

Des essais de l'appli le vérifient : l'en-tête est sur `sw.js` et nulle part ailleurs ; le manifeste
et les icônes sont servis sans connexion, et aucun autre fichier.

### 5.6 Ce que le jeu affiche

En bas de la liste du jeu, sous la phrase du dépôt :

| État | Phrase |
|---|---|
| appareil non rattaché | rien |
| préparation | « Préparation pour jouer sans réseau : 40 %. » |
| prêt (**précisé à la relecture de H1** : sur la seule réponse du service worker, qui a compté sa copie, § 5.4) | « Prêt à jouer sans réseau. » (+ « Installer le jeu sur cet appareil » si possible) |
| échec, mémoire pleine | « Cet appareil n'a pas pu garder le jeu pour jouer sans réseau : sa mémoire est pleine. » |
| échec, session éteinte pendant la préparation | « La préparation pour jouer sans réseau reprendra à ta prochaine connexion. » |
| échec, autre (réseau coupé, version du serveur différente) | « La préparation pour jouer sans réseau s'est arrêtée : elle reprendra à ta prochaine visite. » |
| nouvelle version prête | sur la carte : « Une nouvelle version du jeu est prête : elle s'ouvrira au prochain lancement. » |
| toujours | « Version du jeu : 15/12, 54552c7 » |

À côté de « Personne n'est connecté… », qui existe déjà : le bouton « Me connecter » quand le réseau
est là. Le jeu relance aussi le dépôt quand le navigateur annonce le retour du réseau (événement
`online`), sans attendre la fin d'une étape.

**Précisé pendant H3 :** « Me connecter » vérifie d'abord que le serveur répond (§ 5.9). Au retour du
réseau, sur la carte, le jeu fait tout (qui joue, déposer, recevoir) ; au milieu d'une étape, il
dépose sans rien recevoir, pour ne rien changer sous les yeux de l'enfant. Après un dépôt réussi
d'un élève, il envoie aussi les réponses de « Ma séance » qui attendent (§ 5.7). La classe de l'élève,
quand l'hôte la donne, est retenue sur l'appareil (`algebre.classe.<compte>`, `commun/appareil.js`) :
la page des exercices et le jeu la reprennent hors ligne.

### 5.7 « Ma séance » ouverte sans réseau

**Aujourd'hui**, si l'hôte ne répond pas à l'ouverture de la séance, on ne sait pas qui joue : les
réponses attendent **en mémoire seulement**, et partent dès que l'hôte nomme un élève. Si l'appli
est fermée avant, elles sont perdues. Dans le train, c'est le cas ordinaire.

**Proposé**, sur un appareil rattaché seulement :
- la séance tient le joueur pour **le propriétaire de l'appareil**, la règle que suit déjà le
  journal du jeu (« une panne ne dit pas que le joueur est parti ») ;
- ses réponses sont écrites dans le carnet du navigateur **à son nom**, comme celles qui attendent
  déjà (état « en attente ») ; elles partent à sa prochaine connexion. Si un autre enfant se
  connecte d'abord, elles attendent ;
- pour choisir ses questions, la séance lit la copie locale de la progression que garde la page des
  exercices (`algebre.progression.<compte>`, sur le même site) ; à défaut, une progression neuve ;
- la règle des effacements ne change pas : une réponse plus ancienne qu'une réinitialisation du
  parent n'est pas envoyée.

**Précisé pendant H3 :**
- **personne de connecté, en ligne,** suit la même règle (l'état « au propriétaire ») ; l'écran dit :
  « Personne n'est connecté. Cet appareil est celui de zoe : tes réponses sont gardées ici, et
  partiront à sa prochaine connexion. » Sans réseau : « Pas de réseau : tes réponses sont gardées sur
  cet appareil, au nom de zoe. Elles partiront au retour du réseau. » ;
- **le jeu les envoie de lui-même** au retour du réseau, après un dépôt réussi : il n'attend pas que
  l'enfant rouvre la séance ;
- **le compte connu pendant la visite passe avant le propriétaire** (relecture de H3) : si Saül (ou le
  parent) était connecté sur l'appareil de Côme et que le réseau tombe pendant sa visite, la séance
  reste la sienne (au nom de Saül ; rien d'enregistré pour un parent). C'est la règle du journal du
  jeu, « une panne ne dit pas que le joueur est parti ». Le propriétaire ne vaut que si le jeu ne
  sait rien de la visite (lancé sans réseau), ou si l'hôte dit que personne n'est connecté ;
- **les exercices faits sans réseau partent d'abord** (trouvé au banc) : tant que la page des
  exercices a, pour ce compte, une copie qui n'est pas encore partie (sa marque,
  `algebre.envoiEnAttente.<compte>`, une par compte depuis la relecture), la séance n'écrit pas au
  serveur. Sinon la version du serveur deviendrait la plus récente, et la page
  des exercices, en la reprenant, perdrait ce qui n'est pas une réponse (le nom donné à l'application,
  celui de la créature, les défis). L'écran le dit : « Des exercices faits sans réseau attendent d'être
  envoyés : ouvre d'abord la page des exercices. Tes réponses de la séance sont gardées sur cet
  appareil, et partiront ensuite. »

### 5.8 La page des exercices hors ligne

Elle marche déjà presque seule (§ 4). Trois retouches :
- **sa classe** : hors ligne, elle ne la connaît pas, et montre alors tous les onglets (la chute
  libre à un élève de 4e, alors que Jérôme l'a écartée pour la 4e le 16/11). Elle retient la
  dernière classe vue, comme elle retient le dernier compte ;
- **au retour du réseau, session éteinte** : aujourd'hui, la page part aussitôt vers la connexion, au
  milieu d'un exercice. Rien n'est perdu (la copie locale est poussée après la connexion), mais
  l'enfant perd son exercice. À la place, un bandeau : « Ta session est terminée : tes réponses
  restent sur cet appareil », et le bouton « Me connecter » ;
- **le dernier compte** : sur un appareil rattaché, si aucun compte n'a encore été vu par la page
  des exercices, elle prend le propriétaire de l'appareil.

**Précisé pendant H3 :**
- **le propriétaire d'abord**, même si la page a déjà vu un autre compte : le dernier compte vu peut
  être un frère, une sœur ou le parent. C'est la règle du journal du jeu ; le dernier compte ne sert
  que sur un appareil non rattaché ;
- **« Me connecter »** mène à `/connexion?suite=/exercices` : après la connexion, l'élève revient aux
  exercices (seule valeur acceptée ; sans elle, il va au jeu, comme avant) ;
- **la copie locale part à la prochaine ouverture de la page des exercices** (ou au prochain exercice
  fait, en ligne), comme avant H3. Et, trouvé au banc : si le serveur n'a encore rien pour ce compte
  (`{}`), la copie locale part au chargement ; jamais par-dessus une progression illisible ou d'une
  version inconnue ;
- **la marque d'attente est par compte** (relecture de H3) : `algebre.envoiEnAttente.<compte>`,
  posée par tout envoi qui n'a pas abouti (pas de réseau, panne, session éteinte, autre compte,
  conflit), effacée seulement par un envoi réussi de ce compte, ou au chargement quand le serveur a
  déjà tout. L'ancienne marque, commune à l'appareil, devient celle du premier compte qui ouvre la
  page. Avant, l'envoi réussi d'un frère effaçait la marque de Côme, et une session éteinte n'en
  posait pas : « Ma séance » écrivait alors avant la copie, et un défi fait sans réseau se perdait ;
- **« Se déconnecter » n'efface jamais ce qui attend** (relecture de H3) : la session déjà éteinte, il
  mène à la connexion (`?suite=/exercices`) sans rien effacer ; la session ouverte, il envoie d'abord
  ce qui attend, et ce qui n'a pas pu partir reste sur l'appareil, sous la clé du compte : « Tes
  réponses n'ont pas encore pu partir : elles restent sur cet appareil, et partiront à ta prochaine
  connexion. » Avant la correction, la session éteinte, il effaçait la copie (des réponses perdues) ;
- **le bandeau s'en va** dès qu'un envoi est de nouveau accepté (une connexion faite dans un autre
  onglet).

### 5.9 Les sorties

Hors ligne, les pages de la connexion, du parent et de l'aperçu ne s'ouvrent pas : les boutons qui y
mènent (« Me connecter », « Se déconnecter », le lien vers la page du parent) vérifient d'abord que
le serveur répond (2 secondes), et sinon le disent : « Pas de réseau pour l'instant. »

**Précisé pendant H3 :** `commun/sortie.js` (`leServeurRepond`) : `GET /api/compte`, sans cache ; une
réponse, même 401, dit oui ; une panne, un délai dépassé, une réponse de 500 et plus disent non (la
règle du service worker). `statutDuServeur` rend aussi le statut : « Se déconnecter » distingue une
session ouverte d'une session éteinte (§ 5.8). « Se déconnecter » sans réseau n'efface rien. Le lien
« Page parent » de la page des exercices (affiché à un parent, en ligne) vérifie aussi, depuis la
relecture : le réseau peut tomber après l'ouverture de la page.

### 5.10 Le stockage persistant

Sur un appareil rattaché, le jeu demande au navigateur de ne pas effacer ses données quand la place
manque (`navigator.storage.persist()`). Chrome l'accorde en général à une appli installée. Cela
protège la copie et, surtout, ce qui attend d'être envoyé : le journal du jeu, les réponses de « Ma
séance », la progression des exercices.

### 5.11 Le bouton d'arrêt

Un service worker défaillant peut bloquer un appareil sur une version cassée, et celui-ci couvre
tout le site. Un `sw.js` d'arrêt est prêt dès la première tranche : mis en ligne à la place de
l'autre (`npm run hors-ligne:arret`, après le build), il efface la copie et se désinscrit. **Révisé
pendant H1 (15/12) : il ne recharge pas la page.** Elle réinscrirait le service worker du site à chaque
chargement, et il la rechargerait sans fin. La page suivante vient du réseau : le site redevient ce
qu'il est aujourd'hui. Essayé au banc le 15/12.

**Précisé à la relecture de H1 (15/12).** Une page rattachée réinscrit `./sw.js` à chaque chargement :
le service worker d'arrêt revient donc, actif, sans copie, et le jeu disait « Prêt ». Il répond
maintenant « arrêt » à la question « état ? » (le jeu ne dit rien), et nettoie de nouveau. Il
n'intervient sur aucune requête : tout va au réseau.

**Le retour arrière.** Une fois H1 en ligne, chaque appareil rattaché vérifie `/jeu-physique/sw.js`
à chaque visite, avec la portée « / ». Revenir à une version d'avant la route A en remettant un ancien
`dist/` (sans `sw.js`) ou un ancien conteneur (sans l'en-tête `Service-Worker-Allowed`) fait échouer
cette vérification : les appareils **restent sur leur copie, sans limite**, et le service worker
d'arrêt ne peut plus les atteindre. La procédure est donc :
1. d'abord le service worker d'arrêt, avec le conteneur actuel : `npm run hors-ligne:arret` dans
   `jeu-physique/` ;
2. puis l'ancienne version, mais **en gardant `dist/sw.js` (celui d'arrêt) et l'en-tête du serveur**
   tant que des appareils rattachés peuvent revenir : l'ancien jeu se recompile, on y recopie
   `jeu-physique/hors-ligne/sw-arret.js` sous `dist/sw.js`, et l'ancien conteneur reçoit la ligne de
   `serveur.js` qui pose l'en-tête (ou l'on garde le conteneur actuel).

### 5.12 Dans l'APK et en développement

Sans adresse de retour (l'APK, le jeu ouvert seul) ou en développement (`vite`), le jeu n'inscrit
aucun service worker. L'APK reste comme elle est.

## 6. Ce qui ne change pas

- Le serveur, sauf les deux ajouts du § 5.5 : l'API, la garde, la session d'une heure, `no-store`, le
  format des faits (`commun/journal.js`).
- Le journal du jeu, le dépôt, ses trois règles et ses limites (`REGISTRE-ET-JOURNAL.md`, § 3).
- La progression des exercices, ses précautions (base, compte, conflits, réunion des réponses).
- La page du parent : elle voit ce qui a été déposé, comme aujourd'hui. Un fait joué hors ligne porte
  l'heure de l'appareil ; le serveur garde aussi l'heure de réception.

## 7. Sécurité et vie privée

- La copie ne contient que des fichiers de code et d'images, les mêmes pour tous : aucune donnée
  d'un enfant.
- Les données de l'enfant restent où elles sont aujourd'hui : le carnet de l'appareil et le serveur.
- Le service worker n'intervient jamais sur l'API, la connexion, la page du parent ni l'aperçu.
- Une copie n'existe que sur un appareil rattaché, et « Ce n'est pas mon appareil » l'efface.
  **Plus vrai depuis le 20/12/2026** (D2 élargie) : sur tout appareil où le site sert le jeu.
- Le manifeste et les icônes sont les seuls fichiers servis sans connexion.

## 8. Les essais

- **Sous Vitest**, la logique pure : la liste (tous les fichiers voulus, aucune adresse de l'API, de
  la connexion, du parent ni de l'aperçu ; empreintes stables), la réponse à chaque sorte de
  requête, les fichiers à retélécharger d'une version à l'autre, les phrases ; « Ma séance » sans
  réseau au nom du propriétaire.
- **Sur l'appli**, sous `node --test` : l'en-tête de portée, le manifeste et les icônes sans
  connexion ; la classe retenue ; le bandeau de session terminée.
- **Au banc**, dans Chromium : un vrai serveur de l'appli sur des données jetables, un élève d'essai,
  comme pour la planche le 15/12. Le scénario :
  1. connexion, rattachement, attente de « Prêt » ;
  2. coupure du réseau, rechargement : le jeu s'ouvre ;
  3. une étape jouée, une série de « Ma séance », puis « ← Exercices » : des exercices faits, une
     étape des parenthèses jouée et revenue au jeu ;
  4. retour du réseau, session ouverte : les faits dans `journal/<élève>.jsonl`, les réponses dans
     `progression/<élève>.json` ;
  5. même chose avec la session éteinte : « Me connecter », puis tout part ;
  6. une nouvelle version : elle attend, puis s'ouvre au lancement suivant ;
  7. le bouton d'arrêt : le site redevient ordinaire.
- **Sur le téléphone de Jérôme** (Android, Chrome), avec le compte `test` : installer, passer en mode
  avion, jouer au jeu et aux exercices, revenir.

## 9. Le découpage proposé

| Tranche | Contenu | Visible en ligne ? |
|---|---|---|
| H1 | la liste (jeu et exercices), le service worker, la portée (l'en-tête du serveur, conteneur à reconstruire), la copie d'un bloc vérifiée, l'état affiché, la version, le bouton d'arrêt, sur les appareils rattachés ; essais Vitest, appli, banc (étapes 1, 2, 4, 6, 7) | oui : « Prêt à jouer sans réseau » ; jeu et exercices hors ligne dans le navigateur |
| H2 | le manifeste et les icônes sans connexion (conteneur), « Installer », le stockage persistant | oui : l'icône sur l'écran |
| H3 | rien ne se perd : « Ma séance » sans réseau (§ 5.7), la page des exercices (§ 5.8), « Me connecter », les sorties, le dépôt relancé à `online`, la nouvelle version annoncée ; banc (étapes 3 et 5) — **faite le 15/12** (registre `../plans/2026-12-15-route-a-h3-registre-execution.md`) | oui |
| H4 | l'essai sur le téléphone de Jérôme, puis la mise en ligne finale | — |

**Entre H1 et H3**, deux limites à connaître : une séance de « Ma séance » ouverte sans réseau ne garde
pas ses réponses (c'est le cas d'aujourd'hui) ; et, trouvé au banc de H1, la page des exercices ouverte
sans réseau sur un appareil où elle n'a encore vu aucun compte se met au nom « inconnu », et ce qui s'y
fait n'est envoyé à personne (§ 5.8, troisième point). H3 les règle. Si Jérôme préfère, H3 passe avant
H2. **Décidé par Jérôme le 15/12 : H3 avant H2.** **Recommandé après H1 : ne pas mettre H1 en ligne seule ; H3 ensuite, et les deux en ligne
ensemble.**

Chaque tranche est essayée au banc, puis montrée à Jérôme par le tunnel avant toute mise en ligne.

## 10. Ce qui a été écarté

- **Le jeu seul** (la première proposition de D1). **Pourquoi :** écarté par Jérôme le 15/12 : ses
  enfants doivent pouvoir jouer à tout sans réseau.
- **Deux service workers**, un pour le jeu, un pour les exercices. **Pourquoi :** deux copies à
  préparer et à mettre à jour, deux états à afficher, pour une même appli aux yeux de l'enfant. Un
  seul, qui ne répond que pour ce qu'il connaît, est plus simple à vérifier.
- **Une bibliothèque toute faite (Workbox, vite-plugin-pwa).** **Pourquoi :** deux outils de plus
  pour un besoin étroit (une liste, une copie, quelques règles), et un service worker fabriqué
  qu'on lit et qu'on essaie mal. Elle reste la solution de repli ; elle s'inscrirait alors dans
  `OUTILS.md`.
- **Garder seulement l'essentiel, et Giac à la première utilisation.** **Pourquoi :** un jeu à moitié
  disponible surprend au pire moment. Tout ou rien, et c'est affiché.
- **La copie d'abord, même en ligne.** **Pourquoi :** elle contournerait la connexion en ligne, et la
  règle d'une heure.
- **Garder la page du parent ou l'aperçu.** **Pourquoi :** ce ne sont pas des jeux, et rien d'un
  enfant ne doit rester dans le cache d'un appareil.
- **Un code local pour ouvrir le jeu hors ligne.** Voir D3.

## 11. Limites connues

- **Le premier lancement demande le réseau** et environ 10 Mo.
- **Les devoirs** se voient hors ligne dans leur dernier état connu ; un devoir donné entre-temps par
  le parent arrive à la connexion suivante.
- **Une réinitialisation faite par le parent** s'applique au serveur ; les réponses données hors
  ligne avant elle ne sont pas envoyées (règle existante).
- **Un appareil hors ligne longtemps** joue une version ancienne ; ce qu'il envoie reste valable (le
  format est commun), mais une étape renommée entre-temps s'affichera sous son ancien nom chez le
  parent.
- **Firefox sur PC** garde la copie, mais ne propose pas d'installer l'appli : le jeu marche alors
  hors ligne dans un onglet. Chrome et Edge l'installent.
- **Un autre enfant sur un appareil rattaché, hors ligne,** joue au nom du propriétaire : c'est la
  limite déjà écrite du chantier 3, qu'on ne règle pas ici. Depuis H3, elle vaut aussi pour « Ma
  séance » et la page des exercices.
- **Effacer les données du site** dans le navigateur efface la copie et tout ce qui attend d'être
  envoyé, comme aujourd'hui.
