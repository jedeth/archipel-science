# La route A : le jeu installable et utilisable hors ligne — conception

**Statut :** proposé par Claude Code le 15/12/2026, **à valider par Jérôme** (les six décisions du § 3).
Rien n'est codé.
**Origine :** l'audit du 15/12 et la décision de Jérôme, « la route A d'abord », sur PC et téléphone
Android, sans iPhone (`journal/2026-12-15-appli-hors-ligne.md`).

---

## 1. En une phrase

Sur l'appareil d'un enfant, le navigateur garde une copie du jeu : l'enfant l'installe comme une
appli, la lance sans réseau, joue, et ce qu'il a fait rejoint son compte la prochaine fois qu'il
est connecté, comme aujourd'hui.

## 2. Ce que verra l'enfant (le parcours proposé)

1. **Chez lui, avec le wifi**, Côme se connecte comme d'habitude et arrive sur le jeu. Le jeu lui a
   déjà demandé « Cet appareil est-il à toi ? » ; il a répondu oui.
2. Le jeu prépare la copie hors ligne, en arrière-plan. En bas de la liste, une ligne le dit :
   « Préparation pour jouer sans réseau : 40 % », puis « **Prêt à jouer sans réseau.** » Le jeu
   propose aussi : « **Installer le jeu sur cet appareil** » (un bouton, si le navigateur le
   permet). Une icône « Archipel-science » apparaît alors sur l'écran du téléphone ou du PC.
3. **Dans le train, sans réseau**, Côme touche l'icône. Le jeu s'ouvre sur sa carte, avec son
   parcours. En bas : « Pas de réseau : ton parcours reste sur cet appareil, le dépôt reprendra tout
   seul » (phrase qui existe déjà). Il joue des étapes, gagne des cartes, fait une série de « Ma
   séance » : tout est gardé sur l'appareil.
4. **De retour chez lui**, le réseau revient :
   - si sa session est encore ouverte (moins d'une heure), le dépôt part tout seul ;
   - sinon, le jeu dit : « Personne n'est connecté. Cet appareil est celui de Côme : ce qui se fait
     ici entrera dans son compte à sa prochaine connexion » (phrase existante), avec un bouton
     neuf, « **Me connecter** ». Après la connexion, le dépôt part.
5. **Quand une nouvelle version est en ligne**, l'appareil la télécharge en arrière-plan la
   prochaine fois qu'il est connecté. Sur la carte, une ligne dit : « Une nouvelle version du jeu
   est prête : elle s'ouvrira au prochain lancement. » Rien ne change au milieu d'une étape.
6. **Ce qui demande toujours le réseau** : la connexion, la page des exercices et l'île des
   parenthèses, la page du parent. Hors ligne, le bouton « ← Exercices » répond « Pas de réseau :
   les exercices s'ouvriront quand le réseau reviendra », au lieu d'une page d'erreur.

## 3. Les six décisions à prendre (proposition de Claude Code pour chacune)

### D1. Le périmètre : le jeu seul

**Proposé :** seul le jeu (`/jeu-physique/`) devient disponible hors ligne. La page des exercices,
l'île des parenthèses, la page du parent et la connexion restent en ligne.

**Pourquoi :**
- le jeu est ce que l'enfant emporte ;
- la page du parent ne doit jamais être gardée sur un appareil (la règle du 08/12 : rien d'un
  enfant ne reste dans le cache d'un appareil partagé) ;
- la page des exercices est une autre appli, servie à la racine du site. La rendre hors ligne
  demanderait une copie qui couvre tout le site, y compris la page du parent et l'API. Ce serait
  une deuxième tranche, à décider plus tard.

### D2. Qui reçoit la copie : les appareils rattachés à un enfant

**Proposé :** la copie hors ligne n'est préparée que sur un appareil **rattaché** à un enfant (il a
répondu « oui » à « Cet appareil est-il à toi ? »). « Ce n'est pas mon appareil » efface la copie.
Un parent, ou un appareil non rattaché, garde le jeu en ligne seulement.

**Pourquoi :**
- l'identité hors ligne est déjà réglée sur un appareil rattaché : ses faits portent le nom de son
  propriétaire (règle du chantier 3) ;
- 10 Mo ne se téléchargent pas sur chaque PC où quelqu'un ouvre le jeu une fois (le parent qui
  regarde la planche, par exemple) ;
