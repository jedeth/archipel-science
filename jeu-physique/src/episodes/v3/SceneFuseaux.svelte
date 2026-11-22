<!--
  ÉPISODE V3 — ÉTAPE 7 : « FUSEAUX »
  ==================================
  LIGNE-ONDES.md, 6, V3 : « On secoue un bout de la corde à une cadence réglable. Pour
  certaines cadences, la corde se partage en fuseaux, séparés par des points immobiles. »

  Une main secoue le bout gauche de la corde, d'un millimètre seulement. Le joueur règle sa
  cadence, entre 20 et 170 allers-retours par seconde. Presque partout, la corde suit la
  main sans s'emballer. À 50, 100 et 150, elle s'emballe : un, deux, trois fuseaux, et un
  ventre huit à vingt-cinq fois plus haut que le geste de la main.

  Le joueur doit TROUVER ces trois cadences et les noter. Le curseur est grossier (un doigt
  ne vise pas au hertz près) : deux boutons « − 1 » et « + 1 » permettent d'ajuster.

  PRÉCAUTION : rien ne change de hauteur au-dessus du curseur pendant qu'on le tire ; les
  phrases qui changent ont leur place réservée (min-height).
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import CordeSecouee from "./CordeSecouee.svelte";
  import { fuseauxLesPlusProches } from "../../lib/corde.js";
  import {
    CADENCE_MIN, CADENCE_MAX, CADENCE_DE_DEPART, FUSEAUX_A_TROUVER, CONSTATS_DES_CADENCES, ADMIS_DES_FUSEAUX,
    reglagesDeLaCorde, ventreEnMillimetres, jugerLaCadence, creerFuseaux, creerCadence, creerVentre
  } from "./donnees.js";

  // auContinuer : appelée quand le joueur passe à l'étape suivante.
  let { auContinuer } = $props();

  // La cadence de la main, en allers-retours par seconde.
  let cadence = $state(CADENCE_DE_DEPART);
  // Ce que vaut cette cadence : "juste", "presque" ou "non" (voir donnees.js).
  let jugement = $derived(jugerLaCadence(cadence));
  // Le nombre de fuseaux que la corde montre si elle s'emballe ici.
  let fuseaux = $derived(fuseauxLesPlusProches(cadence, reglagesDeLaCorde()));
  // La hauteur du plus grand ventre, à cette cadence (une valeur lue).
  let ventre = $derived(creerVentre(ventreEnMillimetres(cadence)));

  // Les cadences notées : une liste de lignes { fuseaux, cadence, ventre } (trois valeurs).
  // $state.raw : on remplace la liste entière à chaque ligne ajoutée.
  let notees = $state.raw([]);
  // Cette cadence est-elle déjà notée ? "some" : la condition est-elle vraie pour au moins une ligne ?
  let dejaNotee = $derived(notees.some((ligne) => ligne.cadence.nombre === cadence));
  // A-t-on trouvé un, deux et trois fuseaux ?
  let toutTrouve = $derived(FUSEAUX_A_TROUVER.every((nombre) => notees.some((ligne) => ligne.fuseaux.nombre === nombre)));

  // Change la cadence d'un cran, sans sortir des bornes.
  function ajuster(cran) {
    cadence = Math.min(CADENCE_MAX, Math.max(CADENCE_MIN, cadence + cran));
  }

  // Note la cadence présente dans le tableau, rangé par nombre de fuseaux.
  function noter() {
    const ligne = { fuseaux: creerFuseaux(fuseaux), cadence: creerCadence(cadence), ventre: ventre };
    // « [...notees, ligne] » : la liste d'avant, plus la nouvelle ligne. "sort" la range.
    notees = [...notees, ligne].sort((a, b) => a.fuseaux.nombre - b.fuseaux.nombre);
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Une main tient maintenant le bout gauche de la corde. Elle le secoue de haut en bas,
    d'un millimètre seulement. Tu règles sa cadence.
    <strong>Trouve les trois cadences, entre 20 et 170 Hz, où la corde s'emballe, et note-les.</strong>
  </div>

  <CordeSecouee {cadence} />

  <div class="ecran-panneau">
    <!-- Le réglage de la cadence : un curseur, et deux boutons pour ajuster d'un cran. -->
    <div class="reglage">
      <button class="cran" onclick={() => ajuster(-1)} disabled={cadence <= CADENCE_MIN} aria-label="Un aller-retour par seconde de moins">− 1</button>
      <!-- bind:value : le curseur et la variable « cadence » restent toujours égaux. -->
      <input type="range" min={CADENCE_MIN} max={CADENCE_MAX} step="1" bind:value={cadence} aria-label="Cadence de la main, en allers-retours par seconde" />
      <button class="cran" onclick={() => ajuster(1)} disabled={cadence >= CADENCE_MAX} aria-label="Un aller-retour par seconde de plus">+ 1</button>
    </div>
    <p class="lecture">
      Cadence de la main : <strong>{cadence} Hz</strong> · plus grand ventre : <ValeurAffichee valeur={ventre} avecSymbole={false} />
    </p>
    <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
    <p class="ecran-note constat" aria-live="polite">
      {#if dejaNotee}
        Cette cadence est notée. Cherche les autres.
      {:else}
        {CONSTATS_DES_CADENCES[jugement]}
      {/if}
    </p>
    <button class="bouton-principal" onclick={noter} disabled={jugement !== "juste" || dejaNotee}>Noter cette cadence</button>

    <!-- Le tableau des cadences notées. -->
    {#if notees.length > 0}
      <table class="tableau">
        <thead>
          <tr><th>Fuseaux</th><th>Cadence</th><th>Ventre</th></tr>
        </thead>
        <tbody>
          {#each notees as ligne (ligne.cadence.nombre)}
            <tr>
              <td><ValeurAffichee valeur={ligne.fuseaux} avecSymbole={false} /></td>
              <td><ValeurAffichee valeur={ligne.cadence} avecSymbole={false} /></td>
              <td><ValeurAffichee valeur={ligne.ventre} avecSymbole={false} /></td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}

    {#if toutTrouve}
      <p class="ecran-encadre" aria-live="polite">
        50, 100, 150 : la corde ne s'emballe que pour ces cadences-là, et chacune ajoute
        un fuseau. Entre deux fuseaux, un point de la corde reste presque immobile. La
        première cadence, tu la connais : c'est celle de la corde pincée.
      </p>
      <p class="ecran-encadre">
        La main ne bouge que d'un millimètre, et le ventre monte à 25. À la bonne cadence,
        chaque poussée arrive au bon moment et s'ajoute aux précédentes, comme lorsqu'on
        pousse une balançoire.
      </p>
      <Admis phrases={ADMIS_DES_FUSEAUX} />
      <button class="bouton-principal" onclick={auContinuer}>Chercher la formule</button>
    {/if}
  </div>
</div>

<style>
  .reglage { align-self: stretch; display: flex; align-items: center; gap: 8px; }
  /* flex: 1 : le curseur prend toute la largeur laissée par les deux boutons. */
  .reglage input { flex: 1; min-width: 0; height: 44px; accent-color: var(--action); }
  .cran {
    min-width: 52px; min-height: 44px; border: 2px solid var(--action); border-radius: 10px;
    background: var(--carte); color: var(--action); font-size: 15px; font-weight: 700;
  }
  .cran:disabled { opacity: 0.55; }
  .lecture { margin: 0; text-align: center; font-size: 14px; }
  /* min-height : la phrase change pendant qu'on règle ; sa place est réservée (deux lignes). */
  .constat { min-height: 3em; text-align: center; }

  .tableau { align-self: stretch; border-collapse: collapse; font-size: 13px; }
  .tableau th { padding: 4px; text-align: left; font-size: 12px; color: var(--encre-douce); border-bottom: 1px solid var(--trait); }
  .tableau td { padding: 4px; border-bottom: 1px solid var(--trait); vertical-align: middle; }
</style>
