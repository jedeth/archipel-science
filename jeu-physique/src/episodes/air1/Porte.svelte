<!--
  ÉTAPE 1 DE L'ÎLE « LE POIDS DE L'AIR » — « PORTE »
  ==================================================
  LIGNE-AIR.md, étape 1 : vers l'étape 2, « Le bidon qui se froisse ». Le titre de l'étape 2
  dit déjà ce qui arrive au bidon : le pari porte donc sur la cause, « Qui l'écrase ? ».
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
    Un bidon de métal, vide, avec un fond d'eau. On le chauffe : l'eau bout, la vapeur sort par
    le goulot. On éteint le feu, on visse le bouchon, on laisse refroidir. Le bidon craque, se
    creuse, se froisse comme du papier. Personne ne l'a touché.
  </p>
  <p class="question">Qui l'écrase ?</p>
  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DE_LA_PORTE} choisie={pari} bloque={pari !== null} enColonne auChoisir={(r) => { pari = r; }} />
    {#if pari !== null}
      <p class="ecran-encadre">Ton pari est noté : « {pari.texte} ». Ce sera l'étape 2, « Le bidon qui se froisse », encore en construction. Indice : le petit trou du gobelet.</p>
      <p class="fin">Fin de l'étape 1.</p>
      {#if auQuitter !== null}<button class="bouton-principal" onclick={auQuitter}>Retour à l'accueil</button>{/if}
      {#if auRecommencer !== null}<button class="bouton-secondaire" onclick={auRecommencer}>Rejouer l'étape</button>{/if}
    {/if}
  </div>
</div>

<style>
  .porte { padding: 4px 16px 24px 16px; }
  h2 { margin: 8px 0; font-size: 19px; }
  .question { font-weight: 600; }
  .fin { margin: 0; font-size: 14px; color: var(--encre-douce); }
</style>
