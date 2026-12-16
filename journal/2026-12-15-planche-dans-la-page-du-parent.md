# La planche de relecture des cartes, depuis la page du parent — 15/12/2026

**Statut :** réalisé : PR #64 fusionnée (`4a64f91`) et en ligne le 15/12, à la demande de Jérôme
**Participants :** Jérôme (demande), Claude Code (réalisation)

## Le besoin

Après avoir relu les cartes du chantier « compléter la seconde et la 4e » par un tunnel, Jérôme :
la planche « #ocean-cartes » « serait un outil dont j'aurais besoin dans mon compte de l'appli
Archipel Science lorsque je suis connecté en tant que membre admin (compte jerome) ». Jusque-là,
aucun bouton n'y menait : on y venait en tapant l'adresse.

## Ce qui est décidé

- **Un lien dans la page du parent** (`/parent`, celle où arrive le compte jerome), section « Les
  cartes du jeu » (l'ancienne « Cartes à imprimer ») : « Ouvrir la planche de relecture », qui ouvre
  le jeu dans un nouvel onglet à `/jeu-physique/?retour=/exercices#ocean-cartes`. Les cartes à
  imprimer restent en dessous. **Pourquoi** : c'est la page du compte de Jérôme, et elle avait déjà
  la section des cartes, toujours visible.
- L'en-tête de la planche dit « du primaire au lycée » (il ne nommait que le primaire et le
  collège).
- Fait sur une branche à part, partie de `main` (`planche-pour-le-parent`), pour ne pas attendre le
  chantier des cartes. Vérifié avec un vrai serveur de l'appli sur des données jetables et un
  parent d'essai : de la connexion à la planche, sans erreur. Essais : `olympiade/test/parent-cartes.test.js`.
- Sur les demandes de Jérôme : PR #64 ouverte, fusionnée, mise en ligne (jeu recompilé, données
  sauvegardées, image d'avant gardée sous `algebre-algebre:avant-planche`, conteneur reconstruit
  parce que la page du parent est copiée dans l'image), puis la branche et son dossier supprimés.

## Ce qui a été écarté

- **Réserver la planche au parent.** **Pourquoi** : rien de secret n'y est ; elle reste ouverte,
  comme avant, à tout compte connecté qui tape l'adresse, et aucun bouton du jeu n'y mène.

## À savoir

- La planche montre les cartes de la version en ligne : 294 le matin du 15/12, 353 depuis la mise
  en ligne de la PR #65 le même jour.
