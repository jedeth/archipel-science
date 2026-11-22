<!--
  COMPOSANT « PAILLASSE 3D » (ligne de l'eau)
  ===========================================
  Décision de Jérôme (20 novembre 2026) : la paillasse est en 3D tout de suite, avec la
  bibliothèque three.js (licence MIT), chargée SEULEMENT quand un épisode de l'eau l'affiche
  (import dynamique : les autres épisodes ne la téléchargent pas).

  Elle DESSINE l'état de lib/paillasse.js et TRANSMET les gestes ; elle ne décide de rien :
    - DÉCROCHER : maintenir le doigt sur une liaison (sa poignée, l'anneau posé à côté de son milieu). Elle résiste (un anneau se remplit, le
      téléphone vibre par petites secousses) ; une liaison double résiste deux fois plus
      longtemps. Lâcher trop tôt : rien ne se passe. « Défaire coûte. »
    - ACCROCHER : toucher une boule, puis une autre. Ça se fait d'un coup, avec un éclair et
      une vibration brève. « Refaire rend. »
    - TOURNER : glisser le doigt sur le fond tourne la paillasse.

  LES BOUTONS SUPERPOSÉS. Chaque atome et chaque liaison a un vrai bouton HTML, placé à
  chaque image sur sa projection à l'écran : le doigt touche un bouton (pas besoin de lancer
  des rayons dans la scène), un lecteur d'écran les lit, et les scripts d'essai les trouvent.

  SANS 3D. Si l'appareil ne sait pas faire de WebGL, la paillasse devient une liste : les
  molécules, leurs atomes et leurs liaisons, en boutons. Les mêmes gestes, sans le dessin.