- pour essayer, Jérôme utilise le compte `test`, qui est un compte d'élève.

**Autre possibilité :** préparer la copie partout où le jeu est ouvert depuis l'appli. C'est plus
simple, mais tout appareil télécharge 10 Mo.

### D3. La règle d'une heure et le jeu hors ligne

Aujourd'hui, la session s'éteint après **une heure sans activité**, sur ta demande : « une adresse
restée dans le navigateur ne rouvre pas le jeu le lendemain sans mot de passe ». Hors ligne, le
serveur ne peut pas vérifier un mot de passe.

**Proposé :**
- **en ligne, rien ne change** : le jeu installé demande d'abord la page au serveur. Si la session
  est éteinte, le serveur renvoie vers la connexion, comme aujourd'hui ;
- **hors ligne, le jeu installé s'ouvre sans mot de passe** sur un appareil rattaché. Il ne montre
  que ce qui est déjà sur l'appareil, le parcours de son propriétaire. Rien du serveur n'est gardé
  dans la copie : ni la progression, ni le journal, ni la page du parent.

**C'est une exception à ta règle d'une heure : à toi de dire si tu l'acceptes.**

**Autres possibilités :**
- un code local à 4 chiffres pour ouvrir le jeu hors ligne : écarté, parce qu'il s'oublie, ne
  protège rien de plus (les données sont déjà sur l'appareil) et complique l'écran ;
- refuser l'ouverture hors ligne au-delà de N heures après la dernière connexion : possible, mais
  cela casse les trajets et les vacances.

### D4. La mise à jour : au prochain lancement

**Proposé :**
- la nouvelle version se télécharge en arrière-plan quand l'appareil est connecté. Seuls les
  fichiers qui ont changé partent : en général 1 à 2 Mo, Giac (6,5 Mo) ne se retélécharge pas ;
- **elle s'ouvre au lancement suivant**, jamais au milieu d'une étape. Sur la carte, une ligne
  l'annonce, avec un bouton « Ouvrir la nouvelle version » ;
- une ligne en bas de la liste dit la version de l'appareil (« Version du jeu : 15/12, 54552c7 ») :
  pour savoir ce qu'a Côme sans lui prendre le téléphone, et pour la page du parent plus tard.

**Pourquoi :** c'est la règle qui existe déjà pour le dépôt : « la carte ne change pas dans son
dos ».

**Autre possibilité :** recharger tout de suite. Écarté : une étape commencée serait perdue.

### D5. Le premier lancement : tout ou rien, et c'est affiché

**Proposé :**
- **la copie se prépare d'un bloc** : tant que tous les fichiers ne sont pas arrivés, la copie
  n'existe pas, et elle se reprend à la visite suivante. Une copie à moitié faite donnerait un jeu
  qui marche dans le train jusqu'au premier atelier qui demande Giac ;
- **l'état est affiché** (« Préparation… 40 % », puis « Prêt à jouer sans réseau ») : l'enfant ou
  le parent sait avant de partir si l'appareil est prêt ;
- **le tout premier lancement demande le réseau** : il faut se connecter, rattacher l'appareil,
  puis attendre « Prêt ». Hors ligne avant ce moment, le navigateur montre sa propre page « pas de
  connexion ».

**Le poids :** 211 fichiers, 27 Mo bruts, **environ 10 Mo à télécharger** (le serveur compresse),
dont 6,5 Mo pour Giac. Une fois, puis 1 à 2 Mo par mise à jour.

### D6. Le nom et l'icône de l'appli installée

**Proposé :** le nom « **Archipel-science** » (court : « Archipel »), et une icône simple dessinée
pour l'occasion (une île sur la mer, aux couleurs du jeu), en deux tailles plus une version
« découpable » pour Android.

**À décider par Jérôme :** le nom, et qui dessine l'icône (Claude Code en SVG, ou l'agent Blender).
L'onglet du navigateur dit aujourd'hui « Jeu de physique » : il prendrait le même nom.

