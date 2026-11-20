<!--
  ÉPISODE 4 — ÉTAPE « PORTE »
  ===========================
  Matrice d'un épisode, étape 11. CADRAGE.md : « Aux extrémités, la masse s'arrête un bref
  instant avant de faire demi-tour. Où est passé son mouvement ? »
  Le joueur parie ; la réponse est l'épisode 5, « Les deux jauges » (titre retenu par
  Jérôme le 19 novembre 2026), pas encore écrit en code. Le carnet ne passe pas d'un
  épisode à l'autre : le pari sera reposé là-bas.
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
    En passant par sa position de repos, la masse file à 25 cm par seconde. Aux extrémités,
    elle s'arrête un bref instant avant de faire demi-tour : sa vitesse est nulle.
  </p>

  <p class="question">Où est passé son mouvement ?</p>

  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DE_LA_PORTE} choisie={pari} bloque={pari !== null} enColonne
           auChoisir={(reponse) => { pari = reponse; }} />

    {#if pari !== null}
      <p class="ecran-encadre">
        Ton pari est noté : « {pari.texte} ». En 1722, à Leyde, un savant lâche des billes de
        laiton dans de l'argile molle pour répondre à une question voisine. Ce sera
        l'épisode 5, « Les deux jauges ».
      </p>
      <p class="fin">Fin de l'épisode 4.</p>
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
  .porte {
    padding: 4px 16px 24px 16px;
  }

  h2 {
    margin: 8px 0;
    font-size: 19px;
  }

  .question {
    font-weight: 600;
  }

  .fin {
    margin: 0;
    font-size: 14px;
    color: var(--encre-douce);
  }
</style>
