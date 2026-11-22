<!--
  ÉPISODE M4 — MANIPULATION, PREMIER TEMPS : « PENCHER LA LAMPE »
  ===============================================================
  LIGNE-MESURE.md, 6.1, étape 5 : « le joueur penche la lampe. Cercle, puis ellipse qui
  s'allonge, puis à un angle précis une courbe qui ne se referme plus : la parabole (le mur
  est parallèle à un bord du faisceau). Au-delà : l'hyperbole. »

  Le joueur règle l'inclinaison, de 5° en 5° ou degré par degré. Sous le dessin, une valeur
  dit à quelle hauteur finit la tache. Cette hauteur s'envole : 2 m, 5 m, 11 m, 57 m… puis,
  à 65° exactement, il n'y a plus de hauteur du tout : le bord du haut du faisceau est
  parallèle au mur. C'est LA CONSÉQUENCE MONTRÉE : la tache ne se referme plus.

  Quand le joueur a vu une tache fermée et une tache ouverte, une question lui demande
  l'inclinaison exacte du passage.

  Les noms des courbes ne sont pas donnés ici : ils attendent la trouvaille.

  PRÉCAUTION : tout ce qui change pendant le réglage s'affiche SOUS le curseur, pour que
  rien ne saute sous le doigt.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Choix from "../../composants/Choix.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import VueDeLaLampe from "./VueDeLaLampe.svelte";
  import { natureDeLaTache } from "../../lib/coniques.js";
  import {
    DEMI_OUVERTURE, INCLINAISON_MAX, INCLINAISON_LIMITE, DISTANCE_DE_DEPART,
    QUESTION_DE_LA_LIMITE, RAPPEL_DU_PARI, ADMIS_DE_LA_LAMPE,
    creerInclinaison, creerDistanceAuMur, creerHautDeLaTache
  } from "./donnees.js";

  // carnet : ce que l'épisode a noté jusqu'ici (le pari).
  // auContinuer : appelée à la fin de la scène.
  let { carnet, auContinuer } = $props();

  // ---- Où en est le joueur -------------------------------------------------------------------
  let inclinaison = $state(0);                   // en degrés, de 0 à INCLINAISON_MAX
  // Les sortes de taches déjà vues : une liste de mots ("ronde", "fermee", "limite", "ouverte").
  // $state.raw : on remplace la liste entière à chaque ajout.
  let vues = $state.raw(["ronde"]);
  let reponse = $state(null);                    // la réponse à la question du passage

  // ---- Ce qui se calcule tout seul -----------------------------------------------------------
  let nature = $derived(natureDeLaTache(inclinaison, DEMI_OUVERTURE));
  const distance = creerDistanceAuMur(DISTANCE_DE_DEPART);
  let valeurDeLInclinaison = $derived(creerInclinaison(inclinaison));
  // La hauteur où finit la tache, ou null quand elle ne finit nulle part.
  let haut = $derived(creerHautDeLaTache(valeurDeLInclinaison, distance));

  // La question n'apparaît qu'une fois vues une tache fermée (penchée) et une tache qui ne
  // se referme pas.
  let assezVu = $derived(vues.includes("fermee") && (vues.includes("limite") || vues.includes("ouverte")));
  let juste = $derived(reponse !== null && reponse.id === QUESTION_DE_LA_LIMITE.bonne);

  // Règle l'inclinaison, sans sortir des bornes, et note la sorte de tache obtenue.
  function regler(degres) {
    // Math.round : l'inclinaison est un nombre entier de degrés.
    inclinaison = Math.min(INCLINAISON_MAX, Math.max(0, Math.round(degres)));
    const obtenue = natureDeLaTache(inclinaison, DEMI_OUVERTURE);
    if (!vues.includes(obtenue)) { vues = [...vues, obtenue]; }     // les trois points recopient la liste
  }

  // Le joueur a répondu à la question. Si c'est la bonne réponse, la lampe se met à 65°,
  // pour qu'il voie le bord du haut parallèle au mur.
  function repondre(choix) {
    reponse = choix;
    if (choix.id === QUESTION_DE_LA_LIMITE.bonne) { regler(INCLINAISON_LIMITE); }
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Penche la lampe, de 5° en 5° ou degré par degré. Sous le dessin, lis la hauteur où
    finit la tache.
    <strong>Trouve l'inclinaison à partir de laquelle la tache ne se referme plus.</strong>
  </div>

  <!-- Le dessin : à deux vues ou en volume, au choix du joueur (essai du 22 novembre 2026). -->
  <VueDeLaLampe {inclinaison} distance={DISTANCE_DE_DEPART} />

  <div class="ecran-panneau">
    <!-- Le curseur du navigateur (« range »), puis quatre boutons pour un réglage fin. -->
    <label class="curseur">
      <span>Inclinaison de la lampe</span>
      <input type="range" min="0" max={INCLINAISON_MAX} step="1" value={inclinaison} disabled={juste}
             oninput={(evenement) => regler(Number(evenement.target.value))} />
    </label>
    <div class="boutons">
      <button class="bouton-secondaire" disabled={juste || inclinaison === 0} onclick={() => regler(inclinaison - 5)} aria-label="Cinq degrés de moins">− 5°</button>
      <button class="bouton-secondaire" disabled={juste || inclinaison === 0} onclick={() => regler(inclinaison - 1)} aria-label="Un degré de moins">− 1°</button>
      <button class="bouton-secondaire" disabled={juste || inclinaison === INCLINAISON_MAX} onclick={() => regler(inclinaison + 1)} aria-label="Un degré de plus">+ 1°</button>
      <button class="bouton-secondaire" disabled={juste || inclinaison === INCLINAISON_MAX} onclick={() => regler(inclinaison + 5)} aria-label="Cinq degrés de plus">+ 5°</button>
    </div>

    <div class="valeurs">
      <ValeurAffichee valeur={valeurDeLInclinaison} />
      {#if haut !== null}<ValeurAffichee valeur={haut} />{/if}
    </div>
    <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
    <p class="ecran-note constat" aria-live="polite">
      {#if nature === "ronde"}
        La tache est ronde.
      {:else if nature === "fermee"}
        La tache est un ovale : elle se referme, tout en haut.
      {:else if nature === "limite"}
        Le bord du haut du faisceau (en rouge) est parallèle au mur : il ne le touche plus. La tache ne se referme pas.
      {:else}
        Le bord du haut du faisceau (en rouge) s'écarte du mur. La tache est ouverte.
      {/if}
    </p>

    {#if assezVu}
      <p class="demande">{QUESTION_DE_LA_LIMITE.demande}</p>
      <Choix reponses={QUESTION_DE_LA_LIMITE.reponses} choisie={reponse} bloque={juste} auChoisir={repondre} />
      {#if reponse !== null}
        <p class="ecran-encadre" class:detour={!juste} aria-live="polite">{reponse.commentaire}</p>
      {/if}
    {/if}

    {#if juste}
      <p class="ecran-encadre">
        Trois sortes de courbes, donc. Avant 65°, des courbes fermées : un rond, puis des
        ovales de plus en plus longs. Après 65°, des courbes ouvertes. Et à 65° tout juste,
        une courbe à part : ouverte elle aussi, mais d'un rien.
        {RAPPEL_DU_PARI[carnet.pari.id]}
      </p>
      <Admis phrases={ADMIS_DE_LA_LAMPE} />
      <button class="bouton-principal" onclick={auContinuer}>Tracer la courbe du milieu</button>
    {/if}
  </div>
</div>

<style>
  .curseur { display: flex; flex-direction: column; gap: 6px; align-self: stretch; font-size: 14px; font-weight: 700; }
  .curseur input { width: 100%; height: 34px; }
  .boutons { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; align-self: stretch; }
  .boutons button { padding-left: 4px; padding-right: 4px; }
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; min-height: 44px; }
  /* min-height : la phrase change de longueur ; on lui réserve deux lignes pour que la suite ne saute pas. */
  .constat { min-height: 2.8em; }
  .demande { margin: 0; font-weight: 700; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
