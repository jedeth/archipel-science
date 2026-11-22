<!--
  ÉPISODE M2 — ÉTAPE 7 : « LA FORMULE »
  =====================================
  LIGNE-MESURE.md, 4.1, étape 7 : « en mots, la hauteur est à l'ombre ce que le bâton est à
  son ombre ; en tuiles, H/b = S/s. Geste : isoler H (produit en croix), H = b × S ÷ s.
  Giac : avec les mesures, on retrouve 146,6. »

  La scène avance en quatre temps, rangés dans « phase » :
    "mots"    : choisir, entre trois phrases, celle qui dit ce que les mesures ont montré ;
    "lettres" : choisir, entre trois formules, celle qui dit la même chose. Chaque formule
                choisie est essayée par Giac sur une mesure du joueur : ses deux membres
                donnent, ou non, le même nombre (la conséquence montrée) ;
    "isoler"  : isoler H, par un geste vérifié par Giac (composant GestesGuides) ;
    "calcul"  : Giac calcule H avec une mesure faite à une heure quelconque, unités comprises.

  Le scénario demandait des tuiles à assembler ; ici le joueur choisit entre trois
  formules écrites. À VALIDER par Jérôme.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Choix from "../../composants/Choix.svelte";
  import Formule from "../../composants/Formule.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import GestesGuides from "../ep5b/GestesGuides.svelte";
  import { demanderAGiac, calculerEnUnite } from "../../lib/giac.js";
  import { formaterNombre, enTexte } from "../../lib/valeurs.js";
  import {
    PHRASES_DE_LA_FORMULE, BONNE_PHRASE, FORMULES_PROPOSEES, BONNE_FORMULE,
    BATON, DEPART_DE_LA_PROPORTION, GESTES_POUR_ISOLER_H, ADMIS_DE_LA_FORMULE,
    creerBaton, creerHauteurParProportion
  } from "./donnees.js";

  // carnet : la hauteur trouvée par la première méthode ;  mesure : une mesure de la seconde.
  // auContinuer : appelée à la fin, avec { hauteurParProportion: la valeur calculée }.
  let { carnet, mesure, auContinuer } = $props();

  let phase = $state("mots");
  let occupe = $state(false);               // Giac est-il en train de calculer ?
  let erreur = $state("");

  // ---- "mots" --------------------------------------------------------------------------------
  let phraseChoisie = $state(null);
  let phraseJuste = $derived(phraseChoisie !== null && phraseChoisie.id === BONNE_PHRASE);

  // ---- "lettres" -----------------------------------------------------------------------------
  let formuleChoisie = $state(null);
  // Ce que valent les deux membres de la formule choisie, sur la mesure du joueur.
  let membres = $state(null);               // { gauche: nombre, droite: nombre }, ou null
  let formuleJuste = $derived(formuleChoisie !== null && formuleChoisie.id === BONNE_FORMULE && membres !== null);

  // Les quatre longueurs de la mesure, en mètres : celles que Giac mettra à la place des lettres.
  // svelte-ignore state_referenced_locally
  const LONGUEURS = { H: carnet.hauteur.nombre, b: BATON, S: mesure.entiere.nombre, s: mesure.ombreDuBaton.nombre };

  // Remplace les lettres d'une écriture Giac par les longueurs de la mesure.
  //   "H/b" devient "146.6/2".
  function remplacer(expression) {
    // replace avec une fonction : chaque lettre trouvée est remplacée par son nombre.
    return expression.replace(/[HbSs]/g, (lettre) => String(LONGUEURS[lettre]));
  }

  // Le joueur choisit une formule : Giac calcule ses deux membres sur la mesure.
  async function essayer(formule) {
    formuleChoisie = formule;
    membres = null;
    occupe = true;
    erreur = "";
    try {
      const gauche = Number(await demanderAGiac("evalf(" + remplacer(formule.gauche) + ")"));
      const droite = Number(await demanderAGiac("evalf(" + remplacer(formule.droite) + ")"));
      if (Number.isNaN(gauche) || Number.isNaN(droite)) { throw new Error("réponse illisible"); }
      membres = { gauche: gauche, droite: droite };
    } catch (e) {
      erreur = "Giac n'a pas répondu : touche de nouveau la formule.";
    }
    occupe = false;
  }

  // ---- "isoler" ------------------------------------------------------------------------------
  let gestesFinis = $state(false);          // le dernier geste est-il fait ?

  // ---- "calcul" ------------------------------------------------------------------------------
  let resultat = $state.raw(null);          // la hauteur calculée par la proportion, avec son origine
  const baton = creerBaton();

  async function calculer() {
    occupe = true;
    erreur = "";
    try {
      // Giac calcule avec les unités : (2 m × 175,92 m) ÷ 2,4 m, résultat demandé en mètres.
      const reponse = await calculerEnUnite("(" + LONGUEURS.b + "_m)*(" + LONGUEURS.S + "_m)/(" + LONGUEURS.s + "_m)", "m");
      resultat = creerHauteurParProportion(reponse.nombre, baton, mesure.entiere, mesure.ombreDuBaton);
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    }
    occupe = false;
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "mots"}
      Les deux triangles ont la même forme.
      <strong>Laquelle de ces phrases dit ce que tes mesures ont montré ?</strong>
    {:else if phase === "lettres"}
      Appelons H la hauteur de la pyramide, b le bâton, S l'ombre entière de la pyramide et
      s l'ombre du bâton. <strong>Quelle formule dit la même chose que ta phrase ?</strong>
    {:else if phase === "isoler"}
      On cherche la hauteur. <strong>Isole H : choisis le geste qui le laisse seul.</strong>
    {:else}
      Prends une mesure faite à une heure quelconque : l'ombre du bâton y mesure
      {formaterNombre(LONGUEURS.s, 2)} m. <strong>Fais calculer la hauteur de la pyramide.</strong>
    {/if}
  </div>

  {#if phase === "mots"}
    <div class="ecran-panneau">
      <Choix reponses={PHRASES_DE_LA_FORMULE} choisie={phraseChoisie} bloque={phraseJuste} enColonne auChoisir={(reponse) => { phraseChoisie = reponse; }} />
      {#if phraseChoisie !== null}
        <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
        <p class="ecran-encadre" class:detour={!phraseJuste} aria-live="polite">{phraseChoisie.commentaire}</p>
      {/if}
      {#if phraseJuste}
        <button class="bouton-principal" onclick={() => { phase = "lettres"; }}>L'écrire avec des lettres</button>
      {/if}
    </div>

  {:else if phase === "lettres"}
    <div class="ecran-panneau">
      <!-- Les trois formules : chacune est un bouton. -->
      <div class="formules">
        {#each FORMULES_PROPOSEES as formule (formule.id)}
          <button class="formule" class:choisie={formuleChoisie === formule} disabled={occupe || formuleJuste} onclick={() => essayer(formule)} aria-label={"Formule " + formule.id}><Formule latex={formule.latex} /></button>
        {/each}
      </div>
      {#if membres !== null}
        <p class="ecran-encadre" class:detour={!formuleJuste} aria-live="polite">
          Giac l'essaie sur ta mesure (H = {formaterNombre(LONGUEURS.H, 1)} m, b = {LONGUEURS.b} m, S = {formaterNombre(LONGUEURS.S, 2)} m, s = {formaterNombre(LONGUEURS.s, 2)} m) :
          à gauche {formaterNombre(membres.gauche, Math.abs(membres.gauche) < 1 ? 4 : 2)}, à droite {formaterNombre(membres.droite, Math.abs(membres.droite) < 1 ? 4 : 2)}.
          {#if formuleJuste}Les deux membres sont égaux : la formule tient.{:else}Ce n'est pas égal : la formule ne tient pas.{/if}
        </p>
      {/if}
      {#if formuleJuste}
        <button class="bouton-principal" onclick={() => { phase = "isoler"; }}>Se servir de la formule</button>
      {/if}
    </div>

  {:else if phase === "isoler"}
    <GestesGuides depart={DEPART_DE_LA_PROPORTION} etapes={GESTES_POUR_ISOLER_H} auFinir={() => { gestesFinis = true; }} />
    {#if gestesFinis}
      <div class="ecran-panneau">
        <button class="bouton-principal" onclick={() => { phase = "calcul"; }}>Remplacer les lettres</button>
      </div>
    {/if}

  {:else}
    <Formule latex={"H = \\dfrac{b \\times S}{s}"} bloc />
    <div class="ecran-panneau">
      <div class="valeurs">
        <ValeurAffichee valeur={baton} /><ValeurAffichee valeur={mesure.entiere} /><ValeurAffichee valeur={mesure.ombreDuBaton} />
      </div>
      {#if resultat === null}
        <button class="bouton-principal" disabled={occupe} onclick={calculer}>Calculer avec Giac</button>
      {:else}
        <div class="resultat"><ValeurAffichee valeur={resultat} grande /></div>
        <p class="ecran-encadre" aria-live="polite">
          {enTexte(resultat)} : la même hauteur que par la première méthode ({enTexte(carnet.hauteur)}),
          trouvée cette fois à une heure quelconque. Trois longueurs mesurées au sol en donnent
          une quatrième, qu'aucune corde ne peut suivre.
        </p>
        <Admis phrases={ADMIS_DE_LA_FORMULE} />
        <button class="bouton-principal" onclick={() => auContinuer({ hauteurParProportion: resultat })}>Le défi</button>
      {/if}
    </div>
  {/if}

  {#if erreur !== ""}<p class="ecran-note" aria-live="polite">{erreur}</p>{/if}
</div>

<style>
  /* Les formules proposées : trois boutons l'un sous l'autre. */
  .formules { display: grid; gap: 8px; align-self: stretch; }
  .formule { min-height: 60px; padding: 6px 10px; border: 2px solid var(--action); border-radius: 12px; background: #ffffff; font-size: 17px; cursor: pointer; }
  .formule.choisie { background: #e6eefb; }

  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  .resultat { display: flex; justify-content: center; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
