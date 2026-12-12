# Sécurité — appareils de confiance et code d'application (proposition 1)

> Écrite le 05/11/2026, validée section par section par Jérôme le même jour (« je valide tout »).
> Décisions du 05/11 : un nouvel appareil s'autorise par un code à six chiffres lu
> sur la page parent ; un appareil reste de confiance sans expiration, révocable ;
> le parent donne un code TOTP (application d'authentification) seulement depuis
> un appareil inconnu. Proposition 2 (limite d'essais, journal, en-têtes) : plus tard.

## 1. Ce qu'on construit, ce qui ne bouge pas

**Le principe** : un mot de passe ne suffit plus à entrer depuis un appareil que
le serveur ne connaît pas. La première fois sur un téléphone, il faut un second
facteur : pour un enfant, un code que son parent lit sur sa page ; pour le
parent, le code de son application d'authentification. L'appareil reçoit alors
un cookie signé, de longue durée, et le mot de passe suffit ensuite. Un
téléphone perdu se révoque depuis la page parent.

**Ne bouge pas** : le mot de passe pour tout le monde, la session d'une heure
glissante, le cookie de session, la garde, les routes du jeu et de la
progression, le client du jeu (`client/js/*`), la page parent pour tout le
reste. Zéro dépendance nouvelle : TOTP et signatures avec `node:crypto`.

**Rien ne se perd, version sécurité** : aucune mise à jour ne doit enfermer
quelqu'un dehors. Un parent dont le TOTP n'est pas encore configuré entre
comme aujourd'hui, avec un avertissement rouge sur sa page ; l'outil en ligne
de commande sait tout réparer (révoquer, régénérer, lister).

## 2. Le modèle : `data/appareils.json`, le cookie, les secrets

`data/appareils.json` (hors git, à côté de `comptes.json`) :

```json
{
  "appareils": [
    { "id": "…32 hex…", "compte": "come", "nom": "Android · Chrome", "creeLe": "2026-11-06T…", "dernierUsage": "2026-11-06T…" }
  ],
  "codes": [
    { "compte": "come", "hachage": "…sha256(code + poivre)…", "expireLe": "2026-11-06T…", "essais": 0 }
  ]
}
```

- **Le cookie `appareil`** : `id.signature`, signature = HMAC-SHA256 de l'id
  avec une clé dérivée de `SESSION_SECRET` (`sha256('appareil:' + secret)`).
  HttpOnly, Secure, SameSite strict, `maxAge` 400 jours (le plafond des
  navigateurs), **reposé à chaque connexion réussie** : sans expiration en
  pratique. Un cookie dont la signature est fausse ou dont l'id n'est plus
  dans le fichier vaut « appareil inconnu ». Un id est 16 octets aléatoires.
- **Un appareil appartient à un compte, et le cookie aussi** : `appareil_come`,
  `appareil_saul` ; sur un téléphone partagé, chacun a le sien et reste connu
  (corrigé après relecture : un seul cookie les faisait s'écraser). Le serveur relit le fichier à chaque usage,
  comme `comptes.json` : l'outil en ligne de commande agit sans redémarrage.
- **Le TOTP du parent** dans `comptes.json`, sur son compte :
  `totp: { secret: "…base32…", creeLe, dernierPas: 0 }` et
  `codesSecours: ["…bcrypt…", × 8]`. `dernierPas` interdit de rejouer un code
  déjà accepté. Le secret est en clair (c'est la nature du TOTP) : le fichier
  est déjà hors git, mode 600, et ne contient que des hachages par ailleurs.
- **Le code d'autorisation** : six chiffres, dix minutes, une seule utilisation,
  **cinq essais** puis il meurt ; stocké haché (sha256 avec le secret en poivre :
  l'espace est petit mais borné par les essais et l'expiration). Un seul code
  vivant par enfant : en générer un nouveau remplace le précédent.

## 3. Le flux de connexion

`POST /api/connexion` garde sa forme. Après un mot de passe juste :

1. **Appareil connu pour ce compte** → session ouverte, `dernierUsage` mis à
   jour, cookie reposé. Réponse inchangée `{ identifiant, role }`.
2. **Appareil inconnu** → pas de session ; une **pré-session** dans le cookie
   de session (`enAttente: { identifiant, role, essais: 0 }`, valable
   dix minutes) et la réponse `{ secondFacteur: 'code' | 'totp' }`.
3. `POST /api/connexion/second-facteur` avec `{ code }` :
   - élève : le code d'autorisation vivant de ce compte (haché, comparé en
     temps constant), `essais` incrémenté dans le fichier ; au cinquième
     échec le code est supprimé ;
   - parent : un TOTP (fenêtre ± un pas de 30 s, pas déjà consommé) ou un
     code de secours (bcrypt, consommé, tenté seulement si le code n'a pas
     six chiffres) ; cinq échecs → le compte attend dix minutes, compteur
     dans `comptes.json` (`totp.echecs`, `totp.bloqueJusqua`), pas dans le
     cookie (corrigé après relecture) ; le même délai d'une demi-seconde par échec ;
   - succès : l'appareil est créé (`nom` = famille d'OS et navigateur lus dans
     le User-Agent, en clair pour l'humain, rien de plus), le cookie posé, la
     session ouverte, `enAttente` effacé. Réponse `{ identifiant, role }`.
4. Un parent **sans TOTP configuré** entre à l'étape 1 comme aujourd'hui, avec
   `avertissement: 'totp'` dans la réponse de `/api/compte` : la page parent
   affiche un bandeau rouge « Active le code d'application : `outils/compte.js totp jerome` ».

**`connexion.html`** gagne une seconde étape, sur la même page : après le mot
de passe, si le serveur demande un second facteur, le formulaire se replie et
un champ « Code » apparaît, avec le texte qui convient : « Ce téléphone est
nouveau. Demande un code à ton parent. » ou « Donne le code de ton application
d'authentification, ou un code de secours. ». Clavier numérique, six chiffres,
erreur en rouge, nombre d'essais restants.

## 4. La page parent : les appareils

Nouvelle section **Appareils**, après Réinitialiser :

- Pour chaque enfant (onglet courant) et pour le parent lui-même : la liste
  des appareils (nom, créé le, dernière utilisation), un bouton **Retirer**
  par appareil (confirmation). Retirer son propre appareil courant : le
  prochain mot de passe redemandera le TOTP.
- Pour un enfant : **Autoriser un nouvel appareil** → le code à six chiffres,
  en gros, avec « valable 10 minutes, une seule fois » et un compte à rebours ;
  un bouton pour en générer un autre.
- Routes, derrière la garde `parent` : `GET /api/parent/appareils` (tous,
  groupés par compte), `DELETE /api/parent/appareils/:id`,
  `POST /api/parent/codes/:eleve` → `{ code, expireLe }` (le code n'est rendu
  qu'une fois : le serveur n'en garde que le hachage).
- Retirer un appareil ne coupe pas une session déjà ouverte (une heure au
  plus) : même règle qu'aujourd'hui pour un compte supprimé, dite à l'écran.

## 5. L'outil en ligne de commande

`outils/compte.js` gagne quatre commandes, toutes avec `DATA` honoré :

| Commande | Effet |
|---|---|
| `totp <parent>` | génère un secret (20 octets, base32), l'affiche en groupes de quatre pour la saisie dans l'application, avec le lien `otpauth://…` ; génère et affiche **une fois** huit codes de secours ; remplace l'ancien secret s'il existe (téléphone perdu) |
| `appareils [identifiant]` | liste les appareils (id court, compte, nom, dates) |
| `revoquer <id-court>` | retire un appareil (ou `tout <identifiant>`) |
| `code <eleve>` | génère un code d'autorisation sans passer par la page parent (dépannage) |

Pas de QR code dans le terminal (un encodeur QR à la main n'en vaut pas la
peine) : la clé se tape dans l'application, une fois ; si c'est trop pénible
à l'usage, on ajoutera l'image.

## 6. Les règles de sécurité des détails

- Comparaisons en temps constant (`crypto.timingSafeEqual`) pour les codes et
  la signature du cookie ; aléa par `crypto.randomBytes`.
- Le TOTP suit RFC 6238 (HMAC-SHA1, 30 s, 6 chiffres), vérifié sur les vecteurs
  de la RFC ; un pas accepté est mémorisé (`dernierPas`) et ne repasse pas.
- Les codes d'autorisation expirés sont purgés à chaque écriture du fichier.
- Les échecs de second facteur se journalisent comme ceux du mot de passe
  (`console.warn` avec l'adresse) : la proposition 2 en fera un journal lisible.
- Le cookie `appareil` n'est jamais lu avant que le mot de passe soit juste :
  il ne dit rien à qui n'a pas le mot de passe.
- `express.static` ne sert pas `data/` ; le fichier d'appareils suit
  `comptes.json` dans `outils/sauvegarde.sh`.

## 7. Les tests

- `test/totp.test.js` : les vecteurs de la RFC 6238 (SHA1), la fenêtre ± 1,
  le rejeu refusé, base32 aller-retour, les codes de secours.
- `test/serveur.test.js`, étendu : mot de passe juste sans cookie → second
  facteur ; mauvais code × 5 → code mort, puis bon code refusé ; bon code →
  cookie posé, session ouverte ; connexion suivante avec le cookie → directe ;
  cookie à signature fausse → second facteur ; cookie d'un autre compte →
  second facteur ; révocation → second facteur ; parent avec TOTP → `totp`,
  code juste, code rejoué refusé, code de secours consommé ; parent sans TOTP →
  entre, avec l'avertissement ; pré-session expirée → 401.
- `test/compte.test.js` : les quatre commandes (fonctions pures sur les listes).
- Vérification visuelle : `connexion.html` (deux étapes, erreurs), la section
  Appareils de la page parent, à 390 px, clair et sombre, captures lues.

## 8. Mise en service, dans cet ordre

1. Fusion dans `main`, reconstruction du conteneur. Jérôme entre avec son mot
   de passe seul (pas encore de TOTP : rien ne l'enferme dehors), sa page le
   lui rappelle en rouge.
2. Dans le **nouveau** conteneur (l'image embarque `outils/`, l'ancien n'a
   pas la commande) : `sudo docker compose exec algebre node outils/compte.js totp jerome`,
   la clé dans l'application, les codes de secours rangés. Sa prochaine
   connexion demande le TOTP → son téléphone devient de confiance.
3. Pour chaque enfant : un code depuis la page parent, tapé une fois.
(Corrigé après relecture : l'ordre initial, « totp avant la reconstruction », ne marchait pas.)

## Hors périmètre

Limite d'essais sur le mot de passe, verrou progressif, journal des
connexions lisible, en-têtes de sécurité (proposition 2). Passkeys. QR code
dans le terminal. Expiration des sessions à la révocation.
