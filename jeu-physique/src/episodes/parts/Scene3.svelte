<!--
  ÉTAPE 3 « LE PLUS GROS MORCEAU » — LA SCÈNE
  ===========================================
  Une tarte aux pommes, et une grosse faim : un tiers ou un quart ? Le piège est dans les
  nombres : 4 est plus grand que 3, et pourtant le quart est plus petit que le tiers. Après
  le pari, on coupe deux tartes pareilles, l'une en 3, l'autre en 4, et le joueur POSE le
  tiers sur le quart : il dépasse. Puis il tourne le coupe-tarte, de 2 à 12 parts, et voit
  la part fondre quand le nombre du bas grandit.

  La scène passe par quatre phases :
    "pari"    : la question, trois réponses ;
    "coupees" : deux tartes coupées ; faire glisser le tiers sur le quart ;
    "pose"    : le tiers dépasse ; la relecture du pari ;
    "molette" : couper en 2, 3, 4… 12 parts, et regarder une part.
-->
<script>
  import Plat from "./Plat.svelte";
  import Coupe from "./Coupe.svelte";
  import Fraction from "./Fraction.svelte";
  import Choix from "../../composants/Choix.svelte";
  import { glisser } from "./glisser.js";
  import { ACCROCHES, LE_TIERS, LE_QUART, PARI_3 } from "./donnees.js";
  import { fraction, partsEgales, nomDUnePart } from "../../lib/parts.js";

  let { auContinuer } = $props();   // la fonction appelée par le bouton « À toi »

  const CY = 84;
  const R = 62;
  const CX_TIERS = 84;
  const CX_QUART = 236;
  const ACCROCHE = 40;
  // Après trois réglages du coupe-tarte, le joueur a vu ce qu'il y avait à voir.
  const REGLAGES_ATTENDUS = 3;

  let phase = $state("pari");
  let pari = $state(null);
  let deplacement = $state({ dx: 0, dy: 0 });
  let nombre = $state(2);        // le réglage du coupe-tarte
  let reglages = $state(0);      // combien de fois il a été changé

  const tiers = partsEgales(LE_TIERS.bas);
  const quarts = partsEgales(LE_QUART.bas);

  // Dans chaque tarte, la première part est celle qu'on compare.
  let etatsDesTiers = $derived(tiers.map((part, rang) => (rang === 0 ? "prise" : "claire")));
  const etatsDesQuarts = quarts.map((part, rang) => (rang === 0 ? "pleine" : "claire"));

  function deplacer(dx, dy) {
    deplacement = { dx, dy };
  }

  function lacher(dx, dy) {
    const ecart = Math.hypot(dx - (CX_QUART - CX_TIERS), dy);
    if (ecart <= ACCROCHE) poser();
    else deplacement = { dx: 0, dy: 0 };
  }

  function poser() {
    deplacement = { dx: CX_QUART - CX_TIERS, dy: 0 };
    phase = "pose";
  }

  // ---- Phase « molette » -----------------------------------------------------------------
  let partsReglees = $derived(partsEgales(nombre));
  let etatsRegles = $derived(partsReglees.map((part, rang) => (rang === 0 ? "pleine" : "claire")));

  // $effect : compte les changements du réglage. Le premier passage (à l'ouverture) ne
  // compte pas : on part de −1.
  let passages = -1;
  $effect(() => {
    nombre;
    passages += 1;
    reglages = passages;
  });
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#each ACCROCHES.parts3 as phrase (phrase)}<p>{phrase}</p>{/each}
  </div>

  {#if phase === "pari"}
    <svg class="scene" viewBox="0 0 320 178" role="img" aria-label="Une tarte aux pommes entière">
      <Plat cx={160} cy={89} r={78} parts={partsEgales(1)} genre="tarte" />
    </svg>
  {:else if phase === "molette"}
    <svg class="scene" viewBox="0 0 320 178" role="img"
         aria-label={"Une tarte coupée en " + nombre + " parts égales, une part colorée"}>
      <Plat cx={160} cy={89} r={78} parts={partsReglees} etats={etatsRegles} genre="tarte" />
    </svg>
  {:else}
    <svg class="scene" viewBox="0 0 320 178" role="img"
         aria-label="Deux tartes pareilles. À gauche, coupée en 3 : un tiers. À droite, coupée en 4 : un quart.">
      <Plat cx={CX_TIERS} cy={CY} r={R} parts={tiers} etats={etatsDesTiers} genre="tarte" />
      <Plat cx={CX_QUART} cy={CY} r={R} parts={quarts} etats={etatsDesQuarts} genre="tarte" />
      <text class="legende" x={CX_TIERS} y="170">Coupée en 3</text>
      <text class="legende" x={CX_QUART} y="170">Coupée en 4</text>
      <!-- Le tiers, soulevé : il suit le doigt. -->
      <g class="soulevee" class:libre={phase === "coupees"}
         transform={`translate(${deplacement.dx} ${deplacement.dy})`}
         use:glisser={{ actif: phase === "coupees", auDeplacer: deplacer, auLacher: lacher }}>
        <Plat cx={CX_TIERS} cy={CY} r={R} parts={[tiers[0]]} etats={["voile"]} genre="tarte" assiette={false} />
      </g>
    </svg>
  {/if}

  <div class="ecran-panneau">
    {#if phase === "pari"}
      <Choix reponses={PARI_3.reponses} choisie={pari === null ? null : { id: pari }} bloque={pari !== null} auChoisir={(reponse) => { pari = reponse.id; }} />
      {#if pari !== null}
        <p class="ecran-note">Pari noté. Maintenant, vérifie avec tes mains.</p>
        <button class="bouton-principal" onclick={() => { phase = "coupees"; }}>Couper deux tartes pareilles</button>
      {/if}

    {:else if phase === "coupees"}
      <p class="ecran-encadre">Fais glisser le tiers sur le quart, pour les comparer.</p>
      <button class="bouton-secondaire" onclick={poser}>Poser le tiers sur le quart</button>

    {:else if phase === "pose"}
      <p class="ecran-encadre" role="status">Le tiers dépasse du quart. {PARI_3.relectures[pari]}</p>
      <div class="ecran-encadre comparaison">
        <Fraction f={LE_TIERS} grande /><span>est plus grand que</span><Fraction f={LE_QUART} grande />
      </div>
      <button class="bouton-principal" onclick={() => { phase = "molette"; }}>Et si on coupe en plus de parts ?</button>

    {:else}
      <p class="ecran-encadre">Change le nombre de parts, et regarde la part colorée.</p>
      <Coupe bind:nombre />
      <div class="ecran-encadre comparaison" role="status">
        <Fraction f={fraction(1, nombre)} grande /><span>{nomDUnePart(nombre)}</span>
      </div>
      {#if reglages >= REGLAGES_ATTENDUS}
        <p class="ecran-note">Plus le nombre du bas est grand, plus la part est petite.</p>
        <button class="bouton-principal" onclick={auContinuer}>À toi</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  .ecran-consigne p { margin: 0 0 4px 0; }
  .ecran-consigne p:last-child { margin-bottom: 0; font-weight: 700; }
  .scene { display: block; width: 100%; height: auto; margin-top: 8px; }
  .legende { font-size: 12px; text-anchor: middle; fill: var(--encre-douce); }
  .soulevee.libre { cursor: grab; }
  .ecran-encadre { margin: 0; }
  .comparaison { display: flex; align-items: center; justify-content: center; gap: 12px; }
  .comparaison span { font-size: 16px; font-weight: 700; }
</style>
