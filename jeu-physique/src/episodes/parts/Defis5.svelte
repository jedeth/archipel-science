<!--
  ÉTAPE 5 « TROIS QUARTS DE LA CLASSE » — « À TOI »
  =================================================
  Trois défis :
    1. prendre les 2/3 de 12 œufs ;
    2. prendre les 3/5 de 20 billes ;
    3. le piège : les 3/4 de 10 élèves. On ne peut pas : 10 élèves ne se rangent pas en 4
       équipes égales. Avec 10 pizzas, on peut : les deux qui restent se coupent en deux.

  Pour prendre une fraction d'un tas, le joueur refait les deux gestes de la scène : il
  choisit le nombre de groupes égaux (le nombre du bas), puis il touche les groupes qu'il
  prend (le nombre du haut).
-->
<script>
  import CadreDeDefi from "./CadreDeDefi.svelte";
  import Partage from "./Partage.svelte";
  import Coupe from "./Coupe.svelte";
  import Choix from "../../composants/Choix.svelte";
  import { PRISES, PIEGE_5, jugerLaPrise } from "./donnees.js";
  import { partager } from "../../lib/parts.js";

  let { auContinuer } = $props();   // la fonction appelée après le dernier défi

  let rang = $state(0);
  let verdict = $state(null);
  let groupes = $state(2);          // en combien de groupes le tas est partagé
  let pris = $state([]);            // pour chaque groupe : true s'il est pris
  let reponse = $state(null);       // la réponse au piège

  let prise = $derived(PRISES[rang] ?? null);   // null : c'est le piège
  let reussi = $derived(verdict !== null && verdict.juste);
  let partage = $derived(prise === null ? null : partager(prise.total, groupes));
  let effectifs = $derived(partage === null ? [] : Array.from({ length: groupes }, () => partage.parGroupe));

  // Changer le nombre de groupes repose tous les groupes.
  $effect(() => {
    groupes;
    pris = [];
    verdict = null;
  });

  function toucherUnGroupe(i) {
    if (reussi) return;
    pris[i] = !pris[i];
    verdict = null;
  }

  function valider() {
    verdict = jugerLaPrise(pris.filter((p) => p).length, groupes, prise);
  }

  function suivant() {
    if (rang === 2) {
      auContinuer();
      return;
    }
    rang += 1;
    groupes = 2;
    pris = [];
    verdict = null;
    window.scrollTo(0, 0);
  }

  // ---- Le piège --------------------------------------------------------------------------
  const rangement = partager(PIEGE_5.total, PIEGE_5.cible.bas);   // 2 par équipe, il en reste 2
  const equipes = Array.from({ length: PIEGE_5.cible.bas }, () => rangement.parGroupe);
  const equipesVides = equipes.map(() => 0);
  const troisSurQuatre = equipes.map((equipe, i) => i < PIEGE_5.cible.haut);

  function repondre(choix) {
    reponse = choix.id;
    verdict = { juste: reponse === PIEGE_5.bonne, texte: PIEGE_5.relectures[reponse] };
  }
</script>

{#if prise !== null}
  <CadreDeDefi {rang} consigne={prise.consigne} {verdict} auSuivant={suivant}>
    <Coupe bind:nombre={groupes} max={6} quoi="groupes" bloque={reussi} />
    <Partage groupes={effectifs} reste={partage.reste} {pris} objet={prise.objet}
             auToucherUnGroupe={toucherUnGroupe} />
    {#if !reussi}
      <div class="ecran-panneau">
        <button class="bouton-principal" onclick={valider}>Valider</button>
      </div>
    {/if}
  </CadreDeDefi>
{:else}
  <CadreDeDefi {rang} consigne={PIEGE_5.consigne} {verdict} auSuivant={suivant}>
    <!-- Avant la réponse : dix élèves dans la cour, quatre équipes vides. Après : le
         rangement, et les deux élèves qui restent. -->
    <Partage groupes={verdict === null ? equipesVides : equipes}
             reste={verdict === null ? PIEGE_5.total : rangement.reste}
             objet="eleve" rangees={2} nomDuGroupe="équipe" nomDuTas="la cour" />
    <div class="ecran-panneau">
      <Choix reponses={PIEGE_5.reponses} choisie={reponse === null ? null : { id: reponse }} bloque={reussi} enColonne auChoisir={repondre} />
    </div>
    {#if reussi}
      <p class="ecran-note">{PIEGE_5.pizzas}</p>
      <Partage groupes={equipes} demis pris={troisSurQuatre} objet="pizza" />
    {/if}
  </CadreDeDefi>
{/if}

<style>
  /* La phrase des pizzas, entre les réponses et le dessin : un peu d'air de chaque côté. */
  .ecran-note { margin: 14px 4px 8px 4px; }
</style>
