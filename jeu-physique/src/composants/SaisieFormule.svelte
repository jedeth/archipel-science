<!--
  COMPOSANT « SAISIE DE FORMULE »
  ===============================
  Le joueur écrit une formule chimique avec des TUILES : C, H, O, N, les chiffres, « + ».
  ZONE-CHIMIODEX.md, section 8, étape 2. La forme a été essayée sur la maquette de la table
  (public/maquettes/table-chimiodex) et retenue le 25 novembre 2026.

      <SaisieFormule bind:valeur={texte} avecPlus avecAucune auValider={verifier} />

  CE QUE LE JOUEUR VOIT : en haut, sa formule comme dans un livre (H₂O, les indices en bas) ;
  dessous, les tuiles. Il ne choisit jamais « indice » ou « coefficient » : c'est la PLACE du
  chiffre qui le dit. Devant la molécule, c'est un coefficient ; derrière un symbole, un indice.
  Ces règles sont dans src/lib/formule-chimique.js (appuyer, effacer) ; ce composant ne fait
  que les appeler et dessiner.

  PAS DE CASE DE TEXTE. Sur un téléphone, toucher une case de texte ouvre le clavier, qui
  cache la moitié de l'écran. Ici il n'y a pas de case : les tuiles suffisent. Sur un
  ordinateur, on peut quand même taper au clavier (h, 2, o, Entrée, Retour arrière) : le
  composant écoute les touches de la fenêtre.

  bind:valeur : le texte appartient à l'écran qui pose ce composant. « bind: » veut dire que
  les deux le partagent : quand une tuile le change, l'écran le voit aussitôt.
-->
<script>
  import FormuleChimique from "./FormuleChimique.svelte";
  import { AUCUNE, appuyer, effacer } from "../lib/formule-chimique.js";

  let {
    valeur = $bindable(""),            // le texte écrit, dans le texte convenu : "2 H2O"
    symboles = ["C", "H", "O", "N"],   // les tuiles d'éléments, dans l'ordre affiché
    avecPlus = false,                  // montrer la tuile « + » (plusieurs molécules)
    avecFleche = false,                // montrer la tuile « → » (une équation entière)
    avecAucune = false,                // montrer la tuile « aucune »
    invite = "Touche les tuiles pour écrire la formule",   // le texte gris tant que rien n'est écrit
    bloquee = false,                   // true : les tuiles ne répondent plus (la réponse est donnée)
    auValider = () => {}               // appelée quand le joueur touche « Valider »
  } = $props();

  const CHIFFRES = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];

  // La boîte du composant dans la page (remplie par bind:this, plus bas).
  let boite = $state(null);

  function toucher(touche) {
    if (bloquee) { return; }
    valeur = appuyer(valeur, touche, symboles);
  }

  function retirer() {
    if (bloquee) { return; }
    valeur = effacer(valeur);
  }

  function valider() {
    if (bloquee) { return; }
    auValider();
  }

  /*
    LE CLAVIER DE L'ORDINATEUR. On reçoit chaque touche enfoncée dans la fenêtre.
    preventDefault() empêche le navigateur de faire autre chose avec la touche : sans lui,
    « Retour arrière » peut faire revenir à la page précédente, et « Entrée » peut
    « recliquer » la dernière tuile touchée.
  */
  function auClavier(evenement) {
    if (bloquee || evenement.ctrlKey || evenement.metaKey || evenement.altKey) { return; }
    // Si le joueur est sur un autre bouton de la page (« Accueil », par exemple), la touche
    // est pour ce bouton, pas pour la formule.
    const cible = evenement.target;
    if (cible instanceof Element && cible.closest("button, a, input, textarea, select") && !boite?.contains(cible)) { return; }
    const touche = evenement.key;
    // evenement.repeat : la touche est restée enfoncée. On ne valide qu'au premier appui.
    if (touche === "Enter") { evenement.preventDefault(); if (!evenement.repeat) { valider(); } return; }
    if (touche === "Backspace") { evenement.preventDefault(); retirer(); return; }
    if (touche === "+" && avecPlus) { toucher("+"); return; }
    if ((touche === ">" || touche === "=") && avecFleche) { toucher("->"); return; }
    if (/^[A-Za-z0-9]$/.test(touche)) { toucher(touche); }
  }
</script>

<svelte:window onkeydown={auClavier} />

