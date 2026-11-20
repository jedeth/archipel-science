<!--
  ÉPISODE 4 — SCÈNE 2, « LES FLÈCHES DU CERCLE »
  ==============================================
  CADRAGE.md : « position (rayon), vitesse (tangente), accélération (vers le centre du
  disque). Leurs ombres sont les flèches du ressort : l'accélération est opposée à la
  position et proportionnelle à elle. » PARCOURS-OSCILLATEUR.md : il faut des flèches
  OBLIQUES (« flèches dans toutes les directions »).

  Le temps est ARRÊTÉ : un curseur « instant » fait avancer le plot d'un vingt-quatrième de
  tour à chaque cran. Sur le mur, à gauche, chaque flèche a son ombre : sa seule partie
  verticale, puisque la lumière arrive à l'horizontale.

  QUATRE PHASES :
    1. « position »     : le rayon, et son ombre, qui est l'écart de la masse ;
    2. « vitesse »      : la flèche vitesse, tangente ; question : tout en haut, son ombre ?
    3. « acceleration » : la flèche vers l'axe ; question sur le sens de son ombre ; un petit
                          graphique se construit (ombre de l'accélération en fonction de l'écart) ;
    4. « bilan »        : ce que disent les ombres : la loi du ressort, F = −k x. Le joueur
                          choisit de passer au défi, ou au niveau « prouver » (facultatif).
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import Admis from "../../composants/Admis.svelte";
  import Formule from "../../composants/Formule.svelte";
  import { positionDuPlot, vitesseDuPlot, accelerationDuPlot } from "../../lib/disque.js";
  import {
    CRANS_PAR_TOUR, RAYON, REPONSES_DE_LA_VITESSE, BONNE_REPONSE_DE_LA_VITESSE, COMMENTAIRES_DE_LA_VITESSE,
    REPONSES_DE_L_ACCELERATION, BONNE_REPONSE_DE_L_ACCELERATION, COMMENTAIRES_DE_L_ACCELERATION, ADMIS_DES_FLECHES
  } from "./donnees.js";

  let { auContinuer } = $props();

  // ---- Les repères du dessin ------------------------------------------------------
  const ECHELLE = 15;               // points par centimètre
  const CX = 200;                   // l'axe du disque
  const CY = 110;
  const X_MUR = 40;                 // le mur, à gauche
  // Les flèches ne sont pas à la même échelle (c'est dit dans « ce qu'on admet ») : on les
  // ramène à des longueurs lisibles. La vitesse : 40 points ; l'accélération : 32 points.
  const LONGUEUR_VITESSE = 40;
  const LONGUEUR_ACCELERATION = 32;

  // ---- L'état -----------------------------------------------------------------
  let phase = $state("position");
  let cran = $state(3);             // l'instant : un cran = un vingt-quatrième de tour
  let reponseVitesse = $state(null);
  let reponseAcceleration = $state(null);
  let releves = $state.raw([]);     // les points du petit graphique : [{ ecart, ombre }]

  // ---- Ce qui se déduit de l'état ---------------------------------------------
  // Le temps arrêté, pour un disque qui fait un tour par seconde : t = cran / 24.
  let t = $derived(cran / CRANS_PAR_TOUR);
  let p = $derived(positionDuPlot(RAYON, 1, t));
  let v = $derived(vitesseDuPlot(RAYON, 1, t));
  let a = $derived(accelerationDuPlot(RAYON, 1, t));
  let px = $derived(CX + p.x * ECHELLE);
  let py = $derived(CY + p.y * ECHELLE);
  // Les flèches, ramenées à leur longueur de dessin.
  let vDessin = $derived(ramener(v, LONGUEUR_VITESSE));
  let aDessin = $derived(ramener(a, LONGUEUR_ACCELERATION));

  let montrerVitesse = $derived(phase !== "position");
  let montrerAcceleration = $derived(phase === "acceleration" || phase === "bilan");
  let justeVitesse = $derived(reponseVitesse !== null && reponseVitesse.id === BONNE_REPONSE_DE_LA_VITESSE);
  let justeAcceleration = $derived(reponseAcceleration !== null && reponseAcceleration.id === BONNE_REPONSE_DE_L_ACCELERATION);

  // Ramène une flèche à une longueur donnée, en gardant sa direction.
  // Pour le petit graphique, cela ne fausse rien : la vraie accélération a toujours la même
  // longueur, donc son ombre ramenée reste proportionnelle à sa vraie ombre.
  function ramener(fleche, longueur) {
    const n = Math.hypot(fleche.x, fleche.y);
    return n === 0 ? { x: 0, y: 0 } : { x: (fleche.x / n) * longueur, y: (fleche.y / n) * longueur };
  }

  // À chaque nouvel instant de la phase « acceleration », on relève un point du graphique.
  function deplacer(nouveau) {
    cran = nouveau;
    if (phase === "acceleration" || phase === "bilan") {
      const point = { ecart: p.y, ombre: aDessin.y };
      if (!releves.some((r) => Math.abs(r.ecart - point.ecart) < 1e-6)) {
        releves = [...releves, point];
      }
    }
  }

  // Les pointes des flèches : un petit triangle au bout du segment.
  function pointe(x1, y1, x2, y2, taille = 6) {
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const g = [x2 - taille * Math.cos(angle - 0.45), y2 - taille * Math.sin(angle - 0.45)];
    const d = [x2 - taille * Math.cos(angle + 0.45), y2 - taille * Math.sin(angle + 0.45)];
    return x2 + "," + y2 + " " + g[0] + "," + g[1] + " " + d[0] + "," + d[1];
  }

  // Le petit graphique : l'écart (horizontal, de −4 à 4 cm) et l'ombre de l'accélération
  // (vertical, de −32 à 32 points de dessin). Repère de 120 × 80. Les deux axes comptent
  // POSITIF VERS LE HAUT, comme sur un graphique de mathématiques : à droite, la masse est
  // au-dessus de sa position de repos ; en haut, l'ombre pointe vers le haut. Dans le dessin,
  // les écarts sont positifs vers le bas : d'où les signes moins ci-dessous.
  function gx(ecart) { return 60 + (ecart / RAYON) * 52; }
  function gy(ombre) { return 40 + (ombre / LONGUEUR_ACCELERATION) * 32; }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "position"}
      Le temps est arrêté. Une flèche va de l'axe du disque jusqu'au plot : c'est le rayon.
      Sur le mur, son ombre va de la hauteur de l'axe jusqu'à l'ombre du plot : c'est
      l'écart de la masse à sa position de repos. Fais glisser le curseur « instant ».
    {:else if phase === "vitesse"}
      Une deuxième flèche part du plot, toujours tangente au cercle : c'est la vitesse du
      plot. Quand le plot passe tout en haut du disque, que vaut l'ombre de sa flèche vitesse ?
    {:else if phase === "acceleration"}
      Le plot tourne à vitesse constante, mais sa flèche vitesse change sans cesse de
      direction. Ce qui la fait tourner s'appelle l'accélération : une troisième flèche,
      dirigée du plot vers l'axe. Fais glisser le curseur, et regarde son ombre. Quand la
      masse est au-dessous de sa position de repos, l'ombre de l'accélération pointe…
    {:else}
      Une ombre d'accélération toujours tournée vers la position de repos, et deux fois plus
      longue quand l'écart est deux fois plus grand : c'est ce que fait la force de rappel
      du ressort.
    {/if}
  </div>

  <svg viewBox="0 0 300 220" class="dessin" role="img"
       aria-label="Le disque, son plot et ses flèches ; sur le mur à gauche, les ombres des flèches">
    <!-- Le mur et la hauteur de l'axe. -->
    <rect x="0" y="0" width={X_MUR + 46} height="220" class="mur" />
    <line x1="0" y1={CY} x2={CX} y2={CY} class="repos" />
    <text x="4" y={CY - 4} class="legende-gauche">repos</text>
    <!-- La lumière, horizontale, qui va du plot au mur. -->
    <line x1="296" y1={py} x2={X_MUR} y2={py} class="lumiere" />
    <!-- Le disque. -->
    <circle cx={CX} cy={CY} r={RAYON * ECHELLE} class="disque" />
    <circle cx={CX} cy={CY} r="3" class="axe" />

    <!-- Le rayon et son ombre (l'écart). -->
    <line x1={CX} y1={CY} x2={px} y2={py} class="f-rayon" />
    {#if Math.abs(py - CY) > 2}
      <polygon points={pointe(CX, CY, px, py)} class="p-rayon" />
      <line x1={X_MUR} y1={CY} x2={X_MUR} y2={py} class="f-rayon" />
      <polygon points={pointe(X_MUR, CY, X_MUR, py)} class="p-rayon" />
    {/if}

    <!-- La vitesse et son ombre. -->
    {#if montrerVitesse}
      <line x1={px} y1={py} x2={px + vDessin.x} y2={py + vDessin.y} class="f-vitesse" />
      <polygon points={pointe(px, py, px + vDessin.x, py + vDessin.y)} class="p-vitesse" />
      {#if Math.abs(vDessin.y) > 2}
        <line x1={X_MUR + 18} y1={py} x2={X_MUR + 18} y2={py + vDessin.y} class="f-vitesse" />
        <polygon points={pointe(X_MUR + 18, py, X_MUR + 18, py + vDessin.y)} class="p-vitesse" />
      {:else}
        <circle cx={X_MUR + 18} cy={py} r="2.5" class="p-vitesse" />
      {/if}
    {/if}

    <!-- L'accélération et son ombre. -->
    {#if montrerAcceleration}
      <line x1={px} y1={py} x2={px + aDessin.x} y2={py + aDessin.y} class="f-acc" />
      <polygon points={pointe(px, py, px + aDessin.x, py + aDessin.y)} class="p-acc" />
      {#if Math.abs(aDessin.y) > 2}
        <line x1={X_MUR + 34} y1={py} x2={X_MUR + 34} y2={py + aDessin.y} class="f-acc" />
        <polygon points={pointe(X_MUR + 34, py, X_MUR + 34, py + aDessin.y)} class="p-acc" />
      {:else}
        <circle cx={X_MUR + 34} cy={py} r="2.5" class="p-acc" />
      {/if}
    {/if}

    <!-- Le plot, et l'ombre du plot sur le mur. -->
    <circle cx={px} cy={py} r="5" class="plot" />
    <circle cx={X_MUR} cy={py} r="3.5" class="ombre" />

    <!-- La légende des flèches, en toutes lettres (la couleur ne suffit jamais). -->
    <text x="296" y="14" class="legende l-rayon">rayon (écart)</text>
    {#if montrerVitesse}<text x="296" y="26" class="legende l-vitesse">vitesse</text>{/if}
    {#if montrerAcceleration}<text x="296" y="38" class="legende l-acc">accélération</text>{/if}
    <text x={X_MUR + 17} y="214" class="legende-centre">ombres</text>
  </svg>

  <label class="curseur">
    <span>instant</span>
    <input type="range" min="0" max={CRANS_PAR_TOUR} step="1" value={cran}
           oninput={(e) => deplacer(Number(e.currentTarget.value))} />
    <span class="fraction">{cran}/{CRANS_PAR_TOUR} de tour</span>
  </label>

  <div class="ecran-panneau">
    {#if phase === "position"}
      <button class="bouton-principal" onclick={() => { phase = "vitesse"; }}>Ajouter la vitesse</button>
    {:else if phase === "vitesse"}
      <Choix reponses={REPONSES_DE_LA_VITESSE} choisie={reponseVitesse} bloque={justeVitesse} enColonne
             auChoisir={(r) => { reponseVitesse = r; cran = CRANS_PAR_TOUR / 2; }} />
      {#if reponseVitesse !== null}
        <p class="ecran-encadre" class:detour={!justeVitesse} aria-live="polite">{COMMENTAIRES_DE_LA_VITESSE[reponseVitesse.id]}</p>
      {/if}
      {#if justeVitesse}
        <button class="bouton-principal" onclick={() => { phase = "acceleration"; cran = 2; releves = []; deplacer(2); }}>Ajouter l'accélération</button>
      {/if}
    {:else}
      {#if phase === "acceleration"}
        <Choix reponses={REPONSES_DE_L_ACCELERATION} choisie={reponseAcceleration} bloque={justeAcceleration}
               auChoisir={(r) => { reponseAcceleration = r; }} />
        {#if reponseAcceleration !== null}
          <p class="ecran-encadre" class:detour={!justeAcceleration} aria-live="polite">{COMMENTAIRES_DE_L_ACCELERATION[reponseAcceleration.id]}</p>
        {/if}
      {/if}

      <!-- Le petit graphique : l'ombre de l'accélération en fonction de l'écart. -->
      <div class="graphique">
        <p class="titre-graphique">Ombre de l'accélération selon l'écart ({releves.length} point{releves.length > 1 ? "s" : ""})</p>
        <svg viewBox="0 0 120 80" role="img" aria-label="Les points relevés s'alignent sur une droite qui descend et passe par l'origine">
          <line x1="4" y1="40" x2="116" y2="40" class="axe-g" />
          <line x1="60" y1="4" x2="60" y2="76" class="axe-g" />
          <text x="116" y="36" class="t-axe fin">écart</text>
          {#each releves as r, i (i)}
            <circle cx={gx(-r.ecart)} cy={gy(r.ombre)} r="2.4" class="point" />
          {/each}
        </svg>
        <p class="note-graphique">Vers la droite : la masse est au-dessus de sa position de repos. Vers le haut : l'ombre pointe vers le haut.</p>
      </div>

      {#if phase === "acceleration" && justeAcceleration && releves.length >= 5}
        <button class="bouton-principal" onclick={() => { phase = "bilan"; }}>Que disent les ombres ?</button>
      {:else if phase === "acceleration" && justeAcceleration}
        <p class="ecran-note">Déplace encore le curseur : il faut au moins cinq points.</p>
      {/if}

      {#if phase === "bilan"}
        <div class="ecran-encadre">
          <p>
            Les points s'alignent sur une droite qui passe par l'origine et qui descend : la
            même forme que la loi du ressort de l'épisode 1, retournée par le signe moins.
          </p>
          <Formule latex={"F = -k\\,x"} bloc />
          <p>
            Voilà pourquoi, réglé comme à la scène 1 et parti du même endroit au même instant,
            l'ombre du plot fait ce que fait la masse : son accélération obéit à la même loi que
            celle que le ressort donne à la masse. Que cela suffise, c'est admis ici ; le
            niveau « prouver » va plus loin.
          </p>
        </div>
        <Admis phrases={ADMIS_DES_FLECHES} />
        <button class="bouton-principal" onclick={() => auContinuer({ prouver: false })}>Passer au défi</button>
        <button class="bouton-secondaire" onclick={() => auContinuer({ prouver: true })}>Prouver (facultatif)</button>
        <p class="ecran-note">« Prouver » : deux scènes de plus, pour trouver d'où vient le 2π de l'épisode 3b.</p>
      {/if}
    {/if}
  </div>
</div>

<style>
  .dessin {
    display: block;
    width: 100%;
    max-width: 420px;
    margin: 6px auto 0 auto;
  }

  .mur        { fill: #ecebe4; }
  .repos      { stroke: var(--encre-douce); stroke-width: 0.8; stroke-dasharray: 3 3; }
  .lumiere    { stroke: #e0b000; stroke-width: 1; stroke-dasharray: 4 3; }
  .disque     { fill: #f2f0ea; stroke: #6b5b4b; stroke-width: 2; }
  .axe        { fill: #6b5b4b; }
  .plot       { fill: var(--repere); stroke: #ffffff; stroke-width: 1; }
  .ombre      { fill: #2b3440; }
  .f-rayon    { stroke: var(--fleche-ecart); stroke-width: 2.4; }
  .p-rayon    { fill: var(--fleche-ecart); }
  .f-vitesse  { stroke: var(--fleche-vitesse); stroke-width: 2.4; }
  .p-vitesse  { fill: var(--fleche-vitesse); }
  .f-acc      { stroke: var(--fleche-somme); stroke-width: 2.4; }
  .p-acc      { fill: var(--fleche-somme); }
  .legende    { font-size: 9px; text-anchor: end; font-weight: 700; }
  .l-rayon    { fill: var(--fleche-ecart); }
  .l-vitesse  { fill: var(--fleche-vitesse); }
  .l-acc      { fill: var(--fleche-somme); }
  .legende-gauche { font-size: 7px; fill: var(--encre-douce); }
  .legende-centre { font-size: 7px; text-anchor: middle; fill: var(--encre-douce); }

  .curseur {
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: 8px;
    margin: 4px 4px 0 4px;
    font-size: 13px;
  }

  .curseur input {
    width: 100%;
    min-height: 40px;            /* une piste assez haute pour le doigt */
  }

  .fraction {
    min-width: 92px;
    color: var(--encre-douce);
    font-variant-numeric: tabular-nums;
  }

  .graphique {
    align-self: stretch;
    padding: 6px 10px;
    border-radius: 10px;
    background: var(--carte);
    border: 1px solid var(--trait);
  }

  .graphique svg {
    display: block;
    width: 100%;
    max-width: 260px;
    margin: 0 auto;
  }

  .titre-graphique, .note-graphique {
    margin: 0;
    font-size: 12px;
    color: var(--encre-douce);
  }

  .axe-g  { stroke: var(--encre); stroke-width: 0.6; }
  .t-axe  { font-size: 5px; text-anchor: end; fill: var(--encre-douce); }
  .point  { fill: var(--fleche-somme); }

  .detour {
    border-left: 5px solid #d97706;
    background: #fff6e5;
  }
</style>
