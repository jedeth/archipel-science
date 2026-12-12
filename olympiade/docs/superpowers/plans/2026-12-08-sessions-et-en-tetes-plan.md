# Plan — tranche « sessions et en-têtes »

> Conception : `docs/superpowers/specs/2026-12-08-sessions-et-en-tetes-design.md` (validée le
> 08/12/2026). Branche `sessions-et-en-tetes`, dossier de travail `/home/molina/archipel-audit-routes`.
> En TDD : pour chaque tâche, l'essai d'abord, le voir échouer, puis le code, puis tous les essais.
> Commandes depuis `olympiade/` : `PATH=/home/molina/.nvm/versions/node/v24.12.0/bin:$PATH npm test`.

## Ce qui se règle à la création de l'application

`creerApplication` reçoit déjà `delaiEchecMs` et `horloge` pour les essais. Elle reçoit en plus
**`limiteEssais`** : `{ echecs, fenetreMs }`. Par défaut, ce sont les deux constantes en tête
de `serveur.js` (10 échecs, 15 minutes). Le serveur partagé des essais garde les valeurs par
défaut tant que les essais existants restent verts ; sinon, il reçoit une limite haute, et la
limite est essayée sur un serveur à elle.

## Tâches

1. **A1 — l'âge.**
   - Essai : une session rejouée 1 h 02 après sa dernière activité donne 401 à l'API et
     renvoie la page vers `/connexion`. Rejouée 59 minutes après, elle passe.
   - Code : une fonction `sessionValable(req)` et un intergiciel qui la consulte **avant**
     `marquerVu`. Une session non valable est vidée (champ par champ, pour que la requête
     continue comme celle d'un inconnu et que la connexion reste possible).
2. **A2, A3 — le compte et l'appareil.**
   - Essais : appareil retiré → 401. Compte supprimé → 401 sur la progression et sur le
     journal. Rôle changé → 401. Une session d'élève sans `appareil` (forgée avec le secret
     des essais, comme celles d'avant la tranche) → 401. Un parent sans TOTP garde sa session.
     Un parent avec TOTP dont on retire l'appareil perd la sienne.
   - Code : `ouvrirSession(req, compte, idAppareil)` retient `appareil`, et
     `exigeUnAppareil(compte)` dit si le compte en exige un.
3. **B1 — la limite d'essais.**
   - Essais, sur un serveur à part (limite 3 échecs, fenêtre 15 min) :
     - le quatrième essai reçoit 429 avec `Retry-After` et `erreur`, **même avec le bon mot
       de passe** ;
     - la limite vaut aussi pour le second facteur ;
     - un succès remet le compteur à zéro ;
     - après la fenêtre, on peut réessayer.
   - Code : un compteur en mémoire, par `req.ip`. Les échecs sont notés dans `echec()`, le
     compteur est effacé dans `ouvrirSession`, et le refus tombe avant bcrypt.
4. **B2, C2 — les en-têtes.**
   - Essai : une page, un fichier du jeu, une réponse de l'API et une redirection portent
     `nosniff`, `DENY`, `same-origin` et HSTS, et aucune ne porte `X-Powered-By`. L'API, y
     compris l'aperçu, répond `no-store`.
   - Code : un intergiciel en tête, `app.disable('x-powered-by')`, et `no-store` sur `/api`
     et `/apercu`.
5. **C1 — le corps.**
   - Essais :
     - 20 Ko sur `/api/connexion` donnent 413 ;
     - une requête sans session vers une adresse quelconque, avec un gros corps, est renvoyée
       sans que le corps soit lu (sur le même serveur, la requête suivante marche) ;
     - derrière la garde, une progression de 500 Ko passe.
   - Code : `express.json({ limit: '10kb' })` sur les deux routes publiques qui lisent un corps,
     et le 1 Mo après la garde.
6. **C3 — une adresse par page.**
   - Essais : `/?geste=X&retour=Y` → `/exercices?geste=X&retour=Y`, `/index.html?a=1` →
     `/exercices?a=1`, `/parent.html` → `/parent`, et `/` sans question reste l'accueil.
   - Code : les redirections, et `express.static(CLIENT, { index: false })`.
7. **C4, C5.**
   - Essais : un PUT sans `X-Progression-Compte` donne 400 et n'écrit rien (l'ancien essai à
     200 est réécrit), et un devoir modifié avec `2026-13-45` donne 400.
   - Code : l'en-tête est obligatoire, et la fonction `dateValide` sert à la création comme à
     la modification.
8. **Le dossier client.**
   - Essai : `client/` ne contient que `.html`, `.css`, `.js`, `.json` et des images.
9. **Documentation.**
   - `docs/routes.md` (le principe, les routes, la limite) et les commentaires de
     `serveur.js` : le commentaire fail2ban est corrigé.
   - `README.md`, si une commande ou un comportement décrit change.
   - Le journal principal (`COLLEGE-ET-LYCEE.md`) et `ETAT-DE-LA-PLATEFORME.md`.
10. **Navigateur.** Serveur de test sur le port 3456, données jetables, comptes bcrypt de
    coût 4, et le vrai `dist/` du jeu. Playwright :
    - élève : connexion, les portes, la carte, Giac chargé, `/exercices`, un exercice
      enregistré ;
    - parent : « voir son écran » ;
    - le message de blocage sur `/connexion`, à 390 px, en clair et en sombre.

    Chaque capture est lue. `fuser -k 3456/tcp` pour finir.
11. **Relecture** par un relecteur neuf. Chaque « Important » est reproduit par un essai avant
    d'être corrigé, chaque « Minor » consigné. Registre :
    `docs/superpowers/plans/2026-12-08-sessions-et-en-tetes-registre-execution.md`.
