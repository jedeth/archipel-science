<!--
  ÉPISODE 6b — ÉTAPE « PORTE »
  ============================
  EPISODES-6-7.md, 6b : « Le ressort range l'effort dans un triangle, la pesanteur dans un
  rectangle. Entre deux atomes collés l'un à l'autre, y a-t-il aussi un ressort ? »
  Vers l'épisode 7, « La liaison-ressort » (scénario écrit, pas encore codé).
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import { REPONSES_DE_LA_PORTE } from "./donnees.js";
  let { auRecommencer = null, auQuitter = null } = $props();
  let pari = $state(null);
</script>

<div class="ecran porte">
  <h2>Une porte s'ouvre</h2>
  <p>
    Le ressort range l'effort dans un triangle ; la pesanteur, dans un rectangle. Et la
    matière elle-même ? Une molécule, ce sont des atomes accrochés les uns aux autres.
  </p>
  <p class="question">Entre deux atomes accrochés l'un à l'autre, y a-t-il aussi un ressort ?</p>
  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DE_LA_PORTE} choisie={pari} bloque={pari !== null} enColonne auChoisir={(r) => { pari = r; }} />
    {#if pari !== null}
      <p class="ecran-encadre">
        Ton pari est noté : « {pari.texte} ». En 1800, un astronome découvre une lumière
        invisible au-delà du rouge. Elle sera la clé de l'épisode 7, « La liaison-ressort ».
      </p>
      <p class="fin">Fin de l'épisode 6b.</p>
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
