# Sécurité — appareils de confiance et TOTP — registre d'exécution

> Exécutée le 05/11/2026 sur la branche `securite-appareils`, d'après
> `2026-11-05-securite-appareils-totp.md`. Conception :
> `../specs/2026-11-05-securite-appareils-totp-design.md`.

## Ce qui a été fait

| Tâche | Commit | Tests |
|---|---|---|
| 1. `outils/securite.js` | `be72555` | `test/securite.test.js` (7) : vecteurs RFC 6238, fenêtre, rejeu, base32, signatures |
| 2. Serveur | `d8dcc94` | `test/serveur.test.js` (+6) : le flux complet, les Review Focus 1 à 6 |
| 3. `compte.js` | `4d98ad7` | `test/compte.test.js` (+4) |
| 4. Pages | `15f16ba` | captures 390 px clair/sombre, lues |
| 5. Documentation | `711bf9a` + REPRISE | — |

`npm test` : 371 → **388** tests, verts à chaque commit.

## Les écarts avec le plan

- **Les tests existants n'ont pas changé d'assertion** : le helper `connexion`
  joue le second facteur (il demande un code à un parent de test sans TOTP),
  et `motDePasse` / `secondFacteur` servent aux tests nouveaux. Les cookies
  s'enchaînent comme dans un navigateur : sans cela, le compteur d'essais de
  la pré-session (dans le cookie de session signé) repartait de zéro.
- **Le compteur d'essais vit deux fois** : dans la pré-session (cinq échecs →
  retour au mot de passe) et, pour un code enfant, dans le fichier (cinq
  mauvais codes → le code meurt, même si l'attaquant ne renvoie jamais le
  cookie). C'est le second qui protège.
- **`nomAppareil`** ne garde que la famille d'OS et le navigateur : pas de
  version, rien qui serve d'empreinte.
- **Le parent sans TOTP ne crée pas d'appareil** : il entre sans second
  facteur, donc aucun appareil n'est « de confiance » pour lui tant qu'il n'a
  pas activé son code ; la section Appareils le montre (« Aucun appareil connu »).

## Vérification visuelle

Serveur de test (port 3456, données jetables, un parent `papa` sans TOTP et un
élève `essai`), Playwright à 390 px, clair et sombre, dix captures lues : la
page parent avec le bandeau rouge et la section Appareils vide ; la seconde
étape de connexion et son texte ; un mauvais code (« Encore 4 essais ») ; le
code généré en gros avec son compte à rebours ; l'appareil listé (« Linux ·
Chrome », vu, connu depuis) puis retiré ; la reconnexion directe vérifiée par
le script. Aucun défilement horizontal ; la seule erreur de console est le 401
du mauvais code, attendu.

## Relecture

(à compléter)
