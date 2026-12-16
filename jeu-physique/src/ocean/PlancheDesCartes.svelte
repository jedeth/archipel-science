<!--
  LA PLANCHE DES CARTES
  =====================
  Toutes les cartes de l'océan, de face, le recto à côté du verso, rangées par archipel
  puis par île. C'est une planche de RELECTURE, pour les adultes : on y vérifie d'un coup
  d'œil qu'un dessin est juste, qu'une règle tient dans son verso, qu'une phrase fait
  sourire. Aucun bouton du jeu n'y mène : on y vient par l'adresse, en ajoutant
  « #ocean-cartes » à la fin. Depuis le 15 décembre 2026, la page du parent de l'appli
  (olympiade/prive/parent.html, section « Les cartes du jeu ») porte un lien vers cette adresse.

      <PlancheDesCartes {figures} />

  DEUX MOULES (16 décembre 2026, MOULE-DE-LA-BRIQUE.md § 10). Une carte dont la source dit
  « moule: "brique" » est montrée au nouveau moule (Brique.svelte) ; les autres ne bougent
  pas. Et les briques ont, en tête de la planche, leurs FEUILLES À IMPRIMER : format A6,
  quatre par feuille A4, une page de rectos puis une page de versos EN MIROIR (les deux
  colonnes échangées), pour que chaque verso tombe au dos de son recto quand on retourne la
  feuille par son grand côté. À l'impression (Ctrl + P), seules ces feuilles sortent.
-->
<script>
  import CarteDeLOcean from "../composants/CarteDeLOcean.svelte";
  import Brique from "../composants/Brique.svelte";
  import { CARTES } from "./cartes.js";
  import { estUneBrique, feuillesA6 } from "./brique.js";
  import { ARCHIPELS } from "./catalogue.js";
  import { ILE, cartesDeLIle, formeDeLaCarte, compter, NOMBRE_DE_CARTES } from "./ocean.js";

  let {
    figures    // les dessins des cartes (FIGURES de figures.js), ou null s'ils chargent encore
  } = $props();

  // Les archipels qui ont des cartes, chacun avec ses îles qui en ont.
  const planche = ARCHIPELS.map((archipel) => ({
    archipel,
    iles: archipel.iles.map((cle) => ({ ile: ILE[cle], cartes: cartesDeLIle(cle) })).filter((groupe) => groupe.cartes.length > 0),
  })).filter((rang) => rang.iles.length > 0);

  // Les cartes au moule de la brique, rangées en feuilles A4 de quatre (voir feuillesA6).
  const briques = CARTES.filter(estUneBrique);
  const feuilles = feuillesA6(briques);
</script>

