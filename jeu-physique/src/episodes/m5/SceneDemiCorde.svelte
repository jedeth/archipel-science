<!--
  ÉPISODE M5 — ÉTAPE 6 : « LA DEMI-CORDE »
  ========================================
  LIGNE-MESURE.md, 7.1, étape 6 : « Flèches, devenues "la demi-corde" : on coupe la corde en
  deux par le rayon perpendiculaire. La demi-corde est le côté d'un triangle rectangle.
  C'est le sinus de l'angle moitié. »

  Dans les autres épisodes, cette étape s'appelle « les flèches ». Ici, ce qu'on regarde est
  un triangle à angle droit, découpé dans la figure de la corde :
    - son grand côté est un rayon (noir) ;
    - le côté en face de l'angle est la demi-corde (orange) ;
    - le côté à côté de l'angle va du centre au milieu de la corde (bleu).

  Le joueur change l'angle, puis la taille du cercle (le rayon 3438 d'Hipparque, ou le rayon
  60 de Ptolémée). Les longueurs changent ; le rapport « demi-corde ÷ rayon » ne change pas.
  C'EST CE QU'IL FAUT VOIR : ce rapport ne dépend que de l'angle. Une table de rapports vaut
  donc pour tous les cercles, et pour tous les triangles à angle droit.

  Les mots « sinus », « cosinus » et « tangente » attendent la trouvaille : on écrit ici
  « en face ÷ grand côté », « à côté ÷ grand côté », « en face ÷ à côté ».
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Choix from "../../composants/Choix.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import Cercle from "./Cercle.svelte";
  import {
    PAS_DE_LA_TABLE, RAYONS_A_COMPARER, ANGLE_DE_DEPART, ANGLE_MIN, ANGLE_MAX, QUESTION_DU_RAPPORT, ADMIS_DE_LA_DEMI_CORDE,
    creerRayon, creerAngle, creerDemiCorde, creerDistanceAuCentre, creerRapport
  } from "./donnees.js";

  // auContinuer : appelée à la fin de la scène.
  let { auContinuer } = $props();

  // ---- Où en est le joueur -------------------------------------------------------------------
  let angle = $state(ANGLE_DE_DEPART);           // l'angle au centre, en degrés
  let rang = $state(0);                          // quel cercle : 0 (rayon 3438) ou 1 (rayon 60)
  let cercleChange = $state(false);              // le joueur a-t-il changé de cercle ?
  let reponse = $state(null);
  let juste = $derived(reponse !== null && reponse.id === QUESTION_DU_RAPPORT.bonne);

  // ---- Les valeurs, avec leur origine --------------------------------------------------------
  // $derived : recalculées toutes seules quand l'angle ou le cercle change.
  let rayon = $derived(creerRayon(RAYONS_A_COMPARER[rang]));
  let valeurDeLAngle = $derived(creerAngle(angle));
  let enFace = $derived(creerDemiCorde(valeurDeLAngle, rayon));
  let aCote = $derived(creerDistanceAuCentre(valeurDeLAngle, rayon));
  // Les trois rapports de côtés du triangle.
  let premier = $derived(creerRapport("\\dfrac{m}{R}", "rapport « en face ÷ grand côté »", enFace, rayon));
  let deuxieme = $derived(creerRapport("\\dfrac{p}{R}", "rapport « à côté ÷ grand côté »", aCote, rayon));
  let troisieme = $derived(creerRapport("\\dfrac{m}{p}", "rapport « en face ÷ à côté »", enFace, aCote));

  function regler(degres) {
    angle = Math.min(ANGLE_MAX, Math.max(ANGLE_MIN, degres));
  }

  // Passe d'un cercle à l'autre. Le signe % donne le reste d'une division : 0, 1, 0, 1…
  function changerDeCercle() {
    rang = (rang + 1) % RAYONS_A_COMPARER.length;
    cercleChange = true;
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Le rayon qui passe par le milieu de la corde la coupe en deux, à angle droit. Regarde le
    triangle : un rayon (noir), la demi-corde (orange), et le côté bleu. Son angle au centre
    est la moitié de l'angle de la corde.
    <strong>Change l'angle, puis change de cercle. Quel nombre ne bouge pas ?</strong>
  </div>

  <Cercle {angle} pas={PAS_DE_LA_TABLE} min={ANGLE_MIN} max={ANGLE_MAX} demi auTourner={regler}
          description="Un cercle et une corde. Le rayon qui passe par le milieu de la corde découpe un triangle à angle droit : un rayon, la demi-corde, et le segment du centre au milieu de la corde." />

  <div class="ecran-panneau">
    <div class="boutons">
      <button class="bouton-secondaire" disabled={angle <= ANGLE_MIN} onclick={() => regler(angle - PAS_DE_LA_TABLE)}>Fermer de 7,5°</button>
      <button class="bouton-secondaire" disabled={angle >= ANGLE_MAX} onclick={() => regler(angle + PAS_DE_LA_TABLE)}>Ouvrir de 7,5°</button>
    </div>
    <button class="bouton-secondaire" onclick={changerDeCercle}>
      Changer de cercle : rayon {RAYONS_A_COMPARER[(rang + 1) % RAYONS_A_COMPARER.length]}
    </button>

    <!-- Les longueurs du triangle, puis le rapport. -->
    <div class="valeurs">
      <ValeurAffichee valeur={valeurDeLAngle} />
      <ValeurAffichee valeur={rayon} />
      <span class="paire"><span class="pastille orange"></span><ValeurAffichee valeur={enFace} /></span>
    </div>
    <div class="valeurs">
      <ValeurAffichee valeur={premier} grande />
    </div>

    {#if cercleChange}
      <p class="demande">{QUESTION_DU_RAPPORT.demande}</p>
      <Choix reponses={QUESTION_DU_RAPPORT.reponses} choisie={reponse} bloque={juste} enColonne auChoisir={(choix) => { reponse = choix; }} />
      {#if reponse !== null}
        <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
        <p class="ecran-encadre" class:detour={!juste} aria-live="polite">{reponse.commentaire}</p>
      {/if}
    {:else}
      <p class="ecran-note">Change de cercle, et regarde ce que deviennent les nombres.</p>
    {/if}

    {#if juste}
      <p class="ecran-encadre">
        Le triangle a deux autres rapports, qui ne dépendent eux aussi que de l'angle. Pour
        l'angle de ce triangle, la moitié de {String(angle).replace(".", ",")}° :
      </p>
      <div class="valeurs">
        <span class="paire"><span class="pastille bleue"></span><ValeurAffichee valeur={aCote} /></span>
        <ValeurAffichee valeur={deuxieme} />
        <ValeurAffichee valeur={troisieme} />
      </div>
      <p class="ecran-encadre">
        Trois rapports pour chaque angle : « en face ÷ grand côté », « à côté ÷ grand côté »,
        « en face ÷ à côté ». Une table de ces rapports sert pour tous les triangles à angle
        droit, grands ou petits. La corde entière, c'est deux fois la demi-corde.
      </p>
      <Admis phrases={ADMIS_DE_LA_DEMI_CORDE} />
      <button class="bouton-principal" onclick={auContinuer}>L'écrire en formule</button>
    {/if}
  </div>
</div>

<style>
  .boutons { display: flex; gap: 10px; justify-content: center; }
  .valeurs { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; justify-content: center; }
  /* Une petite pastille de couleur rappelle quel côté du triangle va avec quelle longueur. */
  .paire { display: inline-flex; align-items: center; gap: 6px; }
  .pastille { width: 12px; height: 12px; border-radius: 50%; }
  .pastille.orange { background: #e65100; }
  .pastille.bleue { background: #1565a8; }
  .demande { margin: 0; font-weight: 700; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
