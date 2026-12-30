# Les adresses de l'appli : qui entre où

> **Audit fait le 8 décembre 2026 : `audit-routes.md`. Ses constats sont corrigés par la
> tranche « sessions et en-têtes » du même jour, sauf C6, C7 et la CSP, laissés de côté.**
>
> Premier état des lieux, 7 décembre 2026, écrit avec le changement d'accueil (les enfants
> arrivent sur l'Archipel-science). Jérôme a demandé un **audit complet des routes** : ce
> tableau en est la base. Chaque ligne vient de `serveur.js` ; les numéros de ligne changent,
> les noms de routes non. À compléter à chaque route nouvelle.

## Le principe

Le point d'entrée est **https://algebre.etabl-ia.fr**. Seuls sont publics la page de connexion,
sa feuille de style, les deux appels de connexion et celui de déconnexion (et, depuis le 20/12/2026,
le manifeste d'installation du jeu et ses icônes). **Tout le reste est
derrière la garde** : sans session, une page renvoie vers `/connexion` et un appel d'API répond 401.
La session dure une heure sans activité et glisse à chaque visite.

**Le serveur vérifie la session à chaque requête** (depuis le 08/12/2026) : sa dernière
activité date de moins d'une heure (plus une minute de marge), son compte existe toujours avec
le même rôle, et son appareil, s'il en faut un (un élève, un parent avec TOTP), est toujours
connu. Sinon, elle est vidée et la requête continue comme celle d'un inconnu.

**Ce que toute réponse porte** : `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`,
`Referrer-Policy: same-origin`, `Strict-Transport-Security: max-age=31536000` ; jamais
`X-Powered-By`. `/api/…` et `/apercu/…` répondent en plus `Cache-Control: no-store`.

**La limite d'essais** : 10 échecs (mot de passe ou second facteur) en 15 minutes depuis une
même adresse IP, et les deux routes de connexion lui répondent 429 (`Retry-After`) jusqu'à ce
que les échecs sortent de la fenêtre. Un succès efface les échecs de son propre compte, et
eux seuls. En mémoire, plafonnée à dix mille adresses ; une ligne de journal par blocage.

**Le corps** (JSON) n'est lu qu'après la garde, 1 Mo au plus ; les deux routes de connexion
le lisent elles-mêmes, 10 Ko au plus. Trop gros : 413 ; illisible : 400, en JSON.

| Qui | Après la connexion | Tapé à la main : `/` |
|---|---|---|
| un élève | `/jeu-physique/?retour=/` : l'Archipel-science (depuis le retrait de l'ancienne appli, 23/12/2026) | la même chose |
| le parent | `/parent` | `/parent` |

## Les routes, dans l'ordre du serveur

