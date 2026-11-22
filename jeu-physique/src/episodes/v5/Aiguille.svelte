<!--
  ÉPISODE V5 — L'AIGUILLE DU MICRO
  ================================
  Une jauge horizontale qui montre le niveau du son au micro, de 0 à 2.

      niveau du son   ▓▓▓▓▓▓▓▓▓░░░░░░░░░░░
                      0         1         2

  La graduation « 1 » est le niveau d'un haut-parleur seul, micro au milieu.
  La jauge ne change jamais de hauteur : elle peut être placée près d'un dessin que l'on
  touche sans le faire bouger.
-->
<script>
  let {
    niveau = 0              // le niveau du son, de 0 à 2
  } = $props();

  // La largeur de la barre, en pourcentage de la jauge. Math.min : jamais plus de 100 %.
  let largeur = $derived(Math.min(100, Math.max(0, niveau / 2 * 100)));
</script>

<!-- role="meter" : pour un lecteur d'écran, c'est une jauge, avec sa valeur et ses bornes. -->
<div class="aiguille" role="meter" aria-label="Niveau du son au micro" aria-valuemin="0" aria-valuemax="2" aria-valuenow={Math.round(niveau * 100) / 100}>
  <div class="jauge"><div class="barre" style="width: {largeur}%"></div></div>
  <div class="graduations"><span>0</span><span>1</span><span>2</span></div>
</div>

<style>
  /* align-self: stretch : la jauge prend toute la largeur du panneau qui la contient. */
  .aiguille { align-self: stretch; }
  .jauge { height: 16px; border: 2px solid var(--encre); border-radius: 8px; background: #ffffff; overflow: hidden; }
  .barre { height: 100%; background: var(--lue); }
  /* Les trois nombres : le premier à gauche, le deuxième au milieu, le troisième à droite. */
  .graduations { display: flex; justify-content: space-between; font-size: 11px; font-weight: 700; color: var(--encre-douce); }
</style>
