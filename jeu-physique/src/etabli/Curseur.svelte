<!--
  L'ÉTABLI DES MODÈLES : UN CURSEUR, AVEC « − » ET « + »
  ======================================================
  Un réglage continu : son nom, sa valeur dite avec son unité, un curseur, et deux boutons pour
  avancer d'un cran.

      <Curseur nom="Vitesse du tir :" dite="1,0 km/s" min={0.2} max={11.5} pas={0.1} valeur={1}
               moins="Tirer moins fort, de 0,1 km/s" plus="Tirer plus fort, de 0,1 km/s" auRegler={(v) => …} />

  Le doigt envoie beaucoup d'événements en glissant : on n'en garde qu'un par image.
-->
<script module>
  let compteur = 0;
</script>

<script>
  import { onDestroy } from "svelte";

  let {
    nom,          // le nom du réglage
    dite,         // la valeur, écrite avec son unité
    min, max, pas, // les bornes et le cran, dans l'unité du curseur
    valeur,       // la valeur, dans l'unité du curseur
    moins, plus,  // ce que disent les deux boutons à un lecteur d'écran
    gras = true,  // le nom en gras (comme un réglage) ou non (un réglage dans un autre)
    auRegler,     // reçoit la nouvelle valeur, déjà arrondie au cran et gardée dans les bornes
  } = $props();
  const id = "curseur-de-l-etabli-" + ++compteur;

  const borner = (v) => { const crans = Math.round((Math.max(min, Math.min(max, v)) - min) / pas); return Math.round((min + crans * pas) * 1e6) / 1e6; };
  let enAttente = null, image = null;
  function glisser(evenement) {
    const v = borner(Number(evenement.target.value));
    if (enAttente === null) image = requestAnimationFrame(() => { const w = enAttente; enAttente = null; auRegler(w); });
    enAttente = v;
  }
  onDestroy(() => { if (image !== null) cancelAnimationFrame(image); });
</script>

<div class="reglage">
  <label class={gras ? "nom" : "simple"} for={id}>{nom} <output for={id}>{dite}</output></label>
  <div class="curseur">
    <button type="button" class="choix" aria-label={moins} disabled={valeur <= min} onclick={() => auRegler(borner(valeur - pas))}>−</button>
    <input type="range" {id} {min} {max} step={pas} value={valeur} oninput={glisser} />
    <button type="button" class="choix" aria-label={plus} disabled={valeur >= max} onclick={() => auRegler(borner(valeur + pas))}>+</button>
  </div>
</div>

<style>
  .simple { display: block; margin-top: 8px; }
  .curseur { display: grid; grid-template-columns: 44px 1fr 44px; gap: 8px; align-items: center; margin-top: 6px; }
  .curseur input { width: 100%; min-height: 44px; margin: 0; accent-color: var(--action); }
  .curseur button { padding: 0; font-size: 1.3rem; font-weight: 600; }
</style>
