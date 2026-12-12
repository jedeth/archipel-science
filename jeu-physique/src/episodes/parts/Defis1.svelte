<!--
  ÉTAPE 1 « LA DERNIÈRE PART » — « À TOI »
  ========================================
  Trois défis :
    1. servir un quart de tarte ;
    2. servir trois huitièmes de pizza ;
    3. le piège : un gâteau coupé en quatre morceaux INÉGAUX. Le morceau entouré est-il un
       quart ? Non : sans parts égales, pas de fraction.

  Pour servir, le joueur fait les deux gestes de la fraction : il choisit en combien couper
  (le nombre du bas), puis il touche les parts qu'il sert (le nombre du haut).
-->
<script>
  import CadreDeDefi from "./CadreDeDefi.svelte";
  import Plat from "./Plat.svelte";
  import Coupe from "./Coupe.svelte";
  import Choix from "../../composants/Choix.svelte";
  import { SERVICES, PIEGE_1, jugerLeService } from "./donnees.js";
  import { partsEgales, partsDesCoupes } from "../../lib/parts.js";

  let { auContinuer } = $props();   // la fonction appelée après le dernier défi

  let rang = $state(0);             // le défi en cours : 0, 1 ou 2
  let verdict = $state(null);
  let nombre = $state(2);           // en combien le plat est coupé
  let servies = $state([]);         // pour chaque part : true si elle est servie
  let reponse = $state(null);       // la réponse au piège

  let service = $derived(SERVICES[rang] ?? null);   // null : c'est le piège
  let parts = $derived(partsEgales(nombre));
  let etats = $derived(parts.map((part, i) => (servies[i] ? "choisie" : "pleine")));
  let reussi = $derived(verdict !== null && verdict.juste);

  // Recouper le plat remet toutes les parts dedans.
  $effect(() => {
    nombre;
    servies = [];
    verdict = null;
  });

  function toucherUnePart(i) {
    if (reussi) return;
    servies[i] = !servies[i];
    verdict = null;
  }

  function servir() {
    const prises = servies.filter((servie) => servie).length;
    verdict = jugerLeService(prises, nombre, service);
  }

  function suivant() {
    if (rang === 2) {
      auContinuer();
      return;
    }
    rang += 1;
    nombre = 2;
    servies = [];
    verdict = null;
    window.scrollTo(0, 0);
  }

  // ---- Le piège --------------------------------------------------------------------------
  const morceaux = partsDesCoupes(PIEGE_1.coupes);
  const etatsDesMorceaux = morceaux.map((morceau, i) => (i === PIEGE_1.rang ? "choisie" : "pleine"));

  function repondre(choix) {
    reponse = choix.id;
    verdict = { juste: reponse === PIEGE_1.bonne, texte: PIEGE_1.relectures[reponse] };
  }
</script>

{#if service !== null}
  <CadreDeDefi {rang} consigne={service.consigne} {verdict} auSuivant={suivant}>
    <Coupe bind:nombre bloque={reussi} />
    <svg class="plat" viewBox="0 0 320 196" role="group" aria-label={"Une " + service.plat + " coupée en " + nombre + " parts égales"}>
      <Plat cx={160} cy={98} r={84} {parts} {etats} genre={service.plat}
            auToucher={toucherUnePart} nomDeLaPart={(i) => "part " + (i + 1) + " sur " + nombre} />
    </svg>
    {#if !reussi}
      <div class="ecran-panneau">
        <button class="bouton-principal" onclick={servir}>Servir</button>
      </div>
    {/if}
  </CadreDeDefi>
{:else}
  <CadreDeDefi {rang} consigne={PIEGE_1.consigne} {verdict} auSuivant={suivant}>
    <svg class="plat" viewBox="0 0 320 196" role="img" aria-label="Un gâteau coupé en quatre morceaux de tailles différentes. Un morceau est entouré.">
      <Plat cx={160} cy={98} r={84} parts={morceaux} etats={etatsDesMorceaux} genre="gateau" />
    </svg>
    <div class="ecran-panneau">
      <Choix reponses={PIEGE_1.reponses} choisie={reponse === null ? null : { id: reponse }} bloque={reussi} auChoisir={repondre} />
    </div>
  </CadreDeDefi>
{/if}

<style>
  .plat { display: block; width: 100%; height: auto; }
</style>
