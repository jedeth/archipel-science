<!--
  ÉPISODE M6 — ÉTAPE 4 : « PARI »
  ===============================
  LIGNE-MESURE.md, 8.2, étape 4 : « Chevalet au milieu de la corde : la note monte, descend,
  ne change pas ? De combien ? »

  Le dessin montre le chevalet au milieu. Le joueur parie ; le pari n'est pas jugé ici. Les
  mesures le rappelleront.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import Monocorde from "./Monocorde.svelte";
  import { LONGUEUR_A_VIDE, REPONSES_DU_PARI } from "./donnees.js";

  // auContinuer reçoit une page de carnet : { pari: la réponse choisie }.
  let { auContinuer } = $props();

  let pari = $state(null);
</script>

<div class="ecran">
  <!-- La consigne est en haut : en bas, le doigt la cacherait. -->
  <div class="ecran-consigne">
    La corde entière sonne à 110 Hz. Le chevalet est maintenant au milieu : seule vibre la
    moitié de la corde.
    <strong>La note monte-t-elle, descend-elle, ou reste-t-elle la même ? Et de combien ?</strong>
  </div>

  <Monocorde longueur={LONGUEUR_A_VIDE / 2} description="Un monocorde, le chevalet au milieu de la corde." />

  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DU_PARI} choisie={pari} bloque={pari !== null} enColonne auChoisir={(reponse) => { pari = reponse; }} />
    {#if pari !== null}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
      <p class="ecran-encadre" aria-live="polite">Ton pari est noté. Pour le savoir, il faut déplacer le chevalet, pincer, et mesurer.</p>
      <button class="bouton-principal" onclick={() => auContinuer({ pari: pari })}>Mesurer</button>
    {/if}
  </div>
</div>
