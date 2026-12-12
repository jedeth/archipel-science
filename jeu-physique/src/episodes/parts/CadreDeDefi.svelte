<!--
  ÎLE « LES PARTS DU GÂTEAU » — COMPOSANT « CADRE DE DÉFI »
  =========================================================
  Le cadre commun aux défis de « À toi » : le rang du défi, sa consigne, puis ce que le défi
  y met (un dessin, des boutons), puis le verdict.

  LA RÈGLE DU JEU : un défi raté se rejoue tout de suite. Le bouton pour avancer n'apparaît
  donc que si le verdict est juste. Un verdict faux explique, et laisse la main.

  Utilisation :
    <CadreDeDefi rang={0} consigne="Sers un quart de tarte." {verdict} auSuivant={…}>
      … le dessin et les boutons du défi …
    </CadreDeDefi>
-->
<script>
  let {
    rang,                  // 0 pour le premier défi
    total = 3,             // le nombre de défis de l'étape
    consigne,              // ce qu'on demande
    verdict = null,        // null tant que le joueur n'a pas répondu ; sinon { juste, texte }.
                           // { juste: true, fini: false } : c'est bon, mais le défi continue
    auSuivant,             // la fonction appelée par le bouton, une fois le défi réussi
    children               // le contenu du défi
  } = $props();

  let dernier = $derived(rang === total - 1);
</script>

<div class="ecran">
  <p class="rang">À toi · défi {rang + 1} sur {total}{#if dernier}, le piège{/if}</p>
  <div class="ecran-consigne">{consigne}</div>

  {@render children()}

  <div class="ecran-panneau">
    {#if verdict !== null}
      <!-- role="status" : un lecteur d'écran lit le verdict dès qu'il s'affiche. -->
      <p class="ecran-encadre verdict" class:juste={verdict.juste} role="status">{verdict.texte}</p>
      {#if verdict.juste && verdict.fini !== false}
        <button class="bouton-principal" onclick={auSuivant}>{dernier ? "J'ai fini" : "Défi suivant"}</button>
      {/if}
    {/if}
  </div>
</div>

<style>
  .rang { margin: 4px 2px 6px 2px; font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--encre-douce); }
  .verdict { margin: 0; border-left: 5px solid var(--admise); }
  .verdict.juste { border-left-color: #2e7d32; }
</style>
