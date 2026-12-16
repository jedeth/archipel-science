# L'usine locale : le site, les captures et Blender sur le PC — 16/12/2026

**Statut :** réalisé sur la branche `usine-locale` (tranche U0 de `USINE-A-CONTENU.md`) : le site tourne sur le PC, `regarder.py` photographie une page, Blender se lance en batch ; `npm test` vert sous Windows. Ni poussé ni en ligne.
**Participants :** Jérôme (le prompt U0), Claude Code sur le PC

## Le besoin

Après la tranche U-1 (PR #68, fusionnée), Jérôme a installé le dépôt sur son PC et donné le
prompt U0 : faire tourner le site en local et donner des yeux à Claude Code, pour qu'il fabrique
et vérifie lui-même des cartes et des figures.

## Ce qui est fait

- **L'outillage** : tout y était (Node 24.12.0, Git, Python 3.12, Blender 5.1.1, ffmpeg 9.1,
  Chrome). Installés : les bibliothèques npm, Playwright et PyYAML dans le Python 3.12, le
  Chromium de Playwright. Rien d'autre, aucun droit d'administrateur.
- **Les essais** : au premier lancement, 13 échecs sous Windows (11 dans l'appli, 2 dans le
  jeu), tous des essais écrits pour Linux. Rendus portables : chemins, et sept essais sautés
  sous Windows seulement (les droits 600 et 700, `sauvegarde.sh`). `npm test` vert : 53, 791 et
  7 sautés, 4 012. Le kit de figures : 54 verts.
- **Le site** : l'appli sur http://localhost:3000/connexion (données vides, compte `test` local
  en 2nde, mot de passe tiré au hasard et jamais écrit), le jeu sur http://localhost:5173/.
- **Les yeux** : `jeu-physique/essais/regarder.py`, captures dans `essais/captures/` (ignoré
  par git). Essayé sur la carte « La machine à nombres », recto et verso, et sur `boite1`.
- **Blender** : `tout.py -- --essai --seulement 01` rend `01_ressort.png` en 14 secondes.
- **`USINE-LOCALE.md`**, et une ligne dans `CLAUDE.md`.

## Ce qui reste

- Le composant qui pose une image de Blender sur une carte (`Figure.svelte` d'`AGENT-BLENDER.md`
  § 5) n'existe pas : tranche B3.
- Le banc du testeur échoue sous Windows (11 essais Python sur 51) : tranche U4.
- `python` désigne le 3.14 sur ce PC, Blender et ffmpeg ne sont pas sur le PATH, et
  `compte.js creer` ne lit pas un mot de passe venu d'un tube PowerShell (`USINE-LOCALE.md` § 5).

## Suite

Jérôme relit la branche, la pousse ou la fait pousser, fusionne la PR. Puis U1 : M0 de
`MOULE-DE-LA-BRIQUE.md`.
