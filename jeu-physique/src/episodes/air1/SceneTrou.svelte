<!--
  ÉTAPE 1 DE L'ÎLE « LE POIDS DE L'AIR » — SCÈNE 2, « LE PETIT TROU »
  ===================================================================
  LIGNE-AIR.md, étape 1 : qui retient la carte ? On refait l'expérience avec un gobelet dont
  le fond est percé d'un trou d'épingle, bouché par un doigt. On lève le doigt : tout tombe.
  L'air est entré par le trou. Il appuie maintenant sur le dessus de l'eau aussi fort que sous
  la carte : les deux poussées s'annulent, et il ne reste que le poids de l'eau.

  CE QUE LA SCÈNE NE DIT PAS : « l'eau est aspirée ». Rien ne tire l'eau vers le haut. Elle
  est poussée par-dessous, par l'air.

  LES PHASES : "pari" (le doigt bouche le trou), "chute" (le doigt est levé, l'eau tombe),
  "fini" (deux boutons montrent les flèches de l'air, avec et sans le doigt).

  LES FLÈCHES : une sous la carte, une au-dessus du trou, de la même taille. Avec le doigt,
  il n'y a que celle du dessous. Sans le doigt, les deux : elles s'annulent.
-->
<script>
  import { onDestroy } from "svelte";
  import Choix from "../../composants/Choix.svelte";
  import Admis from "../../composants/Admis.svelte";
  import Verre from "./Verre.svelte";
  import { REPONSES_DU_TROU, RELECTURE_DU_TROU, ADMIS_DU_TROU } from "./donnees.js";

  let { auContinuer } = $props();

  let phase = $state("pari");
  let pari = $state(null);
  let avance = $state(0);      // la chute : de 0 (le doigt vient de se lever) à 1 (tout est tombé)
  let vue = $state(null);      // dans la phase "fini" : la vue choisie, "avec" ou "sans" le doigt

  const VUES = [
    { id: "avec", texte: "Avec le doigt" },
    { id: "sans", texte: "Sans le doigt" }
  ];

  // La chute dure un peu plus d'une seconde.
  const DUREE_DE_LA_CHUTE = 1.3;
  // La carte descend de 38 points : de l'ouverture du verre jusqu'à la table.
  const HAUTEUR_DE_CHUTE = 38;
  let demande = null;
  let depart = null;
  function image(maintenant) {
    if (depart === null) { depart = maintenant; }
    avance = Math.min(1, (maintenant - depart) / 1000 / DUREE_DE_LA_CHUTE);
    if (avance < 1) {
      demande = requestAnimationFrame(image);
    } else {
      demande = null;
      phase = "fini";
    }
  }
  function leverLeDoigt() {
    phase = "chute";
    depart = null;
    demande = requestAnimationFrame(image);
  }
  onDestroy(() => { if (demande !== null) { cancelAnimationFrame(demande); } });

  // Ce que le dessin montre, selon la phase et la vue choisie.
  //   - la carte tombe vite (elle arrive sur la table au tiers de la chute) ;
  //   - le verre se vide pendant toute la chute.
  let dessin = $derived.by(() => {
    if (phase === "pari") {
      return { doigt: true, niveau: 1, chute: 0, dessous: false, dessus: false, texte: "Un gobelet plein d'eau, retourné sur une carte ; un doigt bouche un petit trou dans son fond ; la carte tient" };
    }
    if (phase === "chute" || vue === null) {
      return { doigt: false, niveau: 1 - avance, chute: HAUTEUR_DE_CHUTE * Math.min(1, avance * 3), dessous: false, dessus: true, texte: "Le doigt est levé : la carte tombe et le gobelet se vide" };
    }
    if (vue.id === "avec") {
      return { doigt: true, niveau: 1, chute: 0, dessous: true, dessus: false, texte: "Avec le doigt sur le trou : une flèche montre l'air qui pousse sous la carte, et rien au-dessus" };
    }
    return { doigt: false, niveau: 1, chute: 0, dessous: true, dessus: true, texte: "À l'instant où le doigt se lève : une flèche montre l'air qui pousse sous la carte, une autre, de la même taille, l'air qui entre par le trou et pousse sur le dessus de l'eau" };
  });
</script>

<div class="ecran">
  <!-- La consigne garde la même hauteur d'un bout à l'autre : le dessin ne saute pas quand
       le texte raccourcit. Pendant la chute, on laisse la question affichée. -->
  <div class="ecran-consigne haute">
    {#if phase !== "fini"}
      Même expérience avec un gobelet. Son fond est percé d'un tout petit trou, gros comme une
      tête d'épingle. Un doigt le bouche : la carte tient, comme avant. Et si on lève le doigt ?
    {:else}
      Tout est tombé. Regarde les flèches bleues : elles montrent où l'air appuie sur l'eau et
      sur la carte.
    {/if}
  </div>

  <Verre description={dessin.texte} angle={180} trou doigt={dessin.doigt} niveau={dessin.niveau} chute={dessin.chute}
         flecheDessous={dessin.dessous} flecheDessus={dessin.dessus} />

  <div class="ecran-panneau">
    {#if phase === "pari"}
      <Choix reponses={REPONSES_DU_TROU} choisie={pari} bloque={pari !== null} enColonne auChoisir={(r) => { pari = r; }} />
      {#if pari !== null}<button class="bouton-principal" onclick={leverLeDoigt}>Lever le doigt</button>{/if}
    {:else if phase === "fini"}
      <Choix reponses={VUES} choisie={vue} auChoisir={(r) => { vue = r; }} />
      {#if vue === null}
        <p class="ecran-encadre">{RELECTURE_DU_TROU[pari.id]}</p>
      {:else if vue.id === "avec"}
        <p class="ecran-encadre">Avec le doigt, l'air ne peut appuyer que par-dessous, sur la carte. Le gobelet l'empêche d'appuyer sur le dessus de l'eau. L'air pousse la carte vers le haut : elle tient.</p>
      {:else}
        <p class="ecran-encadre">Sans le doigt, l'air entre par le trou. Il appuie sur le dessus de l'eau aussi fort que sous la carte. Les deux poussées s'annulent : il ne reste que le poids de l'eau, et tout tombe.</p>
      {/if}
      {#if vue !== null}
        <p class="ecran-note">C'est donc l'air qui retenait la carte. Il appuie partout où il touche, dans tous les sens.</p>
        <Admis phrases={ADMIS_DU_TROU} />
        <button class="bouton-principal" onclick={() => auContinuer()}>L'air pousse fort comment ?</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  /* Cinq lignes de texte sur un téléphone : la place de la consigne la plus longue. */
  .haute { min-height: calc(7em + 22px); }
</style>