<div class="saisie" bind:this={boite}>
  <!-- Ce que le joueur a écrit. aria-live : un lecteur d'écran annonce chaque changement. -->
  <div class="apercu" class:vide={valeur === ""} aria-live="polite">
    {#if valeur === ""}
      <!-- Ardoise vide : le curseur vient avant le texte d'invite, là où l'on va écrire. -->
      {#if !bloquee}<span class="curseur" aria-hidden="true"></span>{/if}
      <span class="invite">{invite}</span>
    {:else}
      {#if valeur === AUCUNE}
        <span class="mot">aucune molécule</span>
      {:else}
        <FormuleChimique texte={valeur} {symboles} />
      {/if}
      {#if !bloquee}<span class="curseur" aria-hidden="true"></span>{/if}
    {/if}
  </div>

  <div class="tuiles" role="group" aria-label="Tuiles pour écrire la formule">
    {#each symboles as s (s)}
      <button type="button" class="tuile element" disabled={bloquee} onclick={() => toucher(s)}>{s}</button>
    {/each}
    <button type="button" class="tuile effacer" disabled={bloquee} aria-label="Effacer" onclick={retirer}>⌫</button>
    {#each CHIFFRES as c (c)}
      <button type="button" class="tuile" disabled={bloquee} onclick={() => toucher(c)}>{c}</button>
    {/each}
  </div>

  <div class="bas">
    {#if avecPlus}
      <button type="button" class="tuile" disabled={bloquee} aria-label="plus" onclick={() => toucher("+")}>+</button>
    {/if}
    {#if avecFleche}
      <button type="button" class="tuile" disabled={bloquee} aria-label="flèche : donne" onclick={() => toucher("->")}>→</button>
    {/if}
    {#if avecAucune}
      <button type="button" class="tuile mot-tuile" disabled={bloquee} onclick={() => toucher(AUCUNE)}>aucune</button>
    {/if}
    <button type="button" class="tuile valider" disabled={bloquee} onclick={valider}>Valider</button>
  </div>
</div>

<style>
  .saisie {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  /* L'aperçu : une « ardoise » blanche où la formule s'écrit en grand. */
  .apercu {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    min-height: 56px;
    padding: 8px 14px;
    border: 2px solid var(--encre);
    border-radius: 12px;
    background: var(--carte);
    font-size: 26px;
    font-weight: 600;
  }

  .apercu.vide {
    border-style: dashed;
    border-color: var(--trait);
  }

  /* Sur l'ardoise vide, le curseur est à gauche du texte d'invite : la marge change de côté. */
  .apercu.vide .curseur {
    margin: 0 5px 0 0;
  }

  .invite {
    font-size: 14px;
    font-weight: 400;
    color: var(--encre-douce);
  }

  .mot {
    font-size: 20px;
  }

  /* Le curseur : un trait qui clignote à l'endroit où la prochaine touche va s'écrire.
     prefers-reduced-motion : si le joueur a demandé moins d'animations, il ne clignote pas. */
  .curseur {
    width: 2px;
    height: 1.1em;
    margin-left: 3px;
    background: var(--action);
    animation: clignoter 1.1s steps(1) infinite;
  }

  @keyframes clignoter {
    50% { opacity: 0; }
  }

  @media (prefers-reduced-motion: reduce) {
    .curseur { animation: none; }
  }

  /* Les tuiles : cinq par rangée. 1fr : chaque colonne prend la même part de la largeur. */
  .tuiles {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 6px;
  }

  .bas {
    display: flex;
    gap: 6px;
  }

  .tuile {
    min-height: 46px;             /* assez haut pour un doigt */
    padding: 0 6px;
    border: 1px solid var(--trait);
    border-bottom-width: 3px;     /* un bord plus épais en bas : la tuile a de l'épaisseur */
    border-radius: 10px;
    background: var(--carte);
    font-size: 20px;
    font-weight: 600;
    touch-action: manipulation;   /* pas de zoom au double toucher : on tape vite sur les tuiles */
  }

  .tuile:active:not(:disabled) {
    border-bottom-width: 1px;
    transform: translateY(2px);
  }

  .tuile:disabled {
    color: var(--encre-douce);
    opacity: 0.55;
  }

  .tuile.element {
    font-size: 22px;
    font-weight: 700;
  }

  .tuile.effacer {
    color: var(--repere);
  }

  .bas .tuile {
    flex: 1 1 0;                  /* les tuiles du bas se partagent la largeur */
  }

  .tuile.mot-tuile {
    flex: 1.6 1 0;
    font-size: 16px;
  }

  .tuile.valider {
    flex: 2.2 1 0;
    border-color: var(--action);
    background: var(--action);
    color: #ffffff;
    font-size: 17px;
  }

  .tuile.valider:disabled {
    border-color: #9aa3b0;
    background: #9aa3b0;
    color: #ffffff;
    opacity: 1;
  }
</style>
