<!--
  ATELIER DES FORMULES — LA PAILLASSE DES GANTS (étape 4, seconde moitié)
  =======================================================================
  ZONE-CHIMIODEX.md, section 3.3 : « Faux : rien n'est perdu. Sur écran, la paillasse
  s'ouvre et le joueur accroche les boules jusqu'à ce qu'il ne reste plus de trou. »

  CE QUE FAIT LE JOUEUR. Les atomes du défi sont des boules. Autour de chaque boule, ses
  GANTS LIBRES : des points dorés au bout d'un petit bras.
    - il TOUCHE UNE BOULE, PUIS UNE AUTRE : elles se serrent la main. Chacune y laisse un
      gant, et les deux gants restent visibles, serrés, au milieu du trait ;
    - les deux mêmes boules peuvent recommencer : liaison double, puis triple ;
    - il TOUCHE UN TRAIT pour lâcher une main ;
    - « Tout décrocher » remet les boules comme au début.
  Quand plus aucun gant n'est libre et que toutes les boules se tiennent, c'est une
  molécule : il retourne écrire sa formule. La paillasse ne donne NI LE NOM NI LA FORMULE :
  elle montre, le joueur conclut. S'il reste un gant en l'air sans personne à qui le
  donner, elle le dit aussi : c'est ainsi qu'on comprend le piège « H + O ».

  QUI FAIT QUOI :
    - src/lib/paillasse-gants.js  les règles (serrer, lâcher, faire le point) et la place
                                  de chaque boule ; aucun dessin ;
    - phrases.js                  les mots ;
    - ce fichier                  le dessin, et les doigts du joueur.

  UN DESSIN SVG, SANS BIBLIOTHÈQUE. Comme la molécule en 3D des cartes, la paillasse est
  dessinée par le navigateur lui-même : des ronds, des traits, des lettres.

  bind:etat : l'état de la paillasse appartient à l'atelier (EpisodeLabo.svelte), qui le
  garde tant que le joueur reste sur le même défi. Refermer puis rouvrir la paillasse ne
  défait donc rien.
-->
<script>
  import { Tween } from "svelte/motion";
  import { cubicOut } from "svelte/easing";
  import { ELEMENTS } from "../../lib/paillasse.js";
  import {
    serrer, lacher, toutLacher, gantsLibres, faireLePoint, disposer, rayonDe, auBoutDuBras,
    dessinDeLaLiaison, LARGEUR, HAUTEUR, TIGE_DU_GANT, RAYON_DU_GANT, RAYON_DU_GANT_SERRE
  } from "../../lib/paillasse-gants.js";
  import {
    etiquetteDeLAtome, etiquetteDeLaLiaison, descriptionDeLaPaillasse, phraseDeLaPaillasse, refusDeLaPaillasse
  } from "./phrases.js";

  let {
    etat = $bindable(),      // l'état de la paillasse (src/lib/paillasse-gants.js)
    auFermer = () => {}      // appelée quand le joueur retourne à sa formule
  } = $props();

  const ENCRE = "#141210";   // le trait des cartes du Chimiodex
  const DORE = "#f2b705";    // les gants, comme sous les jetons de la table

  // La boule touchée en premier : elle attend sa partenaire. null : aucune.
  let choisi = $state(null);
  // Le dernier geste refusé : { refus, atome } (voir serrer), ou null.
  let refuse = $state(null);

  // $derived : recalculés tout seuls à chaque nouvel état.
  let dessin = $derived(disposer(etat));
  let point = $derived(faireLePoint(etat));
  let phrase = $derived(phraseDeLaPaillasse(point));

  const elementDe = (id) => etat.atomes.find((atome) => atome.id === id).element;
  const nomDe = (id) => ELEMENTS[elementDe(id)].nom;

  /*
    LES BOULES GLISSENT. Quand deux atomes se serrent la main, la disposition change d'un
    coup (voir disposer). Tween fait le chemin en douceur : « places.current » va de
    l'ancienne place de chaque boule à la nouvelle, en un tiers de seconde. Les traits et
    les gants sont dessinés d'après ces places-là : ils suivent.
    Si le joueur a demandé moins d'animations (prefers-reduced-motion), la durée est zéro.
  */
  const sansGlisser = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reglage = { duration: sansGlisser ? 0 : 340, easing: cubicOut };
  const places = Tween.of(() => dessin.places, reglage);
  // Le cadre aussi change en douceur, les rares fois où il doit grandir (voir disposer).
  const cadre = Tween.of(() => dessin.cadre, reglage);

  // Quand le joueur est coincé, les gants libres sont cerclés : ce sont eux, « les gants
  // qui restent en l'air ».
  let coince = $derived(point.verdict === "coince");

  // ---- Les gestes ---------------------------------------------------------------------------

  function toucherLAtome(id) {
    refuse = null;
    if (choisi === id) {                    // la retoucher la repose
      choisi = null;
      return;
    }
    if (gantsLibres(etat, id) < 1) {        // elle n'a plus de gant à donner
      refuse = { refus: "plus-de-gant", atome: id };
      return;
    }
    if (choisi === null) {                  // la première des deux
      choisi = id;
      return;
    }
    const essai = serrer(etat, choisi, id);
    if (essai.refus !== null) {
      refuse = essai;
      return;
    }
    etat = essai.etat;
    choisi = null;
  }

  function toucherLaLiaison(id) {
    etat = lacher(etat, id);
    choisi = null;
    refuse = null;
  }

  function toutDecrocher() {
    etat = toutLacher(etat);
    choisi = null;
    refuse = null;
  }

  // Au clavier : « Entrée » ou « Espace » sur une boule ou un trait fait comme le doigt.
  function auClavier(evenement, geste) {
    if (evenement.key === "Enter" || evenement.key === " ") {
      evenement.preventDefault();
      geste();
    }
  }
