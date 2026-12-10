<!--
  LE CLAVIER MATHÉMATIQUE : LA RÉPONSE TAPÉE
  ==========================================
  Tranche E2 bis (10 décembre 2026, conception dans
  olympiade/docs/superpowers/specs/2026-12-10-clavier-mathematique-design.md, §§ 2 et 4).

  Ce que « Ma séance » et l'Olympiade montrent sous un exercice à taper : les cases de la réponse
  (deux pour un couple, « ( x ; y ) », une pour un nombre), une ligne d'aide, et le pavé de
  touches. Les deux écrans s'en servent : rien n'est écrit deux fois.

  CE QU'IL FAIT
    - Il charge MathLive (mathlive.js) et, en attendant, montre des cases vides de même taille :
      rien ne saute quand les vraies arrivent. Si le chargement rate, il le dit, avec un bouton
      pour recharger la page.
    - Il sait quelle case a le curseur (la « case active ») : c'est là qu'écrit une touche.
    - Il applique les flèches (ouVaLaFleche, dans touches.js) : au bout de la case x, → passe à
      la case y ; au début de la case y, ← revient à la case x.
    - Entrée, au clavier de l'ordinateur, passe de la case x à la case y, puis valide.
    - Après la correction (lectureSeule), les cases restent affichées et le pavé s'en va : le
      verdict et le bouton « Suivant » de l'écran prennent sa place.

  Ce qu'il ne fait pas : corriger. L'écran le fait, avec jugerDesChamps (../olympiade/gabarits.js),
  sur le LaTeX des cases qu'il reçoit par bind:x, bind:y, bind:n.
-->
<script>
  import { onMount } from "svelte";
  import ChampMath from "./ChampMath.svelte";
  import Pave from "./Pave.svelte";
  import { PAVE_NOMBRES_EXACTS, ouVaLaFleche } from "./touches.js";
  import { chargerMathLive } from "./mathlive.js";

  /*
    Ce que donne l'écran :
      sorte        « couple » (deux cases) ou « nombre » (une case) : la sorte de l'attendu ;
      x, y, n      le LaTeX des cases, lus et écrits (bind:x, bind:y pour un couple, bind:n) ;
      lectureSeule vrai après la correction ;
      peutValider  vrai quand la réponse peut être validée (les cases remplies, pas de correction
                   en cours) : Valider n'est grisé que s'il est faux ;
      occupe       vrai pendant que Giac corrige ;
      onvalider    appelé par la touche Valider, ou par Entrée dans la dernière case ;
      avertissement un message à montrer juste sous les cases (« Une case est restée vide. »),
                   ou null. Sous les cases, et pas sous le pavé : sur un téléphone, le bas du
                   pavé est souvent le bas de l'écran ;
      touches      le jeu de touches (le seul, pour l'instant : « nombres exacts »).
  */
  let {
    sorte, x = $bindable(""), y = $bindable(""), n = $bindable(""),
    lectureSeule = false, peutValider = false, occupe = false, onvalider, avertissement = null,
    touches = PAVE_NOMBRES_EXACTS,
  } = $props();

  // Le chargement de MathLive : « charge » (en cours), « pret », ou « rate ».
  let etat = $state("charge");
  // Les cases (des ChampMath), dans l'ordre : [x, y] pour un couple, [n] pour un nombre. Un
  // tableau ordinaire, pas un $state : il ne sert pas à l'affichage, seulement à agir().
  const champs = [];
  // Le rang de la case active (0 pour x ou n, 1 pour y).
  let actif = 0;
  // Le nombre de cases de la réponse.
  let nombreDeCases = $derived(sorte === "couple" ? 2 : 1);

  onMount(async () => {
    try {
      await chargerMathLive();
      etat = "pret";
    } catch {
      etat = "rate";
    }
  });

  /*
    Une touche du pavé a été touchée.
    Reçoit : action : son action (touches.js).
    Valider valide ; une flèche au bout d'une case change de case ; le reste écrit dans la case
    active. Avant que MathLive ne soit chargé, ou après la correction, rien ne se passe.
  */
  function agir(action) {
    if (action.sorte === "valider") { onvalider?.(); return; }
    const champ = champs[actif];
    if (!champ || lectureSeule) return;
    const but = ouVaLaFleche(action, champ.curseur(), actif, nombreDeCases);
    if (but.sorte === "champ") champs[but.rang]?.prendreLeCurseurAu(but.bout);
    else champ.ecrire(action);
  }

  /*
    Entrée dans une case, au clavier de l'ordinateur.
    Reçoit : rang : le rang de la case.
    Dans la case x, elle passe à la case y ; dans la dernière case, elle valide.
  */
  function entree(rang) {
    if (rang < nombreDeCases - 1) champs[rang + 1]?.prendreLeCurseurAu("debut");
    else onvalider?.();
  }
</script>

<div class="saisie">
  {#if etat === "rate"}
    <p class="avertissement" role="alert">Le clavier n'a pas pu se charger.</p>
    <button type="button" class="bouton-secondaire" onclick={() => location.reload()}>Recharger la page</button>
  {:else}
    <div class="cases">
      {#if sorte === "couple"}
        <span class="signe">(</span>
        <span class="case">
          {#if etat === "pret"}
            <ChampMath bind:this={champs[0]} bind:valeur={x} etiquette="L'abscisse" {lectureSeule} prendLeCurseur onactif={() => (actif = 0)} onentree={() => entree(0)} />
          {:else}<span class="attente"></span>{/if}
        </span>
        <span class="signe">;</span>
        <span class="case">
          {#if etat === "pret"}
            <ChampMath bind:this={champs[1]} bind:valeur={y} etiquette="L'ordonnée" {lectureSeule} onactif={() => (actif = 1)} onentree={() => entree(1)} />
          {:else}<span class="attente"></span>{/if}
        </span>
        <span class="signe">)</span>
      {:else}
        <span class="case">
          {#if etat === "pret"}
            <ChampMath bind:this={champs[0]} bind:valeur={n} etiquette="La réponse" {lectureSeule} prendLeCurseur onactif={() => (actif = 0)} onentree={() => entree(0)} />
          {:else}<span class="attente"></span>{/if}
        </span>
      {/if}
    </div>

    {#if avertissement}<p class="avertissement" role="alert">{avertissement}</p>{/if}

    {#if !lectureSeule}
      <!-- Seulement avec une souris : sur un téléphone, « ton clavier » ferait chercher celui du
           téléphone, qui reste fermé. Les touches suffisent. -->
      <p class="aide-souris">Les touches, ou ton clavier : / fait une fraction, sqrt une racine, ^ une puissance.</p>
      <Pave {touches} {peutValider} {occupe} onaction={agir} />
    {/if}
  {/if}
</div>

<style>
  .saisie { display: grid; gap: 10px; }
  .cases { display: flex; align-items: center; gap: 6px; font-size: 22px; }
  .case { flex: 1; min-width: 0; }
  .signe { color: var(--encre); }
  /* La case en attendant MathLive : la même taille que la vraie. */
  .attente { display: block; box-sizing: border-box; min-height: 48px; border: 2px solid var(--trait); border-radius: 10px; background: var(--carte); }
  .aide-souris { display: none; margin: 0; color: var(--encre-douce); font-size: 13px; }
  @media (hover: hover) and (pointer: fine) {
    .aide-souris { display: block; }
  }
  .avertissement { margin: 0; padding: 8px 12px; border-radius: 10px; border-left: 4px solid #b8612a; background: #fbefe4; font-size: 15px; }
</style>
