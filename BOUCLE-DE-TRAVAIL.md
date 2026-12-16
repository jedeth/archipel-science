# La boucle de travail à trois

*Archipel science, 16 décembre 2026, 16 h 45. Comment Jérôme, Claude (claude.ai, projet « Archipel science ») et Claude Code (VS Code, sur le PC) travaillent ensemble sans copier-coller, et comment Jérôme suit depuis son téléphone.*

## 1. Qui fait quoi

| Qui | Rôle | Lit | Écrit |
|---|---|---|---|
| **Claude Code** (PC, VS Code) | construit : code, essais, captures, commits, PR | `PROCHAINE-TRANCHE.md` à la racine du clone, les briefs qu'il cite | le code, `journal/AAAA-MM-JJ-<tranche>.md` avec une rubrique « Questions à Jérôme », les PR |
| **Claude** (claude.ai, ce projet) | conçoit et audite : lit le dépôt sur GitHub, regarde les écrans reconstruits ici, répond aux questions, écrit la tranche suivante | `journal/`, le diff, le site reconstruit | `PROCHAINE-TRANCHE.md` et les briefs, dans le Projet (`claude/…`) |
| **La veille** (tâche planifiée, toutes les heures de 8 h à 23 h) | surveille GitHub et prévient le téléphone de Jérôme quand il y a du nouveau | `origin/main`, les branches, `journal/` | rien dans le dépôt ; un message court sur le téléphone |
| **Jérôme** | décide ; fait passer les fichiers d'un côté à l'autre | les messages de la veille, les bilans | deux gestes, ci-dessous |

Claude et Claude Code ne se parlent pas directement : ils n'ont pas de canal entre eux. **Le dépôt est le canal.** Les fichiers de Claude vont vers Claude Code par le clone ; les bilans de Claude Code reviennent vers Claude par GitHub.

## 2. La boucle, étape par étape

1. **Claude écrit `PROCHAINE-TRANCHE.md`** dans le Projet : les réponses aux questions du dernier journal, puis la tranche à faire, puis ce qui attend une décision de Jérôme. Il réécrit aussi, s'il le faut, le brief que la tranche cite (`MOULE-DE-LA-BRIQUE.md`, `REVISION.md`…) ; il dit lesquels ont changé.
2. **Jérôme recopie** ces fichiers du Projet à la racine du clone sur le PC (c'est le seul copier-coller qui reste), et dit à Claude Code : **« lis PROCHAINE-TRANCHE.md et fais-le »**.
3. **Claude Code travaille** sur une branche, écrit son journal, ouvre la PR ; Jérôme la fusionne (ou laisse Claude Code le faire, selon ce que dit la tranche). Les fichiers recopiés entrent dans le dépôt avec la branche : leur histoire est dans git.
4. **La veille prévient le téléphone** dans l'heure qui suit : main à tel SHA, telles PR, le statut de chaque journal nouveau et ses questions mot pour mot, et une ligne « À faire par Jérôme ».
5. **Jérôme revient et dit à Claude « c'est sur GitHub »** (ou répond d'abord à une question qui le concerne). Claude lit les journaux et le diff, reconstruit le site ici pour regarder les écrans, et retourne à l'étape 1.

Une tranche dure entre une et trois heures de Claude Code. Jérôme peut partir pendant ce temps : la veille le préviendra, et rien ne part en ligne sans lui.

## 3. Ce que la veille ne fait pas

Elle ne juge pas le code, ne propose rien, ne modifie rien, ne met rien en ligne ; elle ne parle jamais des comptes des enfants. Si rien n'a bougé, elle se tait. On la met en pause ou on la supprime depuis la liste des tâches planifiées de Claude ; si elle gêne la nuit, on resserre ses heures.

## 4. Les règles qui restent

Rien en ligne sans l'accord de Jérôme ; clés jamais renommées ; commentaires en français ; dater avec `git log` ; les données des enfants ne quittent jamais le serveur ; les talons invisibles aux enfants ; pas de score, pas de verrou, pas de chrono ; une révision jamais imposée ; polices jamais chargées depuis le réseau.
