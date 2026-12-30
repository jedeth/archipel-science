# La mise en ligne du 29/12 : les familles, et le rangement des comptes — 29/12/2026

**Statut :** réalisé (en ligne `679c4ca`, le 29/12 à 4 h 30, heure de Paris)
**Participants :** Jérôme (décidé, depuis son téléphone), Claude Code (fait, sur le serveur)

## Le besoin

Depuis le 27/12, sept comptes en ligne, aucun avec de clé `famille` : **`rodolphe`, le père de
Garance, voyait la progression, le journal, les devoirs et l'écran de Côme, Saül et Lélio**, voyait
tous les appareils de tous les comptes, et pouvait en couper n'importe lequel. La branche `familles`
corrigeait le défaut depuis le 27, mais n'était ni fusionnée, ni en ligne.

## Sans GitHub, pour une fois

Jérôme était sur son téléphone, par Termius. `gh` n'est pas authentifié sur le serveur, et
l'authentification par navigateur n'a pas abouti depuis le téléphone. **On a donc fusionné en local
et poussé `main` directement** — `main` n'est pas protégée. Les corps de PR préparés le 27/12 dans
`/home/molina/brouillons-gardes/` **sont devenus les messages des commits de fusion** : rien n'est
perdu, tout est dans l'histoire du dépôt.

Deux fusions, dans cet ordre :

- `familles` (`576c088`) → `82a5050`, en avance rapide sur `22a1e68`, sans conflit ;
- `mise-en-ligne-27-12` (`63fea5a`) → `679c4ca`, **un conflit** dans `journal/README.md` : les deux
  branches y ajoutaient chacune leur ligne du 27/12. Résolu en gardant les deux, la note de mise en
  ligne (16 h 46) au-dessus de celle de `familles`.

`npm test` sur la `main` fusionnée avant la poussée : **66, 710 et 4 869, tous verts**.

## La mise en ligne

Selon `MISE-EN-SERVICE.md` ; les heures sont celles du serveur (UTC).

- **Mis de côté** (3 h 29) : les données dans `/root/algebre-data-avant-2026-12-29-0329` ; l'image en
  service (celle de `22a1e68`) sous `algebre-algebre:avant-2026-12-29-0329`.
- **Le clone servi** était déjà à `679c4ca` : la fusion y avait été faite. `git pull --ff-only` dit
  « Already up to date ».
- **Le jeu** reconstruit : `dist/version.json` dit `{"date":"29/12","commit":"679c4ca"}` ; `dist/sw.js`
  porte **239 fichiers**, version `8481beeaaa0da724` (239 aussi les 23 et 27/12). `jeu-physique/` n'a
  pourtant pas changé — c'est `olympiade/` qui impose la reconstruction, § 3.
- **Le conteneur** : `docker compose up -d --build`.

## Ce qui est vérifié

- Conteneur `healthy` ; son journal dit « Copie hors ligne : le jeu et l'appli s'accordent (9 fichiers
  de l'appli) ».
- `https://algebre.etabl-ia.fr/api/etat` donne `{"enLigne":true,"version":{"date":"29/12","commit":"679c4ca"}}`.
- Sans session, `/`, `/exercices`, `/parent` et `/jeu-physique/` redirigent en 302 vers `/connexion`.
- Les données sont identiques, fichier pour fichier, à la copie faite juste avant (`diff -r`).
- **Pas vérifié** : rien de connecté. À essayer avec le compte `test`, jamais celui d'un enfant.

## Le rangement des familles

Fait juste après la mise en ligne, dans cet ordre, comme l'impose le § 5 de
`journal/2026-12-27-familles.md`. `lister` avant : les sept comptes **tous `SANS FAMILLE`**.

    famille jerome molina / come / saul / lelio ; super-admin jerome oui
    famille rodolphe rodolphe ; famille garance rodolphe
    creer demo parent ; famille demo demo ; famille test demo

`lister` après : **plus aucun `SANS FAMILLE`**, huit comptes, trois familles — `molina` (jerome super
admin, come, saul, lelio), `rodolphe` (rodolphe, garance), `demo` (demo, test).

**La fuite est fermée** : `rodolphe` ne voit plus que `garance`.

## Le compte `demo` et son mot de passe

Jérôme l'a demandé pendant la séance : « crée le compte demo avec un mot de passe que tu m'envoies
par mail ». Fait, mais **sans que le mot de passe traverse la session** : un script jetable l'a
fabriqué (8 syllabes consonne-voyelle en 4 groupes, plus deux chiffres, ~57 bits : solide et typable
devant des visiteurs), l'a passé par un tube à `compte.js creer` puis à l'API Brevo, et n'a jamais
rien affiché. Le script a été détruit (`shred`) ; la clé Brevo a été lue dans `/etc/brevo-relay.env`
sans être affichée non plus ; rien dans `syslog` ni dans le journal du relais.

Le courriel est parti à `jedeth@gmail.com` (Brevo HTTP 201). Il porte deux avertissements : **le mot
de passe y est en clair**, donc à changer (`compte.js mot-de-passe demo`) ou à supprimer ; et tant que
`demo` n'a pas de code d'application, sa page du parent porte le bandeau orange — `compte.js totp demo`
l'enlève, utile avant une démonstration.

## Revenir en arrière

`MISE-EN-SERVICE.md` § 5, avec le commit `22a1e68` et l'image `algebre-algebre:avant-2026-12-29-0329` ;
les données d'avant dans `/root/algebre-data-avant-2026-12-29-0329`, seulement si elles sont en cause.

## Questions ouvertes

- **Essayer cette version en se connectant**, avec le compte `test` : la page du parent de `demo`, et
  que `rodolphe` ne voie bien que `garance`. — Jérôme.
- **La rotation du secret TOTP de `jerome`**, apparu en clair dans une sortie de session le 27/12.
  Toujours à faire.
- **La branche `visite-guidee`** (`e2b9b69`) n'a pas bougé : la conception attend l'accord de Jérôme,
  et rien ne doit être construit avant.
- **L'ordre entre la visite guidée et « commenter en jouant »** n'est toujours pas tranché.
