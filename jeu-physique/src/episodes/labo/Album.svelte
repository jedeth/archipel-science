<!--
  LE CHIMIODEX : L'ALBUM DE LA COLLECTION (zone Chimiodex, étape 3)
  ================================================================
  ZONE-CHIMIODEX.md, section 3.1 : « la liste de toutes les cartes du jeu, celles qu'il a
  gagnées à l'endroit, les autres face cachée ».

      <Album collection={["hydrogene-0", "mol-h2", …]} auFermer={…} />

  L'album s'ouvre de deux endroits : le bouton « Chimiodex » de l'atelier, et celui de la
  carte du jeu, près de l'île « Le laboratoire » (26 novembre 2026).

  CE QUE VOIT LE JOUEUR. Les 49 cartes, rangées en cinq familles. Une carte gagnée est une
  tuile à sa couleur : on la touche, la vraie carte s'ouvre en grand et se retourne. Une
  carte qui reste à gagner est une tuile en pointillés avec un « ? » : elle dit quelle
  SORTE de carte manque (« oxygène · niveau 1 »), jamais son nom.

  Ce que montre chaque tuile est préparé par albumDe() (src/lib/chimiodex-cartes.js) :
  ce fichier ne fait que le poser à l'écran, et retenir quelle carte est ouverte.
-->
<script>
  import "../../polices/polices-chimiodex.css";
  import CarteChimiodex from "../../composants/CarteChimiodex.svelte";
  import { CARTE_PAR_ID } from "../../lib/chimiodex.js";
  import { albumDe, morceauxDeFormule } from "../../lib/chimiodex-cartes.js";

  let {
    collection,           // les identifiants des cartes que le joueur possède
    revue = false,        // true : la revue de toutes les cartes (raccourci de développement)
    auFermer = null,      // la fonction à appeler pour quitter l'album ; null : pas de bouton
    motDeRetour = "Revenir à l'atelier"   // ce qui est écrit sur ce bouton
  } = $props();

  let album = $derived(albumDe(collection));

  // La carte ouverte en grand (son identifiant), ou null quand on regarde l'album.
  let ouverte = $state(null);

  function ouvrir(id) {
    ouverte = id;
    window.scrollTo(0, 0);
  }

  // Quand on referme une carte, le curseur du clavier revient sur sa tuile : on ne perd
  // pas sa place dans l'album.
  function refermer() {
    const id = ouverte;
    ouverte = null;
    // queueMicrotask : attendre que l'album soit redessiné avant d'y chercher la tuile.
    queueMicrotask(() => document.getElementById("tuile-" + id)?.focus());
  }
</script>