---

## 4. Ce qui existe déjà et qu'on garde

| Déjà là | Où | Ce que ça donne hors ligne |
|---|---|---|
| Le journal de faits, déposé et reçu dans les deux sens (chantier 3) | `src/lib/depot.js`, `depot.svelte.js` | sans réseau : « injoignable », les faits attendent ; session éteinte : « personne », les faits entrent chez le propriétaire de l'appareil à sa prochaine connexion |
| « Ma séance » garde ses réponses quand l'hôte ne répond pas | `src/seance/chez-l-hote.js` (état « en attente ») | les réponses attendent, puis partent |
| Le jeu se sert depuis n'importe quel dossier | `vite.config.js`, `base: "./"` | la copie marche telle quelle |
| Aucun appel extérieur ; Giac, les polices, MathLive embarqués | `src/lib/giac.js`, `src/clavier/mathlive.js` | rien ne manque hors ligne |
| La session, la garde, `no-store` sur l'API | `olympiade/serveur.js` | inchangés |

## 5. Comment c'est fait

### 5.1 Les pièces

```
jeu-physique/
  hors-ligne/sw.js                 le service worker, écrit à la main (classique, sans module)
  outils/hors-ligne/fabriquer.mjs  après « vite build » : la liste des fichiers de dist/ et leurs
                                   empreintes, glissée dans dist/sw.js
  src/hors-ligne/regles.js         la logique pure : que faire d'une requête, quels fichiers
                                   retélécharger, quelle phrase afficher (essayée sous Vitest)
  src/hors-ligne/hors-ligne.svelte.js  la partie vivante : inscrire ou effacer le service worker,
                                   suivre la préparation, le bouton « Installer », le stockage
                                   persistant
  public/manifest.webmanifest      le nom, l'icône, l'adresse de départ
  public/icones/                   192 et 512 pixels, et la version découpable
```

`npm run build` devient `vite build && node outils/hors-ligne/fabriquer.mjs` : la mise en ligne et
la CI ne changent pas de commande.

### 5.2 La liste

Au build, `fabriquer.mjs` parcourt `dist/` et écrit dans `dist/sw.js` la liste de tous les fichiers
(sauf `sw.js` lui-même), chacun avec l'empreinte de son contenu, et une empreinte de version.
Comme `sw.js` change à chaque version qui change un fichier, le navigateur voit la nouvelle version
tout seul.

### 5.3 Ce que répond le service worker

Il ne contrôle que les pages de `/jeu-physique/`, mais il voit toutes leurs requêtes, celles de
l'API comprises.

| Requête | Réponse |
|---|---|
| Un fichier de la liste (JS, CSS, Giac, images, polices) | la copie, sans réseau ; elle est juste, puisque l'empreinte l'a vérifiée |
| La page du jeu (`/jeu-physique/`, `?retour=…` ou non) | **le réseau d'abord**, 4 secondes au plus ; une redirection vers la connexion est suivie (session éteinte, en ligne) ; sans réponse : la page gardée |
| **Tout le reste** (`/api/…`, `/connexion`, `/exercices`…) | le réseau, sans rien garder ni rien inventer |

La dernière ligne est une règle de sécurité : la copie ne contient jamais une réponse de l'API.

### 5.4 Préparer et mettre à jour

- **Préparer** : le service worker télécharge tous les fichiers de la liste dans une copie neuve.
  S'il en manque un, il abandonne et recommence à la visite suivante. Il annonce l'avancement à la
  page (« 40 % »).
