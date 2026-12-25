# PROCHAINE TRANCHE — Les réglages du parent ne s'effacent plus (la dernière de la V2)

*Écrit par claude.ai le 23/12/2026, 23 h 45, depuis `main` à `2f595f4`. « Lis PROCHAINE-TRANCHE.md et fais-le ». Rien en ligne sans l'accord de Jérôme. Une petite tranche, une PR.*

## Où on en est

Les PR #115 (corrections) et #116 (retrait) sont fusionnées. claude.ai a relancé les essais sur `2f595f4` : 4 847 pour le jeu, 679 pour l'appli, 66 pour le commun, tous verts ; et le banc `retrait.py` : 37/37. Beau travail sur la transition : aucune réponse ne se perd.

Une correction du brief n'est pas dans la #115 : « Les réglages du parent ne s'effacent plus ». Elle avait été ajoutée vers 23 h, après ton départ. **La mise en ligne l'attend** : c'est justement au passage à la nouvelle version que le défaut se produit.

## 1. Le défaut

Reproduit par claude.ai sur `2f595f4`, vrai serveur, données jetables, élève de 4e :

| Moment | Lecture à voix haute | Chapitre du moment |
|---|---|---|
| le parent règle les deux | allumée | 4e-puissances |
| l'appareil dépose une copie de l'ancienne page, plus récente (`POST /api/progression/copie-de-l-appli`) | **disparue** | **disparu** |

La copie la plus récente gagne, et elle ne connaît pas les réglages. `PUT /api/progression` a le même défaut par construction : il écrit ce qu'il reçoit.

## 2. La règle

**Le serveur est maître des réglages du parent.** Seules les routes `/api/parent/…` les changent.

- Quand un élève dépose sa progression, par `PUT /api/progression` ou par `copie-de-l-appli`, le serveur remet les réglages **qu'il a déjà**, et ignore ceux qui arrivent : `lectureAVoixHaute`, `montrerEnPreparation`, `enTeteDesCartes`, `chapitresDuMoment`.
- **Dans les deux sens** : un réglage éteint par le parent ne se rallume pas à cause d'une vieille copie.
- **Un élève sans progression sur le serveur** : ses réglages reçus sont ignorés aussi.
- **La liste est écrite une seule fois**, et sert aussi à « tout réinitialiser », qui garde déjà ces réglages un par un. Un essai échoue si une route du parent range un réglage qui n'y est pas.
- Regarder si d'autres marques posées par le serveur courent le même risque (`effacements`, `neuveDepuis`), et le dire au journal.

## 3. L'aperçu connaît la classe

Réponse à ta question : oui, à corriger ici. `/apercu/:eleve/api/compte` rend aussi la classe de l'enfant. Le parent voit alors la séance de 4e pour un élève de 4e, et plus « dix exercices de vecteurs ». L'aperçu n'écrit toujours rien.

## 4. Les deux autres questions

- **`G_CARRES`** : pas maintenant. Le gabarit des carrés parfaits viendra avec les prochains chapitres de 4e. Le noter dans `ENTRAINEMENT-4E-MATHS.md`.
- **Les souvenirs de l'ancienne appli sur la page du parent** (records, dragon, chute libre) : on n'y touche pas. Jérôme décidera avec la page d'administration.

## La vérification

- Le tableau du § 1 rejoué : les deux réglages restent. Puis l'inverse : le parent éteint la lecture, une vieille copie qui l'avait allumée est déposée, elle reste éteinte.
- Les mêmes cas par `PUT`, et une séance faite hors ligne pendant que le parent change un réglage.
- L'aperçu d'un élève de CE2, de 4e et de 2nde montre sa vraie séance.
- `retrait.py` toujours 37/37. `npm test` vert à la racine.

## Le journal

`journal/2026-12-??-reglages-du-parent.md`. Commentaires en français. Dater par `git log`. Jamais les comptes des enfants.
