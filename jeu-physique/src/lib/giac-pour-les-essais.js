/*
  LE VRAI GIAC, POUR LES ESSAIS (17 décembre 2026, PROCHAINE-TRANCHE.md de 16 h 30, correctifs D et E)
  =====================================================================================================
  Dans le jeu, Giac se charge par une balise <script> (giac.js). Les essais tournent sous Node, sans
  page : ce fichier charge le MÊME fichier, public/vendor/giac/giacwasm.js, que Giac sait faire tourner
  sous Node (il le prévoit lui-même). Node le lirait comme un module ES (le jeu est « type: module ») :
  on en pose donc une copie en « .cjs » dans le dossier temporaire du système, puis on la charge.
  Environ 300 ms, une fois par fichier d'essais.

      const demander = await giacPourLesEssais();
      await demander("diff(x^2,x)")   // « 2*x »

  Réservé aux essais : le jeu ne l'importe jamais.
*/
import { copyFileSync, existsSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

let promesse = null;

/** Charge Giac une fois ; rend une fonction (commande) → promesse de la réponse, comme demanderAGiac. */
export function giacPourLesEssais() {
  if (promesse !== null) return promesse;
  promesse = new Promise((resoudre, rejeter) => {
    const source = fileURLToPath(new URL("../../public/vendor/giac/giacwasm.js", import.meta.url));
    const copie = join(tmpdir(), "giacwasm-essais.cjs");
    if (!existsSync(copie) || statSync(copie).size !== statSync(source).size) copyFileSync(source, copie);
    globalThis.Module = {
      print: () => {}, printErr: () => {},
      onRuntimeInitialized() {
        const caseval = globalThis.Module.cwrap("caseval", "string", ["string"]);
        resoudre(async (commande) => caseval(commande));
      },
    };
    try {
      const charge = createRequire(import.meta.url)(copie);
      if (charge && charge !== globalThis.Module) { charge.onRuntimeInitialized = globalThis.Module.onRuntimeInitialized; globalThis.Module = charge; }
    } catch (erreur) { rejeter(erreur); }
  });
  return promesse;
}
