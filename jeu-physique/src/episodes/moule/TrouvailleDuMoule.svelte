<!--
  LE MOULE — ÉCRAN « LA TROUVAILLE »
  ==================================
  Le joueur a parié, regardé, puis relevé trois défis. On dit maintenant la règle : c'est
  exactement celle qui est écrite au verso de la carte de l'étape. Dessous, deux ou trois
  idées à garder, écrites dans la fiche.

  Utilisation :
    <TrouvailleDuMoule nom="zero1" mots={etape.mots} auContinuer={…} />
-->
<script>
  import { carteDeLEtape } from "../../ocean/ocean.js";

  let {
    nom,             // le nom de l'étape : « zero1 »
    mots,            // les idées à garder : [{ mot, texte }, …]
    auContinuer      // la fonction appelée par le bouton « Continuer »
  } = $props();

  let carte = $derived(carteDeLEtape(nom));
</script>

<div class="ecran">
  <h2>Ta trouvaille</h2>

  <div class="ecran-encadre regle">
    <p>{carte.regle}</p>
  </div>

  <dl class="pastilles">
    {#each mots as idee (idee.mot)}
      <div class="pastille">
        <dt>{idee.mot}</dt>
        <dd>{idee.texte}</dd>
      </div>
    {/each}
  </dl>

  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
  </div>
</div>

<style>
  h2 { margin: 6px 2px 10px 2px; font-size: 20px; }
  .regle { border-left: 5px solid var(--action); }
  .regle p { margin: 0; font-size: 17px; font-weight: 700; line-height: 1.4; }
  .pastilles { display: flex; flex-direction: column; gap: 8px; margin: 12px 0 0 0; }
  .pastille { background: var(--carte); border: 1px solid var(--trait); border-radius: 10px; padding: 9px 12px; }
  .pastille dt { font-weight: 700; color: var(--action); }
  .pastille dd { margin: 2px 0 0 0; font-size: 15px; line-height: 1.4; }
</style>
