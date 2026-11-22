<!--
  ÉPISODE C1 — SCÈNE 1, « LE PARI » ET « LES DEUX TUBES »
  ======================================================
  LIGNE-CHIMIE-EAU.md, C1 : « le courant passe et des bulles montent dans les deux tubes.
  Se remplissent-ils à la même vitesse ? » Puis le graphique des deux volumes se construit :
  deux droites dont l'une est deux fois plus pentue (la proportionnalité du ressort,
  retrouvée en chimie).

  LES PHASES :
    1. « pari »    : même vitesse, ou l'un plus vite ?
    2. « courant » : dix minutes en accéléré (1,2 s par minute) ; à chaque minute, le joueur
                     voit se poser les deux lectures sur le graphique ;
    3. « lecture » : au bout de 10 min, 37 mL et 18 mL, LUS ; Giac divise : 2,06, presque 2.
-->
<script>
  import { onDestroy } from "svelte";
  import Choix from "../../composants/Choix.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Montage from "./Montage.svelte";
  import { demanderAGiac } from "../../lib/giac.js";
  import { creerValeurCalculee, formaterNombre } from "../../lib/valeurs.js";
  import Admis from "../../composants/Admis.svelte";
  import { DUREE, LECTURES_H2, LECTURES_O2, REPONSES_DU_PARI, ADMIS_DES_TUBES, creerVolumeLu } from "./donnees.js";

  let { auContinuer } = $props();

  let phase = $state("pari");
  let pari = $state(null);
  let minutes = $state(0);           // le temps de l'expérience, en minutes (accéléré)
  let rapport = $state.raw(null);
  let v1Lu = $state.raw(null);
  let v2Lu = $state.raw(null);
  let occupe = $state(false);
  let erreur = $state("");

  const SECONDES_PAR_MINUTE = 1.2;
  // Les volumes dessinés : entre deux lectures, le gaz monte régulièrement.
  function volume(lectures, m) {
    const i = Math.min(DUREE - 1, Math.floor(m));
    const f = Math.min(1, m - i);
    return lectures[i] + (lectures[i + 1] - lectures[i]) * f;
  }
  let v1 = $derived(volume(LECTURES_H2, minutes));
  let v2 = $derived(volume(LECTURES_O2, minutes));
  let points = $derived(Array.from({ length: Math.floor(minutes) + 1 }, (_, i) => i).filter((i) => i <= DUREE));

  let demande = null;
  let precedent = null;
  function image(maintenant) {
    if (precedent !== null) {
      minutes = Math.min(DUREE, minutes + Math.min(0.1, (maintenant - precedent) / 1000) / SECONDES_PAR_MINUTE);
    }
    precedent = maintenant;
    if (minutes < DUREE) { demande = requestAnimationFrame(image); } else { demande = null; finir(); }
  }
  function fermerLeCircuit() {
    phase = "courant";
    minutes = 0;
    precedent = null;
    demande = requestAnimationFrame(image);
  }
  onDestroy(() => { if (demande !== null) { cancelAnimationFrame(demande); } });

  function finir() {
    v1Lu = creerVolumeLu("H2", LECTURES_H2[DUREE], DUREE);
    v2Lu = creerVolumeLu("O2", LECTURES_O2[DUREE], DUREE);
    phase = "lecture";
  }

  async function diviser() {
    occupe = true;
    erreur = "";
    try {
      const r = Number(await demanderAGiac("evalf(" + v1Lu.nombre + "/" + v2Lu.nombre + ")"));
      if (Number.isNaN(r)) { throw new Error("réponse illisible"); }
      rapport = creerValeurCalculee({
        symbole: "R", nom: "rapport des deux volumes", nombre: r, unite: "", decimales: 2,
        detail: "Le volume du tube 1 divisé par celui du tube 2. Calculé par Giac.",
        operation: "R = \\dfrac{V_{H_2}}{V_{O_2}}", parents: [v1Lu, v2Lu]
      });
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }

  // Le graphique : de 0 à 10 min sur 230 points ; de 0 à 40 mL sur 90 points.
  function gx(m) { return 40 + (m / DUREE) * 230; }
  function gy(v) { return 104 - (v / 40) * 90; }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "pari"}
      On ferme le circuit : le courant passe, et des bulles montent dans les deux tubes. Les
      deux tubes se remplissent-ils à la même vitesse ?
    {:else if phase === "courant"}
      Le courant passe. Une minute toutes les 1,2 secondes : regarde les tubes, et les points du
      graphique, lus chaque minute.
    {:else}
      Dix minutes ont passé. Lis les deux tubes.
    {/if}
  </div>

  <Montage {v1} {v2} courant={phase === "courant"} temps={minutes * SECONDES_PAR_MINUTE} />

  {#if phase !== "pari"}
    <svg viewBox="0 0 300 122" class="graphique" role="img" aria-label="Le volume de chaque gaz en fonction du temps : deux séries de points alignés, l'une deux fois plus haute que l'autre">
      <line x1="40" y1="104" x2="275" y2="104" class="axe" />
      <line x1="40" y1="104" x2="40" y2="8" class="axe" />
      <text x="44" y="12" class="t-axe">volume (mL)</text>
      <text x="275" y="118" class="t-axe fin">temps (min)</text>
      {#each [0, 2, 4, 6, 8, 10] as m (m)}<text x={gx(m)} y="113" class="t-grad">{m}</text>{/each}
      {#each [10, 20, 30, 40] as v (v)}<text x="36" y={gy(v) + 3} class="t-grad fin">{v}</text>{/each}
      {#if phase === "lecture"}
        <line x1={gx(0)} y1={gy(0)} x2={gx(10)} y2={gy(37.4)} class="droite d1" />
        <line x1={gx(0)} y1={gy(0)} x2={gx(10)} y2={gy(18.7)} class="droite d2" />
      {/if}
      {#each points as m (m)}
        <circle cx={gx(m)} cy={gy(LECTURES_H2[m])} r="2.6" class="p1" />
        <circle cx={gx(m)} cy={gy(LECTURES_O2[m])} r="2.6" class="p2" />
      {/each}
      <text x={gx(10) - 2} y={gy(37) - 6} class="t-serie s1">tube 1</text>
      <text x={gx(10) - 2} y={gy(18) - 6} class="t-serie s2">tube 2</text>
    </svg>
  {/if}

  <div class="ecran-panneau">
    {#if phase === "pari"}
      <Choix reponses={REPONSES_DU_PARI} choisie={pari} bloque={pari !== null} auChoisir={(r) => { pari = r; }} />
      {#if pari !== null}
        <button class="bouton-principal" onclick={fermerLeCircuit}>Fermer le circuit</button>
      {/if}
    {:else if phase === "courant"}
      <p class="ecran-note">{formaterNombre(minutes, 0)} min</p>
    {:else}
      <p class="mesure">
        Tube 1 : <ValeurAffichee valeur={v1Lu} avecSymbole={false} /><br />
        Tube 2 : <ValeurAffichee valeur={v2Lu} avecSymbole={false} />
      </p>
      <p class="ecran-encadre">
        {pari.id === "different" ? "C'était ton pari : " : "Pas à la même vitesse : "}
        le tube 1 se remplit plus vite. Les points de chaque tube s'alignent sur une droite qui
        part de zéro : le volume est proportionnel au temps, comme l'allongement du ressort était
        proportionnel à la masse.
      </p>
      {#if rapport === null}
        <button class="bouton-principal" disabled={occupe} onclick={diviser}>Combien de fois plus ?</button>
      {:else}
        <p class="mesure">Rapport : <ValeurAffichee valeur={rapport} avecSymbole={false} /></p>
        <p class="ecran-encadre">
          Presque exactement 2 : deux fois plus de gaz dans le tube 1. Pas tout à fait 2, comme
          toute mesure. Pourquoi deux ? Regarde les molécules.
        </p>
        <Admis phrases={ADMIS_DES_TUBES} />
        <button class="bouton-principal" onclick={auContinuer}>Défaire une molécule d'eau</button>
      {/if}
    {/if}
    {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
  </div>
</div>

<style>
  .graphique { display: block; width: 100%; max-width: 420px; margin: 4px auto; }
  .axe { stroke: var(--encre); stroke-width: 1; }
  .t-axe { font-size: 7px; fill: var(--encre-douce); }
  .t-axe.fin, .t-grad.fin { text-anchor: end; }
  .t-grad { font-size: 6.5px; text-anchor: middle; fill: var(--encre-douce); }
  .p1 { fill: #1d5fbf; }
  .p2 { fill: #d6453d; }
  .droite { stroke-width: 1; stroke-dasharray: 3 2; }
  .d1 { stroke: #1d5fbf; }
  .d2 { stroke: #d6453d; }
  .t-serie { font-size: 7px; font-weight: 700; text-anchor: end; }
  .s1 { fill: #1d5fbf; }
  .s2 { fill: #d6453d; }
  .mesure { margin: 0; text-align: center; line-height: 2.2; font-size: 15px; }
</style>
