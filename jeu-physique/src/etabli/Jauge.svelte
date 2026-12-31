<!--
  L'ÉTABLI DES MODÈLES : LA JAUGE D'UNE HYPOTHÈSE
  ===============================================
  Une barre qui montre de combien une hypothèse change le résultat, avec le seuil de 1 % au
  milieu, et deux phrases : la mesure, puis ce qu'on en conclut.

      <Jauge nom="Le sol est-il plat ?" jauge={lu.jauges[0]} />

  La barre passe à la couleur du fantôme quand on sort du domaine, et reste grise quand le
  modèle ne fait pas cette hypothèse. La couleur ne dit jamais rien seule : la phrase le dit.
-->
<script>
  let {
    nom = null,   // le nom de la jauge, ou rien quand le titre de la carte le dit déjà
    jauge,        // { barre : { valeur (% de la largeur) }, hors, faite, mesure, etat }
  } = $props();
</script>

<div class="jauge">
  {#if nom}<span class="gras">{nom}</span>{/if}
  <div class="barre" class:hors={jauge.hors} class:ailleurs={jauge.faite === false}><b style:width={jauge.barre.valeur + "%"}></b></div>
  <p class="mesure">{jauge.mesure}</p>
  <p class="petit etat" class:hors={jauge.hors}>{jauge.etat}</p>
</div>

<style>
  .jauge { margin-top: 12px; }
  .barre { position: relative; height: 14px; border-radius: 7px; background: var(--fond); border: 1px solid var(--trait); margin: 6px 0 4px; overflow: hidden; }
  .barre b { display: block; height: 100%; background: var(--action); }
  .barre.hors b { background: var(--fantome); }
  .barre.ailleurs b { background: var(--encre-douce); }
  /* Le trait du seuil de 1 %, au milieu de la barre. */
  .barre::after { content: ""; position: absolute; left: 50%; top: 0; bottom: 0; border-left: 2px solid var(--encre); }
  .mesure { margin: 0; }
  .etat { margin: 0; }
  .etat.hors { color: var(--fantome); font-weight: 600; }
</style>