-->
<script>
  import { onMount, onDestroy } from "svelte";
  import {
    ELEMENTS, morceaux, trousLibres, effortPourDecrocher, positionsDuMorceau, formuleEnTexte, deNom
  } from "../lib/paillasse.js";

  let {
    etat,                         // l'état de la paillasse (lib/paillasse.js)
    peutDecrocher = false,
    peutAccrocher = false,
    montrerOrphelins = false,     // faire luire les boules qui ont un trou libre
    auDecrocher = () => {},       // (idLiaison) => void
    auAccrocher = () => null,     // (idA, idB) => une phrase de refus, ou null
    hauteur = 260
  } = $props();

  let conteneur;
  let toile;
  let sansTroisD = $state(false);
  let pret = $state(false);
  let message = $state("");
  let choisi = $state(null);              // l'atome touché en premier, pour accrocher
  let appui = $state(null);               // { id, debut, duree, progres } : une liaison qu'on tient
  const boutonsAtomes = {};
  const boutonsLiaisons = {};

  let liste = $derived(morceaux(etat));
  const nomDe = (id) => { const a = etat.atomes.find((x) => x.id === id); return a ? ELEMENTS[a.element].nom : ""; };
  const lettreDe = (id) => { const a = etat.atomes.find((x) => x.id === id); return a ? a.element : ""; };

  // ---- La scène three.js ------------------------------------------------------------------
  let THREE = null;
  let rendu = null, scene = null, camera = null, racine = null;
  let demande = null;
  let observateur = null;
  const maillesAtomes = new Map();        // id → { maille, actuelle: Vector3 }
  const maillesLiaisons = new Map();      // id → { cylindres: [Mesh], ordre }
  const eclairs = new Map();              // id de liaison → instant de l'éclair
  let liaisonsConnues = new Set();
  let angleY = 0.35, angleX = -0.25;
  let glisse = null;

  // Où chaque molécule se pose : en rangées, chacune selon sa largeur (un atome seul prend
  // peu de place), dans l'ordre de leurs atomes. Rend aussi la taille de l'ensemble.
  const LARGEUR_MAX = 6.4;
  let encombrement = { largeur: 1, hauteur: 1 };
  function cibles() {
    const c = new Map();
    const rangees = [];
    let rangee = { morceaux: [], largeur: 0 };
    for (const m of liste) {
      const rel = positionsDuMorceau(etat, m);
      const xs = m.ids.map((id) => rel[id][0]);
      const largeur = Math.max(...xs) - Math.min(...xs) + 1.5;
      if (rangee.morceaux.length > 0 && rangee.largeur + largeur > LARGEUR_MAX) { rangees.push(rangee); rangee = { morceaux: [], largeur: 0 }; }
      rangee.morceaux.push({ m, rel, largeur, x0: Math.min(...xs) });
      rangee.largeur += largeur;
    }
    if (rangee.morceaux.length > 0) { rangees.push(rangee); }
    const PAS = 2.4;
    rangees.forEach((rg, j) => {
      let x = -rg.largeur / 2;
      const cy = ((rangees.length - 1) / 2 - j) * PAS;
      for (const { m, rel, largeur, x0 } of rg.morceaux) {
        const dx = x + 0.75 - x0;
        for (const id of m.ids) { c.set(id, [dx + rel[id][0], cy + rel[id][1], rel[id][2]]); }
        x += largeur;
      }
    });
    encombrement = { largeur: Math.max(1, ...rangees.map((rg) => rg.largeur)), hauteur: rangees.length * PAS };
    return c;
  }

  function materiau(couleur) {
    return new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.45, metalness: 0.05 });
  }

  // Met la scène d'accord avec l'état : crée ou retire les boules et les tiges.
  function synchroniser() {
    if (!THREE || !racine) { return; }
    const ids = new Set(etat.atomes.map((a) => a.id));
    for (const [id, o] of maillesAtomes) {
      if (!ids.has(id)) { racine.remove(o.maille); o.maille.geometry.dispose(); o.maille.material.dispose(); maillesAtomes.delete(id); }
    }
    const c = cibles();
    for (const a of etat.atomes) {
      if (!maillesAtomes.has(a.id)) {
        const el = ELEMENTS[a.element];
        const maille = new THREE.Mesh(new THREE.SphereGeometry(el.rayon, 32, 20), materiau(el.couleur));
        const p = c.get(a.id) ?? [0, 0, 0];
        maille.position.set(p[0], p[1], p[2]);
        racine.add(maille);
        maillesAtomes.set(a.id, { maille, element: a.element });
      }
    }
    const idsL = new Set(etat.liaisons.map((l) => l.id));
    for (const [id, o] of maillesLiaisons) {
      if (!idsL.has(id) || o.ordre !== etat.liaisons.find((l) => l.id === id).ordre) {
        for (const cyl of o.cylindres) { racine.remove(cyl); cyl.geometry.dispose(); cyl.material.dispose(); }
        maillesLiaisons.delete(id);
      }
    }
    for (const l of etat.liaisons) {
      if (!maillesLiaisons.has(l.id)) {
        const cylindres = [];
        for (let k = 0; k < l.ordre; k++) {
          const cyl = new THREE.Mesh(new THREE.CylinderGeometry(l.ordre === 1 ? 0.09 : 0.065, l.ordre === 1 ? 0.09 : 0.065, 1, 14), materiau("#9aa3ad"));
          racine.add(cyl);
          cylindres.push(cyl);
        }
        maillesLiaisons.set(l.id, { cylindres, ordre: l.ordre });
      }
      // Une liaison nouvelle (accrochée, pas présente au départ) : un éclair.
      // (clé « id:ordre » : passer de simple à double est aussi un accrochage, avec son éclair)
      if (pret && !liaisonsConnues.has(l.id + ":" + l.ordre)) { eclairs.set(l.id, performance.now()); }
    }
    liaisonsConnues = new Set(etat.liaisons.map((l) => l.id + ":" + l.ordre));
  }

  const HAUT = { x: 0, y: 1, z: 0 };
  function image(maintenant) {
    if (detruit) { return; }
    demande = requestAnimationFrame(image);
    if (!rendu) { return; }
    const c = cibles();
    // Les boules glissent vers leur place : une molécule défaite s'écarte doucement.
    for (const [id, o] of maillesAtomes) {
      const p = c.get(id);
      if (p) { o.maille.position.lerp(new THREE.Vector3(p[0], p[1], p[2]), 0.12); }
      const libre = montrerOrphelins && trousLibres(etat, id) > 0;
      const brille = choisi === id;
      o.maille.material.emissive.set(brille ? "#2f6fd6" : libre ? "#b45309" : "#000000");
      o.maille.material.emissiveIntensity = brille ? 0.6 : libre ? 0.35 + 0.25 * Math.sin(maintenant / 250) : 0;
    }
    // Les tiges suivent leurs deux boules ; une double est faite de deux tiges écartées.
    for (const l of etat.liaisons) {
      const o = maillesLiaisons.get(l.id);
      const A = maillesAtomes.get(l.a), B = maillesAtomes.get(l.b);
      if (!o || !A || !B) { continue; }
      const a = A.maille.position, b = B.maille.position;
      const dir = new THREE.Vector3().subVectors(b, a);
      const longueur = dir.length();
      dir.normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(HAUT.x, HAUT.y, HAUT.z), dir);
      const ecart = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 0, 1));
      if (ecart.lengthSq() < 1e-6) { ecart.set(0, 1, 0); }
      ecart.normalize().multiplyScalar(0.11);
      const debutEclair = eclairs.get(l.id);
      const eclat = debutEclair ? Math.max(0, 1 - (maintenant - debutEclair) / 700) : 0;
      if (debutEclair && eclat === 0) { eclairs.delete(l.id); }
      o.cylindres.forEach((cyl, k) => {
        const decalage = o.ordre === 2 ? (k === 0 ? 1 : -1) : 0;
        cyl.position.copy(a).add(b).multiplyScalar(0.5).addScaledVector(ecart, decalage);
        cyl.scale.set(1, longueur, 1);
        cyl.quaternion.copy(quat);
        const tenue = appui !== null && appui.id === l.id ? appui.progres : 0;
        cyl.material.emissive.set(eclat > 0 ? "#ffd54f" : tenue > 0 ? "#e65100" : "#000000");
        cyl.material.emissiveIntensity = eclat > 0 ? eclat : tenue;
      });
    }
    // La paillasse tourne : le doigt la fait tourner ; seule, elle se balance un peu.
    racine.rotation.y = angleY + (glisse === null ? 0.08 * Math.sin(maintenant / 2200) : 0);
    racine.rotation.x = angleX;
    // La caméra recule pour que tout tienne dans le cadre.
    const t = Math.tan((camera.fov * Math.PI) / 360);
    const distance = Math.max(4.2, (encombrement.largeur / 2 + 0.6) / t / camera.aspect, (encombrement.hauteur / 2 + 0.6) / t);
    camera.position.z += (distance - camera.position.z) * 0.1;
    rendu.render(scene, camera);
    placerLesBoutons();
    // L'effort de la liaison qu'on tient.
    if (appui !== null) {
      const progres = Math.min(1, (maintenant - appui.debut) / 1000 / appui.duree);
      appui = { ...appui, progres };
      if (progres >= 1) {
        const id = appui.id;
        appui = null;
        try { navigator.vibrate?.(40); } catch (e) { /* pas de vibration ici */ }
        auDecrocher(id);
      }
    }
  }

  // Place chaque bouton sur la projection de son atome, ou du milieu de sa liaison.
  const v = { x: 0, y: 0, z: 0 };
  function projeter(position) {
    const p = position.clone();
    racine.localToWorld(p);
    p.project(camera);
    const r = toile.getBoundingClientRect();
    return { x: (p.x * 0.5 + 0.5) * r.width, y: (-p.y * 0.5 + 0.5) * r.height };
  }
  function placerLesBoutons() {
    for (const [id, o] of maillesAtomes) {
      const b = boutonsAtomes[id];
      if (b) { const p = projeter(o.maille.position); b.style.transform = "translate(" + (p.x - 17) + "px, " + (p.y - 17) + "px)"; }
    }
    for (const l of etat.liaisons) {
      const b = boutonsLiaisons[l.id];
      const A = maillesAtomes.get(l.a), B = maillesAtomes.get(l.b);
      if (b && A && B) {
        // La poignée est posée à côté du milieu de la liaison, perpendiculairement, pour ne pas
        // se cacher sous les boules quand la scène recule (relecture du 20/11).
        const pa = projeter(A.maille.position), pb = projeter(B.maille.position);
        const dx = pb.x - pa.x, dy = pb.y - pa.y;
        const d = Math.hypot(dx, dy) || 1;
        const x = (pa.x + pb.x) / 2 - (dy / d) * 18, y = (pa.y + pb.y) / 2 + (dx / d) * 18;
        b.style.transform = "translate(" + (x - 15) + "px, " + (y - 15) + "px)";
      }
    }
  }

  function redimensionner() {
    if (!rendu || !conteneur) { return; }
    const largeur = conteneur.clientWidth;
    rendu.setSize(largeur, hauteur, false);
    camera.aspect = largeur / hauteur;
    camera.updateProjectionMatrix();
  }

  let detruit = false;
  let chargementRate = $state(false);
  onMount(async () => {
    try {
      try { THREE = await import("three"); } catch (e) { chargementRate = true; throw e; }
      // Le composant a pu disparaître pendant le chargement : alors, ne rien créer.
      if (detruit) { return; }
      rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: true, alpha: true });
      rendu.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
      camera.position.set(0, 0, 7);
      scene.add(new THREE.AmbientLight("#ffffff", 0.7));
      const soleil = new THREE.DirectionalLight("#ffffff", 1.6);
      soleil.position.set(3, 5, 6);
      scene.add(soleil);
      racine = new THREE.Group();
      scene.add(racine);
      redimensionner();
      observateur = new ResizeObserver(redimensionner);
      observateur.observe(conteneur);
      synchroniser();
      liaisonsConnues = new Set(etat.liaisons.map((l) => l.id + ":" + l.ordre));
      pret = true;
      demande = requestAnimationFrame(image);
    } catch (e) {
      // On le note dans la console, pour savoir pourquoi (appareil sans WebGL, ou erreur).
      console.warn("Paillasse sans 3D :", e);
      sansTroisD = true;
      pret = true;
    }
  });

  // Un atome choisi qui disparaît, ou des accrochages qui ne sont plus permis : on oublie le choix.
  $effect(() => {
    if (choisi !== null && (!peutAccrocher || !etat.atomes.some((a) => a.id === choisi))) { choisi = null; }
  });

  // Chaque fois que l'état change, la scène suit.
  $effect(() => {
    etat;
    synchroniser();
  });

  onDestroy(() => {
    detruit = true;
    if (demande !== null) { cancelAnimationFrame(demande); }
    if (observateur) { observateur.disconnect(); }
    for (const o of maillesAtomes.values()) { o.maille.geometry.dispose(); o.maille.material.dispose(); }
    for (const o of maillesLiaisons.values()) { for (const c of o.cylindres) { c.geometry.dispose(); c.material.dispose(); } }
    // Rendre le contexte WebGL tout de suite : les téléphones en limitent le nombre.
    if (rendu) { rendu.dispose(); rendu.forceContextLoss(); }
  });

  // ---- Les gestes ---------------------------------------------------------------------------
  function tenirLiaison(l) {
    if (!peutDecrocher) { return; }
    message = "";
    appui = { id: l.id, debut: performance.now(), duree: effortPourDecrocher(l), progres: 0 };
    // Des petites secousses pendant l'effort.
    try { navigator.vibrate?.(Array.from({ length: Math.round((2 * effortPourDecrocher(l)) / 0.15) }, (_, i) => (i % 2 === 0 ? 30 : 120))); } catch (e) { /* rien */ }
  }
  function lacherLiaison() {
    if (appui !== null) {
      appui = null;
      try { navigator.vibrate?.(0); } catch (e) { /* rien */ }
      message = "Tiens plus longtemps : la liaison résiste.";
    }
  }
  function toucherAtome(id) {
    if (!peutAccrocher) { return; }
    if (choisi === null) {
      if (trousLibres(etat, id) < 1) { message = "Cette boule n'a plus de trou libre : tous ses trous tiennent déjà un voisin."; return; }
      choisi = id;
      message = "Touche une autre boule pour l'accrocher.";
      return;
    }
    if (choisi === id) { choisi = null; message = ""; return; }
    const refus = auAccrocher(choisi, id);
    if (refus) { message = refus; } else {
      message = "";
      try { navigator.vibrate?.(15); } catch (e) { /* rien */ }
    }
    choisi = null;
  }

  // Tourner la paillasse en glissant sur le fond.
  function glisserDebut(e) { glisse = { x: e.clientX, y: e.clientY, ay: angleY, ax: angleX }; }
  function glisserSuite(e) {
    if (glisse === null) { return; }
    // Seulement autour de l'axe vertical : le glissé vertical reste au défilement de la page.
    angleY = glisse.ay + (e.clientX - glisse.x) / 90;
  }
  function glisserFin() { glisse = null; }
