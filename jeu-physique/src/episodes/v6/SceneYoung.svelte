<!--
  ÉPISODE V6 — ÉTAPE 3 : « YOUNG » (deuxième temps de l'enquête)
  ==============================================================
  LIGNE-ONDES.md, 6, V6 : « Londres, 24 novembre 1803 : Young décrit devant la Royal Society
  une expérience où la lumière passe par deux ouvertures voisines. Sur l'écran, des franges. »

  Le joueur ouvre une fente, puis l'autre, puis les deux, et regarde l'écran :
    - aucune fente : l'écran est noir ;
    - une fente : une bande unie, sans rayure ;
    - deux fentes : la même bande, RAYÉE DE NOIR.

  LE CŒUR DE L'ÉPISODE. Les bandes noires étaient éclairées avec une seule fente. En ouvrant
  la seconde, on a AJOUTÉ de la lumière, et ces endroits sont devenus noirs. Des grains ne
  savent pas faire cela. C'est ce que Young a montré en 1803 : en cachant la lumière d'un
  côté de sa languette de carton, il faisait disparaître les franges.

  Le pari de l'accroche est rappelé ici.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Franges from "./Franges.svelte";
  import { LIEU, DATE } from "./histoire.js";
  import { RAPPEL_DU_PARI, ADMIS_DE_YOUNG } from "./donnees.js";

  // carnet : ce que le joueur a noté (son pari).
  let { carnet, auContinuer } = $props();

  // Les trois réglages possibles des fentes.
  const REGLAGES = [
    { id: "premiere", texte: "Fente 1 seule", ouvertes: 1 },
    { id: "seconde", texte: "Fente 2 seule", ouvertes: 1 },
    { id: "deux", texte: "Les deux fentes", ouvertes: 2 }
  ];
  let reglage = $state.raw(null);            // le réglage choisi, ou null (tout est fermé)
  // Les réglages déjà essayés (leurs noms). $state.raw : on remplace la liste entière.
  let essayes = $state.raw([]);
  let toutEssaye = $derived(REGLAGES.every((r) => essayes.includes(r.id)));

  function choisir(nouveau) {
    reglage = nouveau;
    if (!essayes.includes(nouveau.id)) { essayes = [...essayes, nouveau.id]; }
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {LIEU}, {DATE}. Thomas Young présente son expérience à la Royal Society. Refais-la comme
    on la fait aujourd'hui : une lumière rouge, deux fentes très fines écartées de 0,2 mm, un
    écran à 2 m.
    <strong>Ouvre une fente, puis l'autre, puis les deux, et regarde l'écran.</strong>
  </div>

  <!-- « reglage?.ouvertes ?? 0 » : le nombre de fentes ouvertes du réglage choisi ; 0 si rien n'est choisi. -->
  <Franges lumiere="rouge" ouvertes={reglage?.ouvertes ?? 0} />

  <div class="ecran-panneau">
    <div class="reglage">
      {#each REGLAGES as r (r.id)}
        <button class:actif={reglage !== null && reglage.id === r.id} onclick={() => choisir(r)}>{r.texte}</button>
      {/each}
    </div>
    <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. min-height : sa place est réservée. -->
    <p class="ecran-note constat" aria-live="polite">
      {#if reglage === null}
        Les deux fentes sont fermées : l'écran est noir.
      {:else if reglage.ouvertes === 1}
        Une seule fente : la lumière s'étale en une bande unie, sans rayure.
      {:else}
        Les deux fentes : la même bande, mais rayée de noir. Ce sont des franges.
      {/if}
    </p>

    {#if toutEssaye}
      <p class="ecran-encadre">
        Regarde les bandes noires. Avec une seule fente, ces endroits étaient éclairés. En
        ouvrant la seconde, tu as ajouté de la lumière, et ils sont devenus noirs. De la
        lumière ajoutée à de la lumière peut faire du noir.
      </p>
      <p class="ecran-encadre">
        Des grains ne savent pas faire cela : deux pluies de grains font toujours plus de
        grains. Deux ondes, si : tu l'as entendu avec deux haut-parleurs. {RAPPEL_DU_PARI[carnet.pari.id]}
      </p>
      <Admis phrases={ADMIS_DE_YOUNG} />
      <button class="bouton-principal" onclick={auContinuer}>Mesurer les franges</button>
    {:else}
      <p class="ecran-note">Essaie les trois réglages.</p>
    {/if}
  </div>
</div>

<style>
  .reglage { align-self: stretch; display: flex; gap: 6px; }
  /* flex: 1 : les trois boutons se partagent la largeur. */
  .reglage button {
    flex: 1; min-height: 48px; padding: 2px 4px; border: 2px solid var(--action); border-radius: 10px;
    background: var(--carte); color: var(--action); font-size: 13px; font-weight: 600;
  }
  .reglage button.actif { background: var(--action); color: #ffffff; }
  .constat { min-height: 3em; text-align: center; }
</style>
