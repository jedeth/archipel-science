<!--
  ÉPISODE M6 — ÉTAPE 6 : « LES FORMES SUPERPOSÉES »
  =================================================
  LIGNE-MESURE.md, 8.2, étape 6 : « Flèches, devenues "les formes superposées" : la corde
  pincée au tiers prend une forme ; elle est la somme de formes simples. »

  Dans les autres épisodes, cette étape s'appelle « les flèches ». Ici, ce qu'on regarde est
  une somme : la corde pincée (un triangle, en pointillés gris) et des « formes simples »,
  des vagues régulières à 1, 2, 3… ventres. Le joueur les ajoute une à une ; la somme (en
  violet) ressemble de plus en plus au triangle.

  Chaque forme simple vibre à sa propre fréquence : la numéro 2 deux fois plus vite que la
  numéro 1, la numéro 3 trois fois plus vite. Quand le joueur en ajoute une, le téléphone
  joue sa note.

  UNE SURPRISE : la forme numéro 3 a un point immobile au tiers de la corde, là où elle est
  pincée. Sa part est nulle : elle n'est pas dans la corde pincée au tiers.

  Les calculs sont dans src/lib/monocorde.js ; un test y vérifie que la somme s'approche
  bien du triangle.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { jouerNote } from "./son.js";
  import { formePincee, formeSimple, partDeLaForme, sommeDesFormes, courbe } from "../../lib/monocorde.js";
  import { FREQUENCE_A_VIDE, ENDROIT_PINCE, FORMES_PROPOSEES, FORMES_DEMANDEES, ADMIS_DES_FORMES, creerEndroitPince, creerPart } from "./donnees.js";

  // auContinuer : appelée à la fin de la scène.
  let { auContinuer } = $props();

  // ---- Le dessin -----------------------------------------------------------------------------
  const LARGEUR = 340;
  const HAUTEUR = 190;
  const GAUCHE = 30;                    // où est le bout gauche de la corde
  const DROITE = 310;
  const REPOS = 140;                    // la hauteur de la corde au repos, dans le dessin
  const TIRAGE = 100;                   // de combien la corde est tirée, en unités du dessin
  // Place un point de la corde dans le dessin : x va de 0 à 1 ; y est la hauteur (1 : le sommet du triangle).
  function px(x) { return GAUCHE + x * (DROITE - GAUCHE); }
  function py(y) { return REPOS - y * TIRAGE; }
  // Écrit une courbe pour une balise <polyline> : "x1,y1 x2,y2 …".
  function enPoints(fonction) {
    return courbe(fonction).map((point) => px(point.x).toFixed(1) + "," + py(point.y).toFixed(1)).join(" ");
  }
  // Le triangle de la corde pincée, écrit une fois pour toutes.
  const TRIANGLE = enPoints((x) => formePincee(x, ENDROIT_PINCE));

  // ---- Où en est le joueur -------------------------------------------------------------------
  // Les numéros des formes simples déjà ajoutées. $state.raw : la liste est remplacée à chaque ajout.
  let ajoutees = $state.raw([]);
  // La prochaine forme à ajouter, ou null s'il n'en reste pas.
  let prochaine = $derived(FORMES_PROPOSEES[ajoutees.length] ?? null);
  // La dernière forme ajoutée, ou null.
  let derniere = $derived(ajoutees.length === 0 ? null : ajoutees[ajoutees.length - 1]);
  let assez = $derived(ajoutees.length >= FORMES_DEMANDEES);

  // Les courbes, recalculées quand une forme est ajoutée.
  let somme = $derived(enPoints((x) => sommeDesFormes(ajoutees, x, ENDROIT_PINCE)));
  let formeSeule = $derived(derniere === null ? "" : enPoints((x) => partDeLaForme(derniere, ENDROIT_PINCE) * formeSimple(derniere, x)));

  // Les parts des formes ajoutées, avec leur origine.
  const endroit = creerEndroitPince();
  // Une part est-elle nulle ? (À une poussière de calcul près.)
  function estNulle(numero) { return Math.abs(partDeLaForme(numero, ENDROIT_PINCE)) < 1e-9; }

  // Une part nulle est écrite 0 tout rond : sans cela, la poussière de calcul la ferait
  // afficher « −0,000 ».
  let parts = $derived(ajoutees.map((numero) => creerPart(numero, estNulle(numero) ? 0 : partDeLaForme(numero, ENDROIT_PINCE), endroit)));

  // Le joueur ajoute la forme suivante. Si elle est dans la corde, le téléphone joue sa note.
  function ajouter() {
    if (prochaine === null) { return; }
    const numero = prochaine;
    ajoutees = [...ajoutees, numero];             // les trois points recopient l'ancienne liste
    if (!estNulle(numero)) { jouerNote(numero * FREQUENCE_A_VIDE, 0.6); }
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    La corde est pincée au tiers : elle a la forme d'un triangle (en pointillés). Les
    « formes simples » sont des vagues régulières, à 1, 2, 3 ventres…
    <strong>Ajoute les formes simples une à une : leur somme, en violet, peut-elle refaire le triangle ?</strong>
  </div>

  <svg viewBox="0 0 {LARGEUR} {HAUTEUR}" class="dessin" role="img"
       aria-label="Une corde pincée au tiers, en forme de triangle. En violet, la somme de {ajoutees.length} formes simples.">
    <line x1={GAUCHE} y1={REPOS} x2={DROITE} y2={REPOS} class="repos" />
    <!-- La corde pincée : le triangle à refaire. -->
    <polyline points={TRIANGLE} class="triangle" />
    <!-- La dernière forme ajoutée, seule (en orange), puis la somme de toutes (en violet). -->
    {#if derniere !== null}
      <polyline points={formeSeule} class="seule" />
      <polyline points={somme} class="somme" />
    {/if}
    <circle cx={GAUCHE} cy={REPOS} r="5" class="clou" />
    <circle cx={DROITE} cy={REPOS} r="5" class="clou" />
  </svg>

  <div class="ecran-panneau">
    {#if prochaine !== null}
      <button class="bouton-principal" onclick={ajouter}>Ajouter la forme numéro {prochaine}</button>
    {/if}

    <!-- Les parts des formes ajoutées. -->
    {#if parts.length > 0}
      <div class="valeurs">
        {#each parts as part (part.id)}<ValeurAffichee valeur={part} />{/each}
      </div>
    {/if}

    <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
    <p class="ecran-encadre" aria-live="polite">
      {#if derniere === null}
        Aucune forme n'est encore ajoutée.
      {:else if derniere === 1}
        Une seule forme simple (en orange) : un ventre, tout rond. Elle vibre à {FREQUENCE_A_VIDE} Hz,
        la note de la corde. Le triangle est encore loin.
      {:else if estNulle(derniere)}
        La forme numéro {derniere} a un point immobile au tiers de la corde, juste là où la corde
        est pincée. Elle ne peut pas y être : sa part est nulle, et le téléphone se tait.
      {:else if derniere === 2}
        La forme numéro 2 a deux ventres. Elle vibre deux fois plus vite : {2 * FREQUENCE_A_VIDE} Hz,
        une octave au-dessus. La somme penche déjà du bon côté.
      {:else}
        La forme numéro {derniere} vibre {derniere} fois plus vite que la première : {derniere * FREQUENCE_A_VIDE} Hz.
        Sa part est petite, mais elle aiguise le coin du triangle.
      {/if}
    </p>

    {#if assez}
      <p class="ecran-encadre">
        La somme s'approche du triangle, forme après forme. Une corde pincée ne joue donc pas
        une seule note : elle joue en même temps toutes ces formes simples, chacune à sa
        fréquence. C'est pour cela qu'une guitare ne sonne pas comme un sifflet.
      </p>
      <Admis phrases={ADMIS_DES_FORMES} />
      <button class="bouton-principal" onclick={auContinuer}>L'écrire en formule</button>
    {/if}
  </div>
</div>

<style>
  .dessin { display: block; width: 100%; max-width: 420px; margin: 0 auto; background: #ffffff; border-radius: 12px; }
  .repos { stroke: #c9c4b8; stroke-width: 1.5; }
  .triangle { fill: none; stroke: #7d8799; stroke-width: 2; stroke-dasharray: 6 4; stroke-linejoin: round; }
  .seule { fill: none; stroke: #e65100; stroke-width: 1.5; stroke-linejoin: round; }
  .somme { fill: none; stroke: var(--calculee); stroke-width: 3; stroke-linejoin: round; stroke-linecap: round; }
  .clou { fill: var(--encre); }
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
</style>
