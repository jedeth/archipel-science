<!--
  ÎLE « LES PARTS DU GÂTEAU » — COMPOSANT « PARTAGE »
  ===================================================
  Des objets qu'on range en groupes égaux : les élèves de la cour, des œufs, des billes, des
  pizzas. En haut, le tas de ceux qui n'ont pas encore de groupe. Dessous, les groupes, chacun
  dans sa case.

  Utilisation :
    <Partage groupes={[6, 6, 6, 6]} reste={0} pris={[true, true, true, false]} objet="eleve"
             auToucherUnGroupe={(rang) => …} />

  CE QU'IL MONTRE :
    groupes   : combien d'objets dans chaque groupe, [6, 6, 6, 6] ;
    reste     : combien d'objets attendent dans le tas ;
    pris      : pour chaque groupe, true s'il est pris (sa case devient bleue) ;
    objet     : "eleve", "oeuf", "bille" ou "pizza" ;
    demis     : true, et chaque groupe reçoit en plus une moitié d'objet (les pizzas) ;
    rangees   : la hauteur gardée pour le tas, en rangées de huit objets. Elle ne change pas
                quand le tas se vide : sinon les cases sauteraient sous le doigt.

  CE QU'ON PEUT TOUCHER, si la fonction est donnée :
    auToucherLeTas()        : un appui sur le tas ;
    auDeposer(rang)         : un objet du tas, glissé et lâché sur la case d'un groupe ;
    auToucherUnGroupe(rang) : un appui sur la case d'un groupe.
-->
<script>
  import { glisser } from "./glisser.js";

  let {
    groupes,
    reste = 0,
    pris = [],
    objet = "eleve",
    demis = false,
    rangees = 1,
    nomDuGroupe = "groupe",
    nomDuTas = "le tas",
    auToucherLeTas = null,
    auDeposer = null,
    auToucherUnGroupe = null
  } = $props();

  const LARGEUR = 320;
  const MARGE = 8;
  const PAR_RANGEE_DU_TAS = 8;
  const PAS_DU_TAS = 34;        // d'un objet du tas au suivant
  const PAS_DU_GROUPE = 17;     // d'un objet d'un groupe au suivant

  // ---- Le tas ----------------------------------------------------------------------------
  let hauteurDuTas = $derived(rangees * 30 + 10);

  // Où poser l'objet numéro « rang » du tas.
  function placeDansLeTas(rang) {
    const colonne = rang % PAR_RANGEE_DU_TAS;
    const rangee = Math.floor(rang / PAR_RANGEE_DU_TAS);
    return { x: 41 + colonne * PAS_DU_TAS, y: 20 + rangee * 30 };
  }
  let objetsDuTas = $derived(Array.from({ length: reste }, (_, rang) => placeDansLeTas(rang)));

  // ---- Les cases des groupes -------------------------------------------------------------
  // Jusqu'à quatre groupes : une seule rangée. Au-delà : deux rangées.
  let parRangee = $derived(groupes.length <= 4 ? groupes.length : Math.ceil(groupes.length / 2));
  let largeurDeCase = $derived((LARGEUR - 2 * MARGE - MARGE * (parRangee - 1)) / parRangee);
  let colonnes = $derived(Math.max(1, Math.floor((largeurDeCase - 10) / PAS_DU_GROUPE)));
  // La case est assez haute pour le groupe le plus nombreux (et pour sa moitié d'objet).
  let lePlusNombreux = $derived(Math.max(1, ...groupes) + (demis ? 1 : 0));
  let hauteurDeCase = $derived(Math.max(46, Math.ceil(lePlusNombreux / colonnes) * PAS_DU_GROUPE + 14));
  let hautDesCases = $derived(hauteurDuTas + 8);

  let cases = $derived(groupes.map((effectif, rang) => {
    const colonne = rang % parRangee;
    const rangee = Math.floor(rang / parRangee);
    // Une dernière rangée incomplète (5 groupes : 3 puis 2) est centrée.
    const dansCetteRangee = Math.min(parRangee, groupes.length - rangee * parRangee);
    const decalage = (parRangee - dansCetteRangee) * (largeurDeCase + MARGE) / 2;
    return {
      rang, effectif,
      x: MARGE + decalage + colonne * (largeurDeCase + MARGE),
      y: hautDesCases + rangee * (hauteurDeCase + MARGE)
    };
  }));
  let rangeesDeCases = $derived(Math.ceil(groupes.length / parRangee));
  let hauteur = $derived(hautDesCases + rangeesDeCases * (hauteurDeCase + MARGE));

  // Où poser l'objet numéro « rang » dans une case.
  function placeDansLaCase(laCase, rang) {
    const largeurOccupee = (colonnes - 1) * PAS_DU_GROUPE;
    return {
      x: laCase.x + (largeurDeCase - largeurOccupee) / 2 + (rang % colonnes) * PAS_DU_GROUPE,
      y: laCase.y + 15 + Math.floor(rang / colonnes) * PAS_DU_GROUPE
    };
  }

  // ---- Le glisser : un objet du tas suit le doigt ----------------------------------------
  let enMain = $state(null);   // { x, y } : où est l'objet tenu ; null : rien en main

  function caseSous(point) {
    const trouvee = cases.find((c) => point.x >= c.x && point.x <= c.x + largeurDeCase && point.y >= c.y && point.y <= c.y + hauteurDeCase);
    return trouvee ? trouvee.rang : null;
  }

  function deplacer(dx, dy, ici) {
    if (auDeposer !== null && Math.hypot(dx, dy) >= 6) enMain = ici;
  }

  function lacher(dx, dy, aBouge, ici) {
    enMain = null;
    if (!aBouge) {
      auToucherLeTas();
      return;
    }
    const rang = caseSous(ici);
    if (rang !== null && auDeposer !== null) auDeposer(rang);
  }

  function touche(evenement, action) {
    if (evenement.key === "Enter" || evenement.key === " ") {
      evenement.preventDefault();
      action();
    }
  }

  // Le mot pour compter : « 6 œufs », « 1 élève ».
  const MOTS = { eleve: ["élève", "élèves"], oeuf: ["œuf", "œufs"], bille: ["bille", "billes"], pizza: ["pizza", "pizzas"] };
  function compte(nombre) {
    return nombre + " " + MOTS[objet][nombre > 1 ? 1 : 0];
  }
