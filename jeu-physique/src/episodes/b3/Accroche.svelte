<!--
  STATION B3 — ÉTAPE 1 : « ACCROCHE »
  ===================================
  C'est le joueur qui tient le support. Il fait aller et venir un curseur ; le support
  suit son doigt, et la masse répond comme elle peut. À force d'essais, il trouve un
  rythme auquel la masse bouge beaucoup plus que le support.

  COMMENT C'EST CALCULÉ. On ne connaît pas d'avance le geste du joueur : aucune formule
  ne donne donc le mouvement. À chaque image de l'écran (environ soixante par seconde),
  on regarde où est le support, et on fait avancer la masse d'un tout petit temps
  (src/lib/resonance.js, avancerLaMasse). C'est le calcul par petits pas, en direct.

  L'étape est finie quand la masse a dépassé 3 cm. Si le joueur n'y arrive pas, un bouton
  lui permet de continuer quand même au bout de vingt secondes.

  Scénario : PARCOURS-ANALYTIQUE-FIL-NUMERIQUE.md, section 5, étape 1.
-->
<script>
  import { onDestroy } from "svelte";
  import Montage from "./Montage.svelte";
  import { creerHorloge } from "../../lib/horloge.svelte.js";
  import { avancerLaMasse } from "../../lib/resonance.js";
  import { ecrire } from "../analytique/outils.js";
  import { RAIDEUR, MASSE_EN_KG, FROTTEMENT } from "./donnees.js";

  let {
    textes,                   // les textes de l'accroche (TEXTES.accroche)
    auContinuer = () => {}    // appelée quand le joueur passe à l'étape suivante
  } = $props();

  const SEUIL = 3;            // la distance à dépasser, en cm
  const PATIENCE = 20;        // au bout de ce temps (en secondes), on peut continuer sans avoir réussi

  let support = $state(0);    // où le joueur tient le support, en cm (entre −1 et 1)
  let position = $state(0);   // où est la masse, en cm
  let plusLoin = $state(0);   // le plus loin que la masse est allée, en cm

  // L'état de la masse (sa position et sa vitesse), le temps de la dernière image et le
  // sommet atteint : de simples variables. Le calcul s'en sert, mais l'écran ne les lit
  // pas directement : inutile que Svelte les surveille.
  let masse = { position: 0, vitesse: 0 };
  let dernierTemps = 0;
  let sommet = 0;

  // L'horloge tourne tant que l'étape est à l'écran.
  const horloge = creerHorloge();
  horloge.demarrer();
  onDestroy(horloge.arreter);

  // $effect : ce bloc se relance à chaque image, parce qu'il lit le temps de l'horloge.
  // Il fait avancer la masse, puis recopie ce qu'il faut montrer dans « position » et
  // « plusLoin », que l'écran surveille.
  $effect(() => {
    const temps = horloge.etat.temps;
    const ecoule = temps - dernierTemps;        // le temps passé depuis l'image précédente
    dernierTemps = temps;
    if (ecoule <= 0) return;
    masse = avancerLaMasse(masse, support, ecoule, RAIDEUR, MASSE_EN_KG, FROTTEMENT);
    position = masse.position;
    if (Math.abs(masse.position) > sommet) {
      sommet = Math.abs(masse.position);
      plusLoin = sommet;
    }
  });

  let reussi = $derived(plusLoin >= SEUIL);
  let patienceFinie = $derived(horloge.etat.temps >= PATIENCE);
</script>

<Montage {support} {position}
         description="Le support suit le curseur. La masse, au bout du ressort, répond à son mouvement." />

<div class="ecran-panneau">
  <!-- Le curseur : de −1 à 1 cm, par centièmes. bind:value : la variable « support » suit le curseur. -->
  <label class="curseur">
    <span>Le support : {ecrire(support, 2)} cm</span>
    <input type="range" min="-1" max="1" step="0.01" bind:value={support} aria-label="Position du support, en centimètres" />
  </label>

  <p class="ecran-note" aria-live="polite">Le plus loin atteint par la masse : <strong>{ecrire(plusLoin, 1)} cm</strong>.</p>

  {#if reussi}
    <p class="ecran-encadre" aria-live="polite">{textes.suite}</p>
    <button class="bouton-principal" onclick={auContinuer}>{textes.bouton}</button>
  {:else if patienceFinie}
    <p class="ecran-encadre" aria-live="polite">
      Le bon rythme est proche d'un aller-retour du curseur par seconde. La suite de la
      station le cherche avec plus de soin.
    </p>
    <button class="bouton-secondaire" onclick={auContinuer}>{textes.bouton}</button>
  {/if}
</div>

<style>
  .curseur {
    align-self: stretch;
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 14px;
  }
  .curseur input {
    width: 100%;
    min-height: 44px;          /* assez haut pour être attrapé du doigt */
  }
</style>
