# Tranche « sessions et en-têtes » — registre d'exécution

> Exécution du 08/12/2026, d'après la conception
> `docs/superpowers/specs/2026-12-08-sessions-et-en-tetes-design.md` (validée le jour même)
> et le plan `2026-12-08-sessions-et-en-tetes-plan.md` (11 tâches), qui découlent de l'audit
> `docs/audit-routes.md`. Branche `sessions-et-en-tetes` (depuis `main` `d9d3ac8`, avec la
> branche `audit-routes` fusionnée dedans), dossier de travail `/home/molina/archipel-audit-routes`.
> TDD, puis relecture neuve du code. Seul `olympiade/` change : le jeu n'est pas touché.
> Aucune donnée d'enfant touchée. **Fusionnée dans `main` (`abf44eb`) et en ligne le 08/12/2026**
> (dernière section).

## Les chiffres

| | Au départ | Après le code | Après la relecture |
|---|---|---|---|
| Essais de l'appli (`npm test`) | 681 | 695 | **700** |
| dont `test/sessions-et-en-tetes.test.js` | | 14 | **19** |

Contre-épreuve du relecteur : le nouveau fichier d'essais lancé sur une copie de `main`
donne 13 échecs sur 14. Seul l'essai sur le contenu de `client/` passe, ce qui est attendu :
c'est une garde pour l'avenir, pas un correctif. Les autres prouvent ce qu'ils disent.

Commits : `0c4c626` (conception), `0006cc7` (plan), `13e2654` (code et essais),
`11bf037` (`routes.md`, README), `53130ee` (correctifs de la relecture).

## Ce que la tranche corrige (constats de l'audit)

- **A1 à A3 — la session est vérifiée à chaque requête**, avant de rajeunir sa minute
  d'activité. Son âge (une heure, plus une minute de marge), son compte (existe toujours, même
  rôle), son appareil (toujours connu, s'il en faut un : un élève, un parent avec TOTP). Sinon
  elle est vidée et la requête continue comme celle d'un inconnu.
- **B1 — la limite d'essais** : 10 échecs (mot de passe ou second facteur) en 15 minutes
  depuis une adresse, puis 429 avec `Retry-After`, avant bcrypt. En mémoire.
- **B2, C2 — les en-têtes** : `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy:
  same-origin`, HSTS d'un an sans les sous-domaines ; plus de `X-Powered-By` ; `no-store` sur
  `/api` et `/apercu`.
- **C1 — le corps** n'est plus lu avant la garde : 10 Ko sur les deux routes de connexion,
  1 Mo derrière la garde, et une réponse JSON quand il est trop gros ou illisible.
- **C3 — une adresse par page** : `/?…`, `/index.html` et `/parent.html` redirigent, question
  comprise ; le dossier client est servi sans page d'index.
- **C4** : `X-Progression-Compte` obligatoire sur le PUT de la progression (400 sans lui).
- **C5** : la date d'un devoir modifié passe par `dateValide`, comme à la création.
- **Laissés de côté, comme décidé** : C6 (le jeu servi tel quel), C7, la CSP.

## Écarts au plan et à la conception

1. **La déconnexion ne lit aucun corps.** La conception parlait de trois routes publiques à
   10 Ko ; elle n'en lit que deux, puisque la déconnexion n'a rien à lire.
2. **Sept essais existants adaptés, pas un seul.** Les dix-huit échecs de `serveur.test.js`
   après le code venaient surtout d'une cascade de 429 : le serveur partagé reçoit tous les
   échecs depuis 127.0.0.1. Il a reçu une limite haute (`limiteEssais: 1000`), comme le plan
   le prévoyait en cas de besoin, et la limite est essayée sur des serveurs à elle. Les autres
   essais décrivaient l'ancien comportement : la redirection de `/?geste=…` (C3),
   `/parent.html` (C3), trois PUT sans en-tête (C4), et l'appareil retiré qui donne
   maintenant 401 (A2).
3. **Un gestionnaire d'erreurs JSON**, ajouté en fin de chaîne : un corps trop gros
   recevait une page HTML et écrivait une pile dans le journal. Il répond 413, 400, ou le
   statut d'origine de toute erreur 4xx « à montrer » du lecteur de JSON.
4. **Le commentaire sur fail2ban** est corrigé : rien ne lit le journal des échecs, et
   fail2ban ne surveille que SSH sur cet hôte.

## Le banc dans le navigateur

Vrai serveur (`creerApplication`, port 3456, données jetables, comptes d'essai bcrypt de
coût 4) devant le vrai `dist/` du jeu, Playwright à 390 px. Lancé deux fois : après le code,
puis après les correctifs.

- **Élève** : connexion, les portes de l'Archipel, Giac chargé (200, `text/javascript` :
  `nosniff` ne le gêne pas), `/exercices`, deux PUT de la progression à 200 avec l'en-tête,
  la progression relue (« Algèbre de Côme », dragon « Braise »). `/?geste=DIST` arrive sur
  `/exercices?geste=DIST`.
