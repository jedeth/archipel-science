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

Par un relecteur neuf orienté sécurité, avec un script de reproduction contre
`creerApplication`. Ce qu'il a confirmé : la pré-session n'ouvre rien, le
cookie d'appareil est lié au compte et lu après le mot de passe seulement,
HMAC et comparaisons en temps constant, TOTP exact sur les vecteurs RFC, rejeu
refusé, traitement synchrone entre lecture et écriture des fichiers (pas de
double usage en parallèle), aucun secret dans une réponse ni le journal,
Jérôme non enfermé dehors. Verdict : « fusionnable après correction des deux
Important ».

### Les « Important », reproduits par un test puis corrigés (388 → 391 tests)

1. **Un seul cookie `appareil` par navigateur** : Saul puis Côme puis Saul sur
   le même téléphone → le code redemandé à chaque changement, et des entrées
   orphelines dans le fichier, contrairement à la conception. Correction : un
   cookie par compte (`appareil_<identifiant>`), lu sous le nom du compte dont
   le mot de passe vient d'être vérifié ; `courant` ne regarde que le cookie du parent.
2. **La limite de cinq essais TOTP vivait dans le cookie de pré-session** :
   rejouer le même cookie (ou envoyer en parallèle) remettait le compteur à
   zéro ; avec le mot de passe en main, le TOTP se forçait sans borne.
   Correction : `totp.echecs` et `totp.bloqueJusqua` dans `comptes.json`,
   écrits avant de répondre ; cinq échecs → dix minutes de blocage, remis à
   zéro au succès. Le compteur de la pré-session reste pour guider l'humain.

### Les « Minor », corrigés dans le même commit

- Cookie mal encodé → 500 (`decodeURIComponent`) : vaut « absent ».
- Le code affiché « 123 456 » était refusé tel quel : les espaces sont retirés.
- La procédure de mise en service disait « `totp` avant la reconstruction »,
  mais la commande vit dans l'image : l'ordre est corrigé partout (reconstruire,
  puis `totp` dans le nouveau conteneur).
- Huit `bcrypt.compareSync` à chaque TOTP faux gelaient le serveur une demi-
  seconde : `await bcrypt.compare`, et seulement si le code n'a pas six chiffres.
- Injection de sauts de ligne dans le journal par l'identifiant : nettoyé,
  tronqué ; la seconde route journalise l'identifiant de la pré-session.
- `second-facteur` sans pré-session effaçait une session ouverte (onglet oublié) :
  refusé sans toucher à la session.
- Commentaire faux sur cookie-session retiré ; `compte.js appareils` tient sur
  une entrée sans date.

## Déploiement

Fusion dans `main` le 05/11/2026. Reconstruction par Jérôme, puis `totp jerome`
dans le nouveau conteneur, puis un code par enfant.
