<!--
  ÉPISODE 5a — ÉTAPE « PORTE »
  ============================
  La porte vers l'épisode 5b (décision de Jérôme du 20 novembre 2026 : l'épisode 5 est
  coupé en deux). PROPOSITION DE CLAUDE pour la question : « Peut-on calculer la vitesse de
  la masse avec les jauges, sans la mesurer ? »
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
    Quand la masse passe par sa position de repos, la jauge « ressort » est vide : toute
    l'énergie est dans la jauge « mouvement ». Et cette énergie-là, tu sais la calculer, à
    partir de l'écart au lâcher.
  </p>

  <p class="question">Peut-on en déduire la vitesse de la masse, sans la mesurer ?</p>

  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DE_LA_PORTE} choisie={pari} bloque={pari !== null} enColonne
           auChoisir={(reponse) => { pari = reponse; }} />
    {#if pari !== null}
      <p class="ecran-encadre">
        Ton pari est noté : « {pari.texte} ». Ce sera l'épisode 5b : une formule, une
        barrière lumineuse, et un lanceur de billes.
      </p>
      <p class="fin">Fin de l'épisode 5a.</p>
      {#if auQuitter !== null}
        <button class="bouton-principal" onclick={auQuitter}>Retour à l'accueil</button>
      {/if}
      {#if auRecommencer !== null}
        <button class="bouton-secondaire" onclick={auRecommencer}>Rejouer l'épisode</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  .porte { padding: 4px 16px 24px 16px; }
  h2 { margin: 8px 0; font-size: 19px; }
  .question { font-weight: 600; }
  .fin { margin: 0; font-size: 14px; color: var(--encre-douce); }
</style>
