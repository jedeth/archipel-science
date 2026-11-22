<!--
  ÉPISODE M1 — ÉTAPE 7, PHASE 7.4 : « SI…, ALORS… »
  =================================================
  LIGNE-MESURE.md, 3.4, phase 7.4 : la réciproque et la contraposée, en tuiles de logique.
    - « Si l'angle est droit, alors a² + b² = c². » : ce que le joueur a trouvé ;
    - « Si a² + b² = c², alors l'angle est droit. » : la phrase retournée (les baguettes) ;
    - « Si a² + b² ≠ c², alors l'angle n'est pas droit. » : elle sert au défi.
  Mauvaise réponse montrée par sa conséquence : une phrase fausse reçoit un contre-exemple
  que le joueur a déjà vu (l'angle ouvert à 100°, les baguettes 4, 5, 6…).

  Le joueur compose ses phrases avec quatre morceaux et doit en trouver trois vraies. Les
  noms de ces phrases (théorème, réciproque, contraposée) attendent la trouvaille.
-->
<script>
  import { MORCEAUX_DE_LOGIQUE, PHRASES_A_TROUVER, jugerLaPhrase } from "./donnees.js";

  let { auContinuer } = $props();

  // ---- Où en est le joueur -------------------------------------------------------------------
  let si = $state(null);                    // le morceau choisi après « si »
  let alors = $state(null);                 // le morceau choisi après « alors »
  let verdict = $state(null);               // le jugement de la dernière phrase posée, ou null
  // Les phrases vraies déjà trouvées : une liste de textes. $state.raw : remplacée à chaque ajout.
  let trouvees = $state.raw([]);

  let fini = $derived(trouvees.length >= PHRASES_A_TROUVER);

  // Écrit la phrase à partir de ses deux morceaux.
  function phrase(debut, fin) {
    return "Si " + debut.texte + ", alors " + fin.texte + ".";
  }

  function choisirSi(morceau) { si = morceau; verdict = null; }
  function choisirAlors(morceau) { alors = morceau; verdict = null; }

  // Le joueur pose sa phrase : elle est jugée, et rangée si elle est vraie et nouvelle.
  function poser() {
    verdict = jugerLaPhrase(si, alors);
    const texte = phrase(si, alors);
    if (verdict.vraie === true && !trouvees.includes(texte)) {
      trouvees = [...trouvees, texte];
    }
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Avec ces quatre morceaux, on fait des phrases « si…, alors… ». Certaines sont vraies,
    d'autres fausses.
    <strong>Trouve {PHRASES_A_TROUVER} phrases vraies.</strong>
  </div>

  <div class="ecran-panneau">
    <!-- Le début de la phrase, puis sa fin : deux grilles de quatre boutons. -->
    <p class="mot">Si…</p>
    <div class="morceaux">
      {#each MORCEAUX_DE_LOGIQUE as morceau (morceau.id)}
        <!-- aria-pressed dit à un lecteur d'écran quel bouton est enfoncé. -->
        <button class="morceau" class:choisi={si === morceau} aria-pressed={si === morceau} aria-label={"Si " + morceau.texte} onclick={() => choisirSi(morceau)}>{morceau.texte}</button>
      {/each}
    </div>
    <p class="mot">…alors…</p>
    <div class="morceaux">
      {#each MORCEAUX_DE_LOGIQUE as morceau (morceau.id)}
        <button class="morceau" class:choisi={alors === morceau} aria-pressed={alors === morceau} aria-label={"alors " + morceau.texte} onclick={() => choisirAlors(morceau)}>{morceau.texte}</button>
      {/each}
    </div>

    {#if si !== null && alors !== null}
      <p class="phrase">{phrase(si, alors)}</p>
      {#if verdict === null}
        <button class="bouton-principal" onclick={poser}>Poser cette phrase</button>
      {:else}
        <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
        <p class="ecran-encadre" class:detour={verdict.vraie !== true} aria-live="polite">{verdict.commentaire}</p>
      {/if}
    {:else}
      <p class="ecran-note">Choisis un début et une fin.</p>
    {/if}

    <!-- Les phrases vraies déjà trouvées. -->
    <div class="trouvees" aria-live="polite">
      <p class="compte">Phrases vraies trouvées : {trouvees.length} sur {PHRASES_A_TROUVER}</p>
      {#each trouvees as texte (texte)}
        <p class="trouvee">{texte}</p>
      {/each}
    </div>

    {#if fini}
      <p class="ecran-encadre">
        Deux de ces phrases viennent de ce que tu as vu. Les autres s'en déduisent par la
        logique seule, sans rien mesurer de plus. C'est l'une d'elles qui va démasquer une
        erreur vieille de 3 800 ans.
      </p>
      <button class="bouton-principal" onclick={auContinuer}>Le défi</button>
    {/if}
  </div>
</div>

<style>
  .mot { margin: 2px 0 0 0; align-self: flex-start; font-size: 15px; font-weight: 700; }
  /* Quatre morceaux sur deux colonnes. */
  .morceaux { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; align-self: stretch; }
  .morceau { min-height: 46px; padding: 8px; border: 2px solid var(--action); border-radius: 12px; background: #ffffff; color: var(--action); font: inherit; font-size: 15px; font-weight: 600; cursor: pointer; }
  .morceau.choisi { background: var(--action); color: #ffffff; }

  .phrase { margin: 4px 0; font-size: 16px; font-weight: 700; text-align: center; }
  .trouvees { align-self: stretch; padding: 8px 10px; border-radius: 10px; background: var(--carte); border: 1px solid var(--trait); }
  .compte { margin: 0 0 4px 0; font-size: 13px; font-weight: 700; color: var(--encre-douce); }
  .trouvee { margin: 2px 0; font-size: 14px; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
