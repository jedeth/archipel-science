# Tranche « sessions et en-têtes » — des sessions que le serveur vérifie

> Écrite le 08/12/2026, à partir de l'audit du même jour (`docs/audit-routes.md`), après les
> trois décisions de Jérôme : **pas de plafond absolu** de session, **d'accord** pour que
> chacun retape son mot de passe une fois à la mise en ligne, **limite d'essais dans l'appli**.
> Branche `sessions-et-en-tetes` (partie de `main`, l'audit fusionné dedans).
> Un seul fichier de code touché pour l'essentiel : `serveur.js`. Aucune dépendance de plus.

## 1. Le périmètre

| Constat de l'audit | Dans la tranche |
|---|---|
| A1 à A3 : le serveur ne vérifie pas les sessions | **oui**, § 2 : c'est le cœur |
| B1 : aucune limite d'essais | **oui**, § 3 |
| B2 : aucun en-tête de sécurité | **oui**, § 4 |
| C1 : corps lu avant la garde · C2 : pas de `no-store` | **oui**, § 4 |
| C3 : doublons d'adresses · C4 : en-tête du compte facultatif · C5 : date de devoir | **oui**, § 5 |
| C6 : un identifiant inconnu répond plus vite | **non** : les identifiants sont des prénoms, et la limite d'essais retire son intérêt à la manœuvre |
| C7 : `maquettes/` dans le build du jeu | **non** : côté jeu, à part |
| La CSP (politique des contenus) | **non** : Giac (WebAssembly) demande un réglage fin et un essai à part |

Ce que la tranche ne change pas :
- la session reste un **cookie signé, sans registre côté serveur** ;
- les pages et le jeu ne changent pas. Ils savent déjà réagir à un 401 : `stockage.js` renvoie
  à la connexion, `depot.js` et `hote.js` du jeu s'arrêtent poliment.

## 2. La garde qui vérifie (A1, A2, A3)

**Ce que la session retient.** Aujourd'hui, la session contient `{ identifiant, role, vu }`.
Elle retiendra aussi **`appareil`** : l'id de l'appareil de confiance par lequel elle s'est
ouverte. Ce champ est posé à l'entrée par un appareil connu ou après un second facteur réussi.
Le parent sans TOTP n'a pas d'appareil, donc pas de champ.

**Ce que le serveur vérifie, à chaque requête** qui présente une session :

1. **L'âge.** La dernière minute d'activité (`vu`) date de moins d'une heure, plus une minute
   de tolérance. `vu` est arrondie à la minute, et le navigateur compte son heure depuis le
   dernier cookie reçu : la minute évite qu'un serveur strict coupe une seconde avant le
   navigateur.
2. **Le compte.** Il existe toujours dans `comptes.json`, avec le même rôle.
3. **L'appareil.** Si le compte en exige un (un élève, ou un parent qui a activé son TOTP), la
   session porte un `appareil`, et cet appareil figure toujours dans `appareils.json` pour ce
   compte.

Si une vérification échoue, la session est effacée. La requête continue alors **comme celle
d'un inconnu** : la page va vers `/connexion`, l'API répond 401, la connexion reste possible.

**L'ordre compte.** Cette vérification passe **avant** le « marquage » de la minute
d'activité. Aujourd'hui, ce marquage rafraîchit la minute de toute session, même vieille d'un
mois, et c'est précisément ce qui rend A1 possible.

**Le coût.** Deux petits fichiers relus par requête. Le serveur relit déjà `comptes.json` dans
plusieurs routes, et le jeu ouvre quelques dizaines de fichiers au démarrage : c'est
négligeable. Pas de mémoire cache : un fichier relu est toujours juste, même après un
`compte.js` lancé à côté.

**À la mise en ligne.** Les sessions d'avant n'ont pas de champ `appareil` : chacun retape son
mot de passe une fois (accord de Jérôme). Aucun code d'appareil n'est redemandé, puisque les
cookies d'appareil restent valables. Seule exception : le parent sans TOTP n'exige pas
d'appareil, sa session survit donc. C'est le cas d'aucun compte aujourd'hui.

**Effets voulus :**
- un cookie copié meurt une heure après son dernier usage ;
- retirer un appareil depuis la page du parent coupe sa session à la requête suivante ;
- supprimer un compte, ou changer son rôle, coupe ses sessions ;
- un parent qui active son TOTP voit ses sessions sans appareil se fermer.

## 3. La limite d'essais (B1)

- **On compte les échecs par adresse IP** (celle que Traefik transmet, déjà dans `req.ip`). Un
  échec, c'est un mauvais mot de passe ou un mauvais second facteur.
- **10 échecs en 15 minutes** : l'adresse reçoit **429** pendant le reste du quart d'heure, avec
  un en-tête `Retry-After` et `{ erreur: "Trop d'essais depuis cette connexion : attends un
  quart d'heure." }`. La page de connexion affiche déjà `erreur` telle quelle.
- **Le refus tombe avant bcrypt** : une rafale ne coûte plus de calcul au serveur.
- **Une connexion réussie efface le compteur** de son adresse. Toute la famille partage la même
  box : un enfant qui a raté quelques fois, puis réussi, ne bloque pas son frère. 10 échecs en
  15 minutes, c'est large pour un humain.
- Le compteur vit **en mémoire** : un redémarrage l'efface, c'est assumé. Pour qu'il ne puisse
  pas grossir sans fin, les adresses dont tous les échecs sont périmés sont retirées au passage.
- Les deux seuils sont deux constantes en tête de `serveur.js`.
- Le blocage du TOTP (par compte) et la mort du code d'appareil au cinquième essai restent
  inchangés.
- Le commentaire « fail2ban peut s'en servir » est corrigé : le journal reste écrit, mais rien
  ne le lit.

## 4. Les en-têtes, le corps, le cache (B2, C1, C2)

**Sur toutes les réponses :**

| En-tête | Valeur | Pourquoi |
|---|---|---|
| `X-Content-Type-Options` | `nosniff` | un fichier n'est lu que pour ce qu'il dit être. Vérifié : tous les fichiers du jeu (js, css, woff, woff2, ttf, jpg, png, html) ont un type connu |
| `X-Frame-Options` | `DENY` | aucune page ne peut être mise dans un cadre d'un autre site. Aucune page de l'appli ni du jeu n'utilise de cadre (vérifié) |
| `Referrer-Policy` | `same-origin` | les adresses (`?apercu=come`…) ne partent pas vers d'autres sites |
| `Strict-Transport-Security` | `max-age=31536000` | toujours en HTTPS pendant un an. **Sans `includeSubDomains`** : les autres sous-domaines d'etabl-ia.fr ne sont pas à nous |
| `X-Powered-By` | retiré | inutile d'annoncer Express |

**Le corps JSON (C1).** Il n'est plus lu avant la garde. Les trois routes publiques (connexion,
second facteur, déconnexion) lisent au plus **10 Ko**. Derrière la garde, la limite reste 1 Mo,
pour la progression et le journal.

