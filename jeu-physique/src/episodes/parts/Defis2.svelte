<!--
  ÉTAPE 2 « DEUX PIZZAS, LA MÊME FAIM » — « À TOI »
  =================================================
  Trois défis :
    1. trouver la jumelle de 1/3 parmi trois fractions dessinées ;
    2. recouper 3/4 : combien de huitièmes ?
    3. le piège : 2/4 et 3/8, est-ce pareil ? Presque, mais non.
-->
<script>
  import CadreDeDefi from "./CadreDeDefi.svelte";
  import Disque from "./Disque.svelte";
  import Fraction from "./Fraction.svelte";
  import Choix from "../../composants/Choix.svelte";
  import { JUMELLE, RECOUPE, PIEGE_2 } from "./donnees.js";
  import { ecrire, sontEgales, recouper } from "../../lib/parts.js";

  let { auContinuer } = $props();   // la fonction appelée après le dernier défi

  let rang = $state(0);
  let verdict = $state(null);
  let choisie = $state(null);       // l'écriture de la fraction choisie : « 2/6 »
  let recoupee = $state(false);     // défi 2 : true une fois les parts recoupées

  let reussi = $derived(verdict !== null && verdict.juste);

  function suivant() {
    if (rang === 2) {
      auContinuer();
      return;
    }
    rang += 1;
    verdict = null;
    choisie = null;
    window.scrollTo(0, 0);
  }

  // ---- Défi 1 : la jumelle ---------------------------------------------------------------
  function choisirLaJumelle(candidate) {
    if (reussi) return;
    choisie = ecrire(candidate);
    verdict = { juste: sontEgales(candidate, JUMELLE.modele), texte: JUMELLE.relectures[choisie] };
  }

  // ---- Défi 2 : recouper -----------------------------------------------------------------
  const apresRecoupe = recouper(RECOUPE.depart, RECOUPE.fois);
  const reponsesDeLaRecoupe = RECOUPE.reponses.map((f) => ({ id: ecrire(f), texte: ecrire(f) }));

  function repondreALaRecoupe(reponse) {
    choisie = reponse.id;
    verdict = { juste: choisie === ecrire(apresRecoupe), texte: RECOUPE.relectures[choisie] };
  }

  // ---- Défi 3 : le piège -----------------------------------------------------------------
  function repondreAuPiege(reponse) {
    choisie = reponse.id;
    verdict = { juste: choisie === PIEGE_2.bonne, texte: PIEGE_2.relectures[choisie] };
  }
</script>

{#if rang === 0}
  <CadreDeDefi {rang} consigne={JUMELLE.consigne} {verdict} auSuivant={suivant}>
    <div class="modele">
      <Disque f={JUMELLE.modele} taille={110} />
      <Fraction f={JUMELLE.modele} grande />
    </div>
    <div class="candidates">
      {#each JUMELLE.candidates as candidate (ecrire(candidate))}
        <button class="bouton-secondaire candidate" aria-label={candidate.haut + " sur " + candidate.bas}
                aria-pressed={choisie === ecrire(candidate)} disabled={reussi}
                onclick={() => choisirLaJumelle(candidate)}>
          <Disque f={candidate} taille={78} />
          <Fraction f={candidate} />
        </button>
      {/each}
    </div>
  </CadreDeDefi>

{:else if rang === 1}
  <CadreDeDefi {rang} consigne={RECOUPE.consigne} {verdict} auSuivant={suivant}>
    <div class="modele">
      <Disque f={recoupee ? apresRecoupe : RECOUPE.depart} taille={150} />
      <Fraction f={RECOUPE.depart} grande />
    </div>
    <div class="ecran-panneau">
      {#if !recoupee}
        <button class="bouton-secondaire" onclick={() => { recoupee = true; }}>Recouper chaque part en deux</button>
      {/if}
      <Choix reponses={reponsesDeLaRecoupe} choisie={choisie === null ? null : { id: choisie }} bloque={reussi} auChoisir={repondreALaRecoupe} />
    </div>
  </CadreDeDefi>

{:else}
  <CadreDeDefi {rang} consigne={PIEGE_2.consigne} {verdict} auSuivant={suivant}>
    <div class="modele">
      <div class="paire">
        <!-- Après une réponse, on recoupe 2/4 en huitièmes : la différence saute aux yeux. -->
        <Disque f={verdict !== null ? recouper(PIEGE_2.a, 2) : PIEGE_2.a} taille={120} />
        <Fraction f={PIEGE_2.a} grande />
      </div>
      <div class="paire">
        <Disque f={PIEGE_2.b} taille={120} />
        <Fraction f={PIEGE_2.b} grande />
      </div>
    </div>
    <div class="ecran-panneau">
      <Choix reponses={PIEGE_2.reponses} choisie={choisie === null ? null : { id: choisie }} bloque={reussi} auChoisir={repondreAuPiege} />
    </div>
  </CadreDeDefi>
{/if}

<style>
  .modele { display: flex; align-items: center; justify-content: center; gap: 16px; margin-top: 12px; }
  .paire { display: flex; flex-direction: column; align-items: center; gap: 6px; }
  .candidates { display: flex; justify-content: center; gap: 8px; margin-top: 14px; }
  .candidate { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 8px 6px; flex: 1 1 0; }
  .candidate[aria-pressed="true"] { background: #e7eefb; }
</style>
