/*
  LE CALCUL PAS À PAS : SES ESSAIS (31 décembre 2026)
  ===================================================
  Sur une loi dont on connaît la réponse exacte (un ressort : position″ = −position), le pas de
  Runge-Kutta est d'ordre 4 : un pas deux fois plus petit, une erreur seize fois plus petite au bout
  d'une même durée. Il sert les tableaux ordinaires comme les Float64Array, sans changer l'état reçu.
*/
import { describe, it, expect } from "vitest";
import { unPas } from "./pas-a-pas.js";

const ressort = (u) => [u[1], -u[0]];
/** L'erreur sur la position après une durée de 1, en n pas. La réponse exacte : cos(1). */
function erreur(n) {
  let u = [1, 0];
  for (let i = 0; i < n; i++) u = unPas(ressort, u, 1 / n);
  return Math.abs(u[0] - Math.cos(1));
}

describe("le calcul pas à pas", () => {
  it("un pas sur une loi constante : l'état avance d'autant", () => {
    expect(unPas(() => [2, -3], [1, 1], 0.5)).toEqual([2, -0.5]);
  });
  it("il est d'ordre 4 : un pas deux fois plus petit, une erreur seize fois plus petite", () => {
    const rapports = [10, 20, 40].map((n) => erreur(n) / erreur(2 * n));
    for (const r of rapports) { expect(r).toBeGreaterThan(15); expect(r).toBeLessThan(17); }
    expect(erreur(100)).toBeLessThan(1e-10);
  });
  it("la loi reçoit l'instant : au début, deux fois au milieu, à la fin du pas", () => {
    const instants = [];
    unPas((u, t) => { instants.push(t); return [0]; }, [0], 0.2, 1);
    expect(instants).toEqual([1, 1.1, 1.1, 1.2]);
    // u′ = t : l'intégrale exacte de 1 à 1,2 vaut (1,2² − 1²)/2.
    expect(unPas((u, t) => [t], [0], 0.2, 1)[0]).toBeCloseTo(0.22, 14);
  });
  it("il rend un tableau neuf, de la sorte reçue, sans changer l'état reçu", () => {
    const etat = [1, 0], suivant = unPas(ressort, etat, 0.1);
    expect(etat).toEqual([1, 0]);
    expect(Array.isArray(suivant)).toBe(true);
    const vite = new Float64Array([1, 0]), apres = unPas((u) => Float64Array.of(u[1], -u[0]), vite, 0.1);
    expect(apres).toBeInstanceOf(Float64Array);
    expect([...vite]).toEqual([1, 0]);
    expect([...apres]).toEqual(suivant);      // les mêmes nombres, au bit près
  });
});
