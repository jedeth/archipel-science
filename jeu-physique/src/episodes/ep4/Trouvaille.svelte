<!--
  ÉPISODE 4 — ÉTAPE « TROUVAILLE »
  ================================
  Matrice d'un épisode, étape 9 : « les noms arrivent à la fin ».
  CADRAGE.md : « mouvement sinusoïdal ; cosinus défini comme l'ombre d'un point sur un
  cercle de rayon 1. Parler en fractions de tour plutôt qu'en radians. »

  On revient d'abord au pari de l'accroche (« que font ces points ? ») : les lunes tournent
  autour de Jupiter, et nous les voyons par la tranche. Puis les noms, puis les pastilles.
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import { PASTILLES } from "./histoire.js";

  let { carnet, auContinuer } = $props();

  let pari = $derived(carnet.pariDeLAccroche ?? null);
</script>

<div class="ecran trouvaille">
  <h2>Ta trouvaille a des noms</h2>

  <div class="ecran-encadre nom">
    <p class="mot">Les points de Jupiter</p>
    {#if pari !== null}
      <p class="rappel">Au début, tu as parié : « {pari.texte} ».</p>
    {/if}
    <p>
      Les points tournent autour de Jupiter, sur des cercles. Vus de la Terre, presque par
      la tranche, ils font ce que fait l'ombre du plot : ils vont et viennent sur une ligne.
      {#if pari !== null && pari.id === "balancent"}
        Ton pari décrivait exactement ce qu'on voit : un va-et-vient. Et c'est bien le même
        mouvement que celui d'une masse au bout d'un ressort, mais il vient d'un cercle.
      {:else if pari !== null && pari.id === "tournent"}
        C'était ton pari.
      {:else if pari !== null}
        Des étoiles lointaines ne changeraient pas de côté d'une nuit à l'autre en restant
        près de Jupiter : ces points-là suivent la planète.
      {/if}
      Ce sont les quatre plus grosses lunes de Jupiter.
    </p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Le mouvement sinusoïdal</p>
    <p>
      Le va-et-vient de l'ombre d'un point qui tourne régulièrement : celui de la masse au
      bout du ressort, et la vague que traçait l'ombre déroulée.
    </p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Le cosinus</p>
    <p>
      Sur un cercle de rayon 1, un point part tout en bas et tourne d'une fraction de tour.
      La hauteur de son ombre s'appelle le cosinus de cette fraction de tour.
    </p>
    <!-- Une égalité par ligne : les trois côte à côte débordaient de l'écran du téléphone. -->
    <Formule latex={"\\cos\\left(\\tfrac{1}{6}\\text{ de tour}\\right) = \\tfrac{1}{2} \\qquad \\cos\\left(\\tfrac{1}{4}\\text{ de tour}\\right) = 0"} bloc />
    <Formule latex={"\\cos\\left(\\tfrac{1}{2}\\text{ tour}\\right) = -1 \\quad \\text{(tout en haut)}"} bloc />
    <p>Pour la masse, lâchée à A sous sa position de repos :</p>
    <Formule latex={"x = A\\,\\cos\\left(\\dfrac{t}{T}\\text{ de tour}\\right)"} bloc />
    <p class="note">
      Au premier sixième de tour, tu as trouvé la moitié : c'était ton défi. Un choix de cet
      épisode : le point part tout en bas, et l'on compte la hauteur vers le bas, comme sur
      la règle. Au lycée, on le fait partir à droite et l'on mesure son ombre sur l'axe
      horizontal : c'est le même nombre, le cercle est seulement tourné d'un quart de tour.
    </p>
  </div>

  {#if carnet.preuveFaite}
    <div class="ecran-encadre nom">
      <p class="mot">Une démonstration</p>
      <p>
        Tu as démontré la formule de l'épisode 3b, T = 2π √(m/k) : le 2π est le tour du
        disque. Ce que les unités et les mesures avaient deviné, le cercle l'explique.
      </p>
    </div>
  {/if}

  <h3>D'où viennent ces mots ?</h3>
  <dl class="pastilles">
    {#each PASTILLES as pastille (pastille.terme)}
      <div class="pastille" class:histoire={pastille.type === 2}>
        <dt>{pastille.terme}</dt>
        <dd>{pastille.origine}</dd>
      </div>
    {/each}
  </dl>
  <p class="source">Étymologie vérifiée dans le Trésor de la langue française et le Dictionnaire de l'Académie française.</p>

  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
  </div>
</div>

<style>
  .trouvaille {
    padding: 4px 12px 24px 12px;
  }

  h2 {
    margin: 8px 0 8px 0;
    font-size: 19px;
  }

  h3 {
    margin: 16px 0 6px 0;
    font-size: 16px;
  }

  .nom {
    margin-bottom: 10px;
    overflow-x: auto;
  }

  .nom p {
    margin: 0 0 6px 0;
  }

  .mot {
    font-weight: 700;
    font-size: 16px;
  }

  .rappel, .note {
    font-size: 13px;
    color: var(--encre-douce);
  }

  .pastilles {
    margin: 0;
  }

  .pastille {
    margin-bottom: 8px;
    padding: 8px 10px;
    border-radius: 10px;
    background: var(--carte);
    border: 1px solid var(--trait);
  }

  .pastille.histoire {
    border-left: 4px solid var(--admise);
  }

  .pastille dt {
    font-weight: 700;
  }

  .pastille dd {
    margin: 2px 0 0 0;
    font-size: 14px;
  }

  .source {
    font-size: 12px;
    color: var(--encre-douce);
  }
</style>
