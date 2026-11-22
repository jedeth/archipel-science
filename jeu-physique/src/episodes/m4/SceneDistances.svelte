<!--
  ÉPISODE M4 — ÉTAPE 6 : « LES DEUX DISTANCES »
  =============================================
  LIGNE-MESURE.md, 6.1, étape 6 : « Flèches, devenues "les deux distances" : pour chaque
  point, deux segments, l'un vers le foyer, l'autre vers la directrice. Le joueur déplace
  le point : les deux longueurs restent égales. »

  Dans les autres épisodes, cette étape s'appelle « les flèches ». Ici, les flèches sont
  deux segments : du point à la punaise, et du point à la droite du bas.

  Le joueur déplace un point où il veut. Les deux longueurs sont mesurées et affichées :
    - au-dessus de la courbe, la punaise est plus près ;
    - en dessous, c'est la droite ;
    - sur la courbe, elles sont égales. Le point se pose sur la courbe quand il en est tout
      près, et l'endroit est marqué quand le doigt se lève.
  C'EST LA CONSÉQUENCE MONTRÉE : hors de la courbe, les deux longueurs diffèrent.

  Quand le joueur a essayé trois endroits de la courbe, un endroit au-dessus et un endroit
  en dessous, une question lui demande où sont tous les points « à égale distance ».

  Les mots « foyer » et « directrice » attendent la trouvaille.

  PRÉCAUTION : pendant que le doigt déplace le point, rien ne change de hauteur au-dessus
  du dessin. Les longueurs et les remarques s'affichent dessous.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Choix from "../../composants/Choix.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { hauteurDeLaCourbe, distanceALaPunaise, distanceALaDroite } from "../../lib/coniques.js";
  import { pointDuDoigt } from "../m1/dessin.js";
  import {
    PUNAISE, DEMI_LARGEUR, HAUT_DE_LA_REGLE, PRISE_DE_LA_COURBE, ENDROITS_A_ESSAYER, ECART_ENTRE_ENDROITS,
    QUESTION_DES_DEUX_DISTANCES, ADMIS_DES_DEUX_DISTANCES, creerDistanceALaPunaise, creerDistanceALaDroite
  } from "./donnees.js";
  import { LARGEUR, HAUTEUR, px, py, versLesCarreaux, TRAITS_VERTICAUX, TRAITS_HORIZONTAUX, morceauDeCourbe } from "./dessin.js";

  // auContinuer : appelée à la fin de la scène.
  let { auContinuer } = $props();

  // La courbe entière, écrite une fois pour toutes pour une balise <polyline>.
  const COURBE = morceauDeCourbe(-DEMI_LARGEUR, DEMI_LARGEUR);

  // ---- Où en est le joueur -------------------------------------------------------------------
  // Le point que le joueur déplace, en carreaux. Au départ : au-dessus de la courbe.
  // $state.raw : on remplace le point entier à chaque mouvement.
  let point = $state.raw({ x: 2, y: 4.5 });
  let dessin = $state(null);                 // la balise <svg>, remplie par bind:this
  let tenu = $state(false);                  // le doigt tient-il le point ?
  let marques = $state.raw([]);              // les endroits de la courbe déjà essayés
  let vuAuDessus = $state(false);            // le joueur a-t-il laissé le point au-dessus de la courbe ?
  let vuEnDessous = $state(false);           // … et en dessous ?
  let remarque = $state("");
  let reponse = $state(null);

  // ---- Ce qui se calcule tout seul -----------------------------------------------------------
  // Le point est-il posé sur la courbe ?
  let surLaCourbe = $derived(Math.abs(point.y - hauteurDeLaCourbe(point.x, PUNAISE)) < 1e-9);
  let auDessus = $derived(point.y > hauteurDeLaCourbe(point.x, PUNAISE));
  // Les deux longueurs, affichées au centième de carreau. Sur la courbe, elles sont égales :
  // on prend la même pour les deux, pour que l'arrondi ne les sépare pas.
  let versLaPunaise = $derived(distanceALaPunaise(point, PUNAISE));
  let versLaDroite = $derived(surLaCourbe ? versLaPunaise : distanceALaDroite(point, PUNAISE));
  let valeurPunaise = $derived(creerDistanceALaPunaise(versLaPunaise));
  let valeurDroite = $derived(creerDistanceALaDroite(versLaDroite));

  let assezVu = $derived(marques.length >= ENDROITS_A_ESSAYER && vuAuDessus && vuEnDessous);
  let juste = $derived(reponse !== null && reponse.id === QUESTION_DES_DEUX_DISTANCES.bonne);

  // Le doigt se pose : il saisit le point, où qu'il soit sur le dessin.
  function poser(evenement) {
    if (juste) { return; }
    tenu = true;
    dessin.setPointerCapture(evenement.pointerId);       // le dessin garde le doigt même s'il en sort
    bouger(evenement);
  }

  // Le doigt bouge : le point le suit, sans sortir du quadrillage.
  function bouger(evenement) {
    if (!tenu) { return; }
    const doigt = versLesCarreaux(pointDuDoigt(dessin, evenement, LARGEUR, HAUTEUR));
    const x = Math.min(DEMI_LARGEUR, Math.max(-DEMI_LARGEUR, doigt.x));
    let y = Math.min(HAUT_DE_LA_REGLE, Math.max(-PUNAISE + 0.3, doigt.y));
    // Tout près de la courbe, le point s'y pose.
    const courbe = hauteurDeLaCourbe(x, PUNAISE);
    if (Math.abs(y - courbe) <= PRISE_DE_LA_COURBE) { y = courbe; }
    point = { x: x, y: y };
    remarque = "";
  }

  // Le doigt se lève : on note ce que le joueur vient d'essayer.
  function lacher() {
    if (!tenu) { return; }
    tenu = false;
    if (!surLaCourbe) {
      if (auDessus) { vuAuDessus = true; } else { vuEnDessous = true; }
      return;
    }
    // Sur la courbe : l'endroit est marqué, s'il n'est pas tout près d'une autre marque.
    // "some" : y a-t-il au moins une marque trop proche ?
    const tropPres = marques.some((marque) => Math.abs(marque.x - point.x) < ECART_ENTRE_ENDROITS);
    if (tropPres) {
      remarque = "Tu as déjà essayé tout près d'ici. Essaie un autre endroit de la courbe.";
      return;
    }
    marques = [...marques, point];             // les trois points recopient l'ancienne liste
  }

  // Ce qu'il reste à essayer, dit en une phrase.
  let resteAFaire = $derived.by(() => {
    const restes = [];
    if (marques.length < ENDROITS_A_ESSAYER) { restes.push((ENDROITS_A_ESSAYER - marques.length) + " endroit(s) sur la courbe"); }
    if (!vuAuDessus) { restes.push("un endroit au-dessus de la courbe"); }
    if (!vuEnDessous) { restes.push("un endroit en dessous"); }
    return restes.join(", ");
  });
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Un point, et deux segments : l'un va à la punaise, l'autre descend tout droit vers la
    droite du bas.
    <strong>Déplace le point : sur la courbe en {ENDROITS_A_ESSAYER} endroits, puis au-dessus, puis en dessous. Compare les deux longueurs.</strong>
  </div>

  <!-- touch-action: none (dans le style) : le doigt qui déplace le point ne fait pas défiler la page. -->
  <svg bind:this={dessin} viewBox="0 0 {LARGEUR} {HAUTEUR}" class="dessin" role="img"
       aria-label="La courbe, la punaise et la droite du bas. Un point est relié à la punaise et à la droite par deux segments."
       onpointerdown={poser} onpointermove={bouger} onpointerup={lacher} onpointercancel={lacher}>
    {#each TRAITS_VERTICAUX as x (x)}
      <line x1={px(x)} y1={py(-PUNAISE)} x2={px(x)} y2={py(HAUT_DE_LA_REGLE)} class="quadrillage" />
    {/each}
    {#each TRAITS_HORIZONTAUX as y (y)}
      <line x1={px(-DEMI_LARGEUR)} y1={py(y)} x2={px(DEMI_LARGEUR)} y2={py(y)} class="quadrillage" />
    {/each}
    <line x1={px(-DEMI_LARGEUR) - 6} y1={py(-PUNAISE)} x2={px(DEMI_LARGEUR) + 6} y2={py(-PUNAISE)} class="droite" />
    <polyline points={COURBE} class="courbe" />

    <!-- Les endroits de la courbe déjà essayés. -->
    {#each marques as marque, i (i)}
      <circle cx={px(marque.x)} cy={py(marque.y)} r="6" class="marque" />
    {/each}

    <!-- Les deux segments : vers la punaise (orange), vers la droite du bas (bleu). -->
    <line x1={px(point.x)} y1={py(point.y)} x2={px(0)} y2={py(PUNAISE)} class="segment punaise-segment" />
    <line x1={px(point.x)} y1={py(point.y)} x2={px(point.x)} y2={py(-PUNAISE)} class="segment droite-segment" />
    <circle cx={px(0)} cy={py(PUNAISE)} r="6" class="punaise" />
    <circle cx={px(point.x)} cy={py(point.y)} r="18" class="halo" />
    <circle cx={px(point.x)} cy={py(point.y)} r="8" class="point" class:pose={surLaCourbe} />
  </svg>

  <div class="ecran-panneau">
    <div class="valeurs">
      <!-- Chaque longueur reste collée à sa pastille de couleur, même si la ligne se replie. -->
      <span class="paire"><span class="pastille orange"></span><ValeurAffichee valeur={valeurPunaise} /></span>
      <span class="paire"><span class="pastille bleue"></span><ValeurAffichee valeur={valeurDroite} /></span>
    </div>
    <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
    <p class="ecran-note constat" aria-live="polite">
      {#if remarque !== ""}{remarque}
      {:else if surLaCourbe}Sur la courbe : les deux longueurs sont égales.
      {:else if auDessus}Au-dessus de la courbe : la punaise est plus près que la droite.
      {:else}En dessous de la courbe : la droite est plus près que la punaise.{/if}
    </p>

    {#if !assezVu}
      <p class="ecran-note">Il te reste à essayer : {resteAFaire}.</p>
    {:else}
      <p class="demande">{QUESTION_DES_DEUX_DISTANCES.demande}</p>
      <Choix reponses={QUESTION_DES_DEUX_DISTANCES.reponses} choisie={reponse} bloque={juste} enColonne auChoisir={(choix) => { reponse = choix; }} />
      {#if reponse !== null}
        <p class="ecran-encadre" class:detour={!juste} aria-live="polite">{reponse.commentaire}</p>
      {/if}
      {#if juste}
        <Admis phrases={ADMIS_DES_DEUX_DISTANCES} />
        <button class="bouton-principal" onclick={auContinuer}>L'écrire en formule</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  .dessin { display: block; width: 100%; max-width: 420px; margin: 0 auto; background: #ffffff; border-radius: 12px; touch-action: none; user-select: none; -webkit-user-select: none; }
  .quadrillage { stroke: #e3e0d6; stroke-width: 1; }
  .droite { stroke: var(--encre); stroke-width: 3; stroke-linecap: round; }
  .courbe { fill: none; stroke: var(--calculee); stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
  .punaise { fill: var(--repere); stroke: #ffffff; stroke-width: 2; }
  .marque { fill: var(--lue); stroke: #ffffff; stroke-width: 2; }
  .segment { stroke-width: 3; stroke-linecap: round; }
  .punaise-segment { stroke: #e65100; }
  .droite-segment { stroke: #1565a8; }
  .halo { fill: rgba(31, 36, 48, 0.12); }
  .point { fill: var(--encre); stroke: #ffffff; stroke-width: 2; }
  .point.pose { fill: var(--lue); }

  .valeurs { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; justify-content: center; }
  /* Une petite pastille de couleur rappelle quel segment va avec quelle longueur. */
  .pastille { width: 12px; height: 12px; border-radius: 50%; }
  .pastille.orange { background: #e65100; }
  .pastille.bleue { background: #1565a8; }
  .paire { display: inline-flex; align-items: center; gap: 6px; }
  /* min-height : la phrase change de longueur ; on lui réserve sa place. */
  .constat { min-height: 1.5em; }
  .demande { margin: 0; font-weight: 700; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
