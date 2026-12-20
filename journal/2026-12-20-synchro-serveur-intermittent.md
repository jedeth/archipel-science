# La synchro pour un serveur intermittent

*20 décembre 2026, après la mise en ligne de « la course aux maths ». Branche
`synchro-serveur-intermittent`, d'après le brief de claude.ai du 20/12 que Jérôme a collé dans la
conversation (recopié dans `PROCHAINE-TRANCHE.md`).*

## Le problème

Le serveur n'est allumé qu'environ un jour par semaine ; les appareils des garçons ont presque
toujours du réseau. La synchronisation (`lib/depot.js`, `/api/journal`) ne partait que sur trois
évènements : le retour sur l'onglet, le retour du réseau **de l'appareil** (« online »), la carte à
l'écran. Un appareil qui garde son réseau pendant que seul le serveur dort ne voyait jamais le
serveur revenir. Un serveur éteint ne prévient personne : c'est l'appli qui le sonde.

## Ce qui est fait

### A. La route d'état et `dist/version.json`

- **`GET /api/etat`** (`olympiade/serveur.js`) répond `{ enLigne: true, version }`. Elle est
  publique et posée **avant la session** : elle ne lit ni n'écrit aucun cookie. Rien d'un enfant.
  Quand le serveur dort, elle ne répond pas.
- **`version`** est celle du jeu servi, `{ date, commit }`, ou `null`. Elle est lue dans
  `dist/version.json` par `lireLaVersionDuJeu` (`outils/copie-du-jeu.js`). Seule une forme connue
  ressort : une date `jj/mm` et un commit hexadécimal ; jamais le fichier tel quel.
- **`npm run build`** écrit `dist/version.json` (un petit greffon de `vite.config.js`). L'objet est
  le même que `__VERSION_DU_JEU__`, calculé une seule fois. Le fichier entre dans la copie hors ligne
  (278 fichiers au lieu de 277), sans effet.

### B. La sonde (`lib/sonde.js`, `lib/depot.svelte.js`)

- **Quand.** Elle sonde au lancement, au retour sur l'onglet, au retour du réseau, puis **toutes les
  quatre minutes** (le brief disait 3 à 5) tant que le jeu est ouvert et visible.
- **Le recul.** Quand le serveur ne répond pas, la sonde suivante vient après **1, 2, 5, puis 10
  minutes au plus**. Dès qu'une sonde réussit, on revient aux quatre minutes.
- **Le délai.** Une sonde attend au plus `DELAI_DU_RESEAU_MS` (15 s), comme une synchronisation.
  Elle ne bloque rien : la file des synchronisations continue pendant ce temps.
- **En arrière-plan, la sonde se met en pause** (plus de minuteur). Au retour, elle sonde tout de
  suite et la cadence reprend. Rien ne tourne quand l'enfant ne joue pas.
- **Quand le serveur répond, la synchronisation déjà écrite part**, sans être réécrite : tout sur la
  carte, ou seulement le dépôt au milieu d'une étape (comme au retour du réseau). Elle ne part
  jamais par-dessus une synchronisation en cours (le compteur `enFile` de la file).
- **Un écart avec le brief : la synchronisation ne part pas à chaque sonde réussie**, seulement si la
  dernière n'a pas abouti (`laSynchroEstAFaire`). Chaque synchronisation passe par la session et la
  fait glisser. Un onglet laissé visible garderait sinon la session d'un enfant ouverte sans fin,
  contre la règle d'une heure sans activité. Tant que le serveur reste allumé, les déclencheurs
  d'avant (la carte, l'onglet, le réseau) suivent comme avant.
