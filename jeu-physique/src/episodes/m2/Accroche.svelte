<!--
  ÉPISODE M2 — ÉTAPE « ACCROCHE »
  ===============================
  LIGNE-MESURE.md, 4.1, étape 1 : « Gizeh, vers 600 avant notre ère. Un voyageur de Milet,
  Thalès, mesure la plus haute construction du monde sans aucun instrument. Comment ? »

  Le joueur touche trois traits de la pyramide : le côté de la base, une face, la hauteur.
  Les deux premiers peuvent être suivis par une corde ; la hauteur, non. C'est la question
  de l'épisode : mesurer une longueur qu'on ne peut pas atteindre.

  Il n'y a pas de mauvaise réponse : c'est une accroche. Le récit est annoncé comme un
  récit (« on raconte que ») : on ne sait pas si Thalès a fait cette mesure (histoire.js).
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import { LIEU, DATE } from "./histoire.js";
  import { HAUTEUR, COTE_DE_LA_BASE, TRAITS_DE_L_ACCROCHE, ADMIS_DE_L_ACCROCHE } from "./donnees.js";

  // auContinuer : la fonction à appeler quand le joueur veut passer à l'étape suivante.
  let { auContinuer } = $props();

  // ---- Le dessin -------------------------------------------------------------------------
  const SOL = 176;                // la hauteur du sol dans le dessin
  const MILIEU = 165;             // le milieu de la base, de gauche à droite
  const ECHELLE = 1.1;            // un mètre vaut 1,1 unité du dessin
  const POINTE = { x: MILIEU, y: SOL - HAUTEUR * ECHELLE };
  const GAUCHE = MILIEU - (COTE_DE_LA_BASE / 2) * ECHELLE;
  const DROITE = MILIEU + (COTE_DE_LA_BASE / 2) * ECHELLE;

  // Où va chaque trait, d'un point à un autre.
  const TRACES = {
    base: { x1: GAUCHE, y1: SOL, x2: DROITE, y2: SOL },
    pente: { x1: POINTE.x, y1: POINTE.y, x2: DROITE, y2: SOL },
    hauteur: { x1: POINTE.x, y1: POINTE.y, x2: MILIEU, y2: SOL }
  };

  // ---- Où en est le joueur ---------------------------------------------------------------
  let touche = $state(null);          // le trait touché en dernier (un objet de la liste), ou null
  // Les traits déjà touchés : une liste de leurs noms courts ("base", "pente", "hauteur").
  // $state.raw : on remplace la liste entière à chaque ajout.
  let vus = $state.raw([]);
  // La question n'apparaît qu'une fois la hauteur touchée : c'est elle qui pose problème.
  let hauteurVue = $derived(vus.includes("hauteur"));

  function toucher(trait) {
    touche = trait;
    if (!vus.includes(trait.id)) { vus = [...vus, trait.id]; }
  }

  // Le clavier permet aussi de choisir un trait : la touche Entrée ou la barre d'espace.
  function auClavier(evenement, trait) {
    if (evenement.key === "Enter" || evenement.key === " ") {
      evenement.preventDefault();      // la barre d'espace ne doit pas faire défiler la page
      toucher(trait);
    }
  }
</script>

<div class="ecran accroche">
  <p class="date">{LIEU}, {DATE}</p>
  <p>
    La grande pyramide a déjà deux mille ans. Rien de ce que les hommes ont bâti n'est
    plus haut. On raconte qu'un voyageur venu de Milet, Thalès, a trouvé sa hauteur sans
    y monter.
  </p>

  <svg viewBox="0 0 340 196" class="dessin" role="group" aria-label="La pyramide vue de côté. Trois traits de couleur se touchent : le côté de la base, une face, la hauteur.">
    <rect x="0" y={SOL} width="340" height="20" class="sable" />
    <polygon points="{GAUCHE},{SOL} {POINTE.x},{POINTE.y} {DROITE},{SOL}" class="pyramide" />

    <!-- Une personne, à la même échelle : un trait de deux unités de haut. -->
    <line x1="328" y1={SOL} x2="328" y2={SOL - 1.7 * ECHELLE} class="personne" />
    <line x1="328" y1={SOL - 6} x2="328" y2={SOL - 34} class="fil" />
    <text x="337" y={SOL - 38} class="legende">une personne</text>

    <!-- Les trois traits. Chacun est un groupe qui se touche comme un bouton. -->
    {#each TRAITS_DE_L_ACCROCHE as trait (trait.id)}
      <!-- @const : un calcul fait une fois pour ce tour de boucle. -->
      {@const t = TRACES[trait.id]}
      <g role="button" tabindex="0" aria-label={trait.nom} aria-pressed={touche === trait}
         onclick={() => toucher(trait)} onkeydown={(evenement) => auClavier(evenement, trait)}>
        <!-- Une zone invisible, bien plus large que le trait : le doigt est plus gros que lui. -->
        <line x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} class="zone" />
        <line x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} class="trait {trait.id}" class:choisi={touche === trait} />
      </g>
    {/each}
  </svg>

  {#if touche === null}
    <p class="ecran-note">Que peut-on mesurer sur une pyramide ? Touche les trois traits de couleur.</p>
  {:else}
    <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
    <div class="ecran-encadre lecture" aria-live="polite">
      <p class="titre">{touche.nom}</p>
      <p>{touche.texte}</p>
    </div>
    {#if !hauteurVue}
      <p class="ecran-note">Touche aussi les autres traits.</p>
    {/if}
  {/if}

  {#if hauteurVue}
    <p class="question">Comment mesurer une hauteur qu'on ne peut pas atteindre ?</p>
    <Admis phrases={ADMIS_DE_L_ACCROCHE} />
    <div class="ecran-panneau">
      <button class="bouton-principal" onclick={auContinuer}>Regarder les ombres</button>
    </div>
  {/if}
</div>

<style>
  .accroche { padding: 4px 16px 24px 16px; font-size: 16px; }
  .date { margin: 8px 0; font-size: 19px; font-weight: 700; }
  .question { font-weight: 600; }
  .lecture { margin: 10px 0; }
  .lecture p { margin: 0 0 4px 0; }
  .lecture .titre { font-weight: 700; }

  .dessin { display: block; width: 100%; height: auto; user-select: none; -webkit-user-select: none; }
  .sable { fill: #f3ead2; }
  .pyramide { fill: #dcc07a; stroke: #8a6a2a; stroke-width: 1.5; stroke-linejoin: round; }
  .personne { stroke: var(--encre); stroke-width: 2; }
  .fil { stroke: #8d8d8d; stroke-width: 1; stroke-dasharray: 2 3; }
  .legende { font-size: 9.5px; fill: var(--encre-douce); text-anchor: end; }

  /* La zone invisible : un trait très épais et transparent, qui reçoit le doigt. */
  .zone { stroke: transparent; stroke-width: 34; stroke-linecap: round; }
  .trait { stroke-width: 5; stroke-linecap: round; opacity: 0.75; }
  .trait.base { stroke: #0b6e4f; }
  .trait.pente { stroke: #1565a8; }
  /* La hauteur est en tirets : elle est à l'intérieur de la pierre. */
  .trait.hauteur { stroke: var(--repere); stroke-dasharray: 9 6; }
  .trait.choisi { stroke-width: 8; opacity: 1; }
  g[role="button"] { cursor: pointer; }
  /* Le cadre de sélection du clavier est dessiné sur le trait, pas sur la zone invisible. */
  g[role="button"]:focus { outline: none; }
  g[role="button"]:focus-visible .trait { stroke-width: 8; opacity: 1; }
</style>
