<!--
  ÉPISODE M4 — ÉTAPE 7 : « FORMULE »
  ==================================
  LIGNE-MESURE.md, 6.1, étape 7 : « y = x² ÷ (4f), où f est la distance du sommet au foyer.
  Geste : isoler x, x = √(4fy). Giac (la propriété des deux distances, pour tout x) rend 0. »

  La scène a trois temps :
    1. "lettres" : trois écritures sont proposées. Giac essaie celle que le joueur choisit
       sur ses trois points relevés ; une écriture fausse se voit à ses nombres ;
    2. "tous"    : trois points ne font pas une preuve (épisode M3). Giac calcule, sur les
       lettres, l'écart entre les deux distances pour TOUS les points de la courbe : zéro ;
    3. "isoler"  : deux gestes algébriques, choisis parmi trois et vérifiés par Giac, pour
       trouver x quand on connaît y.

  Ici la punaise est à 1 carreau du creux : f = 1.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Formule from "../../composants/Formule.svelte";
  import GestesGuides from "../ep5b/GestesGuides.svelte";
  import { demanderAGiac } from "../../lib/giac.js";
  import { hauteurDeLaCourbe } from "../../lib/coniques.js";
  import { formaterNombre } from "../../lib/valeurs.js";
  import {
    PUNAISE, ABSCISSES_RELEVEES, FORMULES_PROPOSEES, BONNE_FORMULE, PREUVE_DE_GIAC,
    DEPART_DES_GESTES, GESTES_POUR_ISOLER_X, ADMIS_DE_LA_FORMULE
  } from "./donnees.js";

  // auContinuer : appelée à la fin de la scène.
  let { auContinuer } = $props();

  let phase = $state("lettres");             // "lettres", "tous" ou "isoler"
  let occupe = $state(false);                // Giac est-il en train de calculer ?
  let erreur = $state("");

  // ---- "lettres" -----------------------------------------------------------------------------
  // Les trois points relevés : leur x, et la hauteur y lue sur le quadrillage.
  const POINTS = ABSCISSES_RELEVEES.map((x) => ({ x: x, y: hauteurDeLaCourbe(x, PUNAISE) }));
  let choisie = $state(null);                // la formule choisie (un objet de FORMULES_PROPOSEES)
  // Ce que la formule choisie donne pour chacun des trois points : une liste de trois nombres.
  // $state.raw : on remplace la liste entière.
  let calcules = $state.raw(null);
  let formuleJuste = $derived(choisie !== null && choisie.id === BONNE_FORMULE && calcules !== null);

  // Le joueur choisit une formule : Giac calcule son second membre pour chaque point.
  // « async » : la fonction attend les réponses de Giac sans bloquer l'écran.
  async function essayer(formule) {
    choisie = formule;
    calcules = null;
    occupe = true;
    erreur = "";
    try {
      const resultats = [];
      for (const point of POINTS) {
        // On remplace les lettres par les nombres : "x^2/(4*f)" devient "(4)^2/(4*(1))".
        const ecriture = formule.giac.replace(/x/g, "(" + point.x + ")").replace(/f/g, "(" + PUNAISE + ")");
        const nombre = Number(await demanderAGiac("evalf(" + ecriture + ")"));
        // Number.isNaN : la réponse n'était pas un nombre.
        if (Number.isNaN(nombre)) { throw new Error("réponse illisible"); }
        resultats.push(nombre);
      }
      calcules = resultats;
    } catch (e) {
      erreur = "Giac n'a pas répondu : touche de nouveau la formule.";
    }
    occupe = false;
  }

  // Écrit un nombre sans décimales inutiles : 4 reste « 4 », 0,5 devient « 0,5 ».
  function ecrire(nombre) {
    return Number.isInteger(nombre) ? String(nombre) : formaterNombre(nombre, 2);
  }

  // ---- "tous" --------------------------------------------------------------------------------
  let reponseDeGiac = $state("");            // ce que Giac a répondu, tel quel

  async function prouver() {
    occupe = true;
    erreur = "";
    try {
      reponseDeGiac = (await demanderAGiac(PREUVE_DE_GIAC)).trim();     // trim enlève les espaces autour
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    }
    occupe = false;
  }

  // ---- "isoler" ------------------------------------------------------------------------------
  let gestesFinis = $state(false);           // le dernier geste est-il fait ?
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "lettres"}
      Appelons f la distance du creux de la courbe à la punaise : ici, f = 1 carreau.
      <strong>Quelle formule donne la hauteur y d'un point, quand on connaît sa distance x à l'axe ?</strong>
    {:else if phase === "tous"}
      La formule tombe juste sur tes trois points. Mais trois points ne font pas une preuve.
      <strong>Demande à Giac de comparer les deux distances pour tous les points à la fois.</strong>
    {:else}
      La formule donne y quand on connaît x. Et dans l'autre sens ?
      <strong>Isole x : choisis les gestes qui le laissent seul.</strong>
    {/if}
  </div>

  {#if phase === "lettres"}
    <div class="ecran-panneau">
      <!-- Les trois formules : chacune est un bouton. -->
      <div class="formules">
        {#each FORMULES_PROPOSEES as formule (formule.id)}
          <button class="formule" class:choisie={choisie === formule} disabled={occupe || formuleJuste} onclick={() => essayer(formule)} aria-label={formule.nom}><Formule latex={formule.latex} /></button>
        {/each}
      </div>

      {#if calcules !== null}
        <!-- Le tableau : pour chaque point, la hauteur lue et la hauteur que donne la formule. -->
        <table class="essai" aria-live="polite">
          <thead><tr><th>x</th><th>y lu</th><th>y de la formule</th></tr></thead>
          <tbody>
            {#each POINTS as point, rang (point.x)}
              <tr class:faux={calcules[rang] !== point.y}>
                <td>{point.x}</td><td>{point.y}</td><td>{ecrire(calcules[rang])}</td>
              </tr>
            {/each}
          </tbody>
        </table>
        <p class="ecran-encadre" class:detour={!formuleJuste} aria-live="polite">
          {#if formuleJuste}
            Giac a calculé la formule pour tes trois points, avec f = 1 : elle redonne les
            trois hauteurs lues.
          {:else}
            Giac a calculé la formule pour tes trois points, avec f = 1 : elle ne redonne
            pas les hauteurs lues. Choisis-en une autre.
          {/if}
        </p>
      {/if}
      {#if formuleJuste}
        <button class="bouton-principal" onclick={() => { phase = "tous"; }}>Et pour les autres points ?</button>
      {/if}
    </div>

  {:else if phase === "tous"}
    <Formule latex={"y = \\dfrac{x^{2}}{4f}"} bloc />
    <div class="ecran-panneau">
      <p class="calcul">Le carré de la distance à la punaise, moins le carré de la distance à la droite :</p>
      <Formule latex={"x^{2} + \\left(\\dfrac{x^{2}}{4f} - f\\right)^{2} - \\left(\\dfrac{x^{2}}{4f} + f\\right)^{2}"} bloc />
      {#if reponseDeGiac === ""}
        <button class="bouton-principal" disabled={occupe} onclick={prouver}>Calculer avec Giac</button>
      {:else}
        <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
        <p class="ecran-encadre" aria-live="polite">
          Giac répond : <code>{reponseDeGiac}</code>. Les deux carrés sont égaux, quel que soit
          x et quel que soit f : les deux distances aussi. Ce n'est plus vrai sur trois
          points seulement, mais sur toute la courbe, et pour toutes les places de la punaise.
        </p>
        <Admis phrases={ADMIS_DE_LA_FORMULE} />
        <button class="bouton-principal" onclick={() => { phase = "isoler"; }}>Se servir de la formule</button>
      {/if}
    </div>

  {:else}
    <GestesGuides depart={DEPART_DES_GESTES} etapes={GESTES_POUR_ISOLER_X} auFinir={() => { gestesFinis = true; }} />
    {#if gestesFinis}
      <div class="ecran-panneau">
        <p class="ecran-encadre">
          Avec f = 1 et y = 9 : x = √36 = 6. C'est ton troisième point. La formule se lit
          dans les deux sens.
        </p>
        <button class="bouton-principal" onclick={auContinuer}>Le défi</button>
      </div>
    {/if}
  {/if}

  {#if erreur !== ""}<p class="ecran-note" aria-live="polite">{erreur}</p>{/if}
</div>

<style>
  /* Les formules proposées : trois boutons l'un sous l'autre. */
  .formules { display: grid; gap: 8px; align-self: stretch; }
  .formule { min-height: 60px; padding: 6px 10px; border: 2px solid var(--action); border-radius: 12px; background: #ffffff; font-size: 17px; cursor: pointer; }
  .formule.choisie { background: #e6eefb; }

  .essai { align-self: center; border-collapse: collapse; font-size: 15px; }
  .essai th { padding: 3px 10px; font-weight: 700; color: var(--encre-douce); }
  .essai td { padding: 3px 10px; text-align: center; }
  /* Une ligne où la formule ne redonne pas la hauteur lue. */
  .essai tr.faux td:last-child { color: var(--repere); font-weight: 700; }

  .calcul { margin: 0; font-size: 15px; }
  code { padding: 1px 6px; border-radius: 6px; background: #eef0f4; font-size: 15px; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
