<!--
  ÉPISODE 7a — ÉTAPE « PORTE »
  ============================
  Vers l'épisode 7b, « L'hydrogène lourd » : même ressort, autre masse (c'est le 3a), mais
  pour une liaison. Où sera la raie ?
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
    Il existe un hydrogène deux fois plus lourd : le deutérium. Son noyau porte un neutron de
    plus ; ses électrons, ceux qui font la liaison, sont les mêmes. Le ressort reste donc le
    même ; seule la masse change, comme dans l'épisode 3a.
  </p>
  <p class="question">Dans le spectre de D–Cl, où sera la raie ?</p>
  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DE_LA_PORTE} choisie={pari} bloque={pari !== null} enColonne auChoisir={(r) => { pari = r; }} />
    {#if pari !== null}
      <p class="ecran-encadre">Ton pari est noté : « {pari.texte} ». Garde-le en tête : l'épisode 7b, « L'hydrogène lourd », te reposera la question, puis te donnera la réponse.</p>
      <p class="fin">Fin de l'épisode 7a.</p>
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
