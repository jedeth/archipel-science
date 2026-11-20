<!--
  ÉPISODE 5b — LE DÉFI, « LE LANCEUR DE BILLES »
  ==============================================
  Scénario (EPISODES-4-5.md, étape 9 ; décision IV.16 recommandée) : « un lanceur-jouet : le
  ressort souple (4 N/m) pousse une bille de 25 g, la plus petite masse de l'épisode 3a. La
  bille quitte le ressort quand il revient à sa position de repos. De combien faut-il
  comprimer le ressort pour que la bille parte à 1 m/s ? »

  TROIS PHASES :
    1. « gestes »  : isoler x dans ½ m v² = ½ k x² (gestes guidés), puis Giac calcule : 7,91 cm ;
    2. « regler »  : le joueur règle la compression du lanceur (un curseur, au millimètre)
                     et tire. Une barrière, à la sortie, LIT la vitesse ;
    3. le bilan   : réussi, ou la conséquence (par exemple 4 cm, « la moitié » : 0,51 m/s).
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import GestesGuides from "./GestesGuides.svelte";
  import { calculerEnUnite } from "../../lib/giac.js";
  import { formaterNombre } from "../../lib/valeurs.js";
  import {
    DEPART_DU_DEFI, GESTES_DU_DEFI, COMPRESSION_MAX, MASSE_DE_LA_BILLE,
    creerCompressionCalculee, creerVitesseDeSortie, ADMIS_DU_DEFI
  } from "./donnees.js";

  let { auContinuer } = $props();

  let phase = $state("gestes");
  let calculee = $state.raw(null);
  let compression = $state(4);          // en cm, réglée par le joueur
  let sortie = $state.raw(null);        // la vitesse lue à la sortie
  let tir = $state(false);              // la bille est-elle partie ? (pour le dessin)
  let occupe = $state(false);
  let erreur = $state("");
  let gestesFinis = $state(false);       // les gestes sont-ils faits ? (pour relancer Giac)

  async function calculer() {
    occupe = true;
    erreur = "";
    try {
      const r = await calculerEnUnite("1_(m/s)*sqrt(25_g/(4_(N/m)))", "cm");
      calculee = creerCompressionCalculee(r.nombre);
      phase = "regler";
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    }
    occupe = false;
  }

  // Le monde : toute l'énergie du ressort passe dans la bille, v = x √(k/m).
  function tirer() {
    const v = (compression / 100) * Math.sqrt(4 / (MASSE_DE_LA_BILLE / 1000));
    sortie = creerVitesseDeSortie(Math.round(v * 100) / 100);
    tir = false;
    // Une petite animation : la bille part vers la droite (classe CSS « partie »).
    requestAnimationFrame(() => { tir = true; });
  }

  // Réussi à un centième de m/s près : on compare des centièmes ENTIERS, parce que
  // 0,99 − 1 n'est pas exactement −0,01 pour l'ordinateur (relecture du 20/11).
  let reussi = $derived(sortie !== null && Math.abs(Math.round(sortie.nombre * 100) - 100) <= 1);
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Un lanceur-jouet : le ressort souple (4 N/m) pousse une bille de 25 g. La bille quitte le
    ressort quand il revient à sa position de repos. De combien faut-il comprimer le ressort
    pour que la bille parte à 1 m/s ?
  </div>

  {#if phase === "gestes"}
    <GestesGuides depart={DEPART_DU_DEFI} etapes={GESTES_DU_DEFI} auFinir={() => { gestesFinis = true; calculer(); }} />
    {#if gestesFinis}
      <!-- Si Giac n'a pas répondu, on peut relancer le calcul (relecture du 20/11). -->
      <div class="ecran-panneau">
        <button class="bouton-principal" disabled={occupe} onclick={calculer}>Calculer avec les nombres</button>
      </div>
    {/if}
  {:else}
    <p class="resultat">Ta formule donne : <ValeurAffichee valeur={calculee} avecSymbole={false} /></p>

    <!-- Le lanceur : un tube, le ressort comprimé, la bille ; la barrière à la sortie. -->
    <svg viewBox="0 0 300 70" class="lanceur" role="img" aria-label="Un lanceur : un ressort comprimé dans un tube, une bille devant, et une barrière lumineuse à la sortie">
      <rect x="10" y="22" width="150" height="26" rx="4" class="tube" />
      <polyline points={Array.from({ length: 13 }, (_, i) => (14 + (i * (100 - compression * 8)) / 12) + "," + (i % 2 === 0 ? 28 : 42)).join(" ")} class="ressort" />
      <circle cx={tir ? 290 : 114 - compression * 8 + 10} cy="35" r="9" class="bille" class:partie={tir} />
      <line x1="200" y1="14" x2="200" y2="56" class="faisceau" />
      <text x="200" y="10" class="legende">barrière</text>
    </svg>

    <label class="curseur">
      <span>compression</span>
      <input type="range" min="0" max={COMPRESSION_MAX} step="0.1" value={compression}
             oninput={(e) => { compression = Number(e.currentTarget.value); sortie = null; tir = false; }} />
      <span class="valeur">{formaterNombre(compression, 1)} cm</span>
    </label>

    <div class="ecran-panneau">
      <button class="bouton-principal" onclick={tirer}>Lâcher la bille</button>
      {#if sortie !== null}
        <p class="mesure">À la sortie : <ValeurAffichee valeur={sortie} avecSymbole={false} /></p>
        <div class="ecran-encadre" class:detour={!reussi}>
          {#if reussi}
            1 m/s, comme prévu par le calcul. Tu as réglé un lanceur sans essayer au hasard.
          {:else if Math.abs(compression - calculee.nombre / 2) < 0.3}
            Deux fois moins comprimé, deux fois moins vite. La vitesse suit la compression ;
            c'est l'énergie qui suit son carré.
          {:else if sortie.nombre < 1}
            Trop lent : le ressort n'était pas assez comprimé. Ta formule donne la compression
            qu'il faut.
          {:else}
            Trop vite : le ressort était trop comprimé.
          {/if}
        </div>
        {#if reussi}
          <Admis phrases={ADMIS_DU_DEFI} />
          <button class="bouton-principal" onclick={() => auContinuer({ compression: calculee })}>Continuer</button>
        {/if}
      {/if}
    </div>
  {/if}
  {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
</div>

<style>
  .resultat, .mesure { margin: 6px 0; text-align: center; font-size: 15px; }
  .lanceur { display: block; width: 100%; max-width: 420px; margin: 6px auto; }
  .tube { fill: #ecebe4; stroke: #9aa3b0; stroke-width: 1.4; }
  .ressort { fill: none; stroke: #55606e; stroke-width: 1.8; stroke-linejoin: round; }
  .bille { fill: #b9bec6; stroke: #5c6370; stroke-width: 1.2; transition: cx 0.6s ease-out; }
  @media (prefers-reduced-motion: reduce) { .bille { transition: none; } }
  .faisceau { stroke: var(--repere); stroke-width: 1.2; stroke-dasharray: 2 2; }
  .legende { font-size: 7px; text-anchor: middle; fill: var(--encre-douce); }
  .curseur { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 8px; margin: 0 4px; font-size: 13px; }
  .curseur input { width: 100%; min-height: 40px; }
  .valeur { min-width: 56px; font-weight: 700; font-variant-numeric: tabular-nums; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
