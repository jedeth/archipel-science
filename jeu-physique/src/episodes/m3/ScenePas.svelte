<!--
  ÉPISODE M3 — ÉTAPE 6 : « LES PAS DE LA PREUVE »
  ===============================================
  LIGNE-MESURE.md, 5.1, étape 6 : « chaque geste reçoit sa justification sous forme de tuile
  ("même base, même hauteur", "deux côtés et l'angle compris"). Un pas sans tuile reste
  rouge : la preuve n'est pas finie. C'est la conséquence montrée. »

  Dans les autres épisodes, cette étape s'appelle « les flèches ». Ici, les flèches sont des
  raisons : le joueur a VU l'aire rester la même pendant chaque geste ; il doit maintenant
  dire POURQUOI. La troisième tuile, « ça se voit sur le dessin », est le piège de l'épisode :
  le cercle aux 31 régions a montré ce que vaut « ça se voit ».

  Les pas se justifient dans l'ordre. Tant qu'un pas n'a pas sa raison, il reste rouge, et
  les suivants aussi.

  Le mot « démonstration » n'est pas écrit ici : il attend la trouvaille.
-->
<script>
  import Admis from "../../composants/Admis.svelte";
  import FigureEuclide from "./FigureEuclide.svelte";
  import { figure, piece } from "../../lib/euclide.js";
  import {
    TRIANGLE_DE_LA_PREUVE, PAS_DE_LA_PREUVE, TUILES_DE_RAISON, REPONSE_A_CA_SE_VOIT, ADMIS_DE_LA_PREUVE
  } from "./donnees.js";

  // auContinuer : appelée à la fin de la scène.
  let { auContinuer } = $props();

  // La figure du rappel : le triangle des trois gestes, toujours le même ici.
  const F = figure(TRIANGLE_DE_LA_PREUVE.gauche, TRIANGLE_DE_LA_PREUVE.droite);

  // Combien de pas ont reçu leur raison. Les pas se font dans l'ordre : 0, puis 1, puis 2, puis 3.
  let justifies = $state(0);
  // Ce que le jeu répond à la dernière tuile refusée (vide s'il n'y en a pas).
  let remarque = $state("");

  let fini = $derived(justifies === PAS_DE_LA_PREUVE.length);

  // Le joueur pose une tuile sur le pas en cours.
  function poser(tuile) {
    const pas = PAS_DE_LA_PREUVE[justifies];
    if (tuile.id === pas.raison) {
      // La bonne raison : le pas devient vert, et le suivant s'ouvre.
      justifies = justifies + 1;
      remarque = "";
    } else if (tuile.id === "vu") {
      remarque = REPONSE_A_CA_SE_VOIT;
    } else {
      remarque = pas.autre;
    }
  }

  // Le texte de la tuile qui justifie un pas, pour l'écrire sur le pas une fois vert.
  function raisonDe(pas) {
    return TUILES_DE_RAISON.find((tuile) => tuile.id === pas.raison).texte;
  }
</script>

<div class="ecran">
  <div class="ecran-consigne">
    Pendant chaque geste, tu as vu l'aire rester la même. Mais voir ne suffit pas : le cercle
    te l'a appris. <strong>Donne à chaque pas sa raison. Un pas sans raison reste rouge.</strong>
  </div>

  <div class="les-pas">
    {#each PAS_DE_LA_PREUVE as pas, numero (pas.geste)}
      <!-- class:prouve ajoute la classe « prouve » quand le pas a reçu sa raison. -->
      <div class="pas" class:prouve={numero < justifies} class:ouvert={numero === justifies}>
        <p class="titre">
          Pas {numero + 1}
          <span class="etat">{numero < justifies ? "a sa raison" : "sans raison"}</span>
        </p>
        <p class="phrase">{pas.phrase}</p>

        {#if numero === justifies}
          <!-- Le pas en cours : un rappel du geste, et les trois tuiles. -->
          <FigureEuclide
            f={F}
            petite
            pieces={[{ cote: "gauche", points: piece(F, "gauche", pas.geste, 1) }]}
            fantomes={[piece(F, "gauche", pas.geste, 0)]}
            description="Rappel du geste {pas.geste} : en pointillés, la pièce avant le geste ; en bleu, la pièce après."
          />
          <p class="demande">Pourquoi ? Pose la bonne raison sur ce pas.</p>
          <div class="tuiles">
            {#each TUILES_DE_RAISON as tuile (tuile.id)}
              <button class="tuile" onclick={() => poser(tuile)}>{tuile.texte}</button>
            {/each}
          </div>
          {#if remarque !== ""}
            <!-- aria-live : un lecteur d'écran annonce ce texte quand il change. -->
            <p class="ecran-encadre detour" aria-live="polite">{remarque}</p>
          {/if}
        {:else if numero < justifies}
          <!-- Un pas justifié : sa raison, et pourquoi elle s'applique. -->
          <p class="raison">{raisonDe(pas)}</p>
          <p class="explication">{pas.explication}</p>
        {/if}
      </div>
    {/each}
  </div>

  {#if fini}
    <div class="ecran-panneau">
      <p class="ecran-encadre" aria-live="polite">
        Chaque pas a sa raison : la preuve est finie. Le résultat n'est plus seulement vu sur
        quelques triangles. Il est sûr pour tous, parce qu'aucune raison ne dépend des
        longueurs des côtés.
      </p>
      <Admis phrases={ADMIS_DE_LA_PREUVE} titre="Ce que la preuve admet" />
      <button class="bouton-principal" onclick={auContinuer}>La même chose avec des lettres</button>
    </div>
  {/if}
</div>

<style>
  .les-pas { display: grid; gap: 10px; padding: 0 12px; }

  /* Un pas : rouge tant qu'il n'a pas sa raison, vert ensuite. */
  .pas { padding: 10px 12px; border: 2px solid var(--repere); border-radius: 12px; background: #fff5f5; }
  .pas.prouve { border-color: var(--lue); background: #f1faf5; }
  .pas p { margin: 0 0 6px 0; }
  .titre { display: flex; justify-content: space-between; font-weight: 700; font-size: 14px; color: var(--repere); }
  .pas.prouve .titre { color: var(--lue); }
  .etat { font-weight: 600; }
  .phrase { font-size: 15px; }
  /* Les pas qui attendent leur tour sont un peu effacés. */
  .pas:not(.prouve):not(.ouvert) .phrase { color: var(--encre-douce); }
  .demande { margin-top: 6px !important; font-weight: 600; font-size: 14px; }

  /* Les tuiles : trois gros boutons l'un sous l'autre. */
  .tuiles { display: grid; gap: 8px; margin-bottom: 8px; }
  .tuile { min-height: 48px; padding: 8px 10px; border: 2px solid var(--action); border-radius: 10px; background: #ffffff; font-size: 15px; font-weight: 600; color: var(--action); cursor: pointer; }

  .raison { display: inline-block; padding: 4px 10px; border-radius: 8px; background: var(--lue); color: #ffffff; font-size: 14px; font-weight: 600; }
  .explication { font-size: 14px; }
  .detour { border-left: 5px solid #d97706; background: #fff6e5; }
</style>