{#if ouverte !== null}
  <!-- ---- Une carte, en grand ---- -->
  <div class="grande-carte">
    {#key ouverte}
      <CarteChimiodex carte={CARTE_PAR_ID[ouverte]} />
    {/key}
  </div>
  <div class="ecran-panneau">
    <button class="bouton-principal" onclick={refermer}>Retour à l'album</button>
  </div>
{:else}
  <!-- ---- L'album ---- -->
  <div class="titre-album">
    <h2 class="bd">Ton Chimiodex</h2>
    <p class="compte"><strong>{album.gagnees}</strong> / {album.total} cartes</p>
  </div>
  <p class="note">
    {#if revue}
      Revue des cartes : elles sont toutes montrées, et rien n'est enregistré.
    {:else}
      Touche une carte gagnée pour l'ouvrir et la retourner. Un « ? » est une carte qui reste à gagner.
    {/if}
  </p>

  {#each album.familles as famille (famille.id)}
    <section class="famille" aria-labelledby={"famille-" + famille.id}>
      <div class="famille-titre">
        <h3 id={"famille-" + famille.id}>{famille.titre}</h3>
        <span class="famille-compte">{famille.gagnees} / {famille.total}</span>
      </div>
      <p class="famille-note">{famille.note}</p>
      <ul class="tuiles" class:par-quatre={famille.id === "lignees"}>
        {#each famille.tuiles as tuile (tuile.id)}
          <li>
            {#if tuile.connue}
              <button class="tuile connue" id={"tuile-" + tuile.id} style:--tuile={tuile.couleur}
                aria-label={"Ouvrir la carte " + tuile.nom} onclick={() => ouvrir(tuile.id)}>
                <span class="grand bd" class:long={tuile.long}>{#each morceauxDeFormule(tuile.grand) as m, i (i)}{#if m.indice}<sub>{m.texte}</sub>{:else}{m.texte}{/if}{/each}</span>
                <span class="petit">{tuile.petit}</span>
              </button>
            {:else}
              <div class="tuile inconnue">
                <span class="grand bd" aria-hidden="true">?</span>
                <span class="petit"><span class="pour-lecteur">Carte à gagner : </span>{#each tuile.indice.split(" · ") as morceau, i (i)}{#if i > 0}<br />{/if}{morceau}{/each}</span>
              </div>
            {/if}
          </li>
        {/each}
      </ul>
    </section>
  {/each}

  {#if !revue}
    <p class="note">
      Dans l'atelier, tu gagnes les molécules et les réactions. Les cartes de niveau, les
      évolutions et les catalyseurs se gagneront dans la suite du jeu.
    </p>
  {/if}
  {#if auFermer !== null}
    <div class="ecran-panneau">
      <button class="bouton-principal" onclick={auFermer}>{motDeRetour}</button>
    </div>
  {/if}
{/if}

<style>
  .bd {
    font-family: "Bangers", Impact, sans-serif;
    font-weight: 400;
    letter-spacing: 0.04em;
    line-height: 1;
  }
  /* Un indice de formule : un chiffre ordinaire, plus petit et abaissé (comme sur les cartes). */
  .bd sub {
    font-size: 0.62em;
    vertical-align: baseline;
    position: relative;
    top: 0.22em;
    line-height: 0;
  }

  .titre-album {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
    padding: 0 2px;
  }
  h2 {
    margin: 0;
    font-size: 30px;
    color: #6a4c93;               /* le violet des cartes de molécule */
  }
  .compte {
    margin: 0;
    font-size: 15px;
    color: var(--encre-douce);
  }
  .compte strong {
    font-size: 19px;
    color: var(--encre);
  }

  .note {
    margin: 0;
    padding: 0 2px;
    font-size: 13px;
    color: var(--encre-douce);
  }

  .famille {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin-top: 6px;
  }
  .famille-titre {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
    padding: 0 2px;
  }
  h3 {
    margin: 0;
    font-size: 16px;
  }
  .famille-compte {
    font-size: 13px;
    font-weight: 700;
    color: var(--encre-douce);
    font-variant-numeric: tabular-nums;
  }
  .famille-note {
    margin: 0;
    padding: 0 2px;
    font-size: 12px;
    color: var(--encre-douce);
  }

  /* Les tuiles : autant par rangée que la largeur le permet. */
  .tuiles {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(78px, 1fr));
    gap: 6px;
    margin: 2px 0 0 0;
    padding: 0;
    list-style: none;
  }
  /* Les lignées : quatre par rangée, une rangée par élément, de la base à la légendaire. */
  .tuiles.par-quatre {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }

  .tuile {
    width: 100%;
    height: 96px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    padding: 4px 4px 9px 4px;
    border-radius: 10px;
    background: var(--carte);
    text-align: center;
    overflow: hidden;
  }
  /*
    Une carte gagnée : un trait et un liseré à la couleur de la carte.
    color-mix assombrit un peu le trait : la carte de l'hydrogène est presque blanche,
    son contour ne se verrait pas.
  */
  .connue {
    border: 2.5px solid color-mix(in srgb, var(--tuile) 72%, #141210);
    box-shadow: inset 0 -7px 0 var(--tuile);
    color: var(--encre);
    cursor: pointer;
  }
  .connue:focus-visible {
    outline: 3px solid var(--action);
    outline-offset: 2px;
  }
  .inconnue {
    border: 2.5px dashed var(--trait);
    background: transparent;
    color: var(--encre-douce);
  }

  .grand {
    font-size: 24px;
  }
  /* Un mot entier (« MISSION MARS », « CHALEUR ») : plus petit, sur deux lignes s'il le faut. */
  .grand.long {
    font-size: 15px;
    line-height: 1.05;
    overflow-wrap: anywhere;
  }
  .inconnue .grand {
    font-size: 28px;
    opacity: 0.55;
  }
  .petit {
    font-size: 10.5px;
    line-height: 1.15;
  }

  /* Un texte pour les lecteurs d'écran seulement : présent dans la page, invisible à l'œil. */
  .pour-lecteur {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  /*
    Une carte ouverte en grand : toute la largeur, sauf si l'écran n'est pas assez haut.
    100dvh est la hauteur visible de l'écran ; on en retire la place de l'en-tête et des
    boutons, et on divise par 1,4 (une carte est 1,4 fois plus haute que large).
  */
  .grande-carte {
    width: min(100%, max(240px, calc((100vh - 200px) / 1.4)));
    width: min(100%, max(240px, calc((100dvh - 200px) / 1.4)));
    margin: 0 auto;
  }
</style>
