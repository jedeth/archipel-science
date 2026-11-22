<!--
  ÉPISODE M6 — ÉTAPE 11 : « PORTE »
  =================================
  LIGNE-MESURE.md, 8.2, étape 11 : « La corde obéit à une règle qui relie sa courbure à son
  accélération. Pour l'écrire, il faut savoir parler de ce qui change à chaque instant. »
  C'est la porte fermée du mouvement et du calcul différentiel (CARTE.md, 8).

  M6 est le dernier épisode de la ligne de la mesure. Cette porte n'ouvre sur aucun épisode
  écrit : elle montre où la ligne s'arrête, et pourquoi. Le joueur fait un pari, qui n'est
  pas jugé.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import { REPONSES_DE_LA_PORTE } from "./donnees.js";

  let { auRecommencer = null, auQuitter = null } = $props();

  let pari = $state(null);
</script>

<div class="ecran porte">
  <h2>Une porte, encore fermée</h2>
  <p>
    Ta machine dit quelle note donne la corde. Elle ne dit pas comment la corde bouge, d'un
    instant à l'autre. D'Alembert et Euler le cherchaient : la corde obéit à une règle qui
    relie sa forme, à chaque endroit, à la façon dont sa vitesse change, à chaque instant.
  </p>
  <p class="question">Comment parler de ce qui change à chaque instant ?</p>
  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DE_LA_PORTE} choisie={pari} bloque={pari !== null} enColonne auChoisir={(reponse) => { pari = reponse; }} />
    {#if pari !== null}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
      <p class="ecran-encadre" aria-live="polite">
        Ton pari est noté : « {pari.texte} ». Cette porte reste fermée pour l'instant : il
        faudra d'autres outils pour l'ouvrir.
      </p>
      <p class="fin">Fin de l'épisode M6, et de la ligne de la mesure : de la tablette à la machine.</p>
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
