<!--
  ÉPISODE M3 — ÉTAPE 8 : « DÉFI »
  ===============================
  LIGNE-MESURE.md, 5.1, étape 8 : « construire un angle droit sans équerre, de deux façons.
  Au compas : un triangle inscrit dans un demi-cercle. À la corde : deux cordes de même
  longueur nouées en leur milieu donnent un rectangle, méthode décrite au Mozambique.
  Chez soi : une ficelle, deux crayons, une assiette. »

  La scène a trois temps :
    1. "chercher" : un segment, et un point M que le joueur déplace. Il cherche quatre
       endroits où l'angle en M est droit. Chaque endroit trouvé laisse une marque ;
    2. "ligne"    : les quatre marques ne sont pas n'importe où. Sur quelle ligne ? Le
       demi-cercle apparaît alors, par les marques ;
    3. "chez soi" : la même chose avec une ficelle et deux crayons, et la méthode des deux
       cordes.

  Le demi-cercle n'est PAS dessiné au début : c'est le joueur qui le fait apparaître, marque
  après marque.

  PRÉCAUTION : pendant que le doigt déplace M, rien ne change de hauteur au-dessus du dessin.
  L'angle et les remarques s'affichent dessous.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Choix from "../../composants/Choix.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import { pointDuDoigt } from "../m1/dessin.js";
  import {
    SEGMENT_DU_DEFI, MILIEU_DU_DEFI, RAYON_DU_DEFI, TOLERANCE_DU_DEFI, ENDROITS_A_TROUVER, ECART_ENTRE_ENDROITS,
    QUESTION_DU_DEMI_CERCLE, ADMIS_DU_DEFI, MATERIEL_CHEZ_SOI, creerAngleDuDefi
  } from "./donnees.js";
  import { METHODE_DES_DEUX_CORDES } from "./histoire.js";

  // auContinuer : appelée à la fin de la scène.
  let { auContinuer } = $props();

  // La taille du dessin, dans ses propres unités.
  const LARGEUR = 340;
  const HAUTEUR = 230;
  // Le point M ne descend pas plus bas que cette ligne : il reste au-dessus du segment.
  const PLANCHER = SEGMENT_DU_DEFI.P.y - 24;
  const P = SEGMENT_DU_DEFI.P;
  const Q = SEGMENT_DU_DEFI.Q;
  const O = MILIEU_DU_DEFI;

  let phase = $state("chercher");            // "chercher", "ligne" ou "chez soi"

  // ---- Le point M ----------------------------------------------------------------------------
  // Au départ, M est près du segment : l'angle y est très ouvert.
  let m = $state.raw({ x: 128, y: 148 });
  let dessin = $state(null);                 // la balise <svg>, remplie par bind:this
  let tenu = $state(false);                  // le doigt tient-il le point M ?
  // Les endroits trouvés : une liste de points. $state.raw : la liste est remplacée à chaque ajout.
  let marques = $state.raw([]);
  let remarque = $state("");

  // M est-il posé sur le demi-cercle ? Oui s'il est à la bonne distance du milieu du segment.
  let pose = $derived(Math.abs(Math.hypot(m.x - O.x, m.y - O.y) - RAYON_DU_DEFI) < 0.01);

  // L'angle en M, en degrés, entre les traits qui vont de M à P et de M à Q.
  let angle = $derived.by(() => {
    if (pose) { return 90; }
    const versP = { x: P.x - m.x, y: P.y - m.y };
    const versQ = { x: Q.x - m.x, y: Q.y - m.y };
    // Le « produit scalaire » de deux flèches, divisé par leurs longueurs, donne le cosinus
    // de l'angle entre elles ; Math.acos en tire l'angle, en radians.
    const cosinus = (versP.x * versQ.x + versP.y * versQ.y) / (Math.hypot(versP.x, versP.y) * Math.hypot(versQ.x, versQ.y));
    const degres = Math.round((Math.acos(cosinus) * 180) / Math.PI);
    // Hors du demi-cercle, l'angle n'est jamais exactement droit : on n'écrit pas 90 par arrondi.
    if (degres === 90) { return Math.hypot(m.x - O.x, m.y - O.y) < RAYON_DU_DEFI ? 91 : 89; }
    return degres;
  });
  let valeurDeLAngle = $derived(creerAngleDuDefi(angle, pose));

  // La petite marque de l'angle droit en M : un carré posé dans le coin, quand M est sur le demi-cercle.
  let marqueDeLAngle = $derived.by(() => {
    const taille = 12;
    const longueurP = Math.hypot(P.x - m.x, P.y - m.y);
    const longueurQ = Math.hypot(Q.x - m.x, Q.y - m.y);
    const versP = { x: ((P.x - m.x) / longueurP) * taille, y: ((P.y - m.y) / longueurP) * taille };
    const versQ = { x: ((Q.x - m.x) / longueurQ) * taille, y: ((Q.y - m.y) / longueurQ) * taille };
    return (m.x + versP.x) + "," + (m.y + versP.y) + " " + (m.x + versP.x + versQ.x) + "," + (m.y + versP.y + versQ.y) + " " + (m.x + versQ.x) + "," + (m.y + versQ.y);
  });

  // Le doigt se pose : il saisit M, où qu'il soit sur le dessin (M vient sous le doigt).
  function poser(evenement) {
    if (phase !== "chercher") { return; }
    tenu = true;
    dessin.setPointerCapture(evenement.pointerId);      // le dessin garde le doigt même s'il en sort
    bouger(evenement);
  }

  // Le doigt bouge : M le suit, sans sortir du dessin ni passer sous le segment.
  function bouger(evenement) {
    if (!tenu) { return; }
    const doigt = pointDuDoigt(dessin, evenement, LARGEUR, HAUTEUR);
    let x = Math.min(LARGEUR - 12, Math.max(12, doigt.x));
    let y = Math.min(PLANCHER, Math.max(12, doigt.y));
    // Tout près du demi-cercle, M s'y pose : on le ramène à la bonne distance du milieu.
    const distance = Math.hypot(x - O.x, y - O.y);
    if (Math.abs(distance - RAYON_DU_DEFI) <= TOLERANCE_DU_DEFI) {
      x = O.x + ((x - O.x) * RAYON_DU_DEFI) / distance;
      y = O.y + ((y - O.y) * RAYON_DU_DEFI) / distance;
    }
    m = { x: x, y: y };
    remarque = "";
  }

  // Le doigt se lève : si l'angle est droit à un endroit nouveau, cet endroit est marqué.
  function lacher() {
    if (!tenu) { return; }
    tenu = false;
    if (!pose) { return; }
    // "some" : y a-t-il au moins une marque trop proche de M ?
    const tropPres = marques.some((marque) => Math.hypot(marque.x - m.x, marque.y - m.y) < ECART_ENTRE_ENDROITS);
    if (tropPres) {
      remarque = "Cet endroit est tout près d'une marque. Cherche ailleurs.";
      return;
    }
    marques = [...marques, m];                // les trois points recopient l'ancienne liste
    const reste = ENDROITS_A_TROUVER - marques.length;
    remarque = reste > 0
      ? "Endroit marqué. Il en reste " + reste + " à trouver."
      : "Tu as tes " + ENDROITS_A_TROUVER + " endroits.";
  }

  let trouves = $derived(marques.length);
  let tousTrouves = $derived(trouves >= ENDROITS_A_TROUVER);

  // ---- "ligne" -------------------------------------------------------------------------------
  let reponse = $state(null);
  let juste = $derived(reponse !== null && reponse.id === QUESTION_DU_DEMI_CERCLE.bonne);
  // Le demi-cercle, écrit pour le SVG : de P à Q, en passant par le haut.
  const DEMI_CERCLE = "M " + P.x + " " + P.y + " A " + RAYON_DU_DEFI + " " + RAYON_DU_DEFI + " 0 0 1 " + Q.x + " " + Q.y;
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "chercher"}
      Un segment, et un point rouge que tu déplaces. Deux traits le relient aux bouts du
      segment. <strong>Trouve {ENDROITS_A_TROUVER} endroits où l'angle au point rouge est droit.</strong>
    {:else if phase === "ligne"}
      <strong>{QUESTION_DU_DEMI_CERCLE.demande}</strong>
    {:else}
      <strong>Chez toi : un angle droit sans équerre.</strong>
    {/if}
  </div>

  {#if phase !== "chez soi"}
    <svg bind:this={dessin} viewBox="0 0 {LARGEUR} {HAUTEUR}" class="dessin" class:actif={phase === "chercher"}
         role="img" aria-label="Un segment couché, et un point rouge relié à ses deux bouts. L'angle au point rouge vaut {angle} degrés."
         onpointerdown={poser} onpointermove={bouger} onpointerup={lacher} onpointercancel={lacher}>
      <!-- Le demi-cercle n'apparaît que lorsque le joueur a dit sur quelle ligne sont ses marques. -->
      {#if juste}
        <path d={DEMI_CERCLE} class="demi-cercle" />
        <circle cx={O.x} cy={O.y} r="4" class="milieu" />
      {/if}
      <!-- Le segment et ses deux bouts. -->
      <line x1={P.x} y1={P.y} x2={Q.x} y2={Q.y} class="segment" />
      <circle cx={P.x} cy={P.y} r="5" class="bout" />
      <circle cx={Q.x} cy={Q.y} r="5" class="bout" />
      <!-- Les endroits déjà trouvés. -->
      {#each marques as marque, i (i)}
        <circle cx={marque.x} cy={marque.y} r="7" class="marque" />
      {/each}
      {#if phase === "chercher"}
        <!-- Les deux traits, la marque de l'angle droit, et le point M. -->
        <line x1={m.x} y1={m.y} x2={P.x} y2={P.y} class="trait" class:droit={pose} />
        <line x1={m.x} y1={m.y} x2={Q.x} y2={Q.y} class="trait" class:droit={pose} />
        {#if pose}<polyline points={marqueDeLAngle} class="angle-droit" />{/if}
        <circle cx={m.x} cy={m.y} r="20" class="halo" />
        <circle cx={m.x} cy={m.y} r="10" class="point" />
      {/if}
    </svg>
  {/if}

  <div class="ecran-panneau">
    {#if phase === "chercher"}
      <div class="ligne">
        <ValeurAffichee valeur={valeurDeLAngle} />
        <span class="compte">{trouves} endroit{trouves > 1 ? "s" : ""} sur {ENDROITS_A_TROUVER}</span>
      </div>
      <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
      <p class="ecran-note" aria-live="polite">
        {#if remarque !== ""}{remarque}
        {:else if pose}L'angle est droit. Lève le doigt pour marquer l'endroit.
        {:else if angle > 90}Angle trop ouvert : éloigne le point du segment.
        {:else}Angle trop fermé : rapproche le point du segment.{/if}
      </p>
      {#if tousTrouves}
        <button class="bouton-principal" onclick={() => { phase = "ligne"; }}>Regarder les marques</button>
      {/if}

    {:else if phase === "ligne"}
      <Choix reponses={QUESTION_DU_DEMI_CERCLE.reponses} choisie={reponse} bloque={juste} enColonne auChoisir={(choix) => { reponse = choix; }} />
      {#if reponse !== null}
        <p class="ecran-encadre" class:detour={!juste} aria-live="polite">{reponse.commentaire}</p>
      {/if}
      {#if juste}
        <p class="ecran-encadre">
          Partout sur ce demi-cercle, l'angle est droit. Pour tracer un angle droit, il n'y a
          donc pas besoin d'équerre : un compas suffit.
        </p>
        <Admis phrases={ADMIS_DU_DEFI} />
        <button class="bouton-principal" onclick={() => { phase = "chez soi"; }}>Et chez toi ?</button>
      {/if}

    {:else}
      <p class="materiel">Il te faut : {MATERIEL_CHEZ_SOI.join(", ")}.</p>
      <ol class="etapes">
        <li>Noue la ficelle aux deux crayons. Plante un crayon, tends la ficelle, et fais tourner l'autre : tu traces un cercle.</li>
        <li>Le long du livre, trace un trait droit qui passe par le crayon planté et traverse tout le cercle.</li>
        <li>Choisis un point sur le cercle, n'importe lequel. Relie-le aux deux bouts du trait.</li>
        <li>Pose le coin de la feuille sur l'angle obtenu : il s'y loge exactement.</li>
      </ol>
      <p class="materiel">Sans ficelle : trace le contour d'une assiette, découpe le rond, plie-le en deux. Le pli traverse le cercle par son milieu. Reprends à l'étape 3.</p>
      <div class="ecran-encadre">
        <p class="titre">{METHODE_DES_DEUX_CORDES.titre}</p>
        <p>{METHODE_DES_DEUX_CORDES.texte}</p>
        <p>{METHODE_DES_DEUX_CORDES.raison}</p>
      </div>
      <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
    {/if}
  </div>
</div>

<style>
  .dessin { display: block; width: 100%; max-width: 420px; margin: 0 auto; background: #ffffff; border-radius: 12px; }
  /* touch-action: none : le doigt qui déplace le point ne fait pas défiler la page. */
  .dessin.actif { touch-action: none; user-select: none; -webkit-user-select: none; }

  .segment { stroke: var(--encre); stroke-width: 3; stroke-linecap: round; }
  .bout { fill: var(--encre); }
  .trait { stroke: var(--encre-douce); stroke-width: 2; }
  .trait.droit { stroke: var(--lue); stroke-width: 3; }
  .angle-droit { fill: none; stroke: var(--lue); stroke-width: 2; }
  .halo { fill: rgba(198, 40, 40, 0.18); }
  .point { fill: var(--repere); stroke: #ffffff; stroke-width: 2; }
  .marque { fill: var(--lue); stroke: #ffffff; stroke-width: 2; }
  .demi-cercle { fill: none; stroke: var(--lue); stroke-width: 2; stroke-dasharray: 6 5; }
  .milieu { fill: var(--lue); }

  .ligne { display: flex; align-items: center; justify-content: center; gap: 12px; flex-wrap: wrap; }
  .compte { font-weight: 700; }
  .materiel { margin: 0; font-size: 15px; }
  .etapes { margin: 0; padding-left: 22px; font-size: 15px; }
  .etapes li { margin-bottom: 6px; }
  .titre { margin: 0 0 4px 0; font-weight: 700; }
  .ecran-encadre p { margin: 0 0 6px 0; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
