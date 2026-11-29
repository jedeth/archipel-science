<!--
  L'ALBUM DE L'ÎLE « LES PARENTHÈSES », ET LA FICHE DU NID
  =======================================================
  Une COUCHE qui se pose par-dessus la carte du jeu. Elle montre, selon ce qu'on lui demande :
    - l'album : les onze cartes de l'île, les gagnées de face, les autres de dos ;
    - une carte en grand, qu'on retourne pour lire sa règle et sa figure ;
    - le nid : le dragon de l'appli de la famille, son nom et son stade.

      <AlbumDesParentheses bind:couche {gagnees} {creature} />

  « couche » dit ce qui est montré :
      null                             : rien, la couche est fermée ;
      { sorte: "album" }               : l'album ;
      { sorte: "carte", etape: "p5" }  : la carte de cette étape, en grand ;
      { sorte: "nid" }                 : le dragon.
  Carte.svelte l'ouvre en changeant cette valeur ; la couche la remet à null en se fermant.

  CE COMPOSANT NE DÉCIDE RIEN. Les cartes gagnées et le dragon lui sont donnés : c'est
  l'appli de la famille qui les dit (voir cartes-parentheses.js et lib/hote.js). Une carte
  qui ne serait plus gagnée (un autre enfant s'est connecté) ne s'ouvre pas en grand :
  on retombe sur l'album.

  <dialog> est la boîte que le navigateur prévoit pour cela. Ouverte par showModal(), elle
  passe devant tout le reste, retient le clavier à l'intérieur, se ferme par la touche
  Échap, et rend la main au bouton qui l'a ouverte.

  LE CLAVIER NE SE PERD PAS quand le contenu change. Ouvrir une carte depuis l'album fait
  disparaître le bouton qu'on vient de presser : la main passe au bouton « Retourner la
  carte ». Revenir à l'album la rend à la case de la carte qu'on quitte.
-->
<script>
  import CarteDesParentheses from "../composants/CarteDesParentheses.svelte";
  import { CARTES_DES_PARENTHESES, NOMBRE_DE_CARTES, carteDeLEtape } from "./cartes-parentheses.js";
  import { dessinerLeNid, NOMS_DES_STADES, decrireLeDragon } from "./dragon.js";

  let {
    couche = $bindable(null),   // ce qui est montré (voir plus haut)
    gagnees,                    // les noms des étapes dont la carte est gagnée : ["p1", "p2"]
    creature                    // le dragon : { stade, nom } (voir lireLaCreature, lib/hote.js)
  } = $props();

  let boite = $state();         // la boîte <dialog>

  // La carte montrée en grand, si elle est bien gagnée.
  let enGrand = $derived(couche?.sorte === "carte" && gagnees.includes(couche.etape) ? carteDeLEtape(couche.etape) : null);
  // Ce qu'on montre vraiment : une carte demandée mais pas gagnée laisse la place à l'album.
  let sorte = $derived(couche === null ? null : couche.sorte === "carte" && enGrand === null ? "album" : couche.sorte);

  // Les onze cases de l'album.
  let cases = $derived(CARTES_DES_PARENTHESES.map((carte) => ({ carte, gagnee: gagnees.includes(carte.etape) })));

  // La phrase du compte : « 4 cartes sur 11 ».
  let compte = $derived(
    gagnees.length === 0 ? "Aucune carte pour l'instant" : gagnees.length + (gagnees.length === 1 ? " carte sur " : " cartes sur ") + NOMBRE_DE_CARTES,
  );

  // Le dessin du nid, écrit en entier (cadre compris) pour être posé d'un bloc.
  let nid = $derived(`<svg viewBox="0 0 120 124">${dessinerLeNid(creature.stade)}</svg>`);

  // Ouvre ou ferme la boîte quand « couche » change.
  $effect(() => {
    if (!boite) return;
    if (couche !== null && !boite.open) boite.showModal();
    if (couche === null && boite.open) boite.close();
  });

  // Ce qui était montré juste avant : sert à replacer le clavier quand le contenu change.
  // De simples variables, pas des $state : les changer ne doit rien redessiner.
  let sorteDAvant = null;
  let etapeDAvant = null;

  // Replace le clavier quand la couche, déjà ouverte, change de contenu. Un $effect passe
  // après la mise à jour de la page : le nouveau contenu est déjà là.
  $effect(() => {
    const maintenant = sorte;
    const etape = enGrand?.etape ?? null;
    if (boite && sorteDAvant !== null && maintenant !== null && maintenant !== sorteDAvant) {
      const cible = maintenant === "carte"
        ? boite.querySelector("button.retourner")
        : boite.querySelector(`button.case[data-etape="${etapeDAvant}"]`);
      // Faute de mieux (la carte quittée n'est plus gagnée) : le bouton « Fermer ».
      (cible ?? boite.querySelector("button.fermer"))?.focus();
    }
    sorteDAvant = maintenant;
    if (etape !== null) etapeDAvant = etape;
  });

  function fermer() {
    couche = null;
  }

  /**
    Dit si un appui ou un clic tombe sur le fond sombre, à côté de la boîte.
    Reçoit : l'événement de la souris ou du doigt.
    Renvoie : true ou false.
    Le fond sombre fait partie de <dialog> : la cible est alors la boîte elle-même. Mais
    c'est vrai aussi de sa bordure et de sa barre de défilement : on regarde donc en plus
    si le point est hors du rectangle de la boîte.
  */
  function estSurLeFond(evenement) {
    if (evenement.target !== boite) return false;
    const cadre = boite.getBoundingClientRect();
    return evenement.clientX < cadre.left || evenement.clientX > cadre.right || evenement.clientY < cadre.top || evenement.clientY > cadre.bottom;
  }

  // Un clic à côté de la boîte la ferme, s'il a commencé ET fini sur le fond : un doigt
  // posé sur une carte puis glissé dehors ne ferme rien.
  let appuiSurLeFond = false;
  function clicSurLeFond(evenement) {
    if (appuiSurLeFond && estSurLeFond(evenement)) fermer();
    appuiSurLeFond = false;
  }
</script>

<!-- onclose : la boîte s'est fermée toute seule (touche Échap, bouton retour du téléphone). -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog class="couche" class:large={sorte === "album"} bind:this={boite} onclose={fermer} onpointerdown={(evenement) => (appuiSurLeFond = estSurLeFond(evenement))} onclick={clicSurLeFond} aria-labelledby="titre-de-la-couche">
  {#if sorte !== null}
    <div class="contenu">
      <header class="tete">
        <h2 id="titre-de-la-couche">
          {#if sorte === "album"}Les cartes des parenthèses{:else if sorte === "carte"}{enGrand.titre}{:else}{creature.nom ?? "Ton dragon"}{/if}
        </h2>
        <button type="button" class="fermer" onclick={fermer}>Fermer</button>
      </header>

      {#if sorte === "album"}
        <!-- ================= L'ALBUM ================= -->
        <p class="compte">{compte}. Une carte se gagne quand son étape devient dorée.</p>
        <ul class="album">
          {#each cases as { carte, gagnee } (carte.etape)}
            <li>
              {#if gagnee}
                <button
                  type="button"
                  class="case"
                  data-etape={carte.etape}
                  aria-label={"Carte " + carte.numero + ", " + carte.titre + " : la voir en grand"}
                  onclick={() => (couche = { sorte: "carte", etape: carte.etape })}
                >
                  <CarteDesParentheses {carte} />
                </button>
              {:else}
                <div class="case" role="img" aria-label={"Carte " + carte.numero + ", pas encore gagnée"}>
                  <CarteDesParentheses />
                </div>
              {/if}
            </li>
          {/each}
        </ul>

      {:else if sorte === "carte"}
        <!-- ================= UNE CARTE EN GRAND ================= -->
        <!-- {#key} : une autre carte est une carte neuve, montrée de face. -->
        <div class="en-grand">
          {#key enGrand.etape}
            <CarteDesParentheses carte={enGrand} retournable />
          {/key}
        </div>
        <button type="button" class="bouton-secondaire" onclick={() => (couche = { sorte: "album" })}>Toutes les cartes</button>

      {:else}
        <!-- ================= LE NID ================= -->
        <!-- Le dessin vient de dragon.js, fabriqué par le programme. Le nom du dragon, lui,
             a été choisi par l'enfant : il est posé comme du texte, jamais comme du code. -->
        <div class="nid" role="img" aria-label={decrireLeDragon(creature.stade, creature.nom)}>{@html nid}</div>
        <p class="stade">{NOMS_DES_STADES[creature.stade]}</p>
        <p class="rang">Stade {creature.stade + 1} sur {NOMS_DES_STADES.length}</p>
        <p class="mot">
          {#if creature.stade === NOMS_DES_STADES.length - 1}
            Il a fini de grandir.
          {:else}
            Il grandit quand tu maîtrises de nouveaux calculs dans l'appli de la famille.
          {/if}
        </p>
      {/if}
    </div>
  {/if}
</dialog>

<style>
  /* La boîte. Sans marge intérieure : tout clic sur elle, hors de son contenu, tombe sur le fond. */
  .couche {
    width: min(100vw - 24px, 420px);
    max-width: none;
    max-height: calc(100dvh - 24px - env(safe-area-inset-top) - env(safe-area-inset-bottom));
    padding: 0;
    border: 1px solid var(--trait);
    border-radius: 18px;
    background: var(--fond);
    color: var(--encre);
    line-height: 1.4;           /* la carte du jeu, derrière, n'a pas d'interligne : on en redonne un */
  }
  .couche.large {
    width: min(100vw - 24px, 760px);   /* l'album a besoin de place pour ses rangées */
  }
  /* Le fond sombre posé par le navigateur derrière la boîte. */
  .couche::backdrop {
    background: rgb(31 36 48 / 0.55);
  }
  .contenu {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    padding: 14px 16px 18px 16px;
  }
  .tete {
    align-self: stretch;
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .tete h2 {
    flex: 1;
    margin: 0;
    font-size: 19px;
    line-height: 1.2;
  }
  .fermer {
    min-height: 44px;
    padding: 0 14px;
    border: 2px solid var(--action);
    border-radius: 22px;
    background: transparent;
    color: var(--action);
    font-size: 15px;
    font-weight: 600;
  }
  .fermer:focus-visible, .case:focus-visible {
    outline: 3px solid var(--action);
    outline-offset: 2px;
  }

  /* ---- L'album ---- */
  .compte {
    align-self: stretch;
    margin: 0;
    font-size: 14px;
    color: var(--encre-douce);
  }
  .album {
    align-self: stretch;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  /* Écran large : quatre cartes par rangée, donc trois rangées. La boîte s'étroitise sur
     un écran peu haut, pour que les trois rangées tiennent sans défiler. Le calcul : une
     carte est 1,4 fois plus haute que large, et il y en a quatre de front pour trois de
     haut ; 180 points vont au titre, au compte et aux marges. */
  @media (min-width: 620px) {
    .album { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
    .couche.large { width: min(100vw - 24px, 760px, (100dvh - 180px) / 1.05 + 74px); }
  }
  .case {
    display: block;
    width: 100%;
    padding: 0;
    border: none;
    border-radius: 8px;
    background: none;
  }
  button.case { cursor: pointer; }
  /* Une carte pas encore gagnée s'efface un peu derrière celles qui le sont. */
  div.case { opacity: 0.72; }

  /* ---- Une carte en grand ---- */
  /* Sa largeur est bornée aussi par la hauteur de l'écran : la carte, son bouton et celui
     de l'album doivent tenir ensemble sans défiler (une carte est 1,4 fois plus haute que large). */
  .en-grand {
    width: min(100%, (100dvh - 250px) / 1.4);
    min-width: 200px;
  }

  /* ---- Le nid ---- */
  .nid {
    width: min(100%, 240px);
  }
  .nid :global(svg) {
    display: block;
    width: 100%;
    height: auto;
  }
  .stade {
    margin: 0;
    font-size: 20px;
    font-weight: 800;
  }
  .stade::first-letter { text-transform: uppercase; }
  .rang {
    margin: -8px 0 0 0;
    font-size: 14px;
    font-weight: 600;
    color: var(--encre-douce);
  }
  .mot {
    margin: 0;
    font-size: 15px;
    text-align: center;
    color: var(--encre-douce);
  }
</style>
