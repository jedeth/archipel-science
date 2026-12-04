<!--
  ÎLE « LES PARTS DU GÂTEAU » — COMPOSANT « COUPE »
  =================================================
  Le coupe-gâteau : deux boutons, « − » et « + », pour choisir en combien de parts égales on
  coupe. Il sert aussi à choisir un nombre de groupes (étape 5).

  Utilisation :
    <Coupe bind:nombre={parts} />
    <Coupe bind:nombre={groupes} max={6} quoi="groupes" />
-->
<script>
  let {
    nombre = $bindable(2),   // le nombre choisi
    min = 2,
    max = 12,
    quoi = "parts",          // le mot écrit après le nombre : « 6 parts », « 3 groupes »
    bloque = false           // true : les deux boutons sont éteints
  } = $props();
</script>

<div class="coupe" role="group" aria-label={"Nombre de " + quoi}>
  <button class="bouton-secondaire rond" aria-label="Un de moins" disabled={bloque || nombre <= min}
          onclick={() => { nombre -= 1; }}>−</button>
  <span class="nombre" aria-live="polite"><strong>{nombre}</strong> {quoi}</span>
  <button class="bouton-secondaire rond" aria-label="Un de plus" disabled={bloque || nombre >= max}
          onclick={() => { nombre += 1; }}>+</button>
</div>

<style>
  .coupe { display: flex; align-items: center; justify-content: center; gap: 14px; margin: 6px 0; }
  .rond { width: 48px; padding: 0; font-size: 24px; line-height: 1; }
  .rond:disabled { opacity: 0.35; }
  .nombre { min-width: 6.5em; text-align: center; font-size: 17px; }
  .nombre strong { font-size: 22px; }
</style>