- **Parent** : sa page, puis « Voir l'écran de come » (l'aperçu s'ouvre).
- **La limite** : dix mauvais mots de passe, puis le message « Trop d'essais depuis cette
  connexion : attends un quart d'heure. » sur `/connexion`, en clair et en sombre. Le journal
  du serveur : une ligne « Connexion refusée » par échec, une seule ligne « Adresse … bloquée ».

Sept captures, lues : les portes, l'entraînement, les exercices, le parent, l'aperçu, la
limite en clair et en sombre. La capture 2 devait montrer le repère ; elle a ouvert
« S'entraîner ». Giac s'était chargé dès la page des portes, ce qui suffisait à la
vérification. Les pages n'ont pas eu à changer : `stockage.js`, `hote.js` et `depot.js`
réagissent déjà au 401, et `connexion.html` affiche tout `erreur` JSON, 429 compris.

**Contournement** : le Playwright installé (1.63) attend chromium 1243, absent. Le banc
force `executablePath` vers
`/home/molina/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell`.

## La relecture : 0 critique, 1 important, 13 mineurs

Relecteur neuf, sur le diff, `serveur.js` entier, les essais, `cookie-session` et les pages
qui parlent au serveur (appli et jeu). Scripts de reproduction dans le scratchpad de la
session. Rien modifié, rien touché en production.

### L'« Important »

**I1 — une connexion réussie effaçait le compteur de toute l'adresse.** Un enfant qui a un
compte pouvait essayer sans fin le mot de passe d'un autre, en se connectant au sien entre
deux salves : 45 mauvais mots de passe, aucun 429. Risque concret modéré (un mot de passe
deviné sur un appareil inconnu n'ouvre qu'une pré-session), mais B1 était contourné.
Reproduit par un essai qui échouait, puis corrigé : chaque échec retient l'identifiant visé,
et un succès n'efface que les échecs de **son** compte. Commit `53130ee`.

### Mineurs corrigés (commit `53130ee`)

- **M3 — le plafond de mémoire ne plafonnait rien** quand toutes les adresses étaient
  récentes. Au-delà de dix mille, les moins récemment actives sont oubliées. Essai avec
  `adressesMax: 3`.
- **M4 — une ligne de journal par refus** : un client bloqué écrivait à la vitesse du
  réseau. Une seule ligne, au début du blocage. Essai (espion sur `console.warn`).
- **M5 — `comptes.json` illisible faisait répondre 500 à toute requête qui portait une
  session**, déconnexion comprise. La session est désormais vidée, et le journal le signale
  une fois par minute au plus. Essai.
- **M7 — le gestionnaire d'erreurs ne couvrait que 413 et 400** : un jeu de caractères
  inconnu donnait 415 en HTML. Toute erreur 4xx « à montrer » répond en JSON. Essai.
