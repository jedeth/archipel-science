# Route A, tranche H1 — la copie pour jouer sans réseau : registre d'exécution

Conception : `../specs/2026-12-15-route-a-jeu-hors-ligne-design.md` ; plan : `2026-12-15-route-a-h1-plan.md`.
Branche `hors-ligne-h1`, dossier de travail `/home/molina/archipel-suite`, au-dessus d'`apres-le-15-12`
(le journal et la conception du 15/12, qui partent avec cette tranche). Exécutée le 15/12/2026, en TDD :
chaque essai vu en échec avant le code, des mutants faits à la main, un relecteur neuf.

## Les décisions de Jérôme (15/12), dans l'ordre

1. « Je recommande A d'abord OK, pas d'iPhone » : la route A, le site installable et jouable sans réseau.
2. « je valide de D2 à D6 mais pour D1 je voudrais que tout ce qui peut être joué sans accès réseau soit
   disponible hors ligne aussi, j'ai besoin que mes enfants puissent jouer sans réseau ».
3. « je valide, fais l'icône en SVG et lance H1 ; inspire-toi de l'île de Númenor ; montre-moi d'abord
   un test SVG » : la conception révisée validée ; l'icône (H2) montrée en essai, deux variantes.

## Les chiffres

| | Au départ (`84b03bd`) | Après le code (`bb52955`) | Après la relecture |
|---|---|---|---|
| Essais de `commun/` | 42 | 42 | 42 |
| Essais de l'appli | 774 | 775 | 780 (`copie-du-jeu.test.js`, 5) |
| Essais du jeu | 3 888 | 3 954 | 3 973 |
| Fichiers d'essai neufs | — | `liste.test.js` (14), `regles.test.js` (25), `sw.test.js` (27) | 15, 29, 41 |
| Mutants | — | 14 faits, 14 tués (4 sur la liste, 10 sur le service worker et les règles) | 16 de plus, 16 tués |
| Banc (`essais/jouer_hors_ligne.py`) | — | 27 sur 27 | 36 sur 36 |
| La copie | — | 254 fichiers : le jeu (211), la page des exercices (40), les modules communs (3) | inchangée |

## Ce qui a été appris, et ce qui précise la conception

- **Une page en ligne plus neuve que la copie** (§ 5.3, précisé) : le réseau d'abord pour les pages
  (D3), mais les fichiers de la page des exercices ont des adresses fixes (`/js/interface.js`) :
  une page neuve du réseau avec des modules anciens de la copie se mélangerait. Le service worker
  compare donc la page reçue à celle de la copie ; si elle diffère (une nouvelle version en ligne,
  pas encore installée), il sert celle de la copie. La session a quand même été vérifiée par le
  serveur, et la nouvelle version s'ouvre au lancement suivant : c'est D4.
- **Une panne du serveur** (500 et plus, ce que rend un relais quand l'appli redémarre) vaut une
  absence de réseau pour les pages : l'enfant a la copie, pas une page d'erreur.
- **Le service worker d'arrêt ne recharge pas les pages** (§ 5.11, révisé) : elles le réinscriraient
  à chaque chargement, et il les rechargerait sans fin. Il efface les copies et se désinscrit ; la
  page suivante vient du réseau. Vérifié au banc.
- **Les phrases d'échec** (§ 5.6, précisé) : la mémoire pleine ; la session éteinte pendant la
  préparation (« reprendra à ta prochaine connexion ») ; le reste (« s'est arrêtée : elle reprendra
  à ta prochaine visite »).
- **Les noms de fichiers** : la liste refuse un nom qu'une adresse écrirait autrement (espace,
  accent) ; il n'y en a aucun aujourd'hui.
- **Le banc** : une adresse qui ne change que par son « # » ne recharge pas la page ; le banc passe
  par une page vide à chaque étape.

## Deux limites entre H1 et H3

H1 rend jouables sans réseau des écrans qui ne s'ouvraient pas sans réseau. Deux d'entre eux ne gardent
pas encore tout ce qui s'y fait ; H3 les règle (conception § 5.7 et § 5.8) :

1. **« Ma séance » ouverte sans réseau** garde ses réponses en mémoire seulement : perdues si l'appli se
   ferme avant le retour du réseau (déjà écrit au § 9 de la conception).
