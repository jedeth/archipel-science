<!--
  LA PAGE DE DÉMONSTRATION DE LA BRIQUE
  =====================================
  (16 décembre 2026, MOULE-DE-LA-BRIQUE.md § 10, tranches M0 puis M1.) Une planche pour
  REGARDER le nouveau moule : une carte, dans ses deux tailles, ses deux faces, ses quatre
  états, et ses trois gestes (retourner, glisser par les tenons, emboîter).
  Aucun bouton du jeu n'y mène. On y vient par l'adresse, en ajoutant « #brique-boite1 » à la
  fin (ou le nom d'une autre étape qui a une carte : « #brique-tri1 »). C'est ici que Claude
  Code photographie la brique avec essais/regarder.py, et que Jérôme la relit.

      <DemoDeLaBrique etape="boite1" />
-->
<script>
  import { onMount } from "svelte";
  import Brique from "../composants/Brique.svelte";
  import BriqueQuiGlisse from "../composants/BriqueQuiGlisse.svelte";
  import Emboitement from "../composants/Emboitement.svelte";
  import CarteDeLOcean from "../composants/CarteDeLOcean.svelte";
  import { carteDeLEtape } from "./ocean.js";
  import { briqueDeLaCarte, briqueDUnTalon, briqueDeLaNotion, estUneBrique } from "./brique.js";
  import { LISTE } from "../notions/notions.js";

  let {
    etape = "boite1",   // le nom de l'étape dont on montre la carte
  } = $props();

  const carte = carteDeLEtape(etape);
  const brique = carte ? briqueDeLaCarte(carte) : null;
  // Un talon, pour montrer son état : le premier que la carte des notions déclare.
  const notionDuTalon = LISTE.find((notion) => notion.talon);
  const talon = notionDuTalon ? briqueDUnTalon(notionDuTalon.cle, 3) : null;

  // GLISSER : on part de la brique de cette carte, comme si elle était gagnée.
  const depart = brique?.notion ? { cle: brique.notion.cle, sorte: "carte", carte, etat: "gagnee" } : null;
  // EMBOÎTER : cette brique, au-dessus de la première qu'elle réclame.
  const dessous = brique?.reclame[0] ? briqueDeLaNotion(brique.reclame[0].cle) : null;

  let emboitement = $state();        // le composant, pour lui demander de poser ou de relever
  let posee = $state(false);
  let contacts = $state(0);          // combien de fois les deux briques se sont touchées
  let vibrations = $state(0);        // combien de fois le téléphone a vibré

  // Les dessins des cartes pèsent lourd : on ne les charge que si cette page s'ouvre.
  let figures = $state(null);
  let degrades = $state("");
  onMount(() => {
    import("./figures.js").then((module) => {
      figures = module.FIGURES;
      degrades = module.DEGRADES;
    });
  });
  let figure = $derived(figures?.[etape] ?? null);
  // Les dégradés ne servent qu'à l'ANCIENNE carte, montrée en bas pour comparer.
  let blocDesDegrades = $derived(`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${degrades}</defs></svg>`);
</script>

{@html blocDesDegrades}

<main class="demo">
  <h1>Le moule de la brique</h1>
  {#if carte === null}
    <p>Aucune carte pour l'étape « {etape} ».</p>
  {:else}
    <p class="chapeau">
      « {carte.titre} » ({etape}), {estUneBrique(carte) ? "au nouveau moule dans sa source" : "encore à l'ancien moule dans sa source : montrée ici pour essai"}.
      Nature : {brique.nature?.nom}. Lignée : {brique.lignee.length} {brique.lignee.length > 1 ? "briques" : "brique"} avant elle.
    </p>

    <section data-planche="grande">
      <h2>La grande brique (A6, 105 × 148 mm) : le recto, le verso</h2>
      <div class="rang deux">
        <div class="pose" data-brique="grande-recto"><Brique {carte} {figure} /></div>
        <div class="pose" data-brique="grande-verso"><Brique {carte} {figure} retournee /></div>
      </div>
    </section>

    <section data-planche="petite">
      <h2>La petite brique (70 × 98 mm) : la pastille coupée, ni adresse ni filières</h2>
      <div class="rang deux etroit">
        <div class="pose" data-brique="petite-recto"><Brique {carte} {figure} taille="petite" /></div>
        <div class="pose" data-brique="petite-verso"><Brique {carte} {figure} taille="petite" retournee /></div>
      </div>
    </section>

    <section data-planche="etats">
      <h2>Les quatre états : gagnée, à gagner, silhouette, talon</h2>
      <div class="rang quatre">
        <div class="pose" data-brique="etat-gagnee"><Brique {carte} {figure} possedees={brique.reclame.map((t) => t.cle)} /><p>gagnée (elle possède ce qu'elle réclame : ✓)</p></div>
        <div class="pose" data-brique="etat-a-gagner"><Brique {carte} {figure} etat="a-gagner" /><p>à gagner : étoiles vides</p></div>
        <div class="pose" data-brique="etat-silhouette"><Brique {carte} etat="silhouette" /><p>silhouette : le titre seul</p></div>
        <div class="pose" data-brique="etat-talon"><Brique etat="talon" {talon} /><p>talon : personne ne l'a encore dessinée</p></div>
      </div>
    </section>

    <section data-planche="retourner">
      <h2>Premier geste, retourner : touche la brique, ou son bouton (un demi-tour)</h2>
      <div class="rang deux etroit">
        <div class="pose" data-brique="retournable"><Brique {carte} {figure} retournable /></div>
        <div class="pose" data-brique="ancienne">
          <CarteDeLOcean {carte} {figure} />
          <p>pour comparer : la même carte à l'ancien moule (elle ne change pas)</p>
        </div>
      </div>
    </section>

    {#if depart}
      <section data-planche="glisser">
        <h2>Deuxième geste, glisser : touche le nom d'un tenon, la brique voisine entre par ce bord</h2>
        <p class="chapeau">En haut, une brique qui réclame celle-ci ; en bas, la brique réclamée. Les briques grises n'ont pas encore leur carte.</p>
        <div class="rang deux etroit">
          <div class="pose" data-brique="glisser"><BriqueQuiGlisse {depart} {figures} /></div>
        </div>
      </section>
    {/if}

    {#if depart && dessous}
      <section data-planche="emboiter">
        <h2>Troisième geste, emboîter : la brique gagnée descend sur celle qu'elle réclame</h2>
        <p class="chapeau">Ses creux coiffent les tenons du dessous ; au contact, le téléphone vibre une fois (s'il sait le faire).</p>
        <div class="boutons">
          <button type="button" class="bouton-principal" data-geste="gagner" onclick={() => emboitement.poser()} disabled={posee}>Simuler une carte gagnée</button>
          <button type="button" class="petit-bouton" data-geste="recommencer" onclick={() => emboitement.relever()} disabled={!posee}>Recommencer</button>
        </div>
        <!-- Ce que l'essai lit : le nombre de contacts et de vibrations. -->
        <p class="compte" data-contacts={contacts} data-vibrations={vibrations} aria-live="polite">
          {contacts === 0 ? "Pas encore de contact." : `${contacts} contact${contacts > 1 ? "s" : ""}, ${vibrations} vibration${vibrations > 1 ? "s" : ""}.`}
        </p>
        <div class="rang deux etroit">
          <div class="pose" data-brique="emboiter">
            <Emboitement bind:this={emboitement} bind:posee dessus={depart} {dessous} {figures}
              auContact={(aVibre) => { contacts += 1; if (aVibre) vibrations += 1; }} />
          </div>
        </div>
      </section>
    {/if}
  {/if}
</main>

<style>
  .demo { max-width: 1100px; margin: 0 auto; padding: 16px; display: grid; gap: 22px; background: var(--fond); color: var(--encre); }
  h1 { margin: 0; font-size: 26px; }
  h2 { margin: 0 0 10px; font-size: 17px; }
  .chapeau { margin: -6px 0 10px; color: var(--encre-douce); }
  h1 + .chapeau { margin: -12px 0 0; }
  .rang { display: grid; gap: 16px; align-items: start; }
  .rang.deux { grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); }
  /* La petite brique est montrée plus étroite : à peu près à sa taille imprimée. */
  .rang.deux.etroit { grid-template-columns: repeat(auto-fit, minmax(240px, 340px)); }
  .rang.quatre { grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
  .pose p { margin: 6px 0 0; font-size: 13px; color: var(--encre-douce); text-align: center; }
  .boutons { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 8px; }
  .petit-bouton { min-height: 44px; padding: 0 14px; border: 2px solid var(--action); border-radius: 22px; background: transparent; color: var(--action); font: inherit; font-weight: 600; }
  .petit-bouton:disabled, .bouton-principal:disabled { opacity: 0.45; }
  .compte { margin: 0 0 10px; font-size: 14px; color: var(--encre-douce); }
</style>
