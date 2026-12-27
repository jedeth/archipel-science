# La visite guidée et l'avis des nouveautés — conception

**Date :** 27/12/2026, le soir (serveur).
**Statut : CONCEPTION EN COURS.** Rien n'est construit, rien n'est planifié. Le fichier est écrit
pour qu'on puisse reprendre la conversation telle quelle, Jérôme ayant à éteindre le serveur.
**Participants :** Jérôme (demande et décisions), Claude Code (questions et relevés).
**Reprendre à :** la question ouverte n° 1 ci-dessous.

## Le besoin, dans les mots de Jérôme

« Améliorer mes conditions de suivi des évolutions de l'appli. » À l'ouverture de sa page parent, un
avis lui relate les modifications de l'appli ; une **visite de type « tour du propriétaire »** lui est
**proposée** pour aller les voir, et n'est **faite qu'à sa demande**.

**Le pourquoi, de sa main :** « la différence entre lire une PR et voir les différences en live dans
le site ». Il fusionne lui-même chaque PR : il sait ce qui est arrivé, mais il ne l'a pas *vu*. Ce
qu'il veut voir : « les nouvelles îles, cartes, notions, etc. » et « les nouvelles fonctionnalités ».

**Et une seconde raison, donnée ensuite, qui pèse autant :** « ce mode visite va me servir pour des
démonstrations au besoin, donc pas du tout accessoire ». Il montre l'appli **à des collègues et à des
parents**, avec le compte `test`.

## Ce qui est décidé

1. **Les deux moitiés se traitent séparément** (« les deux selon la sorte », réponse de Jérôme) :
   - le **contenu** (îles, cartes, notions, figures) : une **planche** — les nombres, et un
     échantillon à ouvrir ;
   - les **fonctionnalités** : une **visite guidée**, parce qu'elles sont peu nombreuses et se voient
     dans un geste.
2. **Un moteur de visite, deux portes d'entrée** (proposé par Claude Code, accepté) :
   - « les nouveautés depuis ta dernière venue », proposée par l'avis à l'ouverture ;
   - « une visite au choix », lancée quand il veut, pour une démonstration.
3. **Une visite se rejoue** : elle ne se consomme pas, elle ne s'efface pas une fois vue.
4. **Une visite ne montre rien d'un enfant.**
5. **La visite vit dans le jeu, pas sur la page du parent.** Connecté en `test`, on est dans le jeu :
   c'est là que les arrêts se jouent, et pour n'importe quel compte. L'avis, lui, reste sur la page
   du parent de Jérôme : c'est l'avis, pas la visite.
6. **La page du parent fait partie de ce qu'il montre** (suivi, devoirs, chapitres du moment) —
   et un élève ne la voit pas. D'où, décidé le même soir : **une famille `demo`, avec un compte
   parent `demo` et `test` pour unique enfant**. Voir `journal/2026-12-27-familles.md` § 5 : cette
   décision y est entrée, et elle reprend la réponse 5 du même jour (`test` quitte `molina`).

## Ce que le dépôt impose (relevé le 27/12 sur `22a1e68`)

- **Le bandeau existe déjà** : celui du code d'application, dans `olympiade/prive/parent.html`
  (`bandeau-alerte`, `role="alert"`, `hidden`). L'avis prendra le même modèle.
- **L'appli ne sait pas ce que Jérôme a déjà vu.** Elle sait seulement quelle version elle sert
  (`jeu-physique/dist/version.json` : `{date, commit}`). Il faudra garder un « vu jusqu'à » ;
  les réglages du parent, côté serveur (`olympiade/outils/reglages-du-parent.js`), sont l'endroit
  naturel — le serveur en est maître depuis le 25/12.
- **Le conteneur ne voit pas `journal/`.** L'image ne contient que `olympiade/{serveur,client,prive,outils}`
  et `commun/` (`olympiade/Dockerfile`, `.dockerignore` écrit à l'envers). Le récit des modifications
  devra donc être **fabriqué au build** ou **écrit à la main dans un fichier livré** — jamais lu dans
  le dépôt depuis le serveur.
- **Le contenu se compare tout seul.** `jeu-physique/src/ocean/{catalogue,cartes,figures}.js` sont des
  fichiers fabriqués, avec une clé par mer, archipel, île, carte, notion. Comparer deux versions donne
  **la liste exacte des nouveautés, sans que personne ne l'écrive**. Le build tourne dans le clone
  servi, où `git` et l'historique sont là.
- **Les fonctionnalités ne se déduisent d'aucun fichier.** Elles demandent une ligne écrite à la
  main, une par tranche, au moment où la tranche est construite (proposition de Claude Code, pas
  encore validée : c'est la question ouverte n° 2).
- **Le volume est le piège.** Le 26/12, **419 notions** sont entrées d'un coup (PR #120). Une visite
  qui les montre une par une n'a aucun sens ; les fonctionnalités, elles, sont deux ou trois par
  tranche. C'est ce qui a fait choisir « les deux selon la sorte ».
- **Deux mondes techniques, et une couture entre eux** : la page du parent est du HTML statique servi
  par `olympiade/` (`prive/parent.html` + `client/js/parent.js`, sans bundler) ; le jeu est une appli
  Svelte (`jeu-physique/src`). Une visite qui passe du jeu à la page du parent traverse cette couture.

## Ce qui reste ouvert

1. **La forme des visites de démonstration** (question posée, sans réponse — *reprendre ici*) :
   - **A** — un seul « tour du propriétaire », une dizaine d'arrêts qui racontent l'appli en entier :
     l'océan, une île, une carte, une séance, puis la page du parent ;
   - **B** — plusieurs visites courtes au choix (« le jeu », « le suivi d'un parent », « l'océan des
     notions »), trois ou quatre arrêts chacune, à choisir selon qui est en face.
   Claude Code penche pour **B**, en n'en écrivant qu'une seule pour commencer (« le tour du
   propriétaire ») : le moteur est le même, et l'usage dira lesquelles manquent.
2. **Qui écrit la ligne d'une fonctionnalité, et quand.** Proposition : Claude Code, dans la tranche
   qui la construit, comme il tient déjà le journal. À valider — c'est une règle de travail de plus.
3. **Ce que « depuis ta dernière venue » veut dire au juste** : depuis la dernière version qu'il a
   vue ? depuis sa dernière ouverture de la page ? Et où se garde ce repère.
4. **La granularité de la planche du contenu** : quels nombres, quel échantillon, choisi comment.
5. **À quoi ressemble un arrêt à l'écran** : le bandeau (`3 / 8 · Suivant · Arrêter`), ce qu'il
   montre du doigt, et comment le jeu se déplace d'un arrêt au suivant. Rien n'est esquissé.

Les approches de construction **n'ont pas encore été posées** : la conversation s'est arrêtée avant.

## La suite

Reprendre par la question n° 1. Puis poser les approches de construction, dire la taille du chantier,
écrire la conception complète, la faire approuver par Jérôme — et seulement ensuite le plan.
