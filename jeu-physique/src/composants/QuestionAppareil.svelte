<!--
  COMPOSANT « QUESTION DE L'APPAREIL »
  ====================================
  Le bandeau qui monte du bas de l'écran pour demander, UNE fois :
  « Cet appareil est-il à toi ? »

  Pourquoi cette question (4 décembre 2026). Le jeu dépose le journal du joueur chez
  l'appli de la famille (voir src/lib/depot.js). Sur un ordinateur partagé, il ne doit
  pas mélanger les parcours : il ne RATTACHE donc l'appareil à un enfant que si celui-ci
  le dit.
    - Oui : ce qui a déjà été fait ici entre dans son compte, et ce qu'il fait sur ses
      autres appareils arrive ici.
    - Non : la réponse est retenue, la question ne revient pas. Ce qu'il fait ici en
      étant connecté est tout de même gardé dans son compte.

  Ce composant est posé une seule fois, dans App.svelte, qui décide quand le montrer
  (un élève connecté, un appareil sans nom, aucune réponse retenue). Il ne sait rien du
  dépôt : il affiche, et il appelle la fonction du bouton touché.
-->
<script>
  // compte : le nom du compte connecté, "lelio" ;
  // avis   : un mot à dire si le « oui » n'a pas pu aboutir ("Pas de réseau…"), ou null ;
  // auOui  : la fonction à appeler si le joueur répond oui (elle peut prendre du temps :
  //          elle parle à l'hôte) ;
  // auNon  : la fonction à appeler s'il répond non.
  let { compte, avis = null, auOui, auNon } = $props();

  // Vrai pendant que la réponse « oui » est portée à l'hôte : les deux boutons sont
  // alors éteints, pour qu'un doigt impatient ne réponde pas deux fois.
  let enCours = $state(false);

  // La hauteur de la question, mesurée : « Visite » (App.svelte), qui vit dans le même coin, se pose
  // au-dessus au lieu de recouvrir « Oui » ou d'être cachée (31/12/2026). Elle part avec la question.
  let hauteur = $state(0);
  $effect(() => {
    const racine = document.documentElement;
    racine.style.setProperty("--hauteur-de-la-question", `${hauteur}px`);
    return () => racine.style.removeProperty("--hauteur-de-la-question");
  });

  // Le joueur répond oui. Ne reçoit rien, ne renvoie rien.
  async function repondreOui() {
    enCours = true;
    // « try … finally » : quoi qu'il arrive, les boutons se rallument à la fin.
    try {
      await auOui();
    } finally {
      enCours = false;
    }
  }
</script>

<!-- role="dialog" : un lecteur d'écran annonce une question à laquelle il faut répondre. -->
<section class="question" bind:offsetHeight={hauteur} role="dialog" aria-labelledby="question-appareil-titre">
  <p class="titre" id="question-appareil-titre">Cet appareil est-il à toi ?</p>
  <p>
    Tu es connecté avec le compte <strong>{compte}</strong>.
    Si cet appareil est le tien, ton parcours te suivra : ce que tu as déjà fait ici entre
    dans ton compte, et ce que tu fais ailleurs arrive ici.
  </p>
  <div class="choix">
    <button class="bouton-principal" onclick={repondreOui} disabled={enCours}>Oui, c'est le mien</button>
    <button class="bouton-secondaire" onclick={auNon} disabled={enCours}>Non</button>
  </div>
  <!-- Le « oui » n'a pas abouti (pas de réseau, stockage plein) : on le dit, et la question
       reste. role="status" : un lecteur d'écran l'annonce sans couper la parole. -->
  {#if avis !== null}
    <p class="avis" role="status">{avis}</p>
  {/if}
</section>

<style>
  .question {
    position: fixed;          /* reste en place même si la page défile */
    left: 0;
    right: 0;
    bottom: var(--hauteur-de-la-visite, 0px);   /* au-dessus d'une visite guidée : ses boutons étaient cachés */
    z-index: 8;               /* au-dessus de la page et de l'ascenseur (6), sous la fiche d'origine (10) */
    /* Pas plus large qu'un téléphone, et centré sur un grand écran. */
    max-width: 520px;
    margin: 0 auto;
    /* env(safe-area-inset-bottom) : on reste au-dessus de la barre de navigation d'Android. */
    padding: 14px 18px calc(16px + env(safe-area-inset-bottom)) 18px;
    border-top: 6px solid var(--action);
    border-radius: 18px 18px 0 0;
    background: var(--carte);
    box-shadow: 0 -4px 18px rgba(20, 24, 32, 0.18);
  }

  .titre {
    margin: 0 0 6px 0;
    font-size: 18px;
    font-weight: 700;
  }

  p {
    margin: 0 0 12px 0;
    font-size: 15px;
    line-height: 1.4;
  }

  /* Les deux réponses côte à côte ; l'une sous l'autre si la place manque. */
  .choix {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
  }

  .bouton-secondaire:disabled { border-color: #9aa3b0; color: #6b7480; }

  /* Le mot dit quand le « oui » n'a pas abouti : sous les boutons, en plus discret. */
  .avis {
    margin: 12px 0 0 0;
    font-size: 14px;
    color: #8a4b00;
  }
</style>
