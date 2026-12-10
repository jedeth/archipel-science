// Le chargement de Giac (tranche E2, relecture, 10/12/2026) : un chargement raté n'est pas
// gardé. Avant, la promesse rompue restait en mémoire, et chaque question suivante échouait
// aussitôt : « Réessaie dans un moment », dans « Ma séance », ne pouvait jamais réussir.
// Ces essais tournent sans navigateur : on prête au module une fausse page (window, document).
import { describe, it, expect, vi, afterEach } from "vitest";

// Une fausse page : chaque <script> ajouté est noté ; « reussir » dit si le suivant se charge.
function faussePage({ reussir }) {
  const scripts = [];
  const page = { scripts, reussir };
  vi.stubGlobal("window", {});
  vi.stubGlobal("document", {
    createElement: () => ({}),
    body: {
      appendChild(balise) {
        scripts.push(balise);
        // Comme un navigateur : la balise se charge (ou non) un peu plus tard.
        setTimeout(() => {
          if (!page.reussir) return balise.onerror?.();
          // Le fichier de Giac, chargé, prépare son module puis appelle onRuntimeInitialized.
          window.Module.cwrap = () => (commande) => `réponse à ${commande}`;
          window.Module.onRuntimeInitialized();
        }, 0);
        return balise;
      },
    },
  });
  return page;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules(); // chaque essai repart d'un module neuf (sa promesse de chargement est en mémoire)
});

describe("le chargement de Giac", () => {
  it("après un chargement raté, la question suivante réessaie de charger, et peut réussir", async () => {
    const page = faussePage({ reussir: false });
    const { demanderAGiac, etatDeGiac } = await import("./giac.js");
    await expect(demanderAGiac("1+1")).rejects.toThrow();
    expect(etatDeGiac.erreur).not.toBe(null);
    page.reussir = true;
    expect(await demanderAGiac("1+1")).toBe("réponse à 1+1");
    expect(page.scripts.length).toBe(2);
    expect(etatDeGiac.pret).toBe(true);
    expect(etatDeGiac.erreur).toBe(null);
  });

  it("un chargement réussi n'est fait qu'une fois", async () => {
    const page = faussePage({ reussir: true });
    const { demanderAGiac } = await import("./giac.js");
    await Promise.all([demanderAGiac("1"), demanderAGiac("2")]);
    expect(await demanderAGiac("3")).toBe("réponse à 3");
    expect(page.scripts.length).toBe(1);
  });
});
