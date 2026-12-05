<!--
  L'ATELIER — LA FIGURE QU'ON MANIPULE
  ====================================
  Un canevas, un moteur physique (matter.js), et le doigt. Le joueur attrape un corps, le
  traîne, le lâche : le corps garde la vitesse du geste, glisse, rebondit sur les bords et
  sur les autres corps, et le téléphone vibre au choc. Vu de dessus : pas de pesanteur ;
  seul le frottement du sol freine.

  CE QUE LA FICHE DÉCIDE (voir atelier.js) : les corps, les cibles, les poussées toutes
  prêtes (bouton « Pousser »), le réglage du sol, la trace, l'objectif.

  L'OBJECTIF : quand il est atteint (le corps visé passe dans la cible, ou s'y arrête),
  auObjectif() est appelée une fois. DefiDuMoule s'en sert pour juger un défi d'atelier.

  POUR LES ESSAIS : l'élément racine écoute l'événement « atelier-reussir » et tient alors
  l'objectif pour atteint ; jouer_moule.py ne sait pas lancer un palet du doigt.

  Utilisation :
    <Atelier figure={…} accent="#1f9d6b" auObjectif={() => …} />
-->
<script>
  import Matter from "matter-js";
  import { couleur, ENCRE, ENCRE_DOUCE, SOMME, SOLS, estDansLaCible, sommeDesPoussees, vitesseDuLancer } from "./atelier.js";

  let {
    figure,                      // la donnée de l'atelier (atelier.js)
    accent = "#1d5fbf",          // la couleur de l'île
    auObjectif = null            // appelée une fois quand l'objectif est atteint
  } = $props();

  const { Engine, Bodies, Body, Composite, Events } = Matter;
  // La figure est lue une fois, à la création : Figure.svelte recrée l'atelier si elle change.
  // svelte-ignore state_referenced_locally
  const [LARGEUR, HAUTEUR] = figure.vue;
  const PAS = 1000 / 60;         // une image du moteur, en millisecondes
  const trace = [];              // les positions du premier corps, tous les dixièmes de seconde

  let canevas = $state();        // l'élément <canvas>
  let racine = $state();         // l'élément racine, pour l'événement des essais
  // svelte-ignore state_referenced_locally
  let reglage = $state(figure.reglages?.[0] ? 0 : null);   // la valeur de réglage choisie (rang)
  let atteint = $state(false);   // l'objectif est-il atteint ?
  // svelte-ignore state_referenced_locally
  let poussePrete = $state((figure.poussees ?? []).length > 0);   // le bouton « Pousser » est-il à prendre ?
  let sommeVisible = $state(false);

  // svelte-ignore state_referenced_locally
  const valeursDuSol = figure.reglages?.[0]?.valeurs ?? SOLS;
  let frottement = $derived(reglage === null ? (figure.sol?.frottement ?? 0.02) : valeursDuSol[reglage].valeur);

  // ---- Le monde ---------------------------------------------------------------------------
  const engine = Engine.create({ gravity: { x: 0, y: 0 } });
  const corps = {};              // id -> corps de matter.js
  function construireLeMonde() {
    Composite.clear(engine.world, false);
    const epaisseur = 40;
    const options = { isStatic: true, restitution: 0.7, friction: 0 };
    Composite.add(engine.world, [
      Bodies.rectangle(LARGEUR / 2, -epaisseur / 2, LARGEUR + 2 * epaisseur, epaisseur, options),
      Bodies.rectangle(LARGEUR / 2, HAUTEUR + epaisseur / 2, LARGEUR + 2 * epaisseur, epaisseur, options),
      Bodies.rectangle(-epaisseur / 2, HAUTEUR / 2, epaisseur, HAUTEUR + 2 * epaisseur, options),
      Bodies.rectangle(LARGEUR + epaisseur / 2, HAUTEUR / 2, epaisseur, HAUTEUR + 2 * epaisseur, options),
    ]);
    for (const c of figure.corps) {
      const commun = { isStatic: c.fixe === true, restitution: 0.75, friction: 0.02, frictionStatic: 0, frictionAir: frottement, label: c.id };
      const corpsMatter = c.forme === "disque"
        ? Bodies.circle(c.x, c.y, c.r, commun)
        : Bodies.rectangle(c.x, c.y, c.largeur, c.hauteur, { ...commun, chamfer: { radius: 3 } });
      if (c.masse !== undefined && c.fixe !== true) Body.setMass(corpsMatter, c.masse);
      corps[c.id] = corpsMatter;
      Composite.add(engine.world, corpsMatter);
    }
    trace.length = 0;
    atteint = false;
    poussePrete = (figure.poussees ?? []).length > 0;
    sommeVisible = false;
  }
  construireLeMonde();

  // Le frottement suit le réglage.
  $effect(() => {
    for (const c of figure.corps) if (corps[c.id] && c.fixe !== true) corps[c.id].frictionAir = frottement;
  });

  // Le choc : une petite vibration, si le téléphone sait le faire.
  Events.on(engine, "collisionStart", (evenement) => {
    for (const paire of evenement.pairs) {
      const a = paire.bodyA.velocity, b = paire.bodyB.velocity;
      const vitesse = Math.hypot(a.x - b.x, a.y - b.y);
      if (vitesse > 1.5) { try { navigator.vibrate?.(vitesse > 6 ? 25 : 10); } catch { /* pas de vibreur */ } }
    }
  });

  // ---- Le doigt ---------------------------------------------------------------------------
  let tenu = null;               // { id, dx, dy, passages } tant qu'un corps est tenu
  function pointDuDoigt(evenement) {
    const boite = canevas.getBoundingClientRect();
    return { x: (evenement.clientX - boite.left) * (LARGEUR / boite.width), y: (evenement.clientY - boite.top) * (HAUTEUR / boite.height), t: performance.now() };
  }
  function attraper(evenement) {
    const p = pointDuDoigt(evenement);
    // Le corps le plus proche sous le doigt (avec une marge, pour les petits disques).
    let choisi = null, plusPres = Infinity;
    for (const c of figure.corps) {
      if (c.fixe) continue;
      const b = corps[c.id];
      const d = Math.hypot(b.position.x - p.x, b.position.y - p.y);
      const rayon = c.forme === "disque" ? c.r : Math.max(c.largeur, c.hauteur) / 2;
      if (d <= rayon + 14 && d < plusPres) { choisi = c.id; plusPres = d; }
    }
    if (choisi === null) return;
    canevas.setPointerCapture(evenement.pointerId);
    const b = corps[choisi];
    Body.setVelocity(b, { x: 0, y: 0 });
    Body.setAngularVelocity(b, 0);
    tenu = { id: choisi, dx: b.position.x - p.x, dy: b.position.y - p.y, passages: [p] };
  }
  function trainer(evenement) {
    if (tenu === null) return;
    const p = pointDuDoigt(evenement);
    const b = corps[tenu.id];
    const x = Math.min(LARGEUR, Math.max(0, p.x + tenu.dx)), y = Math.min(HAUTEUR, Math.max(0, p.y + tenu.dy));
    Body.setPosition(b, { x, y });
    Body.setVelocity(b, { x: 0, y: 0 });
    tenu.passages.push(p);
    if (tenu.passages.length > 12) tenu.passages.shift();
  }
  function lacher() {
    if (tenu === null) return;
    const { vx, vy } = vitesseDuLancer(tenu.passages);     // en pixels par milliseconde
    Body.setVelocity(corps[tenu.id], { x: vx * PAS, y: vy * PAS });   // matter compte en pixels par image
    tenu = null;
  }

  // ---- Les poussées toutes prêtes -----------------------------------------------------
  function pousser() {
    if (!poussePrete) return;
    for (const p of figure.poussees) {
      const b = corps[p.corps];
      Body.setVelocity(b, { x: b.velocity.x + p.dx, y: b.velocity.y + p.dy });
    }
    poussePrete = false;
    sommeVisible = true;
    setTimeout(() => { sommeVisible = false; }, 2500);
  }

  function recommencer() {
    construireLeMonde();
  }

  // ---- La trace et l'objectif ---------------------------------------------------------
  let depuisLaTrace = 0;
  function surveiller(dt) {
    if (figure.trace) {
      depuisLaTrace += dt;
      if (depuisLaTrace >= 100) {
        depuisLaTrace = 0;
        const b = corps[figure.corps[0].id];
        if (Math.hypot(b.velocity.x, b.velocity.y) > 0.05) trace.push({ x: b.position.x, y: b.position.y });
        if (trace.length > 60) trace.shift();
      }
    }
    const objectif = figure.objectif;
    if (objectif && !atteint) {
      const b = corps[objectif.corps];
      const cible = figure.cibles.find((c) => c.id === objectif.cible);
      const dedans = estDansLaCible(b.position, cible);
      const arrete = Math.hypot(b.velocity.x, b.velocity.y) < 0.08;
      if (dedans && (objectif.mode !== "arreter" || arrete)) reussir();
    }
  }
  function reussir() {
    if (atteint) return;
    atteint = true;
    try { navigator.vibrate?.([20, 40, 20]); } catch { /* pas de vibreur */ }
    auObjectif?.();
  }

  // ---- Le dessin --------------------------------------------------------------------------
  function fleche(ctx, x1, y1, x2, y2, teinte, epaisseur = 3, pointilles = false) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    ctx.save();
    ctx.strokeStyle = teinte; ctx.fillStyle = teinte; ctx.lineWidth = epaisseur; ctx.lineCap = "round";
    if (pointilles) ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 11 * Math.cos(angle - 0.45), y2 - 11 * Math.sin(angle - 0.45));
    ctx.lineTo(x2 - 11 * Math.cos(angle + 0.45), y2 - 11 * Math.sin(angle + 0.45));
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function dessiner() {
    // Pour les essais : la position du premier corps, lisible dans la page.
    const premier = corps[figure.corps[0].id];
    racine.dataset.position = Math.round(premier.position.x) + "," + Math.round(premier.position.y);
    const ctx = canevas.getContext("2d");
    const echelle = canevas.width / LARGEUR;
    ctx.setTransform(echelle, 0, 0, echelle, 0, 0);
    ctx.clearRect(0, 0, LARGEUR, HAUTEUR);
    ctx.font = "12px system-ui, sans-serif";
    ctx.textAlign = "center";
    // Les cibles : un cercle en pointillés, plein quand l'objectif est atteint.
    for (const cible of figure.cibles ?? []) {
      ctx.save();
      ctx.beginPath(); ctx.arc(cible.x, cible.y, cible.r, 0, 2 * Math.PI);
      ctx.fillStyle = couleur(cible.classe ?? "jaune", accent);
      ctx.globalAlpha = atteint && figure.objectif?.cible === cible.id ? 0.85 : 0.35;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.setLineDash([5, 4]); ctx.strokeStyle = ENCRE_DOUCE; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();
      if (cible.nom) { ctx.fillStyle = ENCRE_DOUCE; ctx.fillText(cible.nom, cible.x, cible.y + cible.r + 14); }
    }
    // La trace.
    for (const p of trace) { ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, 2 * Math.PI); ctx.fillStyle = "#b9b4a8"; ctx.fill(); }
    // Les corps.
    for (const c of figure.corps) {
      const b = corps[c.id];
      ctx.save();
      ctx.translate(b.position.x, b.position.y);
      ctx.rotate(b.angle);
      ctx.fillStyle = couleur(c.classe ?? (c.fixe ? "gris" : "p"), accent);
      ctx.strokeStyle = ENCRE; ctx.lineWidth = 2;
      ctx.beginPath();
      if (c.forme === "disque") { ctx.arc(0, 0, c.r, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(c.r * 0.6, 0); ctx.lineWidth = 1.5; ctx.strokeStyle = ENCRE_DOUCE; ctx.stroke(); }
      else { ctx.rect(-c.largeur / 2, -c.hauteur / 2, c.largeur, c.hauteur); ctx.fill(); ctx.stroke(); }
      ctx.restore();
      // Le nom du corps s'efface pendant que ses flèches de poussée sont dessinées : elles ont leurs noms.
      const flechesDessus = figure.poussees?.some((p) => p.corps === c.id) && (poussePrete || sommeVisible);
      if (c.nom && !flechesDessus) { ctx.fillStyle = ENCRE; ctx.fillText(c.nom, b.position.x, b.position.y + (c.forme === "disque" ? c.r : c.hauteur / 2) + 15); }
    }
    // Les poussées toutes prêtes : des flèches posées sur le corps, puis leur somme en pointillés.
    if (figure.poussees && (poussePrete || sommeVisible)) {
      const K = 18;    // pixels de flèche par unité de poussée
      for (const p of figure.poussees) {
        const b = corps[p.corps];
        const longueur = Math.hypot(p.dx, p.dy) * K;
        fleche(ctx, b.position.x, b.position.y, b.position.x + p.dx * K, b.position.y + p.dy * K, "#1d5fbf");
        if (p.nom) {
          // Le nom, 16 pixels au-delà de la pointe, dans le prolongement de la flèche.
          const ux = p.dx * K / longueur, uy = p.dy * K / longueur;
          ctx.fillStyle = "#1d5fbf"; ctx.font = "bold 12px system-ui, sans-serif";
          ctx.fillText(p.nom, b.position.x + p.dx * K + ux * 16, b.position.y + p.dy * K + uy * 16 + 4);
          ctx.font = "12px system-ui, sans-serif";
        }
      }
      if (sommeVisible) {
        const b = corps[figure.poussees[0].corps];
        const s = sommeDesPoussees(figure.poussees);
        if (Math.hypot(s.dx, s.dy) > 0.01) fleche(ctx, b.position.x, b.position.y, b.position.x + s.dx * K, b.position.y + s.dy * K, SOMME, 3, true);
      }
    }
    // Le doigt : la vitesse du geste, en flèche, pendant qu'on tient le corps.
    if (tenu !== null) {
      const b = corps[tenu.id];
      const { vx, vy } = vitesseDuLancer(tenu.passages);
      if (Math.hypot(vx, vy) > 0.05) fleche(ctx, b.position.x, b.position.y, b.position.x + vx * 60, b.position.y + vy * 60, "#1d5fbf", 2.5);
    }
  }

  // ---- La boucle --------------------------------------------------------------------------
  $effect(() => {
    if (!canevas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canevas.width = LARGEUR * dpr;
    canevas.height = HAUTEUR * dpr;
    let vivant = true, avant = performance.now(), reste = 0;
    const image = (maintenant) => {
      if (!vivant) return;
      reste += Math.min(100, maintenant - avant);
      avant = maintenant;
      while (reste >= PAS) { Engine.update(engine, PAS); surveiller(PAS); reste -= PAS; }
      dessiner();
      requestAnimationFrame(image);
    };
    requestAnimationFrame(image);
    const essai = () => reussir();
    racine.addEventListener("atelier-reussir", essai);
    return () => { vivant = false; racine?.removeEventListener("atelier-reussir", essai); };
  });
</script>

<div class="atelier" bind:this={racine} data-atelier role="group" aria-label={figure.alt}>
  <!-- Le canevas se manipule au doigt ; sa description est portée par le groupe. -->
  <canvas bind:this={canevas} aria-hidden="true" style:aspect-ratio={LARGEUR + " / " + HAUTEUR} style:max-width={Math.round(LARGEUR * 1.2) + "px"}
          onpointerdown={attraper} onpointermove={trainer} onpointerup={lacher} onpointercancel={lacher}></canvas>
  <div class="commandes">
    {#if figure.reglages?.[0]}
      <div class="reglage" role="group" aria-label={figure.reglages[0].nom}>
        <span class="nom">{figure.reglages[0].nom}</span>
        {#each valeursDuSol as v, rang (v.nom)}
          <button type="button" class:choisi={reglage === rang} aria-pressed={reglage === rang} onclick={() => { reglage = rang; }}>{v.nom}</button>
        {/each}
      </div>
    {/if}
    {#if figure.poussees?.length > 0}
      <button type="button" class="principal" disabled={!poussePrete} onclick={pousser}>Pousser</button>
    {/if}
    <button type="button" class="secondaire" onclick={recommencer}>Recommencer</button>
  </div>
</div>

<style>
  .atelier { width: 100%; display: flex; flex-direction: column; align-items: center; gap: 8px; }
  canvas {
    display: block; width: 100%; height: auto;
    background: #ffffff; border: 1px solid var(--trait); border-radius: 10px;
    touch-action: none;            /* le doigt qui lance le palet ne fait pas défiler la page */
    user-select: none; -webkit-user-select: none;
    cursor: grab;
  }
  .commandes { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 8px; width: 100%; }
  .reglage { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
  .reglage .nom { font-size: 13px; color: var(--encre-douce); margin-right: 4px; }
  .reglage button { padding: 5px 10px; border-radius: 999px; border: 2px solid var(--trait); background: var(--carte); color: var(--encre); font: inherit; font-size: 13px; cursor: pointer; }
  .reglage button.choisi { border-color: var(--action); background: color-mix(in srgb, var(--action) 14%, #ffffff); font-weight: 700; }
  .principal, .secondaire { padding: 7px 16px; border-radius: 999px; font: inherit; font-size: 14px; font-weight: 700; cursor: pointer; }
  .principal { border: 2px solid var(--action); background: var(--action); color: #ffffff; }
  .principal:disabled { opacity: 0.45; cursor: default; }
  .secondaire { border: 2px solid var(--action); background: var(--carte); color: var(--action); }
  button:focus-visible { outline: 3px solid var(--action); outline-offset: 2px; }
</style>