- **La version.** Si le serveur en sert une **autre** que celle de la page, on **réinscrit le service
  worker** (`horsLigne.voirLaVersionDuServeur`).
  - Pourquoi : le navigateur ne cherche un sw.js neuf qu'à l'ouverture d'une page. Une appli ouverte
    pendant que le serveur dormait ne le verrait donc jamais.
  - La copie neuve se prépare, puis attend. « Une nouvelle version du jeu est prête : elle s'ouvrira
    au prochain lancement. » (D4, comme avant.)
  - « Autre » et non « plus récente » : la date n'a ni année ni heure, et une version retirée (un
    retour arrière) doit descendre aussi.
  - **Par `update()`, pas par `register()`.** Pour une inscription qui existe déjà à la même
    adresse, `register()` la rend sans rien retélécharger : c'est la règle du navigateur. Le premier
    essai, avec `register()`, passait sous vitest, parce que mon faux service worker faisait
    l'inverse. Le banc dans un vrai Chrome l'a montré ; le faux suit maintenant la vraie règle.
  - Sans session, `sw.js` (derrière la garde) ne vient pas : la sonde suivante réessaie.
  - Pas pendant une installation. Plus rien une fois qu'une version attend.
  - Une copie qui avait échoué faute de réseau se refait (`faireRevoirLaCopie`, `regles.js`).

### C. L'indicateur

- **Le carnet de la synchro**, une clé neuve du stockage : `jeu-physique:synchro:v1`, avec
  `{ reussie, horsLigne }`.
  - Le brief croyait la date de la dernière synchronisation déjà connue du dépôt. Elle ne l'était
    pas : la page du dépôt ne garde aucune date.
  - « horsLigne » garde la date du premier échec depuis le dernier contact.
- **Les phrases** (`phraseDeLaSynchro`) :
  - « Synchronisé le 20/12 à 15 h 42. » ;
  - « Hors ligne depuis le 13/12 à 19 h 05. Dernière synchronisation le 13/12 à 18 h 40. » ;
  - « Le serveur répond, mais personne n'est connecté : la synchronisation attend une connexion. » ;
  - rien pour un compte parent, ni sans hôte.
  - Ni score, ni « il y a … », ni alerte.
- **Où on la lit** : tout en bas de « Ta séance », en petit, et sous la ligne de la version de la
  liste des épisodes.
  - « Ta séance » montre aussi désormais « Une nouvelle version du jeu est prête ». Jusqu'ici, cette
    phrase n'était que dans la liste des épisodes, que les enfants ne voient plus d'abord.
  - Pas sur la page du parent : elle vit sur le serveur, et ne voit pas l'état d'un appareil.

## Les essais

- **`src/lib/sonde.test.js`** : les règles. La cadence et le recul ; la réponse de `/api/etat`, y
  compris abîmée, une erreur du relais ou un serveur qui se tait ; les versions ; quand
  resynchroniser ; le carnet ; les phrases.
- **`src/lib/sonde-vivante.test.js`** (9 essais) : le scénario du brief, avec le temps simulé, le
  vrai `depot.svelte.js` et le vrai `hors-ligne.svelte.js`, devant un faux navigateur, un faux
  serveur et un faux service worker.
  - **Serveur éteint** : deux parties restent sur l'appareil. Les sondes tombent à 0, 1, 3, 8, 18 et
    28 minutes. « Hors ligne depuis le 13/12 à 19 h 05. »
  - **Serveur allumé** : la sonde de la 38e minute réussit. Les deux faits montent, celui d'un autre
    appareil descend, et la version plus neuve est vue. « Synchronisé le… », puis « Une nouvelle
    version du jeu est prête… ».
  - **La cadence revient aux quatre minutes** (42, 46), sans synchronisation de plus ni nouvelle
    inscription du service worker.
  - **Le serveur s'éteint de nouveau** : on revérifie une minute après.
  - **Les autres essais** : la version neuve avec la session éteinte (`sw.js` ne vient pas, la
    sonde suivante réessaie) ; la même version (rien à préparer) ; la pause en arrière-plan et la sonde
    immédiate au retour ; le retour du réseau ; un serveur qui se tait (abandon au bout du délai,
    rien de bloqué) ; une synchronisation à la fois ; la session éteinte (« attend une
    connexion », puis tout part après la connexion) ; sans hôte, aucune sonde.
- **`olympiade/test/serveur.test.js`** (3 essais) :
  - `/api/etat` sans connexion, sans cookie, `no-store` ;
  - une sonde ne prolonge pas la session (le témoin `/api/compte`, lui, la prolonge) ;
  - sans jeu installé, la version est `null`.
  `copie-du-jeu.test.js` essaie `lireLaVersionDuJeu`, et `regles.test.js` essaie `faireRevoirLaCopie`.
