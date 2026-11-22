<!--
  ÉPISODE V5 — ÉTAPE 6 : « FLÈCHES »
  ==================================
  LIGNE-ONDES.md, 6, V5 : « chaque onde est la flèche tournante de l'épisode 4. Deux flèches
  opposées donnent zéro ; deux flèches alignées, le double. »

  Deux temps :
    1. LA LONGUEUR D'ONDE. Giac calcule, avec les unités, célérité ÷ fréquence : 0,773 m.
       Pendant que la flèche fait un tour, l'onde avance de cette longueur.
    2. LES DEUX FLÈCHES. Le joueur règle la différence des trajets (un curseur, ou les quatre
       différences qu'il a relevées). La seconde flèche prend du retard : différence ÷
       longueur d'onde, en tours. Il voit les flèches s'aligner (somme 2) ou s'opposer
       (somme 0). Puis une question : de quel retard faut-il pour un calme ?
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Question from "../../composants/Question.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import DeuxFleches from "./DeuxFleches.svelte";
  import { calculerEnUnite } from "../../lib/giac.js";
  import { sommeDeDeuxFleches } from "../../lib/interferences.js";
  import {
    EXPRESSION_DE_LAMBDA, DIFFERENCE_MAX, SOMME_PRESQUE_NULLE, QUESTION_DU_DEMI_TOUR, ADMIS_DES_FLECHES,
    creerCelerite, creerNote, creerLongueurDOnde, creerDifferenceChoisie, creerRetard, creerSomme
  } from "./donnees.js";

  // carnet : ce que le joueur a noté (ses quatre relevés).
  // auContinuer reçoit une page de carnet : { lambda: la longueur d'onde, en mètres }.
  let { carnet, auContinuer } = $props();

  // ---- La longueur d'onde ---------------------------------------------------------------------
  let enCours = $state(false);          // Giac est-il en train de calculer ?
  let erreur = $state(null);            // un message si Giac n'a pas répondu
  let lambda = $state.raw(null);        // la longueur d'onde (une valeur), ou null

  async function calculerLambda() {
    enCours = true;
    erreur = null;
    try {
      const reponse = await calculerEnUnite(EXPRESSION_DE_LAMBDA, "m");
      lambda = creerLongueurDOnde(Number(reponse.nombre));
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    } finally {
      enCours = false;               // « finally » : fait dans tous les cas
    }
  }

  // ---- Les deux flèches -----------------------------------------------------------------------
  let centimetres = $state(0);          // la différence des trajets choisie, en centimètres
  let difference = $derived(creerDifferenceChoisie(centimetres / 100));
  // Le retard de la seconde flèche, en tours (une valeur calculée) ; nul tant que λ manque.
  let retard = $derived(lambda === null ? null : creerRetard(difference, lambda));
  // La longueur de la somme des deux flèches (chacune de longueur 1).
  let somme = $derived(retard === null ? 2 : sommeDeDeuxFleches(1, 1, difference.nombre / lambda.nombre));

  // Les relevés du joueur, proposés comme réglages tout prêts : on arrondit chaque
  // différence au centimètre, le pas du curseur.
  // svelte-ignore state_referenced_locally
  const RELEVES = carnet.releves.map((r) => ({ numero: r.numero, sorte: r.sorte, centimetres: Math.round(r.difference.nombre * 100), valeur: r.difference }));
  // Les relevés déjà essayés (leurs numéros). $state.raw : on remplace la liste entière.
  let essayes = $state.raw([]);
  let tousEssayes = $derived(RELEVES.every((r) => essayes.includes(r.numero)));
  let compris = $state(false);          // la question du demi-tour est-elle résolue ?

  function essayer(releve) {
    centimetres = releve.centimetres;
    if (!essayes.includes(releve.numero)) { essayes = [...essayes, releve.numero]; }
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Dans l'épisode 4, l'ombre d'un plot posé sur un disque qui tourne faisait le va-et-vient
    d'un oscillateur. On peut donc représenter chaque onde par une flèche qui tourne : un
    tour par aller-retour de l'air. Pendant ce tour, l'onde avance d'une longueur d'onde.
    <strong>Calcule la longueur d'onde du son, puis essaie tes quatre relevés.</strong>
  </div>

  <div class="ecran-panneau">
    <div class="valeurs">
      <ValeurAffichee valeur={creerCelerite()} />
      <ValeurAffichee valeur={creerNote()} />
    </div>
    {#if lambda === null}
      <button class="bouton-principal" onclick={calculerLambda} disabled={enCours}>Calculer v ÷ f avec Giac</button>
    {:else}
      <!-- aria-live : un lecteur d'écran annonce ce bloc quand il apparaît. -->
      <p class="ligne" aria-live="polite">La longueur d'onde : <ValeurAffichee valeur={lambda} /></p>
    {/if}
    {#if erreur !== null}<p class="ecran-note" aria-live="polite">{erreur}</p>{/if}
  </div>

  {#if lambda !== null}
    <DeuxFleches retard={difference.nombre / lambda.nombre} />

    <div class="ecran-panneau">
      <!-- Les quatre relevés du joueur : un bouton chacun. -->
      <p class="titre">Tes relevés</p>
      <div class="releves">
        {#each RELEVES as releve (releve.numero)}
          <button class:actif={centimetres === releve.centimetres} class:vu={essayes.includes(releve.numero)} onclick={() => essayer(releve)}>
            {releve.sorte}<br />{String(releve.valeur.nombre).replace(".", ",")} m
          </button>
        {/each}
      </div>
      <!-- Le curseur : pour essayer n'importe quelle différence, de 0 à 1,20 m. -->
      <!-- bind:value : le curseur et la variable « centimetres » restent toujours égaux. -->
      <input type="range" min="0" max={DIFFERENCE_MAX} step="1" bind:value={centimetres} aria-label="Différence des trajets, en centimètres" />
      <div class="valeurs">
        <ValeurAffichee valeur={difference} />
        <ValeurAffichee valeur={retard} />
        <ValeurAffichee valeur={creerSomme(somme)} />
      </div>
      <!-- min-height : la phrase change pendant qu'on règle ; sa place est réservée. -->
      <p class="ecran-note constat" aria-live="polite">
        {#if somme < SOMME_PRESQUE_NULLE}
          Les deux flèches sont opposées : leur somme est presque nulle. C'est un calme.
        {:else if somme > 1.95}
          Les deux flèches sont alignées : leur somme vaut le double. C'est un renfort.
        {:else}
          Les deux flèches font un angle : leur somme est entre 0 et 2.
        {/if}
      </p>

      {#if tousEssayes}
        <Question question={QUESTION_DU_DEMI_TOUR} auJuste={() => { compris = true; }} />
      {:else}
        <p class="ecran-note">Essaie tes quatre relevés, l'un après l'autre.</p>
      {/if}
      {#if compris}
        <Admis phrases={ADMIS_DES_FLECHES} />
        <button class="bouton-principal" onclick={() => auContinuer({ lambda: lambda.nombre })}>Écrire la règle</button>
      {/if}
    </div>
  {/if}
</div>

<style>
  .valeurs { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; }
  .ligne { margin: 0; text-align: center; }
  .titre { margin: 0; align-self: flex-start; font-size: 13px; font-weight: 700; color: var(--encre-douce); }
  .releves { align-self: stretch; display: flex; gap: 6px; }
  /* flex: 1 : les quatre boutons se partagent la largeur. */
  .releves button {
    flex: 1; min-height: 48px; padding: 2px; border: 2px solid var(--action); border-radius: 10px;
    background: var(--carte); color: var(--action); font-size: 12px; font-weight: 700; line-height: 1.3;
  }
  .releves button.vu { border-style: dashed; }
  .releves button.actif { background: var(--action); color: #ffffff; border-style: solid; }
  input[type="range"] { align-self: stretch; height: 44px; accent-color: var(--action); }
  .constat { min-height: 3em; text-align: center; }
</style>
