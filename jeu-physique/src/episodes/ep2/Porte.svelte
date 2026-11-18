<!--
  ÉPISODE 2 — ÉTAPE « PORTE »
  ===========================
  Matrice d'un épisode, étape 11 : « une question qui ouvre l'épisode suivant ».
  CADRAGE.md : « L'amplitude ne change rien. Alors qu'est-ce qui change la période ? »

  Le joueur parie, et la scène ne lui répond pas : la réponse se mesure, dans l'épisode
  suivant (« masse et raideur »), qui n'est pas encore écrit.
-->
<script>
  import Choix from "../../composants/Choix.svelte";

  // auRecommencer : la fonction à appeler pour rejouer l'épisode depuis le début ;
  // auQuitter     : la fonction à appeler pour revenir à l'écran d'accueil.
  let { auRecommencer = null, auQuitter = null } = $props();

  const REPONSES = [
    { id: "masse", texte: "La masse suspendue" },
    { id: "ressort", texte: "Le ressort lui-même" },
    { id: "deux", texte: "Les deux" },
    { id: "rien", texte: "Rien du tout" }
  ];
  let pari = $state(null);
</script>

<div class="ecran porte">
  <h2>Une porte s'ouvre</h2>

  <p>
    Tu as tiré la masse de plus ou moins loin : la période n'a pas bougé. L'amplitude ne
    change rien.
  </p>

  <p class="question">
    Le même ressort, la même masse : toujours la même période. Alors, à ton avis, qu'est-ce
    qui pourrait la changer ?
  </p>

  <div class="ecran-panneau">
    <!-- Une fois le pari fait, il est bloqué : on ne parie qu'une fois. -->
    <Choix reponses={REPONSES} choisie={pari} bloque={pari !== null} enColonne
           auChoisir={(reponse) => { pari = reponse; }} />

    {#if pari !== null}
      <p class="ecran-encadre">
        Ton pari est noté : « {pari.texte} ». Là encore, la réponse se mesure. Ce sera
        l'épisode 3.
      </p>
      <p class="fin">Fin de l'épisode 2.</p>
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
