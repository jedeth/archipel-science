<!--
  ÉPISODE M2 — FIN DE LA PREMIÈRE TRANCHE
  =======================================
  L'épisode n'est pas encore écrit en entier. Cet écran le dit au joueur, sans donner les
  noms : ils attendent la trouvaille, dans une tranche suivante.

  Ce qui reste à écrire (LIGNE-MESURE.md, 4.1) : les rayons et les deux triangles de même
  forme (étape 6), la formule et son geste, isoler la hauteur (étape 7), le défi (étape 8),
  la trouvaille, la carte souvenir avec les deux récits, et la porte.
-->
<script>
  let { auRecommencer = null, auQuitter = null } = $props();
</script>

<div class="ecran suite">
  <h2>La suite arrive</h2>
  <p>
    Tu as trouvé la hauteur de la pyramide en attendant le moment où l'ombre du bâton
    est aussi longue que lui, sans oublier le morceau d'ombre caché sous la pierre.
  </p>
  <p>
    Puis tu as vu qu'à toute heure mesurée, les deux ombres gardent le même rapport.
    Reste à comprendre pourquoi, à l'écrire en une formule, et à mesurer ainsi un arbre
    ou un immeuble. Cette partie de l'épisode n'est pas encore écrite.
  </p>
  <div class="ecran-panneau">
    <p class="fin">Fin de la première partie de l'épisode M2.</p>
    <!-- Chaque bouton n'apparaît que si le parent a donné la fonction correspondante. -->
    {#if auQuitter !== null}<button class="bouton-principal" onclick={auQuitter}>Retour à l'accueil</button>{/if}
    {#if auRecommencer !== null}<button class="bouton-secondaire" onclick={auRecommencer}>Rejouer</button>{/if}
  </div>
</div>

<style>
  .suite { padding: 4px 16px 24px 16px; }
  h2 { margin: 8px 0; font-size: 19px; }
  .fin { margin: 0; font-size: 14px; color: var(--encre-douce); }
</style>
