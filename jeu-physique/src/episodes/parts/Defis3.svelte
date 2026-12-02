<!--
  ÉTAPE 3 « LE PLUS GROS MORCEAU » — « À TOI »
  ============================================
  Trois défis :
    1. ranger 1/8, 1/2 et 1/4 de la plus petite part à la plus grosse ;
    2. 2/6 ou 5/6 : les mêmes parts, il suffit de les compter ;
    3. le piège : 3/8 ou 1/2 ? Le 3 et le 8 sont plus grands que le 1 et le 2, et pourtant
       3/8 est la plus petite.

  LES DESSINS ARRIVENT APRÈS LA RÉPONSE aux défis 1 et 3 : le joueur doit d'abord se décider
  avec les nombres seuls. Le dessin tranche ensuite.
-->
<script>
  import CadreDeDefi from "./CadreDeDefi.svelte";
  import Disque from "./Disque.svelte";
  import Fraction from "./Fraction.svelte";
  import { A_RANGER, DUEL, PIEGE_3 } from "./donnees.js";
  import { ecrire, comparer, ranger, recouper } from "../../lib/parts.js";

  let { auContinuer } = $props();   // la fonction appelée après le dernier défi

  let rang = $state(0);
  let verdict = $state(null);
  let ordre = $state([]);           // défi 1 : les écritures touchées, dans l'ordre
  let choisie = $state(null);       // défis 2 et 3 : l'écriture choisie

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

  // ---- Défi 1 : ranger -------------------------------------------------------------------
  const bonOrdre = ranger(A_RANGER.fractions).map(ecrire);

  function toucher(f) {
    if (reussi) return;
    // Après un rangement raté, le premier appui repart de zéro.
    if (verdict !== null) {
      ordre = [];
      verdict = null;
    }
    const ecriture = ecrire(f);
    if (ordre.includes(ecriture)) return;
    ordre = [...ordre, ecriture];
    if (ordre.length === A_RANGER.fractions.length) {
      const juste = ordre.every((touchee, i) => touchee === bonOrdre[i]);
      verdict = { juste, texte: juste ? A_RANGER.reussi : A_RANGER.rate };
    }
  }

  // ---- Défis 2 et 3 : la plus grosse des deux ----------------------------------------------
  function choisirLaPlusGrosse(defi, f) {
    if (reussi) return;
    const autre = f === defi.a ? defi.b : defi.a;
    choisie = ecrire(f);
    verdict = { juste: comparer(f, autre) > 0, texte: defi.relectures[choisie] };
  }
</script>

{#if rang === 0}
  <CadreDeDefi {rang} consigne={A_RANGER.consigne} {verdict} auSuivant={suivant}>
    <div class="rangee">
      {#each A_RANGER.fractions as f (ecrire(f))}
        {@const place = ordre.indexOf(ecrire(f))}
        <button class="bouton-secondaire jeton" aria-label={f.haut + " sur " + f.bas}
                aria-pressed={place >= 0} disabled={reussi} onclick={() => toucher(f)}>
          <span class="place">{place >= 0 ? place + 1 : ""}</span>
          <Fraction {f} grande />
          {#if verdict !== null}<Disque {f} genre="tarte" taille={70} />{/if}
        </button>
      {/each}
    </div>
    <p class="ecran-note">{ordre.length === 0 ? "La plus petite d'abord." : "Touchées : " + ordre.join(", puis ")}</p>
  </CadreDeDefi>

{:else if rang === 1}
  <CadreDeDefi {rang} consigne={DUEL.consigne} {verdict} auSuivant={suivant}>
    <div class="rangee">
      {#each [DUEL.a, DUEL.b] as f (ecrire(f))}
        <button class="bouton-secondaire jeton" aria-label={f.haut + " sur " + f.bas}
                aria-pressed={choisie === ecrire(f)} disabled={reussi} onclick={() => choisirLaPlusGrosse(DUEL, f)}>
          <Disque {f} genre="tarte" taille={104} />
          <Fraction {f} grande />
        </button>
      {/each}
    </div>
  </CadreDeDefi>

{:else}
  <CadreDeDefi {rang} consigne={PIEGE_3.consigne} {verdict} auSuivant={suivant}>
    <div class="rangee">
      {#each [PIEGE_3.a, PIEGE_3.b] as f (ecrire(f))}
        <button class="bouton-secondaire jeton" aria-label={f.haut + " sur " + f.bas}
                aria-pressed={choisie === ecrire(f)} disabled={reussi} onclick={() => choisirLaPlusGrosse(PIEGE_3, f)}>
          <Fraction {f} grande />
          <!-- Au verdict, les deux tartes sont coupées en huitièmes : 1/2 se montre en 4/8. -->
          {#if verdict !== null}<Disque f={recouper(f, 8 / f.bas)} genre="tarte" taille={104} />{/if}
        </button>
      {/each}
    </div>
  </CadreDeDefi>
{/if}

<style>
  .rangee { display: flex; justify-content: center; gap: 10px; margin-top: 14px; }
  .jeton { position: relative; display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 14px 8px 10px 8px; flex: 1 1 0; min-height: 84px; }
  .jeton[aria-pressed="true"] { background: #e7eefb; }
  /* La remarque sous les jetons : un peu d'air, pour ne pas coller à leur bord. */
  .ecran-note { margin-top: 10px; }
  .place { position: absolute; top: 4px; left: 8px; font-size: 13px; font-weight: 700; color: var(--action); }
</style>
