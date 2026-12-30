<!--
  LE BANDEAU DE LA VISITE GUIDÉE
  ==============================
  Tranche T3 (30 décembre 2026). Conception :
  olympiade/docs/superpowers/specs/2026-12-27-visite-guidee-design.md

  IL EMPRUNTE SA FORME AU CONFÉRENCIER, PAS SON PRINCIPE. Le conférencier se pose PAR-DESSUS le jeu
  et montre des copies de cartes ; la visite CONDUIT le jeu et montre le vrai écran. C'est toute la
  différence, et c'est celle que Jérôme a demandée : « voir les différences en live dans le site ».

  EN BAS, PLEINE LARGEUR (décision 8, maquette du 28/12). Et il NE RECOUVRE JAMAIS ce que l'arrêt
  fait regarder : tant qu'une visite court, le jeu reçoit en bas une marge de la hauteur exacte du
  bandeau (--hauteur-de-la-visite, mesurée à chaque changement). C'est la seule façon de le garantir
  sur un écran étroit, et c'est ce que le banc MESURE au lieu de le regarder.

  LE FIL DU CONFÉRENCIER N'EST PAS REPRIS (un trait par plan) : il répète ce que « 3 / 8 » dit déjà,
  et il écraserait l'en-tête du jeu — qui fait partie de ce que Jérôme montre.

  UN ARRÊT POSE LE DÉCOR, IL NE MONTRE PAS DU DOIGT. Le champ « cible » de chaque arrêt est vide
  dans cette version : la place est réservée pour le halo, le jour où il manquera.
-->
<script>
  import { arretCourant, auSuivant, auPrecedent, leNumero, cEstLeDernier, lesFlechesAgissent } from "./visite.js";

  /*
    visite   la visite en cours ({ arrets, rang }), ou null : rien ne s'affiche ;
    auChanger  appelée avec la nouvelle visite — c'est App.svelte qui la garde et qui pose l'adresse ;
    auArreter  appelée quand la visite s'arrête (le bouton, Échap, ou le dernier arrêt franchi) ;
    estParent  le compte courant reçoit-il la page du parent ? Le dernier arrêt du tour y conduit,
               et s'il ne la reçoit pas, l'arrêt LE DIT au lieu de mener dans le vide.
  */
  let { visite = null, auChanger, auArreter, estParent = false } = $props();

  let arret = $derived(arretCourant(visite));
  let dernier = $derived(cEstLeDernier(visite));
  // CEINTURE ET BRETELLES : un arrêt sans champ « lien » ne doit pas passer pour un arrêt qui
  // sort du jeu. undefined n'est pas null, et c'est exactement ce qui est arrivé le 30/12 aux
  // arrêts de la visite des nouveautés — « Y aller ▸ » vers nulle part.
  let lien = $derived(arret?.lien ?? null);

  // La hauteur du bandeau, mesurée sur l'élément lui-même : une hauteur écrite en dur mentirait
  // dès qu'une phrase passe sur trois lignes, et le jeu serait recouvert juste là où l'on regarde.
  let bandeau = $state(null);
  let hauteur = $state(0);
  $effect(() => {
    if (bandeau === null) return;
    const mesurer = () => { hauteur = bandeau?.offsetHeight ?? 0; };
    mesurer();
    const observateur = new ResizeObserver(mesurer);
    observateur.observe(bandeau);
    return () => observateur.disconnect();
  });
  // La marge du bas du jeu suit cette hauteur, et disparaît avec la visite.
  $effect(() => {
    const racine = document.documentElement;
    racine.style.setProperty("--hauteur-de-la-visite", visite === null ? "0px" : `${hauteur}px`);
    return () => racine.style.setProperty("--hauteur-de-la-visite", "0px");
  });

  function suivant() {
    if (dernier) { auArreter(); return; }
    auChanger(auSuivant(visite));
  }
  function precedent() { auChanger(auPrecedent(visite)); }

  /*
    LES FLÈCHES SE TAISENT QUAND LE CURSEUR EST DANS UNE CASE DE SAISIE. La visite conduit le vrai
    écran : Jérôme peut y taper une réponse devant son visiteur, et « → » appartient alors au texte.
    La règle est dans visite.js, éprouvée à part.
  */
  function auClavier(evenement) {
    if (visite === null) return;
    if (evenement.key === "Escape") { auArreter(); return; }
    if (evenement.key !== "ArrowRight" && evenement.key !== "ArrowLeft") return;
    if (!lesFlechesAgissent(document.activeElement)) return;
    evenement.preventDefault();
    if (evenement.key === "ArrowRight") suivant(); else precedent();
  }
</script>

<svelte:window onkeydown={auClavier} />

{#if visite !== null && arret !== null}
  <!-- role="region" et non "dialog" : le jeu derrière reste utilisable, c'est tout l'objet. -->
  <section class="visite" bind:this={bandeau} aria-label="Visite guidée">
    <p class="numero">{leNumero(visite)}</p>
    <p class="phrase">{arret.phrase}</p>
    {#if lien !== null && !estParent}
      <p class="fermee">Cette page est réservée au compte d’un parent.</p>
    {/if}
    <div class="commandes">
      <button type="button" class="discret" onclick={auArreter}>Arrêter</button>
      {#if visite.rang > 0}
        <button type="button" class="discret" onclick={precedent} aria-label="Arrêt précédent">◂</button>
      {/if}
      {#if lien !== null}
        <!-- L'arrêt qui sort du jeu : la page du parent. La visite s'arrête là, par un lien. -->
        {#if estParent}
          <a class="action" href={lien} onclick={auArreter}>Y aller ▸</a>
        {:else}
          <!-- Un lien se partage : un élève ne doit jamais voir une porte fermée sans explication.
               Sur sa propre ligne : coincé entre les boutons, le message tombait en colonne de
               trois mots de large sur un téléphone (capture du banc, 30/12). -->
          <button type="button" class="action" onclick={auArreter}>Terminer</button>
        {/if}
      {:else}
        <button type="button" class="action" onclick={suivant}>{dernier ? "Terminer" : "Suivant ▸"}</button>
      {/if}
    </div>
  </section>
{/if}

<style>
  /* En bas, pleine largeur. Sous le bandeau de relecture (z-index 60), au-dessus du jeu. */
  .visite {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 40;
    display: grid;
    gap: 4px;
    padding: 10px 16px calc(10px + env(safe-area-inset-bottom));
    background: var(--encre);
    color: var(--fond);
    box-shadow: 0 -2px 12px rgb(0 0 0 / 0.25);
  }
  .numero { margin: 0; font-size: 12px; opacity: 0.7; letter-spacing: 1px; }
  .phrase { margin: 0; font-size: 15px; line-height: 1.35; }
  .commandes { display: flex; align-items: center; justify-content: flex-end; gap: 10px; margin-top: 2px; }
  .fermee { margin: 2px 0 0; font-size: 13px; opacity: 0.8; }
  button, a.action {
    font: inherit;
    border-radius: 10px;
    padding: 8px 14px;
    border: 1px solid rgb(255 255 255 / 0.35);
    background: transparent;
    color: inherit;
    text-decoration: none;
    cursor: pointer;
  }
  .action { background: var(--action); border-color: var(--action); color: #fff; font-weight: 600; }
  .discret { opacity: 0.85; }
  /* Le premier bouton reste à gauche : « Arrêter » ne doit pas voisiner avec « Suivant ». */
  .commandes .discret:first-child { margin-right: auto; }
</style>
