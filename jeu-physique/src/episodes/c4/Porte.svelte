<!--
  ÉPISODE C4 — ÉTAPE « PORTE »
  ============================
  La fin de la ligne de l'eau. LIGNE-CHIMIE-EAU.md, C4 : portes vers les masses, vers le tableau
  des éléments (pourquoi 1, 2 ou 4 trous ?), vers la liaison-ressort (épisode 7a).
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import { REPONSES_DE_LA_PORTE } from "./donnees.js";
  let { auRecommencer = null, auQuitter = null } = $props();
  let pari = $state(null);
</script>

<div class="ecran porte">
  <h2>Des portes s'ouvrent</h2>
  <p>
    On sait maintenant que l'eau est H₂O, et que l'oxygène pèse 16 hydrogènes. Mais la boîte
    garde son secret : pourquoi l'hydrogène a-t-il un trou, l'oxygène deux, l'azote trois, le
    carbone quatre ?
  </p>
  <p class="question">À ton avis, qu'est-ce qui décide du nombre de trous d'un atome ?</p>
  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DE_LA_PORTE} choisie={pari} bloque={pari !== null} enColonne auChoisir={(r) => { pari = r; }} />
    {#if pari !== null}
      <p class="ecran-encadre">
        Ton pari est noté : « {pari.texte} ». En 1869, un chimiste russe, Dmitri Mendeleïev, range
        les éléments dans un tableau ; dans ses versions des années suivantes, le nombre de trous
        d'un atome s'y lit selon sa colonne. Une
        autre porte, encore fermée. Et ce qui tient deux atomes ensemble, tu l'as vu vibrer comme
        un ressort dans l'épisode 7a, et casser sous ton doigt dans le 7b.
      </p>
      <p class="fin">Fin de l'épisode C4, et de la ligne de l'eau.</p>
      {#if auQuitter !== null}<button class="bouton-principal" onclick={auQuitter}>Retour à l'accueil</button>{/if}
      {#if auRecommencer !== null}<button class="bouton-secondaire" onclick={auRecommencer}>Rejouer l'épisode</button>{/if}
    {/if}
  </div>
</div>

<style>
  .porte { padding: 4px 16px 24px 16px; }
  h2 { margin: 8px 0; font-size: 19px; }
  .question { font-weight: 600; }
  .fin { margin: 0; font-size: 14px; color: var(--encre-douce); }
</style>
