<!--
  ÉPISODE 6a — SCÈNE 2, « EXPLORER »
  ==================================
  EPISODE-6-PENDULE.md : « le joueur change la masse (rien ne bouge), l'écart de départ tant
  qu'il reste petit (rien ne bouge), puis la longueur du fil : la période change. Il redresse
  la courbe avec le geste de l'épisode 3a : T² est proportionnel à L. »

  Décision de Jérôme (20 novembre 2026) : on garde les quatre longueurs (25, 50, 75 cm, 1 m)
  et on allège le reste : deux billes, un seul écart refait, et un bouton « accéléré ».

  LES PHASES :
    1. « mesures »   : six lâchers, l'un après l'autre (la liste PLAN). L'application
                       chronomètre cinq allers-retours (valeur LUE) ; Giac divise par cinq ;
    2. « droite »    : le graphique T en fonction de L ; les points sont-ils sur une droite
                       qui part de l'origine ? (non : ils passent en dessous, comme au 3a) ;
    3. « redresser » : trois boutons, √T, 1/T, T² ; seul T² aligne les points ;
    4. « pente »     : Giac lit la pente de la droite, entre 25 cm et 1 m.
-->
<script>
  import { onDestroy } from "svelte";
  import Choix from "../../composants/Choix.svelte";
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import PendulePlein from "./PendulePlein.svelte";
  import { calculerEnUnite } from "../../lib/giac.js";
  import { angleALInstant } from "../../lib/pendule.js";
  import { creerValeurCalculee, nombreEnLatex, formaterNombre } from "../../lib/valeurs.js";
  import {
    ACCELERE, NOMBRE_D_ALLERS_RETOURS, REPONSES_DE_LA_DROITE, REDRESSEMENTS, ADMIS_DU_MONTAGE,
    dureeLue, tablePour, creerLongueur, creerDuree, creerPeriode, creerCarre
  } from "./donnees.js";

  let { carnet, auContinuer } = $props();

  // ---- Le plan des mesures -------------------------------------------------------------
  const PLAN = [
    { longueur: 25, masse: 50, ecart: 5, consigne: "Fil de 25 cm, bille de 50 g, écartée de 5°. Lâche-la : l'application chronomètre cinq allers-retours." },
    { longueur: 25, masse: 100, ecart: 5, consigne: "Même fil, même écart, avec la bille de 100 g, deux fois plus lourde." },
    { longueur: 25, masse: 100, ecart: 8, consigne: "La bille de 100 g, lâchée un peu plus loin : 8°." },
    { longueur: 50, masse: 100, ecart: 5, consigne: "Allonge le fil : 50 cm. Écart de 5°." },
    { longueur: 75, masse: 100, ecart: 5, consigne: "Fil de 75 cm." },
    { longueur: 100, masse: 100, ecart: 5, consigne: "Fil de 1 m." }
  ];

  // ---- L'état -----------------------------------------------------------------
  let phase = $state("mesures");
  let numero = $state(0);                 // la mesure en cours, dans PLAN
  let enCours = $state(false);            // le pendule oscille-t-il ?
  let accelere = $state(false);
  let t = $state(0);                      // le temps simulé, en secondes
  let resultats = $state.raw([]);         // pour chaque mesure faite : { reglage, duree, periode }
  let occupe = $state(false);
  let erreur = $state("");
  let reponseDroite = $state(null);
  let redressement = $state(null);
  let pente = $state.raw(null);

  let reglage = $derived(PLAN[Math.min(numero, PLAN.length - 1)]);
  let table = $derived(tablePour(reglage.longueur, reglage.ecart));
  let angle = $derived(enCours ? angleALInstant(table, t) : reglage.ecart);
  let duree = $derived(NOMBRE_D_ALLERS_RETOURS * table.periode);
  let derniere = $derived(resultats.length > 0 ? resultats[resultats.length - 1] : null);

  // ---- Le temps qui avance (avec le bouton « accéléré ») ----------------------------------
  let demande = null;
  let precedent = null;
  function image(maintenant) {
    if (precedent !== null) {
      t = t + Math.min(0.1, (maintenant - precedent) / 1000) * (accelere ? ACCELERE : 1);
    }
    precedent = maintenant;
    if (t >= duree) {
      t = duree;
      enCours = false;
      demande = null;
      finirLaMesure();
      return;
    }
    demande = requestAnimationFrame(image);
  }
  onDestroy(() => { if (demande !== null) { cancelAnimationFrame(demande); } });

  function lacher() {
    t = 0;
    precedent = null;
    enCours = true;
    erreur = "";
    demande = requestAnimationFrame(image);
  }

  // La mesure est finie : on lit le chronomètre, Giac divise par cinq.
  async function finirLaMesure() {
    occupe = true;
    try {
      const d = creerDuree(reglage.longueur, dureeLue(reglage.longueur, reglage.ecart));
      const r = await calculerEnUnite(d.nombre.toFixed(2) + "_s/5", "s");
      const p = creerPeriode(reglage.longueur, d, r.nombre);
      resultats = [...resultats, { reglage: reglage, duree: d, periode: p }];
    } catch (e) {
      erreur = "Giac n'a pas répondu : relance la mesure.";
    }
    occupe = false;
  }

  function suivante() {
    numero = numero + 1;
    t = 0;
    if (numero >= PLAN.length) { phase = "droite"; }
  }

  // ---- Le tableau final : une mesure par longueur (la bille de 100 g, à 5°) -----------------
  let parLongueur = $derived(resultats.filter((r) => r.reglage.masse === 100 && r.reglage.ecart === 5));

  // Le commentaire après chaque mesure.
  let commentaire = $derived.by(() => {
    if (derniere === null || enCours) { return ""; }
    const i = resultats.length - 1;
    if (i === 1) {
      const p = carnet.pari;
      const debut = "La même durée qu'avec la bille de 50 g : la masse ne change rien. ";
      if (p !== null && p.id === "plus") { return debut + "Avec ton idée, la bille lourde aurait mis plus longtemps ; le chronomètre dit la même chose pour les deux."; }
      if (p !== null && p.id === "moins") { return debut + "Avec ton idée, la bille lourde aurait été plus rapide ; le chronomètre dit la même chose pour les deux."; }
      return debut + "C'était ton pari.";
    }
    if (i === 2) { return "Toujours la même durée : un petit écart ne change rien, comme dans l'épisode 2."; }
    if (i >= 3) { return "Un fil plus long : un aller-retour plus long."; }
    return "";
  });

  // ---- Le graphique ------------------------------------------------------------------------
  // L de 0 à 1,2 m sur 220 points ; la grandeur portée (T, √T, 1/T ou T²) sur 100 points.
  let f = $derived(redressement === null ? (T) => T : redressement.f);
  let fMax = $derived(Math.max(...parLongueur.map((r) => f(r.periode.nombre))) * 1.15 || 1);
  function gx(cm) { return 30 + (cm / 120) * 220; }
  function gy(v) { return 120 - (v / fMax) * 100; }

  async function lirePente() {
    occupe = true;
    erreur = "";
    try {
      const a = parLongueur[0];
      const b = parLongueur[parLongueur.length - 1];
      const r = await calculerEnUnite("((" + b.periode.nombre + "_s)^2-(" + a.periode.nombre + "_s)^2)/(" + (b.reglage.longueur - a.reglage.longueur) + "_cm)", "s^2/m");
      pente = creerValeurCalculee({
        symbole: "p", nom: "pente de la droite T² en fonction de L", nombre: r.nombre, unite: "s^2/m", decimales: 2,
        detail: "L'écart des carrés des périodes entre le fil de 1 m et celui de 25 cm, divisé par l'écart des longueurs. Calculé par Giac.",
        operation: "p = \\dfrac{T_{100}^{2} - T_{25}^{2}}{100\\,\\mathrm{cm} - 25\\,\\mathrm{cm}}",
        parents: [b.periode, a.periode]
      });
      phase = "pente";
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    }
    occupe = false;
  }

  function continuer() {
    const mesures = parLongueur.map((r) => ({
      longueur: creerLongueur(r.reglage.longueur), duree: r.duree, periode: r.periode,
      carre: creerCarre(r.reglage.longueur, r.periode, Number((r.periode.nombre ** 2).toFixed(3)))
    }));
    auContinuer({ mesures, pente });
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "mesures"}
      {reglage.consigne}
    {:else if phase === "droite"}
      Voici la durée d'un aller-retour selon la longueur du fil. Les points sont-ils sur une
      droite qui part de l'origine ?
    {:else if phase === "redresser"}
      Dans l'épisode 3a, tu as redressé une courbe. Essaie les trois boutons.
    {:else}
      La masse ne change rien. Un petit écart ne change rien. La longueur change tout : quatre
      fois plus long, deux fois plus de temps.
    {/if}
  </div>

  {#if phase === "mesures"}
    <PendulePlein longueur={reglage.longueur} {angle} masse={reglage.masse} />
    <p class="chrono">{formaterNombre(enCours ? t : (derniere !== null && !enCours && resultats.length > numero ? derniere.duree.nombre : 0), 2)} s</p>
  {:else}
    <svg viewBox="0 0 260 140" class="graphique" role="img" aria-label="Les points de la période selon la longueur du fil">
      <line x1="30" y1="120" x2="255" y2="120" class="axe" />
      <line x1="30" y1="120" x2="30" y2="10" class="axe" />
      <text x="255" y="134" class="t-axe fin">longueur du fil (cm)</text>
      <text x="34" y="14" class="t-axe">{redressement === null ? "T (s)" : redressement.titre}</text>
      {#each [25, 50, 75, 100] as cm (cm)}<text x={gx(cm)} y="129" class="t-grad">{cm}</text>{/each}
      {#if parLongueur.length > 0 && (phase !== "droite" || reponseDroite !== null)}
        {@const p0 = parLongueur[0]}
        <!-- La droite qui part de l'origine et passe par le premier point. -->
        <line x1={gx(0)} y1={gy(0)} x2={gx(115)} y2={gy((f(p0.periode.nombre) / p0.reglage.longueur) * 115)} class="droite" />
      {/if}
      {#each parLongueur as r (r.periode.id)}
        <circle cx={gx(r.reglage.longueur)} cy={gy(f(r.periode.nombre))} r="3.4" class="point" />
      {/each}
    </svg>
  {/if}

  <div class="ecran-panneau">
    {#if phase === "mesures"}
      {#if !enCours && resultats.length <= numero}
        <div class="boutons">
          <button class="bouton-principal" disabled={occupe} onclick={lacher}>Lâcher</button>
          <button class="bouton-secondaire" aria-pressed={accelere} onclick={() => { accelere = !accelere; }}>{accelere ? "Vitesse réelle" : "Accéléré"}</button>
        </div>
      {:else if enCours}
        <button class="bouton-secondaire" aria-pressed={accelere} onclick={() => { accelere = !accelere; }}>{accelere ? "Vitesse réelle" : "Accéléré × " + ACCELERE}</button>
      {:else if derniere !== null}
        <p class="mesure">
          Cinq allers-retours : <ValeurAffichee valeur={derniere.duree} avecSymbole={false} /> ·
          un aller-retour : <ValeurAffichee valeur={derniere.periode} avecSymbole={false} />
        </p>
        {#if commentaire !== ""}<p class="ecran-encadre">{commentaire}</p>{/if}
        <button class="bouton-principal" onclick={suivante}>{numero === PLAN.length - 1 ? "Voir le graphique" : "Mesure suivante"}</button>
      {/if}
      <!-- Le tableau des mesures déjà faites. -->
      {#if resultats.length > 0}
        <table class="ecran-carnet">
          <thead><tr><th>fil</th><th>bille</th><th>écart</th><th>5 allers-retours</th></tr></thead>
          <tbody>
            {#each resultats as r (r.duree.id)}
              <tr><td>{r.reglage.longueur} cm</td><td>{r.reglage.masse} g</td><td>{r.reglage.ecart}°</td><td><ValeurAffichee valeur={r.duree} avecSymbole={false} /></td></tr>
            {/each}
          </tbody>
        </table>
      {/if}
    {:else if phase === "droite"}
      <Choix reponses={REPONSES_DE_LA_DROITE} choisie={reponseDroite} bloque={reponseDroite !== null} enColonne
             auChoisir={(r) => { reponseDroite = r; }} />
      {#if reponseDroite !== null}
        <p class="ecran-encadre" class:detour={reponseDroite.id === "oui"}>
          {reponseDroite.id === "oui" ? "Regarde : la droite qui part de l'origine et passe par le premier point laisse les trois autres en dessous." : "Non : la droite par l'origine et le premier point laisse les trois autres en dessous."}
          La période n'est pas proportionnelle à la longueur. Comme dans l'épisode 3a avec la masse.
        </p>
        <button class="bouton-principal" onclick={() => { phase = "redresser"; }}>Redresser la courbe</button>
      {/if}
    {:else if phase === "redresser"}
      <div class="boutons">
        {#each REDRESSEMENTS as r (r.id)}
          <button class="bouton-secondaire" aria-pressed={redressement !== null && redressement.id === r.id} onclick={() => { redressement = r; }}>{r.bouton}</button>
        {/each}
      </div>
      {#if redressement !== null}
        <p class="ecran-encadre" class:detour={!redressement.droite}>
          {redressement.droite ? "Les quatre points s'alignent sur une droite qui part de l'origine : T² est proportionnel à la longueur du fil." : "Les points restent sur une courbe : ce n'est pas le bon calcul."}
        </p>
        {#if redressement.droite}
          <button class="bouton-principal" disabled={occupe} onclick={lirePente}>Lire la pente</button>
        {/if}
      {/if}
    {:else}
      <p class="mesure">Pente de la droite : <ValeurAffichee valeur={pente} avecSymbole={false} /></p>
      <p class="ecran-encadre">
        Chaque mètre de fil ajoute {formaterNombre(pente.nombre, 2)} s² au carré de la période.
        Retiens ce nombre : il cache la pesanteur.
      </p>
      <Admis phrases={ADMIS_DU_MONTAGE} />
      <button class="bouton-principal" onclick={continuer}>Continuer</button>
    {/if}
    {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
  </div>
</div>

<style>
  .chrono { margin: 2px 0; text-align: center; font-size: 24px; font-weight: 700; font-variant-numeric: tabular-nums; }
  .boutons { display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; }
  .mesure { margin: 0; text-align: center; line-height: 2.2; font-size: 14px; }
  .graphique { display: block; width: 100%; max-width: 400px; margin: 6px auto; }
  .axe { stroke: var(--encre); stroke-width: 1; }
  .t-axe { font-size: 7px; fill: var(--encre-douce); }
  .t-axe.fin { text-anchor: end; }
  .t-grad { font-size: 6px; text-anchor: middle; fill: var(--encre-douce); }
  .droite { stroke: var(--fleche-somme); stroke-width: 1.2; stroke-dasharray: 4 3; }
  .point { fill: var(--action); }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
