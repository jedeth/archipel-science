<!--
  ÉTAPE 4 « ENTRE ZÉRO ET UN » — LA SCÈNE
  =======================================
  Jusqu'ici, une fraction était un morceau de quelque chose. Ici elle devient un NOMBRE, qui
  a sa place entre 0 et 1. L'image : la croûte d'une pizza, déroulée en bande. Un quart de
  pizza, un quart de croûte.

  Le joueur parie d'abord AU DOIGT : il touche la bande là où il pense que 3/4 habite. Puis
  il la plie en deux (voici 1/2), encore en deux (quatre pas égaux), et touche le bon trait.
  Trois pas sur quatre : 3/4. On lui remontre sa marque du début.

  La scène passe par quatre phases :
    "pari" : toucher la bande ;
    "pli1" : plier en deux ;
    "pli2" : plier encore, et toucher le trait de 3/4 ;
    "pose" : l'étiquette est posée ; la relecture du pari.
-->
<script>
  import Bande from "./Bande.svelte";
  import Disque from "./Disque.svelte";
  import Fraction from "./Fraction.svelte";
  import { ACCROCHES, A_PLACER, RELECTURE_DE_LA_MARQUE, jugerLeTrait } from "./donnees.js";
  import { fraction, ecrire, placeSurLaBande, pasApresLesPlis, jugerLaMarque } from "../../lib/parts.js";

  let { auContinuer } = $props();   // la fonction appelée par le bouton « À toi »

  let phase = $state("pari");
  let marque = $state(null);     // la place touchée au pari, entre 0 et 1
  let plis = $state(0);          // combien de fois la bande est pliée en deux
  let verdict = $state(null);    // le jugement du dernier trait touché

  let pas = $derived(pasApresLesPlis(plis));
  const LA_MOITIE = fraction(1, 2);

  // Les étiquettes posées : 1/2 dès le premier pli, 3/4 une fois trouvé.
  let etiquettes = $derived.by(() => {
    const posees = [];
    if (plis >= 1) posees.push({ place: placeSurLaBande(LA_MOITIE), texte: ecrire(LA_MOITIE) });
    if (phase === "pose") posees.push({ place: placeSurLaBande(A_PLACER), texte: ecrire(A_PLACER) });
    return posees;
  });

  function plier() {
    plis += 1;
    phase = plis === 1 ? "pli1" : "pli2";
  }

  function toucherUnTrait(rang) {
    verdict = jugerLeTrait(rang, pas, A_PLACER);
    if (verdict.juste) phase = "pose";
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#each ACCROCHES.parts4 as phrase (phrase)}<p>{phrase}</p>{/each}
  </div>

  <div class="depart">
    <Disque f={A_PLACER} genre="pizza" taille={64} />
    <Fraction f={A_PLACER} grande />
  </div>

  <div class="bande">
    <Bande {pas} {etiquettes}
           marque={phase === "pari" || phase === "pose" ? marque : null}
           sauts={phase === "pose" ? A_PLACER.haut : 0}
           auToucherLaBande={phase === "pari" ? (place) => { marque = place; } : null}
           auToucherUnTrait={phase === "pli2" ? toucherUnTrait : null} />
  </div>

  <div class="ecran-panneau">
    {#if phase === "pari"}
      <p class="ecran-encadre">Touche la bande là où tu penses que 3/4 habite. Tu peux changer d'avis.</p>
      {#if marque !== null}
        <button class="bouton-principal" onclick={plier}>C'est mon pari : plier la bande en deux</button>
      {/if}

    {:else if phase === "pli1"}
      <p class="ecran-encadre" role="status">Pliée en deux, la bande a deux pas égaux. Le pli du milieu, c'est 1/2.</p>
      <button class="bouton-principal" onclick={plier}>Plier encore en deux</button>

    {:else if phase === "pli2"}
      <p class="ecran-encadre">Quatre pas égaux. Touche le trait où habite 3/4.</p>
      {#if verdict !== null}
        <p class="ecran-note" role="status">{verdict.texte}</p>
      {/if}

    {:else}
      <p class="ecran-encadre" role="status">{verdict.texte} Trois pas sur quatre, en partant de 0.</p>
      <p class="ecran-encadre">{RELECTURE_DE_LA_MARQUE[jugerLaMarque(marque, placeSurLaBande(A_PLACER))]}</p>
      <button class="bouton-principal" onclick={auContinuer}>À toi</button>
    {/if}
  </div>
</div>

<style>
  .ecran-consigne p { margin: 0 0 4px 0; }
  .ecran-consigne p:last-child { margin-bottom: 0; font-weight: 700; }
  .depart { display: flex; align-items: center; justify-content: center; gap: 14px; margin-top: 10px; }
  .bande { margin-top: 4px; }
  .ecran-encadre { margin: 0; }
</style>
