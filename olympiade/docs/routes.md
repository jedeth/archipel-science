# Les adresses de l'appli : qui entre où

> **Audit fait le 8 décembre 2026 : `audit-routes.md`.**
>
> Premier état des lieux, 7 décembre 2026, écrit avec le changement d'accueil (les enfants
> arrivent sur l'Archipel-science). Jérôme a demandé un **audit complet des routes** : ce
> tableau en est la base. Chaque ligne vient de `serveur.js` ; les numéros de ligne changent,
> les noms de routes non. À compléter à chaque route nouvelle.

## Le principe

Le point d'entrée est **https://algebre.etabl-ia.fr**. Seuls sont publics la page de connexion,
sa feuille de style, les deux appels de connexion et celui de déconnexion. **Tout le reste est
derrière la garde** : sans session, une page renvoie vers `/connexion` et un appel d'API répond 401.
La session dure une heure sans activité et glisse à chaque visite. **Au 08/12, seul le navigateur
fait respecter cette heure** : le serveur ne vérifie ni l'âge du cookie, ni le compte, ni
l'appareil (audit, constats A1 à A3).

| Qui | Après la connexion | Tapé à la main : `/` |
|---|---|---|
| un élève | `/jeu-physique/?retour=/exercices` : l'Archipel-science, trois portes | la même chose |
| le parent | `/parent` | `/parent` |

## Les routes, dans l'ordre du serveur

| Adresse | Méthode | Accès | Ce qu'elle fait |
|---|---|---|---|
| `/connexion` | GET | public | la page de connexion |
| `/style.css` | GET | public | la feuille de style (la page de connexion en a besoin) |
| `/api/connexion` | POST | public | mot de passe ; répond le rôle, ou demande un code si l'appareil est inconnu |
| `/api/connexion/second-facteur` | POST | pré-session | le code d'appareil (élève) ou le code TOTP (parent) |
| `/api/deconnexion` | POST | connecté | ferme la session, renvoie `/connexion` |
| **la garde** | | | tout ce qui suit exige une session |
| `/` | GET | connecté | **l'accueil** : élève → le jeu avec `?retour=/exercices`, parent → `/parent`. Avec une question (`/?geste=…`, adresse ancienne) : la page des exercices |
| `/exercices` | GET | connecté | la page des exercices (atelier de calcul, devoirs, suivi, réglages, onglet « Jeu de sciences »). `?geste=CODE&retour=…` ouvre l'atelier d'un geste (porte de l'île des parenthèses) ; `?apercu=come` l'aperçu du parent |
| `/parent`, `/parent.html` | GET | parent | la page du parent ; un élève est renvoyé sur `/` |
| `/api/parent/*` | * | parent | 403 pour un élève |
| `/apercu/:eleve/` | GET | parent | renvoie sur `/exercices?apercu=:eleve` (c'est le « ← Exercices » du jeu ouvert comme l'enfant) |
| `/apercu/:eleve/api/progression` | GET | parent | la progression de l'enfant, lue par le jeu (étapes dorées, dragon) |
| `/apercu/:eleve/api/compte` | GET | parent | `{ identifiant, role: "parent", apercu }` : le jeu sait qu'il ne dépose rien |
| `/apercu/:eleve/api/journal` | POST | parent | 403 : un parent ne dépose jamais de journal |
| `/api/parent/eleves` | GET | parent | la liste des enfants (identifiant, classe) |
| `/api/parent/appareils` | GET | parent | les appareils connus |
| `/api/parent/appareils/:id` | DELETE | parent | oublie un appareil |
| `/api/parent/codes/:eleve` | POST | parent | un code d'appareil de dix minutes pour un enfant |
| `/api/parent/progression/:eleve` | GET | parent | la progression d'un enfant |
| `/api/parent/journal/:eleve` | GET | parent | le journal du jeu d'un enfant, résumé |
| `/api/parent/devoirs/:eleve` | GET, POST | parent | les devoirs d'un enfant |
| `/api/parent/devoirs/:eleve/:id` | PUT, DELETE | parent | un devoir |
| `/api/parent/reinitialiser/:eleve` | POST | parent | remet une compétence à zéro |
| `/api/devoirs` | GET | connecté | les devoirs du compte connecté |
| `client/` (statique) | GET | connecté | `index.html`, `js/`, `donnees/`… tout le dossier client (dont `/index.html`, qui est la page des exercices) |
| `/commun/*.js` | GET | connecté | les modules partagés avec le jeu (jamais les essais ni le reste) |
| `/jeu-physique/` | GET | connecté | sans `?retour`, renvoie sur `/jeu-physique/?retour=/exercices` ; le `#…` survit |
| `/jeu-physique/*` | GET | connecté | le jeu assemblé (`dist/` du projet du jeu, monté en lecture seule) |
| `/api/compte` | GET | connecté | qui est connecté : identifiant, rôle, classe (élève), avertissement TOTP (parent) |
| `/api/progression` | GET, PUT | connecté | la progression du compte connecté ; PUT refuse un autre compte annoncé et une base périmée |
| `/api/journal` | POST | élève | dépôt et réception du journal du jeu |

## Ce que le jeu demande à l'appli

Le jeu ne connaît l'appli que par son adresse de retour (`?retour=…`, un chemin du site). Il
lit **à côté** de cette adresse : `api/compte`, `api/progression`, `api/journal`
(`jeu-physique/src/lib/hote.js`, `depot.js`). Avec `?retour=/exercices`, ce sont les routes
`/api/…` du compte connecté ; avec `?retour=/apercu/come/`, les routes `/apercu/come/api/…`,
celles de l'enfant que le parent regarde. Le jeu n'écrit jamais la progression.

## L'audit

Fait le 08/12/2026 : **`audit-routes.md`**, à côté de ce fichier. Les portes tiennent. Le
défaut à corriger est que le serveur ne vérifie pas les sessions. S'y ajoutent deux points
moyens (limite d'essais, en-têtes) et sept mineurs. Les six points relevés ici le 07/12 y sont
repris un par un (§ 3).

- La page des exercices a des liens vers `/parent` (bandeau d'aperçu) et vers le jeu ; le jeu
  vers `retour`. Aucune page ne pointe plus vers `/` à part la déconnexion, qui va sur `/connexion`.
- Les adresses anciennes (`/?geste=…`, `/?apercu=…`) marchent encore : audit, constat C3.
