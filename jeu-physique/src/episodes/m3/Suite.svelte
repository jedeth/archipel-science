<!--
  ÉPISODE M3 — FIN DE LA PREMIÈRE TRANCHE
  =======================================
  L'épisode n'est pas encore écrit en entier. Cet écran le dit au joueur, sans donner les
  noms : ils attendent la trouvaille, dans une tranche suivante.

  Ce qui reste à écrire (LIGNE-MESURE.md, 5.1) : la preuve d'Euclide en trois gestes (fin
  de l'étape 5), les pas de la preuve et leurs tuiles (étape 6), la formule et son geste,
  développer (étape 7), le défi (étape 8), la trouvaille, la carte souvenir et la porte.
-->
<script>
  let { auRecommencer = null, auQuitter = null } = $props();
</script>

<div class="ecran suite">
  <h2>La suite arrive</h2>
  <p>
    Tu as tracé un triangle aux trois côtés égaux sans rien mesurer. Puis tu as vu une
    règle, «&nbsp;ça double&nbsp;», tenir cinq fois et se briser à la sixième.
  </p>
  <p>
    Reste à faire ce que les essais ne font pas : être sûr, pour tous les triangles à
    angle droit, que les deux petits carrés font le grand. Cette partie de l'épisode,
    avec la figure d'Euclide, n'est pas encore écrite.
  </p>
  <div class="ecran-panneau">
    <p class="fin">Fin de la première partie de l'épisode M3.</p>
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
