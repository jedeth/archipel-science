/*
  L'OUTIL DE LA CARTE DES NOTIONS
  ===============================
  Pour lire la carte depuis le terminal, sans ouvrir le jeu. Depuis jeu-physique :

      npm run notions                      le bilan : combien de notions, où, et ce qui manque
      npm run notions -- etape air1        ce qu'une étape touche, et ses voisines déduites
      npm run notions -- notion logarithme une notion : ses « avant », ses étapes, ses ponts
      npm run notions -- cherche pression  les notions dont le nom ou la clé contient un mot
      npm run notions -- controle          les défauts de la carte (rien = tout va bien), puis
                                           les avertissements (les inversions de niveau)
      npm run notions -- talons            les talons, trous à combler, par cycle ; et ceux
                                           des parcours de seconde

  Chaque notion s'affiche avec sa clé, son cycle, sa discipline, son domaine, sa sorte de
  brique (objet, operation, loi, instrument) et, si c'en est un, la marque [talon] : une notion
  des programmes qui n'a pas encore d'étape (src/notions/talons.js, 11/12/2026).

  Tout ce qu'il affiche vient de src/notions/notions.js : l'outil ne calcule rien lui-même.
*/
import { LISTE, NOTIONS, notion, notionsDeLEtape, etapesDeLaNotion, voisinesDeLEtape, avantTout, pontsDeLaNotion, controler, avertir } from "../../src/notions/notions.js";
import { PARCOURS, trousDuParcours } from "../../src/parcours/index.js";
import { ETAPES } from "../../src/notions/etapes.js";
import { ETAPES_EN_BRUME } from "../../src/notions/etapes-en-brume.js";
import { PONTS } from "../../src/notions/ponts.js";
import { DISCIPLINES, CYCLES } from "../../src/notions/vocabulaire.js";

const [commande = "bilan", argument] = process.argv.slice(2);
// Une notion sur une ligne : clé, cycle, discipline, domaine, sorte, [talon], nom.
const ligne = (n) => `${n.cle.padEnd(36)} ${n.cycle.padEnd(4)} ${n.discipline.padEnd(8)} ${n.domaine.padEnd(18)} ${(n.sorte ?? "?").padEnd(10)} ${n.talon ? "[talon] " : ""}${n.nom}`;

// Un tableau « discipline × cycle » : combien de notions de la liste dans chaque case.
function tableau(liste) {
  console.log("            " + CYCLES.map((c) => c.cle.padStart(5)).join("") + "  total");
  for (const d of Object.keys(DISCIPLINES)) {
    const miennes = liste.filter((n) => n.discipline === d);
    if (miennes.length === 0) continue;
    console.log(d.padEnd(12) + CYCLES.map((c) => String(miennes.filter((n) => n.cycle === c.cle).length).padStart(5)).join("") + String(miennes.length).padStart(7));
  }
}

function bilan() {
  const talons = LISTE.filter((n) => n.talon);
  console.log(`${LISTE.length} notions, dont ${talons.length} talons ; ${PONTS.length} ponts, ${Object.keys(ETAPES).length} étapes sur la carte, ${Object.keys(ETAPES_EN_BRUME).length} dans la brume.\n`);
  console.log("Par discipline et par cycle (le nombre de notions, talons compris) :");
  tableau(LISTE);
  console.log("\nDont les talons, notions des programmes sans étape (« talons » pour la liste) :");
  tableau(talons);
  const surLaCarte = new Set(Object.values(ETAPES).flat());
  const dansLaBrume = new Set(Object.values(ETAPES_EN_BRUME).flat());
  const attendent = LISTE.filter((n) => !surLaCarte.has(n.cle) && dansLaBrume.has(n.cle));
  const sansRien = LISTE.filter((n) => !n.talon && !surLaCarte.has(n.cle) && !dansLaBrume.has(n.cle));
  console.log(`\n${LISTE.filter((n) => surLaCarte.has(n.cle)).length} notions ont une étape sur la carte du jeu.`);
  console.log(`${attendent.length} n'en ont qu'une dans la brume (elles attendent qu'une île soit dessinée).`);
  console.log(`${sansRien.length} n'ont aucune étape nulle part, sans être des talons :`);
  for (const n of sansRien) console.log("  " + ligne(n));
  const defauts = controler();
  console.log(defauts.length === 0 ? "\nAucun défaut." : `\n${defauts.length} défaut(s), voir « controle ».`);
  console.log(`${avertir().length} avertissement(s) : des inversions de niveau, voir « controle ».`);
}

