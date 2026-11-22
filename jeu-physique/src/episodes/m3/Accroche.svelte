<!--
  ÉPISODE M3 — ÉTAPE « ACCROCHE »
  ===============================
  LIGNE-MESURE.md, 5.1, étape 1 : « Alexandrie, vers 300 avant notre ère. Un auteur dont on
  ne sait presque rien rassemble treize livres, 465 propositions. La 47e du premier livre
  est le théorème de M1. Question : le joueur a vérifié le théorème sur des dizaines de
  triangles. Est-ce une preuve ? »

  Geste : le joueur essaie le théorème sur d'autres triangles, un toucher par triangle.
  Chaque essai réussit. Après trois essais, la question de l'épisode apparaît.

  Le surnom de la figure d'Euclide (« la chaise de la mariée ») n'est pas dit ici : il
  attend la preuve, dans la tranche suivante.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import { LIEU, DATE } from "./histoire.js";
  import { TRIANGLES_A_ESSAYER, ESSAIS_AVANT_LA_QUESTION, ADMIS_DE_L_ACCROCHE } from "./donnees.js";

  // auContinuer : la fonction à appeler quand le joueur veut passer à l'étape suivante.
  let { auContinuer } = $props();

  // ---- Où en est le joueur -------------------------------------------------------------------
  // Le numéro du triangle montré dans la liste (0 pour le premier, celui de l'épisode M1).
  let numero = $state(0);
  let triangle = $derived(TRIANGLES_A_ESSAYER[numero]);
  // Combien de triangles ont été essayés, en comptant celui qui est à l'écran.
  let essayes = $derived(numero + 1);
  let reste = $derived(numero < TRIANGLES_A_ESSAYER.length - 1);       // reste-t-il un triangle à essayer ?
  let questionPosee = $derived(essayes >= ESSAIS_AVANT_LA_QUESTION);

  // ---- Le dessin du triangle -----------------------------------------------------------------
  // Chaque triangle est agrandi ou réduit pour tenir dans le même cadre : son plus long
  // petit côté occupe toujours 130 unités du dessin.
  const COIN = { x: 60, y: 150 };          // où est l'angle droit
  let unite = $derived(130 / Math.max(triangle.a, triangle.b));
  let largeur = $derived(triangle.b * unite);       // le côté b est couché
  let hauteur = $derived(triangle.a * unite);       // le côté a est debout
</script>

<div class="ecran accroche">
  <p class="date">{LIEU}, {DATE}</p>
  <p>
    Euclide, dont on ne sait presque rien, rassemble la géométrie de son temps en treize
    livres : 465 propositions. La quarante-septième du premier livre dit ce que tu as
    trouvé dans l'épisode M1 : sur un triangle à angle droit, les carrés des deux petits
    côtés font ensemble le carré du grand.
  </p>

  <svg viewBox="0 0 340 172" class="dessin" role="img" aria-label="Un triangle à angle droit de côtés {triangle.a}, {triangle.b} et {triangle.c}.">
    <!-- Le triangle : l'angle droit en bas à gauche, le côté b couché, le côté a debout. -->
    <polygon points="{COIN.x},{COIN.y} {COIN.x + largeur},{COIN.y} {COIN.x},{COIN.y - hauteur}" class="triangle" />
    <rect x={COIN.x} y={COIN.y - 9} width="9" height="9" class="equerre" />
    <text x={COIN.x + largeur / 2} y={COIN.y + 16} class="cote">{triangle.b}</text>
    <text x={COIN.x - 7} y={COIN.y - hauteur / 2 + 4} class="cote fin">{triangle.a}</text>
    <text x={COIN.x + largeur / 2 + 10} y={COIN.y - hauteur / 2 - 6} class="cote">{triangle.c}</text>

    <!-- Le calcul, à droite du triangle. -->
    <text x="330" y="60" class="calcul fin">{triangle.a} × {triangle.a} = {triangle.a * triangle.a}</text>
    <text x="330" y="82" class="calcul fin">{triangle.b} × {triangle.b} = {triangle.b * triangle.b}</text>
    <text x="330" y="104" class="calcul fin somme">en tout : {triangle.a * triangle.a + triangle.b * triangle.b}</text>
    <text x="330" y="132" class="calcul fin">{triangle.c} × {triangle.c} = {triangle.c * triangle.c}</text>
  </svg>

  <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
  <p class="ecran-encadre verdict" aria-live="polite">
    Côtés {triangle.a}, {triangle.b} et {triangle.c} : les deux petits carrés font
    {triangle.a * triangle.a + triangle.b * triangle.b}, le grand aussi. Vérifié.
    <span class="compte">Triangles essayés : {essayes}</span>
  </p>

  <div class="ecran-panneau">
    {#if reste}
      <button class={questionPosee ? "bouton-secondaire" : "bouton-principal"} onclick={() => { numero = numero + 1; }}>Essayer un autre triangle</button>
    {:else}
      <p class="ecran-note">Il existe une infinité de ces triangles : on ne les essaiera jamais tous.</p>
    {/if}
  </div>

  {#if questionPosee}
    <p class="question">Dix essais, cent, un million : est-ce une preuve ?</p>
    <Admis phrases={ADMIS_DE_L_ACCROCHE} />
    <div class="ecran-panneau">
      <button class="bouton-principal" onclick={auContinuer}>Prendre la règle et le compas</button>
    </div>
  {:else}
    <p class="ecran-note">Tu l'as vu sur le triangle 3, 4, 5. Et sur les autres ?</p>
  {/if}
</div>

<style>
  .accroche { padding: 4px 16px 24px 16px; font-size: 16px; }
  .date { margin: 8px 0; font-size: 19px; font-weight: 700; }
  .question { font-weight: 600; }
  .verdict { margin: 8px 0; }
  .compte { display: block; margin-top: 4px; font-size: 14px; font-weight: 700; color: var(--encre-douce); }

  .dessin { display: block; width: 100%; height: auto; }
  .triangle { fill: #d7e6f7; stroke: var(--encre); stroke-width: 2; stroke-linejoin: round; }
  .equerre { fill: none; stroke: var(--encre); stroke-width: 1.5; }
  .cote { font-size: 13px; font-weight: 700; fill: var(--encre); text-anchor: middle; }
  .cote.fin { text-anchor: end; }
  .calcul { font-size: 14px; fill: var(--encre); }
  .calcul.fin { text-anchor: end; }
  .calcul.somme { font-weight: 700; }
</style>
