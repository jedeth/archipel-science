<!--
  ÉPISODE 5a — SCÈNE 3, « L'EFFORT ET LE TRIANGLE »
  =================================================
  CADRAGE.md : « le joueur comprime lui-même le ressort avec le doigt. C'est lui qui fournit
  l'effort : plus il pousse loin, plus ça résiste. Ce qu'il a dépensé est rangé dans le
  ressort, et se lit comme l'aire sous la droite F = k x de l'épisode 1 : un triangle de
  base x et de hauteur k x, soit ½ k x². La notion de travail naît de ce geste. »

  LES PHASES :
    1. « comprimer » : le doigt pousse la masse vers le mur, jusqu'à 4 cm. Une flèche de
                       force grandit ; le téléphone VIBRE de plus en plus (décision de Jérôme,
                       20 novembre 2026) ; le graphique « force en fonction de la compression »
                       se construit, un point par demi-centimètre ;
    2. « bandes »    : l'effort s'additionne millimètre par millimètre : de fines bandes
                       remplissent le triangle sous la droite ;
    3. « calcul »    : le joueur choisit comment calculer cette aire ; Giac calcule en
                       millijoules (et refuse une force) ;
    4. « quatre »    : avec 8 cm, la base et la hauteur doublent : le petit triangle se loge
                       quatre fois dans le grand. Le second pari est expliqué.

  LA VIBRATION : navigator.vibrate existe sur Android (Chrome et l'application). Ailleurs,
  il n'existe pas, ou ne fait rien : on l'appelle prudemment (« ?. »), sans rien casser.
-->
<script>
  import { onDestroy } from "svelte";
  import Formule from "../../composants/Formule.svelte";
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import BancHorizontal from "./BancHorizontal.svelte";
  import { calculerEnUnite } from "../../lib/giac.js";
  import { forceDuRessort, calerAuDemiCentimetre } from "../../lib/energie.js";
  import { formaterNombre } from "../../lib/valeurs.js";
  import {
    COMPRESSION_DU_DOIGT, FORMULES_DE_L_AIRE, MILLIJOULES_PAR_CARREAU, creerCompression, creerTravail,
    ADMIS_DE_L_EFFORT
  } from "./donnees.js";

  let { carnet, auContinuer } = $props();

  // ---- L'état -----------------------------------------------------------------
  let phase = $state("comprimer");
  let compression = $state(0);           // en cm, positive vers le mur
  let points = $state.raw([]);           // le graphique : les compressions déjà atteintes
  let bandes = $state(0);                // combien de bandes sont remplies
  let choisie = $state(null);
  let reponseGiac = $state("");
  let travail = $state.raw(null);
  let travail8 = $state(null);
  let occupe = $state(false);
  let erreur = $state("");

  let atteint = $derived(compression >= COMPRESSION_DU_DOIGT);
  let force = $derived(forceDuRessort(compression));
  let juste = $derived(choisie !== null && choisie.bonne === true);

  // ---- Le geste du doigt ----------------------------------------------------------
  // Le doigt pousse la masse vers le mur : l'écart est négatif, la compression positive.
  function deplacer(voulu) {
    if (phase !== "comprimer") { return; }
    const nouvelle = calerAuDemiCentimetre(-voulu, 0, COMPRESSION_DU_DOIGT);
    if (nouvelle > compression) {
      // Une vibration un peu plus longue à chaque demi-centimètre : le ressort « résiste ».
      try { navigator.vibrate?.(8 + nouvelle * 10); } catch (e) { /* pas de vibration ici */ }
      if (!points.includes(nouvelle)) { points = [...points, nouvelle].sort((a, b) => a - b); }
    }
    compression = nouvelle;
  }

  // Le doigt lâche : la scène garde la masse là où elle est (on pousse lentement, puis on
  // tient). Elle ne s'élance pas : ce n'est pas l'objet de cette scène.
  function lacher() {}

  // ---- Les bandes ---------------------------------------------------------------
  const NOMBRE_DE_BANDES = 16;
  let minuterie = null;
  function remplir() {
    bandes = 0;
    minuterie = setInterval(() => {
      bandes = bandes + 1;
      if (bandes >= NOMBRE_DE_BANDES) { clearInterval(minuterie); minuterie = null; }
    }, 120);
  }
  onDestroy(() => { if (minuterie !== null) { clearInterval(minuterie); } });

  // ---- Le calcul -------------------------------------------------------------------
  async function choisir(formule) {
    choisie = formule;
    reponseGiac = "";
    erreur = "";
    occupe = true;
    try {
      const r = await calculerEnUnite(formule.giac, "mJ");
      reponseGiac = "Giac : " + formaterNombre(r.nombre, 1) + " mJ";
      if (formule.bonne) {
        travail = creerTravail(creerCompression(COMPRESSION_DU_DOIGT), r.nombre);
      }
    } catch (e) {
      if (String(e.message).startsWith("Giac refuse")) {
        reponseGiac = "Giac refuse d'en faire des millijoules.";
      } else {
        choisie = null;
        erreur = "Giac n'a pas répondu : réessaie.";
      }
    }
    occupe = false;
  }

  async function pourquoiQuatre() {
    occupe = true;
    erreur = "";
    try {
      const r = await calculerEnUnite("1/2*8_cm*(4_(N/m)*8_cm)", "mJ");
      travail8 = r.nombre;
      phase = "quatre";
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    }
    occupe = false;
  }

  // ---- Le graphique : force (verticale) en fonction de la compression (horizontale) --------
  // Repère : compression de 0 à 8 cm sur 200 points ; force de 0 à 0,32 N sur 100 points.
  function gx(cm) { return 30 + cm * 25; }
  function gy(newtons) { return 110 - newtons * 300; }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "comprimer"}
      La masse est immobile à sa position de repos. Pousse-la lentement vers le mur avec ton
      doigt, jusqu'à 4 cm : tu comprimes le ressort. Comme le ressort du stylo, il résiste
      de plus en plus.
    {:else if phase === "bandes"}
      Pousser d'un petit bout avec une petite force coûte peu. Pousser d'un petit bout avec
      une grande force coûte plus. Ce que tu as dépensé s'additionne, petit bout par petit bout.
    {:else if phase === "calcul"}
      Ce que tu as dépensé, c'est l'aire sous la droite : un triangle. Sa base est la
      compression, x = 4 cm ; sa hauteur est la force à 4 cm, k x. Comment calculer son aire ?
    {:else}
      Et avec 8 cm ? La base double, et la hauteur double aussi.
    {/if}
  </div>

  {#if phase === "comprimer"}
    <BancHorizontal ecart={-compression} saisissable={true} auDeplacer={deplacer} auLacher={lacher} force={force} />
  {/if}

  <!-- Le graphique de l'épisode 1, redessiné : la force en fonction de la compression. -->
  <svg viewBox="0 0 250 140" class="graphique" role="img" aria-label="La force du ressort en fonction de la compression : des points alignés sur une droite qui passe par l'origine">
    <line x1="30" y1="110" x2="240" y2="110" class="axe" />
    <line x1="30" y1="110" x2="30" y2="6" class="axe" />
    <text x="240" y="134" class="t-axe fin">compression (cm)</text>
    <text x="34" y="12" class="t-axe">force (N)</text>
    {#each [2, 4, 6, 8] as cm (cm)}
      <text x={gx(cm)} y="120" class="t-grad">{cm}</text>
    {/each}

    {#if phase === "quatre"}
      <!-- Le grand triangle de 8 cm, découpé en quatre petits triangles de 4 cm. -->
      <polygon points={gx(0) + "," + gy(0) + " " + gx(8) + "," + gy(0) + " " + gx(8) + "," + gy(forceDuRessort(8))} class="grand" />
      <polygon points={gx(0) + "," + gy(0) + " " + gx(4) + "," + gy(0) + " " + gx(4) + "," + gy(forceDuRessort(4))} class="petit" />
      <polygon points={gx(4) + "," + gy(0) + " " + gx(8) + "," + gy(0) + " " + gx(8) + "," + gy(forceDuRessort(4))} class="petit" />
      <polygon points={gx(4) + "," + gy(forceDuRessort(4)) + " " + gx(8) + "," + gy(forceDuRessort(4)) + " " + gx(8) + "," + gy(forceDuRessort(8))} class="petit" />
      <polygon points={gx(4) + "," + gy(0) + " " + gx(8) + "," + gy(forceDuRessort(4)) + " " + gx(4) + "," + gy(forceDuRessort(4))} class="petit autre" />
    {/if}

    {#if phase === "bandes" || phase === "calcul"}
      {#each Array.from({ length: bandes }, (_, i) => i) as i (i)}
        <rect x={gx((i * COMPRESSION_DU_DOIGT) / NOMBRE_DE_BANDES)} y={gy(forceDuRessort(((i + 0.5) * COMPRESSION_DU_DOIGT) / NOMBRE_DE_BANDES))}
              width={(25 * COMPRESSION_DU_DOIGT) / NOMBRE_DE_BANDES - 0.6}
              height={110 - gy(forceDuRessort(((i + 0.5) * COMPRESSION_DU_DOIGT) / NOMBRE_DE_BANDES))} class="bande" />
      {/each}
    {/if}

    <!-- La droite ne va pas plus loin que le doigt n'est allé (relecture du 20/11). -->
    {#if points.length > 1 || phase !== "comprimer"}
      {@const fin = phase === "quatre" ? 8 : (phase === "comprimer" ? points[points.length - 1] : 4)}
      <line x1={gx(0)} y1={gy(0)} x2={gx(fin)} y2={gy(forceDuRessort(fin))} class="droite" />
    {/if}
    {#each points as cm (cm)}
      <circle cx={gx(cm)} cy={gy(forceDuRessort(cm))} r="3" class="point" />
    {/each}
  </svg>

  <div class="ecran-panneau">
    {#if phase === "comprimer"}
      <p class="ecran-note">Compression : {formaterNombre(compression, 1)} cm · force du ressort : {formaterNombre(force, 2)} N</p>
      {#if atteint}
        <p class="ecran-encadre">
          Les points s'alignent sur une droite qui part de zéro : c'est la loi de l'épisode 1,
          F = k x. Au début, tu poussais presque sans force ; à la fin, avec
          {formaterNombre(force, 2)} N, à peu près le poids d'une petite lettre.
        </p>
        <button class="bouton-principal" onclick={() => { phase = "bandes"; remplir(); }}>Additionner l'effort</button>
      {/if}
    {:else if phase === "bandes"}
      {#if bandes >= NOMBRE_DE_BANDES}
        <p class="ecran-encadre">
          Les bandes, mises ensemble, remplissent un triangle sous la droite. Ce que tu as
          dépensé, c'est l'aire de ce triangle. On l'appelle le <strong>travail</strong>.
        </p>
        <button class="bouton-principal" onclick={() => { phase = "calcul"; }}>Calculer cette aire</button>
      {/if}
    {:else if phase === "calcul"}
      <div class="formules">
        {#each FORMULES_DE_L_AIRE as f (f.id)}
          <button class="bouton-secondaire carte-formule" class:choisie={choisie !== null && choisie.id === f.id}
                  disabled={occupe || juste} onclick={() => choisir(f)}>
            <Formule latex={f.latex} />
          </button>
        {/each}
      </div>
      {#if choisie !== null && reponseGiac !== ""}
        <div class="ecran-encadre" class:detour={!juste} aria-live="polite">
          <p class="giac">{reponseGiac}</p>
          <p>{choisie.commentaire}</p>
        </div>
      {/if}
      {#if juste && travail !== null}
        <div class="ecran-encadre">
          <p>Le travail de ton doigt : <ValeurAffichee valeur={travail} avecSymbole={false} />.</p>
          <p>
            Un newton qui pousse sur un mètre, c'est un <strong>joule</strong>. Ici, quelques
            millièmes de joule. Le ressort, lui, a tout gardé. Ta jauge « ressort » montrait 16
            carreaux à 4 cm : un carreau vaut donc {formaterNombre(travail.nombre, 1)} ÷ 16 =
            {formaterNombre(travail.nombre / 16, 1)} mJ.
          </p>
        </div>
        <button class="bouton-principal" disabled={occupe} onclick={pourquoiQuatre}>Et à 8 cm ?</button>
      {/if}
    {:else}
      <div class="ecran-encadre">
        <p>
          Le petit triangle de 4 cm se loge quatre fois dans le grand triangle de 8 cm. Giac
          trouve {formaterNombre(travail8, 1)} mJ, soit {Math.round(travail8 / MILLIJOULES_PAR_CARREAU)} carreaux :
          ce que montrait la jauge.
          {#if carnet.secondPari && carnet.secondPari.id !== "quadruple"}
            Voilà pourquoi quatre, et pas deux : la base double ET la hauteur double.
          {/if}
        </p>
      </div>
      <Formule latex={"W = \\dfrac{1}{2}\\,x \\times k\\,x = \\dfrac{1}{2}\\,k\\,x^{2}"} bloc />
      <Admis phrases={ADMIS_DE_L_EFFORT} />
      <button class="bouton-principal" onclick={() => auContinuer({ travail: travail })}>Continuer</button>
    {/if}
    {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
  </div>
</div>

<style>
  .graphique {
    display: block;
    width: 100%;
    max-width: 400px;
    margin: 6px auto 0 auto;
  }

  .axe     { stroke: var(--encre); stroke-width: 1; }
  .t-axe   { font-size: 7px; fill: var(--encre-douce); }
  .t-axe.fin { text-anchor: end; }
  .t-grad  { font-size: 6px; text-anchor: middle; fill: var(--encre-douce); }
  .droite  { stroke: var(--fleche-ressort); stroke-width: 1.6; }
  .point   { fill: var(--fleche-ressort); }
  .bande   { fill: var(--fleche-ressort); opacity: 0.35; }
  .grand   { fill: none; stroke: var(--encre); stroke-width: 1.4; }
  .petit   { fill: var(--fleche-ressort); opacity: 0.25; stroke: var(--fleche-ressort); stroke-width: 1; }
  .petit.autre { fill: var(--fleche-somme); opacity: 0.25; stroke: var(--fleche-somme); }

  .formules {
    display: grid;
    gap: 8px;
    width: 100%;
  }

  .carte-formule {
    min-height: 56px;
    border-radius: 12px;
    font-size: 18px;
    color: var(--encre);
  }

  .carte-formule.choisie {
    background: #e8f0fb;
  }

  .giac {
    font-weight: 700;
  }

  .ecran-encadre p {
    margin: 0 0 4px 0;
  }

  .detour {
    border-left: 5px solid #d97706;
    background: #fff6e5;
  }
</style>
