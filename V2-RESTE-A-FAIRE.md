# V2 : ce qui est fait, ce qui reste

*État des lieux par claude.ai, tenu à jour jusqu'à `74bb4c2` (PR #118). Dernière mise à jour : 25/12/2026, 18 h. Complète `V2-PLAN-DE-REFONTE.md` § 4.*

| Chantier | État |
|---|---|
| V2-A La révision | fait |
| V2-B Le moule de la brique, l'album par rangées | fait |
| V2-C Aujourd'hui, Mon album | fait, devoirs compris |
| V2-D Un seul monde | fait, sauf le prof de colle |
| V2-E Une seule application | fait : l'ancienne appli est retirée ; le repère neutre est en V3 |
| V2-F Le parent | tableau de bord fait ; les réglages ne s'effacent plus (PR #118) ; page d'administration séparée et rapport des testeurs non faits |
| V2-G Les images | catalogue fait ; choix et intégration reportés à la V3 |
| V2-H Hors ligne | fait |
| V2-I La première | P1 à P5 faits ; 45 notions des deux parcours sans étape (9 maths, 36 physique-chimie), parcours encore en préparation |
| V2-J La lecture à voix haute | faite ; ses finitions sont reportées à la V3 |

Les dix parcours de la 6e à la 2nde n'avaient plus aucun trou **au regard des programmes de 2019**. Le programme de maths de seconde a changé à la rentrée 2026 : 23 notions y manquent (`audits/V3-CATALOGUE-DES-NOTIONS.md` § 3). C'est le premier chantier de la V3, pas un reste de la V2.

## Le chemin pour clore la V2

