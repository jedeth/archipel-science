<!--
  ÉPISODE V1 — ÉTAPE 7 : « FLÈCHES »
  ==================================
  LIGNES-VAGUE-FEU-SCENARIOS.md, 3, étape 6 : « en sens opposés, à 2 cm, chaque masse est
  tirée par son ressort (0,08 N) et par le petit ressort, étiré de 4 cm (0,02 N). Du même
  côté, la flèche du petit ressort est nulle. En sens opposés, le milieu du petit ressort ne
  bouge pas : chaque masse n'en sent qu'une moitié, deux fois plus raide. »

  Le temps est arrêté. Trois situations se suivent ; pour chacune, le dessin montre les
  flèches des grands ressorts, et le joueur doit trouver celle du petit ressort (puis la
  raideur que sent une masse). La flèche cherchée n'apparaît qu'une fois trouvée.

  Les couleurs : sarcelle pour les grands ressorts, violet pour le petit, orange pour la somme.
-->
<script>
  import Question from "../../composants/Question.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import DeuxMasses from "./DeuxMasses.svelte";
  import { forces } from "../../lib/couplage.js";
  import { MONTAGE, QUESTIONS_DES_FLECHES, enMetres, creerRaideur, creerLien, creerForce, creerRaideurSentie } from "./donnees.js";

  // auContinuer : appelée quand le joueur passe à l'étape suivante.
  let { auContinuer } = $props();

  let numero = $state(0);               // le numéro de la situation en cours (0, 1 ou 2)
  let trouve = $state(false);           // la bonne réponse de cette situation est-elle trouvée ?

  let question = $derived(QUESTIONS_DES_FLECHES[numero]);
  let derniere = $derived(numero === QUESTIONS_DES_FLECHES.length - 1);
  // Les forces de la situation en cours, calculées à partir des écarts (convertis en mètres).
  let forcesDuDessin = $derived(forces(enMetres(question.depart.gauche), enMetres(question.depart.droite), MONTAGE));

  // ---- Les valeurs affichées, avec leur origine --------------------------------------------
  // Toutes sont calculées à partir des raideurs admises et de l'écart de 2 cm.
  const forceDuRessort = creerForce("F", "force d'un grand ressort, à 2 cm du repos", 0.08, "raideur × écart : 4 N/m × 0,02 m", [creerRaideur()]);
  const forceDuLien = creerForce("F'", "force du petit ressort, étiré de 4 cm", 0.02, "raideur × étirement : 0,5 N/m × 0,04 m", [creerLien()]);
  const forceTotale = creerForce("F + F'", "force qui ramène une masse, en sens opposés", 0.10, "force du grand ressort + force du petit ressort", [forceDuRessort, forceDuLien]);
  const raideurSentie = creerRaideurSentie(forceTotale);

  function suivante() {
    if (derniere) { auContinuer(); return; }
    numero = numero + 1;
    trouve = false;
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    <p class="progression">Le temps est arrêté. Situation {numero + 1} sur {QUESTIONS_DES_FLECHES.length}.</p>
    <p class="situation">{question.situation}</p>
  </div>

  <!-- flechesDuLien : la flèche du petit ressort n'apparaît qu'une fois la réponse trouvée
       (dans la troisième situation, elle est déjà connue). avecSomme : la somme, en orange. -->
  <DeuxMasses gauche={question.depart.gauche} droite={question.depart.droite} forces={forcesDuDessin}
              flechesDuLien={trouve || question.id === "raideur"}
              avecSomme={(trouve && question.id === "oppose") || question.id === "raideur"}
              description="Les deux masses à l'arrêt, avec les flèches des forces que les ressorts exercent sur elles." />
  <p class="legende">
    <span class="trait ressort"></span> grand ressort
    <span class="trait lien"></span> petit ressort
    <span class="trait somme"></span> les deux ensemble
  </p>

  <div class="ecran-panneau">
    <!-- {#key numero} : à chaque nouvelle situation, la question est refaite à neuf
         (sinon elle garderait la réponse touchée à la situation précédente). -->
    {#key numero}
      <Question {question} enColonne auJuste={() => { trouve = true; }} />
    {/key}
    {#if trouve}
      <div class="valeurs">
        <ValeurAffichee valeur={forceDuRessort} />
        {#if question.id !== "meme"}<ValeurAffichee valeur={forceDuLien} /><ValeurAffichee valeur={forceTotale} />{/if}
        {#if question.id === "raideur"}<ValeurAffichee valeur={raideurSentie} />{/if}
      </div>
      <button class="bouton-principal" onclick={suivante}>{derniere ? "Écrire la formule" : "Situation suivante"}</button>
    {/if}
  </div>
</div>

<style>
  .progression { margin: 0 0 6px 0; font-size: 13px; font-weight: 700; color: var(--encre-douce); }
  .situation { margin: 0; }
  .legende { margin: 4px 0 0 0; font-size: 12px; text-align: center; color: var(--encre-douce); }
  /* Un petit trait de couleur devant chaque mot de la légende. */
  .trait { display: inline-block; width: 16px; height: 3px; margin-left: 8px; vertical-align: 3px; }
  .trait.ressort { background: var(--fleche-ressort); margin-left: 0; }
  .trait.lien { background: var(--fleche-ecart); }
  .trait.somme { background: var(--fleche-somme); }
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
</style>