</script>

<!-- Le dessin d'un objet, centré sur (x, y). « taille » : 1 dans une case, 1.7 dans le tas. -->
{#snippet dessinDUnObjet(x, y, taille, moitie = false)}
  <g transform={`translate(${x} ${y}) scale(${taille})`} class="objet {objet}">
    {#if objet === "eleve"}
      <path class="corps" d="M-5 7Q-5 -1 0 -1Q5 -1 5 7Z" />
      <circle class="tete" cx="0" cy="-4" r="3.4" />
    {:else if objet === "oeuf"}
      <ellipse rx="4.8" ry="6.3" />
    {:else if objet === "bille"}
      <circle r="5.8" />
      <circle class="reflet" cx="-1.8" cy="-2" r="1.6" />
    {:else if moitie}
      <path d="M0 -6.5A6.5 6.5 0 0 0 0 6.5Z" />
    {:else}
      <circle r="6.5" />
      <circle class="garniture" cx="-2" cy="-1.5" r="1.3" />
      <circle class="garniture" cx="2.2" cy="0.8" r="1.3" />
      <circle class="garniture" cx="-0.8" cy="3" r="1.3" />
    {/if}
  </g>
{/snippet}

<svg viewBox="0 0 {LARGEUR} {hauteur}" role="group" aria-label="Le partage">
  <!-- Le tas. -->
  <rect class="tas" x={MARGE} y="2" width={LARGEUR - 2 * MARGE} height={hauteurDuTas - 2} rx="10" />
  {#each objetsDuTas as place, rang (rang)}
    <!-- L'objet tenu par le doigt est le dernier du tas : on ne le dessine pas à sa place. -->
    {#if !(enMain !== null && rang === reste - 1)}
      {@render dessinDUnObjet(place.x, place.y, 1.7)}
    {/if}
  {/each}
  {#if reste === 0}
    <text class="vide" x={LARGEUR / 2} y={hauteurDuTas / 2 + 6}>{objet === "eleve" ? "plus personne ici" : "aucun reste"}</text>
  {/if}

  <!-- Les cases. -->
  {#each cases as laCase (laCase.rang)}
    {#if auToucherUnGroupe !== null}
      <rect class="case touchable" class:prise={pris[laCase.rang]} x={laCase.x} y={laCase.y} width={largeurDeCase} height={hauteurDeCase} rx="8"
            role="button" tabindex="0" aria-pressed={pris[laCase.rang] === true}
            aria-label={nomDuGroupe + " " + (laCase.rang + 1) + " : " + compte(laCase.effectif)}
            onclick={() => auToucherUnGroupe(laCase.rang)}
            onkeydown={(evenement) => touche(evenement, () => auToucherUnGroupe(laCase.rang))} />
    {:else}
      <rect class="case" class:prise={pris[laCase.rang]} x={laCase.x} y={laCase.y} width={largeurDeCase} height={hauteurDeCase} rx="8" />
    {/if}
    <g class="contenu">
      {#each Array.from({ length: laCase.effectif }, (_, i) => i) as rang (rang)}
        {@const place = placeDansLaCase(laCase, rang)}
        {@render dessinDUnObjet(place.x, place.y, 1)}
      {/each}
      {#if demis}
        {@const place = placeDansLaCase(laCase, laCase.effectif)}
        {@render dessinDUnObjet(place.x, place.y, 1, true)}
      {/if}
    </g>
  {/each}

  <!-- Le tas se touche et se tire : la zone est posée par-dessus ses objets. -->
  {#if auToucherLeTas !== null && reste > 0}
    <rect class="zone" x={MARGE} y="2" width={LARGEUR - 2 * MARGE} height={hauteurDuTas - 2} rx="10"
          role="button" tabindex="0" aria-label={nomDuTas + " : " + compte(reste)}
          use:glisser={{ auDeplacer: deplacer, auLacher: lacher }}
          onkeydown={(evenement) => touche(evenement, auToucherLeTas)} />
  {/if}
  {#if enMain !== null}
    <g class="tenu">{@render dessinDUnObjet(enMain.x, enMain.y, 2)}</g>
  {/if}
</svg>

<style>
  svg { display: block; width: 100%; height: auto; }
  .tas { fill: #efece3; stroke: var(--trait); stroke-width: 1.5; stroke-dasharray: 5 4; }
  .vide { font-size: 12px; text-anchor: middle; fill: var(--encre-douce); }
  .case { fill: #ffffff; stroke: var(--trait); stroke-width: 2; }
  .case.prise { fill: #dbe8fb; stroke: var(--action); stroke-width: 3; }
  .touchable { cursor: pointer; }
  /* Au doigt, pas de cadre noir du navigateur autour de la forme touchée ; au clavier, le contour bleu ci-dessous. */
  .touchable:focus, .zone:focus { outline: none; }
  .touchable:focus-visible { outline: none; stroke: var(--action); stroke-width: 3; }
  /* Les objets ne prennent pas les appuis : ils les laissent à la case ou au tas dessous. */
  .contenu, .tenu, .objet { pointer-events: none; }
  .zone { fill: transparent; cursor: grab; }
  .zone:focus-visible { outline: none; stroke: var(--action); stroke-width: 3; }

  .eleve .corps { fill: #2f6fb5; }
  .eleve .tete { fill: #f1c7a0; stroke: #8a5a34; stroke-width: 0.6; }
  .prise + .contenu .eleve .corps { fill: #e0483a; }   /* le dossard */
  .oeuf ellipse { fill: #fff3d6; stroke: #b48a3a; stroke-width: 1; }
  .bille circle { fill: #3f8f6b; stroke: #1f5a41; stroke-width: 0.8; }
  .bille .reflet { fill: #d9f2e6; stroke: none; }
  .pizza circle, .pizza path { fill: #f0a43c; stroke: #a8501a; stroke-width: 1; }
  .pizza .garniture { fill: #c0392b; stroke: none; }
</style>
