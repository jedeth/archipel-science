<!--
  ÉPISODE 1 — ÉTAPE « PORTE »
  ===========================
  Matrice d'un épisode, étape 11 : « une question qui ouvre l'épisode suivant ».
  CADRAGE.md : « La masse suspendue est tirée vers le bas puis lâchée : elle oscille.
  Si tu la tires deux fois plus loin, l'aller-retour dure-t-il plus longtemps ? »

  Le joueur parie, et la scène ne lui répond pas : la réponse se mesure, dans l'épisode 2.
-->
<script>
  import Choix from "../../composants/Choix.svelte";

  // auRecommencer : la fonction à appeler pour rejouer l'épisode depuis le début ;
  // auQuitter     : la fonction à appeler pour revenir à l'écran d'accueil, d'où l'on
  //                 choisit l'épisode 2. (L'application ne garde rien en mémoire : le pari
  //                 fait ici n'est pas transmis, l'épisode 2 le redemande.)
  let { auRecommencer = null, auQuitter = null } = $props();

  const REPONSES = [
    { id: "plus", texte: "Plus longtemps" },
    { id: "autant", texte: "Aussi longtemps" },
    { id: "moins", texte: "Moins longtemps" }
  ];
  let pari = $state(null);
</script>

<div class="ecran porte">
  <h2>Une porte s'ouvre</h2>

  <p>
    Dans la scène 2, quand tu lâchais les masses, elles revenaient vers leur position de
    repos, la dépassaient, puis revenaient encore : elles oscillaient.
  </p>

  <p class="question">
    Les masses pendent au ressort, immobiles. Tu les tires vers le bas, puis tu les lâches :
    elles font des allers-retours. Si tu les tires deux fois plus loin avant de lâcher,
    un aller-retour dure-t-il plus longtemps ?
  </p>

  <div class="ecran-panneau">
    <!-- Une fois le pari fait, il est bloqué : on ne parie qu'une fois. -->
    <Choix reponses={REPONSES} choisie={pari} bloque={pari !== null}
           auChoisir={(reponse) => { pari = reponse; }} />

    {#if pari !== null}
      <p class="ecran-encadre">
        Ton pari est noté : « {pari.texte} ». La réponse ne se devine pas, elle se mesure,
        chronomètre en main. Ce sera l'épisode 2.
      </p>
      <p class="fin">Fin de l'épisode 1.</p>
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
