<!--
  ÉPISODE M5 — ÉTAPE 7 : « FORMULE »
  ==================================
  LIGNE-MESURE.md, 7.1, étape 7 : « crd(α) = 2R sin(α/2) ; dans le triangle rectangle,
  tan α = h/d. Geste : isoler h, h = d tan α. Giac : evalf(20*tan(35*pi/180)) rend
  14.0041507642. »

  La scène a deux temps :
    1. "corde"    : la formule de la corde. Le joueur choisit une ligne de la table ; Giac
       la recalcule avec la formule. Les deux nombres sont les mêmes : la formule fait le
       travail de la table ;
    2. "triangle" : un triangle à angle droit, comme celui qu'on forme en visant le haut
       d'un arbre. Un geste algébrique, vérifié par Giac, isole la hauteur.

  LES TOUCHES sin ET tan. Les rapports n'ont pas encore reçu leur nom (c'est la trouvaille
  qui le fera). Mais une formule doit bien les écrire : on les écrit comme les touches de
  la calculatrice, et on dit que ce sont des touches.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Formule from "../../composants/Formule.svelte";
  import GestesGuides from "../ep5b/GestesGuides.svelte";
  import { demanderAGiac } from "../../lib/giac.js";
  import { corde } from "../../lib/cordes.js";
  import { formaterNombre } from "../../lib/valeurs.js";
  import { RAYON, LIGNES_A_RECALCULER, DEPART_DE_LA_TANGENTE, GESTE_POUR_ISOLER_H, ADMIS_DE_LA_FORMULE } from "./donnees.js";

  // auContinuer : appelée à la fin de la scène.
  let { auContinuer } = $props();

  let phase = $state("corde");               // "corde" ou "triangle"
  let occupe = $state(false);                // Giac est-il en train de calculer ?
  let erreur = $state("");

  // ---- "corde" -------------------------------------------------------------------------------
  // Ce que Giac a répondu pour chaque ligne demandée : un objet { 30: "1779.63975412", … }.
  let reponses = $state({});
  let unCalculFait = $derived(Object.keys(reponses).length > 0);     // Object.keys : la liste des clés

  // Demande à Giac la corde d'un angle, avec la formule.
  // « async » : la fonction attend la réponse de Giac sans bloquer l'écran.
  async function recalculer(angle) {
    occupe = true;
    erreur = "";
    try {
      // Giac compte en radians : on multiplie les degrés par π ÷ 180.
      reponses[angle] = (await demanderAGiac("evalf(2*" + RAYON + "*sin((" + angle + "/2)*pi/180))")).trim();
    } catch (e) {
      erreur = "Giac n'a pas répondu : touche de nouveau la ligne.";
    }
    occupe = false;
  }

  // ---- "triangle" ----------------------------------------------------------------------------
  let gesteFini = $state(false);             // le geste est-il fait ?
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "corde"}
      La demi-corde, c'est le rayon multiplié par le rapport « en face ÷ grand côté » de la
      moitié de l'angle. Les calculatrices ont une touche pour ce rapport : sin.
      <strong>Choisis une ligne de la table, et fais-la recalculer par Giac avec la formule.</strong>
    {:else}
      Un triangle à angle droit : on connaît le côté d (à côté de l'angle), on cherche le
      côté h (en face). Le rapport « en face ÷ à côté » a sa touche : tan.
      <strong>Isole h : choisis le geste qui le laisse seul.</strong>
    {/if}
  </div>

  {#if phase === "corde"}
    <Formule latex={"c = 2 \\times R \\times \\sin\\left(\\dfrac{\\alpha}{2}\\right)"} bloc />
    <div class="ecran-panneau">
      <!-- Les lignes de la table : chacune est un bouton. -->
      <table class="lignes">
        <thead><tr><th>angle</th><th>corde de la table</th><th>corde par la formule</th></tr></thead>
        <tbody>
          {#each LIGNES_A_RECALCULER as angle (angle)}
            <tr>
              <td>{angle}°</td>
              <td>{formaterNombre(corde(angle, RAYON), 1)}</td>
              <td>
                {#if reponses[angle] === undefined}
                  <button class="recalculer" disabled={occupe} onclick={() => recalculer(angle)} aria-label="Recalculer la corde de {angle} degrés">Giac</button>
                {:else}
                  <code>{reponses[angle]}</code>
                {/if}
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
      {#if unCalculFait}
        <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
        <p class="ecran-encadre" aria-live="polite">
          Les deux nombres sont les mêmes, à l'arrondi près. La formule fait le travail de la
          table, et pour n'importe quel angle : il n'y a plus besoin d'attendre la ligne
          suivante.
        </p>
        <Admis phrases={ADMIS_DE_LA_FORMULE} />
        <button class="bouton-principal" onclick={() => { phase = "triangle"; }}>Un triangle pour mesurer</button>
      {/if}
    </div>

  {:else}
    <!-- Le triangle : d couché, h debout, l'angle α en bas à gauche. -->
    <svg viewBox="0 0 340 150" class="dessin" role="img" aria-label="Un triangle à angle droit. Le côté d est couché, le côté h est debout, et l'angle alpha est entre le côté d et le grand côté.">
      <polygon points="50,125 290,125 290,25" class="triangle" />
      <polyline points="278,125 278,113 290,113" class="angle-droit" />
      <path d="M 86 125 A 36 36 0 0 0 83.2 111.2" class="arc" />
      <text x="170" y="143" class="lettre">d</text>
      <text x="304" y="80" class="lettre">h</text>
      <text x="98" y="118" class="lettre">α</text>
    </svg>
    <GestesGuides depart={DEPART_DE_LA_TANGENTE} etapes={GESTE_POUR_ISOLER_H} auFinir={() => { gesteFini = true; }} />
    {#if gesteFini}
      <div class="ecran-panneau">
        <p class="ecran-encadre">
          Une distance mesurée au sol et un angle suffisent : la hauteur se calcule, sans y
          monter. C'est ce que cherchait Hipparque.
        </p>
        <button class="bouton-principal" onclick={auContinuer}>Le défi</button>
      </div>
    {/if}
  {/if}

  {#if erreur !== ""}<p class="ecran-note" aria-live="polite">{erreur}</p>{/if}
</div>

<style>
  .lignes { align-self: center; border-collapse: collapse; font-size: 14px; }
  .lignes th { padding: 3px 6px; font-weight: 700; color: var(--encre-douce); font-size: 12px; max-width: 96px; }
  .lignes td { padding: 5px 6px; text-align: center; }
  .recalculer { min-height: 40px; padding: 4px 16px; border: 2px solid var(--action); border-radius: 10px; background: #ffffff; font-size: 15px; font-weight: 700; color: var(--action); cursor: pointer; }
  code { padding: 1px 5px; border-radius: 6px; background: #eef0f4; font-size: 13px; }

  .dessin { display: block; width: 100%; max-width: 420px; margin: 0 auto; }
  .triangle { fill: #e9e6dc; stroke: var(--encre); stroke-width: 2; stroke-linejoin: round; }
  .angle-droit { fill: none; stroke: var(--encre); stroke-width: 1.5; }
  .arc { fill: none; stroke: var(--lue); stroke-width: 3; }
  /* text-anchor: middle : le texte est centré sur le point donné. */
  .lettre { font-size: 18px; font-style: italic; font-weight: 600; text-anchor: middle; fill: var(--encre); }
</style>
