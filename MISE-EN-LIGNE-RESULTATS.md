# Mise en ligne — résultats de la séance du 19 novembre 2026

Compte rendu demandé par `MISE-EN-LIGNE-CONSIGNE.md` (section 7). Rédigé par Claude Code
sur le serveur. Sans adresse, nom d'utilisateur, chemin de clé ni secret : le dépôt a
vocation à devenir public.

## 1. État des lieux (étape 4.1)

| Point | Constat |
|---|---|
| Système | Ubuntu 22.04.5 LTS, noyau 5.15 |
| Disque | 12 Go libres sur 54 |
| Git | 2.34.1 |
| Node avant la séance | 20.20.2 et npm 10.8.2, installés par nvm (trop anciens pour Vite 8) |
| Serveur web | Traefik v3.3 dans Docker, HTTPS par Let's Encrypt ; un conteneur et un sous-domaine par site |
| Compression | aucune réglée dans Traefik |
| Accès GitHub | aucun pour ce dépôt au départ |
| Activités pédagogiques | l'exerciseur familial (site à onglets, derrière une connexion) |

## 2. Ce qui a été fait

1. **Node 24.12.0 et npm 11.6.2**, les versions des PC, installés par nvm pour
   l'utilisateur de développement seulement. Le Node par défaut de cet utilisateur et
   celui du système n'ont pas changé : on passe au 24 par `nvm use 24.12.0`.
2. **Une clé de déploiement** réservée à ce dépôt, avec l'accès en écriture, créée par
   Jérôme (l'agent n'a pas le droit de fabriquer lui-même un identifiant) et déclarée
   dans GitHub ; un alias SSH dédié.
3. **Clonage** dans le dossier personnel de l'utilisateur de développement. `main` au
   commit `9cffaba`, plus récent que celui de la consigne (`e931e9e`) : c'est l'épisode
   3a, décrit en section 9 de la consigne. Giac présent (19 Mo). `git status` vide après
   le clonage : pas de piège de fins de ligne.
4. **`npm ci`** : passé, aucune vulnérabilité, `package-lock.json` inchangé. npm propose
   la 11.21.3 : refusé, pour rester sur la version des PC.
5. **`npm test`** : 108 tests passants (8 fichiers).
6. **`npm run build`** : passé ; `dist/` fait 21 Mo, dont 19 pour Giac ; adresses
   relatives (`./assets/…`) ; l'avertissement « chunks larger than 500 kB », attendu.
7. **Essai provisoire** (étape 4.5) : `npx vite preview` sur `localhost` seulement, et
   un tunnel SSH depuis le PC de Jérôme. Rien d'exposé.

## 3. Mesures (étape 4.5)

Dans Chromium, sur le serveur, au format du téléphone (384 × 750) :

| Chargement | Transféré | Giac | Réseau calme après |
|---|---|---|---|
| Premier | 6,5 Mo | réponse 200, compressé par `vite preview` (19 Mo bruts) | 3,1 s |
| Deuxième | 1 Ko | réponse 304 : gardé en cache, revalidé par son étiquette | 0,9 s |

Le jeu affiche « Giac prêt en 1499 ms ». Aucune erreur dans la console.

Par Jérôme, depuis son PC, à travers le tunnel :

- le jeu s'ouvre ; **la scène 1 de l'épisode 1 se joue à la souris** ;
- **sur grand écran, la page occupe toute la largeur et les animations débordent** : il
  faut faire défiler. En simulant un téléphone dans le navigateur, le jeu redevient
  utilisable. C'est le défaut connu de la section 4.5 ; la mise en page adaptée aux
  grands écrans est remise à plus tard, par décision de Jérôme.

## 4. Après l'essai : le jeu dans l'appli des enfants

Décision de Jérôme : le jeu rejoint l'exerciseur familial (c'est le « dans un onglet,
cadre familial » de la consigne). Fait dans le dépôt de l'exerciseur, pas dans celui-ci :

- l'exerciseur sert le `dist/` de ce projet sous `/jeu-physique/`, **derrière sa
  connexion** : seuls les comptes de la famille l'ouvrent ;
- une **carte dans son onglet Problèmes** l'ouvre dans sa propre page (pas de cadre
  intégré, comme la consigne le préférait) ;
- le conteneur de l'exerciseur lit le dossier `jeu-physique` de ce clone **en lecture
  seule** : relancer `npm run build` ici suffit à mettre le jeu à jour en ligne.

Aucun fichier de ce dépôt n'a été modifié pour cela, et le code du jeu n'a pas été touché.

Mis en ligne le 19 novembre 2026, avec la **compression** activée par Traefik sur le seul
routeur de l'exerciseur (accord de Jérôme). Constaté par Jérôme : **Giac arrive bien
compressé**, et **le jeu fonctionne sur son téléphone**, depuis l'exerciseur.

## 5. Problèmes rencontrés

- Node trop ancien sur le serveur : réglé par nvm, pour l'utilisateur de développement.
- Pas d'accès GitHub : clé de déploiement créée et déclarée par Jérôme.

## 6. Ce qui reste incertain, ou à décider

- **Temps de chargement réel sur le téléphone**, par le réseau mobile : non mesuré.
- **Mise en page sur grand écran** : à concevoir.
- **Lien de retour** : le jeu n'a pas de bouton vers l'exerciseur ; le « Retour » du
  navigateur y ramène.
- Les points des sections 5 et 9.3 de la consigne restent ouverts.

## 7. Critères de réussite (section 6 de la consigne)

- [x] Le dépôt est cloné, la branche `main` est à jour.
- [x] `npm ci`, `npm test` et `npm run build` passent sur le serveur.
- [x] Le jeu s'ouvre dans un navigateur depuis un PC, et la scène 1 de l'épisode 1 se joue à la souris.
- [x] Le poids transféré pour Giac est noté : 6,5 Mo au premier chargement, 1 Ko au deuxième (essai par tunnel) ; compressé aussi une fois en ligne.
- [x] Mise en ligne durable : le jeu s'ouvre depuis le téléphone de Jérôme.
- [x] Rien d'autre n'a changé sur le serveur sans l'accord de Jérôme (Node pour l'utilisateur de développement, clé de déploiement, intégration à l'exerciseur et compression : tous approuvés).
