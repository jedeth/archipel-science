# PROCHAINE TRANCHE — V2-J : la lecture à voix haute (pour Lélio)

*La boîte aux lettres entre claude.ai (qui conçoit) et Claude Code (qui construit). Écrit par claude.ai le 21 décembre 2026. À lire à la racine du clone, puis « lis PROCHAINE-TRANCHE.md et fais-le ». Rien en ligne sans l'accord de Jérôme.*

*(Posé dans le clone par Jérôme le 21/12, fait par Claude Code le même jour sur la branche `lecture-a-voix-haute`. Le bilan : `journal/2026-12-21-lecture-a-voix-haute.md`. Le § 3.9 et la ligne V2-J cités ci-dessous manquaient au plan : ajoutés. La version précédente de ce fichier : `git show 492ac2d:PROCHAINE-TRANCHE.md`.)*

## Où on en est, et pourquoi cette tranche

`main` à `0f423b2`. La pré-version V2 est en service et **les garçons la testent**. On **finit la V2** — on ne se laisse pas emballer par l'île 3D, qui reste un **bac à sable V3** (`V3-VISION.md`, `blender/iles/`, hors de `main`, rien dans le jeu).

On prend **V2-J, la lecture à voix haute** (plan `V2-PLAN-DE-REFONTE.md` § 3.9) parce que c'est :
- **petit et indépendant** (rien d'autre n'en dépend) ;
- une **aide quotidienne pour Lélio**, qui teste maintenant et dont la lecture est encore lente : entendre la consigne le libère du déchiffrage ;
- sans dette de conception : contrairement à **V2-E** (dissoudre l'ancienne appli, ranger l'entraînement / l'Olympiade pour que l'écran soit moins éparpillé), qui demande d'abord la **réflexion de structuration** qu'on s'est promise — V2-E viendra après cette conversation-là.

**Vérifié à l'audit** : il n'y a **pas** encore de synthèse vocale dans le jeu (les fichiers `son.js` sont de l'audio de physique — résonance, ondes — pas de la parole). C'est donc un vrai petit ajout, qui s'adosse au modèle existant d'un **réglage par enfant** (« montrer les étapes en préparation »).

## Le principe

Un **🔊** discret, sur les textes des activités, **n'apparaît que si le parent a allumé la lecture pour cet enfant**, et lit le texte à voix haute avec la **voix du navigateur** (`SpeechSynthesis`) — donc **hors ligne**, rien du réseau. **Jamais imposé** : c'est un bouton, pas une lecture automatique.

---

## Partie A — le réglage par enfant (sur le modèle de « en préparation »)

Copie exactement le chemin déjà en place pour « montrer les étapes en préparation » (`montrerEnPreparation`) :
- **Serveur** (`olympiade/serveur.js`) : une route `POST /api/parent/lecture-a-voix-haute/:eleve` qui pose un booléen dans le réglage de l'enfant, à côté de `montrerEnPreparation` ; et ce booléen part dans ce que l'hôte renvoie au jeu (la « lecture » de l'hôte).
- **Page du parent** (`prive/parent.html`, `client/js/parent.js`) : une **case à cocher** par enfant, « Lire les consignes à voix haute », près de « montrer les étapes en préparation » et de l'en-tête des cartes.
- **Jeu** (`lib/hote.js`, `hote.svelte.js`) : lire ce drapeau comme `montrerEnPreparation` est déjà lu, et l'exposer au reste du jeu (par ex. `hote.lectureAVoixHaute`). Comme la classe, il est **retenu pour les visites hors ligne** : la lecture marche sans réseau (le drapeau est gardé, et la voix est sur l'appareil).

## Partie B — le lecteur : `src/lib/voix.js`

Un petit module, pur et testable autant que possible :
- `lire(texte)` : crée un `SpeechSynthesisUtterance`, choisit une **voix française** si le système en a une (`lang = "fr-FR"`, ou la première voix `fr-*`), une vitesse posée (un peu lente convient à un lecteur débutant), et la fait parler. **Arrête** toute lecture en cours avant d'en commencer une (une voix à la fois).
- `arreter()` : coupe la lecture (`speechSynthesis.cancel()`).
- `disponible()` : vrai seulement si `window.speechSynthesis` existe **et** qu'au moins une voix est là (les voix arrivent parfois en différé — écoute `voiceschanged` une fois). Si aucune voix, le bouton ne s'affiche pas.
- Nettoie à la fin (l'évènement `end`) pour que l'icône revienne à son état « à lire ».

## Partie C — le bouton : `src/composants/BoutonLire.svelte`

- Un **🔊** sobre (pas de couleur criarde, pas d'animation anxiogène), qui **ne se montre que si** `hote.lectureAVoixHaute` **et** `voix.disponible()`.
- Toucher : lit le texte ; re-toucher pendant la lecture : arrête (l'icône le montre, 🔊 ↔ ⏹). Accessible (un `aria-label` « Lire à voix haute »).
- **Où le poser, pour cette tranche** (là où Lélio en a besoin) :
  1. sur **l'énoncé de la séance** (« la course aux maths », `seance/Seance.svelte`) — le plus important : c'est là qu'il s'entraîne ;
  2. sur la **consigne de la découverte** d'« Aujourd'hui » si c'est simple à brancher.
  Le texte lu est le **texte brut** de la consigne (sans le balisage ni les formules illisibles à voix haute : si une consigne contient du KaTeX, lis la version mot à mot si elle existe, sinon saute proprement la formule — ne lis pas le code LaTeX).
- **Extensible plus tard** (pas maintenant) : les énoncés des cartes, les pastilles d'histoire. On le note, on ne le fait pas.

## La vérification

- Un essai (Vitest) de `lib/voix.js` avec un faux `speechSynthesis` : `lire` parle, `arreter` coupe, `disponible` est faux sans voix, une seule voix à la fois.
- Un banc (Playwright) : réglage **éteint** → pas de 🔊 ; réglage **allumé** → le 🔊 est là sur l'énoncé de la séance, un clic déclenche la lecture (on peut vérifier l'appel à `speechSynthesis.speak` en l'espionnant). Capture.
- `npm test` à la racine au vert.

## Les règles (rappel)

- **Rien en ligne sans l'accord de Jérôme.** Rien ne touche à l'île 3D ni au jeu de la V3.
- **Jamais imposé** : un bouton, pas d'autoplay. Pas de score, pas de chrono. La voix vient du **système, hors ligne** (jamais du réseau).
- Commentaires en français. Dater avec `git log`. Clés jamais renommées. Une branche, un journal dans `journal/`, une PR.

## Le journal

Dans `journal/2026-12-??-lecture-a-voix-haute.md` : le réglage par enfant (le chemin serveur → hôte → jeu), `lib/voix.js`, `BoutonLire.svelte`, où le bouton a été posé, le comportement hors ligne, l'essai et le banc. Mets `ARCHITECTURE.md` et `V2-PLAN-DE-REFONTE.md` (V2-J fait) à jour. Et **tes questions** s'il en reste.
