<!--
  COMPOSANT « MOLÉCULE EN 3D » (zone Chimiodex, étape 4)
  ======================================================
  Dessine une molécule en volume : des boules, des bâtons. Elle tourne doucement sur
  elle-même ; un doigt (ou la souris) qui glisse dessus la fait tourner à la main.
  Il sert dans le cadre de l'illustration d'une carte de molécule (CarteChimiodex.svelte).

      <Molecule3D modele={modele3DDe(carte)} />
      <Molecule3D {modele} enPause={retournee} />     (ne tourne pas quand on ne la voit pas)
      <Molecule3D {modele} largeur={300} invite={false} focusable={false} />

  Le 18 décembre 2026 (tranche « la chimie au propre »), il sert aussi sur le recto des briques de chimie
  organique (Brique.svelte, src/ocean/volume.js) : « largeur » rétrécit le cadre pour poser deux molécules
  côte à côte, « invite » retire l'étiquette de la seconde, « focusable » retire l'arrêt au clavier quand la
  brique n'est qu'une image (cachée aux lecteurs d'écran, elle ne doit rien contenir qu'on atteigne).

  QUI FAIT QUOI ? Tous les calculs sont dans src/lib/molecule-3d.js : ce fichier-là dit, pour
  un angle de vue, où poser chaque boule et chaque bâton, et dans quel ordre. Ici, on ne fait
  que trois choses : poser les formes (du SVG ordinaire, pas de three.js), faire avancer
  l'angle avec le temps, et écouter le doigt.

  POURQUOI DU SVG ? Les boules sont de simples ronds avec un reflet : le navigateur sait les
  dessiner nets à toutes les tailles, sur tous les téléphones, sans carte graphique.

  L'INVITATION. Tant que personne n'a fait tourner la molécule, une petite étiquette dans le
  coin du cadre dit « Tourne-moi ! ». Elle s'en va au premier glissement. Elle est dessinée
  en premier, donc derrière la molécule : elle ne cache jamais une boule. Et elle est dans le
  cadre, pas sous la carte : sur un téléphone, la place sous la carte est comptée.

  ET LE CLIC ? La carte se retourne quand on la touche. Un doigt qui vient de faire tourner
  la molécule ne doit pas, en se levant, retourner la carte : ce composant retient donc le
  clic qui suit un glissement. Un simple toucher, sans glisser, passe à la carte comme avant.
