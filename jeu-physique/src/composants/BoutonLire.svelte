<!--
  LE BOUTON « LIRE À VOIX HAUTE »
  ===============================
  V2-J (21 décembre 2026, journal/2026-12-21-lecture-a-voix-haute.md). Un 🔊 discret près d'une
  consigne : le toucher la fait lire par la voix de l'appareil (../lib/voix.js, sans réseau) ; le
  retoucher pendant la lecture l'arrête (l'icône devient ⏹, puis revient à 🔊 à la fin).

      <BoutonLire texte="Combien font 7 fois 8 ?" />

  Le texte est déjà celui qu'on dit (texteALire de voix.js : les formules en mots).

  IL NE SE MONTRE QUE SI le parent a allumé la lecture pour cet enfant (hote.lectureAVoixHaute, un
  réglage de sa page, gardé pour les visites sans réseau) ET que l'appareil a une voix. Jamais de
  lecture automatique : c'est l'enfant qui touche.
-->
<script>
  import { onMount, untrack } from "svelte";
  import { hote } from "../lib/hote.svelte.js";
  import { lire, arreter, disponible, surveillerLesVoix } from "../lib/voix.js";

  let { texte } = $props();

  // L'appareil a-t-il une voix ? Les voix arrivent parfois juste après l'ouverture de la page :
  // on regarde tout de suite, puis chaque fois que la liste change.
  let voixLa = $state(disponible());
  // Vrai pendant que ce bouton fait lire son texte.
  let parle = $state(false);

  onMount(() => {
    const arreterDEcouter = surveillerLesVoix(() => { voixLa = disponible(); });
    voixLa = disponible();
    return () => {
      arreterDEcouter();
      // L'écran s'en va (on quitte la séance) : la voix se tait avec lui.
      if (parle) arreter();
    };
  });

  // Le texte change (l'exercice suivant) pendant la lecture : on se tait, l'ancien texte ne vaut plus.
  // (untrack : l'effet ne suit que le texte, pas « parle ».)
  let texteLu = null;
  $effect(() => {
    const nouveau = texte;
    untrack(() => {
      if (texteLu !== null && nouveau !== texteLu && parle) arreter();
      texteLu = nouveau;
    });
  });

  function toucher() {
    if (parle) {
      arreter();   // la fin de la lecture remet parle à false
      return;
    }
    // Une autre lecture en cours (un autre bouton) est coupée par lire : une voix à la fois.
    parle = lire(texte, () => { parle = false; });
  }
</script>

{#if hote.lectureAVoixHaute && voixLa}
  <button type="button" class="lire" class:parle onclick={toucher}
    aria-label={parle ? "Arrêter la lecture" : "Lire à voix haute"} aria-pressed={parle}>
    <span aria-hidden="true">{parle ? "⏹" : "🔊"}</span>
  </button>
{/if}

<style>
  /* Sobre : un rond clair, de la taille d'un doigt (44 px), qui ne crie pas. */
  .lire {
    flex: none;
    display: inline-flex; align-items: center; justify-content: center;
    width: 44px; height: 44px; padding: 0;
    border: 1px solid var(--trait); border-radius: 50%;
    background: var(--carte); color: var(--encre-douce);
    font-size: 20px; line-height: 1; cursor: pointer;
  }
  .lire.parle { border-color: var(--action); }
  .lire:focus-visible { outline: 3px solid var(--action); outline-offset: 2px; }
</style>