<div class="planche">
  <h2 class="bd">Toutes les cartes</h2>
  <p class="chapeau">
    Planche de relecture : les {NOMBRE_DE_CARTES} cartes de l'océan, du primaire au lycée, le recto à gauche, le verso à droite.
  </p>

  {#if feuilles.length > 0}
    <section class="a-imprimer" data-planche="briques">
      <h3 class="bd" style="--k: #1f1d1a;">Les briques à imprimer</h3>
      <p class="chapeau ecran">
        {compter(briques.length, "brique")} au nouveau moule, format A6 (105 × 148 mm), quatre par feuille A4 :
        la page des rectos, puis celle des versos, en miroir. Imprimer en recto verso, retournement sur le grand côté.
      </p>
      {#each feuilles as feuille, rang (rang)}
        {#each [["rectos", false], ["versos", true]] as [face, retournee] (face)}
          <div class="feuille" data-face={face}>
            {#each feuille[face] as carte, place (place)}
              <div class="case-a6" data-etape={carte?.etape ?? ""}>
                {#if carte}<Brique {carte} figure={figures?.[carte.etape] ?? null} {retournee} />{/if}
              </div>
            {/each}
          </div>
          <p class="legende ecran">feuille {rang + 1}, les {face}</p>
        {/each}
      {/each}
    </section>
  {/if}

  {#each planche as { archipel, iles } (archipel.cle)}
    <section class="archipel">
      <h3 class="bd" style="--k: {archipel.couleur};">{archipel.nom}</h3>
      {#each iles as { ile, cartes } (ile.cle)}
        <!-- content-visibility (voir le style) : le navigateur ne dessine une île que
             lorsqu'elle approche de l'écran. Deux cent douze faces d'un coup, c'est lourd. -->
        <div class="ile">
          <h4>{ile.nom} <span class="compte">{compter(cartes.length, "carte")}</span></h4>
          <ul>
            {#each cartes as carte (carte.etape)}
              <li data-etape={carte.etape}>
                <div class="paire">
                  {#if estUneBrique(carte)}
                    <Brique {carte} figure={figures?.[carte.etape] ?? null} />
                    <Brique {carte} retournee />
                  {:else}
                    <CarteDeLOcean {carte} figure={figures?.[carte.etape] ?? null} />
                    <CarteDeLOcean {carte} retournee />
                  {/if}
                </div>
                <p class="legende">étape {carte.numero} · {formeDeLaCarte(carte).nom}</p>
              </li>
            {/each}
          </ul>
        </div>
      {/each}
    </section>
  {/each}
</div>

<style>
  .planche {
    display: flex;
    flex-direction: column;
    gap: 22px;
    padding: 18px 16px 24px 16px;
    border-radius: 22px;
    border: 3px solid #141210;
    background: var(--fond);
  }
  .bd {
    font-family: "Bangers", Impact, sans-serif;
    font-weight: 400;
    letter-spacing: 1px;
  }
  h2 {
    margin: 0;
    font-size: 34px;
    line-height: 1;
  }
  .chapeau {
    margin: -12px 0 0 0;
    color: var(--encre-douce);
  }
  .archipel {
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  h3 {
    align-self: flex-start;
    margin: 0;
    padding: 4px 14px;
    border-radius: 999px;
    border: 2px solid #141210;
    background: var(--k);
    color: #ffffff;
    font-size: 24px;
    text-shadow: 0 1px 1px rgb(20 18 16 / 0.45);
  }
  .ile {
    display: flex;
    flex-direction: column;
    gap: 8px;
    content-visibility: auto;
    /* La hauteur supposée d'une île tant qu'elle n'est pas dessinée : évite que la page
       saute quand on défile. */
    contain-intrinsic-size: auto 420px;
  }
  h4 {
    margin: 0;
    font-size: 17px;
  }
  .compte {
    font-size: 13px;
    font-weight: 400;
    color: var(--encre-douce);
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 16px;
  }
  .paire {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  /* ---- Les feuilles des briques : A4, quatre cases A6. À l'écran, la feuille suit la largeur
     de la planche ; à l'impression, elle prend ses vraies mesures. ---- */
  .a-imprimer { display: flex; flex-direction: column; gap: 10px; }
  .feuille {
    display: grid;
    grid-template-columns: 1fr 1fr;
    grid-template-rows: 1fr 1fr;
    width: min(100%, 720px);
    aspect-ratio: 210 / 296;
    background: #ffffff;
    border: 1px solid var(--trait);
  }
  .case-a6 { min-width: 0; min-height: 0; padding: 1.2%; }
  @media print {
    /* On n'imprime que les feuilles des briques : ni le reste de la planche, ni les légendes. */
    .planche { padding: 0; border: 0; gap: 0; }
    .planche > :global(*):not(.a-imprimer), .a-imprimer > h3, .ecran { display: none; }
    .a-imprimer { gap: 0; }
    .feuille {
      width: 210mm;
      height: 296mm;            /* un millimètre de moins que l'A4, pour ne pas appeler une page vide */
      aspect-ratio: auto;
      grid-template-columns: 105mm 105mm;
      grid-template-rows: 148mm 148mm;
      border: 0;
      break-after: page;
    }
    .case-a6 { padding: 3mm; }
  }
  .legende {
    margin: 4px 0 0 0;
    font-size: 13px;
    color: var(--encre-douce);
    text-align: center;
  }
</style>