function etape(cle) {
  const notions = notionsDeLEtape(cle);
  if (notions.length === 0) { console.log(`Étape inconnue sur la carte : ${cle}` + (ETAPES_EN_BRUME[cle] ? " (elle est dans la brume : " + ETAPES_EN_BRUME[cle].join(", ") + ")" : "")); return; }
  console.log(`${cle} touche :`);
  for (const n of notions) console.log("  " + ligne(n));
  const voisines = voisinesDeLEtape(cle);
  const MOTS = { meme: "même notion", apres: "ouvre sur", avant: "s'appuie sur", pont: "pont vers" };
  console.log(`\n${voisines.length} étape(s) voisine(s), déduites de la carte :`);
  for (const v of voisines.slice(0, 25)) console.log(`  ${v.etape.padEnd(12)} ${v.liens.map((l) => `${MOTS[l.type]} ${l.autre}`).join(" ; ")}`);
  if (voisines.length > 25) console.log(`  … et ${voisines.length - 25} autres`);
}

function uneNotion(cle) {
  const n = notion(cle);
  if (!n) { console.log(`Notion inconnue : ${cle}. Essayer « cherche ».`); return; }
  console.log(ligne(n));
  if (n.talon) console.log("\nC'est un talon : une notion des programmes qu'aucune étape ne joue encore (talons.js).");
  console.log(`\nÀ rencontrer avant, de proche en proche : ${avantTout(cle).join(", ") || "rien"}`);
  console.log(`Ouvre sur : ${LISTE.filter((m) => m.avant.includes(cle)).map((m) => m.cle).join(", ") || "rien"}`);
  console.log(`Étapes sur la carte : ${etapesDeLaNotion(cle).join(", ") || "aucune"}`);
  console.log(`Étapes dans la brume : ${etapesDeLaNotion(cle, { brume: true }).filter((e) => ETAPES_EN_BRUME[e]).join(", ") || "aucune"}`);
  const ponts = pontsDeLaNotion(cle);
  console.log(`\n${ponts.length} pont(s) :`);
  for (const p of ponts) console.log(`  → ${p.autre} (${NOTIONS[p.autre].discipline}) : ${p.phrase}`);
}

function cherche(mot) {
  const m = (mot ?? "").toLowerCase();
  for (const n of LISTE) if (n.cle.includes(m) || n.nom.toLowerCase().includes(m)) console.log(ligne(n));
}

// Les défauts (ils font échouer l'outil et les essais), puis les avertissements (ils ne
// bloquent rien : les inversions de niveau, à corriger avec Jérôme en phase 3).
function controle() {
  const defauts = controler();
  for (const d of defauts) console.log(" - " + d);
  console.log(defauts.length === 0 ? "Aucun défaut." : `${defauts.length} défaut(s).`);
  const avertissements = avertir();
  console.log(`\n${avertissements.length} avertissement(s), des inversions de niveau (une notion qui suppose une notion plus avancée) :`);
  for (const a of avertissements) console.log(" ! " + a);
  process.exitCode = defauts.length === 0 ? 0 : 1;
}

// Les talons, trous à combler : par cycle, puis ceux des parcours de seconde.
function talons() {
  const liste = LISTE.filter((n) => n.talon);
  console.log(`${liste.length} talons : des notions des programmes qu'aucune étape ne joue encore (src/notions/talons.js).`);
  for (const c of CYCLES) {
    const duCycle = liste.filter((n) => n.cycle === c.cle);
    if (duCycle.length === 0) continue;
    console.log(`\n${c.cle} — ${c.nom} (${duCycle.length}) :`);
    for (const n of duCycle) console.log("  " + ligne(n));
  }
  console.log("\nLes trous des parcours :");
  for (const p of PARCOURS) {
    const trous = trousDuParcours(p);
    console.log(`  ${p.cle} (${trous.length}) : ${trous.join(", ") || "aucun"}`);
  }
}

const commandes = { bilan, etape, notion: uneNotion, cherche, controle, talons };
if (commandes[commande]) commandes[commande](argument);
else console.log("Commandes : bilan, etape <clé>, notion <clé>, cherche <mot>, controle, talons");
