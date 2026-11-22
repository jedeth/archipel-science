# La carte dessinée — maquette

Ce document complète `CARTE.md` (épisodes, jonctions, déblocage) et `CADRAGE.md`.
Version du 22 novembre 2026.
État : **maquette à discuter**. Aucun code dans le jeu. Le programme qui la dessine est dans `maquette-carte/`.

---

## 1. La demande

Jérôme, le 22 novembre 2026 : l'accueil du jeu présente les épisodes en colonne. Il voudrait une présentation moins linéaire, une fausse carte de géographie comme dans un jeu vidéo, avec des chemins grisés, un relief en deux dimensions et un symbole par expérience. Il demande aussi comment profiter d'un grand écran, où le jeu garde aujourd'hui sa colonne de téléphone.

## 2. Ce que montre la maquette

Elle est publiée sur un canevas de design : https://claude.ai/artifact/Vbse3LdWk4EgMEehetdMuU

| Planche | Contenu |
|---|---|
| Téléphone, telle qu'elle s'ouvre | la carte défile dans l'écran ; toucher une étape change la fiche du bas |
| Téléphone, la carte entière | la même image, de haut en bas |
| Ordinateur, en largeur | les mêmes îles côte à côte, la fiche dans un volet à droite |
| Ordinateur, une activité en deux volets | schéma de mise en page, sur l'écran « mesures » de V3 |
| Les 25 pictogrammes | un par épisode, avec son titre |

Les trois dessins sont aussi dans `maquette-carte/sortie/`, lisibles dans un navigateur.

## 3. Comment la carte est construite

- **Une île par ligne** : le ressort (11 épisodes), l'eau (2), la mesure (6), la vague (6). Deux îlots dans la brume annoncent les lignes à venir.
- **Un sentier par île**, fait de cases vues de trois quarts. Il serpente d'une étape à l'autre.
- **Une étape par épisode**, signalée par un pictogramme. Le pictogramme montre l'objet de l'expérience (le lustre, la pyramide), pas la notion : il ne doit pas la révéler avant la trouvaille.
- **Trois états**, ceux de `CARTE.md` section 9 : traversé (cerne de la couleur de l'île, étoile, sentier doré), ouvert (cerne orange), en vue (gris).
- **Les liens entre les lignes** : une petite lanterne sous l'étape pour chaque jonction, éteinte tant que les deux épisodes ne sont pas traversés. Une fois allumée, un arc doré relie les deux étapes. La maquette porte les dix jonctions de `CARTE.md` qui relient des épisodes déjà codés.
- **Un pion** marque l'étape où le joueur s'est arrêté.

L'état montré est imaginé : six épisodes traversés, deux liens allumés.

## 4. Les choix faits sans validation

1. Les épisodes « suite » (3b, 5b, 6b, 7b) sont de courts embranchements du sentier du ressort. C'est ce qui rend ce sentier moins linéaire ; rien dans les scénarios ne l'impose.
2. Le premier épisode de chaque île est ouvert d'emblée.
3. Les îles s'appellent « Le ressort », « L'eau », « La mesure », « La vague ».
4. Le décor : une montagne enneigée pour le ressort, une pyramide et des colonnes pour la mesure, un phare et une plage pour la vague, un étang pour l'eau.
5. Sur téléphone, la carte se parcourt de haut en bas et s'ouvre à la hauteur du pion.

## 5. Ce qui n'est pas vérifié

- Les trois dessins ont été rendus en image et regardés. **Les planches du canevas n'ont pas été ouvertes** : la place des boutons sur les étapes et le défilement jusqu'au pion restent à constater.
- Les pictogrammes sont des premiers jets. « Le lustre de Pise » et « Le lanceur de billes » se lisent mal.
- La ligne de la vague n'a aucune lanterne : ses jonctions ne sont pas dans `CARTE.md`.
- La carte n'a été essayée sur aucun téléphone.

## 6. Les activités sur grand écran

**Constat.** Depuis le 19 novembre 2026, sur un écran large, le jeu garde la mise en page du téléphone dans une colonne centrée. Les deux tiers de l'écran restent vides.

**Ce que le code permet.** Compté le 22 novembre 2026 sur la branche `ligne-vague` : sur 325 fichiers `.svelte` d'épisodes, 137 portent les trois mêmes blocs, dans les 25 épisodes. Un bloc `ecran` contient la consigne (`ecran-consigne`), le dessin, puis le panneau des réglages et des réponses (`ecran-panneau`). Ces trois classes sont définies une seule fois, dans `src/app.css`. L'ordre des blocs n'a été lu que dans une scène (`v3/SceneMesures.svelte`).

**Proposition.**

- Écrans d'expérience : deux volets à partir de 900 points de large environ. Le dessin à gauche, sur toute la hauteur. La consigne et le panneau à droite. Grâce au squelette commun, c'est d'abord une règle de style, pas une réécriture des scènes.
- Écrans de texte (accroche, trouvaille, carte souvenir, porte) : une seule colonne, plus large.
- En haut, le fil des étapes de l'épisode. Les étapes à venir restent sans nom, pour ne rien révéler.
- Le téléphone et la tablette tenue droite ne changent pas.

**À vérifier avant de s'engager.**

- Combien de scènes ont deux dessins, ou des blocs dans un autre ordre : elles demanderont une retouche chacune. Ce compte n'est pas fait.
- Si une seule règle dans `src/app.css` suffit, ou s'il faut en plus marquer le dessin dans chaque scène.
- Les gestes au doigt sur un dessin agrandi.

**Méthode proposée.** Un seul épisode d'abord (V3). Les scripts de `jeu-physique/essais/` confirment que le téléphone n'a pas bougé ; on leur ajoute un passage à 1280 points de large.

## 7. Ce qu'il faudrait pour mettre la carte dans le jeu

1. **Une mémoire.** Des chemins grisés supposent que l'appareil retienne les épisodes traversés. L'accueil est « sans mémoire » par décision du 18 novembre 2026 : il faut la renverser.
2. Un mode « tout ouvert », pour les essais et pour un professeur.
3. Un composant Svelte qui reprend la logique de `generer.py`, et un fichier de données (sentiers, étapes, liens).
4. La carte de jonction qui s'affiche quand un lien s'allume (`CARTE.md` section 9).
5. Les tests et un script d'essai.

L'ensemble représente à peu près le travail d'un épisode. `CARTE.md` le rappelle : rien ne dit que le déblocage aide à apprendre.

## 8. Le coût, et des visuels plus riches

- La maquette représente environ 67 ko de texte écrit, contre 140 ko pour un épisode comme V3 avec ses tests et son script. En tokens, de l'ordre de 20 000 à 30 000 : c'est une estimation, sans compteur.
- Un second passage dans le même style (eau animée, pion qui marche, pictogrammes affinés) coûterait à peu près autant.
- Ce style reste du dessin par programme. Des illustrations peintes demandent un illustrateur ou des images libres. Piste relevée le 22 novembre 2026 : les paquets isométriques de Kenney sont sous licence CC0 (https://www.kenney.nl/assets/isometric-landscape). La licence de chaque paquet reste à relire avant usage.

## 9. Décisions à prendre avec Jérôme

1. Ce style de carte convient-il, ou faut-il chercher plus illustré ?
2. Renverser la décision « sans mémoire » ?
3. Les « suites » en embranchements : oui ou non ?
4. Les noms des îles.
5. Quelles jonctions pour la ligne de la vague ?
6. Deux volets sur grand écran : essai sur V3 ?
