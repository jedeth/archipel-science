<!--
  ÎLE « LES PARTS DU GÂTEAU » — COMPOSANT « BANDE »
  =================================================
  La bande de papier de l'étape 4 : elle va de 0 à 1. On la plie en pas égaux, on y pose des
  étiquettes. C'est la droite graduée, avant qu'on lui donne ce nom.

  Utilisation :
    <Bande pas={4} etiquettes={[{ place: 0.5, texte: "1/2" }]} sauts={3}
           auToucherUnTrait={(rang) => …} />

  CE QU'ELLE SAIT MONTRER :
    pas          : en combien de pas égaux elle est pliée (1 : pas encore pliée) ;
    etiquettes   : les noms posés sous les traits, [{ place, texte }]. « place » va de 0 à 1.
                   Deux étiquettes à la même place se rangent l'une sous l'autre ;
    marque       : un petit triangle au-dessus de la bande, là où le joueur a parié ;
    sauts        : le nombre de pas déjà franchis depuis 0, dessinés en arcs ;
    gauche, droite : ce qui est écrit aux deux bouts (« 0 » et « 1 », sauf sous la loupe).

  CE QU'ON PEUT TOUCHER, si la fonction est donnée :
    auToucherLaBande(place)  : n'importe où sur la bande ; « place » va de 0 à 1 ;
    auToucherUnTrait(rang)   : un trait de pliage ; le rang 0 est le bord gauche.
-->
<script>
  import { pointDansLeDessin } from "./glisser.js";

  let {
    pas = 1,
    etiquettes = [],
    marque = null,
    sauts = 0,
    gauche = "0",
    droite = "1",
    auToucherLaBande = null,
    auToucherUnTrait = null
  } = $props();

  // La bande dans le dessin : du bord gauche G au bord droit D, entre les hauteurs H et B.
  const G = 24;
  const D = 292;
  const H = 50;
  const B = 72;

  let dessin = $state();   // la balise <svg>

  // L'abscisse d'une place de la bande (0 : bord gauche, 1 : bord droit).
  function x(place) {
    return G + place * (D - G);
  }

  // Les traits : un par pas, bords compris.
  let traits = $derived(Array.from({ length: pas + 1 }, (_, rang) => rang));

  // Les étiquettes, avec leur rangée : la deuxième posée à une place va sous la première.
  let posees = $derived(etiquettes.map((etiquette, i) => ({
    ...etiquette,
    rangee: etiquettes.slice(0, i).filter((autre) => Math.abs(autre.place - etiquette.place) < 1e-9).length
  })));

  // La largeur de la zone à toucher autour d'un trait : jamais plus qu'un pas, sinon deux
  // zones voisines se chevaucheraient.
  let largeurDeZone = $derived(Math.min(52, (D - G) / pas));

  // Une étiquette est assez large pour son texte : « 1/1024 » prend plus de place que « 1/2 ».
  function largeurDEtiquette(texte) {
    return Math.max(34, texte.length * 8 + 10);
  }

  function toucherLaBande(evenement) {
    const point = pointDansLeDessin(dessin, evenement);
    const place = Math.min(1, Math.max(0, (point.x - G) / (D - G)));
    auToucherLaBande(place);
  }

  function touche(evenement, rang) {
    if (evenement.key === "Enter" || evenement.key === " ") {
      evenement.preventDefault();
      auToucherUnTrait(rang);
    }
  }
</script>

<svg bind:this={dessin} viewBox="0 0 320 120" role="group" aria-label={"Une bande de papier, de " + gauche + " à " + droite}>
  <!-- Les sauts : un arc par pas franchi depuis 0. -->
  {#each Array.from({ length: sauts }, (_, i) => i) as saut (saut)}
    <path class="saut" d={`M${x(saut / pas)} ${H - 4}Q${x((saut + 0.5) / pas)} ${H - 34} ${x((saut + 1) / pas)} ${H - 4}`} />
  {/each}

  <!-- La bande. -->
  <rect class="papier" x={G} y={H} width={D - G} height={B - H} rx="3" />
  {#each traits as rang (rang)}
    <line class="trait" class:bord={rang === 0 || rang === pas} x1={x(rang / pas)} y1={H - 4} x2={x(rang / pas)} y2={B + 4} />
  {/each}

  <!-- Les deux bouts. -->
  <text class="bout" x={G} y={B + 22}>{gauche}</text>
  <text class="bout" x={D} y={B + 22}>{droite}</text>

  <!-- Les étiquettes posées. -->
  {#each posees as etiquette (etiquette.texte)}
    <g class="etiquette">
      <rect x={x(etiquette.place) - largeurDEtiquette(etiquette.texte) / 2} y={B + 8 + etiquette.rangee * 21} width={largeurDEtiquette(etiquette.texte)} height="19" rx="5" />
      <text x={x(etiquette.place)} y={B + 22 + etiquette.rangee * 21}>{etiquette.texte}</text>
    </g>
  {/each}

  <!-- La marque du pari. -->
  {#if marque !== null}
    <path class="marque" d={`M${x(marque) - 8} ${H - 20}L${x(marque) + 8} ${H - 20}L${x(marque)} ${H - 5}Z`} />
  {/if}

  <!-- Ce qu'on touche : posé en dernier, donc par-dessus le reste. -->
  {#if auToucherLaBande !== null}
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
    <rect class="zone bande" x={G} y={H - 24} width={D - G} height={B - H + 48} onclick={toucherLaBande} />
  {/if}
  {#if auToucherUnTrait !== null}
    {#each traits as rang (rang)}
      <rect class="zone" x={x(rang / pas) - largeurDeZone / 2} y={H - 22} width={largeurDeZone} height={B - H + 44} rx="6"
            role="button" tabindex="0" aria-label={"trait " + rang + " sur " + pas}
            onclick={() => auToucherUnTrait(rang)} onkeydown={(evenement) => touche(evenement, rang)} />
    {/each}
  {/if}
</svg>

<style>
  svg { display: block; width: 100%; height: auto; }
  .papier { fill: #fff8e1; stroke: #9a7b2f; stroke-width: 2; }
  .trait { stroke: #9a7b2f; stroke-width: 2; stroke-dasharray: 3 3; }
  .trait.bord { stroke-dasharray: none; stroke-width: 3; }
  .bout { font-size: 15px; font-weight: 700; text-anchor: middle; fill: var(--encre); }
  .etiquette rect { fill: var(--action); }
  .etiquette text { font-size: 13px; font-weight: 700; text-anchor: middle; fill: #ffffff; }
  .saut { fill: none; stroke: var(--action); stroke-width: 2.5; stroke-linecap: round; }
  .marque { fill: var(--admise); }
  .zone { fill: transparent; cursor: pointer; }
  /* Au doigt, pas de cadre noir du navigateur autour de la forme touchée ; au clavier, le contour bleu ci-dessous. */
  .zone:focus { outline: none; }
  .zone:focus-visible { outline: none; stroke: var(--action); stroke-width: 2; }
</style>
