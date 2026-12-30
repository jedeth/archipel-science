<!--
  LE MOULE — UN DÉFI
  ==================
  Un des trois défis de « À toi ». La fiche dit de quelle sorte il est :

    "choix"   : une question, quelques réponses, une seule est juste ;
    "nombre"  : le joueur écrit un nombre ;
    "ranger"  : il touche des éléments dans le bon ordre ;
    "cocher"  : il coche tous ceux qui conviennent ;
    "atelier" : il joue (lance un palet dans une cible) ; l'atelier dit quand c'est réussi,
                et un bouton donne un coup de pouce (6 décembre 2026).

  Ce composant montre le défi et recueille la réponse. Il ne décide pas si elle est juste :
  c'est jugerLeDefi (moule.js), une fonction sans écran, donc facile à vérifier.

  UN DÉFI RATÉ SE REJOUE TOUT DE SUITE : le verdict explique, et le joueur recommence. Le
  bouton pour avancer n'arrive que sur une réponse juste (voir CadreDeDefi.svelte).

  Utilisation :
    {#key rang}<DefiDuMoule defi={defis[rang]} {rang} {accent} auSuivant={…} />{/key}
-->
<script>
  import CadreDeDefi from "../parts/CadreDeDefi.svelte";
  import Choix from "../../composants/Choix.svelte";
  import Figure from "./Figure.svelte";
  import { jugerLeDefi } from "./moule.js";
  import { calculatriceProposee } from "../../clavier/calculatrice.js";
  import { outilCalculatrice, basculerLaCalculatrice } from "../../clavier/outil-calculatrice.svelte.js";

  let {
    defi,            // le défi de la fiche
    rang,            // 0, 1 ou 2
    accent,          // la couleur de l'île
    auSuivant        // la fonction appelée une fois le défi réussi
  } = $props();

  let verdict = $state(null);    // null, ou { juste, texte }
  let choisi = $state(null);     // « choix » : l'id de la réponse touchée
  let saisie = $state("");       // « nombre » : ce qui est écrit dans la case
  let touches = $state([]);      // « ranger » et « cocher » : les ids touchés

  let reussi = $derived(verdict?.juste === true);
  // La calculatrice (17 décembre 2026, correctif B) : un tiroir qu'on ouvre à la demande, si le défi la propose.
  // Depuis le 22/12 (la calculatrice partout), le tiroir est celui de l'outil commun, monté une fois par
  // App.svelte (clavier/OutilCalculatrice.svelte) : ce bouton n'en est plus qu'un raccourci, posé près de
  // la case du défi. Sans lui, la pastille de l'outil reste joignable, en bas de l'écran.
  const avecCalculatrice = calculatriceProposee(defi);

  // ---- « choix » ------------------------------------------------------------------------
  function choisir(reponse) {
    choisi = reponse.id;
    verdict = jugerLeDefi(defi, reponse.id);
  }

  // ---- « nombre » -----------------------------------------------------------------------
  function validerLeNombre(evenement) {
    evenement.preventDefault();    // un formulaire, sinon, rechargerait la page
    if (saisie.trim() === "") return;
    verdict = jugerLeDefi(defi, saisie);
  }

  // Le clavier des téléphones n'a pas toujours de signe moins : ce bouton le pose ou l'enlève.
  function changerDeSigne() {
    const texte = saisie.trim();
    saisie = /^[-−]/.test(texte) ? texte.slice(1).trim() : "−" + texte;
    verdict = null;
  }

  // ---- « atelier » ----------------------------------------------------------------------
  function objectifAtteint() {
    verdict = jugerLeDefi(defi, { atteint: true });
  }
  function coupDePouce() {
    if (reussi) return;
    verdict = jugerLeDefi(defi, { atteint: false });
  }

  // ---- « ranger » -----------------------------------------------------------------------
  function toucherPourRanger(id) {
    if (reussi || touches.includes(id)) return;
    // Après un essai raté, le premier appui repart d'une liste vide.
    if (touches.length === defi.elements.length) touches = [];
    touches = [...touches, id];
    verdict = touches.length === defi.elements.length ? jugerLeDefi(defi, touches) : null;
  }

  function effacer() {
    touches = [];
    verdict = null;
  }

  // ---- « cocher » -----------------------------------------------------------------------
  function cocher(id) {
    if (reussi) return;
    touches = touches.includes(id) ? touches.filter((autre) => autre !== id) : [...touches, id];
    verdict = null;
  }
</script>

<CadreDeDefi {rang} consigne={defi.consigne} {verdict} {auSuivant}>
  <Figure figure={defi.figure ?? null} {accent} auObjectif={defi.type === "atelier" ? objectifAtteint : null} />

  {#if defi.type === "choix"}
    <Choix reponses={defi.reponses} choisie={choisi === null ? null : { id: choisi }} bloque={reussi}
           enColonne auChoisir={choisir} />

  {:else if defi.type === "nombre"}
    <form class="saisie" onsubmit={validerLeNombre}>
      {#if defi.signe}
        <button type="button" class="bouton-secondaire signe" onclick={changerDeSigne} disabled={reussi}
                aria-label="Changer de signe">±</button>
      {/if}
      <!-- inputmode="decimal" : le téléphone ouvre son clavier de chiffres. -->
      <input type="text" inputmode="decimal" autocomplete="off" aria-label="Ta réponse"
             bind:value={saisie} disabled={reussi} oninput={() => { verdict = null; }} />
      {#if defi.unite}<span class="unite">{defi.unite}</span>{/if}
      <button type="submit" class="bouton-principal valider" disabled={reussi || saisie.trim() === ""}>Valider</button>
    </form>

  {/if}

  {#if avecCalculatrice}
    <button type="button" class="bouton-secondaire calculatrice" data-raccourci-calculatrice aria-expanded={outilCalculatrice.ouvert} onclick={basculerLaCalculatrice}>
      {outilCalculatrice.ouvert ? "Fermer la calculatrice" : "Calculatrice"}
    </button>
  {/if}

  {#if defi.type === "ranger"}
    <p class="ecran-note">Touche-les dans l'ordre, du premier au dernier.</p>
    <div class="liste">
      {#each defi.elements as element (element.id)}
        <button class="bouton-secondaire element" class:pris={touches.includes(element.id)}
                disabled={reussi} onclick={() => toucherPourRanger(element.id)}>
          <span class="place">{touches.includes(element.id) ? touches.indexOf(element.id) + 1 : ""}</span>
          <span>{element.texte}</span>
        </button>
      {/each}
    </div>
    {#if touches.length > 0 && !reussi}
      <button class="bouton-secondaire effacer" onclick={effacer}>Effacer</button>
    {/if}

  {:else if defi.type === "atelier"}
    {#if !reussi}
      <button class="bouton-secondaire effacer" onclick={coupDePouce}>Un coup de pouce</button>
    {/if}

  {:else if defi.type === "cocher"}
    <p class="ecran-note">Coche tout ce qui convient, puis valide.</p>
    <div class="liste">
      {#each defi.elements as element (element.id)}
        <button class="bouton-secondaire element" class:pris={touches.includes(element.id)}
                aria-pressed={touches.includes(element.id)} disabled={reussi} onclick={() => cocher(element.id)}>
          <span class="place case">{touches.includes(element.id) ? "✓" : ""}</span>
          <span>{element.texte}</span>
        </button>
      {/each}
    </div>
    {#if !reussi}
      <button class="bouton-principal" disabled={touches.length === 0}
              onclick={() => { verdict = jugerLeDefi(defi, touches); }}>Valider</button>
    {/if}
  {/if}
</CadreDeDefi>

<style>
  .saisie { display: flex; align-items: center; gap: 8px; align-self: stretch; }

  .saisie input {
    flex: 1;
    min-width: 0;                 /* sans cela, la case refuse de rétrécir sur un petit écran */
    padding: 10px 12px;
    border: 2px solid var(--trait);
    border-radius: 10px;
    background: var(--carte);
    color: var(--encre);
    font: inherit;
    font-size: 20px;
    text-align: center;
  }

  .saisie input:focus { outline: none; border-color: var(--action); }
  .signe { flex: none; width: 48px; padding: 8px 0; font-size: 20px; }
  .unite { font-size: 16px; font-weight: 700; }
  .valider { flex: none; width: auto; padding-left: 18px; padding-right: 18px; }

  /* LA LISTE DES CASES, et l'espace sous elle.
     Les cases sont séparées de 8 px. Le bouton d'action qui SUIT la liste (« Valider » du défi
     « cocher », « Effacer » du défi « ranger », « Un coup de pouce » de l'atelier) en reçoit le
     double : il doit se lire comme l'action qui vient APRÈS la liste, pas comme une case de plus.
     Sans cette marge il se collait à la dernière case — signalé par Jérôme le 30 décembre 2026 en
     jouant tri4 : un bouton bleu plein sous une pastille cernée se lit comme un choix déjà coché.
     Le cadre qui entoure tout cela (.ecran) est un bloc sans espacement entre ses enfants : c'est
     donc ici que l'espace se pose, et nulle part ailleurs. */
  .liste { display: flex; flex-direction: column; gap: 8px; align-self: stretch; margin: 0 0 16px 0; }

  .element {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 6px 12px;
    font-size: 15px;
    text-align: left;
  }

  .element.pris { background: color-mix(in srgb, var(--action) 12%, #ffffff); }

  /* La pastille à gauche : le rang dans la liste, ou la coche. */
  .place {
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    border: 2px solid var(--action);
    border-radius: 50%;
    font-weight: 700;
  }

  .place.case { border-radius: 6px; }
  .pris .place { background: var(--action); color: #ffffff; }
  .effacer { align-self: flex-start; width: auto; padding: 6px 16px; font-size: 14px; }
</style>
