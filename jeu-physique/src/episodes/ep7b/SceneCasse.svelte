<!--
  ÉPISODE 7b — SCÈNE « LA LIAISON QUI CASSE »
  ===========================================
  Décision de Jérôme (20 novembre 2026) : une vraie scène. EPISODES-6-7.md, scène 6 :
    1. « etirer »  : le doigt tire l'hydrogène loin du chlore (un curseur, en picomètres) ;
                     l'effort grandit d'abord comme pour un ressort, puis cesse de grandir,
                     diminue, et la liaison lâche. Le téléphone vibre selon l'effort (substitut
                     de force, règle du cadrage ; comme au 5a) ;
    2. « courbes » : l'énergie rangée dans un vrai ressort (la parabole du 5a) et dans la
                     liaison (modèle de Morse), qui se couche et plafonne : l'énergie de liaison ;
    3. « chiffre » : 431 kJ par mole ; Giac la divise par le nombre d'Avogadro : 7,2 × 10⁻¹⁹ J ;
    4. « explique » : plus on étire, plus le ressort mollit ; un ressort plus mou vibre plus
                     lentement ; l'hydrogène, plus léger, en est plus touché que le deutérium :
                     la raie de D–Cl est un peu moins loin que prévu.

  LA VIBRATION : navigator.vibrate existe sur Android ; ailleurs, il ne fait rien (« ?. »).
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Molecule from "../ep7a/Molecule.svelte";
  import { demanderAGiac } from "../../lib/giac.js";
  import { creerValeurAdmise, creerValeurCalculee, formaterNombre } from "../../lib/valeurs.js";
  import { forceDeMorse, forceDuRessort, energieDeMorse, energieDuRessort, PROFONDEUR_J, ETIREMENT_DU_PLAFOND } from "../../lib/liaison.js";
  import { ETIREMENT_MAX_PM, ETIREMENT_DE_RUPTURE_PM, ENERGIE_DE_LIAISON, NOMBRE_D_AVOGADRO, ADMIS_DE_LA_CASSE } from "./donnees.js";

  let { auContinuer } = $props();

  let phase = $state("etirer");
  let x = $state(0);                 // l'étirement, en picomètres
  let plusLoin = $state(0);          // le plus grand étirement atteint
  let casse = $state(false);
  let parMolecule = $state.raw(null);
  let occupe = $state(false);
  let erreur = $state("");

  // La force, en nanonewtons, pour un étirement en picomètres.
  function nN(pm) { return forceDeMorse(pm * 1e-12) * 1e9; }
  // La force d'un vrai ressort de 516 N/m, en nanonewtons, pour un étirement en picomètres.
  function forceDuRessortPm(pm) { return forceDuRessort(pm * 1e-12) * 1e9; }
  let force = $derived(casse ? 0 : nN(x));
  const PLAFOND_PM = ETIREMENT_DU_PLAFOND * 1e12;   // 37 pm

  function etirer(valeur) {
    if (casse) { return; }
    x = valeur;
    if (valeur > plusLoin) {
      plusLoin = valeur;
      // Une vibration d'autant plus longue que la liaison résiste.
      try { navigator.vibrate?.(Math.round(4 + nN(valeur) * 6)); } catch (e) { /* pas de vibration ici */ }
    }
    if (valeur >= ETIREMENT_DE_RUPTURE_PM) {
      casse = true;
      try { navigator.vibrate?.([0, 60, 40, 60]); } catch (e) { /* idem */ }
    }
  }

  // ---- Les graphiques ---------------------------------------------------------------------
  // Force : x de 0 à 150 pm sur 230 points ; F de 0 à 20 nN sur 90 points.
  function gx(pm) { return 40 + (pm / ETIREMENT_MAX_PM) * 230; }
  function gyF(n) { return 100 - Math.min(n, 20) / 20 * 90; }
  // Une courbe, tracée jusqu'à « jusque » ; elle s'arrête au haut du graphique (« plafond »),
  // pour qu'un vrai ressort, qui sort du cadre, ne paraisse pas plafonner lui aussi.
  function trace(fonction, jusque, gy, plafond = Infinity) {
    let s = "";
    for (let i = 0; i <= 120; i++) {
      const pm = (jusque * i) / 120;
      const v = fonction(pm);
      s += (i === 0 ? "" : " ") + gx(pm).toFixed(1) + "," + gy(Math.min(v, plafond)).toFixed(1);
      if (v >= plafond) { break; }
    }
    return s;
  }
  // Énergie : de 0 à 1,3 fois la profondeur du puits, sur 90 points.
  function gyE(rapport) { return 100 - Math.min(rapport, 1.3) / 1.3 * 90; }

  async function calculerParMolecule() {
    occupe = true;
    erreur = "";
    try {
      const r = Number(await demanderAGiac("evalf(" + ENERGIE_DE_LIAISON + "e3/" + NOMBRE_D_AVOGADRO + ")"));
      if (Number.isNaN(r)) { throw new Error("réponse illisible"); }
      const D = creerValeurAdmise({ symbole: "D", nom: "énergie de liaison de H–Cl", nombre: ENERGIE_DE_LIAISON, unite: "kJ/mol", decimales: 0, detail: "Une valeur de table : l'énergie pour casser une mole de liaisons H–Cl." });
      const NA = creerValeurAdmise({ symbole: "N_A", nom: "nombre d'Avogadro", nombre: NOMBRE_D_AVOGADRO, unite: "/mol", decimales: 3, scientifique: true, detail: "Le nombre de molécules dans une mole : une valeur fixée." });
      parMolecule = creerValeurCalculee({
        symbole: "E", nom: "énergie pour casser une seule liaison H–Cl", nombre: r, unite: "J", decimales: 1, scientifique: true,
        detail: "L'énergie d'une mole de liaisons, divisée par le nombre de liaisons dans une mole. Calculé par Giac.",
        operation: "E = \\dfrac{D}{N_A}", parents: [D, NA]
      });
      phase = "explique";
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "etirer"}
      Tire l'hydrogène loin du chlore, avec le doigt (le curseur). Regarde, et sens, l'effort
      de la liaison. L'étirement se compte en picomètres (pm), des milliardièmes de millimètre ;
      l'effort, en nanonewtons (nN), des milliardièmes de newton.
    {:else if phase === "courbes"}
      Compare l'énergie rangée dans un vrai ressort et dans la liaison.
    {:else}
      Ce que coûte une liaison.
    {/if}
  </div>

  {#if phase === "etirer"}
    <Molecule etirement={casse ? 110 : Math.min(100, x * 0.4)} {casse} fleches={casse || x === 0 ? null : { h: Math.min(60, force * 7), cl: Math.min(60, force * 7) }} />
    <svg viewBox="0 0 300 118" class="graphique" role="img" aria-label="La force de la liaison en fonction de l'étirement, comparée à celle d'un ressort">
      <line x1="40" y1="100" x2="275" y2="100" class="axe" />
      <line x1="40" y1="100" x2="40" y2="6" class="axe" />
      <text x="44" y="10" class="t-axe">force (nN)</text>
      <text x="275" y="114" class="t-axe fin">étirement (pm)</text>
      {#each [100, 200, 300] as pm (pm)}<text x={gx(pm)} y="109" class="t-grad">{pm}</text>{/each}
      {#each [10, 20] as n (n)}<text x="36" y={gyF(n) + 3} class="t-grad fin">{n}</text>{/each}
      <polyline points={trace(forceDuRessortPm, ETIREMENT_MAX_PM, gyF, 20)} class="ressort" />
      <text x={gx(60)} y="20" class="t-courbe ressort-t">un vrai ressort : il sort du cadre</text>
      {#if plusLoin > 0}
        <polyline points={trace(nN, plusLoin, gyF)} class="morse" />
      {/if}
    </svg>
    <div class="ecran-panneau">
      <label class="curseur">
        <span>étirer</span>
        <input type="range" min="0" max={ETIREMENT_MAX_PM} step="1" value={x} disabled={casse}
               aria-label="Étirement de la liaison, en picomètres"
               oninput={(e) => etirer(Number(e.currentTarget.value))} />
        <span class="valeur">{x} pm</span>
      </label>
      <p class="ecran-note">Effort de la liaison : {casse ? "plus rien" : formaterNombre(force, 1) + " nN"}.</p>
      {#if !casse && plusLoin > PLAFOND_PM + 15}
        <p class="ecran-encadre">L'effort a cessé de grandir, puis il diminue : la liaison mollit. Continue.</p>
      {/if}
      {#if casse}
        <p class="ecran-encadre">
          La liaison a lâché. Au début, elle résistait comme un ressort ; vers {formaterNombre(PLAFOND_PM, 0)} pm,
          son effort a plafonné, à environ 7 nanonewtons ; puis il a faibli. Un vrai ressort, lui,
          aurait tiré de plus en plus fort.
        </p>
        <button class="bouton-principal" onclick={() => { phase = "courbes"; }}>Et l'énergie ?</button>
      {/if}
    </div>
  {:else}
    <svg viewBox="0 0 300 118" class="graphique" role="img" aria-label="L'énergie rangée : la parabole d'un ressort, et la courbe de la liaison qui plafonne">
      <line x1="40" y1="100" x2="275" y2="100" class="axe" />
      <line x1="40" y1="100" x2="40" y2="6" class="axe" />
      <text x="44" y="10" class="t-axe">énergie rangée</text>
      <text x="275" y="114" class="t-axe fin">étirement (pm)</text>
      {#each [100, 200, 300] as pm (pm)}<text x={gx(pm)} y="109" class="t-grad">{pm}</text>{/each}
      <line x1="40" y1={gyE(1)} x2="275" y2={gyE(1)} class="plateau" />
      <text x="272" y={gyE(1) - 3} class="t-courbe fin">énergie de liaison</text>
      <polyline points={trace((pm) => energieDuRessort(pm * 1e-12) / PROFONDEUR_J, ETIREMENT_MAX_PM, gyE, 1.3)} class="ressort" />
      <polyline points={trace((pm) => energieDeMorse(pm * 1e-12) / PROFONDEUR_J, ETIREMENT_MAX_PM, gyE)} class="morse" />
      <text x={gx(60)} y="20" class="t-courbe ressort-t">un vrai ressort (épisode 5a)</text>
      <text x={gx(150)} y={gyE(1) + 14} class="t-courbe morse-t">la liaison</text>
    </svg>
    <div class="ecran-panneau">
      {#if phase === "courbes"}
        <p class="ecran-encadre">
          Près du repos, les deux courbes se confondent : c'est là que le modèle du ressort
          marche. Plus loin, la courbe de la liaison se couche et plafonne : au-delà, les atomes
          sont séparés. La hauteur du plafond, c'est l'énergie qu'il faut fournir pour casser la
          liaison : l'<strong>énergie de liaison</strong> (programme de seconde).
        </p>
        <p class="ecran-encadre">Pour casser les liaisons H–Cl, il faut environ 431 kJ par mole de molécules. Et pour une seule molécule ?</p>
        <button class="bouton-principal" disabled={occupe} onclick={calculerParMolecule}>Diviser par le nombre d'Avogadro</button>
      {:else}
        <p class="mesure">Une seule liaison H–Cl : <ValeurAffichee valeur={parMolecule} avecSymbole={false} /></p>
        <p class="ecran-encadre">
          Et voici le dernier écart du défi. Plus on étire la liaison, plus elle mollit ; or elle
          vibre en s'étirant, et un ressort plus mou vibre plus lentement. La liaison vibre donc
          un peu moins vite qu'un ressort parfait. L'hydrogène, léger, s'étire plus loin que le
          deutérium et sent davantage cette mollesse : sa raie est plus décalée. Ta prévision
          partait de la raie de H–Cl : elle est allée un peu trop loin.
        </p>
        <Admis phrases={ADMIS_DE_LA_CASSE} />
        <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
      {/if}
      {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
    </div>
  {/if}
</div>

<style>
  .graphique { display: block; width: 100%; max-width: 420px; margin: 4px auto; }
  .axe { stroke: var(--encre); stroke-width: 1; }
  .t-axe { font-size: 7px; fill: var(--encre-douce); }
  .t-axe.fin, .t-courbe.fin { text-anchor: end; }
  .t-grad { font-size: 6.5px; text-anchor: middle; fill: var(--encre-douce); }
  .t-grad.fin { text-anchor: end; }
  .ressort { fill: none; stroke: var(--encre-douce); stroke-width: 1.2; stroke-dasharray: 4 3; }
  .morse { fill: none; stroke: var(--fleche-ressort); stroke-width: 2; }
  .plateau { stroke: #b45309; stroke-width: 0.8; stroke-dasharray: 2 2; }
  .t-courbe { font-size: 7px; font-weight: 700; fill: #b45309; }
  .ressort-t { fill: var(--encre-douce); }
  .morse-t { fill: var(--fleche-ressort); }
  .curseur { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 8px; width: 100%; font-size: 13px; }
  .curseur input { width: 100%; min-height: 40px; }
  .valeur { min-width: 50px; font-weight: 700; font-variant-numeric: tabular-nums; }
  .mesure { margin: 0; text-align: center; font-size: 15px; }
</style>
