<!--
  ÉPISODE M6 — ÉTAPE 7 : « FORMULE »
  ==================================
  LIGNE-MESURE.md, 8.2, étape 7 : « f = 1/(2L) × √(T/μ). La notation f(L) arrive : la machine
  prend L et rend f. Geste : isoler T, la tension pour accorder. Giac : solve(…) rend
  (2*L*f)^2*mu. Unités : 2 × 0,65 m × 110 Hz = 143 m/s, la vitesse de l'onde sur la corde. »

  La scène a trois temps :
    1. "vitesse" : la droite de l'étape précédente disait « f × L ne change pas ». On l'écrit
       f = v ÷ (2L). Giac calcule v, avec ses unités, à partir de la corde entière : 143 m/s ;
    2. "machine" : la règle devient une machine. Le joueur y entre une longueur qu'il n'a
       jamais mesurée ; la machine prévoit la fréquence ; le monocorde vérifie. C'EST LE
       POUVOIR NOUVEAU de l'épisode : prévoir une valeur jamais mesurée ;
    3. "tension" : la formule entière, avec la tension T et la masse par mètre μ. Trois
       gestes algébriques, vérifiés par Giac, isolent T ; Giac la calcule, avec ses unités.

  L'écriture f(L) est montrée et lue « f de L ». Son nom (une fonction) attend la trouvaille.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Formule from "../../composants/Formule.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import GestesGuides from "../ep5b/GestesGuides.svelte";
  import Monocorde from "./Monocorde.svelte";
  import { jouerNote } from "./son.js";
  import { calculerEnUnite } from "../../lib/giac.js";
  import {
    LONGUEUR_A_VIDE, FREQUENCE_A_VIDE, LONGUEURS_A_PREVOIR, MASSE_PAR_METRE,
    DEPART_DE_LA_TENSION, GESTES_POUR_ISOLER_T, ADMIS_DE_LA_FORMULE,
    mesurerLaFrequence, creerLongueur, creerFrequence, creerVitesse, creerFrequencePrevue, creerMasseParMetre, creerTension
  } from "./donnees.js";

  // auContinuer : appelée à la fin de la scène.
  let { auContinuer } = $props();

  // Combien de temps la corde est dessinée en train de vibrer, en millisecondes.
  const DUREE_DE_LA_VIBRATION = 700;

  let phase = $state("vitesse");             // "vitesse", "machine" ou "tension"
  let occupe = $state(false);                // Giac est-il en train de calculer ?
  let erreur = $state("");

  // Fait un travail avec Giac, en signalant qu'on attend, et en disant si Giac n'a pas répondu.
  // « async » : la fonction attend la réponse de Giac sans bloquer l'écran.
  async function avecGiac(travail) {
    occupe = true;
    erreur = "";
    try { await travail(); }
    catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }

  // ---- "vitesse" -----------------------------------------------------------------------------
  // La mesure de la corde entière : 65 cm, 110 Hz.
  const longueurAVide = creerLongueur(LONGUEUR_A_VIDE);
  const frequenceAVide = creerFrequence(FREQUENCE_A_VIDE);
  let vitesse = $state.raw(null);            // la vitesse sur la corde, calculée par Giac

  function calculerLaVitesse() {
    avecGiac(async () => {
      // Giac calcule avec les unités : des centimètres fois des hertz, résultat demandé en mètres par seconde.
      const reponse = await calculerEnUnite("2*(" + LONGUEUR_A_VIDE + "_cm)*(" + FREQUENCE_A_VIDE + "_Hz)", "m/s");
      vitesse = creerVitesse(reponse.nombre, longueurAVide, frequenceAVide);
    });
  }

  // ---- "machine" -----------------------------------------------------------------------------
  let entree = $state(null);                 // la longueur entrée dans la machine, en centimètres
  let prevision = $state.raw(null);          // la fréquence prévue, calculée par Giac
  let verification = $state.raw(null);       // la fréquence mesurée ensuite sur le monocorde
  let vibre = $state(false);
  let verifiees = $state(0);                 // combien de prévisions ont été vérifiées

  let valeurDeLEntree = $derived(entree === null ? null : creerLongueur(entree));

  // Le joueur entre une longueur dans la machine : Giac calcule la fréquence prévue.
  function prevoir(centimetres) {
    entree = centimetres;
    prevision = null;
    verification = null;
    avecGiac(async () => {
      const reponse = await calculerEnUnite("(" + vitesse.nombre + "_(m/s))/(2*(" + centimetres + "_cm))", "Hz");
      prevision = creerFrequencePrevue(reponse.nombre, vitesse, creerLongueur(centimetres));
    });
  }

  // Le joueur vérifie sur le monocorde : le chevalet est à la longueur entrée, on pince, on mesure.
  function verifier() {
    const frequence = mesurerLaFrequence(entree);
    jouerNote(frequence);
    verification = creerFrequence(frequence);
    verifiees = verifiees + 1;
    vibre = true;
    // setTimeout : « dans tant de millisecondes, fais ceci ».
    setTimeout(() => { vibre = false; }, DUREE_DE_LA_VIBRATION);
  }

  // ---- "tension" -----------------------------------------------------------------------------
  let gestesFinis = $state(false);
  const masse = creerMasseParMetre();
  let tension = $state.raw(null);            // la tension de la corde, calculée par Giac

  function calculerLaTension() {
    avecGiac(async () => {
      // Giac convertit les centimètres en mètres et les grammes en kilogrammes : résultat en newtons.
      const reponse = await calculerEnUnite("(2*(" + LONGUEUR_A_VIDE + "_cm)*(" + FREQUENCE_A_VIDE + "_Hz))^2*(" + MASSE_PAR_METRE + "_(g/m))", "N");
      tension = creerTension(reponse.nombre, longueurAVide, frequenceAVide, masse);
    });
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "vitesse"}
      Ta droite le disait : la fréquence multipliée par la longueur ne change pas. On écrit
      cette règle avec une lettre, v : la vitesse à laquelle une secousse court le long de la corde.
      <strong>Fais calculer v à partir de la corde entière.</strong>
    {:else if phase === "machine"}
      La règle est une machine : on y entre une longueur L, elle rend une fréquence. On
      l'écrit f(L), et on lit « f de L ».
      <strong>Entre dans la machine une longueur que tu n'as jamais mesurée, puis vérifie sur le monocorde.</strong>
    {:else}
      D'où vient la vitesse v ? De la tension T de la corde, et de la masse μ d'un mètre de
      corde. Pour accorder une corde, on règle sa tension.
      <strong>Isole T : choisis les gestes qui le laissent seul.</strong>
    {/if}
  </div>

  {#if phase === "vitesse"}
    <Formule latex={"f = \\dfrac{v}{2L}"} bloc />
    <div class="ecran-panneau">
      <div class="valeurs"><ValeurAffichee valeur={longueurAVide} /><ValeurAffichee valeur={frequenceAVide} /></div>
      {#if vitesse === null}
        <Formule latex={"v = 2 \\times L \\times f"} bloc />
        <button class="bouton-principal" disabled={occupe} onclick={calculerLaVitesse}>Calculer v avec Giac</button>
      {:else}
        <div class="valeurs"><ValeurAffichee valeur={vitesse} grande /></div>
        <!-- aria-live : un lecteur d'écran annonce ce texte quand il apparaît. -->
        <p class="ecran-encadre" aria-live="polite">
          143 mètres par seconde : sur cette corde, une secousse court plus vite qu'une
          voiture sur l'autoroute. Avec ce seul nombre, la règle est complète.
        </p>
        <button class="bouton-principal" onclick={() => { phase = "machine"; }}>Faire marcher la règle</button>
      {/if}
    </div>

  {:else if phase === "machine"}
    <Formule latex={"f(L) = \\dfrac{v}{2L}"} bloc />
    <div class="ecran-panneau">
      <!-- Les longueurs à entrer dans la machine : aucune n'a de repère sur le monocorde. -->
      <p class="entrer">Entrer dans la machine :</p>
      <div class="entrees">
        {#each LONGUEURS_A_PREVOIR as centimetres (centimetres)}
          <button class="entree" class:choisie={entree === centimetres} disabled={occupe} onclick={() => prevoir(centimetres)}>L = {centimetres} cm</button>
        {/each}
      </div>

      {#if prevision !== null}
        <div class="valeurs"><ValeurAffichee valeur={valeurDeLEntree} /><ValeurAffichee valeur={prevision} grande /></div>
        <Monocorde longueur={entree} {vibre} description="Le monocorde, le chevalet à {entree} centimètres." />
        {#if verification === null}
          <button class="bouton-principal" onclick={verifier}>Vérifier : pincer la corde à {entree} cm</button>
        {:else}
          <div class="valeurs"><ValeurAffichee valeur={verification} grande /></div>
          <p class="ecran-encadre" aria-live="polite">
            La machine avait prévu juste, avant toute mesure. L'écart, s'il y en a un, vient
            de l'appareil, qui arrondit au dixième de hertz.
          </p>
        {/if}
      {/if}

      {#if verifiees > 0}
        <p class="ecran-encadre">
          Une table ne répond que pour ses lignes. La machine répond pour toutes les
          longueurs, même celles qu'on n'a jamais essayées.
        </p>
        <button class="bouton-principal" onclick={() => { phase = "tension"; }}>Et la tension de la corde ?</button>
      {/if}
    </div>

  {:else}
    <GestesGuides depart={DEPART_DE_LA_TENSION} etapes={GESTES_POUR_ISOLER_T} auFinir={() => { gestesFinis = true; }} />
    {#if gestesFinis}
      <div class="ecran-panneau">
        <div class="valeurs">
          <ValeurAffichee valeur={longueurAVide} /><ValeurAffichee valeur={frequenceAVide} /><ValeurAffichee valeur={masse} />
        </div>
        {#if tension === null}
          <button class="bouton-principal" disabled={occupe} onclick={calculerLaTension}>Calculer la tension avec Giac</button>
        {:else}
          <div class="valeurs"><ValeurAffichee valeur={tension} grande /></div>
          <p class="ecran-encadre" aria-live="polite">
            Une centaine de newtons : la corde tire sur ses attaches comme le ferait un poids
            d'une dizaine de kilogrammes. Tendre davantage la corde fait monter la note.
          </p>
          <Admis phrases={ADMIS_DE_LA_FORMULE} />
          <button class="bouton-principal" onclick={auContinuer}>Le défi</button>
        {/if}
      </div>
    {/if}
  {/if}

  {#if erreur !== ""}<p class="ecran-note" aria-live="polite">{erreur}</p>{/if}
</div>

<style>
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  .entrer { margin: 0; font-weight: 700; font-size: 14px; }
  /* Les longueurs à entrer : trois boutons côte à côte. */
  .entrees { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; align-self: stretch; }
  .entree { min-height: 46px; padding: 4px 6px; border: 2px solid var(--action); border-radius: 12px; background: #ffffff; font-size: 15px; font-weight: 700; color: var(--action); cursor: pointer; }
  .entree.choisie { background: var(--action); color: #ffffff; }
</style>