</script>

<section class="paillasse" aria-label="La paillasse">
  <p class="ecran-consigne">
    <strong>La paillasse.</strong> Touche un atome, puis un autre : ils se serrent la main.
    Le but : plus aucun gant libre.
  </p>

  <!-- viewBox : la taille du dessin dans ses propres unités ; l'écran l'ajuste à sa largeur. -->
  <svg class="plan" class:gagne={point.verdict === "molecule"} viewBox={"0 0 " + cadre.current.largeur + " " + cadre.current.hauteur}
    style:aspect-ratio={LARGEUR + " / " + HAUTEUR} role="group" aria-label={descriptionDeLaPaillasse(etat.atomes.length, point)}>

    <!-- 1. Les liaisons, dessous : les boules passent par-dessus leurs bouts. -->
    {#each etat.liaisons as liaison (liaison.id)}
      {@const d = dessinDeLaLiaison(places.current[liaison.a], places.current[liaison.b], liaison.ordre)}
      <g class="liaison" role="button" tabindex="0"
        aria-label={etiquetteDeLaLiaison(nomDe(liaison.a), nomDe(liaison.b), liaison.ordre)}
        onclick={() => toucherLaLiaison(liaison.id)} onkeydown={(e) => auClavier(e, () => toucherLaLiaison(liaison.id))}>
        <!-- Un gros trait invisible : la place du doigt. -->
        <line class="doigt" x1={places.current[liaison.a].x} y1={places.current[liaison.a].y}
          x2={places.current[liaison.b].x} y2={places.current[liaison.b].y} />
        {#each d.traits as trait, i (i)}
          <line class="trait" x1={trait.x1} y1={trait.y1} x2={trait.x2} y2={trait.y2} stroke={ENCRE} />
        {/each}
        {#each d.gants as gant, i (i)}
          <circle class="gant-serre" cx={gant.x} cy={gant.y} r={RAYON_DU_GANT_SERRE} fill={DORE} stroke={ENCRE} />
        {/each}
      </g>
    {/each}

    <!-- 2. Les gants libres : un petit bras, un point doré au bout. -->
    {#each dessin.gants as gant, i (i)}
      {@const centre = places.current[gant.atome]}
      {@const bout = auBoutDuBras(centre, gant.angle, rayonDe(elementDe(gant.atome)) + TIGE_DU_GANT)}
      <g class="gant-libre" class:en-l-air={coince} aria-hidden="true">
        <line x1={centre.x} y1={centre.y} x2={bout.x} y2={bout.y} stroke={ENCRE} stroke-width="3" />
        <circle class="cerne" cx={bout.x} cy={bout.y} r={RAYON_DU_GANT + 4.5} />
        <circle cx={bout.x} cy={bout.y} r={RAYON_DU_GANT} fill={DORE} stroke={ENCRE} stroke-width="1.8" />
      </g>
    {/each}

    <!-- 3. Les boules. -->
    {#each etat.atomes as atome (atome.id)}
      {@const centre = places.current[atome.id]}
      {@const rayon = rayonDe(atome.element)}
      <g class="atome" class:choisi={choisi === atome.id} role="button" tabindex="0"
        aria-pressed={choisi === atome.id}
        aria-label={etiquetteDeLAtome(ELEMENTS[atome.element].nom, gantsLibres(etat, atome.id))}
        onclick={() => toucherLAtome(atome.id)} onkeydown={(e) => auClavier(e, () => toucherLAtome(atome.id))}>
        <!-- Un rond invisible, un peu plus grand que la boule : la place du doigt. -->
        <circle class="doigt" cx={centre.x} cy={centre.y} r={rayon + 5} />
        <circle class="halo" cx={centre.x} cy={centre.y} r={rayon + 5} />
        <circle class="boule" cx={centre.x} cy={centre.y} r={rayon} fill={ELEMENTS[atome.element].couleur} stroke={ENCRE} />
        <text x={centre.x} y={centre.y} fill={atome.element === "H" ? ENCRE : "#ffffff"} font-size={rayon > 18 ? 20 : 17}>{atome.element}</text>
      </g>
    {/each}
  </svg>

  <!-- aria-live : un lecteur d'écran lit ce qui change après chaque geste. -->
  <div class="point" class:gagne={phrase.ton === "gagne"} class:bloque={phrase.ton === "bloque"} aria-live="polite">
    {#if refuse !== null}
      <!-- Un geste refusé : sa raison, puis seulement où on en est. Le conseil habituel
           attendra le geste suivant : le panneau ne doit pas pousser les boutons hors de l'écran. -->
      <p class="refus">{refusDeLaPaillasse(refuse.refus, refuse.atome === null ? "" : nomDe(refuse.atome))}</p>
      <p>{phrase.lignes[0]}</p>
    {:else}
      {#each phrase.lignes as ligne, i (i)}
        <p>{ligne}</p>
      {/each}
    {/if}
  </div>

  <p class="astuce">
    Deux atomes peuvent se serrer la main deux ou trois fois. Toucher une liaison lâche une main.
  </p>

  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={auFermer}>
      {point.verdict === "molecule" ? "Écrire sa formule" : "Revenir à ma formule"}
    </button>
    <button class="bouton-secondaire" onclick={toutDecrocher} disabled={etat.liaisons.length === 0}>Tout décrocher</button>
  </div>
</section>

<style>
  .paillasse {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .paillasse :global(.ecran-consigne) {
    margin: 0;
  }

  /* Le plan de travail : le même tapis clair que la table de l'atelier. */
  .plan {
    display: block;
    width: 100%;
    /* Jamais plus haut que la moitié de l'écran : les phrases et les boutons doivent tenir dessous. */
    max-height: 50vh;
    max-height: 50dvh;
    /* Ses proportions (aspect-ratio) sont données plus haut, d'après LARGEUR et HAUTEUR. */
    border: 1px solid var(--trait);
    border-radius: 12px;
    background: #eef1e6;
    /* Pas de sélection de texte ni de zoom au double toucher pendant qu'on accroche. */
    touch-action: manipulation;
    user-select: none;
    -webkit-user-select: none;
  }

  .plan.gagne {
    border: 2px solid #7a5a00;
    background: #fdf6dc;
  }

  .atome, .liaison {
    cursor: pointer;
    outline: none;
  }

  /* Les ronds et traits « doigt » ne se voient pas, mais ils reçoivent le toucher. */
  .doigt {
    fill: transparent;
    stroke: transparent;
  }

  line.doigt {
    stroke-width: 32;
  }

  .trait {
    stroke-width: 4;
    stroke-linecap: round;
  }

  .gant-serre {
    stroke-width: 1.4;
  }

  /* Le cercle autour d'un gant libre : invisible, sauf quand le joueur est coincé. */
  .cerne {
    fill: none;
    stroke: transparent;
    stroke-width: 2.5;
  }

  .gant-libre.en-l-air .cerne {
    stroke: var(--repere);
    stroke-dasharray: 4 3;
  }

  .boule {
    stroke-width: 2.5;
  }

  .atome text {
    font-weight: 700;
    text-anchor: middle;
    dominant-baseline: central;
    pointer-events: none;
  }

  /* L'anneau autour de la boule choisie, et autour de celle où est le curseur du clavier. */
  .halo {
    fill: none;
    stroke: transparent;
    stroke-width: 4;
  }

  .atome.choisi .halo {
    stroke: var(--action);
  }

  .atome:focus-visible .halo {
    stroke: var(--action);
    stroke-dasharray: 5 4;
  }

  .liaison:focus-visible .trait {
    stroke: var(--action);
  }

  /* Ce que dit la paillasse. La hauteur est réservée pour le message le plus long : les
     boutons du dessous ne sautent pas à chaque geste. */
  .point {
    min-height: 124px;
    padding: 8px 12px;
    border: 1px solid var(--trait);
    border-left: 5px solid var(--trait);
    border-radius: 10px;
    background: var(--carte);
    font-size: 14px;
  }

  .point p {
    margin: 0 0 4px 0;
  }

  .point.gagne {
    border-left-color: #f2b705;
    font-weight: 600;
  }

  .point.bloque {
    border-left-color: var(--admise);
  }

  .refus {
    color: var(--repere);
  }

  .astuce {
    margin: 0;
    padding: 0 2px;
    font-size: 13px;
    color: var(--encre-douce);
  }
</style>
