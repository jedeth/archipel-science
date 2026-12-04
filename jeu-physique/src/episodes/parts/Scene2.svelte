<!--
  ÉTAPE 2 « DEUX PIZZAS, LA MÊME FAIM » — LA SCÈNE
  ================================================
  Deux pizzas pareilles. La tienne est coupée en 4, tu en manges 2 parts. Celle de ta
  voisine est coupée en 8, elle en mange 4. Qui a le plus mangé ? Après le pari, le joueur
  POSE ses deux parts sur celles de sa voisine : elles se couvrent exactement. Puis il
  recoupe une pizza, et voit 1/2 devenir 2/4, puis 4/8.

  La scène passe par quatre phases :
    "pari"    : la question, trois réponses ;
    "glisser" : faire glisser ses deux parts sur l'autre pizza ;
    "couvert" : les parts se couvrent ; la relecture du pari ;
    "recoupe" : recouper chaque part en deux, deux fois.
-->
<script>
  import Plat from "./Plat.svelte";
  import Fraction from "./Fraction.svelte";
  import Choix from "../../composants/Choix.svelte";
  import { glisser } from "./glisser.js";
  import { ACCROCHES, MA_PART, SA_PART, PARI_2 } from "./donnees.js";
  import { fraction, recouper, partsEgales } from "../../lib/parts.js";

  let { auContinuer } = $props();   // la fonction appelée par le bouton « À toi »

  // Les deux pizzas dans le dessin.
  const CY = 84;
  const R = 62;
  const CX_MOI = 84;
  const CX_ELLE = 236;
  // Lâchées à moins de 40 unités de leur place, mes parts s'y posent toutes seules.
  const ACCROCHE = 40;

  let phase = $state("pari");
  let pari = $state(null);
  let deplacement = $state({ dx: 0, dy: 0 });   // où sont mes parts, par rapport à ma pizza
  let plis = $state(0);                          // combien de fois on a recoupé (0 à 2)

  // Mes parts et les siennes : les premières parts de chaque pizza, en partant du haut.
  const mesParts = partsEgales(MA_PART.bas);
  const sesParts = partsEgales(SA_PART.bas);
  const mesPartsMangees = mesParts.slice(0, MA_PART.haut);

  // Ma pizza : mes parts mangées sont colorées ; une fois soulevées, il reste leur contour.
  let etatsDeMaPizza = $derived(mesParts.map((part, rang) => {
    if (rang >= MA_PART.haut) return "claire";
    return phase === "pari" ? "pleine" : "prise";
  }));
  const etatsDeSaPizza = sesParts.map((part, rang) => (rang < SA_PART.haut ? "pleine" : "claire"));

  // ---- Phase « glisser » -----------------------------------------------------------------
  function deplacer(dx, dy) {
    deplacement = { dx, dy };
  }

  function lacher(dx, dy) {
    const ecart = Math.hypot(dx - (CX_ELLE - CX_MOI), dy);
    if (ecart <= ACCROCHE) poser();
    else deplacement = { dx: 0, dy: 0 };   // lâchées ailleurs, elles reviennent
  }

  function poser() {
    deplacement = { dx: CX_ELLE - CX_MOI, dy: 0 };
    phase = "couvert";
  }

  // ---- Phase « recoupe » -----------------------------------------------------------------
  // 1/2, puis 2/4, puis 4/8 : la même moitié, recoupée.
  const DEPART = fraction(1, 2);
  let ecritures = $derived(Array.from({ length: plis + 1 }, (_, i) => recouper(DEPART, 2 ** i)));
  let laMoitie = $derived(ecritures[plis]);
  let partsRecoupees = $derived(partsEgales(laMoitie.bas));
  let etatsRecoupes = $derived(partsRecoupees.map((part, rang) => (rang < laMoitie.haut ? "pleine" : "claire")));
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#each ACCROCHES.parts2 as phrase (phrase)}<p>{phrase}</p>{/each}
  </div>

  {#if phase !== "recoupe"}
    <svg class="scene" viewBox="0 0 320 178" role="img"
         aria-label="Deux pizzas pareilles. À gauche, la tienne, coupée en 4 : 2 parts mangées. À droite, celle de ta voisine, coupée en 8 : 4 parts mangées.">
      <Plat cx={CX_MOI} cy={CY} r={R} parts={mesParts} etats={etatsDeMaPizza} genre="pizza" />
      <Plat cx={CX_ELLE} cy={CY} r={R} parts={sesParts} etats={etatsDeSaPizza} genre="pizza" />
      <text class="legende" x={CX_MOI} y="170">Toi : 2 parts sur 4</text>
      <text class="legende" x={CX_ELLE} y="170">Elle : 4 parts sur 8</text>

      {#if phase !== "pari"}
        <!-- Mes deux parts, soulevées : elles suivent le doigt. À moitié transparentes, pour
             voir les parts de la voisine dessous. -->
        <g class="soulevees" class:libres={phase === "glisser"}
           transform={`translate(${deplacement.dx} ${deplacement.dy})`}
           use:glisser={{ actif: phase === "glisser", auDeplacer: deplacer, auLacher: lacher }}>
          <Plat cx={CX_MOI} cy={CY} r={R} parts={mesPartsMangees} etats={["voile", "voile"]} genre="pizza" assiette={false} />
        </g>
      {/if}
    </svg>
  {:else}
    <svg class="scene" viewBox="0 0 320 178" role="img"
         aria-label={"Une pizza coupée en " + laMoitie.bas + " : " + laMoitie.haut + (laMoitie.haut > 1 ? " parts colorées" : " part colorée")}>
      <Plat cx={160} cy={89} r={78} parts={partsRecoupees} etats={etatsRecoupes} genre="pizza" />
    </svg>
  {/if}

  <div class="ecran-panneau">
    {#if phase === "pari"}
      <Choix reponses={PARI_2.reponses} choisie={pari === null ? null : { id: pari }} bloque={pari !== null} auChoisir={(reponse) => { pari = reponse.id; }} />
      {#if pari !== null}
        <p class="ecran-note">Pari noté. Maintenant, vérifie avec tes mains.</p>
        <button class="bouton-principal" onclick={() => { phase = "glisser"; }}>Vérifier</button>
      {/if}

    {:else if phase === "glisser"}
      <p class="ecran-encadre">Fais glisser tes deux parts sur celles de ta voisine.</p>
      <button class="bouton-secondaire" onclick={poser}>Poser mes parts sur les siennes</button>

    {:else if phase === "couvert"}
      <p class="ecran-encadre" role="status">{PARI_2.relectures[pari]}</p>
      <div class="ecran-encadre egalite">
        <Fraction f={MA_PART} grande /><span>=</span><Fraction f={SA_PART} grande />
      </div>
      <button class="bouton-principal" onclick={() => { phase = "recoupe"; }}>Recouper les parts</button>

    {:else}
      <p class="ecran-encadre">Voici une demi-pizza. Recoupe les parts, et regarde ce qui change… et ce qui ne change pas.</p>
      <div class="ecran-encadre egalite" role="status">
        {#each ecritures as ecriture, i (ecriture.bas)}
          {#if i > 0}<span>=</span>{/if}
          <Fraction f={ecriture} grande />
        {/each}
      </div>
      {#if plis < 2}
        <button class="bouton-secondaire" onclick={() => { plis += 1; }}>Recouper chaque part en deux</button>
      {:else}
        <p class="ecran-note">Deux fois plus de parts, deux fois plus de parts colorées : la même quantité de pizza.</p>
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
  .soulevees.libres { cursor: grab; }
  .ecran-encadre { margin: 0; }
  .egalite { display: flex; align-items: center; justify-content: center; gap: 12px; }
  .egalite span { font-size: 24px; font-weight: 700; }
</style>
