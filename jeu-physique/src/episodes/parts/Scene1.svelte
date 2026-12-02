<!--
  ÉTAPE 1 « LA DERNIÈRE PART » — LA SCÈNE
  =======================================
  Un gâteau, six invités, un couteau. Le joueur coupe d'abord À LA MAIN : six coups de
  couteau, là où il touche. Les parts sortent inégales, et l'invité qui reçoit la plus
  petite fait la tête. Alors on sort le COUPE-GÂTEAU, qui coupe en parts égales : il reste à
  choisir le bon nombre. Cinq parts partent, une reste : comment l'appeler ? C'est le pari.

  La scène passe par cinq phases :
    "main"    : couper à la main, six coups ;
    "inegal"  : le résultat, et la tête de l'invité mal servi ;
    "coupe"   : le coupe-gâteau, de 2 à 12 parts ;
    "service" : cinq parts partent, l'une après l'autre ;
    "pari"    : le nom de la dernière part.
-->
<script>
  import { onDestroy } from "svelte";
  import Plat from "./Plat.svelte";
  import Coupe from "./Coupe.svelte";
  import Fraction from "./Fraction.svelte";
  import Choix from "../../composants/Choix.svelte";
  import { pointDansLeDessin } from "./glisser.js";
  import { ACCROCHES, INVITES, PARI_1 } from "./donnees.js";
  import {
    fraction, partsEgales, partsDesCoupes, rangDeLaPlusPetite, sontDesPartsEgales,
    ecartEnTours, tourDuPoint, pointDuBord
  } from "../../lib/parts.js";

  let { auContinuer } = $props();   // la fonction appelée par le bouton « À toi »

  // Le gâteau dans le dessin.
  const CX = 160;
  const CY = 126;
  const R = 76;
  const R_DES_INVITES = 109;
  // Deux coups de couteau plus proches que cela (en tours) se confondent : on refuse.
  const ECART_MINIMAL = 0.035;

  let phase = $state("main");
  let dessin = $state();            // la balise <svg>
  let coupes = $state([]);          // les coups de couteau, en tours
  let tropPres = $state(false);     // true : le dernier appui était trop près d'un coup
  let nombre = $state(2);           // le réglage du coupe-gâteau
  let essaye = $state(false);       // true : le joueur a voulu servir avec un mauvais nombre
  let servies = $state(0);          // combien de parts sont parties
  let pari = $state(null);          // la réponse choisie au pari

  // ---- Phase « main » --------------------------------------------------------------------
  function coupDeCouteau(evenement) {
    if (phase !== "main") return;
    const point = pointDansLeDessin(dessin, evenement);
    const tour = tourDuPoint(CX, CY, point.x, point.y);
    tropPres = coupes.some((coupe) => ecartEnTours(coupe, tour) < ECART_MINIMAL);
    if (tropPres) return;
    coupes = [...coupes, tour];
    if (coupes.length === INVITES) phase = "inegal";
  }

  function reessayer() {
    coupes = [];
    tropPres = false;
    phase = "main";
  }

  let partsALaMain = $derived(partsDesCoupes(coupes));
  let laPlusPetite = $derived(rangDeLaPlusPetite(partsALaMain));
  let belleMain = $derived(coupes.length === INVITES && sontDesPartsEgales(partsALaMain));

  // ---- Phase « coupe » -------------------------------------------------------------------
  function prendreLeCoupeGateau() {
    essaye = false;
    phase = "coupe";
  }

  function servir() {
    if (nombre !== INVITES) {
      essaye = true;
      return;
    }
    phase = "service";
    servirLaSuivante();
  }

  // Changer le réglage efface la remarque sur l'essai précédent.
  $effect(() => {
    nombre;
    essaye = false;
  });

  // ---- Phase « service » : une part part toutes les 450 millisecondes --------------------
  let minuterie = null;
  function servirLaSuivante() {
    minuterie = setTimeout(() => {
      servies += 1;
      if (servies < INVITES - 1) servirLaSuivante();
      else phase = "pari";
    }, 450);
  }
  // Si le joueur quitte l'écran pendant le service, on arrête la minuterie.
  onDestroy(() => clearTimeout(minuterie));

  // ---- Ce que le dessin montre -----------------------------------------------------------
  let parts = $derived(phase === "main" || phase === "inegal" ? partsALaMain : partsEgales(nombre));

  let etats = $derived.by(() => {
    if (phase === "inegal" && !belleMain) {
      return parts.map((part, rang) => (rang === laPlusPetite ? "choisie" : "pleine"));
    }
    if (phase === "service" || phase === "pari") {
      // Les parts servies sont parties ; au moment du pari, la dernière est entourée.
      return parts.map((part, rang) => {
        if (rang < servies) return "prise";
        return phase === "pari" ? "choisie" : "pleine";
      });
    }
    return [];
  });

  // Les invités : en face du milieu de chaque part quand il y en a six, sinon à leur place
  // autour de la table.
  let invites = $derived(Array.from({ length: INVITES }, (_, rang) => {
    const enFace = parts.length === INVITES ? (parts[rang].debut + parts[rang].fin) / 2 : (rang + 0.5) / INVITES;
    let humeur = "attend";
    if (phase === "inegal") humeur = !belleMain && rang === laPlusPetite ? "fache" : "content";
    if ((phase === "service" || phase === "pari") && rang < servies) humeur = "content";
    return { ...pointDuBord(CX, CY, R_DES_INVITES, enFace), humeur };
  }));

  // À la main, tant qu'on n'a pas six coups, on montre les coups eux-mêmes.
  let traitsDeCouteau = $derived(phase === "main" ? coupes.map((coupe) => pointDuBord(CX, CY, R, coupe)) : []);
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#each ACCROCHES.parts1 as phrase (phrase)}<p>{phrase}</p>{/each}
  </div>

  <svg bind:this={dessin} class="scene" viewBox="0 0 320 252" role="img"
       aria-label="Un gâteau au chocolat sur une table, six invités autour">
    {#each invites as invite, rang (rang)}
      <g class="invite {invite.humeur}" transform={`translate(${invite.x} ${invite.y})`}>
        <circle r="13" />
        <circle class="oeil" cx="-4.5" cy="-3" r="1.6" />
        <circle class="oeil" cx="4.5" cy="-3" r="1.6" />
        {#if invite.humeur === "content"}
          <path class="bouche" d="M-5 3Q0 9 5 3" />
        {:else if invite.humeur === "fache"}
          <path class="bouche" d="M-5 7Q0 2 5 7" />
          <path class="bouche" d="M-7 -8L-2 -6M7 -8L2 -6" />
        {:else}
          <path class="bouche" d="M-4 5L4 5" />
        {/if}
      </g>
    {/each}

    <Plat cx={CX} cy={CY} r={R} {parts} {etats} genre="gateau" />
    {#if phase === "main"}
      <!-- Chaque coup de couteau laisse sa trace, du centre jusqu'au bord. -->
      {#each traitsDeCouteau as bout, rang (rang)}
        <line class="coup" x1={CX} y1={CY} x2={bout.x} y2={bout.y} />
      {/each}
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
      <circle cx={CX} cy={CY} r={R + 8} class="zone" onclick={coupDeCouteau} />
    {/if}
  </svg>

  <div class="ecran-panneau">
    {#if phase === "main"}
      <p class="ecran-encadre">Touche le gâteau là où tu veux couper : du bord jusqu'au centre, six fois.</p>
      <p class="ecran-note" role="status">Coups de couteau : {coupes.length} sur {INVITES}{#if tropPres}. Trop près d'un autre coup : vise ailleurs.{/if}</p>
      <button class="bouton-secondaire" onclick={prendreLeCoupeGateau}>Prendre le coupe-gâteau</button>

    {:else if phase === "inegal"}
      {#if belleMain}
        <p class="ecran-encadre" role="status">Quelle main ! Tes six parts sont presque égales. Pour en être sûr, prends quand même le coupe-gâteau.</p>
      {:else}
        <p class="ecran-encadre" role="status">Six morceaux, mais pas six parts égales. Le plus petit est entouré : son invité fait la tête.</p>
      {/if}
      <button class="bouton-principal" onclick={prendreLeCoupeGateau}>Prendre le coupe-gâteau</button>
      <button class="bouton-secondaire" onclick={reessayer}>Réessayer à la main</button>

    {:else if phase === "coupe"}
      <p class="ecran-encadre">Le coupe-gâteau coupe en parts égales. À toi de choisir combien.</p>
      <Coupe bind:nombre />
      {#if essaye && nombre < INVITES}
        <p class="ecran-note" role="status">Avec {nombre} parts, {INVITES - nombre} {INVITES - nombre > 1 ? "invités n'auraient rien" : "invité n'aurait rien"}.</p>
      {:else if essaye}
        <p class="ecran-note" role="status">Avec {nombre} parts, il y aurait {nombre - INVITES} {nombre - INVITES > 1 ? "parts en trop" : "part en trop"} à se disputer.</p>
      {/if}
      <button class="bouton-principal" onclick={servir}>Servir les invités</button>

    {:else if phase === "service"}
      <p class="ecran-encadre" role="status">Six parts égales : personne n'est jaloux. Les invités se servent…</p>

    {:else}
      <p class="ecran-encadre">Cinq invités sont servis. Il reste une part dans le plat.</p>
      <p class="question">{PARI_1.question}</p>
      <Choix reponses={PARI_1.reponses} choisie={pari === null ? null : { id: pari }} bloque={pari !== null} enColonne auChoisir={(reponse) => { pari = reponse.id; }} />
      {#if pari !== null}
        <p class="ecran-encadre" role="status">{PARI_1.relectures[pari]}</p>
        <div class="ecran-encadre ecriture">
          <Fraction f={fraction(1, INVITES)} grande />
          <p>Un sixième s'écrit comme cela. Le 6 du bas : le gâteau est coupé en 6 parts égales. Le 1 du haut : on parle d'une part.</p>
        </div>
        <button class="bouton-principal" onclick={auContinuer}>À toi</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  .ecran-consigne p { margin: 0 0 4px 0; }
  .ecran-consigne p:last-child { margin-bottom: 0; }
  .scene { display: block; width: 100%; height: auto; margin-top: 8px; }
  .coup { stroke: #fff4e0; stroke-width: 3; stroke-linecap: round; }
  .zone { fill: transparent; cursor: crosshair; }
  .invite circle { fill: #f6d7b0; stroke: #8a5a34; stroke-width: 1.5; }
  .invite .oeil { fill: #3a2a1c; stroke: none; }
  .invite .bouche { fill: none; stroke: #3a2a1c; stroke-width: 1.8; stroke-linecap: round; }
  .invite.fache circle { fill: #f3b6a6; }
  .invite.fache .oeil { fill: #3a2a1c; }
  .question { margin: 4px 0 0 0; font-size: 17px; font-weight: 700; text-align: center; }
  .ecran-encadre { margin: 0; }
  .ecriture { display: flex; align-items: center; gap: 14px; }
  .ecriture p { margin: 0; font-size: 15px; line-height: 1.4; }
</style>
