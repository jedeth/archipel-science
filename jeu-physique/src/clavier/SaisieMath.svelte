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
      rien ne saute quand les vraies arrivent. Si le chargement rate, il le dit, avec deux
      boutons : réessayer (on garde l'exercice) ou recharger la page.
    - Il sait quelle case a le curseur (la « case active ») : c'est là qu'écrit une touche.
    - Il applique les flèches (ouVaLaFleche, dans touches.js) : au bout de la case x, → passe à
      la case y ; au début de la case y, ← revient à la case x.
    - Entrée, au clavier de l'ordinateur, passe de la case x à la case y, puis valide.
    - Après la correction (lectureSeule), les cases restent affichées et le pavé s'en va : le
      verdict et le bouton « Suivant » de l'écran prennent sa place.

  L'ÉCRITURE « ax + b » (la séance commune, 20 décembre 2026) : un couple dont l'attendu porte
  ecriture = "affine" (réduire, développer, en 4e) se montre « ☐ x + ☐ » au lieu de « ( ☐ ; ☐ ) ».
  Les deux cases restent x et y : la correction ne change pas.
  Deux écritures de plus le 23 décembre 2026 (l'entraînement de 4e, lot 1) : « scientifique », « ☐ × 10^☐ »
  (la case de l'exposant relevée) ; « membres », deux nombres nommés l'un sous l'autre (le carré du plus
  grand côté, la somme des carrés des deux autres : Pythagore réciproque).

  Ce qu'il ne fait pas : corriger. L'écran le fait, avec jugerDesChamps (../olympiade/gabarits.js),
  sur le LaTeX des cases qu'il reçoit par bind:x, bind:y, bind:n.
-->
<script>
  import { onMount, untrack } from "svelte";
  import ChampMath from "./ChampMath.svelte";
  import Pave from "./Pave.svelte";
  import { PAVE_NOMBRES_EXACTS, ouVaLaFleche } from "./touches.js";
  import { chargerMathLive } from "./mathlive.js";
  import Formule from "../composants/Formule.svelte";
  import { outilCalculatrice, basculerLaCalculatrice } from "./outil-calculatrice.svelte.js";

  /*
    Ce que donne l'écran :
      sorte        « couple » (deux cases) ou « nombre » (une case) : la sorte de l'attendu ;
      x, y, n      le LaTeX des cases, lus et écrits (bind:x, bind:y pour un couple, bind:n) ;
      lectureSeule vrai après la correction ;
      peutValider  vrai quand la réponse peut être validée (les cases remplies ; dans la séance,
                   aussi : pas de correction en cours) ;
      occupe       vrai pendant que Giac corrige : Valider est grisé, et les cases sont figées.
                   (Valider est grisé quand peutValider est faux OU qu'occupe est vrai.) ;
      onvalider    appelé par la touche Valider, ou par Entrée dans la dernière case ;
      avertissement un message à montrer juste sous les cases (« Une case est restée vide. »),
                   ou null. Sous les cases, et pas sous le pavé : sur un téléphone, le bas du
                   pavé est souvent le bas de l'écran ;
      rappel       le rappel d'une case vide (« Il reste une case vide… », rappelDeCaseVide), ou null.
                   LE JEU NE JUGE QU'UNE RÉPONSE RENDUE (25/12/2026, « Les derniers fils de la V2 », § 2) :
                   aucun message tant que l'élève n'a pas essayé de valider, en touchant Valider grisé ou
                   par Entrée dans la dernière case. Ni la première case remplie (23/12), ni quitter les
                   cases (toucher l'énoncé, lever les yeux), ni passer d'une case à l'autre ne le montrent ;
      touches      le jeu de touches : PAVE_NOMBRES_EXACTS, ou PAVE_CHIFFRES pour le CE2 (touches.js) ;
      ecriture     « affine » pour montrer un couple « ☐ x + ☐ » ; rien sinon ;
      grandeur     pour un nombre : le nom de la grandeur, en LaTeX, écrit devant la case (« v »,
                   « \sin i_2 ») ; null sinon (la physique de 2nde, 22 décembre 2026) ;
      unite        pour un nombre : l'unité écrite après la case (« m/s ») ; null sinon. Elle n'est pas
                   tapée : l'énoncé l'impose ;
      raccourciCalculatrice  vrai pour poser le bouton de la calculatrice au-dessus du pavé (25/12/2026 :
                   « Ma séance » et l'Olympiade). La pastille flottante se retire tant qu'il est là. Faux
                   par défaut : la calculatrice elle-même tape dans une SaisieMath.
  */
  let {
    sorte, ecriture = null, grandeur = null, unite = null, x = $bindable(""), y = $bindable(""), n = $bindable(""),
    lectureSeule = false, peutValider = false, occupe = false, onvalider, avertissement = null, rappel = null,
    touches = PAVE_NOMBRES_EXACTS, raccourciCalculatrice = false,
  } = $props();

  // La saisie a posé son bouton de calculatrice : la pastille flottante se retire, le temps qu'elle est là.
  // (untrack : l'effet ne dépend pas du compte qu'il change ; sinon il se relancerait sans fin.)
  $effect(() => {
    if (!raccourciCalculatrice) return;
    untrack(() => { outilCalculatrice.places += 1; });
    return () => untrack(() => { outilCalculatrice.places -= 1; });
  });

  // Le rappel a-t-il été demandé (l'élève a essayé de valider : Valider grisé, ou Entrée dans la dernière
  // case) ? Il s'oublie dès qu'il n'y a plus rien à rappeler (les deux cases remplies, ou toutes deux
  // vides : un autre exercice). Depuis le 25/12/2026, quitter les cases ne le demande plus.
  let rappelDemande = $state(false);
  $effect(() => { if (rappel === null) rappelDemande = false; });
  // Ce que montre la ligne sous les cases : l'avertissement de l'écran d'abord, sinon le rappel demandé.
  let ligneSousLesCases = $derived(avertissement ?? (rappelDemande ? rappel : null));

  // Le chargement de MathLive : « charge » (en cours), « pret », ou « rate ».
  let etat = $state("charge");
  // Les cases (des ChampMath), dans l'ordre : [x, y] pour un couple, [n] pour un nombre. Un
  // tableau ordinaire, pas un $state : il ne sert pas à l'affichage, seulement à agir().
  const champs = [];
  // Le rang de la case active (0 pour x ou n, 1 pour y).
  let actif = 0;
  // Le nombre de cases de la réponse.
  let nombreDeCases = $derived(sorte === "couple" ? 2 : 1);

  /*
    Charge MathLive (une seule fois pour tout le jeu : mathlive.js le garde), puis montre les cases.
    Appelée à l'arrivée de la réponse, et par le bouton « Réessayer » si le chargement a raté :
    mathlive.js oublie un échec, et l'essai suivant refait la demande. Réessayer garde l'exercice
    et la série en cours ; recharger la page les perdrait.
  */
  async function charger() {
    etat = "charge";
    try {
      await chargerMathLive();
      etat = "pret";
    } catch {
      etat = "rate";
    }
  }

  onMount(charger);

  /*
    Une touche du pavé a été touchée.
    Reçoit : action : son action (touches.js).
    Valider valide ; une flèche au bout d'une case change de case ; le reste écrit dans la case
    active. Avant que MathLive ne soit chargé, pendant la correction ou après elle, rien ne se
    passe.
  */
  function agir(action) {
    if (action.sorte === "valider") { valider(); return; }
    const champ = champs[actif];
    if (!champ || lectureSeule || occupe) return;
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
    else valider();
  }

  /*
    Valider : chaque case recopie d'abord ce qu'elle contient (relire, dans ChampMath), puis
    l'écran juge. Sans cela, une Entrée tapée juste après la dernière touche ferait juger la
    valeur d'avant cette touche.
  */
  function valider() {
    for (const champ of champs) champ?.relire();
    // Une réponse rendue avec une case vide (Entrée dans la dernière case, 25/12/2026) : comme Valider grisé,
    // le rappel dit pourquoi rien ne se passe. L'écran, lui, ne juge pas (peutValider est faux).
    if (!peutValider && !occupe) rappelDemande = true;
    onvalider?.();
  }
</script>

<div class="saisie">
  {#if etat === "rate"}
    <p class="avertissement" role="alert">Le clavier n'a pas pu se charger.</p>
    <button type="button" class="bouton-principal" onclick={charger}>Réessayer</button>
    <button type="button" class="bouton-secondaire" onclick={() => location.reload()}>Recharger la page</button>
  {:else}
    <div class="cases">
      {#if sorte === "couple" && ecriture === "affine"}
        <span class="case">
          {#if etat === "pret"}
            <ChampMath bind:this={champs[0]} bind:valeur={x} etiquette="Le nombre devant x" {lectureSeule} fige={occupe} prendLeCurseur onactif={() => (actif = 0)} onentree={() => entree(0)} />
          {:else}<span class="attente"></span>{/if}
        </span>
        <span class="signe">x +</span>
        <span class="case">
          {#if etat === "pret"}
            <ChampMath bind:this={champs[1]} bind:valeur={y} etiquette="Le nombre seul" {lectureSeule} fige={occupe} onactif={() => (actif = 1)} onentree={() => entree(1)} />
          {:else}<span class="attente"></span>{/if}
        </span>
      {:else if sorte === "couple" && ecriture === "scientifique"}
        <!-- L'écriture scientifique (23/12/2026) : « ☐ × 10^☐ », la case de l'exposant en haut à droite. -->
        <span class="case">
          {#if etat === "pret"}
            <ChampMath bind:this={champs[0]} bind:valeur={x} etiquette="Le nombre entre 1 et 10" {lectureSeule} fige={occupe} prendLeCurseur onactif={() => (actif = 0)} onentree={() => entree(0)} />
          {:else}<span class="attente"></span>{/if}
        </span>
        <span class="signe">× 10</span>
        <span class="case exposant" data-case-exposant>
          {#if etat === "pret"}
            <ChampMath bind:this={champs[1]} bind:valeur={y} etiquette="L'exposant de 10" {lectureSeule} fige={occupe} onactif={() => (actif = 1)} onentree={() => entree(1)} />
          {:else}<span class="attente"></span>{/if}
        </span>
      {:else if sorte === "couple" && ecriture === "canonique"}
        <!-- La forme canonique (23/12/2026, l'étape p11) : « (x + ☐)² + ☐ » ; un moins se tape dans la case. -->
        <span class="signe">(x +</span>
        <span class="case">
          {#if etat === "pret"}
            <ChampMath bind:this={champs[0]} bind:valeur={x} etiquette="Le nombre dans la parenthèse" {lectureSeule} fige={occupe} prendLeCurseur onactif={() => (actif = 0)} onentree={() => entree(0)} />
          {:else}<span class="attente"></span>{/if}
        </span>
        <span class="signe">)² +</span>
        <span class="case">
          {#if etat === "pret"}
            <ChampMath bind:this={champs[1]} bind:valeur={y} etiquette="Le nombre seul" {lectureSeule} fige={occupe} onactif={() => (actif = 1)} onentree={() => entree(1)} />
          {:else}<span class="attente"></span>{/if}
        </span>
      {:else if sorte === "couple" && ecriture === "solutions"}
        <!-- Les deux solutions d'une équation (le produit nul, 23/12/2026), dans n'importe quel ordre. -->
        <span class="signe">x =</span>
        <span class="case">
          {#if etat === "pret"}
            <ChampMath bind:this={champs[0]} bind:valeur={x} etiquette="Une solution" {lectureSeule} fige={occupe} prendLeCurseur onactif={() => (actif = 0)} onentree={() => entree(0)} />
          {:else}<span class="attente"></span>{/if}
        </span>
        <span class="signe">ou x =</span>
        <span class="case">
          {#if etat === "pret"}
            <ChampMath bind:this={champs[1]} bind:valeur={y} etiquette="L'autre solution" {lectureSeule} fige={occupe} onactif={() => (actif = 1)} onentree={() => entree(1)} />
          {:else}<span class="attente"></span>{/if}
        </span>
      {:else if sorte === "couple" && ecriture === "membres"}
        <!-- Deux nombres nommés (Pythagore réciproque, 23/12/2026), l'un sous l'autre. Les noms ne disent
             pas quel côté est le plus grand : c'est à l'élève de le trouver. -->
        <span class="membres">
          <span class="membre"><span class="nom-membre">le plus grand côté au carré</span>
            <span class="case">
              {#if etat === "pret"}
                <ChampMath bind:this={champs[0]} bind:valeur={x} etiquette="Le carré du plus grand côté" {lectureSeule} fige={occupe} prendLeCurseur onactif={() => (actif = 0)} onentree={() => entree(0)} />
              {:else}<span class="attente"></span>{/if}
            </span>
          </span>
          <span class="membre"><span class="nom-membre">la somme des carrés des deux autres</span>
            <span class="case">
              {#if etat === "pret"}
                <ChampMath bind:this={champs[1]} bind:valeur={y} etiquette="La somme des carrés des deux autres côtés" {lectureSeule} fige={occupe} onactif={() => (actif = 1)} onentree={() => entree(1)} />
              {:else}<span class="attente"></span>{/if}
            </span>
          </span>
        </span>
      {:else if sorte === "couple"}
        <span class="signe">(</span>
        <span class="case">
          {#if etat === "pret"}
            <ChampMath bind:this={champs[0]} bind:valeur={x} etiquette="L'abscisse" {lectureSeule} fige={occupe} prendLeCurseur onactif={() => (actif = 0)} onentree={() => entree(0)} />
          {:else}<span class="attente"></span>{/if}
        </span>
        <span class="signe">;</span>
        <span class="case">
          {#if etat === "pret"}
            <ChampMath bind:this={champs[1]} bind:valeur={y} etiquette="L'ordonnée" {lectureSeule} fige={occupe} onactif={() => (actif = 1)} onentree={() => entree(1)} />
          {:else}<span class="attente"></span>{/if}
        </span>
        <span class="signe">)</span>
      {:else}
        {#if grandeur}<span class="signe grandeur"><Formule latex={grandeur + " ="} /></span>{/if}
        <span class="case">
          {#if etat === "pret"}
            <ChampMath bind:this={champs[0]} bind:valeur={n} etiquette={unite ? `La réponse, en ${unite}` : "La réponse"} {lectureSeule} fige={occupe} prendLeCurseur onactif={() => (actif = 0)} onentree={() => entree(0)} />
          {:else}<span class="attente"></span>{/if}
        </span>
        {#if unite}<span class="signe unite">{unite}</span>{/if}
      {/if}
    </div>

    {#if ligneSousLesCases}<p class="avertissement" role="alert">{ligneSousLesCases}</p>{/if}

    <!-- La calculatrice, posée au-dessus du pavé plutôt que flottante (25/12/2026) : la pastille passait
         sur les touches « 1 » et « 0 ». Seulement si l'écran le demande et que l'outil est sur l'écran. -->
    {#if raccourciCalculatrice && outilCalculatrice.monte}
      <button type="button" class="bouton-secondaire calculatrice-du-pave" data-calculatrice-du-pave aria-expanded={outilCalculatrice.ouvert} onclick={basculerLaCalculatrice}>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <rect x="5" y="2.5" width="14" height="19" rx="2.5" fill="none" stroke="currentColor" stroke-width="2" />
          <rect x="8" y="5.5" width="8" height="4" rx="1" fill="currentColor" />
          <circle cx="9.5" cy="13.5" r="1.3" fill="currentColor" /><circle cx="14.5" cy="13.5" r="1.3" fill="currentColor" />
          <circle cx="9.5" cy="18" r="1.3" fill="currentColor" /><circle cx="14.5" cy="18" r="1.3" fill="currentColor" />
        </svg>
        {outilCalculatrice.ouvert ? "Fermer la calculatrice" : "Calculatrice"}
      </button>
    {/if}

    {#if !lectureSeule}
      <!-- Seulement avec une souris : sur un téléphone, « ton clavier » ferait chercher celui du
           téléphone, qui reste fermé. Les touches suffisent. -->
      <p class="aide-souris">{touches === PAVE_NOMBRES_EXACTS ? "Les touches, ou ton clavier : / fait une fraction, sqrt une racine, ^ une puissance." : "Les touches, ou les chiffres de ton clavier."}</p>
      <Pave {touches} {peutValider} {occupe} onaction={agir} onvaliderGrise={() => (rappelDemande = true)} />
    {/if}
  {/if}
</div>

<style>
  .saisie { display: grid; gap: 10px; }
  .cases { display: flex; align-items: center; gap: 6px; font-size: 22px; }
  .case { flex: 1; min-width: 0; }
  .signe { color: var(--encre); white-space: nowrap; }
  /* L'écriture scientifique : la case de l'exposant, plus étroite, relevée comme un exposant. */
  .case.exposant { flex: 0 0 34%; align-self: flex-start; margin-top: -14px; }
  /* Deux nombres nommés, l'un sous l'autre, leur nom au-dessus de leur case. */
  .membres { display: grid; gap: 8px; width: 100%; }
  .membre { display: grid; gap: 2px; }
  .nom-membre { font-size: 14px; color: var(--encre-douce); }
  /* La case en attendant MathLive : la même taille que la vraie. */
  .attente { display: block; box-sizing: border-box; min-height: 48px; border: 2px solid var(--trait); border-radius: 10px; background: var(--carte); }
  .aide-souris { display: none; margin: 0; color: var(--encre-douce); font-size: 13px; }
  @media (hover: hover) and (pointer: fine) {
    .aide-souris { display: block; }
  }
  .avertissement { margin: 0; padding: 8px 12px; border-radius: 10px; border-left: 4px solid #b8612a; background: #fbefe4; font-size: 15px; }
  /* Le bouton de la calculatrice, au-dessus du pavé, à gauche : discret, mais assez grand pour un doigt. */
  .calculatrice-du-pave { justify-self: start; display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 14px; font-size: 15px; }
</style>
