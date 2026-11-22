<!--
  ÉPISODE V4 — ÉTAPE 1 : « ACCROCHE » (premier temps de l'enquête)
  ================================================================
  LIGNE-ONDES.md, 6, V4 : « Oxford, vers 1660 : sous la cloche de la pompe à air de Boyle et
  de Hooke, le son passe de moins en moins bien à mesure que l'air s'en va. »

  Le joueur donne des coups de pompe. À chaque coup, il reste moitié moins d'air sous la
  cloche, et le tic-tac de la montre faiblit. Puis il laisse rentrer l'air : le tic-tac
  revient. Conclusion : c'est l'air qui porte le son. Reste à savoir à quelle vitesse.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Cloche from "./Cloche.svelte";
  import { jouerTicTac } from "./sons.js";
  import { LIEU, DATE } from "./histoire.js";
  import { COUPS_DE_POMPE, ADMIS_DE_LA_POMPE, partDAir, forceDuTicTac, creerAirRestant } from "./donnees.js";

  // auContinuer : la fonction à appeler quand le joueur veut passer à l'étape suivante.
  let { auContinuer } = $props();

  let coups = $state(0);                 // le nombre de coups de pompe donnés
  let videFait = $state(false);          // le joueur a-t-il pompé jusqu'au bout au moins une fois ?
  let airRendu = $state(false);          // a-t-il ensuite laissé rentrer l'air ?
  let air = $derived(creerAirRestant(coups));    // l'air restant (une valeur, avec son origine)

  // Un coup de pompe : il reste moitié moins d'air, et la montre tique plus faiblement.
  function pomper() {
    coups += 1;
    if (coups === COUPS_DE_POMPE) { videFait = true; }
    jouerTicTac(forceDuTicTac(coups));
  }

  // On ouvre le robinet : l'air rentre d'un coup.
  function laisserRentrer() {
    coups = 0;
    if (videFait) { airRendu = true; }
    jouerTicTac(forceDuTicTac(0));
  }
</script>

<div class="ecran accroche">
  <p class="date">{LIEU}, {DATE}</p>
  <p>
    Dans l'épisode V3, la corde vibrait, et tu entendais une note. Entre la corde et ton
    oreille, il n'y avait que de l'air. Est-ce lui qui porte le son ?
  </p>
  <p>
    Robert Boyle a une machine toute neuve, construite avec Robert Hooke : une pompe qui
    retire l'air d'une cloche de verre. Il y suspend une montre à un fil, et il écoute.
  </p>

  <Cloche part={partDAir(coups)} force={forceDuTicTac(coups)} />

  <div class="ecran-panneau">
    <div class="valeurs"><ValeurAffichee valeur={air} /></div>
    <div class="boutons">
      <button class="bouton-principal" onclick={pomper} disabled={coups === COUPS_DE_POMPE}>Donner un coup de pompe</button>
      <button class="bouton-secondaire" onclick={laisserRentrer} disabled={coups === 0}>Laisser rentrer l'air</button>
    </div>
    <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. min-height : sa place est réservée. -->
    <p class="ecran-note constat" aria-live="polite">
      {#if coups === COUPS_DE_POMPE}
        On n'entend presque plus rien. Pourtant la montre marche : ses aiguilles tournent.
      {:else if coups > 0}
        Le tic-tac faiblit.
      {:else if airRendu}
        L'air est revenu, et le tic-tac avec lui.
      {:else}
        La montre fait tic-tac : on l'entend bien. Pompe jusqu'au bout.
      {/if}
    </p>

    {#if airRendu}
      <p class="ecran-encadre">
        Le tic-tac s'éteint quand l'air s'en va, et revient avec lui : c'est l'air qui le
        porte jusqu'à l'oreille. Reste une question, qui a occupé les savants plus d'un
        siècle et demi : à quelle vitesse ?
      </p>
      <Admis phrases={ADMIS_DE_LA_POMPE} />
      <button class="bouton-principal" onclick={auContinuer}>Commencer l'enquête</button>
    {/if}
  </div>
</div>

<style>
  .accroche { padding: 4px 16px 24px 16px; font-size: 16px; }
  .date { margin: 8px 0; font-size: 19px; font-weight: 700; }
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  .boutons { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
  .constat { min-height: 3em; text-align: center; }
</style>
