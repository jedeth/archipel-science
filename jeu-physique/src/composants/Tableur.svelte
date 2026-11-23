<!--
  LE PETIT TABLEUR : L'AFFICHAGE
  ==============================
  Une grille de cases, une barre qui montre ce qui est écrit dans la case choisie, et un
  clavier intégré pour écrire une formule sans le clavier du téléphone.

  Comment on s'en sert :
    1. on touche une case : elle est choisie, la barre montre ce qui y est écrit ;
    2. on touche « Modifier » : le clavier apparaît ;
    3. on écrit, par exemple  = ( B3 − B2 ) ÷ 0,05 . Pour citer une case, on la touche
       dans la grille : son nom s'ajoute à la formule ;
    4. « Valider » : la case affiche le résultat ;
    5. « Recopier vers le bas » : la formule est recopiée dans les cases du dessous, et
       les numéros de ligne qu'elle cite suivent.
  Sur un ordinateur, le clavier ordinaire marche aussi (Entrée pour valider, Échap pour annuler).

  LES FONCTIONS (ajout du 23 novembre 2026). Si le parent donne une liste « fonctions »,
  par exemple ["cos", "racine"], une rangée de touches en plus apparaît au-dessus du
  clavier : toucher « cos » écrit « cos( ». Il reste à écrire ce qu'il y a dedans, puis « ) ».

  Ce composant ne garde PAS la feuille : il la reçoit, et quand le joueur la change, il
  appelle « auChangement » avec la nouvelle feuille. C'est le parent qui la range.
  Les calculs sont dans src/lib/tableur.js.

  Utilisation :
    <Tableur colonnes={[{ lettre: "A", titre: "image", unite: "", decimales: 0 }, …]}
             derniereLigne={22} feuille={feuille} auChangement={(f) => { feuille = f; }}
             modifiable={(nom) => nom.startsWith("C")}
             finDeRecopie={(nom) => (nom === "C2" ? 21 : null)}
             bind:choisie />
-->
<script>
  import { formaterNombre } from "../lib/valeurs.js";
  import { calculerLaFeuille, recopierVersLeBas, estUneFormule } from "../lib/tableur.js";

  let {
    colonnes,                     // les colonnes : [{ lettre, titre, unite, decimales }, …]
    premiereLigne = 2,            // le numéro de la première ligne de cases
    derniereLigne,                // le numéro de la dernière ligne
    feuille,                      // ce qui est écrit dans les cases : { B2: "5", C2: "=(B3-B2)/0,05" }
    auChangement = () => {},      // appelée avec la nouvelle feuille quand le joueur écrit ou recopie
    modifiable = () => false,     // modifiable("C2") : le joueur a-t-il le droit d'écrire dans cette case ?
    finDeRecopie = () => null,    // finDeRecopie("C2") : jusqu'à quelle ligne on peut recopier, ou null
    choisie = $bindable(null),    // le nom de la case choisie (le parent peut le lire et le changer)
    hauteur = 232,                // la hauteur de la grille, en points ; au-delà, elle défile
    fonctions = []                // les fonctions proposées au clavier : ["cos", "sin", "racine"]
  } = $props();

  // Ce que le joueur est en train d'écrire, ou null s'il n'écrit pas.
  let saisie = $state(null);

  // Les numéros des lignes : [2, 3, 4, …, derniereLigne].
  let lignes = $derived(
    Array.from({ length: derniereLigne - premiereLigne + 1 }, (rien, i) => premiereLigne + i)
  );

  // Ce que valent toutes les cases : recalculé chaque fois que la feuille change.
  let valeurs = $derived(calculerLaFeuille(feuille));

  // Le texte affiché dans une case : rien, un nombre à la française, ou une erreur (#…).
  function afficher(nom, decimales) {
    const valeur = valeurs[nom];
    if (valeur === undefined || valeur === null) return "";
    if (typeof valeur === "string") return valeur;
    return formaterNombre(valeur, decimales).replace("-", "−");     // le vrai signe moins
  }

  // Le joueur touche une case de la grille.
  function toucher(nom) {
    if (saisie !== null && nom !== choisie) {
      saisie = saisie + nom;          // il écrit : le nom de la case s'ajoute à sa formule
    } else if (saisie === null) {
      choisie = nom;                  // il n'écrit pas : la case devient la case choisie
    }
  }

  function modifier() {
    saisie = feuille[choisie] ?? "";  // on repart de ce qui est déjà écrit dans la case
  }

  // Une touche du clavier intégré.
  function taper(touche) {
    if (touche === "⌫") saisie = saisie.slice(0, -1);       // efface le dernier caractère
    else if (touche === "C") saisie = "";                    // efface tout
    else saisie = saisie + touche;
  }

  function valider() {
    const nouvelle = { ...feuille };
    if (saisie.trim() === "") delete nouvelle[choisie];      // une case vidée n'est plus rangée
    else nouvelle[choisie] = saisie.trim();
    saisie = null;
    auChangement(nouvelle);
  }

  function annuler() {
    saisie = null;
  }

  function recopier() {
    auChangement(recopierVersLeBas(feuille, choisie, finDeRecopie(choisie)));
  }

  // Le clavier d'un ordinateur, quand le joueur est en train d'écrire.
  function clavier(evenement) {
    if (saisie === null) return;
    const touche = evenement.key;
    if (touche === "Enter") valider();
    else if (touche === "Escape") annuler();
    else if (touche === "Backspace") taper("⌫");
    else if (/^[0-9a-zA-Z=+\-*/^(),.]$/.test(touche)) taper(touche.toUpperCase());
    else return;                      // une autre touche : on laisse le navigateur faire
    evenement.preventDefault();       // la touche a servi : le navigateur ne doit rien en faire d'autre
  }

  // Les touches du clavier intégré, rangée par rangée. « nom » est ce que lit un lecteur d'écran.
  const TOUCHES = [
    { t: "7" }, { t: "8" }, { t: "9" }, { t: "÷", nom: "divisé par" }, { t: "(", nom: "parenthèse ouvrante" },
    { t: "4" }, { t: "5" }, { t: "6" }, { t: "×", nom: "multiplié par" }, { t: ")", nom: "parenthèse fermante" },
    { t: "1" }, { t: "2" }, { t: "3" }, { t: "−", nom: "moins" }, { t: "⌫", nom: "effacer le dernier caractère" },
    { t: "0" }, { t: ",", nom: "virgule" }, { t: "=", nom: "égal" }, { t: "+", nom: "plus" }, { t: "C", nom: "tout effacer" },
  ];

  let peutModifier = $derived(choisie !== null && modifiable(choisie));
  let peutRecopier = $derived(
    choisie !== null && finDeRecopie(choisie) !== null && feuille[choisie] !== undefined
  );
</script>

<!-- svelte:window : on écoute le clavier de l'ordinateur sur toute la page. -->
<svelte:window onkeydown={clavier} />

<div class="tableur">
  <!-- La grille. Si elle est plus haute que « hauteur », elle défile à l'intérieur de son cadre. -->
  <div class="grille" style="max-height: {hauteur}px">
    <table>
      <thead>
        <tr>
          <th class="coin"></th>
          {#each colonnes as colonne (colonne.lettre)}
            <!-- scope="col" : pour un lecteur d'écran, cet en-tête décrit toute sa colonne. -->
            <th scope="col">
              <span class="lettre">{colonne.lettre}</span>
              <span class="titre">{colonne.titre}</span>
              <span class="unite">{colonne.unite}</span>
            </th>
          {/each}
        </tr>
      </thead>
      <tbody>
        {#each lignes as ligne (ligne)}
          <tr>
            <th scope="row">{ligne}</th>
            {#each colonnes as colonne (colonne.lettre)}
              {@const nom = colonne.lettre + ligne}
              {@const texte = afficher(nom, colonne.decimales)}
              <td>
                <!-- Chaque case est un bouton : on peut la toucher, et un lecteur d'écran la nomme. -->
                <button class="case" data-case={nom}
                        class:choisie={nom === choisie}
                        class:ouverte={modifiable(nom)}
                        class:erreur={texte.startsWith("#")}
                        aria-label={nom + " : " + (texte === "" ? "vide" : texte)}
                        onclick={() => toucher(nom)}>{texte}</button>
              </td>
            {/each}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>

  <!-- La barre : le nom de la case choisie, et ce qui y est écrit (pas ce qu'elle vaut). -->
  <div class="barre" aria-live="polite">
    {#if choisie === null}
      <span class="aide">Touche une case.</span>
    {:else}
      <span class="nom">{choisie}</span>
      <span class="contenu" class:en-cours={saisie !== null}>{saisie ?? feuille[choisie] ?? ""}{#if saisie !== null}<span class="curseur">|</span>{/if}</span>
    {/if}
  </div>

  {#if saisie === null}
    <div class="actions">
      <button class="bouton-secondaire" onclick={modifier} disabled={!peutModifier}>Modifier</button>
      <button class="bouton-secondaire" onclick={recopier} disabled={!peutRecopier}>Recopier vers le bas</button>
    </div>
    {#if choisie !== null && !peutModifier}
      <p class="aide">Cette case n'est pas à toi : on ne peut pas la modifier.</p>
    {/if}
  {:else}
    <p class="aide">Pour citer une case, touche-la dans la grille.
      {#if !estUneFormule(saisie) && saisie !== ""}Une formule commence par le signe =.{/if}</p>
    {#if fonctions.length > 0}
      <!-- Les touches des fonctions : chacune écrit son nom suivi d'une parenthèse ouvrante. -->
      <div class="fonctions" role="group" aria-label="Fonctions du tableur">
        {#each fonctions as fonction (fonction)}
          <button class="touche" onclick={() => taper(fonction + "(")}>{fonction}(</button>
        {/each}
      </div>
    {/if}
    <div class="clavier" role="group" aria-label="Clavier du tableur">
      {#each TOUCHES as touche (touche.t)}
        <button class="touche" aria-label={touche.nom ?? touche.t} onclick={() => taper(touche.t)}>{touche.t}</button>
      {/each}
    </div>
    <div class="actions">
      <button class="bouton-secondaire" onclick={annuler}>Annuler</button>
      <button class="bouton-principal" onclick={valider}>Valider</button>
    </div>
  {/if}
</div>

<style>
  .tableur {
    display: flex;
    flex-direction: column;
    gap: 8px;
    align-self: stretch;
  }
  .grille {
    overflow: auto;                 /* la grille défile dans son cadre, en hauteur comme en largeur */
    border: 1px solid var(--trait);
    border-radius: 8px;
    background: var(--carte);
  }
  table {
    width: 100%;
    border-collapse: collapse;      /* les traits des cases voisines se confondent */
    table-layout: fixed;            /* toutes les colonnes ont la même largeur */
    font-size: 12px;
  }
  thead th {
    position: sticky;               /* l'en-tête reste visible quand la grille défile */
    top: 0;
    z-index: 1;
    background: var(--fond);
    padding: 3px 2px;
    font-weight: 400;
    border-bottom: 1px solid var(--trait);
  }
  thead th span {
    display: block;
    line-height: 1.15;
  }
  .lettre { font-weight: 700; }
  .titre { font-size: 11px; }
  .unite { font-size: 10px; color: var(--encre-douce); min-height: 11px; }
  .coin { width: 26px; }
  tbody th {
    width: 26px;
    font-weight: 400;
    color: var(--encre-douce);
    background: var(--fond);
    border-right: 1px solid var(--trait);
  }
  td {
    padding: 0;
    border: 1px solid var(--trait);
  }
  .case {
    display: block;
    width: 100%;
    min-height: 28px;
    padding: 2px 4px;
    border: none;
    background: transparent;
    color: var(--encre);
    font: inherit;
    text-align: right;              /* les nombres s'alignent à droite, comme dans un tableur */
    cursor: pointer;
  }
  /* Les cases où le joueur a le droit d'écrire ont un fond légèrement teinté. */
  .case.ouverte { background: color-mix(in srgb, var(--action) 9%, transparent); }
  .case.erreur { color: var(--repere); font-weight: 600; }
  .case.choisie { outline: 2px solid var(--action); outline-offset: -2px; }
  .barre {
    display: flex;
    align-items: baseline;
    gap: 8px;
    min-height: 34px;
    padding: 6px 10px;
    border: 1px solid var(--trait);
    border-radius: 8px;
    background: var(--carte);
    font-size: 15px;
  }
  .nom { font-weight: 700; }
  .contenu { word-break: break-all; }
  .contenu.en-cours { color: var(--action); }
  .curseur { color: var(--encre-douce); }
  .aide { margin: 0; font-size: 12px; color: var(--encre-douce); }
  .actions {
    display: flex;
    gap: 8px;
  }
  .actions button { flex: 1; }
  .clavier {
    display: grid;
    grid-template-columns: repeat(5, 1fr);     /* cinq touches par rangée */
    gap: 6px;
  }
  .fonctions {
    display: flex;                              /* les touches des fonctions, côte à côte */
    gap: 6px;
  }
  .fonctions .touche {
    flex: 1;                                    /* elles se partagent toute la largeur */
  }
  .touche {
    min-height: 40px;
    border: 1px solid var(--trait);
    border-radius: 8px;
    background: var(--carte);
    color: var(--encre);
    font: inherit;
    font-size: 17px;
    cursor: pointer;
  }
  .touche:active { background: var(--fond); }
</style>
