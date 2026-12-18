/*
  LES MOLÉCULES EN VOLUME DU RECTO D'UNE BRIQUE (18 décembre 2026, tranche « la chimie au propre »)
  ==============================================================================================
  PROCHAINE-TRANCHE.md du 18/12, § A.2. Une carte de chimie organique peut porter, dans sa source
  (outils/ocean/sources), une clé « volume » : la liste des molécules que son recto montre en volume, qu'on
  tourne au doigt, à la place du dessin plat. Par exemple :

      volume: [{ alcane: 1 }]                                  le méthane (carbone2)
      volume: [{ alcane: 4 }, { alcane: 4, ramifie: true }]    le butane et l'isobutane, côte à côte (carbone3)
      volume: [{ groupe: "COOH", carbones: 2 }]                l'acide éthanoïque (carbone5)

  La forme vient de src/lib/geometrie-alcanes.js ; le dessin, du Chimiodex (molecule-3d.js et
  Molecule3D.svelte), réutilisé tel quel. Le dessin plat de la carte reste pour la vignette, trop petite
  pour qu'on y tourne une molécule.

  LA MÊME ÉCHELLE POUR TOUTES : deux molécules côte à côte se comparent en volume. preparerLeModele grossit
  chaque molécule jusqu'à remplir son cadre ; ici, on les ramène toutes à l'échelle de la plus grande.
*/
import { geometrieDuVolume } from "../lib/geometrie-alcanes.js";
import { preparerLeModele } from "../lib/molecule-3d.js";

// Les modèles déjà préparés, par étape : la brique en redemande à chaque dessin.
const DEJA_PREPARES = new Map();

// Les modèles en volume d'une carte, prêts pour Molecule3D ; une liste vide si elle n'en a pas.
export function modelesDuVolume(carte) {
  if (!carte?.volume?.length) return [];
  if (!DEJA_PREPARES.has(carte.etape)) {
    const modeles = carte.volume.map((description) => {
      const { geometrie, liaisons } = geometrieDuVolume(description);
      return preparerLeModele(geometrie, liaisons);
    });
    const echelle = Math.min(...modeles.map((m) => m.echelle));
    DEJA_PREPARES.set(carte.etape, modeles.map((m) => ({ ...m, echelle })));
  }
  return DEJA_PREPARES.get(carte.etape);
}
