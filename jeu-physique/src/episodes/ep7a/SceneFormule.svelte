<!--
  ÉPISODE 7a — SCÈNE 4, « LA RAIDEUR D'UNE LIAISON »
  ==================================================
  EPISODES-6-7.md, 7.1, étape 7 :
    1. « gestes »   : on connaît la masse de l'hydrogène et la durée d'un aller-retour ; on
                      cherche la raideur : de T = 2π √(m/k) jusqu'à k = 4π² m / T² (trois gestes
                      guidés, vérifiés par Giac) ;
    2. « raideur »  : Giac calcule 495 N/m ;
    3. « comparer » : 124 fois le ressort souple des épisodes 2 à 5 ; un litre d'eau (9,81 N)
                      l'allongerait de 2 cm, si elle tenait ; elle casserait avant (7b) ;
    4. (prouver)    : avec la masse réduite, 481 N/m ; les tables donnent 516 N/m : la
                      différence vient de la liaison qui mollit (7b).
-->
<script>
  import Formule from "../../composants/Formule.svelte";
  import Admis from "../../composants/Admis.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import GestesGuides from "../ep5b/GestesGuides.svelte";
  import { calculerEnUnite, demanderAGiac } from "../../lib/giac.js";
  import { formaterNombre } from "../../lib/valeurs.js";
  import { RAIDEUR_RESSORT_SOUPLE, RAIDEUR_DES_TABLES } from "../../lib/liaison.js";
  import { ADMIS_DE_LA_FORMULE, creerMasseH, creerRaideur } from "./donnees.js";

  let { carnet, auContinuer } = $props();

  let phase = $state("gestes");
  let raideur = $state.raw(null);
  let fois = $state(null);
  let allongement = $state(null);
  let prouver = $state(false);
  let raideurReduite = $state(null);
  let occupe = $state(false);
  let erreur = $state("");

  const DEPART = "T = 2\\pi\\,\\sqrt{\\dfrac{m}{k}}";
  const GESTES = [
    {
      latex: "T^{2} = \\dfrac{4\\pi^{2}\\,m}{k}",
      question: "k est sous une racine. Quel geste ?",
      gestes: [
        { texte: "Élever les deux membres au carré", bon: true,
          verifications: [["(T^2)-(4*pi^2*m/k)", "(T-2*pi*sqrt(m/k))*(T+2*pi*sqrt(m/k))"]],
          explication: "La racine s'en va, comme dans l'épisode 3b." },
        { texte: "Diviser les deux membres par 2π", consequence: "k resterait sous la racine." },
        { texte: "Multiplier les deux membres par k", consequence: "k est sous la racine : multiplier par k ne l'en sort pas." }
      ]
    },
    {
      latex: "k\\,T^{2} = 4\\pi^{2}\\,m",
      question: "k est au bas d'une fraction. Quel geste ?",
      gestes: [
        { texte: "Multiplier les deux membres par k", bon: true,
          verifications: [["(k*T^2)-(4*pi^2*m)", "k*((T^2)-(4*pi^2*m/k))"]],
          explication: "Permis : une raideur n'est pas nulle. k remonte." },
        { texte: "Diviser les deux membres par k", consequence: "On aurait k² en bas : k s'enfoncerait." },
        { texte: "Multiplier les deux membres par m", consequence: "Ce n'est pas m qui gêne : c'est k, en bas." }
      ]
    },
    {
      latex: "k = \\dfrac{4\\pi^{2}\\,m}{T^{2}}",
      question: "k est multiplié par T². Quel geste ?",
      gestes: [
        { texte: "Diviser les deux membres par T²", bon: true,
          verifications: [["(k)-(4*pi^2*m/T^2)", "((k*T^2)-(4*pi^2*m))/T^2"]],
          explication: "Permis : une durée n'est pas nulle. k est seul." },
        { texte: "Retrancher T² aux deux membres", consequence: "T² multiplie k, il ne s'y ajoute pas : le retrancher ne le fait pas partir." },
        { texte: "Prendre la racine des deux membres", consequence: "On aurait √k : k ne serait pas seul." }
      ]
    }
  ];

  async function calculer() {
    if (!carnet.periode) { erreur = "La durée d'un aller-retour manque."; return; }
    occupe = true;
    erreur = "";
    try {
      const r = await calculerEnUnite("4*pi^2*1.674e-27_kg/(" + carnet.periode.nombre.toExponential(5) + "_s)^2", "N/m");
      raideur = creerRaideur(r.nombre, creerMasseH(), carnet.periode);
      fois = Number(await demanderAGiac("evalf(" + Math.round(r.nombre) + "/" + RAIDEUR_RESSORT_SOUPLE + ")"));
      allongement = (await calculerEnUnite("9.81_N/(" + Math.round(r.nombre) + "_(N/m))", "cm")).nombre;
      phase = "raideur";
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }

  async function calculerAvecMasseReduite() {
    occupe = true;
    erreur = "";
    try {
      const r = await calculerEnUnite("4*pi^2*0.97959*1.66054e-27_kg/(" + carnet.periode.nombre.toExponential(5) + "_s)^2", "N/m");
      raideurReduite = r.nombre;
    } catch (e) { erreur = "Giac n'a pas répondu : réessaie."; }
    occupe = false;
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "gestes"}
      On connaît la masse de l'hydrogène et la durée d'un aller-retour. On cherche la raideur
      de la liaison. Isole k.
    {:else}
      La raideur d'une liaison chimique.
    {/if}
  </div>

  {#if phase === "gestes"}
    <GestesGuides depart={DEPART} etapes={GESTES} auFinir={calculer} />
    {#if erreur !== ""}
      <div class="ecran-panneau"><button class="bouton-principal" disabled={occupe} onclick={calculer}>Calculer k avec Giac</button></div>
    {/if}
  {:else}
    <Formule latex={"k = \\dfrac{4\\pi^{2}\\,m}{T^{2}}"} bloc />
    <div class="ecran-panneau">
      <p class="mesure">
        Masse de l'hydrogène : <ValeurAffichee valeur={creerMasseH()} avecSymbole={false} /><br />
        Raideur de la liaison : <ValeurAffichee valeur={raideur} avecSymbole={false} />
      </p>
      <p class="ecran-encadre">
        Ton ressort souple des épisodes 2 à 5 faisait 4 N/m. La liaison est <strong>{formaterNombre(fois, 0)} fois plus raide</strong>.
        Accroche un litre d'eau à cette liaison, si elle tenait : elle s'allongerait de
        {formaterNombre(allongement, 0)} cm. Mais elle casserait bien avant : ce sera l'épisode 7b.
      </p>
      {#if !prouver}
        <button class="bouton-secondaire" onclick={() => { prouver = true; }}>Prouver (facultatif) : trois raideurs</button>
      {:else}
        <div class="ecran-encadre">
          <p>Le même objet, trois nombres, selon ce qu'on suppose :</p>
          <ul>
            <li><strong>{formaterNombre(raideur.nombre, 0)} N/m</strong> : le chlore pris pour un mur (ton calcul).</li>
            {#if raideurReduite === null}
              <li><button class="bouton-secondaire" disabled={occupe} onclick={calculerAvecMasseReduite}>Avec la masse réduite (0,980 u)</button></li>
            {:else}
              <li><strong>{formaterNombre(raideurReduite, 0)} N/m</strong> : avec la masse réduite, le chlore bouge un peu.</li>
            {/if}
            <li><strong>{RAIDEUR_DES_TABLES} N/m</strong> : la valeur des tables, corrigée de la liaison qui mollit quand on l'étire (épisode 7b).</li>
          </ul>
        </div>
      {/if}
      <Admis phrases={ADMIS_DE_LA_FORMULE} />
      <button class="bouton-principal" onclick={() => auContinuer({ raideur })}>Le défi</button>
    </div>
  {/if}
  {#if erreur !== ""}<p class="ecran-note">{erreur}</p>{/if}
</div>

<style>
  .mesure { margin: 0; text-align: center; line-height: 2.2; font-size: 15px; }
  ul { margin: 4px 0 0 0; padding-left: 18px; }
  li { margin-bottom: 6px; }
</style>