2. **La page des exercices, sur un appareil où elle n'a encore vu aucun compte** (l'enfant n'y est jamais
   allé en ligne sur cet appareil) : sans réseau, elle s'ouvre au nom « inconnu », et ce qui s'y fait n'est
   envoyé à personne ensuite (`client/js/compte-de-la-page.js`, `COMPTE_INCONNU`). Trouvé au banc le
   15/12. Le troisième point du § 5.8 (prendre le propriétaire de l'appareil) le règle.

Recommandation : ne pas mettre H1 en ligne seule ; faire H3 ensuite (la conception le permettait déjà :
« H3 passe avant H2 »), et mettre en ligne les deux ensemble.

## La relecture

Un relecteur neuf (un agent qui n'avait pas suivi l'écriture) a lu le code et la conception, et a
rejoué ses doutes dans Chromium, sur des copies jetables du `dist/` et des données. Il a trouvé sept
défauts réels, que ni les essais ni le banc ne voyaient. Tous sont corrigés le 15/12, chacun avec un
essai vu en échec d'abord ; ses cinq scénarios rejoués après coup se passent comme il faut.

| # | Le constat | La correction |
|---|---|---|
| 1 | « Ce n'est pas mon appareil » puis « C'est mon appareil » dans la même page : le navigateur reprend l'inscription sans rien réinstaller ; copie vide, « Prêt » affiché, rien sans réseau (vérifié) | la page demande au service worker « état ? » ; il compte sa copie, répond « prête » ou « incomplète », et refait ce qui manque. « Prêt » ne se dit que sur sa réponse (`hors-ligne.svelte.js`, `sw.js`, `regles.js`) |
| 2 | une version qui se met en service pendant qu'une plus neuve se prépare efface la copie en cours : même état final (vérifié) | la mise en service n'efface pas les autres copies tant qu'une autre version s'installe ou attend ; la suivante fait le ménage. Et le point 1 refait une copie manquante |
| 3 | mettre à jour l'appli seule (le conteneur, sans le build du jeu) fige les appareils rattachés sur l'ancienne page des exercices, en ligne comme hors ligne ; la conception (§ 5.2, « comme aujourd'hui ») se trompait | la règle de mise en ligne (le build du jeu, puis le conteneur), et la vérification au démarrage du serveur (`olympiade/outils/copie-du-jeu.js`) : « s'accordent » ou « EN RETARD » dans son journal. Conception § 5.2 corrigée |
| 4 | le service worker d'arrêt est réinscrit par chaque page : actif, sans copie, et « Prêt » affiché ; l'étape 7 du banc ne passait que par un hasard d'ordre | il répond « arrêt » à « état ? » (le jeu ne dit rien) et nettoie de nouveau ; et le jeu ne dit plus « Préparation » tant qu'aucune nouvelle n'est arrivée. Le banc le vérifie maintenant sur une page neuve |
| 5 | la page du parent (servie par le réseau) recevait ses modules `/js/…`, `/commun/…` et `/style.css` de la copie : deux versions mêlées (vérifié) | la copie ne sert ses fichiers qu'aux pages de jeu (`/jeu-physique/…`, `/exercices`) ; les autres pages les reçoivent du réseau (`estUnePageDeJeu`, l'identifiant de la page qui demande) |
| 6 | un retour arrière vers un `dist/` sans `sw.js` ou un conteneur sans l'en-tête fait échouer les mises à jour : les appareils restent figés, hors d'atteinte du service worker d'arrêt (lu dans la spécification) | la procédure du retour arrière, écrite au § 5.11 de la conception : d'abord le service worker d'arrêt, et le garder, avec l'en-tête, tant que des appareils peuvent revenir |
| 7 | en ligne, sans session, `/jeu-physique/index.html` et `/jeu-physique/imprimer-les-cartes.html` s'ouvraient depuis la copie (contraire à D3) | un fichier de la liste ouvert comme une page suit la règle des pages : le réseau d'abord, donc la connexion |

Et trois points mineurs corrigés : un corps de page coupé en route (ou qui tarde) donne la page de la
copie au lieu d'un échec ; une copie reprise recalcule l'empreinte de chaque fichier (un script de la
page pourrait réécrire une entrée, en-tête compris) ; la liste ne vérifie que les fichiers qu'elle
garde (un `.DS_Store` ou une sauvegarde d'éditeur dans `client/` cassait le build).

**Laissés, avec la raison :**
- après « Ce n'est pas mon appareil », une page restée ouverte peut ne plus trouver un morceau chargé à
  la demande (les figures de l'océan, MathLive, three) si une autre version est en ligne : la page
  suivante vient du réseau. Gravité basse ;
- hors ligne, la page des exercices prend le dernier compte qu'elle a vu sur l'appareil
  (`algebre.dernierCompte`), qui peut être un frère, une sœur ou le parent : c'est la deuxième limite
  ci-dessus, que H3 règle avec le propriétaire de l'appareil (§ 5.8).

**Ce que la relecture apprend.** Les trois défauts les plus graves (1, 2, 4) avaient la même cause :
« Prêt » venait de l'inscription du service worker, jamais de la copie elle-même. Le banc ne pouvait
pas les voir : il suivait toujours le même ordre d'événements. Un relecteur neuf, qui cherche les
ordres que l'auteur n'a pas pensés, les a trouvés en une passe.
