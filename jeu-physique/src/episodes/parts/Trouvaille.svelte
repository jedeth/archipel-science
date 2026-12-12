<!--
  ÎLE « LES PARTS DU GÂTEAU » — ÉCRAN « LA TROUVAILLE »
  =====================================================
  Le joueur a manipulé, puis relevé trois défis. On dit maintenant la règle, avec ses mots :
  c'est exactement celle qui est écrite au verso de la carte de l'étape. Dessous, deux ou
  trois idées à garder.

  À L'ÉTAPE 1, trois mots nouveaux sont arrivés : fraction, dénominateur, numérateur. Leur
  histoire est racontée ici, avec ses sources (voir histoire.js).

  Utilisation :
    <Trouvaille nom="parts1" auContinuer={…} />
-->
<script>
  import { carteDeLEtape } from "../../ocean/ocean.js";
  import { MOTS } from "./donnees.js";
  import { PASTILLES, SOURCES } from "./histoire.js";

  let {
    nom,             // le nom de l'étape : « parts1 »
    auContinuer      // la fonction appelée par le bouton « Continuer »
  } = $props();

  let carte = $derived(carteDeLEtape(nom));
  let avecLHistoire = $derived(nom === "parts1");
</script>

<div class="ecran">
  <h2>Ta trouvaille</h2>

  <div class="ecran-encadre regle">
    <p>{carte.regle}</p>
  </div>

  <dl class="pastilles">
    {#each MOTS[nom] as idee (idee.mot)}
      <div class="pastille">
        <dt>{idee.mot}</dt>
        <dd>{idee.texte}</dd>
      </div>
    {/each}
  </dl>

  {#if avecLHistoire}
    <h3>D'où viennent ces mots ?</h3>
    <dl class="pastilles">
      {#each PASTILLES as pastille (pastille.terme)}
        <div class="pastille histoire">
          <dt>{pastille.terme}</dt>
          <dd>{pastille.origine}</dd>
        </div>
      {/each}
    </dl>
    <p class="source">Étymologie vérifiée dans le Trésor de la langue française.</p>
    <details class="sources">
      <summary>Les sources de cette carte</summary>
      <ul>
        {#each SOURCES as s (s.source)}
          <li>{s.affirmation} <em>{s.source}, consulté le {s.consulteLe}.</em></li>
        {/each}
      </ul>
    </details>
  {/if}

  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
  </div>
</div>

<style>
  h2 { margin: 6px 2px 10px 2px; font-size: 20px; }
  h3 { margin: 18px 2px 8px 2px; font-size: 16px; }
  .regle { border-left: 5px solid var(--action); }
  .regle p { margin: 0; font-size: 17px; font-weight: 700; line-height: 1.4; }
  .pastilles { display: flex; flex-direction: column; gap: 8px; margin: 12px 0 0 0; }
  .pastille { background: var(--carte); border: 1px solid var(--trait); border-radius: 10px; padding: 9px 12px; }
  .pastille dt { font-weight: 700; color: var(--action); }
  .pastille.histoire dt { color: var(--admise); }
  .pastille dd { margin: 2px 0 0 0; font-size: 15px; line-height: 1.4; }
  .source { margin: 8px 2px 0 2px; font-size: 13px; color: var(--encre-douce); }
  .sources { margin: 6px 2px 0 2px; font-size: 13px; color: var(--encre-douce); }
  .sources summary { cursor: pointer; padding: 6px 0; }
  .sources ul { margin: 4px 0 0 0; padding-left: 18px; display: flex; flex-direction: column; gap: 6px; }
</style>
