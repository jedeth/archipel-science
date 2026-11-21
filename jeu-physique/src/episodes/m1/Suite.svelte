<!--
  ÉPISODE M1 — FIN DE LA PREMIÈRE TRANCHE
  =======================================
  L'épisode n'est pas encore écrit en entier. Cet écran le dit au joueur, sans donner les
  noms : ils attendent la trouvaille, dans une tranche suivante.

  Ce qui reste à écrire (LIGNE-MESURE.md, 3.4) : l'expérience inverse avec trois baguettes
  (5.4), le découpage (étape 6), la formule et ses gestes (étape 7), le défi sur la
  tablette (étape 8), la trouvaille, la carte souvenir et la porte.
-->
<script>
  let { auRecommencer = null, auQuitter = null } = $props();
</script>

<div class="ecran suite">
  <h2>La suite arrive</h2>
  <p>
    Tu as vu que les deux petits carrés réunis contiennent autant de carreaux que le
    grand, et que cela ne tient que pour un seul angle : l'angle droit.
  </p>
  <p>
    Reste à comprendre pourquoi, à l'écrire en une formule, et à retrouver le nombre que
    le scribe n'a pas gravé. Cette partie de l'épisode n'est pas encore écrite.
  </p>
  <div class="ecran-panneau">
    <p class="fin">Fin de la première partie de l'épisode M1.</p>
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
