# L'icône d'Archipel science

L'icône du site installable : une île à cinq promontoires autour d'un mont, sur la mer, avec
l'étoile qui guide. C'est un dessin original, seulement inspiré de l'île de Númenor. Elle a été
dessinée par Claude Code le 15/12/2026, pour la route A
(`journal/2026-12-15-appli-hors-ligne.md`). Jérôme a choisi la variante **B** (avec l'étoile)
le même jour.

| Fichier | Ce que c'est |
|---|---|
| `icone-b.svg` | l'icône B, avec son cadre arrondi : pour les onglets et les ordinateurs |
| `icone-b-decoupable.svg` | la même, sans cadre, le dessin resserré au centre : pour Android, qui découpe l'icône à sa forme (un cercle, un carré arrondi) |
| `fabriquer.py` | le script qui dessine les deux variantes (A, l'île seule ; B, avec l'étoile), en SVG |
| `tirer_les_png.py` | le script qui tire les PNG de la B (Chrome, par Playwright) dans `jeu-physique/public/icones/` |

Pour refaire les fichiers : `python fabriquer.py <dossier>`. Le script écrit quatre SVG dans ce
dossier : `icone-a.svg`, `icone-a-decoupable.svg`, `icone-b.svg` et `icone-b-decoupable.svg`.
Seuls ceux de la B sont gardés ici.

**L'icône sert depuis la tranche H2** (20/12/2026, branche `pre-version-v2`, construite sur le
serveur ; `journal/2026-12-20-pre-version-v2.md`). Le manifeste
(`jeu-physique/public/manifest.webmanifest`) et `index.html` lisent les fichiers de
`jeu-physique/public/icones/` :
- `icone-192.png`, `icone-512.png` et `icone-32.png`, tirés d'`icone-b.svg`. Ils sont transparents
  hors du cadre ;
- `icone-decoupable-192.png` et `icone-decoupable-512.png`, tirés d'`icone-b-decoupable.svg`. Ils
  sont opaques, pour Android (`maskable`) ;
- `apple-touch-icon.png` (180), tirée de la découpable : iOS arrondit lui-même ;
- `icone.svg`, une copie d'`icone-b.svg`, pour les onglets qui lisent le SVG.

Pour les refaire, si l'icône change : `python tirer_les_png.py`, dans ce dossier. Le script veut
Playwright et son Chromium. `src/hors-ligne/manifeste.test.js` vérifie ensuite les tailles, qui
doivent être exactes, et que les découpables sont opaques.
