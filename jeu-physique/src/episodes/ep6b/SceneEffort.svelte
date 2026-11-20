<!--
  ÉPISODE 6b — SCÈNE 3, « L'EFFORT DU DOIGT »
  ===========================================
  EPISODE-6-PENDULE.md : « soulever la bille demande un effort contre le poids, qui est
  constant. Le travail fourni est un rectangle, m g h, là où celui du ressort était un
  triangle. C'est la bascule de l'énergie potentielle élastique vers l'énergie potentielle
  de pesanteur. »

  LES PHASES :
    1. « soulever » : un curseur fait monter la bille, tout droit, jusqu'à la ligne (20 cm) ;
                      la flèche de l'effort garde la même longueur ; le graphique « effort en
                      fonction de la hauteur » se construit : un trait horizontal ;
    2. « forme »    : quelle forme sous le graphique ? Un rectangle (le triangle est montré par
                      sa conséquence) ;
    3. « energie »  : Giac calcule m g h : 196 mJ pour 100 g et 20 cm.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import Formule from "../../composants/Formule.svelte";
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { calculerEnUnite } from "../../lib/giac.js";
  import { formaterNombre } from "../../lib/valeurs.js";
  import { HAUTEUR_CD, REPONSES_DE_L_AIRE, ADMIS_DE_L_EFFORT, creerEnergieDeHauteur, creerHauteurCD } from "./donnees.js";

  let { auContinuer } = $props();

  let phase = $state("soulever");
  let h = $state(0);
  let plusHaut = $state(0);           // la plus grande hauteur atteinte : le graphique va jusque-là
  let forme = $state(null);
  let energie = $state.raw(null);
  let occupe = $state(false);
  let erreur = $state("");

  const POIDS = 0.981;                // N : 100 g × 9,81 N/kg
  let juste = $derived(forme !== null && forme.id === "rectangle");

  function monter(valeur) {
    h = valeur;
    plusHaut = Math.max(plusHaut, valeur);
  }

  async function calculer() {
    occupe = true;
    erreur = "";
    try {
      const r = await calculerEnUnite("100_g*9.81_(N/kg)*20_cm", "mJ");
      energie = creerEnergieDeHauteur(r.nombre, creerHauteurCD(HAUTEUR_CD));
      phase = "energie";
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }

  // Le graphique : hauteur de 0 à 25 cm sur 200 points ; effort de 0 à 1,2 N sur 80 points.
  function gx(cm) { return 30 + cm * 8; }
  function gy(n) { return 100 - (n / 1.2) * 80; }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "soulever"}
      Soulève la bille avec le doigt, tout droit, de la position de repos jusqu'à la ligne CD
      (le curseur). Regarde la flèche de ton effort.
    {:else if phase === "forme"}
      Ce que tu as dépensé, c'est l'aire sous le graphique, comme pour le ressort de l'épisode
      5a. Quelle forme a-t-elle ?
    {:else}
      La hauteur a rangé ton effort.
    {/if}
  </div>

  <div class="scene">
    <!-- La bille, la ligne CD et la flèche de l'effort, qui garde toujours la même longueur. -->
    <svg viewBox="0 -40 80 180" class="bille-montee" role="img" aria-label="La bille soulevée par le doigt ; la flèche de l'effort garde la même longueur">
      <line x1="0" y1={130 - HAUTEUR_CD * 5} x2="80" y2={130 - HAUTEUR_CD * 5} class="ligne-cd" />
      <line x1="0" y1="130" x2="80" y2="130" class="repos" />
      <circle cx="40" cy={130 - h * 5} r="7" class="bille" />
      <line x1="40" y1={130 - h * 5 - 8} x2="40" y2={130 - h * 5 - 38} class="effort" />
      <polygon points={"40," + (130 - h * 5 - 42) + " 36," + (130 - h * 5 - 34) + " 44," + (130 - h * 5 - 34)} class="p-effort" />
    </svg>
    <svg viewBox="0 0 250 120" class="graphique" role="img" aria-label="L'effort en fonction de la hauteur : un trait horizontal">
      <line x1="30" y1="100" x2="245" y2="100" class="axe" />
      <line x1="30" y1="100" x2="30" y2="8" class="axe" />
      <text x="245" y="114" class="t-axe fin">hauteur (cm)</text>
      <text x="34" y="12" class="t-axe">effort (N)</text>
      {#each [5, 10, 15, 20] as cm (cm)}<text x={gx(cm)} y="108" class="t-grad">{cm}</text>{/each}
      {#if phase !== "soulever" || plusHaut >= HAUTEUR_CD}
        <rect x={gx(0)} y={gy(POIDS)} width={gx(plusHaut) - gx(0)} height={100 - gy(POIDS)} class="rectangle" />
      {/if}
      {#if plusHaut > 0}
        <line x1={gx(0)} y1={gy(POIDS)} x2={gx(plusHaut)} y2={gy(POIDS)} class="trait" />
      {/if}
      {#if forme !== null && !juste}
        <!-- Le triangle proposé : il laisserait croire que la bille s'alourdit en montant. -->
        <polygon points={gx(0) + ",100 " + gx(HAUTEUR_CD) + ",100 " + gx(HAUTEUR_CD) + "," + gy(POIDS)} class="triangle" />
      {/if}
    </svg>
  </div>

  <div class="ecran-panneau">
    {#if phase === "soulever"}
      <label class="curseur">
        <span>hauteur</span>
        <input type="range" min="0" max={HAUTEUR_CD} step="1" value={h} oninput={(e) => monter(Number(e.currentTarget.value))} />
        <span class="valeur">{h} cm</span>
      </label>
      <p class="ecran-note">Effort du doigt : {formaterNombre(POIDS, 2)} N, à toutes les hauteurs.</p>
      {#if plusHaut >= HAUTEUR_CD}
        <p class="ecran-encadre">De bas en haut, la flèche n'a pas changé : la bille pèse autant à chaque hauteur, comme le sac de courses.</p>
        <button class="bouton-principal" onclick={() => { phase = "forme"; }}>Et l'effort dépensé ?</button>
      {/if}
    {:else if phase === "forme"}
      <Choix reponses={REPONSES_DE_L_AIRE} choisie={forme} bloque={juste} auChoisir={(r) => { forme = r; }} />
      {#if forme !== null && !juste}
        <p class="ecran-encadre detour">Avec un triangle, la bille deviendrait plus lourde en montant. Ton doigt a senti le contraire : le trait du graphique est horizontal.</p>
      {/if}
      {#if juste}
        <p class="ecran-encadre">Un rectangle : le poids m g, sur toute la hauteur h. Le ressort rangeait l'effort dans un triangle ; la pesanteur le range dans un rectangle.</p>
        <Formule latex={"E = m\\,g\\,h \\qquad \\text{(le ressort : } \\tfrac{1}{2}\\,k\\,x^{2}\\text{)}"} bloc />
        <button class="bouton-principal" disabled={occupe} onclick={calculer}>Calculer avec Giac</button>
      {/if}
    {:else}
      <p class="mesure">100 g soulevés de 20 cm : <ValeurAffichee valeur={energie} avecSymbole={false} /></p>
      <p class="ecran-encadre">
        Dans le pendule, c'est cette énergie de hauteur qui devient du mouvement en bas, et
        redevient de la hauteur de l'autre côté : jusqu'à la ligne CD, quel que soit le chemin.
      </p>
      <Admis phrases={ADMIS_DE_L_EFFORT} />
      <button class="bouton-principal" onclick={() => auContinuer({ energie })}>La formule</button>
    {/if}
    {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
  </div>
</div>

<style>
  .scene { display: grid; grid-template-columns: 1fr 3fr; gap: 6px; align-items: center; }
  .bille-montee, .graphique { display: block; width: 100%; }
  .ligne-cd { stroke: var(--repere); stroke-width: 1; stroke-dasharray: 4 3; }
  .repos { stroke: var(--encre-douce); stroke-width: 0.8; stroke-dasharray: 3 3; }
  .bille { fill: #8a929c; stroke: #2b3440; stroke-width: 1.2; }
  .effort { stroke: var(--action); stroke-width: 3; }
  .p-effort { fill: var(--action); }
  .axe { stroke: var(--encre); stroke-width: 1; }
  .t-axe { font-size: 7px; fill: var(--encre-douce); }
  .t-axe.fin { text-anchor: end; }
  .t-grad { font-size: 6px; text-anchor: middle; fill: var(--encre-douce); }
  .trait { stroke: var(--action); stroke-width: 2; }
  .rectangle { fill: var(--action); opacity: 0.2; }
  .triangle { fill: var(--fleche-somme); opacity: 0.3; stroke: var(--fleche-somme); stroke-width: 1; }
  .curseur { display: grid; grid-template-columns: auto 1fr auto; align-items: center; gap: 8px; width: 100%; font-size: 13px; }
  .curseur input { width: 100%; min-height: 40px; }
  .valeur { min-width: 44px; font-weight: 700; font-variant-numeric: tabular-nums; }
  .mesure { margin: 0; text-align: center; font-size: 15px; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
