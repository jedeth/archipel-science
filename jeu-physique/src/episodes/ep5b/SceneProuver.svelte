<!--
  ÉPISODE 5b — NIVEAU « PROUVER » (facultatif)
  ============================================
  Scénario (EPISODES-4-5.md, phase 4.5 et étape 8) :
    1. « retrancher » : la vitesse ailleurs qu'au repos. À 2 cm, v = √(k/m) √(A² − x²) =
       21,9 cm/s : la vitesse du défi de l'épisode 4 (au sixième de la période, la masse est
       à la moitié de l'amplitude) ;
    2. « portrait »   : un point par instant, la position à l'horizontale, la vitesse à la
       verticale : une ellipse. En divisant la vitesse par √(k/m), elle devient un cercle de
       rayon A : le disque de l'épisode 4 ;
    3. « pythagore »  : sur ce cercle, x² + (v/√(k/m))² = A². Multiplié par ½ k, c'est la loi
       des jauges : avec le ressort, le ½ de ½ m v² va de pair avec le ½ du triangle, et
       Pythagore les réunit. (Relecture du 20/11 : ce n'est pas une démonstration générale de
       l'origine du ½ ; ailleurs, dans une chute par exemple, il vient d'un autre triangle.)
       C'est la jonction M1 – O5 de CARTE.md.
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import GestesGuides from "./GestesGuides.svelte";
  import { calculerEnUnite, sontEgales } from "../../lib/giac.js";
  import { ecartALInstant, vitesseALInstant, periode } from "../../lib/energie.js";
  import { LOI_DES_JAUGES, GESTES_DU_RETRANCHER, AMPLITUDE, creerVitesseA2cm, ADMIS_DE_LA_PREUVE } from "./donnees.js";

  let { auContinuer } = $props();

  let phase = $state("retrancher");
  let v2 = $state.raw(null);
  let echelle = $state(false);       // la vitesse est-elle divisée par √(k/m) ?
  let pas = $state(0);               // les étapes de Pythagore déjà vérifiées
  let gestesFinis = $state(false);   // les gestes « retrancher » sont-ils faits ?
  let occupe = $state(false);
  let erreur = $state("");

  async function calculerA2cm() {
    occupe = true;
    erreur = "";
    try {
      const r = await calculerEnUnite("sqrt(4_(N/m)/(100_g))*sqrt((4_cm)^2-(2_cm)^2)", "cm/s");
      v2 = creerVitesseA2cm(r.nombre);
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    }
    occupe = false;
  }

  // ---- Le portrait de phase ----------------------------------------------------------
  // Un point par soixantième de période. Position : 4 cm → 100 points de dessin. Vitesse :
  // 25,3 cm/s → 51 points sans changement d'échelle (une ellipse plus large que haute) ;
  // avec, v / √(k/m) en cm → 25 points par cm, comme la position (un cercle).
  const OMEGA = (2 * Math.PI) / periode();
  const POINTS = Array.from({ length: 60 }, (_, i) => {
    const t = (i / 60) * periode();
    return { x: ecartALInstant(AMPLITUDE, t), v: vitesseALInstant(AMPLITUDE, t) };
  });
  function px(x) { return 150 + x * 25; }
  function py(v) { return 110 - (echelle ? (v / OMEGA) * 25 : v * 2); }

  // Les trois égalités de Pythagore, chacune vérifiée par Giac.
  const PYTHAGORE = [
    { latex: "x^{2} + \\left(\\dfrac{v}{\\sqrt{k/m}}\\right)^{2} = A^{2}",
      texte: "Sur le cercle, chaque point fait un triangle rectangle avec les axes : ses côtés de l'angle droit sont x et v / √(k/m), son plus grand côté est le rayon A. Pythagore :",
      verification: ["subst(subst(x^2+(v/sqrt(k/m))^2,[x=A*cos(w*t),v=-A*w*sin(w*t)]),w=sqrt(k/m))", "A^2"] },
    { latex: "\\dfrac{1}{2}\\,k\\,x^{2} + \\dfrac{1}{2}\\,k\\left(\\dfrac{v}{\\sqrt{k/m}}\\right)^{2} = \\dfrac{1}{2}\\,k\\,A^{2}",
      texte: "On multiplie les deux membres par ½ k : le ½ et le k du triangle de l'épisode 5a.",
      verification: ["(1/2*k*x^2+1/2*k*(v/sqrt(k/m))^2)-(1/2*k*A^2)", "1/2*k*((x^2+(v/sqrt(k/m))^2)-(A^2))"] },
    { latex: "\\dfrac{1}{2}\\,k\\,x^{2} + \\dfrac{1}{2}\\,m\\,v^{2} = \\dfrac{1}{2}\\,k\\,A^{2}",
      texte: "Et ½ k (v / √(k/m))², c'est ½ k × v² × m / k = ½ m v².",
      verification: ["1/2*k*(v/sqrt(k/m))^2", "1/2*m*v^2"] }
  ];

  async function etapeSuivante() {
    occupe = true;
    erreur = "";
    try {
      const [a, b] = PYTHAGORE[pas].verification;
      if (await sontEgales(a, b)) {
        pas = pas + 1;
      } else {
        erreur = "Giac n'a pas pu vérifier cette égalité.";
      }
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    }
    occupe = false;
  }
</script>

