/*
  L'OUTIL DU MATÉRIEL
  ===================
  Pour préparer la table avant qu'un enfant arrive sur une île. Depuis jeu-physique :

      npm run materiel                      la liste de courses du jeu entier, par endroit
      npm run materiel -- ile air           ce qu'il faut pour toutes les expériences d'une île
      npm run materiel -- etape air5        ce qu'il faut pour une étape
      npm run materiel -- adulte            les expériences qui se font avec un adulte
      npm run materiel -- controle          les défauts du catalogue

  Tout vient de src/experiences/experiences.js.
*/
import { materielDeLEtape, materielDesEtapes, listeDeCourses, controler } from "../../src/experiences/experiences.js";
import { MATERIEL } from "../../src/experiences/materiel.js";
import { LIEUX } from "../../src/experiences/objets.js";

const [commande = "courses", argument] = process.argv.slice(2);

function courses() {
  const liste = listeDeCourses();
  for (const [lieu, objets] of Object.entries(liste)) {
    if (objets.length === 0) continue;
    console.log(`\n${LIEUX[lieu]}`);
    for (const o of objets) console.log(`  ${o.nom.padEnd(64)} ${o.etapes.length} expérience(s)`);
  }
}

function ile(cle) {
  const etapes = Object.keys(MATERIEL).filter((e) => e.replace(/\d+$/, "") === cle);
  if (etapes.length === 0) { console.log(`Aucune expérience à refaire sur l'île « ${cle} ».`); return; }
  console.log(`Île « ${cle} » : ${etapes.length} expérience(s) à refaire (${etapes.join(", ")}).`);
  const avecAdulte = etapes.filter((e) => MATERIEL[e].adulte !== false);
  if (avecAdulte.length > 0) console.log(`Avec un adulte : ${avecAdulte.map((e) => `${e} (${MATERIEL[e].adulte})`).join(", ")}.`);
  let lieu = null;
  for (const o of materielDesEtapes(etapes)) {
    if (o.lieu !== lieu) { lieu = o.lieu; console.log(`\n${LIEUX[lieu]}`); }
    console.log(`  ${o.nom.padEnd(64)} ${o.etapes.join(", ")}`);
  }
}

function etape(cle) {
  const m = materielDeLEtape(cle);
  if (!m) { console.log(`Pas d'expérience à refaire pour « ${cle} ».`); return; }
  console.log(`${cle} :` + (m.cadre ? ` ${m.cadre}.` : "") + (m.adulte ? ` Avec un adulte : ${m.adulte}.` : ""));
  for (const o of m.objets) console.log(`  ${o.nom}  (${LIEUX[o.lieu].toLowerCase()})`);
  if (m.objets.length === 0) console.log("  rien à préparer");
}

function adulte() {
  for (const [e, m] of Object.entries(MATERIEL)) if (m.adulte !== false) console.log(`  ${e.padEnd(12)} ${m.adulte}`);
}

function controle() {
  const defauts = controler();
  for (const d of defauts) console.log(" - " + d);
  console.log(defauts.length === 0 ? "Aucun défaut." : `${defauts.length} défaut(s).`);
  process.exitCode = defauts.length === 0 ? 0 : 1;
}

const commandes = { courses, ile, etape, adulte, controle };
if (commandes[commande]) commandes[commande](argument);
else console.log("Commandes : courses, ile <clé>, etape <clé>, adulte, controle");
