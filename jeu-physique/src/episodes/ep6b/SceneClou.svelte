<!--
  ÉPISODE 6b — SCÈNES 1 ET 2, « LE PARI » ET « LA LIGNE CD »
  ==========================================================
  EPISODES-6-7.md, 6b, étapes 4 et 5 :
    1. « sans »    : sans clou, la bille lâchée depuis la ligne CD remonte jusqu'à la ligne ;
    2. « pari »    : avec le clou à 20 cm, remonte-t-elle moins haut, jusqu'à la ligne, plus haut ?
    3. « clou »    : clou à 20 cm, puis à 10 et à 30 cm : toujours la ligne. Deux jauges,
                     « hauteur » et « mouvement », s'échangent comme au 5a ;
    4. « tropbas » : clou à 40 cm, lâcher plus haut (27 cm) : le fil restant ne peut pas porter
                     la bille jusqu'à la ligne ; il « saute par-dessus le clou et s'enroule
                     autour » (Galilée). MONTRÉ, PAS EXPLIQUÉ (décision D6 du scénario) ;
    5. « masse »   : la bille de 50 g : rien ne change.
-->
<script>
  import { onDestroy } from "svelte";
  import Choix from "../../composants/Choix.svelte";
  import Admis from "../../composants/Admis.svelte";
  import PendulePlein from "../ep6a/PendulePlein.svelte";
  import Jauges from "../ep5a/Jauges.svelte";
  import { creerPendule, tableDuPendule, angleALInstant } from "../../lib/pendule.js";
  import {
    LONGUEUR, HAUTEUR_CD, CLOUS, CLOU_TROP_BAS, HAUTEUR_TROP_BAS, PESANTEUR, REPONSES_DU_PARI,
    ADMIS_DU_MONTAGE, preparerMouvement, angleDuLacher
  } from "./donnees.js";

  let { auContinuer } = $props();

  let phase = $state("sans");
  let pari = $state(null);
  let clou = $state(null);
  let hauteur = $state(HAUTEUR_CD);
  let masse = $state(100);
  let t = $state(0);
  let lache = $state(false);
  let essayes = $state.raw([]);          // les clous déjà essayés (scène 2)

  // ---- Le mouvement -----------------------------------------------------------------------
  let mouvement = $derived(clou === CLOU_TROP_BAS ? null : preparerMouvement(LONGUEUR, clou, hauteur));
  // Le cas du clou trop bas : la descente normale, puis la bille tourne autour du clou.
  const TABLE_TROP_BAS = tableDuPendule(creerPendule({ longueurEnCm: LONGUEUR, pesanteur: PESANTEUR }), angleDuLacher(LONGUEUR, HAUTEUR_TROP_BAS));
  function angleTropBas(t) {
    const q = TABLE_TROP_BAS.periode / 4;
    if (t < q) { return angleALInstant(TABLE_TROP_BAS, t); }
    // Puis la bille tourne autour du clou, deux tours en deux secondes, et s'arrête pendue
    // sous lui, le fil enroulé (le dessin seulement : ce mouvement n'est ni calculé, ni expliqué).
    return -Math.min(720, ((t - q) / 2) * 720);
  }
  let angle = $derived(!lache ? angleDuLacher(LONGUEUR, hauteur) : (mouvement === null ? angleTropBas(t) : mouvement.a(t)));
  // Les jauges, en carreaux (16 = l'énergie du lâcher) : la hauteur, et le mouvement.
  let jaugeHauteur = $derived(mouvement === null ? 0 : (mouvement.hauteur(angle) / hauteur) * 16);

  // ---- Le temps qui avance --------------------------------------------------------------
  let demande = null;
  let precedent = null;
  function image(maintenant) {
    if (precedent !== null) { t = t + Math.min(0.1, (maintenant - precedent) / 1000); }
    precedent = maintenant;
    demande = requestAnimationFrame(image);
  }
  function lacher() {
    t = 0;
    precedent = null;
    lache = true;
    if (demande === null) { demande = requestAnimationFrame(image); }
  }
  function arreter() {
    if (demande !== null) { cancelAnimationFrame(demande); demande = null; }
    lache = false;
  }
  onDestroy(() => { if (demande !== null) { cancelAnimationFrame(demande); } });

  function planter(d) {
    arreter();
    clou = d;
    hauteur = d === CLOU_TROP_BAS ? HAUTEUR_TROP_BAS : HAUTEUR_CD;
    if (!essayes.includes(d)) { essayes = [...essayes, d]; }
  }

  let retourDuPari = $derived.by(() => {
    if (pari === null) { return ""; }
    if (pari.id === "moins") { return "Avec ton idée, la bille se serait arrêtée sous la ligne. Elle la touche."; }
    if (pari.id === "plus") { return "Avec ton idée, la bille aurait dépassé la ligne. Elle s'y arrête."; }
    return "C'était ton pari.";
  });
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "sans"}
      Sans clou. Lâche la bille depuis la ligne CD. Jusqu'où remonte-t-elle de l'autre côté ?
    {:else if phase === "pari"}
      On plante le clou 20 cm sous le point d'attache. En passant tout en bas, le fil se prend
      dedans : de l'autre côté, la bille tourne sur un fil plus court. Remonte-t-elle…
    {:else if phase === "clou"}
      Clou à {clou} cm. Lâche depuis la ligne, puis essaie les autres places du clou.
    {:else if phase === "tropbas"}
      Plante le clou très bas, à 40 cm sous le point d'attache, et lâche de plus haut : la ligne
      CD est maintenant à 27 cm. Il ne reste que 10 cm de fil sous le clou.
    {:else}
      Change de bille : celle de 50 g.
    {/if}
  </div>

  {#if phase === "clou" || phase === "masse"}
    <Jauges mouvement={16 - jaugeHauteur} ressort={jaugeHauteur} maximum={16} total={16} nomDroite="hauteur" />
  {/if}

  <PendulePlein longueur={LONGUEUR} {angle} {masse} clou={phase === "sans" ? null : (phase === "pari" ? 20 : clou)} ligneCD={hauteur} />

  <div class="ecran-panneau">
    {#if phase === "sans"}
      <button class="bouton-principal" onclick={lacher}>Lâcher</button>
      {#if lache && t > 1.2}
        <p class="ecran-encadre">Elle remonte jusqu'à la ligne, de l'autre côté, et revient.</p>
        <button class="bouton-principal" onclick={() => { arreter(); phase = "pari"; }}>Planter un clou</button>
      {/if}
    {:else if phase === "pari"}
      <Choix reponses={REPONSES_DU_PARI} choisie={pari} bloque={pari !== null} auChoisir={(r) => { pari = r; }} />
      {#if pari !== null}
        <button class="bouton-principal" onclick={() => { planter(20); phase = "clou"; }}>Essayer</button>
      {/if}
    {:else if phase === "clou"}
      <div class="boutons">
        {#each CLOUS as d (d)}
          <button class="bouton-secondaire" aria-pressed={clou === d} onclick={() => planter(d)}>Clou à {d} cm</button>
        {/each}
      </div>
      <button class="bouton-principal" onclick={lacher}>Lâcher</button>
      {#if lache && t > 1.4}
        <p class="ecran-encadre">
          L'arc est plus serré, mais la bille s'arrête exactement sur la ligne.
          {#if clou === 20}{retourDuPari}{/if}
          Les deux jauges s'échangent : ce que la hauteur perd, le mouvement le gagne.
        </p>
      {/if}
      {#if essayes.length >= CLOUS.length && lache && t > 1.4}
        <p class="ecran-encadre">Partout, la ligne. L'angle change ; la hauteur, jamais. Le chemin ne compte pas : seule compte la hauteur.</p>
        <button class="bouton-principal" onclick={() => { planter(CLOU_TROP_BAS); phase = "tropbas"; }}>Et un clou très bas ?</button>
      {/if}
    {:else if phase === "tropbas"}
      <button class="bouton-principal" onclick={lacher}>Lâcher</button>
      {#if lache && t > 2.8}
        <p class="ecran-encadre">
          Le fil restant est trop court pour porter la bille jusqu'à la ligne : il saute
          par-dessus le clou et s'enroule autour, comme l'écrit Galilée. Pourquoi exactement
          à cette place ? Il faudrait étudier le mouvement sur un cercle : une autre porte.
        </p>
        <button class="bouton-principal" onclick={() => { planter(20); masse = 50; phase = "masse"; }}>Changer de bille</button>
      {/if}
    {:else}
      <button class="bouton-principal" onclick={lacher}>Lâcher</button>
      {#if lache && t > 1.4}
        <p class="ecran-encadre">Rien ne change : la bille de 50 g remonte, elle aussi, jusqu'à la ligne.</p>
        <Admis phrases={ADMIS_DU_MONTAGE} />
        <button class="bouton-principal" onclick={() => { arreter(); auContinuer({ pari }); }}>Continuer</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  .boutons { display: flex; gap: 6px; justify-content: center; flex-wrap: wrap; }
</style>