- **Mettre à jour** : la nouvelle copie reprend de l'ancienne les fichiers dont l'empreinte n'a pas
  changé, et ne télécharge que les autres. Elle attend que l'appli soit fermée, puis remplace
  l'ancienne, qui est effacée.
- **Session éteinte** : la vérification de `sw.js` est alors renvoyée vers la connexion, et le
  navigateur la refuse. L'appareil garde sa version et se met à jour à la connexion suivante. C'est
  voulu.

### 5.5 Le manifeste et les icônes, sans connexion

Les navigateurs vont chercher le manifeste **sans cookie**. Derrière la garde, ils tomberaient sur
la page de connexion, et l'installation échouerait. Le serveur sert donc, **avant la garde**,
`/jeu-physique/manifest.webmanifest` et `/jeu-physique/icones/*` : un nom et trois images. Le reste
du jeu reste derrière la garde.

C'est le seul changement du serveur. Un essai dira que ces fichiers sont servis sans connexion, et
qu'aucun autre fichier du jeu ne l'est.

### 5.6 Ce que le jeu affiche, et où

En bas de la liste, sous la phrase du dépôt :

| État | Phrase |
|---|---|
| appareil non rattaché | rien |
| préparation | « Préparation pour jouer sans réseau : 40 %. » |
| prêt | « Prêt à jouer sans réseau. » (+ « Installer le jeu sur cet appareil » si possible) |
| échec (stockage plein, refus) | « Cet appareil n'a pas pu garder le jeu pour jouer sans réseau. » |
| nouvelle version prête | sur la carte : « Une nouvelle version du jeu est prête : elle s'ouvrira au prochain lancement. » |
| toujours | « Version du jeu : 15/12, 54552c7 » |

Et, à côté de la phrase « Personne n'est connecté… » qui existe déjà, le bouton « Me connecter »
quand le réseau est là.

### 5.7 Les sorties du jeu

« ← Exercices » et les étapes de l'île des parenthèses mènent hors du jeu. Avant d'y aller, le jeu
vérifie que le serveur répond (2 secondes) ; sinon, il le dit au lieu d'ouvrir une page d'erreur.
Le jeu relance aussi le dépôt quand le navigateur annonce le retour du réseau (événement
`online`), sans attendre la fin d'une étape.

### 5.8 Le stockage persistant

Sur un appareil rattaché, le jeu demande au navigateur de ne pas effacer ses données quand la place
manque (`navigator.storage.persist()`). Chrome l'accorde en général à une appli installée. Cela
protège la copie et, surtout, le journal de l'appareil, qui contient ce qui n'est pas encore
déposé.

### 5.9 Le bouton d'arrêt

Un service worker défaillant peut bloquer un appareil sur une version cassée. Un `sw.js` d'arrêt
est prêt dans le dépôt dès la première tranche : mis en ligne à la place de l'autre, il efface la
copie, se désinscrit et recharge la page. Le jeu redevient alors un site ordinaire. On l'essaie au
banc avant la première mise en ligne.

### 5.10 Dans l'APK et en développement

