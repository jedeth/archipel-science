<!--
  ÉPISODE V5 — ÉTAPE 11 : « PORTE »
  =================================
  LIGNE-ONDES.md, 6, V5 : « Young a refait l'expérience avec de la lumière. Qu'a-t-il vu ? »

  La porte ouvre sur l'épisode V6 (« La lumière fait des franges »). Le joueur fait un pari,
  qui n'est pas jugé : V6 y répondra.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import { REPONSES_DE_LA_PORTE } from "./donnees.js";

  // auRecommencer : rejoue l'épisode ; auQuitter : ramène à l'accueil.
  let { auRecommencer = null, auQuitter = null } = $props();

  let pari = $state(null);
</script>

<div class="ecran porte">
  <h2>Une porte s'ouvre</h2>
  <p>
    Deux pointes sur l'eau, deux haut-parleurs dans l'air : chaque fois, des endroits forts
    et des endroits calmes. Young a refait l'expérience avec de la lumière : il fait passer
    un mince rayon de soleil par deux chemins très proches, puis le reçoit sur un écran.
  </p>
  <p class="question">Qu'a-t-il vu sur l'écran ?</p>
  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DE_LA_PORTE} choisie={pari} bloque={pari !== null} enColonne auChoisir={(reponse) => { pari = reponse; }} />
    {#if pari !== null}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
      <p class="ecran-encadre" aria-live="polite">
        Ton pari est noté : « {pari.texte} ». L'épisode suivant, « La lumière fait des
        franges », te donne l'écran de Young et une règle graduée. Tu y mesureras une
        longueur plus petite qu'un millième de millimètre.
      </p>
      <p class="fin">Fin de l'épisode V5.</p>
      <!-- Chaque bouton n'apparaît que si le parent a donné la fonction correspondante. -->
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