<div class="ecran">
  <p class="niveau">Niveau « prouver »</p>

  {#if phase === "retrancher"}
    <div class="ecran-consigne">
      La masse est à 2 cm de sa position de repos : le ressort n'est pas vide, la formule
      précédente ne vaut plus. Isole v quand même.
    </div>
    <GestesGuides depart={LOI_DES_JAUGES} etapes={GESTES_DU_RETRANCHER} auFinir={() => { gestesFinis = true; calculerA2cm(); }} />
    {#if gestesFinis && v2 === null}
      <!-- Si Giac n'a pas répondu, on peut relancer le calcul (relecture du 20/11). -->
      <div class="ecran-panneau">
        <button class="bouton-principal" disabled={occupe} onclick={calculerA2cm}>Calculer avec les nombres</button>
      </div>
    {/if}
    {#if v2 !== null}
      <div class="ecran-panneau">
        <p class="resultat">À 2 cm : <ValeurAffichee valeur={v2} avecSymbole={false} /></p>
        <p class="ecran-encadre">
          À mi-chemin, la masse a déjà presque toute sa vitesse, et le ressort ne garde qu'un
          quart de l'énergie. C'est l'instant du défi de l'épisode 4 : au sixième de la
          période, la masse était justement à 2 cm.
        </p>
        <button class="bouton-principal" onclick={() => { phase = "portrait"; }}>Tracer le portrait</button>
      </div>
    {/if}
  {:else}
    <div class="ecran-consigne">
      {#if phase === "portrait"}
        On trace un point à chaque instant : à l'horizontale, la position de la masse ; à la
        verticale, sa vitesse. C'est son « portrait de phase ».
      {:else}
        Le cercle de l'épisode 4 est revenu. Regarde-le avec Pythagore.
      {/if}
    </div>

    <svg viewBox="0 0 300 220" class="portrait" role="img" aria-label={echelle ? "Des points disposés sur un cercle" : "Des points disposés sur une ellipse, plus large que haute"}>
      <line x1="20" y1="110" x2="280" y2="110" class="axe" />
      <line x1="150" y1="6" x2="150" y2="214" class="axe" />
      <!-- Les légendes des axes, dans les coins, loin du cercle. -->
      <text x="296" y="132" class="t-axe fin">position x</text>
      <text x="4" y="12" class="t-axe">en haut : {echelle ? "vitesse ÷ √(k/m)" : "vitesse v"}</text>
      {#each POINTS as p, i (i)}
        <circle cx={px(p.x)} cy={py(p.v)} r="2.4" class="point" />
      {/each}
      {#if echelle && phase === "pythagore"}
        <!-- Un point du cercle, et son triangle rectangle. -->
        <line x1="150" y1="110" x2={px(POINTS[5].x)} y2={py(POINTS[5].v)} class="rayon" />
        <line x1={px(POINTS[5].x)} y1="110" x2={px(POINTS[5].x)} y2={py(POINTS[5].v)} class="cote" />
        <line x1="150" y1="110" x2={px(POINTS[5].x)} y2="110" class="cote" />
        <text x={(150 + px(POINTS[5].x)) / 2 - 6} y={(110 + py(POINTS[5].v)) / 2 - 4} class="t-rayon">A</text>
      {/if}
    </svg>

    <div class="ecran-panneau">
      {#if phase === "portrait"}
        {#if !echelle}
          <p class="ecran-encadre">Une ellipse : sa demi-largeur est l'écart au lâcher, 4 cm ; sa demi-hauteur, la vitesse au passage.</p>
          <button class="bouton-principal" onclick={() => { echelle = true; }}>Diviser la vitesse par √(k/m)</button>
        {:else}
          <p class="ecran-encadre">
            Un cercle de rayon 4 cm : le disque de l'épisode 4. Le point du portrait en fait le
            tour à vitesse constante, en un aller-retour.
          </p>
          <button class="bouton-principal" onclick={() => { phase = "pythagore"; }}>Pythagore sur ce cercle</button>
        {/if}
      {:else}
        {#each PYTHAGORE.slice(0, pas) as e, i (i)}
          <p class="explication">{e.texte}</p>
          <Formule latex={e.latex} bloc />
        {/each}
        {#if pas < PYTHAGORE.length}
          <p class="explication">{PYTHAGORE[pas].texte}</p>
          <button class="bouton-secondaire" disabled={occupe} onclick={etapeSuivante}>Faire vérifier par Giac</button>
        {:else}
          <p class="ecran-encadre">
            La loi des jauges, retrouvée par Pythagore sur le cercle. Ici, avec le ressort, le ½
            de l'énergie du mouvement va de pair avec le ½ du triangle du ressort : c'est lui
            qui rend Pythagore exact. Giac a vérifié chaque égalité.
          </p>
          <Admis phrases={ADMIS_DE_LA_PREUVE} />
          <button class="bouton-principal" onclick={() => auContinuer({ preuveFaite: true })}>Passer au défi</button>
        {/if}
      {/if}
      {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
    </div>
  {/if}
  {#if phase === "retrancher" && erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
</div>

<style>
  .niveau { margin: 4px 2px 6px 2px; font-size: 13px; font-weight: 700; color: var(--calculee); }
  .resultat { margin: 0; text-align: center; font-size: 16px; }
  .portrait { display: block; width: 100%; max-width: 400px; margin: 6px auto 0 auto; }
  .axe { stroke: var(--encre); stroke-width: 0.8; }
  .t-axe { font-size: 8px; fill: var(--encre-douce); }
  .t-axe.fin { text-anchor: end; }
  .point { fill: var(--fleche-vitesse); }
  .rayon { stroke: var(--fleche-somme); stroke-width: 1.6; }
  .cote { stroke: var(--encre-douce); stroke-width: 1.2; stroke-dasharray: 3 2; }
  .t-rayon { font-size: 10px; fill: var(--fleche-somme); font-weight: 700; }
  .explication { margin: 0; align-self: stretch; font-size: 14px; }
</style>