1. ~~Mettre en ligne ce qui est prêt~~ **Fait le 23/12 vers 18 h** : `de126e9` (PR #101 à #112).
2. ~~Tout dans le jeu~~ **Fait** : PR #113 et #114.
3. ~~Les corrections, puis le retrait de `/exercices`~~ **Fait** : PR #115 et #116.
4. ~~La mise en ligne du retrait~~ **Faite le 23/12 à 23 h 36** : `2f595f4`. Revérifié le 25/12 à 18 h : le serveur annonce toujours `2f595f4`.
5. ~~Les réglages du parent ne s'effacent plus~~ **Fait** : PR #118, fusionnée le 25/12 (`74bb4c2`). Relue par claude.ai : essais verts (66, 689, 4 849) ; le défaut rejoué sur un vrai serveur par un scénario écrit à part, 27 sur 27 ; `reglages.py` 19/19 ; `retrait.py` 37/37. **Pas encore en ligne.**
6. **Les derniers fils** (`PROCHAINE-TRANCHE.md` du 25/12, 18 h) : la carte « Ma séance » des portes, aucun message pendant que l'élève tape, les documents du 25/12, et la recette : tous les bancs rejoués.
7. **Une seule mise en ligne**, de ce `main`-là. Jérôme vérifie que `/api/etat` annonce le bon commit.
8. **L'essai de clôture** (plus bas).
9. **La clôture** : ce que l'essai aura trouvé, `HISTOIRE.md` à jour, l'étiquette `v2.0`.

Pourquoi une seule mise en ligne : chaque appareil doit retélécharger sa copie (une trentaine de Mo) à chaque version. Tant que la correction des réglages n'est pas en ligne, si un réglage disparaît, Jérôme le recoche sur la page du parent.

## L'essai de clôture

Le jour où le serveur est allumé avec la nouvelle version.

**Sur chaque appareil d'abord** : ouvrir le jeu, attendre la phrase « Une nouvelle version du jeu est prête », fermer, rouvrir. La ligne « Version du jeu : … » doit donner le commit mis en ligne.

**Jérôme, avant les garçons**, sur la page du parent : cocher la lecture à voix haute pour Lélio, mettre le chapitre du moment de Saul et de Côme. **Ces réglages doivent être encore là après le passage de chaque garçon** : c'est la preuve de la PR #118 en vrai.

| Qui | Ce qu'il essaie | Ce qu'on regarde |
|---|---|---|
| Lélio, sur son PC | ouvrir « Aujourd'hui », écouter une consigne avec le 🔊, faire une étape, ouvrir « Mon album » | la brique gagnée est dans l'album ; le 🔊 est là ou non (s'il manque, on le note : ses finitions sont en V3) |
| Saul | « Aujourd'hui » : la séance de son chapitre du moment, une révision, la salle d'arcade | la séance porte bien son chapitre ; une case vide n'est pas comptée fausse |
| Côme | « Ma séance », la calculatrice, une étape dans « Le monde », son devoir s'il en a un | la calculatrice répond ; le devoir fait passe à « fait » chez le parent |
| Jérôme, après | le tableau de bord de chacun, puis « Voir son écran » | la semaine de chacun est juste ; l'aperçu montre le programme de sa classe |

Un essai hors ligne, pour un seul appareil : couper le réseau, faire une étape, rallumer. La phrase de la synchro passe de « Hors ligne depuis le… » à « Synchronisé le… ».

Ce que chacun trouve se note en une phrase : c'est la matière de la tranche de clôture.

## Les questions restées ouvertes dans les journaux, et ce que je propose

| Question | Proposition | Si Jérôme veut autre chose |
|---|---|---|
| La carte « Ma séance » des portes dit « vecteurs » pour toutes les classes | on la corrige (derniers fils) | retirer les portes |
| Un devoir fait après l'échéance devient « fait », sans dire « en retard » | on laisse | une mention « fait, en retard » : petite tranche |
| Les souvenirs de l'ancienne appli sur la page du parent (records, dragon, chute libre) | on laisse, jusqu'à la page d'administration | les retirer |
| L'arcade n'a pas de ligne au tableau de bord | on laisse : c'est un jeu | une ligne « 3 parties cette semaine » |
| Le record de l'ancienne appli n'est pas repris dans la salle d'arcade | on laisse : la salle part de zéro | le relire une fois |
| La version qui tourne sur l'appareil de chaque garçon ne se voit pas chez le parent | gardé pour plus tard (Jérôme, 25/12) | — |

## Hors de la V2 (décidé par Jérôme le 23/12)

- **Au fil de l'eau** : la suite de la première (P6, P7), les lots suivants de l'entraînement de 4e, le prof de colle, la page d'administration séparée.
- **V3** : `V3-PLAN.md` et `V3-ARCHITECTURE.md`. Deux tranches sont prêtes dans `tranches-en-attente/` : le catalogue des notions, puis les cartes de notion.
- **V4** : de la terminale à la licence, `audits/V4-OCEAN-DES-NOTIONS.md`.

## Noté pour la V3 : les finitions de la lecture à voix haute (reporté par Jérôme le 23/12)

**Le constat.** Jérôme a coché le réglage pour Lélio et n'a pas vu le 🔊, en essayant plusieurs comptes sur son smartphone. Cause non établie. Lélio utilisera surtout **un PC à lui**.

**Ce qu'on sait** (rejoué par claude.ai, avec une voix simulée) :
- « Jouer » depuis le compte du parent n'a pas le 🔊 : le réglage est par enfant. « Voir son écran » et le compte de l'enfant l'ont.
- Sans voix française sur l'appareil, ou avec seulement des voix du réseau, le bouton se cache sans rien dire.
- Le 🔊 n'est qu'à côté du titre de l'étape à découvrir et de l'énoncé de « Ma séance », pas dans les étapes.

**À faire :**
1. Réglage allumé : le bouton est toujours là. Sans voix, le toucher essaie quand même en `fr-FR`, puis dit simplement qu'il manque une voix française. Jamais de voix du réseau.
2. Le 🔊 sur les consignes des gestes d'atelier et l'énoncé des défis.
3. Sur la page du parent, une phrase qui dit où est le bouton.
4. Essayer sur le PC de Lélio, dans son navigateur.
