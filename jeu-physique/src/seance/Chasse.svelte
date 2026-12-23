<!--
  « MA SÉANCE » : LA CHASSE À L'ERREUR
  ====================================
  La tranche E3 (11 décembre 2026, conception § 4). Quand une compétence approche la maîtrise,
  l'élève ne calcule pas le résultat : il juge des MÉTHODES. Quatre calculs écrits avec les
  nombres de l'énoncé, sans leur résultat ; un seul est juste (modes.js, preparerChasse).

      <Chasse propositions={…} bind:choisie apres={…} {peutValider} onvalider={…} />

  Deux gestes, comme dans l'appli : toucher un calcul le choisit (il s'entoure), puis
  « Valider » confirme. Un tapotement raté sur un téléphone ne compte donc pas comme une réponse.
  Après la correction (apres), chaque calcul est nommé sur place : le bon dit sa règle, chaque
  faux dit son erreur (« x et y échangés. »), et le choix de l'élève est marqué.

  UN CALCUL ENTIER, TOUJOURS VISIBLE (la relecture d'E3, constat I1). Un calcul du parallélogramme
  peut faire 430 pixels de large, plus qu'un bouton de téléphone : coupé, sa fin se cachait, et la
  bonne démarche et la recopie fausse pouvaient sembler identiques. Les quatre calculs restent sur
  une ligne et prennent ENSEMBLE la plus grande taille où le plus long tient (19 pixels au plus,
  12 au moins) : on compare quatre calculs écrits pareil. La mesure est refaite quand une largeur
  change (une formule dont la police arrive, ou le téléphone qu'on tourne).
-->
<script>
  import Formule from "../composants/Formule.svelte";

  /*
    Ce que donne l'écran :
      propositions les quatre démarches, { latex, juste, note, … } (preparerChasse) ;
      choisie      le rang du calcul choisi, ou null ; « $bindable » : l'écran le lit pour corriger ;
      apres        vrai après la correction : les calculs sont nommés, on ne choisit plus ;
      peutValider  vrai quand un calcul est choisi ;
      onvalider    appelé quand l'élève touche Valider ;
      bonne        ce qu'on dit de la proposition juste : « le bon calcul », ou « la bonne réponse » quand
                   on choisit une réponse et pas un calcul (23/12/2026, « aff-nature »).
  */
  let { propositions, choisie = $bindable(null), apres = false, peutValider = false, onvalider, bonne = "le bon calcul" } = $props();

  // La taille des calculs, en pixels : la taille normale, et le plus petit qu'on s'autorise.
  const TAILLE_NORMALE = 19;
  const TAILLE_MIN = 12;
  // Le cadre des quatre calculs, une fois à l'écran (« bind:this » le remplit).
  let cadre = $state(null);
  // Un nom propre à cet écran, donné par Svelte, pour relier chaque note à son calcul : un
  // lecteur d'écran lit la note avec le calcul (aria-describedby).
  const prefixe = $props.id();

  /*
    ajuster()
    Reçoit : rien (lit les quatre boutons à l'écran).
    Renvoie : rien ; donne aux quatre calculs la même taille de texte, la plus grande (de 19 à 12
              pixels, par demi-pixel) où le plus long tient dans son bouton.
    On ESSAIE les tailles, de la plus grande à la plus petite, en mesurant à chaque fois : la
    largeur d'une formule n'est pas proportionnelle à sa taille (le navigateur arrondit chaque
    signe au pixel), et un calcul par règle de trois rebondissait sans fin entre 13,5 et 14,5
    pixels (vu au banc). Comme on repart toujours de 19, le résultat ne dépend que de la place :
    mesurer une seconde fois redonne la même taille, et l'ajustement s'arrête.
    La taille est posée directement sur les boutons (style.fontSize) : mesurer exige qu'elle soit
    à l'écran tout de suite, sans attendre que Svelte redessine.
  */
  function ajuster() {
    if (cadre === null) return;
    const boutons = [...cadre.querySelectorAll(".calcul")];
    // Vrai si chaque calcul tient dans son bouton, marges retirées, avec un pixel de jeu (le
    // navigateur arrondit les largeurs). getBoundingClientRect mesure la formule à l'instant.
    const toutTient = () => boutons.every((bouton) => {
      const style = getComputedStyle(bouton);
      const place = bouton.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const formule = bouton.firstElementChild;
      return formule === null || formule.getBoundingClientRect().width <= place - 1;
    });
    let taille = TAILLE_NORMALE;
    for (;;) {
      for (const bouton of boutons) bouton.style.fontSize = `${taille}px`;
      if (taille <= TAILLE_MIN || toutTient()) break;
      taille -= 0.5;
    }
  }

  // À l'arrivée de l'écran, puis chaque fois qu'une largeur change : celle du cadre (le téléphone
  // qu'on tourne) ou celle d'une formule (une police de KaTeX qui arrive après le premier dessin).
  // L'ajustement change la largeur des formules, ce qui rappelle ajuster une fois de plus : il
  // redonne la même taille, et rien ne bouge plus. Le « return » range l'observateur quand
  // l'écran s'en va (l'exercice suivant).
  $effect(() => {
    if (cadre === null) return;
    let parti = false;
    const observateur = new ResizeObserver(() => ajuster());
    observateur.observe(cadre);
    for (const bouton of cadre.querySelectorAll(".calcul")) {
      if (bouton.firstElementChild) observateur.observe(bouton.firstElementChild);
    }
    document.fonts?.ready.then(() => { if (!parti) ajuster(); });
    return () => { parti = true; observateur.disconnect(); };
  });

  /*
    noteDe(p, rang)
    Reçoit : une proposition { juste, note, … } et son rang dans la liste.
    Renvoie : la phrase écrite sous ce calcul après la correction : « Le bon calcul : … » (ou
              « Ton choix, le bon calcul : … ») pour la juste, « Ton choix : … » ou
              « Celui-ci : … » pour une fausse.
  */
  function noteDe(p, rang) {
    if (p.juste) return (rang === choisie ? `Ton choix, ${bonne} : ` : `${bonne.charAt(0).toUpperCase()}${bonne.slice(1)} : `) + p.note;
    return (rang === choisie ? "Ton choix : " : "Celui-ci : ") + p.note;
  }
</script>

<div class="chasse">
  <div class="propositions" role="group" aria-label="Les calculs" bind:this={cadre}>
    {#each propositions as p, rang (rang)}
      <div class="proposition" class:juste={apres && p.juste} class:faux={apres && !p.juste} class:choisie={rang === choisie}>
        <button type="button" class="calcul" aria-pressed={rang === choisie}
          aria-describedby={apres ? `${prefixe}-${rang}` : null} disabled={apres} onclick={() => (choisie = rang)}>
          <Formule latex={p.latex} />
        </button>
        {#if apres}<p class="note" id="{prefixe}-{rang}">{noteDe(p, rang)}</p>{/if}
      </div>
    {/each}
  </div>
  {#if !apres}
    <button type="button" class="bouton-principal" disabled={!peutValider} onclick={() => onvalider?.()}>Valider</button>
  {/if}
</div>

<style>
  .chasse { display: grid; gap: 10px; }
  .propositions { display: grid; gap: 8px; }
  .proposition { display: grid; gap: 4px; }
  .calcul {
    width: 100%; min-height: 56px; padding: 8px 12px; box-sizing: border-box;
    border: 2px solid var(--trait); border-radius: 10px; background: var(--carte); color: var(--encre);
    font: inherit; font-size: 19px; text-align: left;
    /* Un calcul ne passe jamais à la ligne : il rapetisse avec les trois autres (ajuster). S'il
       restait trop long à 12 pixels, il défilerait dans son bouton, jamais la page entière. */
    white-space: nowrap;
    overflow-x: auto;
    touch-action: manipulation;
  }
  .calcul:disabled { color: var(--encre); opacity: 1; }
  /* Le calcul choisi : la bordure de la couleur des boutons, plus épaisse. */
  .proposition.choisie .calcul { border-color: var(--action); box-shadow: 0 0 0 2px var(--action); }
  .proposition.juste .calcul { border-color: #0b6e4f; background: #e1f3ea; }
  .proposition.faux .calcul { border-color: #c62828; }
  .proposition.faux.choisie .calcul { background: #fbe7ea; box-shadow: 0 0 0 2px #c62828; }
  .note { margin: 0 0 4px; font-size: 15px; line-height: 1.4; color: var(--encre); }
  .proposition.faux .note { color: #8e1d1d; }
  .proposition.juste .note { color: #0b6e4f; font-weight: 600; }
</style>
