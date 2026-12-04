/*
  L'OUTIL DE LA CARTE DES NOTIONS
  ===============================
  Pour lire la carte depuis le terminal, sans ouvrir le jeu. Depuis jeu-physique :

      npm run notions                      le bilan : combien de notions, où, et ce qui manque
      npm run notions -- etape air1        ce qu'une étape touche, et ses voisines déduites
      npm run notions -- notion logarithme une notion : ses « avant », ses étapes, ses ponts
      npm run notions -- cherche pression  les notions dont le nom ou la clé contient un mot
      npm run notions -- controle          les défauts de la carte (rien = tout va bien)

  Tout ce qu'il affiche vient de src/notions/notions.js : l'outil ne calcule rien lui-même.
*/
import { LISTE, NOTIONS, notion, notionsDeLEtape, etapesDeLaNotion, voisinesDeLEtape, avantTout, pontsDeLaNotion, controler } from "../../src/notions/notions.js";
import { ETAPES } from "../../src/notions/etapes.js";
import { ETAPES_EN_BRUME } from "../../src/notions/etapes-en-brume.js";
import { PONTS } from "../../src/notions/ponts.js";
import { DISCIPLINES, CYCLES } from "../../src/notions/vocabulaire.js";

const [commande = "bilan", argument] = process.argv.slice(2);
const ligne = (n) => `${n.cle.padEnd(36)} ${n.cycle.padEnd(4)} ${n.discipline.padEnd(8)} ${n.domaine.padEnd(18)} ${n.nom}`;

function bilan() {
  console.log(`${LISTE.length} notions, ${PONTS.length} ponts, ${Object.keys(ETAPES).length} étapes sur la carte, ${Object.keys(ETAPES_EN_BRUME).length} dans la brume.\n`);
  console.log("Par discipline et par cycle (le nombre de notions) :");
  console.log("            " + CYCLES.map((c) => c.cle.padStart(5)).join("") + "  total");
  for (const d of Object.keys(DISCIPLINES)) {
    const miennes = LISTE.filter((n) => n.discipline === d);
    if (miennes.length === 0) continue;
    console.log(d.padEnd(12) + CYCLES.map((c) => String(miennes.filter((n) => n.cycle === c.cle).length).padStart(5)).join("") + String(miennes.length).padStart(7));
  }
  const surLaCarte = new Set(Object.values(ETAPES).flat());
  const dansLaBrume = new Set(Object.values(ETAPES_EN_BRUME).flat());
  const attendent = LISTE.filter((n) => !surLaCarte.has(n.cle) && dansLaBrume.has(n.cle));
  const sansRien = LISTE.filter((n) => !surLaCarte.has(n.cle) && !dansLaBrume.has(n.cle));
  console.log(`\n${LISTE.filter((n) => surLaCarte.has(n.cle)).length} notions ont une étape sur la carte du jeu.`);
  console.log(`${attendent.length} n'en ont qu'une dans la brume (elles attendent qu'une île soit dessinée).`);
  console.log(`${sansRien.length} n'ont aucune étape nulle part :`);
  for (const n of sansRien) console.log("  " + ligne(n));
  const defauts = controler();
  console.log(defauts.length === 0 ? "\nAucun défaut." : `\n${defauts.length} défaut(s), voir « controle ».`);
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

function controle() {
  const defauts = controler();
  for (const d of defauts) console.log(" - " + d);
  console.log(defauts.length === 0 ? "Aucun défaut." : `${defauts.length} défaut(s).`);
  process.exitCode = defauts.length === 0 ? 0 : 1;
}

const commandes = { bilan, etape, notion: uneNotion, cherche, controle };
if (commandes[commande]) commandes[commande](argument);
else console.log("Commandes : bilan, etape <clé>, notion <clé>, cherche <mot>, controle");
