<!--
  LA VIRGULE QUI GLISSE
  =====================
  23 décembre 2026 (l'entraînement de 4e, lot 1 : PROCHAINE-TRANCHE.md partie B). La figure de
  « pui-sci-ecrire » : le nombre de l'énoncé est écrit en grands chiffres ; l'élève tire la virgule du
  doigt (ou de la souris), ou la pousse avec les flèches du clavier, et un petit arc marque chaque rang
  franchi depuis sa place de départ. ELLE N'ÉCRIT PAS L'EXPOSANT : l'élève compte les arcs et choisit le
  signe lui-même (vers la gauche, le nombre devient plus petit, l'exposant monte ; vers la droite, il
  baisse). Elle ne juge rien : c'est une aide, la réponse se tape dans les cases.
  Elle reprend l'idée du mode « valise » de l'atelier des puissances (../ateliers/mondes/puissances.js),
  sans moteur ni canevas : des boîtes HTML, qu'un lecteur d'écran lit (la virgule est un curseur, un
  « slider », dont la valeur dit où elle est et de combien de rangs elle a glissé).

      <VirguleQuiGlisse ecrit="45000" />      <VirguleQuiGlisse ecrit="0,0073" />

  Réutilisable : tout nombre écrit en chiffres, avec ou sans virgule (une espace de milliers est ignorée).
-->
<script>
  // ecrit : le nombre, tel qu'on l'écrit (« 45000 », « 45 000 », « 0,45 »).
  let { ecrit } = $props();

  // Les chiffres, et la place de la virgule de départ : le nombre de chiffres avant elle (à la fin pour
  // un entier). La virgule peut aller entre deux chiffres, ou après le dernier ; pas avant le premier.
  // svelte-ignore state_referenced_locally
  const nettoye = String(ecrit).replace(/[\s  ]/g, "");
  // svelte-ignore state_referenced_locally
  const [avant, apres = ""] = nettoye.split(",");
  const chiffres = (avant + apres).split("");
  const depart = avant.length;
  let place = $state(depart);
  let boite = $state();
  let glisse = false;

  // Les rangs franchis depuis le départ, et le sens (« gauche » : le nombre devient plus petit).
  let rangs = $derived(Math.abs(place - depart));
  let sens = $derived(place < depart ? "gauche" : place > depart ? "droite" : null);
  // Les arcs : un par rang franchi, entre la place i et la place i + 1 (en largeurs de chiffre).
  let arcs = $derived(Array.from({ length: rangs }, (_, k) => Math.min(place, depart) + k));
  // Un chiffre est « de remplissage » (gris) s'il est un zéro devant le premier chiffre non nul, ou un zéro
  // après le dernier, de l'autre côté de la virgule : il ne compte pas dans l'écriture scientifique.
  const premier = chiffres.findIndex((c) => c !== "0");
  const dernier = chiffres.length - 1 - [...chiffres].reverse().findIndex((c) => c !== "0");
  const remplissage = (i) => (i < premier && i < place) || (i > dernier && i >= place);

  const bornee = (p) => Math.min(chiffres.length, Math.max(1, p));
  function poser(p) { place = bornee(p); }

  // Au doigt : la place la plus proche du doigt, d'après la largeur d'un chiffre.
  function placeSous(e) {
    const r = boite.getBoundingClientRect();
    return Math.round(((e.clientX - r.left) / r.width) * chiffres.length);
  }
  function bas(e) { glisse = true; boite.setPointerCapture?.(e.pointerId); poser(placeSous(e)); }
  function bouge(e) { if (glisse) poser(placeSous(e)); }
  function haut() { glisse = false; }
  function clavier(e) {
    if (e.key === "ArrowLeft") poser(place - 1);
    else if (e.key === "ArrowRight") poser(place + 1);
    else if (e.key === "Home") poser(1);
    else if (e.key === "End") poser(chiffres.length);
    else return;
    e.preventDefault();
  }
  // Ce que lit un lecteur d'écran : les chiffres avec la virgule, et le chemin parcouru.
  let lecture = $derived(`${chiffres.slice(0, place).join("")}${place < chiffres.length ? "," + chiffres.slice(place).join("") : ""} : ${rangs === 0 ? "la virgule n'a pas bougé" : `${rangs} rang${rangs > 1 ? "s" : ""} vers la ${sens}`}`);
</script>

<div class="virgule-qui-glisse" data-virgule-qui-glisse data-place={place} data-rangs={rangs} data-sens={sens ?? ""}>
  <p class="aide">Tire la virgule (ou pousse-la avec les flèches) : chaque arc est un rang franchi.</p>
  <div class="nombre" style:--n={chiffres.length}>
    <!-- Les arcs, au-dessus des chiffres : un par rang franchi. -->
    <svg class="arcs" viewBox={`0 0 ${chiffres.length * 10} 10`} preserveAspectRatio="none" aria-hidden="true">
      {#each arcs as i (i)}
        <path d={`M ${i * 10} 9 Q ${i * 10 + 5} -3 ${i * 10 + 10} 9`} />
      {/each}
    </svg>
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div class="chiffres" bind:this={boite} onpointerdown={bas} onpointermove={bouge} onpointerup={haut} onpointercancel={haut}>
      {#each chiffres as c, i (i)}
        <span class="chiffre" class:remplissage={remplissage(i)}>{c}</span>
      {/each}
      <span class="virgule" role="slider" tabindex="0" aria-label="La virgule" aria-valuemin="1" aria-valuemax={chiffres.length} aria-valuenow={place} aria-valuetext={lecture}
            onkeydown={clavier} style:left={`calc(${place} * 100% / var(--n))`}>,</span>
    </div>
  </div>
</div>

<style>
  .virgule-qui-glisse { display: grid; gap: 6px; justify-items: center; padding: 10px 8px; border: 1px solid var(--trait); border-radius: 12px; background: var(--carte); }
  .aide { margin: 0; font-size: 13px; color: var(--encre-douce); text-align: center; }
  .nombre { position: relative; width: min(100%, calc(var(--n) * 38px)); padding-top: 22px; }
  .arcs { position: absolute; top: 0; left: 0; width: 100%; height: 22px; overflow: visible; }
  .arcs path { fill: none; stroke: var(--action); stroke-width: 1.6; vector-effect: non-scaling-stroke; }
  .chiffres { position: relative; display: grid; grid-template-columns: repeat(var(--n), 1fr); touch-action: none; user-select: none; -webkit-user-select: none; cursor: ew-resize; }
  .chiffre { display: grid; place-items: center; height: 52px; font-size: 34px; font-weight: 700; font-variant-numeric: tabular-nums; color: var(--encre); }
  .chiffre.remplissage { color: var(--encre-douce); opacity: 0.55; }
  .virgule { position: absolute; top: 6px; transform: translateX(-50%); display: grid; place-items: center; width: 28px; height: 52px; border-radius: 10px; font-size: 40px; font-weight: 800; line-height: 1; color: #c0392b; background: color-mix(in srgb, #c0392b 10%, transparent); cursor: grab; }
  .virgule:focus-visible { outline: 3px solid var(--action); outline-offset: 2px; }
</style>
