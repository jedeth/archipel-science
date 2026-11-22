<!--
  ÉPISODE V1 — ÉTAPE 6 : « LES LÂCHERS OÙ RIEN NE S'ÉCHANGE »
  ===========================================================
  LIGNES-VAGUE-FEU-SCENARIOS.md, 3, étape 5 (suite) : « Puis le joueur cherche les lâchers
  où rien ne s'échange. Il y en a deux : les deux masses du même côté (dix allers-retours
  en 9,93 s), ou en sens opposés (8,89 s). »

  Le joueur place les DEUX masses où il veut, puis touche « Lâcher ».
    - Si le mouvement passe d'une masse à l'autre, l'essai dure cinq secondes, et l'écran
      le dit : il faut chercher encore.
    - Si rien ne s'échange, le chronomètre compte dix allers-retours, et la durée est notée.
  Il y a deux lâchers à trouver. Leurs noms (« en phase », « en opposition ») attendent la
  trouvaille : ici on dit « du même côté » et « en sens opposés ».

  PRÉCAUTION : la consigne ne change pas pendant que le doigt tire une masse.
-->
<script>
  import { onDestroy } from "svelte";
  import Admis from "../../composants/Admis.svelte";
  import Chronometre from "../../composants/Chronometre.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import DeuxMasses from "./DeuxMasses.svelte";
  import JaugeTrois from "./JaugeTrois.svelte";
  import { creerHorloge } from "../../lib/horloge.svelte.js";
  import { allersRetoursFaits } from "../../lib/temps.js";
  import { sorteDeLacher } from "../../lib/couplage.js";
  import {
    MONTAGE, DUREE_D_UN_ESSAI, ALLERS_RETOURS, PERIODE_ENSEMBLE, PERIODE_OPPOSEE,
    CONSTATS_DES_ESSAIS, ADMIS_DES_ESSAIS, calerLEcart, situationALInstant, creerDureeDeDix, creerPeriode
  } from "./donnees.js";

  // auContinuer : appelée quand le joueur passe à l'étape suivante.
  let { auContinuer } = $props();

  const horloge = creerHorloge();
  onDestroy(() => horloge.arreter());

  // "main"   : le doigt place les masses ;
  // "essai"  : un lâcher où le mouvement s'échange, regardé pendant cinq secondes ;
  // "mesure" : un lâcher où rien ne s'échange, chronométré sur dix allers-retours.
  let phase = $state("main");
  // Les écarts donnés par le doigt, en centimètres. $state.raw : on remplace l'objet entier.
  let depart = $state.raw({ gauche: 0, droite: 0 });
  // La sorte du dernier lâcher : "melange", "ensemble", "oppose", ou null avant le premier.
  let dernier = $state(null);
  // Les durées de dix allers-retours déjà mesurées : une valeur lue par sorte, ou null.
  let durees = $state.raw({ ensemble: null, oppose: null });

  let temps = $derived(phase === "main" ? 0 : horloge.etat.temps);
  let situation = $derived(situationALInstant(temps, depart, MONTAGE));

  // La période du lâcher en cours de mesure (elle sert à compter les allers-retours).
  let periode = $derived(dernier === "oppose" ? PERIODE_OPPOSEE : PERIODE_ENSEMBLE);
  let allersRetours = $derived(phase === "mesure" ? allersRetoursFaits(temps, periode) : null);

  // Les deux lâchers sont-ils trouvés ?
  let toutTrouve = $derived(durees.ensemble !== null && durees.oppose !== null);
  // Les périodes : chaque durée de dix allers-retours, divisée par dix.
  let periodeEnsemble = $derived(durees.ensemble !== null ? creerPeriode("ensemble", durees.ensemble) : null);
  let periodeOpposee = $derived(durees.oppose !== null ? creerPeriode("oppose", durees.oppose) : null);

  // Le doigt tire une masse ; l'autre reste où elle est.
  function tirer(cote, centimetres) {
    if (phase !== "main") { return; }
    depart = { ...depart, [cote]: calerLEcart(centimetres) };
  }

  // Le joueur touche « Lâcher » : les deux masses partent en même temps.
  function lacherLesDeux() {
    const sorte = sorteDeLacher(depart.gauche, depart.droite);
    if (sorte === "repos") { return; }
    dernier = sorte;
    if (sorte === "melange") {
      phase = "essai";
      horloge.demarrer({ jusqua: DUREE_D_UN_ESSAI, auBout: () => { phase = "main"; } });
      return;
    }
    // Rien ne s'échange : on chronomètre dix allers-retours, exactement.
    phase = "mesure";
    const dureeDeDix = ALLERS_RETOURS * (sorte === "oppose" ? PERIODE_OPPOSEE : PERIODE_ENSEMBLE);
    horloge.demarrer({
      jusqua: dureeDeDix,
      auBout: () => {
        durees = { ...durees, [sorte]: creerDureeDeDix(sorte, dureeDeDix) };
        phase = "main";
      }
    });
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Cette fois, tu peux écarter les deux masses. Le plus souvent, le mouvement passe de
    l'une à l'autre.
    <strong>Trouve les deux lâchers où rien ne s'échange : place les masses, puis touche « Lâcher ».</strong>
  </div>

  <JaugeTrois gauche={situation.energies.gauche} lien={situation.energies.lien} droite={situation.energies.droite} />
  <!-- Le chronomètre gagne une ligne (« aller-retour 3 sur 10 ») pendant une mesure : on lui
       réserve cette hauteur, pour que le dessin du dessous ne saute pas. -->
  <div class="place-du-chronometre">
    <Chronometre temps={temps} allersRetours={allersRetours} total={ALLERS_RETOURS} enMarche={phase !== "main"} />
  </div>

  <DeuxMasses gauche={situation.gauche} droite={situation.droite}
              tirables={phase === "main" ? ["gauche", "droite"] : []} auTirer={tirer}
              description="Les deux masses reliées par le petit ressort. Chacune peut être écartée." />

  <div class="ecran-panneau">
    <!-- Le bouton est grisé tant que les deux masses sont au repos, et pendant un essai. -->
    <button class="bouton-principal" onclick={lacherLesDeux}
            disabled={phase !== "main" || (depart.gauche === 0 && depart.droite === 0)}>Lâcher</button>

    <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
    <p class="ecran-note constat" aria-live="polite">
      {#if dernier === null}
        Les deux masses se posent par demi-centimètres.
      {:else}
        {CONSTATS_DES_ESSAIS[dernier]}
      {/if}
    </p>

    <!-- Ce qui est déjà trouvé : une ligne par lâcher. -->
    <div class="trouves">
      <p class="ligne">
        <span class="nom">Du même côté :</span>
        {#if durees.ensemble !== null}
          <ValeurAffichee valeur={durees.ensemble} /> <ValeurAffichee valeur={periodeEnsemble} />
        {:else}<span class="attente">à trouver</span>{/if}
      </p>
      <p class="ligne">
        <span class="nom">En sens opposés :</span>
        {#if durees.oppose !== null}
          <ValeurAffichee valeur={durees.oppose} /> <ValeurAffichee valeur={periodeOpposee} />
        {:else}<span class="attente">à trouver</span>{/if}
      </p>
    </div>

    {#if toutTrouve}
      <p class="ecran-encadre">
        Du même côté, un aller-retour dure 0,993 s : exactement comme une masse seule. En
        sens opposés, il est plus court : 0,889 s. Le petit ressort y est donc pour quelque
        chose. Tout autre lâcher est un mélange de ces deux-là.
      </p>
      <Admis phrases={ADMIS_DES_ESSAIS} />
      <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
    {/if}
  </div>
</div>

<style>
  .place-du-chronometre { min-height: 72px; }
  /* min-height : la phrase change de longueur ; on lui réserve trois lignes. */
  .constat { min-height: 4.2em; }
  .trouves { align-self: stretch; }
  .ligne { margin: 0 0 6px 0; display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
  .nom { font-weight: 700; font-size: 14px; }
  .attente { font-size: 14px; color: var(--encre-douce); }
</style>
