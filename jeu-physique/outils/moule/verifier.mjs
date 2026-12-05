// L'OUTIL DES RÉDACTEURS : vérifie ce qui est écrit pour une ou plusieurs îles.
//
//   node outils/moule/verifier.mjs recette briques      (depuis le dossier jeu-physique)
//   node outils/moule/verifier.mjs                      (toutes les îles)
//
// Pour chaque île, il relit :
//   - src/episodes/moule/contenus/<île>.js : une fiche par étape du primaire, bien écrite ;
//   - src/carte/iles/<île>.js              : RESUMES et PICTOS de ces mêmes étapes ;
//   - src/carte/iles/<île>.suite.js        : RESUMES des autres étapes de l'île.
// Les deux derniers ne concernent que les 22 îles posées sur la carte le 4 décembre 2026.
// Il se termine en erreur (code 1) s'il reste quelque chose à corriger.
import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ETAPES_DU_MOULE, ileDeLEtape, controlerLEtape, jugerLeDefi } from "../../src/episodes/moule/moule.js";
import { controlerLeResume, controlerLePicto } from "../../src/carte/controle-des-iles.js";
import { CATALOGUE_DES_ILES, ILES_NOUVELLES } from "./iles.mjs";

const racine = fileURLToPath(new URL("../../src/", import.meta.url));
const charger = async (chemin) => (existsSync(racine + chemin) ? await import(pathToFileURL(racine + chemin) + "?" + Date.now()) : null);

const demandees = process.argv.slice(2);
const iles = demandees.length > 0 ? demandees : Object.keys(CATALOGUE_DES_ILES);
let fautes = 0;
const dire = (texte) => { fautes += 1; console.log("  ✗ " + texte); };

for (const ile of iles) {
  if (!(ile in CATALOGUE_DES_ILES)) { console.log(ile + " : île inconnue"); fautes += 1; continue; }
  console.log("== " + ile + " (« " + CATALOGUE_DES_ILES[ile].nom + " »)");
  const duMoule = ETAPES_DU_MOULE.filter((nom) => ileDeLEtape(nom) === ile);

  // ---- Les fiches ---------------------------------------------------------------------
  if (duMoule.length > 0) {
    const module = await charger("episodes/moule/contenus/" + ile + ".js");
    if (module === null) dire("le fichier contenus/" + ile + ".js manque");
    else if (typeof module.ETAPES !== "object") dire("contenus/" + ile + ".js doit exporter ETAPES");
    else {
      for (const nom of Object.keys(module.ETAPES)) if (!duMoule.includes(nom)) dire(nom + " : cette étape n'est pas à écrire ici");
      for (const nom of duMoule) {
        const fiche = module.ETAPES[nom];
        if (fiche === undefined) { dire(nom + " : la fiche manque"); continue; }
        const erreurs = controlerLEtape(fiche);
        for (const erreur of erreurs) dire(nom + " : " + erreur);
        if (erreurs.length === 0) {
          fiche.defis.forEach((defi, rang) => {
            const bonne = { choix: defi.bonne, nombre: String(defi.attendu), ranger: defi.ordre, cocher: defi.bonnes, atelier: { atteint: true } }[defi.type];
            if (!jugerLeDefi(defi, bonne).juste) dire(nom + ", défi " + (rang + 1) + " : la bonne réponse n'est pas jugée juste");
          });
        }
      }
    }
  }

  // ---- La carte : résumés et pictogrammes (îles nouvelles seulement) --------------------
  if (ILES_NOUVELLES.includes(ile)) {
    const toutes = CATALOGUE_DES_ILES[ile].etapes.map((_, rang) => ile + (rang + 1));
    const primaire = toutes.filter((nom) => ileDeLEtape(nom) !== null);
    const suite = toutes.filter((nom) => ileDeLEtape(nom) === null);
    const module = await charger("carte/iles/" + ile + ".js");
    if (module === null) dire("le fichier carte/iles/" + ile + ".js manque");
    else {
      for (const nom of Object.keys(module.RESUMES ?? {})) if (!primaire.includes(nom)) dire("RESUMES." + nom + " : en trop");
      for (const nom of Object.keys(module.PICTOS ?? {})) if (!primaire.includes(nom)) dire("PICTOS." + nom + " : en trop");
      for (const nom of primaire) {
        for (const erreur of controlerLeResume(module.RESUMES?.[nom])) dire("RESUMES." + nom + " : " + erreur);
        for (const erreur of controlerLePicto(module.PICTOS?.[nom])) dire("PICTOS." + nom + " : " + erreur);
      }
    }
    if (suite.length > 0) {
      const moduleSuite = await charger("carte/iles/" + ile + ".suite.js");
      if (moduleSuite === null) dire("le fichier carte/iles/" + ile + ".suite.js manque");
      else {
        for (const nom of Object.keys(moduleSuite.RESUMES ?? {})) if (!suite.includes(nom)) dire("suite, RESUMES." + nom + " : en trop");
        for (const nom of suite) for (const erreur of controlerLeResume(moduleSuite.RESUMES?.[nom])) dire("suite, RESUMES." + nom + " : " + erreur);
      }
    }
  }
}
console.log(fautes === 0 ? "\nTout est bon." : "\n" + fautes + " point(s) à corriger.");
process.exit(fautes === 0 ? 0 : 1);