- **Le banc `essais/serveur_intermittent.py`**, dans un vrai Chrome, sur le vrai serveur : **15 sur
  15**. Il essaie ce que `jouer_hors_ligne.py` n'essaie pas : l'appli reste ouverte pendant que le
  serveur se rallume, sans rechargement, sans retour sur l'onglet ni retour du réseau.
  - Le serveur relancé, la page demande, 57 s plus tard, `/api/etat`, puis `/api/compte`, puis
    `/api/journal`.
  - Le fait joué hors ligne arrive dans le journal de zoe.
  - « Synchronisé le… » ; « Une nouvelle version du jeu est prête… » ; le service worker neuf
    attend ; la page en cours ne change pas.
  - Pour voir ces demandes, le serveur d'essai les écrit quand on lui donne
    `JOURNAL_DES_DEMANDES=1` : Playwright ne voit pas celles d'une page tenue par le service worker.
- **Les cinq bancs d'avant, verts** avec la sonde : `pre-version.py` 72/72, `installer.py` 22/22,
  `jouer_hors_ligne.py` 57/57, `revision_hors_ligne.py` 23/23, `mon-album.py` tout vrai.
- **`npm test` à la racine, vert** : 58, 840, 4 470 (159 fichiers).

## Les limites

1. **Un appareil jamais ouvert le jour où le serveur est allumé attend le suivant** (la limite du
   brief). Rien n'est perdu : les faits sont datés et gardés sur l'appareil. La synchronisation est
   seulement différée.
2. **La session d'un enfant s'éteint après une heure sans activité.** Le jour où le serveur se
   rallume, une semaine plus tard, elle est donc éteinte. Le brief ne le savait pas. Deux cas :
   - **Le jeu lancé ce jour-là** : le service worker laisse passer la redirection vers la page de
     connexion. L'enfant se connecte une fois, puis tout part tout seul (le dépôt, la réception, la
     nouvelle version).
   - **Le jeu ouvert avant que le serveur s'allume** : la sonde le trouve, mais la synchronisation
     reçoit « personne n'est connecté ». La ligne du bas dit « la synchronisation attend une
     connexion » ; « Me connecter » est dans la liste des épisodes. Le sw.js neuf est lui aussi
     derrière la garde : la copie neuve se prépare après la connexion.
   - Dans les deux cas, rien n'est perdu : les faits portent le nom de l'enfant à qui l'appareil est
     rattaché, et partent à sa connexion.
   - « Sans que personne ait à y penser » demande donc une connexion par semaine.
3. **Pas de notifications push** (le brief) : la sonde attrape une fenêtre d'un jour dès que l'appli
   est ouverte.

## Les questions pour Jérôme — tranchées le 20/12

**Décidé par Jérôme le 20/12** : « on garde la reconnexion, la ligne reste en bas ». La session
d'une heure reste (chaque enfant se reconnecte une fois le jour du serveur, pas de jeton d'appareil),
et la ligne « Synchronisé le… » reste tout en bas de « Ta séance ». Les questions, telles qu'elles
étaient posées :

1. **La session d'une heure.** On la garde, et chaque enfant se connecte une fois le jour du serveur ?
   Ou bien, pour un appareil de confiance rattaché, un dépôt sans session : un jeton d'appareil qui ne
   servirait qu'à déposer et recevoir le journal de cet enfant ? C'est une décision de sécurité ; si
   c'est oui, elle se conçoit d'abord avec claude.ai.
2. **La ligne « Synchronisé le… »** est visible des enfants, tout en bas de « Ta séance », en petit.
   On la garde là ? Ou seulement dans la liste des épisodes, ou sur la page du parent (« dernier dépôt
   reçu le… », par enfant, lu côté serveur) ?

*(**PR #98, fusionnée par Jérôme (`e8df7d5`) et en ligne le 20/12 vers 17 h 15**, à sa demande :
`MISE-EN-SERVICE.md`, les étapes 1, 2, 3 et 5, l'image d'avant `avant-synchro-serveur-intermittent`,
et `/api/etat` vérifié en ligne. Le brief suivant, qui la redemandait avec l'installation :
`2026-12-20-installable-et-synchro.md`.)*