**Le cache (C2).** `Cache-Control: no-store` sur `/api/…` et `/apercu/…/api/…` : sur un
appareil partagé, rien d'un enfant ne reste dans le cache du navigateur.

## 5. Le ménage (C3, C4, C5)

- **Une adresse par page (C3)**, par des redirections 302 qui gardent la question :
  - `/?geste=X&retour=…` devient `/exercices?geste=X&retour=…` (les anciens favoris marchent) ;
  - `/index.html` (avec ou sans question) devient `/exercices` ;
  - `/parent.html` devient `/parent`.

  Le dossier `client/` ne sert plus sa page d'index tout seul.
- **L'en-tête du compte devient obligatoire (C4).** Un `PUT /api/progression` sans
  `X-Progression-Compte` reçoit 400. Vérifié dans `stockage.js` : une page qui ne sait pas qui
  est connecté garde sa copie locale et la marque « en attente ». Rien ne se perd.
- **La date d'un devoir modifié (C5)** passe par la même vérification qu'à la création.
- **Un essai de plus** (§ 3 de l'audit) : `client/` ne contient que des `.html`, `.css`, `.js`,
  `.json` et des images. Un fichier posé là par mégarde fait échouer les essais.

## 6. Vérifications

- **En TDD.** Chaque constat est reproduit par un essai qui échoue avant d'être corrigé :
  - une session rejouée 1 h 02 après ;
  - un appareil retiré, un compte supprimé, un rôle changé ;
  - une session d'élève sans appareil ;
  - le onzième échec, la remise à zéro par un succès, la fin du quart d'heure ;
  - les en-têtes ;
  - un corps de 20 Ko sur la connexion ;
  - les redirections, l'en-tête obligatoire, la date impossible.

  L'heure est déjà injectable (`horloge`). Les tests existants ouvrent tous leurs sessions par
  une vraie connexion : ils doivent rester verts sans retouche. **Une exception, voulue** :
  l'essai qui garantit qu'une page sans `X-Progression-Compte` enregistre encore (200)
  devient celui de C4 (400).
- **Dans un navigateur** (Playwright, serveur de test sur le port 3456) :
  - connexion d'un élève, les portes du jeu, Giac chargé malgré `nosniff`, `/exercices`, un
    exercice enregistré ;
  - le parent, « voir son écran » ;
  - le message du 429 sur la page de connexion, à 390 px, en clair et en sombre. Chaque
    capture est lue.
- **Relecture** par un relecteur neuf, chaque « Important » reproduit par un essai avant d'être
  corrigé, et un registre d'exécution.

## 7. La mise en ligne

Jérôme fusionne la branche, puis reconstruit le conteneur, avec son accord, depuis `olympiade/`.

- **Rien à migrer** : aucun fichier de données ne change de forme.
- **Conséquence visible** : chaque compte retape son mot de passe une fois.
- **Retour arrière** : l'image précédente. Le retour ne touche aucune donnée : un champ
  `appareil` dans un cookie est simplement ignoré par l'ancien serveur.
