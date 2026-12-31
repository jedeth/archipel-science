<!--
  LA CALCULATRICE PARTOUT : L'OUTIL (22 décembre 2026, PROCHAINE-TRANCHE.md, partie A)
  ===================================================================================
  Une pastille discrète, ronde, en bas à GAUCHE (une calculatrice dessinée ; « Ouvrir la calculatrice »
  pour les lecteurs d'écran), toujours à un toucher. À gauche et sans mot : en bas à droite, elle
  cachait la touche « Valider » du pavé de « Ma séance » (vu sur la capture du banc, le 22/12) ; les
  actions principales du jeu sont presque toujours à droite. Elle ouvre un
  tiroir, en bas de l'écran, qui contient LA calculatrice du jeu (Calculatrice.svelte : la case,
  le pavé, le résultat exact par défaut, décimal à la demande, calculé par Giac, hors ligne).

      <OutilCalculatrice />

  MONTÉE UNE SEULE FOIS, par App.svelte, sur tous les écrans de jeu : la séance du jour, les
  ateliers, les scènes d'épisode, les défis du moule, le laboratoire, l'Olympiade, le repère.
  Aucun écran n'a plus à penser à l'inclure. Elle n'est pas montée sur les écrans de passage où
  rien ne se calcule (Aujourd'hui, le monde, les portes, l'album, les chapitres et la révision,
  qui est une mémoire et pas un calcul).

  LE RACCOURCI DU DÉFI : un défi du moule qui propose la calculatrice (calculatriceProposee) garde
  son bouton « Calculatrice » ; il ouvre CE tiroir (l'état est dans outil-calculatrice.svelte.js).

  ELLE NE JUGE RIEN : c'est un outil. L'exercice garde sa propre case et sa correction.

  CE QUI EST ÉCRIT RESTE : la calculatrice n'est créée qu'au premier toucher (MathLive et la page
  restent légers tant qu'on n'en a pas besoin), puis elle est seulement cachée quand on ferme le
  tiroir : on retrouve son calcul en le rouvrant, même d'un exercice au suivant.

  DANS LE PAVÉ (25 décembre 2026) : pendant une saisie au pavé (« Ma séance », l'Olympiade), la pastille
  passait sur les touches « 1 » et « 0 » dès qu'on faisait défiler. La saisie pose alors son propre bouton
  « Calculatrice » juste au-dessus du pavé (SaisieMath.svelte, raccourciCalculatrice), et la pastille se
  retire tant qu'il est là (outilCalculatrice.places). Le tiroir est le même.

  LA PLACE EN BAS : tant que l'outil est là, la page gagne un peu de marge en bas (la classe
  « avec-calculatrice » du corps de la page, voir le style global plus bas) : la pastille ne cache
  jamais le dernier bouton d'un écran. Tiroir ouvert, la marge prend sa hauteur : l'enfant peut faire
  défiler l'exercice jusqu'au-dessus du tiroir, et garder sous les yeux sa case et la calculatrice.
-->
<script>
  import Calculatrice from "./Calculatrice.svelte";
  import { outilCalculatrice, basculerLaCalculatrice, fermerLaCalculatrice } from "./outil-calculatrice.svelte.js";

  // La calculatrice n'est créée qu'à la première ouverture, puis gardée.
  let creee = $state(false);
  $effect(() => {
    if (outilCalculatrice.ouvert) creee = true;
  });

  // La marge du bas, le temps que l'outil est là : la place de la pastille, ou celle du tiroir ouvert.
  let hauteurDuTiroir = $state(0);
  $effect(() => {
    document.body.classList.add("avec-calculatrice");
    // L'outil est sur cet écran : une saisie au pavé peut poser son bouton (25/12/2026).
    outilCalculatrice.monte = true;
    return () => {
      document.body.classList.remove("avec-calculatrice");
      document.body.style.removeProperty("--marge-calculatrice");
      outilCalculatrice.monte = false;
    };
  });
  $effect(() => {
    const marge = outilCalculatrice.ouvert && hauteurDuTiroir > 0 ? hauteurDuTiroir + 16 : 76;
    document.body.style.setProperty("--marge-calculatrice", marge + "px");
  });

  // Quand l'outil disparaît (on quitte l'écran de jeu), le tiroir se referme : il ne se rouvrira
  // pas tout seul au prochain exercice.
  $effect(() => () => fermerLaCalculatrice());

  // Échap referme le tiroir, au clavier de l'ordinateur.
  function clavier(evenement) {
    if (evenement.key === "Escape" && outilCalculatrice.ouvert) fermerLaCalculatrice();
  }
</script>

<svelte:window onkeydown={clavier} />

<!-- La pastille flotte seulement quand aucune saisie n'a posé son bouton dans le pavé (25/12/2026). -->
{#if !outilCalculatrice.ouvert && outilCalculatrice.places === 0}
  <button type="button" class="pastille" data-outil-calculatrice aria-label="Ouvrir la calculatrice" title="Calculatrice" aria-expanded="false" onclick={basculerLaCalculatrice}>
    <!-- Une calculatrice dessinée : un écran et quatre touches. -->
    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
      <rect x="5" y="2.5" width="14" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2" />
      <rect x="8" y="5.5" width="8" height="4" rx="1" fill="currentColor" />
      <circle cx="9.5" cy="13.5" r="1.3" fill="currentColor" /><circle cx="14.5" cy="13.5" r="1.3" fill="currentColor" />
      <circle cx="9.5" cy="18" r="1.3" fill="currentColor" /><circle cx="14.5" cy="18" r="1.3" fill="currentColor" />
    </svg>
  </button>
{/if}

{#if creee}
  <!-- Le tiroir. hidden : fermé, il est caché mais garde ce qui y est écrit. -->
  <section class="tiroir-calculatrice" data-tiroir-calculatrice hidden={!outilCalculatrice.ouvert} aria-label="Calculatrice" bind:clientHeight={hauteurDuTiroir}>
    <header>
      <h2>Calculatrice</h2>
      <button type="button" class="bouton-secondaire fermer" onclick={fermerLaCalculatrice}>Fermer</button>
    </header>
    <Calculatrice />
  </section>
{/if}

<style>
  /* La pastille : ronde, blanche, bordée de la couleur d'action, au-dessus de la barre d'Android. */
  .pastille {
    position: fixed;
    left: 12px;
    bottom: calc(max(env(safe-area-inset-bottom), var(--hauteur-de-la-visite, 0px)) + 12px);   /* au-dessus d'une visite guidée */
    z-index: 8;                   /* au-dessus des bandes d'Android (5) et de l'ascenseur (6), sous la fiche d'origine (10) */
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 52px;
    height: 52px;
    padding: 0;
    border: 2px solid var(--action);
    border-radius: 50%;
    background: var(--carte);
    color: var(--action);
    box-shadow: 0 2px 8px rgba(31, 36, 48, 0.18);
    cursor: pointer;
  }

  /* Le tiroir : en bas, sur toute la largeur de la colonne du jeu, et pas plus haut que les trois
     quarts de l'écran (le haut de l'exercice reste visible). */
  .tiroir-calculatrice {
    position: fixed;
    left: 0;
    right: 0;
    bottom: var(--hauteur-de-la-visite, 0px);   /* au-dessus d'une visite guidée */
    z-index: 9;
    max-width: 520px;
    max-height: 75vh;
    max-height: 75dvh;
    margin: 0 auto;
    overflow-y: auto;
    padding: 10px 14px calc(env(safe-area-inset-bottom) + 14px);
    border-top: 2px solid var(--trait);
    border-radius: 16px 16px 0 0;
    background: var(--fond);
    box-shadow: 0 -4px 16px rgba(31, 36, 48, 0.18);
    box-sizing: border-box;
  }
  .tiroir-calculatrice[hidden] { display: none; }

  header { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px; }
  h2 { margin: 0; font-size: 17px; }
  .fermer { min-height: 40px; padding: 0 14px; font-size: 15px; }

  /* La marge du bas de la page, tant que l'outil est là : la pastille, ou le tiroir ouvert, ne cache rien. */
  :global(body.avec-calculatrice #app) { padding-bottom: var(--marge-calculatrice, 76px); }
</style>