| Adresse | Méthode | Accès | Ce qu'elle fait |
|---|---|---|---|
| `/api/etat` | GET | public | **l'état du serveur** (20/12/2026, la synchro pour un serveur intermittent) : `{ enLigne: true, version }`, `version` étant celle du jeu servi (`{ date, commit }`, lue dans `dist/version.json`, ou `null`). Posée **avant la session** : elle ne lit ni n'écrit aucun cookie, une sonde ne prolonge donc pas la session d'un enfant. Rien d'un enfant. L'appli installée la sonde pour savoir si le serveur est allumé (`jeu-physique/src/lib/sonde.js`) |
| `/connexion` | GET | public | la page de connexion |
| `/style.css` | GET | public | la feuille de style (la page de connexion en a besoin) |
| `/jeu-physique/manifest.webmanifest` | GET | public | le manifeste d'installation du jeu (20/12/2026, route A, H2) : le navigateur le demande sans cookie. Seulement si un jeu est installé (`dossierJeu`) ; sinon, la garde |
| `/jeu-physique/icones/*` | GET | public | les icônes nommées par le manifeste (même tranche), sans page d'index ; tout autre fichier du jeu reste derrière la garde |
| `/api/connexion` | POST | public | mot de passe ; répond le rôle, ou demande un code si l'appareil est inconnu. Limite d'essais (429) |
| `/api/connexion/second-facteur` | POST | pré-session | le code d'appareil (élève) ou le code TOTP (parent). Limite d'essais (429) |
| `/api/deconnexion` | POST | public | ferme la session, renvoie `/connexion` |
| **la garde** | | | tout ce qui suit exige une session |
| `/`, `/index.html`, `/exercices` | GET | connecté | **l'accueil** (depuis le retrait de l'ancienne appli, 23/12/2026 : la page des exercices est partie, `/exercices` reste une adresse vivante) : élève → le jeu, `/jeu-physique/?retour=/` ; `?geste=CODE` gardé (`&geste=CODE` : le jeu ouvre la série de l'étape de cette compétence). Parent → `/parent` ; `?apercu=come` → `/apercu/come/` |
| `/parent` | GET | parent | la page du parent ; un élève est renvoyé sur `/` |
| `/parent.html` | GET | connecté | adresse ancienne : renvoie sur `/parent` |
| `/api/parent/*` | * | parent | 403 pour un élève |
| **le point de contrôle de `:eleve`** | | | les dix-sept routes ci-dessous qui nomment un élève passent par `app.param('eleve')` : identifiant de forme sûre, compte existant, de rôle élève, **et de la famille de celui qui demande** (27/12/2026, `outils/familles.js`). Sinon **404 « Élève inconnu »**, jamais 403 : le parent d'une autre famille n'apprend pas que cet enfant existe. Le super admin passe partout |
| `/apercu/:eleve/` | GET | parent | ouvre le jeu en aperçu : `/jeu-physique/?retour=/apercu/:eleve/` (depuis le 23/12/2026) ; son lien « ← Ma page » ramène à `/parent` |
| `/apercu/:eleve/api/progression` | GET | parent | la progression de l'enfant, lue par le jeu (étapes dorées, dragon) |
| `/apercu/:eleve/api/compte` | GET | parent | `{ identifiant, role: "parent", apercu, classe? }` : le jeu sait qu'il ne dépose rien ; la classe de l'enfant (25/12/2026) : le jeu montre sa journée et sa séance, « Aujourd'hui » |
| `/apercu/:eleve/api/journal` | POST | parent | 403 : un parent ne dépose jamais de journal |
| `/api/parent/eleves` | GET | parent | la liste des enfants **de sa famille** (identifiant, classe) ; tous les élèves pour le super admin |
| `/api/parent/appareils` | GET | parent | les appareils des comptes **de sa famille** (27/12/2026 : le nom d'un appareil dit souvent un prénom) ; tous pour le super admin |
| `/api/parent/appareils/:id` | DELETE | parent | oublie un appareil **de sa famille** ; un autre répond 404 (les id sont lisibles dans la liste ci-dessus) |
| `/api/parent/codes/:eleve` | POST | parent | un code d'appareil de dix minutes pour un enfant |
| `/api/parent/progression/:eleve` | GET | parent | la progression d'un enfant |
| `/api/parent/journal/:eleve` | GET | parent | le journal du jeu d'un enfant, résumé |
| `/api/parent/devoirs/:eleve` | GET, POST | parent | les devoirs d'un enfant |
| `/api/parent/devoirs/:eleve/:id` | PUT, DELETE | parent | un devoir |
| `/api/parent/remettre-a-neuf/:eleve` | POST | parent | « Repartir de zéro » (20/12/2026) : la vraie remise à neuf d'un enfant, la même que la commande `remettre-a-neuf` (`ecrireLaRemiseANeuf`, `outils/compte.js`). Le corps porte `confirmation`, le nom de l'enfant retapé (400 sinon) ; 409 si son journal est plein, sans rien écrire |
| `/api/parent/reinitialiser/:eleve` | POST | parent | remet une compétence à zéro |
| `/api/parent/en-tete/:eleve` | POST | parent | règle l'en-tête des cartes du jeu (`enTeteDesCartes` dans la progression : classe, cycle, les-deux, rien ; 409 avant la première partie) |
| `/api/parent/en-preparation/:eleve` | POST | parent | montre ou cache à un enfant les étapes du jeu en préparation (`montrerEnPreparation: true` dans la progression, retiré à false ; 409 avant la première partie) |
| `/api/parent/lecture-a-voix-haute/:eleve` | POST | parent | allume ou éteint pour un enfant le 🔊 des consignes du jeu (`lectureAVoixHaute: true` dans la progression, retiré à false ; gardé par « tout réinitialiser » ; 409 avant la première partie ; 21/12/2026) |
| `/api/devoirs` | GET | connecté | les devoirs du compte connecté |
| `client/` (statique) | GET | connecté | `js/`, `donnees/`… tout le dossier client, sans page d'index (`/index.html` est redirigée plus haut). Un essai n'y admet que des pages, styles, modules, données et images |
| `/commun/*.js` | GET | connecté | les modules partagés avec le jeu (jamais les essais ni le reste) |
| `/jeu-physique/` | GET | connecté | sans `?retour`, renvoie sur `/jeu-physique/?retour=/` ; le `#…` survit |
| `/jeu-physique/*` | GET | connecté | le jeu assemblé (`dist/` du projet du jeu, monté en lecture seule) |
| `/api/compte` | GET | connecté | qui est connecté : identifiant, rôle, classe (élève), avertissement TOTP (parent) |
| `/api/progression` | GET, PUT | connecté | la progression du compte connecté ; PUT exige `X-Progression-Compte` (400 sans), refuse un autre compte annoncé (403) et une base périmée (409) ; chaque dépôt recompte les devoirs (meilleur compte, date de fin) ; les réglages du parent qui arrivent sont ignorés, ceux du serveur remis (25/12/2026, `outils/reglages-du-parent.js`) |
| `/api/progression/copie-de-l-appli` | POST | élève | la copie que l'ancienne page des exercices a laissée en attente sur un appareil mis à jour (23/12/2026) : le serveur la réunit avec la sienne (la règle de l'ancien `stockage.js`) et rend la progression réunie, avec les réglages du parent du serveur (25/12/2026). Exige `X-Progression-Compte` |
| `/api/journal` | POST | élève | dépôt et réception du journal du jeu |

## Ce que le jeu demande à l'appli

Le jeu ne connaît l'appli que par son adresse de retour (`?retour=…`, un chemin du site). Il
lit **à côté** de cette adresse : `api/compte`, `api/progression`, `api/journal`
(`jeu-physique/src/lib/hote.js`, `depot.js`). Avec `?retour=/` (depuis le 23/12/2026 ; avant, `/exercices`), ce sont les routes
`/api/…` du compte connecté ; avec `?retour=/apercu/come/`, les routes `/apercu/come/api/…`,
celles de l'enfant que le parent regarde. Le jeu n'écrit jamais la progression en aperçu ; pour l'élève, c'est la séance qui l'écrit (`seance/chez-l-hote.js`).

## L'audit

Fait le 08/12/2026 : **`audit-routes.md`**, à côté de ce fichier. Les portes tiennent. Le
défaut était que le serveur ne vérifiait pas les sessions. S'y ajoutaient deux points moyens
(limite d'essais, en-têtes) et sept mineurs. Les six points relevés ici le 07/12 y sont repris
un par un (§ 3). **Corrigés le même jour** par la tranche « sessions et en-têtes »
(`docs/superpowers/specs/2026-12-08-sessions-et-en-tetes-design.md`), sauf C6, C7 et la CSP.

- La page des exercices a des liens vers `/parent` (bandeau d'aperçu) et vers le jeu ; le jeu
  vers `retour`. Aucune page ne pointe plus vers `/` à part la déconnexion, qui va sur `/connexion`.
- Les adresses anciennes (`/?geste=…`, `/?apercu=…`, `/index.html`, `/parent.html`) redirigent
  vers l'adresse unique, question comprise : les anciens favoris marchent encore.
