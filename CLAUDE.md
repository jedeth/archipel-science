# Archipel science : ce que Claude Code lit en ouvrant le dépôt

## Reprendre

Lire d'abord `PROCHAINE-TRANCHE.md` (depuis le 16/12/2026) : la boîte aux lettres de claude.ai, qui
conçoit, vers Claude Code, qui construit ; elle répond aux questions du dernier journal et dit la
tranche à faire (`BOUCLE-DE-TRAVAIL.md` dit qui fait quoi). Puis l'index du journal, `journal/README.md` : une ligne par décision et les
questions ouvertes. Puis, si besoin, `ETAT-DE-LA-PLATEFORME.md` (la carte d'entrée du dépôt, son § 10 pour
chaque séance). L'appli de `olympiade/` a son propre `olympiade/CLAUDE.md`. **Depuis le retrait du 23/12/2026,
le jeu est l'appli** : `olympiade/` ne garde que le serveur, la page du parent et la page de connexion
(`journal/2026-12-23-retrait.md`).

## La règle du travail en local (décidée par Jérôme le 16/12/2026)

Le travail se fait sur le PC de Jérôme (`INSTALLER-EN-LOCAL.md`) ; le serveur ne reçoit plus que
des mises en ligne.

1. Les branches partent de `main`, une tranche par branche.
2. `npm test` vert à la racine avant de pousser.
3. Une PR sur GitHub ; **la fusion est faite par Jérôme**.
4. La mise en ligne se fait depuis le serveur, à la demande de Jérôme, selon `UN-SEUL-DEPOT.md`
   (§ 6) ; depuis la route A, le build du jeu d'abord, puis le conteneur.
5. **Jamais les comptes des enfants, jamais de mot de passe dans le dépôt.** Rien ne se copie du
   serveur vers le PC : ni `olympiade/.env`, ni les données, ni les sauvegardes. Le PC part de
   données vides et de comptes de test locaux.

Sur ce PC, Blender se lance en batch ; les captures sont dans `jeu-physique/essais/captures`
(`USINE-LOCALE.md` : `py -3.12`, pas `python` ; Blender par son chemin complet).

## Les règles qui ne changent pas

- Rien en ligne sans l'accord de Jérôme. Une carte n'est validée que par Jérôme.
- Commentaires et documents en français.
- Clés de notions et identifiants d'étapes : on ajoute, on ne renomme jamais.
- Les fichiers fabriqués (`src/ocean/catalogue.js`, `cartes.js`, `figures.js`,
  `commun/titres-du-jeu.js`) ne se modifient jamais à la main.
- Dater avec `date` ou `git log`.
- Tenir le journal (`journal/`) au fil des décisions, et `ETAT-DE-LA-PLATEFORME.md` à la fin d'un
  chantier qui en change un chiffre.
