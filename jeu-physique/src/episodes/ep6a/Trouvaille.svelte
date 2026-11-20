<!--
  ÉPISODE 6a — ÉTAPE « TROUVAILLE »
  =================================
  EPISODE-6-PENDULE.md : « pendule simple, intensité de la pesanteur g, approximation des
  petits écarts. » Le tableau du joueur revient ; la balançoire aussi.
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { PASTILLES } from "./histoire.js";

  let { carnet, auContinuer } = $props();
</script>

<div class="ecran trouvaille">
  <h2>Ta trouvaille a des noms</h2>

  <div class="ecran-encadre nom">
    <p class="mot">Le pendule simple</p>
    <Formule latex={"T = 2\\pi\\,\\sqrt{\\dfrac{L}{g}}"} bloc />
    <p>La masse ne compte pas ; la longueur du fil et la pesanteur, si. C'est un ressort déguisé, de raideur m g / L.</p>
    {#if carnet.mesures.length > 0}
      <table class="ecran-carnet">
        <thead><tr><th>fil</th><th>période T</th><th>T²</th></tr></thead>
        <tbody>
          {#each carnet.mesures as m (m.periode.id)}
            <tr><td><ValeurAffichee valeur={m.longueur} avecSymbole={false} /></td><td><ValeurAffichee valeur={m.periode} avecSymbole={false} /></td><td><ValeurAffichee valeur={m.carre} avecSymbole={false} /></td></tr>
          {/each}
        </tbody>
      </table>
    {/if}
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">L'intensité de la pesanteur, g</p>
    <p>
      Tu sais maintenant la mesurer, avec un fil, une bille et un chronomètre.
      {#if carnet.pesanteur}La tienne : <ValeurAffichee valeur={carnet.pesanteur} avecSymbole={false} />.{/if}
      Elle change un peu d'un lieu à l'autre : plus faible à l'équateur.
    </p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">L'approximation des petits écarts</p>
    <p>
      Pour un petit angle, l'arc que parcourt la bille et son écart horizontal se confondent :
      à moins de 10°, la différence reste sous 1 %. De loin, le pendule prend du retard.
    </p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">À essayer</p>
    <p>
      Sur une même balançoire, un enfant léger et un adulte lourd battent au même rythme : la
      masse ne compte pas. Raccourcis les chaînes, et le rythme s'accélère.
    </p>
  </div>

  <h3>D'où viennent ces mots ?</h3>
  <dl class="pastilles">
    {#each PASTILLES as pastille (pastille.terme)}
      <div class="pastille"><dt>{pastille.terme}</dt><dd>{pastille.origine}</dd></div>
    {/each}
  </dl>
  <p class="source">Étymologie vérifiée dans le Trésor de la langue française et le Dictionnaire de l'Académie française.</p>

  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
  </div>
</div>

<style>
  .trouvaille { padding: 4px 12px 24px 12px; }
  h2 { margin: 8px 0; font-size: 19px; }
  h3 { margin: 16px 0 6px 0; font-size: 16px; }
  .nom { margin-bottom: 10px; }
  .nom p { margin: 0 0 6px 0; }
  .mot { font-weight: 700; font-size: 16px; }
  .pastilles { margin: 0; }
  .pastille { margin-bottom: 8px; padding: 8px 10px; border-radius: 10px; background: var(--carte); border: 1px solid var(--trait); }
  .pastille dt { font-weight: 700; }
  .pastille dd { margin: 2px 0 0 0; font-size: 14px; }
  .source { font-size: 12px; color: var(--encre-douce); }
</style>
