<!--
  LA SALLE D'ARCADE : LA PARTIE À L'ÉCRAN (les astéroïdes)
  ========================================================
  V2-E·b·1 (23 décembre 2026). La seule couche de l'arcade qui touche l'écran : elle anime ce que
  décident les règles (arcade.js), comme la scène d'olympiade/client/js/asteroides.js, dont elle reprend
  les réglages vus aux captures de l'appli (les couloirs, les hauteurs de départ, les tirs effacés avec
  leur vague, la cadence du vaisseau).

      <Asteroides gabarits={…} record={120} auFin={(partie) => …} />

  Les astéroïdes sont des BOUTONS (on les touche du doigt, un lecteur d'écran les lit) posés dans le ciel
  par « transform ». Un astéroïde manqué repasse d'en haut, sans pénalité. Après deux exercices résolus,
  le vaisseau arrive : on le glisse dans la bande du bas (doigt, souris, flèches) et on tire (toucher le
  ciel, le bouton « Feu », la barre d'espace). L'onglet caché suspend la partie.
  À la fin (trois pièges), auFin reçoit la partie ; c'est l'écran de la salle qui note le record. Rien ici
  ne lit ni n'écrit la progression.
-->
<script>
  import { onMount } from "svelte";
  import Formule from "../composants/Formule.svelte";
  import {
    REGLAGES, tirerUneManche, creerPartie, vitesse, modeDeJeu, attraper, texteDUnTerme, enonceDuCiel,
    objetDesCoordonnees, tirTouche, atteignable, bornerVaisseau, HAUTEUR_CIEL, BANDE_VAISSEAU,
  } from "./arcade.js";
  import { creerHasard } from "../olympiade/hasard.js";

  // gabarits : ceux de la salle (gabaritsDeLArcade) ; record : le meilleur score d'avant ;
  // auFin(partie) : appelée une fois, à la fin ; graine : pour les bancs (un tirage qui se rejoue).
  let { gabarits, record = 0, auFin, graine = null } = $props();

  const hasard = creerHasard(graine ?? Math.floor(Math.random() * 4294967295));
  const reduit = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

  let partie = $state(creerPartie());
  let manche = $state(null);
  let trou = $state(0);                  // le trou à remplir
  let asteroides = $state([]);           // [{ id, coef, texte, x, y, etat: "libre" | "attrape" | "piege" }]
  let tirs = $state([]);                 // [{ id, x, y }]
  let vaisseau = $state(null);           // { x } quand le vaisseau est arrivé, sinon null
  let message = $state({ texte: "Touche le bon morceau pour chaque trou, dans l’ordre.", sorte: "" });
  let largeur = $state(340);             // la largeur du ciel (bind:clientWidth)
  let ciel;                              // l'élément du ciel
  let termine = false, suspendu = false;
  let anime = null, precedent = 0, dernierTir = 0, glisse = false, compteur = 0;

  let enonce = $derived(manche ? enonceDuCiel(manche.enonce) : { texte: "", nom: null });
  // Une manche de coordonnées (les vecteurs, 23/12/2026) : ce dont on demande les coordonnées, « AB ».
  let objet = $derived(manche?.forme === "couple" ? objetDesCoordonnees(manche.enonce) : null);
  const NOM_DE_LA_COORDONNEE = { x: "l’abscisse", y: "l’ordonnée" };

  // L'énoncé et les messages : du texte avec des bouts de LaTeX entre « $ ».
  function morceaux(texte) {
    return String(texte ?? "").split("$").map((m, i) => ({ latex: i % 2 === 1, texte: m })).filter((m) => m.texte !== "");
  }

  // Lâche les astéroïdes du trou en cours, en haut du ciel, un couloir chacun, à des hauteurs tirées.
  function lacher() {
    tirs = [];   // les tirs encore en vol visaient l'ancienne vague (relecture du 16/11)
    const choix = manche.trous[trou].choix;
    const couloir = largeur / choix.length;
    asteroides = choix.map((c, i) => ({ id: ++compteur, coef: c.coef, texte: texteDUnTerme(c), x: couloir * i + couloir / 2, y: hasard.entier(0, 110), etat: "libre" }));
  }

  function nouvelleQuestion() {
    manche = tirerUneManche(gabarits, hasard, manche);
    trou = 0;
    lacher();
  }

  function dire(texte, sorte) { message = { texte, sorte }; }

  function arriverVaisseau() {
    vaisseau = { x: largeur / 2 };
    dire("Le vaisseau arrive ! Glisse-le en bas du ciel et tire sur le bon morceau.", "juste");
  }

  // L'élève prend un astéroïde (du doigt, ou d'un tir).
  function toucher(a) {
    if (termine || suspendu || a.etat !== "libre") return;
    const r = attraper(partie, manche, trou, a.coef);
    if (r.juste) {
      a.etat = "attrape";
      if (r.questionFinie) {
        dire(`Bravo ! Niveau ${partie.niveau}.`, "juste");
        nouvelleQuestion();
        if (!vaisseau && modeDeJeu(partie) === "vaisseau") arriverVaisseau();
        return;
      }
      trou += 1;
      const suivante = manche.trous[trou].juste.coordonnee;
      dire(suivante ? `Oui ! Maintenant ${NOM_DE_LA_COORDONNEE[suivante]}, ${suivante}.` : "Oui !", "juste");
      lacher();
    } else {
      a.etat = "piege";
      dire(r.message ?? "Ce n’est pas ce morceau-là.", "faux");
      if (partie.fini) finir();
    }
  }

  // Un tir part du nez du vaisseau, si la cadence le permet et s'il n'y en a pas trop en vol.
  function tirer() {
    if (!vaisseau || termine || suspendu) return;
    const maintenant = performance.now();
    if (maintenant - dernierTir < REGLAGES.CADENCE_MS || tirs.length >= REGLAGES.TIRS_MAX) return;
    dernierTir = maintenant;
    tirs = [...tirs, { id: ++compteur, x: vaisseau.x, y: HAUTEUR_CIEL - 56 }];
  }

  function deplacer(x) {
    if (vaisseau) vaisseau.x = bornerVaisseau(x, largeur);
  }

  // Une image de l'animation : les astéroïdes descendent (un manqué repasse d'en haut), les tirs montent.
  function image(maintenant) {
    if (termine || suspendu) return;
    const dt = precedent ? Math.min(0.1, (maintenant - precedent) / 1000) : 0; // pas de saut après une pause
    precedent = maintenant;
    const v = vitesse(partie) * (reduit ? 0.6 : 1);
    for (const a of asteroides) {
      a.y += v * dt;
      if (a.y > HAUTEUR_CIEL) a.y = -50 - hasard.entier(0, 80);
    }
    for (const t of [...tirs]) {
      if (!tirs.includes(t)) continue;   // effacé pendant cette image par une nouvelle vague
      t.y -= REGLAGES.VITESSE_TIR * dt;
      const cible = asteroides.find((a) => a.etat === "libre" && atteignable(a) && tirTouche(t, a));
      if (cible || t.y < -20) tirs = tirs.filter((x) => x !== t);
      if (cible) {
        toucher(cible);
        if (termine) return;
      }
    }
    anime = requestAnimationFrame(image);
  }

  // La fin : on arrête l'animation et on rend la main, une seule fois.
  function finir() {
    if (termine) return;
    termine = true;
    if (anime !== null) cancelAnimationFrame(anime);
    auFin?.($state.snapshot(partie));
  }

  function suspendre() {
    if (termine || suspendu) return;
    suspendu = true;
    if (anime !== null) cancelAnimationFrame(anime);
  }
  function reprendre() {
    if (termine || !suspendu) return;
    suspendu = false;
    precedent = 0;
    anime = requestAnimationFrame(image);
  }

  // ---- Les commandes du vaisseau : glisser dans la bande du bas, tirer ailleurs dans le ciel ----
  const xDans = (e) => e.clientX - ciel.getBoundingClientRect().left;
  const yDans = (e) => e.clientY - ciel.getBoundingClientRect().top;
  function pointeurBas(e) {
    if (!vaisseau) return;
    if (yDans(e) > HAUTEUR_CIEL - BANDE_VAISSEAU) {
      glisse = true;
      ciel.setPointerCapture?.(e.pointerId);
      deplacer(xDans(e));
    } else tirer();
  }
  function clavier(e) {
    if (!vaisseau) return;
    if (e.key === "ArrowLeft") deplacer(vaisseau.x - 24);
    else if (e.key === "ArrowRight") deplacer(vaisseau.x + 24);
    else if (e.key === " " || e.key === "ArrowUp") tirer();
    else return;
    e.preventDefault(); // la page ne défile pas
  }

  onMount(() => {
    nouvelleQuestion();
    anime = requestAnimationFrame(image);
    const visibilite = () => (document.hidden ? suspendre() : reprendre());
    document.addEventListener("visibilitychange", visibilite);
    document.addEventListener("keydown", clavier);
    return () => {
      termine = true;
      if (anime !== null) cancelAnimationFrame(anime);
      document.removeEventListener("visibilitychange", visibilite);
      document.removeEventListener("keydown", clavier);
    };
  });
</script>

<div class="partie" data-arcade-partie data-trou={trou} data-vies={partie.vies}>
  <div class="tableau">
    <span class="score" data-arcade-score>Score : {partie.score}</span>
    <span class="vies" aria-label={`${partie.vies} vie${partie.vies > 1 ? "s" : ""}`}>{"♥".repeat(partie.vies)}{"♡".repeat(Math.max(0, REGLAGES.VIES - partie.vies))}</span>
    <span class="record">{record ? `Record : ${record}` : ""}</span>
  </div>

  {#if manche}
    <p class="enonce" data-arcade-enonce>
      {#each morceaux(enonce.texte) as m, i (i)}{#if m.latex}<Formule latex={m.texte} />{:else}{m.texte}{/if}{/each}
    </p>
    <!-- La réponse en construction : les trous remplis, le trou en cours souligné. -->
    <p class="reponse" data-arcade-reponse data-forme={manche.forme}>
      {#if manche.forme === "couple"}
        <!-- Des coordonnées, « AB(□ ; □) » : chaque trou dit sa place (x, puis y), pas deux nombres anonymes. -->
        {#if objet}<span class="nom"><Formule latex={objet} /></span>{/if}
        <span class="parenthese">(</span>
        {#each manche.trous as t, i (i)}
          {#if i > 0}<span class="parenthese">;</span>{/if}
          {#if i < trou}<span class="rempli" data-coordonnee={t.juste.coordonnee}>{texteDUnTerme(t.juste)}</span>
          {:else}<span class="trou coordonnee" class:actif={i === trou} data-coordonnee={t.juste.coordonnee} aria-label={`${NOM_DE_LA_COORDONNEE[t.juste.coordonnee]}, à trouver`}>□<small aria-hidden="true">{t.juste.coordonnee}</small></span>{/if}
        {/each}
        <span class="parenthese">)</span>
      {:else}
        {#if enonce.nom}<span class="nom">{enonce.nom} =</span>{/if}
        {#each manche.trous as t, i (i)}
          {#if i < trou}<span class="rempli">{texteDUnTerme(t.juste, i === 0)}</span>
          {:else}<span class="trou" class:actif={i === trou}>□</span>{/if}
        {/each}
      {/if}
    </p>
  {/if}

  <!-- Le ciel. Hors du second palier, toucher le ciel ne fait rien ; on touche les astéroïdes. -->
  <div class="ciel" class:mode-vaisseau={vaisseau !== null} bind:this={ciel} bind:clientWidth={largeur} style:height={HAUTEUR_CIEL + "px"}
       onpointerdown={pointeurBas} onpointermove={(e) => { if (glisse) deplacer(xDans(e)); }} onpointerup={() => (glisse = false)} onpointercancel={() => (glisse = false)}
       role="presentation">
    {#each asteroides as a (a.id)}
      <!-- Au second palier, on ne touche plus du doigt : on tire (le clic est ignoré). -->
      <button type="button" class="asteroide" class:attrape={a.etat === "attrape"} class:piege={a.etat === "piege"} disabled={a.etat === "piege"}
              data-coef={a.coef} style:transform={`translate(${Math.round(a.x)}px, ${Math.round(a.y)}px) translate(-50%, 0)`}
              onclick={() => { if (!vaisseau) toucher(a); }}>{a.texte}</button>
    {/each}
    {#each tirs as t (t.id)}
      <div class="tir" style:transform={`translate(${Math.round(t.x)}px, ${Math.round(t.y)}px) translate(-50%, 0)`}></div>
    {/each}
    {#if vaisseau}
      <div class="vaisseau" data-arcade-vaisseau style:transform={`translate(${Math.round(vaisseau.x)}px, ${HAUTEUR_CIEL - 50}px) translate(-50%, 0)`}>
        <svg viewBox="0 0 48 44" aria-hidden="true"><path class="coque" d="M24 2 L36 30 L46 40 L30 36 L24 42 L18 36 L2 40 L12 30 Z" /><circle class="hublot" cx="24" cy="22" r="5" /></svg>
      </div>
    {/if}
  </div>

  <p class="message {message.sorte}" role="status" data-arcade-message>
    {#each morceaux(message.texte) as m, i (i)}{#if m.latex}<Formule latex={m.texte} />{:else}{m.texte}{/if}{/each}
  </p>
  {#if vaisseau}<button type="button" class="feu" onclick={tirer}>Feu</button>{/if}
</div>

<style>
  .partie { display: grid; gap: 8px; }
  .tableau { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; font-weight: 700; }
  .vies { color: #c62828; font-size: 20px; letter-spacing: 2px; }
  .record { color: var(--encre-douce); font-size: 14px; }
  .enonce { margin: 0; font-size: 17px; line-height: 1.5; }
  .reponse { margin: 0; display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-size: 22px; font-weight: 700; min-height: 36px; }
  .trou { display: inline-grid; place-items: center; min-width: 34px; color: var(--encre-douce); }
  .trou.actif { color: var(--action); border-bottom: 3px solid var(--action); }
  .rempli { color: #0b6e4f; }
  .parenthese { color: var(--encre-douce); font-weight: 600; }
  /* Un trou de coordonnée : sa lettre (x, y) sous lui, sous le soulignement du trou en cours. */
  .reponse[data-forme="couple"] { padding-bottom: 16px; }
  .trou.coordonnee { position: relative; }
  .trou.coordonnee small { position: absolute; top: calc(100% + 3px); left: 0; right: 0; text-align: center; font-size: 13px; font-style: italic; font-weight: 600; line-height: 1; }
  /* Le ciel : une nuit, où rien ne déborde. touch-action : le doigt ne fait pas défiler la page. */
  .ciel { position: relative; overflow: hidden; border-radius: 14px; background: radial-gradient(ellipse at 50% 120%, #233a6b 0%, #101a33 60%, #0a1024 100%); touch-action: none; user-select: none; }
  .asteroide { position: absolute; left: 0; top: 0; min-width: 64px; min-height: 52px; padding: 0 10px; border: 2px solid #8d7f6b; border-radius: 46% 54% 50% 48% / 52% 46% 54% 48%;
    background: radial-gradient(circle at 35% 30%, #b9ab95, #7c6e5a 70%); color: #1b1408; font: inherit; font-size: 20px; font-weight: 800; white-space: nowrap; cursor: pointer; will-change: transform; }
  .asteroide.attrape { background: #2e9e6e; border-color: #c9f2dc; color: #fff; }
  .asteroide.piege { background: #8c2a2a; border-color: #f3c3c3; color: #fff; opacity: .55; cursor: default; }
  .mode-vaisseau .asteroide { cursor: crosshair; }
  .tir { position: absolute; left: 0; top: 0; width: 4px; height: 14px; border-radius: 2px; background: #ffe27a; box-shadow: 0 0 6px #ffe27a; }
  .vaisseau { position: absolute; left: 0; top: 0; width: 48px; height: 44px; pointer-events: none; }
  .vaisseau svg { width: 48px; height: 44px; }
  .vaisseau .coque { fill: #dfe7f5; stroke: #6f8fc7; stroke-width: 2; }
  .vaisseau .hublot { fill: #4fb3ff; }
  .message { margin: 0; min-height: 44px; padding: 8px 12px; border-radius: 10px; background: var(--carte); border-left: 4px solid var(--trait); font-size: 15px; line-height: 1.45; }
  .message.juste { border-color: #0b6e4f; background: #e1f3ea; }
  .message.faux { border-color: #c62828; background: #fbe7ea; }
  .feu { justify-self: center; min-width: 140px; min-height: 48px; border: none; border-radius: 24px; background: #c62828; color: #fff; font: inherit; font-size: 17px; font-weight: 800; }
</style>
