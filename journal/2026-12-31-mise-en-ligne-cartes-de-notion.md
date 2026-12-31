# Mise en ligne des cartes de notion du lycée et des dessins qui se jouent — 31 décembre 2026

À la demande de Jérôme (« j'ai mergé la 128, mets en ligne »), le 31/12 à 14 h 35 UTC (15 h 35 à Paris).

## Ce qui est en ligne

`main` à `c8de922` : les PR #127 (322 cartes de notion du lycée, 321 dessins) et #128 (les 54 dessins qui
se jouent), fusionnées par Jérôme. Avant : `567a0d9` (PR #126, en ligne le 31/12 vers 13 h 20 à Paris,
notée ici faute de l'avoir été ailleurs).

## Comment

- Seul le jeu a changé entre `567a0d9` et `c8de922` (hors documents) : le clone servi avancé sur `main`
  (`git merge --ff-only`), puis `npm run build` dans `jeu-physique/`. **Conteneur non recréé**, comme pour
  #125 et #126.
- Vérifié : conteneur resté sain, `/connexion` répond 200, le site sert la nouvelle copie hors ligne
  (253 fichiers, version `e1be727b097a262a`). **Pas vérifié** : aucune carte rejouée en ligne avec un
  compte ; les bancs ont tourné sur la branche, pas sur le site.

## Retour arrière

Revenir à `567a0d9` dans le clone servi et rebâtir le jeu. Image d'avant :
`algebre-algebre:avant-2026-12-31-1434-dessins-qui-se-jouent`. Copie des données d'avant, sur le serveur :
`/root/algebre-data-avant-2026-12-31-1434-dessins-qui-se-jouent`.

## Ce qui attend Jérôme

Relire en jouant les deux écarts de la PR #128 (`2026-12-31-dessins-qui-se-jouent.md`) : les vrais boutons
sous la brique, le cadre coupé sous la scène. Et les questions de la PR #127
(`2026-12-31-cartes-de-notion-completes.md`).
