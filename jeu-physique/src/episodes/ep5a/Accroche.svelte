<!--
  ÉPISODE 5a — ÉTAPE « ACCROCHE »
  ===============================
  CADRAGE.md : « Leyde, 1722. 's Gravesande lâche des billes de laiton dans de l'argile
  molle. Une bille deux fois plus rapide creuse-t-elle un trou deux fois plus profond ?
  Vingt ans plus tard, Émilie du Châtelet en fait un argument décisif. » (Phrase gardée par
  décision de Jérôme, 20 novembre 2026.)

  Deux phases : le joueur lâche une boule dans l'argile (un dessin animé, sans mesure),
  puis il parie. La réponse viendra à la trouvaille, après les jauges.
  « Découverte avant le nom » : le nom de 's Gravesande n'est donné qu'à la carte souvenir.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import { REPONSES_DE_L_ARGILE } from "./donnees.js";
  import { ANNEE } from "./histoire.js";

  let { auContinuer } = $props();

  let tombee = $state(false);     // la boule a-t-elle été lâchée ?
  let pari = $state(null);
</script>

<div class="ecran accroche">
  <p class="date">Leyde, Hollande, {ANNEE}</p>

  <p>
    Un professeur de mathématiques et d'astronomie laisse tomber des boules de laiton dans
    de l'argile molle, de plus ou moins haut. Plus la boule arrive vite, plus elle creuse.
  </p>

  <!-- La boule tombe dans l'argile : une animation CSS, déclenchée par la classe « tombee ». -->
  <svg viewBox="0 0 200 120" class="argile" role="img" aria-label="Une boule de laiton tombe dans un bac d'argile et y creuse un trou">
    <rect x="40" y="78" width="120" height="36" rx="4" class="bac" />
    <path d={tombee ? "M 40 78 L 88 78 Q 100 96 112 78 L 160 78" : "M 40 78 L 160 78"} class="surface" />
    <circle cx="100" cy={tombee ? 82 : 14} r="9" class="boule" class:tombee />
  </svg>

  <div class="ecran-panneau">
    {#if !tombee}
      <button class="bouton-principal" onclick={() => { tombee = true; }}>Lâcher une boule</button>
    {:else}
      <p class="question">
        Une boule qui arrive deux fois plus vite creuse-t-elle un trou deux fois plus
        profond ? Les savants de l'époque se disputent là-dessus. Vingt ans plus tard, une
        Française, Émilie du Châtelet, en fait un argument décisif.
      </p>
      <Choix reponses={REPONSES_DE_L_ARGILE} choisie={pari} bloque={pari !== null}
             auChoisir={(r) => { pari = r; }} />
      {#if pari !== null}
        <p class="ecran-note">Ton pari est noté. La réponse viendra avec les jauges.</p>
        <button class="bouton-principal" onclick={() => auContinuer({ pariDeLArgile: pari })}>Voir le montage</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  .accroche {
    padding: 4px 16px 24px 16px;
    font-size: 16px;
  }

  .date {
    margin: 8px 0;
    font-size: 19px;
    font-weight: 700;
  }

  .argile {
    display: block;
    width: 70%;
    margin: 6px auto;
  }

  .bac     { fill: #b88a5a; }
  .surface { fill: none; stroke: #7a5530; stroke-width: 2; }
  .boule   { fill: #d4a83a; stroke: #8a6d00; stroke-width: 1.4; transition: cy 0.45s cubic-bezier(0.5, 0, 1, 1); }

  /* Certaines personnes demandent moins d'animations : la boule arrive sans tomber. */
  @media (prefers-reduced-motion: reduce) {
    .boule { transition: none; }
  }

  .question {
    margin: 0;
    font-weight: 600;
  }
</style>
