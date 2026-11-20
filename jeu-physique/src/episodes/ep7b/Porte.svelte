<!--
  ÉPISODE 7b — ÉTAPE « PORTE », VERS LA LIGNE DE L'EAU (C4)
  ========================================================
  EPISODES-6-7.md, 7.1, étape 11 :
    - « voir » : le spectre de la vapeur d'eau : deux raies vers 2,7 µm (des liaisons O–H qui
      s'étirent), une vers 6,3 µm (quelque chose PLIE). Avec deux atomes, peut-on plier ? Non :
      il en faut trois ; l'eau plie en V. Puis la question de C4 : « Pourquoi H₂O et pas HO ? » ;
    - carte « prouver » (décision de Jérôme : gardée, « d'après les tables ») : le rapport des
      raideurs O–H et O–D, tiré des constantes corrigées des tables, vote pour une masse de
      l'oxygène de 16, pas de 8. Anachronisme assumé ; avec les raies brutes, le calcul donne
      10,6 et ne tranche plus : la carte le dit ;
    - clin d'œil : HO existe, le radical hydroxyle, raie vers 2,8 µm.
  Nombres (NIST) : eau 3657, 3756 et 1595 cm⁻¹ (2,73 ; 2,66 ; 6,27 µm) ; OH ωe = 3737,76 et
  OD ωe = 2720,24 cm⁻¹, rapport 1,3741 ; Giac : solve(R² = 2(x+1)/(x+2), x), puis 15,86.
-->
<script>
  import Choix from "../../composants/Choix.svelte";
  import Formule from "../../composants/Formule.svelte";
  import Spectre from "../ep7a/Spectre.svelte";
  import { demanderAGiac } from "../../lib/giac.js";
  import { formaterNombre } from "../../lib/valeurs.js";
  import { REPONSES_DE_LA_PORTE } from "./donnees.js";

  let { auRecommencer = null, auQuitter = null } = $props();

  let pari = $state(null);
  let prouver = $state(false);
  let masse = $state(null);
  let occupe = $state(false);
  let erreur = $state("");

  const EAU = [
    // Des raies plus fines que celle de H–Cl dans le 7a, pour que les deux raies O–H, à 2,66 et
    // 2,73 µm, se voient séparées (relecture du 20/11).
    { lambda0: 2.66, profondeur: 0.6, qualite: 70 },
    { lambda0: 2.73, profondeur: 0.6, qualite: 70 },
    { lambda0: 6.27, profondeur: 0.85, qualite: 40 }
  ];

  async function resoudre() {
    occupe = true;
    erreur = "";
    try {
      const formule = await demanderAGiac("solve(R^2=2*(x+1)/(x+2),x)");
      const r = Number(await demanderAGiac("evalf(subst((-2*R^2+2)/(R^2-2),R=3737.76/2720.24))"));
      if (Number.isNaN(r) || !formule.includes("R^2")) { throw new Error("réponse illisible"); }
      masse = r;
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }
</script>

<div class="ecran porte">
  <h2>Une porte s'ouvre</h2>
  <p>
    Voici le spectre de la vapeur d'eau. Deux raies vers 2,7 µm : des liaisons O–H qui
    s'étirent. Et une raie vers 6,3 µm : là, quelque chose <strong>plie</strong>.
  </p>
  <Spectre creux={EAU} min={2} max={7} />
  <p class="question">Avec deux atomes et un ressort, peut-on plier ?</p>
  <div class="ecran-panneau">
    <Choix reponses={REPONSES_DE_LA_PORTE} choisie={pari} bloque={pari !== null && pari.id === "non"} auChoisir={(r) => { pari = r; }} />
    {#if pari !== null && pari.id === "oui"}
      <p class="ecran-encadre detour">Deux boules et un ressort ne peuvent que s'éloigner et se rapprocher, sur une ligne. Pour plier, il faut un angle : il faut trois atomes.</p>
    {/if}
    {#if pari !== null && pari.id === "non"}
      <svg viewBox="0 0 200 90" class="eau" role="img" aria-label="Une molécule d'eau en V : un oxygène au milieu, deux hydrogènes ; l'angle entre eux s'ouvre et se ferme">
        <g class="plier">
          <line x1="100" y1="30" x2="62" y2="70" class="liaison" /><circle cx="62" cy="70" r="9" class="h" />
        </g>
        <g class="plier inverse">
          <line x1="100" y1="30" x2="138" y2="70" class="liaison" /><circle cx="138" cy="70" r="9" class="h" />
        </g>
        <circle cx="100" cy="30" r="17" class="o" /><text x="100" y="35" class="symbole">O</text>
      </svg>
      <p class="ecran-encadre">
        Non : il faut trois atomes. L'eau en a trois, en V, et c'est son angle qui s'ouvre et se
        ferme à 6,3 µm. Mais qui a décidé que l'eau en a trois ? Pourquoi H₂O, et pas HO ? C'est la
        question d'une autre partie du jeu, la ligne de l'eau, encore à venir.
      </p>
      <p class="ecran-note">Clin d'œil : HO existe. C'est le radical hydroxyle, dans les flammes et la haute atmosphère, avec sa raie vers 2,8 µm. Ce n'est pas l'eau.</p>

      {#if !prouver}
        <button class="bouton-secondaire" onclick={() => { prouver = true; }}>Prouver (facultatif) : l'oxygène pèse 16</button>
      {:else}
        <div class="ecran-encadre">
          <p>
            Un chimiste compare les liaisons O–H et O–D, où un deutérium remplace l'hydrogène. Le
            rapport de leurs rythmes dépend de la masse de l'oxygène, à cause de la masse réduite :
          </p>
          <Formule latex={"R^{2} = \\dfrac{\\mu_{OD}}{\\mu_{OH}} = \\dfrac{2\\,(x+1)}{x+2}"} bloc />
          <p>
            avec x la masse de l'oxygène, en masses d'hydrogène. Si l'oxygène pesait 8, R vaudrait
            1,342 ; s'il pesait 16, 1,374. D'après les tables, R vaut 1,374.
          </p>
          {#if masse === null}
            <button class="bouton-principal" disabled={occupe} onclick={resoudre}>Faire résoudre par Giac</button>
          {:else}
            <p>
              Giac isole x, puis calcule : <strong>x = {formaterNombre(masse, 1)}</strong>. Le spectre
              vote pour 16, pas pour 8 : la réponse que les chimistes du XIXe siècle trouveront
              par une tout autre voie.
            </p>
            <p class="prudence">
              Deux prudences. Ces mesures datent du XXe siècle : les chimistes de 1860 ne les
              avaient pas. Et le calcul ne marche qu'avec les constantes des tables, corrigées de
              la liaison qui mollit : avec les raies brutes, on trouverait 10,6, et le spectre ne
              trancherait plus.
            </p>
          {/if}
        </div>
      {/if}

      <p class="fin">Fin de l'épisode 7b, et de l'oscillateur harmonique.</p>
      {#if auQuitter !== null}<button class="bouton-principal" onclick={auQuitter}>Retour à l'accueil</button>{/if}
      {#if auRecommencer !== null}<button class="bouton-secondaire" onclick={auRecommencer}>Rejouer l'épisode</button>{/if}
    {/if}
    {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
  </div>
</div>

<style>
  .porte { padding: 4px 16px 24px 16px; }
  h2 { margin: 8px 0; font-size: 19px; }
  .question { font-weight: 600; }
  .fin { margin: 0; font-size: 14px; color: var(--encre-douce); }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
  .prudence { font-size: 13px; color: var(--encre-douce); }
  .eau { display: block; width: 60%; max-width: 240px; margin: 4px auto; }
  .liaison { stroke: #9aa3ad; stroke-width: 5; stroke-linecap: round; }
  .o { fill: #d6453d; stroke: #8a2520; stroke-width: 1.5; }
  .h { fill: #ffffff; stroke: #4a5560; stroke-width: 1.5; }
  .symbole { font-size: 13px; font-weight: 700; text-anchor: middle; fill: #ffffff; }
  /* L'angle s'ouvre et se ferme : chaque bras pivote autour de l'oxygène. */
  .plier { transform-origin: 100px 30px; animation: plier 1.4s ease-in-out infinite alternate; }
  .plier.inverse { animation-name: plier-inverse; }
  @keyframes plier { from { transform: rotate(-9deg); } to { transform: rotate(9deg); } }
  @keyframes plier-inverse { from { transform: rotate(9deg); } to { transform: rotate(-9deg); } }
  @media (prefers-reduced-motion: reduce) { .plier { animation: none; } }
</style>
