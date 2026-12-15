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
-->
<script>
  import CarteDeLOcean from "../composants/CarteDeLOcean.svelte";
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
</script>

<div class="planche">
  <h2 class="bd">Toutes les cartes</h2>
  <p class="chapeau">
    Planche de relecture : les {NOMBRE_DE_CARTES} cartes de l'océan, du primaire au lycée, le recto à gauche, le verso à droite.
  </p>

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
                  <CarteDeLOcean {carte} figure={figures?.[carte.etape] ?? null} />
                  <CarteDeLOcean {carte} retournee />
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
  .legende {
    margin: 4px 0 0 0;
    font-size: 13px;
    color: var(--encre-douce);
    text-align: center;
  }
</style>