- **M8 et M9 — ce qui était écrit ne disait pas vrai.** Le README dit maintenant que
  changer un mot de passe ne coupe pas les sessions (pour fermer un accès : retirer
  l'appareil), et que `compte.js` n'a pas de commande pour supprimer un compte. Le
  commentaire du PUT de la progression dit qu'une page « inconnu » perd ce qu'elle a joué.
- **M10 — `dateValide` acceptait `2026-02-31`** (le calendrier de V8 reporte au mois
  suivant). Elle relit année, mois et jour : `2026-02-31`, `2026-04-31` et `2026-02-29`
  refusées, `2028-02-29` acceptée. L'erreur était antérieure, C5 l'avait recopiée.
- **M12 (en partie) — les essais** : la minute de marge est essayée à sa limite ; un essai
  prouve qu'un refus ne fait pas calculer bcrypt (espion sur `bcrypt.compare`) ;
  `serveur.test.js` supprime son faux jeu temporaire (six `/tmp/jeu-*` traînaient, supprimés).

### Mineurs consignés, non corrigés

- **M1 — en rafale, la limite déborde un peu** : 11 ou 12 essais examinés au lieu de 10,
  quand les requêtes partent toutes en même temps (la vérification précède bcrypt, la note
  le suit). Faible, assumé.
- **M2 — toute la box est bloquée ensemble, parent compris**, même sur un appareil de
  confiance : un enfant qui tape dix fois un mot de passe périmé bloque la famille un quart
  d'heure. **Règle gardée, décision de Jérôme du 08/12.** Remède : attendre, ou redémarrer
  le conteneur (écrit dans le README).
- **M6 — `appareils.json` illisible vide toutes les sessions qui exigent un appareil**, et
  elles restent mortes après réparation. Gardé : c'est le choix « fermer plutôt
  qu'ouvrir », désormais le même pour les deux fichiers (M5). Après une réparation, chacun
  retape son mot de passe.
- **M9 — une page « inconnu » perd ce qu'elle a joué** : quand `/api/compte` a échoué et
  qu'aucun compte n'est retenu dans la page, le PUT part sans en-tête et reçoit 400. Rare ;
  c'était déjà presque perdu avant (409). Seul le commentaire a changé.
- **M11 — `/%69ndex.html` sert encore la page des exercices** (`express.static` décode
  l'adresse). Cosmétique.
- **M12 (le reste) — l'essai « signée d'un autre secret » passait déjà avant la tranche.**
  Il est gardé comme garde-fou ; son commentaire le dit.
- **M13 — `req.ip` en production ne pouvait pas être vérifié avant** : les journaux ne
  contenaient aucune ligne « depuis ». Si Traefik transmettait l'adresse de la passerelle
  Docker, la limite serait commune à tout Internet, et n'importe qui pourrait bloquer la
  famille. **Vérifié juste après la mise en ligne : c'est bien l'adresse du client** (plus bas).

## La mise en ligne, le 08/12/2026 (accord de Jérôme)

- Branche poussée, fusionnée dans `main` (`abf44eb`) dans le clone servi, `main` poussée.
  700 essais verts sur `main` avant la reconstruction.
- L'image d'avant est gardée sous l'étiquette `algebre-algebre:avant-sessions`. Pour revenir
  en arrière tout de suite : `sudo docker tag algebre-algebre:avant-sessions algebre-algebre`,
  puis `sudo docker compose up -d --no-build` ; ensuite `git revert -m 1 abf44eb` dans le dépôt.
- Conteneur reconstruit, « healthy ». Sur https://algebre.etabl-ia.fr : `nosniff`, `DENY`,
  `same-origin` et HSTS sur `/connexion`, `no-store` et 401 en JSON sur `/api/compte` sans
  session, `/index.html` renvoyé vers la connexion.
- **M13 vérifié.** Le journal de Traefik montre une adresse publique pour les 128 requêtes
  vers l'appli des dernières 24 heures. Un essai raté, fait exprès depuis le serveur avec un
  identifiant qui n'existe pas (`verification-adresse`), est noté dans le journal de l'appli
  avec une adresse publique, et non celle de Docker. La limite vise donc chaque visiteur.
- Reste : chacun retape son mot de passe à sa prochaine visite.

## Pour mettre en ligne (le plan suivi)

1. Jérôme pousse la branche `sessions-et-en-tetes` (elle contient `audit-routes`) et la
   fusionne dans `main`, par une PR ou directement.
2. Dans le clone servi `/home/molina/APK_math_physique` : `git pull --ff-only origin main`,
   puis les essais (`cd olympiade && npm test`, Node 24). Pas de `npm run build` : le jeu
   n'a pas changé.
3. Appli : dans `olympiade/`, `sudo docker compose up -d --build`, puis
   `sudo docker compose ps` (« healthy »).
4. **Tout le monde retape son mot de passe une fois** (accord de Jérôme du 08/12) : les
   sessions d'avant la tranche n'ont pas d'appareil noté. Les appareils restent de
   confiance : pas de code à redemander.
5. **Vérifier `req.ip` (M13)** : un mot de passe faux tapé exprès depuis un téléphone sur
   le réseau mobile, puis `sudo docker compose logs algebre | grep depuis`. L'adresse doit
   être celle du téléphone, pas une `172.…`. Sinon, revenir en arrière (image précédente)
   avant que la limite ne gêne, et régler `trust proxy`.
