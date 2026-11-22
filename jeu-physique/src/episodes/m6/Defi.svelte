<!--
  ÉPISODE M6 — ÉTAPE 8 : « DÉFI »
  ===============================
  LIGNE-MESURE.md, 8.2, étape 8 : « une guitare, corde à vide de 65 cm, La à 110 Hz. Où poser
  le doigt pour 220 Hz ? À 32,5 cm du chevalet, c'est-à-dire au milieu : la douzième case.
  Pour la quinte (165 Hz) : 43,3 cm. Chez soi : un élastique tendu sur une boîte, une règle
  glissée dessous comme chevalet. »

  La scène a quatre temps :
    1. "octave"    : le manche d'une guitare. Le joueur pose son doigt, pince, et cherche
       220 Hz. La mauvaise place se voit et s'entend : la note est trop grave, ou trop aiguë ;
    2. "retourner" : pour la note suivante, on ne tâtonne plus. Deux gestes algébriques,
       vérifiés par Giac, retournent la machine : elle prendra une fréquence et rendra une
       longueur ;
    3. "quinte"    : Giac calcule la longueur pour 165 Hz, avec ses unités. Le joueur pose
       le doigt à cet endroit, et vérifie en pinçant ;
    4. "chez soi"  : un élastique, une boîte, une règle.

  PRÉCAUTION : la consigne ne change pas pendant que le doigt glisse sur la corde.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import Formule from "../../composants/Formule.svelte";
  import ValeurAffichee from "../../composants/ValeurAffichee.svelte";
  import GestesGuides from "../ep5b/GestesGuides.svelte";
  import Monocorde from "./Monocorde.svelte";
  import { jouerNote } from "./son.js";
  import { calculerEnUnite } from "../../lib/giac.js";
  import {
    LONGUEUR_A_VIDE, FREQUENCE_A_VIDE, VITESSE, NOTES_DU_DEFI, DEPART_POUR_L, GESTES_POUR_ISOLER_L, ADMIS_DU_DEFI,
    placerLeChevalet, mesurerLaFrequence, creerLongueur, creerFrequence, creerVitesse, creerFrequenceVoulue, creerLongueurCalculee
  } from "./donnees.js";

  // auContinuer : appelée à la fin de la scène.
  let { auContinuer } = $props();

  // Combien de temps la corde est dessinée en train de vibrer, en millisecondes.
  const DUREE_DE_LA_VIBRATION = 700;
  const OCTAVE = NOTES_DU_DEFI[0];
  const QUINTE = NOTES_DU_DEFI[1];

  let phase = $state("octave");              // "octave", "retourner", "quinte" ou "chez soi"
  let occupe = $state(false);                // Giac est-il en train de calculer ?
  let erreur = $state("");

  // ---- Le manche : le doigt, et la dernière note jouée -----------------------------------------
  let longueur = $state(LONGUEUR_A_VIDE);    // la longueur qui vibre, en centimètres
  let vibre = $state(false);
  // La dernière mesure : { longueur, frequence }, ou null. $state.raw : l'objet est remplacé à chaque mesure.
  let mesure = $state.raw(null);

  // La note demandée dans la phase en cours.
  let demandee = $derived(phase === "quinte" ? QUINTE : OCTAVE);
  let valeurDeLaLongueur = $derived(creerLongueur(longueur));
  // La fréquence n'est affichée que si elle a été mesurée pour la place actuelle du doigt.
  let frequenceMesuree = $derived(mesure !== null && mesure.longueur === longueur ? creerFrequence(mesure.frequence) : null);
  let trouvee = $derived(frequenceMesuree !== null && frequenceMesuree.nombre === demandee.frequence);

  function glisser(centimetres) {
    longueur = placerLeChevalet(centimetres);
  }

  function pincer() {
    const frequence = mesurerLaFrequence(longueur);
    jouerNote(frequence);
    mesure = { longueur: longueur, frequence: frequence };
    vibre = true;
    // setTimeout : « dans tant de millisecondes, fais ceci ».
    setTimeout(() => { vibre = false; }, DUREE_DE_LA_VIBRATION);
  }

  // ---- "retourner" ---------------------------------------------------------------------------
  let gestesFinis = $state(false);

  // ---- "quinte" ------------------------------------------------------------------------------
  // La vitesse sur la corde, trouvée à l'étape de la formule : 143 m/s, à partir de la corde entière.
  const vitesse = creerVitesse(VITESSE, creerLongueur(LONGUEUR_A_VIDE), creerFrequence(FREQUENCE_A_VIDE));
  const frequenceVoulue = creerFrequenceVoulue(QUINTE.frequence);
  let longueurCalculee = $state.raw(null);   // la longueur donnée par la machine retournée

  // Demande à Giac v ÷ (2 × f), avec les unités : résultat en centimètres.
  // « async » : la fonction attend la réponse de Giac sans bloquer l'écran.
  async function calculerLaLongueur() {
    occupe = true;
    erreur = "";
    try {
      const reponse = await calculerEnUnite("(" + VITESSE + "_(m/s))/(2*(" + QUINTE.frequence + "_Hz))", "cm");
      longueurCalculee = creerLongueurCalculee(reponse.nombre, vitesse, frequenceVoulue);
    } catch (e) {
      erreur = "Giac n'a pas répondu : réessaie.";
    }
    occupe = false;
  }

  // Passe à la phase suivante, en remettant le manche à zéro.
  function passerA(suivante) {
    phase = suivante;
    longueur = LONGUEUR_A_VIDE;
    mesure = null;
    erreur = "";
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    {#if phase === "octave"}
      Le manche d'une guitare : la corde entière, 65 cm, sonne à 110 Hz. Ton doigt la raccourcit.
      <strong>Pose ton doigt, puis pince : trouve la place qui donne 220 Hz, {OCTAVE.nom}.</strong>
    {:else if phase === "retourner"}
      Pour la note suivante, plus de tâtonnement. La machine prend une longueur et rend une
      fréquence ; il faudrait l'inverse.
      <strong>Isole L : choisis les gestes qui retournent la machine.</strong>
    {:else if phase === "quinte"}
      La note suivante : 165 Hz, {QUINTE.nom}.
      <strong>Fais calculer la longueur, pose ton doigt à cet endroit, puis pince pour vérifier.</strong>
    {:else}
      <strong>Chez toi : un élastique, une boîte, une règle.</strong>
    {/if}
  </div>

  {#if phase === "octave" || phase === "quinte"}
    <Monocorde {longueur} {vibre} doigt auGlisser={glisser}
               description="Le manche d'une guitare. Le doigt laisse vibrer {String(longueur).replace('.', ',')} centimètres de corde." />
  {/if}

  <div class="ecran-panneau">
    {#if phase === "octave" || phase === "quinte"}
      {#if phase === "quinte"}
        <Formule latex={"L = \\dfrac{v}{2f}"} bloc />
        <div class="valeurs"><ValeurAffichee valeur={vitesse} /><ValeurAffichee valeur={frequenceVoulue} /></div>
        {#if longueurCalculee === null}
          <button class="bouton-principal" disabled={occupe} onclick={calculerLaLongueur}>Calculer L avec Giac</button>
        {:else}
          <div class="valeurs"><ValeurAffichee valeur={longueurCalculee} grande /></div>
        {/if}
      {/if}

      {#if phase === "octave" || longueurCalculee !== null}
        <button class="bouton-principal" onclick={pincer}>Pincer la corde</button>
        <div class="valeurs">
          <ValeurAffichee valeur={valeurDeLaLongueur} />
          {#if frequenceMesuree !== null}<ValeurAffichee valeur={frequenceMesuree} />{/if}
        </div>
        <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
        <p class="ecran-note constat" aria-live="polite">
          {#if mesure === null}Fais glisser ton doigt le long de la corde, puis pince.
          {:else if frequenceMesuree === null}Le doigt a bougé : pince la corde pour entendre la note.
          {:else if trouvee}{demandee.frequence} Hz : c'est la note demandée.
          {:else if frequenceMesuree.nombre < demandee.frequence}Note trop grave : la corde est trop longue. Rapproche ton doigt du bout fixe.
          {:else}Note trop aiguë : la corde est trop courte. Éloigne ton doigt du bout fixe.{/if}
        </p>
      {/if}

      {#if trouvee && phase === "octave"}
        <p class="ecran-encadre">
          32,5 cm : le milieu de la corde. Sur une guitare, c'est la douzième case du manche.
          Moitié de corde, fréquence double.
        </p>
        <Admis phrases={ADMIS_DU_DEFI} />
        <button class="bouton-principal" onclick={() => passerA("retourner")}>La note suivante</button>
      {:else if trouvee && phase === "quinte"}
        <p class="ecran-encadre">
          43,3 cm : les deux tiers de la corde. Tu n'as pas cherché : la machine, retournée,
          t'a donné l'endroit, et la corde a confirmé.
        </p>
        <button class="bouton-principal" onclick={() => passerA("chez soi")}>Et chez toi ?</button>
      {/if}

    {:else if phase === "retourner"}
      <GestesGuides depart={DEPART_POUR_L} etapes={GESTES_POUR_ISOLER_L} auFinir={() => { gestesFinis = true; }} />
      {#if gestesFinis}
        <button class="bouton-principal" onclick={() => passerA("quinte")}>S'en servir pour 165 Hz</button>
      {/if}

    {:else}
      <p class="materiel">Il te faut : un gros élastique, une boîte sans couvercle, une règle plate.</p>
      <ol class="etapes">
        <li>Tends l'élastique autour de la boîte, par-dessus l'ouverture. Pince-le : écoute la note.</li>
        <li>Glisse la règle sous l'élastique, debout sur sa tranche, au milieu de l'ouverture. Elle sert de chevalet.</li>
        <li>Pince une moitié de l'élastique : la note est montée d'une octave.</li>
        <li>Déplace la règle aux deux tiers, puis aux trois quarts : écoute la quinte, puis la quarte.</li>
      </ol>
      <p class="materiel">
        Un élastique n'est pas une corde de guitare : quand on déplace la règle, sa tension
        change un peu, et les notes ne tombent pas tout à fait juste. C'est ce que le jeu
        avait négligé.
      </p>
      <button class="bouton-principal" onclick={auContinuer}>Continuer</button>
    {/if}

    {#if erreur !== ""}<p class="ecran-note" aria-live="polite">{erreur}</p>{/if}
  </div>
</div>

<style>
  .valeurs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  /* min-height : la phrase change de longueur ; on lui réserve deux lignes. */
  .constat { min-height: 2.8em; }
  .materiel { margin: 0; font-size: 15px; }
  .etapes { margin: 0; padding-left: 22px; font-size: 15px; }
  .etapes li { margin-bottom: 6px; }
</style>
