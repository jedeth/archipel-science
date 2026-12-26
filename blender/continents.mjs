// LES CONTINENTS, POUR LES GLOBES (figures 26, 27, 30, 31)
// Lit les terres de Natural Earth (paquet npm world-atlas, domaine public, échelle 1/110 000 000)
// et écrit commun/continents.json : une liste d'anneaux, chacun une liste de [longitude, latitude]
// en degrés, arrondis au centième. Python les dessine ensuite sur une carte plate (commun/terre.py).
//
//     cd blender ; npm install ; node continents.mjs
import fs from "node:fs";
import { feature } from "topojson-client";

const monde = JSON.parse(fs.readFileSync(new URL("./node_modules/world-atlas/land-110m.json", import.meta.url), "utf8"));
const terres = feature(monde, monde.objects.land);
const anneaux = [];
for (const f of terres.features) {
  const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const poly of polys) {
    // Le premier anneau est le bord ; les suivants, des lacs : on ne garde que les bords.
    anneaux.push(poly[0].map(([lon, lat]) => [Math.round(lon * 100) / 100, Math.round(lat * 100) / 100]));
  }
}
const sortie = new URL("./commun/continents.json", import.meta.url);
fs.writeFileSync(sortie, JSON.stringify({
  source: "Natural Earth 1:110m, par le paquet npm world-atlas 2.0.2 (domaine public)",
  anneaux,
}) + "\n");
console.log(`${anneaux.length} anneaux, ${anneaux.reduce((n, a) => n + a.length, 0)} points`);
