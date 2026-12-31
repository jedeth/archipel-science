<!--
  L'ÉTABLI DES MODÈLES : UN RÉGLAGE À BOUTONS
  ===========================================
  Un nom, et une rangée de boutons dont un seul est enfoncé.

      <Choix nom="Le sol" options={[["plat", "est plat"], ["rond", "est rond"]]} valeur="plat" auChoisir={(v) => …} />

  Une option est [valeur, texte], ou [valeur, texte, nom lu par un lecteur d'écran].
-->
<script module>
  let compteur = 0;
</script>

<script>
  let {
    nom,                      // le nom du réglage
    options,                  // [[valeur, texte, nom lu à voix haute ?]]
    valeur,                   // la valeur choisie
    colonnes = options.length, // le nombre de boutons par rangée
    note = null,              // une remarque sous les boutons
    auChoisir,
  } = $props();
  const id = "choix-de-l-etabli-" + ++compteur;
</script>

<div class="reglage">
  <span class="nom" {id}>{nom}</span>
  <div class={"grille c" + colonnes} role="group" aria-labelledby={id}>
    {#each options as [v, texte, lu]}
      <button type="button" class="choix" aria-pressed={v === valeur} aria-label={lu ?? null} onclick={() => auChoisir(v)}>{texte}</button>
    {/each}
  </div>
  {#if note}<p class="petit">{note}</p>{/if}
</div>