-->
<script>
  import {
    LARGEUR, HAUTEUR, ANGLES_DE_DEPART, RADIANS_PAR_PIXEL, dessinDuModele, apresGlissement, descriptionDuModele
  } from "../lib/molecule-3d.js";
  import { ELEMENTS } from "../lib/paillasse.js";

  let {
    modele,            // rendu par preparerLeModele (ou modele3DDe pour une carte)
    enPause = false,   // true : la molécule ne tourne plus toute seule (carte retournée…)
    largeur = LARGEUR, // la largeur du cadre, en unités SVG ; sa hauteur reste HAUTEUR
    invite = true,     // false : pas d'étiquette « Tourne-moi ! » ; un nombre : sa taille (1 au Chimiodex)
    focusable = true   // false : on ne s'y arrête pas au clavier
  } = $props();

  // Un nom unique pour cette molécule-ci : il sert aux reflets des boules (voir <defs>).
  // Deux cartes sur la même page ne doivent pas se prendre leurs couleurs.
  const nom = $props.id();

  const ENCRE = "#141210";
  // La molécule fait un tour sur elle-même en 17 secondes environ.
  const RADIANS_PAR_SECONDE = 0.36;
  // En dessous de 5 pixels, un doigt posé qui tremble n'est pas un glissement.
  const SEUIL_DU_GLISSEMENT = 5;
  // Un appui sur une flèche du clavier fait tourner d'un peu moins de 9 degrés.
  const PAS_DU_CLAVIER = 0.15;

  // Qui a demandé moins d'animations à son appareil voit la molécule immobile.
  // Elle tourne toujours au doigt : c'est lui qui décide.
  const moinsDAnimations = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

  let angles = $state({ ...ANGLES_DE_DEPART });
  let tourneSeule = $state(true);     // devient false dès qu'on y a touché
  let enMain = $state(false);         // true pendant que le doigt la tient

  // Une autre molécule arrive (la carte a changé) : on repart de l'angle de départ.
  $effect(() => {
    void modele;
    angles = { ...ANGLES_DE_DEPART };
    tourneSeule = true;
  });

  // Le dessin pour l'angle du moment. Il est refait à chaque fois que l'angle change.
  let formes = $derived(dessinDuModele(modele, angles.lacet, angles.tangage));
  let symboles = $derived([...new Set(modele.atomes.map((a) => a.symbole))]);
  let description = $derived(descriptionDuModele(modele));

  // ---- Tourner toute seule ---------------------------------------------------------------
  // requestAnimationFrame appelle « pas » juste avant chaque image de l'écran (60 fois par
  // seconde en général) et lui donne l'heure, en millièmes de seconde. On avance l'angle
  // selon le temps passé, pas selon le nombre d'images : la vitesse est la même partout.
  $effect(() => {
    if (!tourneSeule || enPause || moinsDAnimations) { return; }
    let avant = null;
    let image;
    const pas = (maintenant) => {
      // Au plus un dixième de seconde d'un coup : au retour sur l'onglet, pas de saut.
      if (avant !== null) { angles.lacet += Math.min(maintenant - avant, 100) / 1000 * RADIANS_PAR_SECONDE; }
      avant = maintenant;
      image = requestAnimationFrame(pas);
    };
    image = requestAnimationFrame(pas);
    // Appelée quand la molécule s'arrête ou disparaît : on cesse de demander des images.
    return () => cancelAnimationFrame(image);
  });

  // ---- Le doigt --------------------------------------------------------------------------
  let appui = null;          // où le doigt s'est posé, et où il était à l'instant d'avant
  let aGlisse = false;       // ce geste-ci a-t-il fait tourner la molécule ?

  function poser(evenement) {
    appui = { x0: evenement.clientX, y0: evenement.clientY, x: evenement.clientX, y: evenement.clientY };
    aGlisse = false;
    // « Capturer » : les mouvements du doigt nous arrivent même s'il sort du cadre.
    evenement.currentTarget.setPointerCapture?.(evenement.pointerId);
  }

  function glisser(evenement) {
    if (!appui) { return; }
    if (!aGlisse && Math.hypot(evenement.clientX - appui.x0, evenement.clientY - appui.y0) < SEUIL_DU_GLISSEMENT) { return; }
    aGlisse = true;
    enMain = true;
    tourneSeule = false;
    angles = apresGlissement(angles, evenement.clientX - appui.x, evenement.clientY - appui.y);
    appui.x = evenement.clientX;
    appui.y = evenement.clientY;
  }

  function lacher() {
    appui = null;
    enMain = false;
  }

  // Le clic arrive juste après que le doigt s'est levé. S'il vient de faire tourner la
  // molécule, on l'arrête ici : il ne remonte pas jusqu'à la carte, qui ne se retourne pas.
  function retenirLeClic(evenement) {
    if (aGlisse) {
      evenement.stopPropagation();
      aGlisse = false;
    }
  }

  // ---- Le clavier ------------------------------------------------------------------------
  const FLECHES = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

  function auClavier(evenement) {
    const fleche = FLECHES[evenement.key];
    if (!fleche) { return; }
    evenement.preventDefault();      // la flèche ne fait pas défiler la page
    tourneSeule = false;
    // On passe par le même calcul que le doigt : une flèche vaut un petit glissement.
    const pixels = PAS_DU_CLAVIER / RADIANS_PAR_PIXEL;
    angles = apresGlissement(angles, fleche[0] * pixels, fleche[1] * pixels);
  }

  // ---- Les couleurs ----------------------------------------------------------------------
  // Le bord d'une boule est un peu plus sombre que son milieu : c'est ce qui la fait
  // paraître ronde. On mélange sa couleur avec du noir, composante par composante.
  function assombrir(couleur, part) {
    const composantes = [1, 3, 5].map((i) => Math.round(parseInt(couleur.slice(i, i + 2), 16) * (1 - part)));
    return "#" + composantes.map((c) => c.toString(16).padStart(2, "0")).join("");
  }

  // La lettre se lit en noir sur la boule blanche de l'hydrogène, en blanc sur les autres.
  const encreDe = (symbole) => symbole === "H" ? ENCRE : "#ffffff";
</script>

<!-- Ce n'est ni un bouton ni un lien, mais on peut s'y arrêter au clavier pour le faire
     tourner avec les flèches : d'où tabindex, et les avertissements que l'on fait taire. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions, a11y_click_events_have_key_events -->
<div
  class="molecule-3d"
  class:en-main={enMain}
  role="img"
  aria-label={"Modèle en volume : " + description + ". Les flèches du clavier le font tourner."}
  tabindex={focusable ? 0 : undefined}
  onpointerdown={poser}
  onpointermove={glisser}
  onpointerup={lacher}
  onpointercancel={lacher}
  onclick={retenirLeClic}
  onkeydown={auClavier}
