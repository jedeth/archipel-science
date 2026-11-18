<!--
  COMPOSANT « CE QU'ON ADMET »
  ============================
  Règle du cadrage : « ce qui est admis est dit au joueur ». Ce bloc repliable donne la
  liste de ce qu'une scène admet ou simplifie, sans encombrer l'écran.

  Utilisation :
    <Admis phrases={["Ici, pas de frottement.", "Ici, le ressort ne pèse rien."]} />
-->
<script>
  let {
    phrases,                          // la liste des phrases à montrer
    titre = "Ce qu'on admet ici"      // le texte de la ligne que l'on touche pour ouvrir
  } = $props();
</script>

<!-- <details> est un bloc repliable fourni par le navigateur : on touche la ligne
     <summary> pour l'ouvrir ou le refermer. Aucun code n'est nécessaire. -->
<details class="admis">
  <summary>{titre}</summary>
  <ul>
    {#each phrases as phrase (phrase)}
      <li>{phrase}</li>
    {/each}
  </ul>
</details>

<style>
  .admis {
    align-self: stretch;
    padding: 6px 8px;
    border-left: 4px solid var(--admise);
    border-radius: 6px;
    background: var(--carte);
    font-size: 13px;
  }

  .admis summary {
    /* De la marge au-dessus et au-dessous : la ligne est assez haute pour être touchée
       sans viser. Le navigateur dessine devant elle un petit triangle, qui montre
       que le bloc s'ouvre. */
    padding: 7px 0;
    font-weight: 700;
    color: var(--admise);
    cursor: pointer;
  }

  .admis ul {
    margin: 4px 0 0 0;
    padding-left: 16px;
  }

  .admis li {
    margin-bottom: 4px;
  }
</style>
