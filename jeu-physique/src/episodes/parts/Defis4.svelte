<!--
  ÉTAPE 4 « ENTRE ZÉRO ET UN » — « À TOI »
  ========================================
  Trois défis sur la bande de papier :
    1. bande pliée en quatre : poser 1/4, puis 1/2, puis 3/4 ;
    2. bande pliée en trois : poser 2/3 ;
    3. le piège : 1/4, 1/2 et 3/4 sont déjà posées. Où va 2/4 ? Sur 1/2 : deux noms, une
       seule place. Le bouton « Il n'y a plus de place » est là pour tenter le joueur.

  Puis LA LOUPE : chaque appui plie encore la bande, et on regarde de plus près la moitié de
  gauche. 1/2, 1/4, 1/8… On s'approche de 0 sans jamais y arriver. Ce n'est pas un défi : on
  regarde, et on continue quand on veut.
-->
<script>
  import CadreDeDefi from "./CadreDeDefi.svelte";
  import Bande from "./Bande.svelte";
  import { POSES, PIEGE_4, PLIS_DE_LA_LOUPE, jugerLeTrait } from "./donnees.js";
  import { ecrire, placeSurLaBande } from "../../lib/parts.js";

  let { auContinuer } = $props();   // la fonction appelée après la loupe

  let rang = $state(0);             // 0, 1, 2 : les défis ; 3 : la loupe
  let verdict = $state(null);
  let posees = $state([]);          // les fractions déjà posées sur la bande
  let plis = $state(1);             // la loupe : combien de fois la bande est pliée en deux

  let reussi = $derived(verdict !== null && verdict.juste && verdict.fini !== false);

  // Le défi en cours, dans une seule forme : { pas, a_poser: [fractions], consigne }.
  let defi = $derived(rang < 2 ? POSES[rang] : { pas: PIEGE_4.pas, a_poser: [PIEGE_4.a_poser], consigne: PIEGE_4.consigne });
  let dejaLa = $derived(rang === 2 ? PIEGE_4.deja_posees : []);
  // La prochaine étiquette à poser ; undefined quand tout est posé.
  let aPoser = $derived(defi.a_poser[posees.length]);
  let etiquettes = $derived([...dejaLa, ...posees].map((f) => ({ place: placeSurLaBande(f), texte: ecrire(f) })));

  function toucherUnTrait(trait) {
    if (reussi) return;
    const jugement = jugerLeTrait(trait, defi.pas, aPoser);
    if (!jugement.juste) {
      verdict = jugement;
      return;
    }
    posees = [...posees, aPoser];
    const fini = posees.length === defi.a_poser.length;
    // Au piège, la bonne réponse mérite sa phrase : deux noms pour une seule place.
    verdict = { juste: true, fini, texte: rang === 2 ? PIEGE_4.reussi : jugement.texte };
  }

  function suivant() {
    rang += 1;
    verdict = null;
    posees = [];
    window.scrollTo(0, 0);
  }

  // ---- La loupe --------------------------------------------------------------------------
  // Après « plis » plis, on regarde le morceau qui va de 0 à 1/2^(plis − 1). Son milieu est
  // le dernier pli : 1/2^plis.
  let boutDroit = $derived(plis === 1 ? "1" : "1/" + 2 ** (plis - 1));
  let milieu = $derived("1/" + 2 ** plis);
</script>

{#if rang < 3}
  <CadreDeDefi {rang} consigne={defi.consigne} {verdict} auSuivant={suivant}>
    {#if aPoser !== undefined}
      <p class="a-poser">À poser : <span class="etiquette">{ecrire(aPoser)}</span></p>
    {:else}
      <p class="a-poser">Tout est posé.</p>
    {/if}
    <Bande pas={defi.pas} {etiquettes} auToucherUnTrait={reussi ? null : toucherUnTrait} />
    {#if rang === 2 && !reussi}
      <div class="ecran-panneau">
        <button class="bouton-secondaire" onclick={() => { verdict = { juste: false, texte: PIEGE_4.plus_de_place }; }}>Il n'y a plus de place</button>
      </div>
    {/if}
  </CadreDeDefi>
{:else}
  <div class="ecran">
    <p class="rang">Pour finir · la loupe</p>
    <div class="ecran-consigne">Entre 0 et {boutDroit}, il y a encore de la place. Plie, et regarde de plus près.</div>
    <Bande pas={2} gauche="0" droite={boutDroit} etiquettes={[{ place: 0.5, texte: milieu }]} />
    <div class="ecran-panneau">
      <p class="ecran-encadre" role="status">
        {#if plis === 1}
          Un pli : le milieu, c'est 1/2.
        {:else if plis < PLIS_DE_LA_LOUPE}
          {plis} plis : le milieu du morceau, c'est {milieu}. On s'approche de 0.
        {:else}
          {plis} plis : {milieu}. Le papier n'en peut plus, mais les nombres continuent. On s'approche de 0 sans jamais y arriver.
        {/if}
      </p>
      {#if plis < PLIS_DE_LA_LOUPE}
        <button class="bouton-secondaire" onclick={() => { plis += 1; }}>Plier encore</button>
      {/if}
      {#if plis >= 4}
        <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
      {/if}
    </div>
  </div>
{/if}

<style>
  .a-poser { margin: 12px 0 0 0; text-align: center; font-size: 16px; }
  .etiquette { display: inline-block; padding: 2px 10px; border-radius: 6px; background: var(--action); color: #ffffff; font-weight: 700; }
  .rang { margin: 4px 2px 6px 2px; font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--encre-douce); }
  .ecran-encadre { margin: 0; }
</style>
