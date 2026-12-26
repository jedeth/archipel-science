# Le catalogue des notions de la V3 et de la V4 : les sources

Écrit par claude.ai le 24/12/2026, à la demande de Jérôme. Les documents à lire sont `audits/V3-CATALOGUE-DES-NOTIONS.md`, `audits/V4-OCEAN-DES-NOTIONS.md` et `V3-PLAN.md`. Ce dossier garde ce qui a servi à les fabriquer.

| Fichier | Ce que c'est |
|---|---|
| `lotA-lycee-general.txt` | V3 : le lycée général complété (114 talons) |
| `lotB-physique-appliquee.txt` | V3 : la physique appliquée des voies professionnelle et technologique (107 talons) |
| `lotC-licence.txt` | V4 : de la terminale à la licence (198 talons) |
| `filieres-des-notions-existantes.txt` | les filières neuves posées sur des notions qui existaient déjà |
| `ponts-v3-v4.txt` | les 29 ponts ajoutés à `ponts.js` |
| `textes/` | l'introduction des deux catalogues, avec des repères `{{…}}` que l'outil remplit |
| `outils-valider.mjs` | contrôle les lots contre la carte : clés, doublons, domaines, cycles, prérequis, boucles, inversions de niveau |
| `outils-documents.mjs` | fabrique les deux catalogues de `audits/` à partir des lots et de la carte |
| `outils-appliquer.mjs` | a versé les lots dans `talons.js`, `sortes.js` et `filieres.js` ; refuse de le faire deux fois |

Une ligne d'un lot : `clé | nom | domaine | cycle | avant1, avant2 | sorte | source · histoire | filières`.

```
node audits/catalogue-v3-v4/outils-valider.mjs
node audits/catalogue-v3-v4/outils-documents.mjs
```

**Les deux catalogues de `audits/` sont fabriqués : on ne les édite pas à la main.** Pour changer un texte, on change `textes/` ou un lot, puis on relance `outils-documents.mjs`.

Les lots ont servi une fois. La source qui fait foi pour le jeu est `jeu-physique/src/notions/` : une notion corrigée là doit l'être aussi dans son lot, sinon les catalogues mentent.
