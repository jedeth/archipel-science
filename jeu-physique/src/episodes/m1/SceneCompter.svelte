<!--
  ÉPISODE M1 — MANIPULATION, PHASE « COMPTER » (5.1)
  ==================================================
  LIGNE-MESURE.md, 3.4, phase 5.1 : « Le grand carré est penché : ses carreaux ne sont pas
  entiers. Découpe-le en morceaux que tu sais compter. » Le geste attendu : toucher les
  quatre triangles qui restent dans les coins d'un cadre de 7 sur 7. On lit alors
  49 − 4 × 6 = 25.

  La mauvaise piste est montrée par sa conséquence : si le joueur touche l'intérieur du
  carré, l'application colore ses carreaux entiers (13 seulement) et laisse en blanc tous
  les morceaux qui manquent.

  Point fragile signalé par le scénario (3.10) : cette phase peut bloquer. Un bouton
  « Un indice » allume le cadre.
-->
<script>
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Grille from "./Grille.svelte";
  import { enPoints } from "./dessin.js";
  import { carrePenche, coinsDuCadre, carreauxEntiers } from "../../lib/geoplan.js";
  import { COTE_A, COTE_B, creerCadre, creerCoin, creerGrandCarre } from "./donnees.js";

  // auContinuer reçoit une page de carnet : { grandCarre: la valeur calculée }.
  let { auContinuer } = $props();

  // ---- Le dessin ---------------------------------------------------------------------------
  const PAS = 44;
  const X0 = 16;
  const Y0 = 4;
  const TAILLE = COTE_A + COTE_B;                    // le cadre mesure 7 carreaux de côté

  const CARRE = carrePenche(COTE_A, COTE_B);          // les quatre sommets du carré penché
  const COINS = coinsDuCadre(COTE_A, COTE_B);         // les quatre triangles des coins
  const ENTIERS = carreauxEntiers(CARRE, TAILLE);     // les carreaux entiers du carré penché

  // Le milieu d'un triangle : la moyenne de ses trois sommets, dans le dessin.
  function milieu(triangle) {
    return {
      x: X0 + ((triangle[0].x + triangle[1].x + triangle[2].x) / 3) * PAS,
      y: Y0 + ((triangle[0].y + triangle[1].y + triangle[2].y) / 3) * PAS
    };
  }

  // ---- Ce que le joueur a fait ---------------------------------------------------------------
  // Pour chaque coin : a-t-il été retiré ? Quatre « non » au départ.
  let retires = $state([false, false, false, false]);
  let entiersMontres = $state(false);     // a-t-il touché l'intérieur du carré ?
  let indice = $state(false);             // a-t-il demandé l'indice ?

  // Le nombre de coins retirés. "filter(Boolean)" ne garde que les « oui ».
  let nombreRetires = $derived(retires.filter(Boolean).length);
  let fini = $derived(nombreRetires === 4);

  // Les valeurs du décompte, avec leur origine, créées une seule fois pour cette scène.
  const cadre = creerCadre();
  const coin = creerCoin();
  const grandCarre = creerGrandCarre(cadre, coin);

  function retirer(numero) {
    retires[numero] = true;
  }

  // Au clavier, Entrée ou la barre d'espace valent un toucher.
  function auClavier(evenement, action) {
    if (evenement.key === "Enter" || evenement.key === " ") {
      evenement.preventDefault();
      action();
    }
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Le grand carré est penché : ses carreaux sont coupés par ses bords. Découpe la figure
    en morceaux que tu sais compter. <strong>Touche ce que tu sais compter.</strong>
  </div>

  <svg viewBox="0 0 340 316" class="dessin" role="group" aria-label="Le grand carré, penché, dans un cadre de 7 carreaux sur 7.">
    <Grille colonnes={TAILLE} lignes={TAILLE} pas={PAS} x={X0} y={Y0} />

    <!-- Le carré penché. Le toucher montre ses carreaux entiers. -->
    <polygon points={enPoints(CARRE, PAS, X0, Y0)} class="grand" role="button" tabindex="0"
             aria-label="L'intérieur du grand carré"
             onclick={() => { entiersMontres = true; }}
             onkeydown={(evenement) => auClavier(evenement, () => { entiersMontres = true; })} />

    <!-- Ses carreaux entiers, colorés si le joueur a touché l'intérieur.
         pointer-events="none" : le doigt passe au travers, ils ne gênent aucun toucher. -->
    {#if entiersMontres && !fini}
      {#each ENTIERS as c (c.colonne + "-" + c.ligne)}
        <rect x={X0 + c.colonne * PAS + 3} y={Y0 + c.ligne * PAS + 3} width={PAS - 6} height={PAS - 6} rx="4" class="entier" pointer-events="none" />
      {/each}
    {/if}

    <!-- Les quatre triangles des coins. Chacun se touche pour être retiré. -->
    {#each COINS as triangle, numero (numero)}
      <polygon points={enPoints(triangle, PAS, X0, Y0)} class="coin" class:retire={retires[numero]} role="button" tabindex="0"
               aria-label={"Le triangle du coin numéro " + (numero + 1)} aria-pressed={retires[numero]}
               onclick={() => retirer(numero)}
               onkeydown={(evenement) => auClavier(evenement, () => retirer(numero))} />
      {#if retires[numero]}
        <text x={milieu(triangle).x} y={milieu(triangle).y + 6} class="six" pointer-events="none">6</text>
      {/if}
    {/each}

    <!-- Le cadre de 7 sur 7 : il s'allume avec l'indice, ou dès qu'un coin est retiré. -->
    {#if indice || nombreRetires > 0}
      <rect x={X0} y={Y0} width={TAILLE * PAS} height={TAILLE * PAS} class="cadre" pointer-events="none" />
    {/if}
  </svg>

  <div class="ecran-panneau">
    {#if fini}
      <!-- Le décompte, écrit avec les trois valeurs : on peut toucher chacune pour voir d'où elle vient. -->
      <p class="decompte" aria-live="polite">
        <ValeurAffichee valeur={cadre} avecSymbole={false} /> − 4 × <ValeurAffichee valeur={coin} avecSymbole={false} />
        = <ValeurAffichee valeur={grandCarre} avecSymbole={false} />
      </p>
      <p class="ecran-encadre">
        Le cadre entier, moins ses quatre coins : il reste le grand carré, 25 carreaux. Tu
        ne les as pas comptés un par un : tu as compté autour, puis soustrait.
      </p>
      <button class="bouton-principal" onclick={() => auContinuer({ grandCarre: grandCarre })}>Comparer</button>
    {:else}
      {#if nombreRetires > 0}
        <p class="ecran-note" aria-live="polite">
          Un coin : la moitié d'un rectangle de 3 sur 4, donc 6 carreaux. Coins retirés : {nombreRetires} sur 4.
        </p>
      {:else if entiersMontres}
        <p class="ecran-encadre detour" aria-live="polite">
          13 carreaux entiers seulement. Pourtant le carré est plus grand : tous les
          morceaux restés blancs lui appartiennent aussi, et ils sont difficiles à compter.
          Et autour du carré, qu'est-ce qui se compte bien ?
        </p>
      {/if}
      {#if indice && nombreRetires === 0}
        <p class="ecran-encadre" aria-live="polite">
          Le cadre qui entoure le carré est droit : 7 rangées de 7 carreaux. Il contient
          le grand carré, et quatre triangles en trop, dans les coins.
        </p>
      {/if}
      {#if !indice && nombreRetires === 0}
        <button class="bouton-secondaire" onclick={() => { indice = true; }}>Un indice</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  .dessin { display: block; width: 100%; height: auto; user-select: none; -webkit-user-select: none; }

  .grand { fill: rgba(230, 81, 0, 0.16); stroke: #e65100; stroke-width: 3; stroke-linejoin: round; cursor: pointer; }
  .entier { fill: rgba(230, 81, 0, 0.55); }
  .coin { fill: transparent; stroke: transparent; stroke-width: 2; cursor: pointer; }
  .coin.retire { fill: rgba(106, 63, 160, 0.30); stroke: var(--calculee); }
  .six { font-size: 18px; font-weight: 700; fill: var(--calculee); text-anchor: middle; }
  .cadre { fill: none; stroke: var(--action); stroke-width: 4; }
  /* Le clavier montre où il est : un contour bleu sur la figure sélectionnée. */
  .grand:focus, .coin:focus { outline: none; }
  .grand:focus-visible, .coin:focus-visible { stroke: var(--action); stroke-width: 4; }

  .decompte { margin: 0; text-align: center; line-height: 2.4; font-size: 16px; font-weight: 600; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