>
  <svg viewBox="{-largeur / 2} {-HAUTEUR / 2} {largeur} {HAUTEUR}" aria-hidden="true">
    <defs>
      <!-- Un « dégradé » par élément : un reflet blanc en haut à gauche, la couleur de la
           boule, puis un bord plus sombre. Chaque rond s'en sert par son nom (url(#…)). -->
      {#each symboles as symbole (symbole)}
        <radialGradient id="{nom}-{symbole}" cx="0.34" cy="0.3" r="0.8">
          <stop offset="0" stop-color="#ffffff" />
          <stop offset="0.28" stop-color={ELEMENTS[symbole].couleur} />
          <stop offset="1" stop-color={assombrir(ELEMENTS[symbole].couleur, 0.32)} />
        </radialGradient>
      {/each}
      <!-- Une lueur claire derrière la molécule : sur une carte au fond sombre, la boule
           noire du carbone se détache quand même. -->
      <radialGradient id="{nom}-lueur">
        <stop offset="0" stop-color="#ffffff" stop-opacity="0.7" />
        <stop offset="1" stop-color="#ffffff" stop-opacity="0" />
      </radialGradient>
    </defs>

    <ellipse cx="0" cy="0" rx={largeur * 0.42} ry={HAUTEUR * 0.52} fill="url(#{nom}-lueur)" />

    <!-- L'invitation, dans le coin en bas à gauche : la molécule, recentrée, n'y va jamais. -->
    {#if tourneSeule && invite}
      <!-- Dans un cadre bien plus haut à l'écran que celui du Chimiodex (le recto d'une brique), l'étiquette
           serait énorme : « invite » peut la rapetisser, depuis son coin. -->
      <g class="invite" transform="translate({-largeur / 2 + 8} {HAUTEUR / 2 - 8}) scale({invite === true ? 1 : invite}) translate({largeur / 2 - 8} {-HAUTEUR / 2 + 8})">
        <rect x={-largeur / 2 + 8} y={HAUTEUR / 2 - 42} width="176" height="34" rx="17" fill="#fffdf5" stroke={ENCRE} stroke-width="2.5" />
        <text x={-largeur / 2 + 96} y={HAUTEUR / 2 - 25} font-size="23" fill={ENCRE} text-anchor="middle" dominant-baseline="central">Tourne-moi !</text>
      </g>
    {/if}

    <!-- Les formes arrivent déjà rangées, de la plus lointaine à la plus proche. -->
    {#each formes as forme, i (i)}
      {#if forme.sorte === "baton"}
        <!-- Un bâton : un trait noir épais, et par-dessus un trait clair plus fin. -->
        <line x1={forme.x1} y1={forme.y1} x2={forme.x2} y2={forme.y2} stroke={ENCRE} stroke-width={9 * forme.epaisseur} stroke-linecap="round" />
        <line x1={forme.x1} y1={forme.y1} x2={forme.x2} y2={forme.y2} stroke="#d9d2c4" stroke-width={5 * forme.epaisseur} stroke-linecap="round" />
      {:else}
        <circle class="boule" cx={forme.x} cy={forme.y} r={forme.r} fill="url(#{nom}-{forme.symbole})" stroke={ENCRE} stroke-width="4" />
        <text x={forme.x} y={forme.y} font-size={forme.r * 0.95} fill={encreDe(forme.symbole)} text-anchor="middle" dominant-baseline="central">{forme.symbole}</text>
      {/if}
    {/each}
  </svg>
</div>

<style>
  .molecule-3d {
    width: 100%;
    height: 100%;
    cursor: grab;
    /* Le doigt qui glisse ici fait tourner la molécule : il ne fait pas défiler la page. */
    touch-action: none;
    user-select: none;
    -webkit-user-select: none;
    -webkit-tap-highlight-color: transparent;
  }
  .molecule-3d.en-main { cursor: grabbing; }
  /* Sur papier, la molécule est arrêtée : l'invitation à la tourner n'a plus de sens. */
  @media print { .invite { display: none; } }
  /* Le contour de qui navigue au clavier, dessiné à l'intérieur du cadre pour ne pas être coupé. */
  .molecule-3d:focus-visible {
    outline: 3px solid #1f5fbf;
    outline-offset: -3px;
  }
  svg {
    display: block;
    width: 100%;
    height: 100%;
  }
  text {
    font-weight: 700;
    pointer-events: none;
  }
</style>
