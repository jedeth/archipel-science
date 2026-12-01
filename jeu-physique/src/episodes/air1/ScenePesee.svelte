<!--
  ÉTAPE 1 DE L'ÎLE « LE POIDS DE L'AIR » — SCÈNE 3, « LA PESÉE »
  ==============================================================
  LIGNE-AIR.md, étape 1 : l'air pousse fort comment ? On quadrille l'ouverture du verre en
  carrés d'un centimètre de côté. Sur chacun, l'air appuie comme le poids d'un objet d'un kilo
  environ. Giac compte : 38,5 carrés, donc une poussée comme le poids de 39,8 kg. L'eau du
  verre ne pèse que 385 g : l'air pousse cent fois plus fort qu'il ne faut.

  LE DESSIN : à gauche, l'ouverture du verre vue de dessous, sur un quadrillage (15 points de
  dessin pour 1 cm). À droite, après le calcul, deux barres à la même échelle : celle de l'eau
  est cent fois plus courte que celle de l'air, presque un trait.

  LES PHASES : "pari", "grille" (le quadrillage apparaît), "pese" (Giac a répondu).
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { calculerEnUnite } from "../../lib/giac.js";
  import {
    DIAMETRE_DU_VERRE, REPONSES_DE_LA_PESEE, RELECTURE_DE_LA_PESEE, ADMIS_DE_LA_PESEE,
    EXPRESSION_DE_L_OUVERTURE, EXPRESSION_DE_LA_POUSSEE, EXPRESSION_DE_L_EAU, creerValeursDeLaPesee
  } from "./donnees.js";

  let { auContinuer } = $props();

  let phase = $state("pari");
  let pari = $state(null);
  let pesee = $state.raw(null);     // les valeurs rendues par creerValeursDeLaPesee
  let occupe = $state(false);
  let erreur = $state("");

  // Le quadrillage : 8 carrés sur 8, de 15 points de côté, à partir du point (20, 15).
  const COTE = 15;
  const LIGNES = Array.from({ length: 9 }, (_, i) => i * COTE);
  // La plus haute barre (celle de l'air) mesure 110 points.
  const HAUTEUR_DES_BARRES = 110;

  async function calculer() {
    occupe = true;
    erreur = "";
    try {
      const ouverture = await calculerEnUnite(EXPRESSION_DE_L_OUVERTURE, "cm^2");
      const poussee = await calculerEnUnite(EXPRESSION_DE_LA_POUSSEE, "kg");
      const eau = await calculerEnUnite(EXPRESSION_DE_L_EAU, "g");
      pesee = creerValeursDeLaPesee({ ouverture: ouverture.nombre, poussee: poussee.nombre, eau: eau.nombre });
      phase = "pese";
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }

  // La hauteur de la barre de l'eau, à la même échelle que celle de l'air.
  let barreDeLEau = $derived(pesee === null ? 0 : HAUTEUR_DES_BARRES / pesee.rapport.nombre);
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "pari"}
      L'air pousse sous la carte. Fort comment ? Comme le poids…
    {:else if phase === "grille"}
      Voici l'ouverture du verre, vue de dessous, sur un quadrillage. Chaque carré mesure un
      centimètre de côté. Sur chaque carré, au bord de la mer, l'air appuie comme le poids d'un
      objet d'un kilo, à peu près.
    {:else}
      Deux barres à la même échelle : la poussée de l'air, et le poids de l'eau. Celle de
      l'eau est cent fois plus courte : on dirait un trait.
    {/if}
  </div>

  <svg viewBox="0 0 300 150" class="pesee" role="img"
       aria-label={phase === "pari" ? "L'ouverture ronde du verre, vue de dessous"
         : phase === "grille" ? "L'ouverture ronde du verre sur un quadrillage : elle mesure 7 carrés de large"
           : "À gauche, l'ouverture du verre sur son quadrillage. À droite, deux barres : celle de l'air est cent fois plus haute que celle de l'eau"}>
    <!-- L'ouverture est au milieu du dessin tant qu'elle est seule ; elle se range à gauche
         quand les deux barres arrivent. -->
    <g transform={phase === "pese" ? "" : "translate(70 0)"}>
      {#if phase !== "pari"}
        {#each LIGNES as p (p)}
          <line x1={20 + p} y1="15" x2={20 + p} y2="135" class="quadrillage" />
          <line x1="20" y1={15 + p} x2="140" y2={15 + p} class="quadrillage" />
        {/each}
        <text x="80" y="147" class="legende">{DIAMETRE_DU_VERRE} cm de large</text>
      {/if}
      <circle cx="80" cy="75" r={(DIAMETRE_DU_VERRE / 2) * COTE} class="ouverture" />
    </g>
    {#if phase === "pese"}
      <line x1="170" y1="130" x2="290" y2="130" class="sol" />
      <rect x="190" y={130 - barreDeLEau} width="30" height={barreDeLEau} class="barre-eau" />
      <rect x="240" y={130 - HAUTEUR_DES_BARRES} width="30" height={HAUTEUR_DES_BARRES} class="barre-air" />
      <text x="205" y="143" class="legende">l'eau</text>
      <text x="255" y="143" class="legende">l'air</text>
    {/if}
  </svg>

  <div class="ecran-panneau">
    {#if phase === "pari"}
      <Choix reponses={REPONSES_DE_LA_PESEE} choisie={pari} bloque={pari !== null} enColonne auChoisir={(r) => { pari = r; }} />
      {#if pari !== null}<button class="bouton-principal" onclick={() => { phase = "grille"; }}>Quadriller l'ouverture</button>{/if}
    {:else if phase === "grille"}
      <button class="bouton-principal" disabled={occupe} onclick={calculer}>Compter les carrés et calculer</button>
    {:else}
      <p class="mesure">L'ouverture couvre <ValeurAffichee valeur={pesee.ouverture} avecSymbole={false} /> : 38 carrés et demi.</p>
      <p class="mesure">L'air pousse comme le poids d'un objet de <ValeurAffichee valeur={pesee.poussee} avecSymbole={false} />.</p>
      <p class="mesure">L'eau du verre ne pèse que <ValeurAffichee valeur={pesee.eau} avecSymbole={false} />.</p>
      <p class="ecran-encadre">{RELECTURE_DE_LA_PESEE[pari.id]} L'air pousse <ValeurAffichee valeur={pesee.rapport} avecSymbole={false} /> plus fort que l'eau ne pèse : il la retient sans peine.</p>
      <p class="ecran-note">Et une carte posée sur la table ? L'air appuie dessus aussi fort que dessous : elle ne bouge pas. Tu l'as vu en levant le doigt.</p>
      <Admis phrases={ADMIS_DE_LA_PESEE} />
      <button class="bouton-principal" onclick={() => auContinuer()}>Tout cela a un nom</button>
    {/if}
    {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
  </div>
</div>

<style>
  .pesee { display: block; width: 100%; max-width: 420px; margin: 4px auto; }
  .quadrillage { stroke: #9aa3ad; stroke-width: 0.6; }
  .ouverture { fill: #8cc8ee; fill-opacity: 0.45; stroke: #6b7682; stroke-width: 2.5; }
  .sol { stroke: #6b7682; stroke-width: 1.5; }
  .barre-eau { fill: #4a90c2; }
  .barre-air { fill: #5661d1; }
  .legende { font-size: 9px; text-anchor: middle; fill: #3a3f47; }
  .mesure { margin: 0; text-align: center; font-size: 15px; }
</style>
