/*
  LE VRAI GIAC JUGE LES EXERCICES DE TOUS LES PROGRAMMES (la séance commune, 20 décembre 2026)
  ===========================================================================================
  Pour chaque gabarit de chaque programme de « Ma séance » (les vecteurs, le calcul de 4e…), trente
  tirages, jugés par le VRAI Giac (giac-pour-les-essais.js), par la fonction même de l'écran
  (jugerUneSaisie) :
    - la réponse attendue, tapée telle quelle, est « juste » ;
    - un décimal tapé à la française (« 0,001 » pour 1/1000) est « juste » aussi ;
    - chaque erreur connue, tapée, est « fausse » ET reconnue : son code revient (c'est ce qui
      fait dire à l'écran « Tu as multiplié les exposants… »).
*/
import { describe, it, expect, beforeAll } from "vitest";
import { giacPourLesEssais } from "../lib/giac-pour-les-essais.js";
import { fabriquerItem, jugerUneSaisie, jugerDesChamps, latexDe } from "../olympiade/gabarits.js";
import { PROGRAMMES, gabaritsDuProgramme } from "./programmes.js";

let demander;
beforeAll(async () => { demander = await giacPourLesEssais(); }, 60000);

// Ce que l'élève tape pour une réponse : deux cases pour un couple, une pour un nombre.
const tape = (reponse) => (reponse.sorte === "couple" ? { x: reponse.x, y: reponse.y } : { n: reponse.valeur });

for (const programme of PROGRAMMES) {
  describe(`le programme « ${programme.nom} », jugé par le vrai Giac`, () => {
    for (const gabarit of gabaritsDuProgramme(programme)) {
      it(`${gabarit.id} : la réponse juste est juste, chaque erreur connue est reconnue`, async () => {
        for (let i = 1; i <= 30; i++) {
          const item = fabriquerItem(gabarit, i * 104729, "saisie");
          const quoi = `${gabarit.id}, graine ${i * 104729}`;
          // Une expression en x (23/12/2026) : tapée en LaTeX, comme au pavé, et jugée par jugerDesChamps.
          // Une formule (isoler une grandeur, 23/12/2026) : son LaTeX tapé, jugé par jugerDesChamps.
          if (item.attendu.sorte === "formule") {
            expect(await jugerDesChamps(item, { n: item.attendu.latex }, demander), quoi).toEqual({ verdict: "juste", erreur: null });
            for (const e of item.erreurs) expect(await jugerDesChamps(item, { n: e.valeur.latex }, demander), `${quoi}, ${e.code}`).toEqual({ verdict: "faux", erreur: e.code });
            continue;
          }
          // Un choix (« aff-nature », 23/12/2026) : il se juge sur l'écran de la chasse, sans Giac
          // (isoler-et-affines.test.js).
          if (item.attendu.sorte === "choix") continue;
          if (item.attendu.sorte === "expression") {
            expect(await jugerDesChamps(item, { n: latexDe(item.attendu) }, demander), quoi).toEqual({ verdict: "juste", erreur: null });
            for (const e of item.erreurs) expect(await jugerDesChamps(item, { n: latexDe(e.valeur) }, demander), `${quoi}, ${e.code}`).toEqual({ verdict: "faux", erreur: e.code });
            continue;
          }
          expect(await jugerUneSaisie(item, tape(item.attendu), demander), quoi).toEqual({ verdict: "juste", erreur: null });
          if (item.attendu.latex?.includes("{,}")) {
            const aLaFrancaise = item.attendu.latex.replace(/\\,/g, "").replace("{,}", ",");
            expect((await jugerUneSaisie(item, { n: aLaFrancaise }, demander)).verdict, `${quoi} : ${aLaFrancaise}`).toBe("juste");
          }
          for (const e of item.erreurs) {
            expect(await jugerUneSaisie(item, tape(e.valeur), demander), `${quoi}, ${e.code}`).toEqual({ verdict: "faux", erreur: e.code });
          }
        }
      }, 60000);
    }
  });
}