</script>

<div class="paillasse" bind:this={conteneur} style={"--hauteur: " + hauteur + "px"}>
  {#if !sansTroisD}
    <canvas bind:this={toile} class="toile" style={"height: " + hauteur + "px"}
            aria-label="La paillasse en trois dimensions : glisse le doigt sur le fond pour la tourner"
            onpointerdown={glisserDebut} onpointermove={glisserSuite} onpointerup={glisserFin} onpointerleave={glisserFin}></canvas>
    {#if pret}
      <div class="calque">
        {#if peutDecrocher}
          {#each etat.liaisons as l (l.id)}
            <button bind:this={boutonsLiaisons[l.id]} class="liaison"
                    style={"--progres: " + (appui !== null && appui.id === l.id ? appui.progres : 0)}
                    aria-label={"Liaison " + (l.ordre === 2 ? "double " : "") + lettreDe(l.a) + "–" + lettreDe(l.b) + " : maintiens le doigt pour la décrocher"}
                    onpointerdown={(e) => { e.preventDefault(); try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* rien */ } tenirLiaison(l); }}
                    onpointerup={lacherLiaison} onpointercancel={lacherLiaison}
                    oncontextmenu={(e) => e.preventDefault()}
                    onkeydown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); auDecrocher(l.id); } }}></button>
          {/each}
        {/if}
        <!-- Les boules après les poignées : posées au-dessus, elles restent faciles à toucher. -->
        {#each etat.atomes as a (a.id)}
          <button bind:this={boutonsAtomes[a.id]} class="atome" class:choisi={choisi === a.id} class:inerte={!peutAccrocher}
                  aria-label={"Atome " + deNom(nomDe(a.id)) + (trousLibres(etat, a.id) > 0 ? ", " + trousLibres(etat, a.id) + (trousLibres(etat, a.id) > 1 ? " trous libres" : " trou libre") : "")}
                  tabindex={peutAccrocher ? 0 : -1} aria-disabled={!peutAccrocher}
                  onclick={() => toucherAtome(a.id)}><span class="lettre" class:sombre={a.element === "H"}>{a.element}</span></button>
        {/each}
      </div>
    {/if}
  {:else}
    <!-- Sans 3D : la même paillasse, en liste. -->
    <p class="ecran-note">{chargementRate ? "La 3D n'a pas pu se charger (connexion ?)" : "Ton appareil n'affiche pas la 3D"} : voici la paillasse en liste.</p>
    <ul class="liste">
      {#each liste as m (m.ids.join("-"))}
        <li>
          <strong>{formuleEnTexte(m.formule)}</strong>{m.complet ? "" : " (des trous libres)"} :
          {#each m.ids as id (id)}
            <button class="bouton-secondaire petit" class:choisi={choisi === id} class:libre={montrerOrphelins && trousLibres(etat, id) > 0} disabled={!peutAccrocher} onclick={() => toucherAtome(id)}>{lettreDe(id)}{montrerOrphelins && trousLibres(etat, id) > 0 ? " (trou libre)" : ""}</button>
          {/each}
          {#if peutDecrocher}
            {#each etat.liaisons.filter((l) => m.ids.includes(l.a)) as l (l.id)}
              <button class="bouton-secondaire petit" onclick={() => auDecrocher(l.id)}>décrocher {lettreDe(l.a)}{l.ordre === 2 ? "=" : "–"}{lettreDe(l.b)}</button>
            {/each}
          {/if}
        </li>
      {/each}
    </ul>
  {/if}
  {#if message !== ""}<p class="message" aria-live="polite">{message}</p>{/if}
</div>

<style>
  .paillasse { position: relative; width: 100%; }
  .toile { display: block; width: 100%; border-radius: 12px; background: radial-gradient(circle at 50% 40%, #ffffff, #e9e4d8); touch-action: pan-y; }
  .calque { position: absolute; left: 0; top: 0; width: 100%; height: var(--hauteur); pointer-events: none; overflow: hidden; }
  .atome, .liaison { position: absolute; left: 0; top: 0; pointer-events: auto; border: none; padding: 0; background: transparent; touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
  .atome { width: 34px; height: 34px; border-radius: 50%; }
  .atome.inerte { pointer-events: none; }
  .atome.choisi { outline: 3px solid #2f6fd6; outline-offset: -2px; }
  .lettre { font-size: 13px; font-weight: 700; color: #ffffff; text-shadow: 0 0 2px #000000; }
  .lettre.sombre { color: #1f2430; text-shadow: none; }
  .liaison {
    width: 30px; height: 30px; border-radius: 50%;
    background: conic-gradient(#e65100 calc(var(--progres) * 360deg), rgba(29, 95, 191, 0.18) 0);
    -webkit-mask: radial-gradient(circle, transparent 7px, #000 8px);
    mask: radial-gradient(circle, transparent 7px, #000 8px);
  }
  .liste { margin: 4px 0; padding-left: 16px; font-size: 14px; }
  .liste li { margin-bottom: 6px; }
  .petit { min-height: 32px; padding: 2px 10px; margin: 2px; font-size: 13px; }
  .petit.choisi { outline: 3px solid #2f6fd6; }
  .petit.libre { border-color: #b45309; color: #b45309; }
  .message { margin: 6px 0 0 0; font-size: 13px; text-align: center; color: var(--encre-douce); }
</style>
