<!--
  ÉPISODE V2 — ÉTAPE 7 : « FORMULE »
  ==================================
  LIGNES-VAGUE-FEU-SCENARIOS.md, 4, étape 7 : « par les unités, comme dans l'épisode 3b.
  Avec l'écart a, la raideur k et la masse m, une seule combinaison donne des mètres par
  seconde. Les unités ne voient pas un nombre caché devant ; la mesure le donne : 12,7
  mesuré, 12,65 calculé. Cette fois, le nombre vaut 1. Autre lecture : la secousse met
  racine de m ÷ k, soit 0,158 s, pour passer d'une masse à la suivante. »

  Le geste de calcul de l'épisode : TROUVER UNE FORMULE PAR LES UNITÉS.
    1. Quatre combinaisons de a, k et m. Le joueur en choisit une ; Giac la calcule avec les
       unités et tente de la convertir en centimètres par seconde. Si les unités ne sont pas
       celles d'une vitesse, Giac refuse, et dit ce que la combinaison donne vraiment.
    2. La bonne combinaison donne 12,65 cm/s : c'est la vitesse mesurée. Le nombre caché
       devant vaut donc 1.
    3. Une seconde lecture : le temps de passage d'une masse à la suivante.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Formule from "../../composants/Formule.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { demanderAGiac, lireReponseAvecUnite, calculerEnUnite } from "../../lib/giac.js";
  import { uniteMksaEnLatex } from "../ep3b/donnees.js";
  import {
    COMBINAISONS, BONNE_COMBINAISON, EXPRESSION_D_UN_INTERVALLE, ADMIS_DE_LA_FORMULE,
    creerVitesseParFormule, creerDureeDUnIntervalle
  } from "./donnees.js";

  // auContinuer : appelée quand le joueur passe à l'étape suivante.
  let { auContinuer } = $props();

  let enCours = $state(false);          // Giac est-il en train de calculer ?
  let erreur = $state(null);            // un message si Giac n'a pas répondu
  // Le dernier essai : { combinaison, valeur } si Giac a accepté,
  //                    { combinaison, unite } (une unité écrite en LaTeX) s'il a refusé.
  let essai = $state.raw(null);
  // Le temps de passage d'une masse à la suivante (une valeur calculée), ou null.
  let intervalle = $state.raw(null);

  let trouve = $derived(essai !== null && essai.combinaison.id === BONNE_COMBINAISON);

  // Le joueur choisit une combinaison. « async » : la fonction attend Giac sans bloquer l'écran.
  async function essayer(combinaison) {
    enCours = true;
    erreur = null;
    try {
      // Giac calcule avec les unités, puis convertit en centimètres par seconde.
      const reponse = await calculerEnUnite(combinaison.giac, "cm/s");
      essai = { combinaison: combinaison, valeur: creerVitesseParFormule(Number(reponse.nombre)) };
    } catch (refus) {
      // Giac refuse : les unités ne sont pas celles d'une vitesse. On lui demande alors ce
      // que la combinaison vaut dans les unités de base (« mksa » : mètre, kilogramme, seconde, ampère).
      try {
        const enUnitesDeBase = lireReponseAvecUnite(await demanderAGiac("mksa(" + combinaison.giac + ")"));
        essai = { combinaison: combinaison, unite: uniteMksaEnLatex(enUnitesDeBase.unite) };
      } catch (e) {
        erreur = "Giac n'a pas répondu : réessaie.";
      }
    } finally {
      enCours = false;               // « finally » : fait dans tous les cas
    }
  }

  // La seconde lecture : le temps de passage d'une masse à la suivante.
  async function calculerLIntervalle() {
    enCours = true;
    erreur = null;
    try {
      const reponse = await calculerEnUnite(EXPRESSION_D_UN_INTERVALLE, "s");
      intervalle = creerDureeDUnIntervalle(Number(reponse.nombre));
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    } finally {
      enCours = false;
    }
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    La vitesse de la bosse dépend des ressorts (k), des masses (m), et sans doute de
    l'écart entre deux masses (a). Comme dans l'épisode 3b, laisse parler les unités.
    <strong>Quelle combinaison donne une vitesse ? Giac calcule avec a = 2 cm, k = 4 N/m et m = 100 g.</strong>
  </div>

  <div class="ecran-panneau">
    <!-- Les quatre combinaisons : une grille de deux colonnes. -->
    <div class="combinaisons">
      {#each COMBINAISONS as combinaison (combinaison.id)}
        <button class="bouton-secondaire" class:choisie={essai !== null && essai.combinaison.id === combinaison.id}
                onclick={() => essayer(combinaison)} disabled={enCours || trouve}>
          <Formule latex={combinaison.latex} />
        </button>
      {/each}
    </div>

    {#if essai !== null && !trouve}
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
      <p class="ecran-encadre detour" aria-live="polite">
        Giac refuse de convertir en centimètres par seconde. Cette combinaison donne des
        <Formule latex={essai.unite} /> : {essai.combinaison.refus} Essaie une autre combinaison.
      </p>
    {/if}

    {#if trouve}
      <Formule latex={"v = a\\,\\sqrt{\\dfrac{k}{m}}"} bloc />
      <p class="ligne" aria-live="polite">Giac calcule : <ValeurAffichee valeur={essai.valeur} avecSymbole={false} /></p>
      <p class="ecran-encadre">
        Tu avais mesuré 12,7 cm/s. Dans l'épisode 3b, les unités avaient laissé un nombre
        caché devant la formule : 2π. Ici, la mesure et le calcul s'accordent sans rien
        ajouter : le nombre caché vaut 1.
      </p>

      {#if intervalle === null}
        <p class="ecran-note">La bosse avance d'un écart a à la fois. Combien de temps lui faut-il pour passer d'une masse à la suivante ?</p>
        <button class="bouton-principal" onclick={calculerLIntervalle} disabled={enCours}>Calculer a ÷ v avec Giac</button>
      {:else}
        <Formule latex={"\\dfrac{a}{v} = \\sqrt{\\dfrac{m}{k}}"} bloc />
        <p class="ligne" aria-live="polite">Giac calcule : <ValeurAffichee valeur={intervalle} avecSymbole={false} /></p>
        <p class="ecran-encadre">
          Chaque masse passe le mouvement à la suivante en 0,158 s, quel que soit l'écart
          entre elles. Tu reconnais la racine de l'épisode 3b : la masse seule mettait
          0,993 s pour un aller-retour, et 0,993 ÷ 2π = 0,158.
        </p>
        <Admis phrases={ADMIS_DE_LA_FORMULE} />
        <button class="bouton-principal" onclick={auContinuer}>Passer au défi</button>
      {/if}
    {/if}

    {#if erreur !== null}<p class="ecran-note" aria-live="polite">{erreur}</p>{/if}
  </div>
</div>

<style>
  /* Une grille de deux colonnes égales. */
  .combinaisons { align-self: stretch; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .combinaisons button { min-height: 64px; }
  .choisie { border-color: var(--action); box-shadow: inset 0 0 0 2px var(--action); }
  .ligne { margin: 0; text-align: center; }
  /* Le commentaire d'un essai refusé : un liseré orange, ni rouge ni croix. */
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
