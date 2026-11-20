<!--
  ÉPISODE 5a — ÉTAPE « TROUVAILLE »
  =================================
  CADRAGE.md : « énergie cinétique, énergie potentielle élastique, travail, conservation ».
  On revient d'abord au pari de l'accroche (l'argile), puis les noms, puis les pastilles.
  Le ½ de l'énergie cinétique n'est pas donné ici : c'est l'objet de l'épisode 5b.
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { PASTILLES } from "./histoire.js";

  let { carnet, auContinuer } = $props();
  let pari = $derived(carnet.pariDeLArgile ?? null);
</script>

<div class="ecran trouvaille">
  <h2>Ta trouvaille a des noms</h2>

  <div class="ecran-encadre nom">
    <p class="mot">L'argile de Leyde</p>
    {#if pari !== null}<p class="rappel">Au début, tu as parié : « {pari.texte} ».</p>{/if}
    <p>
      Tes jauges l'ont montré : lâchée deux fois plus loin, la masse emporte quatre fois plus
      d'énergie. Or, dans l'épisode 4, la vitesse au passage, 2πA/T, doublait quand l'écart
      doublait : deux fois plus vite, quatre fois plus d'énergie. Et si l'argile résiste
      toujours avec la même force, une boule qui apporte quatre fois plus d'énergie s'y
      enfonce quatre fois plus : c'est ce que trouvait 's Gravesande.
    </p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">L'énergie</p>
    <p>
      Ce que contiennent les jauges. Elle ne disparaît pas : elle passe du ressort au
      mouvement, et revient. Elle se compte en <strong>joules</strong> ; ici, en millièmes
      de joule (mJ).
    </p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">L'énergie potentielle élastique</p>
    <p>La jauge « ressort » : l'énergie rangée dans le ressort, qui attend.</p>
    <Formule latex={"E_p = \\dfrac{1}{2}\\,k\\,x^{2}"} bloc />
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">L'énergie cinétique</p>
    <p>
      La jauge « mouvement » : l'énergie de la masse qui bouge. Sa formule est le sujet de
      l'épisode suivant.
    </p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">Le travail</p>
    <p>
      L'effort de ton doigt, qui pousse sur une distance : l'aire sous la droite.
      {#if carnet.travail}Le tien valait <ValeurAffichee valeur={carnet.travail} avecSymbole={false} />.{/if}
    </p>
  </div>

  <div class="ecran-encadre nom">
    <p class="mot">La conservation de l'énergie</p>
    <p>Le trait du total qui ne bouge pas. Ici, sans frottement, il ne bouge jamais.</p>
  </div>

  <h3>D'où viennent ces mots ?</h3>
  <dl class="pastilles">
    {#each PASTILLES as pastille (pastille.terme)}
      <div class="pastille" class:histoire={pastille.type === 2}>
        <dt>{pastille.terme}</dt>
        <dd>{pastille.origine}</dd>
      </div>
    {/each}
  </dl>
  <p class="source">Étymologie vérifiée dans le Trésor de la langue française, l'Académie française et Littré.</p>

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
  .rappel { font-size: 13px; color: var(--encre-douce); }
  .pastilles { margin: 0; }
  .pastille { margin-bottom: 8px; padding: 8px 10px; border-radius: 10px; background: var(--carte); border: 1px solid var(--trait); }
  .pastille.histoire { border-left: 4px solid var(--admise); }
  .pastille dt { font-weight: 700; }
  .pastille dd { margin: 2px 0 0 0; font-size: 14px; }
  .source { font-size: 12px; color: var(--encre-douce); }
</style>