Sans adresse de retour (l'APK, le jeu ouvert seul) ou en développement (`vite`), le jeu n'inscrit
aucun service worker. L'APK reste comme elle est.

## 6. Ce qui ne change pas

- Le serveur, sauf le § 5.5 : l'API, la garde, la session d'une heure, `no-store`, le format des
  faits (`commun/journal.js`).
- Le journal, le dépôt, ses trois règles (qui joue, le dépôt, le rattachement) et ses limites
  (`REGISTRE-ET-JOURNAL.md`, § 3).
- La page du parent : elle voit les faits déposés, comme aujourd'hui. Un fait joué hors ligne porte
  l'heure de l'appareil ; le serveur garde aussi l'heure de réception.

## 7. Sécurité et vie privée

- La copie ne contient que les fichiers du jeu, les mêmes pour tous : aucune donnée d'un enfant.
- Les données de l'enfant restent où elles sont aujourd'hui : le journal de l'appareil, et le
  serveur.
- Une copie n'existe que sur un appareil rattaché, et « Ce n'est pas mon appareil » l'efface.
- Le manifeste et les icônes sont les seuls fichiers servis sans connexion.

## 8. Les essais

- **Sous Vitest**, la logique pure : la liste (tous les fichiers, sauf `sw.js` ; empreintes
  stables), la réponse à chaque sorte de requête, les fichiers à retélécharger d'une version à
  l'autre, les phrases.
- **Sur l'appli**, l'essai du § 5.5.
- **Au banc**, dans Chromium : un vrai serveur de l'appli sur des données jetables, un élève
  d'essai, comme pour la planche le 15/12. Le scénario : connexion, rattachement, attente de « Prêt »,
  coupure du réseau, rechargement, une étape jouée hors ligne, retour du réseau, fait trouvé dans
  `journal/<élève>.jsonl`. Puis la session effacée : « Me connecter ». Puis une nouvelle version : elle
  attend, puis s'ouvre au lancement suivant. Puis le bouton d'arrêt.
- **Sur le téléphone de Jérôme** (Android, Chrome) avec le compte `test` : installer, passer en mode
  avion, jouer, revenir.

## 9. Le découpage proposé

| Tranche | Contenu | Visible en ligne ? |
|---|---|---|
| H1 | la liste, le service worker, la copie d'un bloc, l'état affiché, la version, le bouton d'arrêt, sur les appareils rattachés ; essais Vitest et banc | oui : « Prêt à jouer sans réseau » dans le navigateur |
| H2 | le manifeste et les icônes, servis sans connexion (le serveur change : conteneur à reconstruire) ; le bouton « Installer » ; le stockage persistant | oui : l'icône sur l'écran |
| H3 | « Me connecter », les sorties hors ligne, le dépôt relancé au retour du réseau, la nouvelle version annoncée sur la carte | oui |
| H4 | l'essai sur le téléphone de Jérôme, puis la mise en ligne finale | — |

Chaque tranche est essayée au banc, puis montrée à Jérôme par le tunnel avant toute mise en ligne.

## 10. Ce qui a été écarté

- **Une bibliothèque toute faite (Workbox, vite-plugin-pwa).** **Pourquoi :** deux outils de plus
  pour un besoin étroit (une liste, une copie, trois règles), et un service worker fabriqué qu'on
  lit et qu'on essaie mal. Elle reste la solution de repli si le service worker écrit à la main se
  révèle fragile. Elle s'inscrirait alors dans `OUTILS.md`.
- **Garder seulement l'essentiel, et Giac à la première utilisation.** **Pourquoi :** un jeu à moitié
  disponible surprend au pire moment. Tout ou rien, et c'est affiché.
- **La copie d'abord, même en ligne.** **Pourquoi :** elle contournerait la connexion en ligne, et la
  règle d'une heure.
- **Couvrir tout le site** (exercices, page du parent). **Pourquoi :** la page du parent et l'API ne
  doivent jamais être gardées sur un appareil ; les exercices, plus tard s'il le faut.
- **Un code local pour ouvrir le jeu hors ligne.** Voir D3.

## 11. Limites connues

- **Le premier lancement demande le réseau** et environ 10 Mo.
- **Un appareil hors ligne longtemps** joue une version ancienne ; ses faits restent valables (le
  format est commun), mais une étape renommée entre-temps s'affichera sous son ancien nom chez le
  parent, comme pour un onglet resté ouvert.
- **Firefox sur PC** garde la copie, mais ne propose pas d'installer l'appli : le jeu marche alors
  hors ligne dans un onglet. Chrome et Edge l'installent.
- **Un autre enfant sur un appareil rattaché, hors ligne,** joue au nom du propriétaire : c'est la
  limite déjà écrite du chantier 3, qu'on ne règle pas ici.
- **Effacer les données du site** dans le navigateur efface la copie et le journal de l'appareil,
  comme aujourd'hui.
