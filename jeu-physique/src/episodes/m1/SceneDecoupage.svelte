<!--
  ÉPISODE M1 — ÉTAPE 6 : « LE DÉCOUPAGE » (l'étape « flèches » des autres lignes)
  ===============================================================================
  LIGNE-MESURE.md, 3.4, étape 6. Le joueur ne doit pas seulement constater que les deux
  petits carrés font le grand : il doit voir POURQUOI.

    Phase 6.1 : un cadre carré de 7 sur 7 contient quatre copies du triangle 3, 4, 5 et,
                au milieu, le carré penché du plus long côté (c'est le dessin de la scène
                « compter »).
    Phase 6.2 : le joueur fait glisser deux triangles dans le même cadre, sans les tourner.
                Ce qui reste libre devient un carré de 3 et un carré de 4. Le cadre n'a pas
                changé, les triangles non plus : les deux petits carrés font donc le grand.

  Mauvaise réponse montrée par sa conséquence : si deux pièces se chevauchent, la zone
  recouverte deux fois est peinte en rouge.

  Ce découpage est celui d'un livre chinois ancien ; son nom et son histoire attendent la
  carte souvenir.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import { pointDuDoigt } from "./dessin.js";
  import { coinsDuCadre, carrePenche, deplacer, couverture, estDedans } from "../../lib/geoplan.js";
  import { COTE_A, COTE_B, GLISSEMENTS_DU_DECOUPAGE, ADMIS_DU_DECOUPAGE } from "./donnees.js";

  let { auContinuer } = $props();

  // ---- Le dessin -----------------------------------------------------------------------------
  const TAILLE = COTE_A + COTE_B;            // le côté du cadre, en carreaux : 7
  const PAS = 44;                            // un carreau vaut 44 unités du dessin
  const MARGE = 16;                          // la place laissée autour du cadre
  const LARGEUR = TAILLE * PAS + 2 * MARGE;  // 340 : le dessin est carré

  // Les quatre triangles des coins, dans leur place de départ, et le carré penché.
  const COINS = coinsDuCadre(COTE_A, COTE_B);
  const CARRE = carrePenche(COTE_A, COTE_B);

  // Change un polygone compté en carreaux en texte pour la balise <polygon>.
  function enTexte(polygone) {
    return polygone.map((p) => (MARGE + p.x * PAS) + "," + (MARGE + p.y * PAS)).join(" ");
  }

  // ---- Où en est le joueur -------------------------------------------------------------------
  let phase = $state("voir");                // "voir" (6.1), puis "glisser" (6.2)
  // Le glissement de chaque triangle, en carreaux. Seuls ceux qui ont une cible bougent.
  // $state.raw : la liste est remplacée à chaque mouvement.
  let glissements = $state.raw(COINS.map(() => ({ dx: 0, dy: 0 })));
  let tenu = $state(null);                   // le numéro du triangle que le doigt tient, ou null
  let poses = $state(0);                     // combien de fois une pièce a été lâchée sans réussir
  let dessin = $state(null);                 // la balise <svg>
  // Où était le doigt, et où était la pièce, quand le doigt l'a saisie.
  let depart = { doigt: { x: 0, y: 0 }, glissement: { dx: 0, dy: 0 } };

  // Les quatre pièces là où elles sont maintenant.
  let pieces = $derived(COINS.map((coin, numero) => deplacer(coin, glissements[numero].dx, glissements[numero].dy)));
  // Les petits carreaux recouverts par deux pièces à la fois.
  let enDouble = $derived(tenu === null ? couverture(pieces, TAILLE).filter((c) => c.compte >= 2) : []);
  // Réussi : chaque triangle mobile est exactement à sa cible.
  let reussi = $derived(
    GLISSEMENTS_DU_DECOUPAGE.every((cible, numero) =>
      cible === null || (glissements[numero].dx === cible.dx && glissements[numero].dy === cible.dy))
  );

  // Le doigt, en carreaux, depuis le coin du cadre.
  function enCarreaux(evenement) {
    const doigt = pointDuDoigt(dessin, evenement, LARGEUR, LARGEUR);
    return { x: (doigt.x - MARGE) / PAS, y: (doigt.y - MARGE) / PAS };
  }

  function poser(evenement) {
    if (phase !== "glisser" || reussi) { return; }
    const doigt = enCarreaux(evenement);
    // Quel triangle mobile le doigt touche-t-il ? findIndex rend son numéro, ou −1.
    const numero = pieces.findIndex((piece, i) => GLISSEMENTS_DU_DECOUPAGE[i] !== null && estDedans(piece, doigt));
    if (numero === -1) { return; }
    tenu = numero;
    depart = { doigt: doigt, glissement: glissements[numero] };
    dessin.setPointerCapture(evenement.pointerId);
  }

  // Remplace le glissement d'un seul triangle, en gardant celui des autres.
  function deplacerLeTriangle(numero, dx, dy) {
    glissements = glissements.map((g, i) => (i === numero ? { dx: dx, dy: dy } : g));
  }

  function glisser(evenement) {
    if (tenu === null) { return; }
    const doigt = enCarreaux(evenement);
    // La pièce suit le doigt : elle avance d'autant que lui depuis qu'il l'a saisie.
    deplacerLeTriangle(tenu, depart.glissement.dx + doigt.x - depart.doigt.x, depart.glissement.dy + doigt.y - depart.doigt.y);
  }

  // Le doigt lâche la pièce : elle se range sur le quadrillage, sans sortir du cadre.
  function lever() {
    if (tenu === null) { return; }
    const coin = COINS[tenu];
    // Jusqu'où la pièce peut glisser sans sortir : on regarde ses sommets extrêmes.
    const xs = coin.map((p) => p.x);
    const ys = coin.map((p) => p.y);
    const borner = (valeur, mini, maxi) => Math.min(maxi, Math.max(mini, Math.round(valeur)));
    const dx = borner(glissements[tenu].dx, -Math.min(...xs), TAILLE - Math.max(...xs));
    const dy = borner(glissements[tenu].dy, -Math.min(...ys), TAILLE - Math.max(...ys));
    deplacerLeTriangle(tenu, dx, dy);
    tenu = null;
    // Après ce rangement, « reussi » est recalculé ; si ce n'est pas réussi, on compte un essai.
    const bien = GLISSEMENTS_DU_DECOUPAGE.every((cible, i) => cible === null || (glissements[i].dx === cible.dx && glissements[i].dy === cible.dy));
    if (!bien) { poses = poses + 1; }
  }

  // L'issue de secours : l'application fait glisser les deux triangles.
  function montrer() {
    glissements = GLISSEMENTS_DU_DECOUPAGE.map((cible) => (cible === null ? { dx: 0, dy: 0 } : cible));
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "voir"}
      Quatre triangles 3, 4, 5, tous pareils, sont posés dans un cadre carré de 7 sur 7.
      <strong>Ce qui reste au milieu, c'est le carré du plus long côté : 25 carreaux.</strong>
    {:else if !reussi}
      <strong>Fais glisser les deux triangles clairs dans le cadre, sans les tourner, pour
      libérer deux carrés.</strong>
    {:else}
      Le cadre n'a pas changé, les quatre triangles non plus.
      <strong>Ce qui reste libre : un carré de 4 et un carré de 3.</strong>
    {/if}
  </div>

  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <svg bind:this={dessin} viewBox="0 0 {LARGEUR} {LARGEUR}" class="dessin" class:a-glisser={phase === "glisser" && !reussi} role="img"
       aria-label="Un cadre carré de 7 sur 7 qui contient quatre triangles à angle droit."
       onpointerdown={poser} onpointermove={glisser} onpointerup={lever} onpointercancel={lever}>
    <!-- Le fond du cadre et son quadrillage. { length: n } fabrique une liste de n éléments. -->
    <rect x={MARGE} y={MARGE} width={TAILLE * PAS} height={TAILLE * PAS} class="fond" />
    {#each { length: TAILLE + 1 } as _, i (i)}
      <line x1={MARGE + i * PAS} y1={MARGE} x2={MARGE + i * PAS} y2={MARGE + TAILLE * PAS} class="grille" />
      <line x1={MARGE} y1={MARGE + i * PAS} x2={MARGE + TAILLE * PAS} y2={MARGE + i * PAS} class="grille" />
    {/each}

    <!-- Phase 6.1 : le carré penché, au milieu. -->
    {#if phase === "voir"}
      <polygon points={enTexte(CARRE)} class="libre" />
      <text x={MARGE + (TAILLE / 2) * PAS} y={MARGE + (TAILLE / 2) * PAS + 6} class="nombre">25</text>
    {/if}

    <!-- À la fin : les deux carrés libérés, avec leur nombre de carreaux. -->
    {#if reussi}
      <rect x={MARGE + COTE_A * PAS} y={MARGE} width={COTE_B * PAS} height={COTE_B * PAS} class="libre" />
      <rect x={MARGE + COTE_B * PAS} y={MARGE + COTE_B * PAS} width={COTE_A * PAS} height={COTE_A * PAS} class="libre" />
      <text x={MARGE + (COTE_A + COTE_B / 2) * PAS} y={MARGE + (COTE_B / 2) * PAS + 6} class="nombre">{COTE_B * COTE_B}</text>
      <text x={MARGE + (COTE_B + COTE_A / 2) * PAS} y={MARGE + (COTE_B + COTE_A / 2) * PAS + 6} class="nombre">{COTE_A * COTE_A}</text>
    {/if}

    <!-- Après deux essais manqués : la place où chaque triangle clair doit aller, en tirets. -->
    {#if phase === "glisser" && !reussi && poses >= 2}
      {#each GLISSEMENTS_DU_DECOUPAGE as cible, numero (numero)}
        {#if cible !== null}<polygon points={enTexte(deplacer(COINS[numero], cible.dx, cible.dy))} class="cible" />{/if}
      {/each}
    {/if}

    <!-- Les quatre triangles. Ceux qui glissent sont plus clairs (dans la phase 6.2). -->
    {#each pieces as piece, numero (numero)}
      <polygon points={enTexte(piece)} class="piece"
               class:mobile={phase === "glisser" && GLISSEMENTS_DU_DECOUPAGE[numero] !== null}
               class:tenue={tenu === numero} />
    {/each}

    <!-- Les petits carreaux recouverts deux fois, en rouge. -->
    {#each enDouble as c (c.x + ";" + c.y)}
      <rect x={MARGE + c.x * PAS} y={MARGE + c.y * PAS} width={c.pas * PAS} height={c.pas * PAS} class="en-double" />
    {/each}

    <rect x={MARGE} y={MARGE} width={TAILLE * PAS} height={TAILLE * PAS} class="cadre" />
  </svg>

  <div class="ecran-panneau">
    {#if phase === "voir"}
      <p class="ecran-encadre">Le cadre : 49 carreaux. Les quatre triangles : 4 × 6 = 24. Il reste 25 : tu l'as compté ainsi tout à l'heure.</p>
      <button class="bouton-principal" onclick={() => { phase = "glisser"; }}>Déplacer les triangles</button>
    {:else if !reussi}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
      {#if enDouble.length > 0}
        <p class="ecran-encadre detour" aria-live="polite">Deux pièces se chevauchent : la partie rouge est recouverte deux fois. Il y a autant de surface en trop que de surface libre en moins.</p>
      {:else if poses > 0}
        <p class="ecran-encadre detour" aria-live="polite">Rien ne se chevauche, mais ce qui reste libre n'est pas encore fait de deux carrés. Colle chaque triangle clair contre un triangle foncé, pour former un rectangle.</p>
      {:else}
        <p class="ecran-note">Pose le doigt sur un triangle clair et fais-le glisser.</p>
      {/if}
      {#if poses > 0}
        <!-- Une issue de secours, si le joueur ne trouve pas ou si le geste ne passe pas. -->
        <button class="bouton-secondaire" onclick={montrer}>Montre-moi</button>
      {/if}
    {:else}
      <p class="ecran-encadre" aria-live="polite">
        Avant, il restait le carré penché : 25 carreaux. Maintenant, il reste un carré de
        16 carreaux et un carré de 9. Le même cadre, les mêmes triangles : ce qui reste a
        donc la même aire. Les deux petits carrés font le grand.
      </p>
      <Admis phrases={ADMIS_DU_DECOUPAGE} />
      <button class="bouton-principal" onclick={auContinuer}>L'écrire en formule</button>
    {/if}
  </div>
</div>

<style>
  .dessin { display: block; width: 100%; height: auto; user-select: none; -webkit-user-select: none; }
  /* Pendant que les triangles se déplacent au doigt, le doigt ne doit pas faire défiler la page. */
  .a-glisser { touch-action: none; }

  .fond { fill: #ffffff; }
  .grille { stroke: #e2ddd0; stroke-width: 1; }
  .cadre { fill: none; stroke: var(--encre); stroke-width: 2.5; }

  .libre { fill: rgba(27, 94, 191, 0.18); stroke: var(--action); stroke-width: 2; }
  .nombre { font-size: 22px; font-weight: 700; fill: var(--action); text-anchor: middle; }

  .piece { fill: #c9a25a; stroke: #7a5a1e; stroke-width: 2; stroke-linejoin: round; }
  .piece.mobile { fill: #f0d9a4; cursor: grab; }
  .piece.tenue { fill: #f8e7bd; stroke: var(--encre); }
  .cible { fill: none; stroke: #7a5a1e; stroke-width: 2; stroke-dasharray: 6 5; }
  .en-double { fill: rgba(214, 40, 40, 0.55); }

  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
