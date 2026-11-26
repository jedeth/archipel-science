<!--
  L'ATELIER DES FORMULES (zone Chimiodex, étape 2 — écran d'ESSAI)
  ================================================================
  ZONE-CHIMIODEX.md, section 8 : « 2. La saisie de formule et son analyseur. » Cet écran sert
  à éprouver la saisie sur de vraies questions, avant la table de jeu complète. Il est rangé
  sous « À l'essai » dans la liste des épisodes, et s'ouvre aussi par « #labo ».

  CE QUE FAIT LE JOUEUR. Dix-neuf défis, dans l'ordre du sentier de l'île « Le laboratoire » :
    - ASSEMBLER : des atomes sont sur la table, il écrit la molécule qu'ils forment
      (ou « aucune », si aucune ne tient : il y a un piège) ;
    - FAIRE LE BILAN : des réactifs sont sur la table, il écrit ce qui sort de la réaction,
      avec les coefficients.
  Il n'y a jamais de liste où choisir : il ÉCRIT sa réponse, avec les tuiles.

  RIEN NE SE PERD. Une réponse fausse reste écrite : le jeu dit ce qui cloche, le joueur
  corrige et valide à nouveau. Il n'y a ni vies ni compteur d'erreurs.

  QUI FAIT QUOI :
    - defis.js         fabrique les défis à partir des cartes ;
    - chimiodex.js     (dans src/lib) juge une réponse et rend un verdict ;
    - phrases.js       met des mots sur le verdict ;
    - SaisieFormule    (dans src/composants) les tuiles et l'aperçu de la formule ;
    - Table, Retour, Gain : les trois morceaux d'écran, dans ce dossier.
  Ce fichier-ci est le chef d'orchestre : il sait à quel défi on en est, et quoi montrer.

  CE QUI N'EST PAS LÀ, EXPRÈS : les conditions des cartes (carte de niveau 1, énergie,
  catalyseur) sont montrées mais pas demandées, et les cartes gagnées ne sont pas rangées
  dans un album. Ce sont les étapes suivantes, et les décisions de la section 9.
-->
<script>
  import EnTete from "../../composants/EnTete.svelte";
  import SaisieFormule from "../../composants/SaisieFormule.svelte";
  import FormuleChimique from "../../composants/FormuleChimique.svelte";
  import Table from "./Table.svelte";
  import Retour from "./Retour.svelte";
  import Gain from "./Gain.svelte";
  import { jugerAssemblage, jugerBilan } from "../../lib/chimiodex.js";
  import { AUCUNE } from "../../lib/formule-chimique.js";
  import { DEFIS, questionDe, produitsSansCarte, lireLeRang, ecrireLeRang, rangDemande } from "./defis.js";
  import { retourDAssemblage, retourDuBilan, gainDeMolecule, gainDeReaction, gainDuPiege } from "./phrases.js";

  let { etapeDeDepart = null, auQuitter = null } = $props();

  // La mémoire du navigateur. Y accéder peut déjà échouer (navigation privée) : dans ce cas
  // on rend « undefined », et lireLeRang comme ecrireLeRang s'en accommodent.
  function memoire() {
    try { return window.localStorage; } catch { return undefined; }
  }

  // ---- Où on en est -----------------------------------------------------------------------
  // Le rang du défi affiché : 0 pour le premier. Quand il vaut DEFIS.length, tout est fini.
  // RACCOURCI DE DÉVELOPPEMENT : « #labo-12 » ouvre directement le douzième défi.
  // svelte-ignore state_referenced_locally
  const demande = rangDemande(etapeDeDepart);
  const retenu = lireLeRang(memoire());
  let rang = $state(demande ?? retenu);

  // true tant que le joueur revient sur un atelier entamé et n'a encore rien fait : on lui
  // propose alors de repartir du début.
  let reprise = $state(demande === null && retenu > 0 && retenu < DEFIS.length);

  let texte = $state("");        // ce que le joueur a écrit, dans le texte convenu : "2 H2O"
  let retour = $state(null);     // le dernier retour (phrases.js), ou null
  let gain = $state(null);       // la carte gagnée, quand le défi est réussi ; sinon null
  let erreurs = $state(0);       // le nombre de réponses fausses à CE défi (pour le coup de pouce)

  // $derived : recalculé tout seul quand « rang » change.
  let defi = $derived(DEFIS[rang] ?? null);
  let fini = $derived(defi === null);

  // Les molécules déjà gagnées : celles des défis d'avant. Rappelées pendant un bilan, où
  // le joueur doit retrouver leurs formules.
  let gagnees = $derived(
    DEFIS.slice(0, rang).filter((d) => d.sorte === "assemblage" && d.molecule !== null).map((d) => d.molecule)
  );

  // Pour la photosynthèse : le glucose n'a pas encore de carte, sa formule est donnée.
  let donnees = $derived(defi?.sorte === "reaction" ? produitsSansCarte(defi.reaction) : []);

  // Le bouton « Défi suivant » (rempli par bind:this), pour y poser le curseur du clavier.
  let boutonSuivant = $state(null);
  // $effect : relancé quand le bouton apparaît. Sur un ordinateur, « Entrée » passe alors
  // au défi suivant sans prendre la souris.
  $effect(() => {
    boutonSuivant?.focus({ preventScroll: true });
  });

  // La zone de la réponse (remplie par bind:this). Sur un téléphone, elle arrive SOUS les
  // tuiles, donc souvent plus bas que l'écran : le joueur validerait sans rien voir bouger.
  // On fait donc défiler la page, juste assez pour la montrer.
  //   block: "nearest" : le plus petit déplacement qui la rend visible. Déjà visible : rien.
  //   prefers-reduced-motion : si le joueur a demandé moins d'animations, pas de glissement.
  let zoneReponse = $state(null);
  $effect(() => {
    // Lire « retour » et « gain » ici relance cet effet à chaque nouvelle réponse.
    if (retour === null && gain === null) {
      return;
    }
    const sansGlisser = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    zoneReponse?.scrollIntoView({ block: "nearest", behavior: sansGlisser ? "auto" : "smooth" });
  });

  // ---- Les gestes du joueur ---------------------------------------------------------------

  function valider() {
    reprise = false;
    if (defi.sorte === "assemblage") {
      const verdict = jugerAssemblage(texte, defi.compte);
      if (verdict.verdict === "gagne") { gagner(verdict.aucune ? gainDuPiege(verdict) : gainDeMolecule(verdict.molecule)); return; }
      if (verdict.verdict === "faux") { erreurs += 1; }
      retour = retourDAssemblage(verdict);
    } else {
      const verdict = jugerBilan(texte, defi.reaction);
      if (verdict.verdict === "gagne") { gagner(gainDeReaction(verdict.reaction, verdict.points)); return; }
      if (verdict.verdict === "faux") { erreurs += 1; }
      retour = retourDuBilan(verdict, defi.reaction, erreurs);
    }
  }

  function gagner(carte) {
    gain = carte;
    retour = null;
    // On retient tout de suite que ce défi est fait : si le joueur quitte l'écran devant sa
    // carte, il reprendra au défi suivant.
    ecrireLeRang(memoire(), rang + 1);
  }

  function allerAuRang(nouveau) {
    rang = nouveau;
    texte = "";
    retour = null;
    gain = null;
    erreurs = 0;
    reprise = false;
    window.scrollTo(0, 0);
  }

  function recommencer() {
    ecrireLeRang(memoire(), 0);
    allerAuRang(0);
  }
</script>

<EnTete numero="Atelier · à l'essai" titre="L'atelier des formules" {auQuitter} />

<main>
  <div class="ecran atelier">
    {#if fini}
      <!-- ---- La fin de l'atelier ---- -->
      <p class="ecran-consigne">
        <strong>L'atelier est terminé.</strong> Tu as assemblé {gagnees.length} molécules, équilibré
        {DEFIS.filter((d) => d.sorte === "reaction").length} réactions et déjoué un piège.
      </p>
      <div class="ecran-encadre">
        <p class="rappel-titre">Tes molécules</p>
        <ul class="rappel">
          {#each gagnees as molecule (molecule.id)}
            <li><FormuleChimique texte={molecule.formule} /></li>
          {/each}
        </ul>
        <p class="rappel-titre">Tes réactions</p>
        <ul class="surnoms">
          {#each DEFIS.filter((d) => d.sorte === "reaction") as d (d.id)}
            <li>{d.reaction.surnom}</li>
          {/each}
        </ul>
      </div>
      <div class="ecran-panneau">
        <p class="ecran-note">
          Cet atelier est un essai de la saisie de formule. La table de jeu complète, avec les
          cartes à collectionner, viendra ensuite.
        </p>
        <button class="bouton-principal" onclick={recommencer}>Recommencer l'atelier</button>
        {#if auQuitter !== null}
          <button class="bouton-secondaire" onclick={auQuitter}>Revenir à l'accueil</button>
        {/if}
      </div>
    {:else}
      <!-- ---- Un défi ---- -->
      <p class="avancee">
        <span>Défi {rang + 1} sur {DEFIS.length}</span>
        <span class="sorte">{defi.sorte === "assemblage" ? "Assembler" : "Faire le bilan"}</span>
      </p>
      <!-- Une pastille par défi : pleine s'il est fait, cerclée pour celui en cours. Ronde
           pour une molécule, carrée pour une réaction. aria-hidden : la phrase du dessus
           dit déjà la même chose à un lecteur d'écran. -->
      <div class="pastilles" aria-hidden="true">
        {#each DEFIS as d, i (d.id)}
          <span class:reaction={d.sorte === "reaction"} class:fait={i < rang || (i === rang && gain !== null)} class:encours={i === rang}></span>
        {/each}
      </div>

      {#if reprise}
        <p class="reprise">
          Tu reprends où tu t'étais arrêté.
          <button class="lien" onclick={recommencer}>Repartir du défi 1</button>
        </p>
      {/if}

      <p class="ecran-consigne">{questionDe(defi)}</p>

      <Table {defi} />

      {#if gain === null}
        {#if defi.sorte === "assemblage"}
          <p class="aide">
            Chaque atome doit serrer autant de mains qu'il a de gants, les points dorés. Si
            c'est impossible, réponds « aucune ».
          </p>
        {:else}
          {#if donnees.length > 0}
            <p class="aide donnee">
              Cette réaction fabrique une molécule qui n'a pas encore de carte :
              {#each donnees as d (d.formule)}
                {d.nom ? "le " + d.nom + ", " : ""}<strong><FormuleChimique texte={d.formule} /></strong>
              {/each}.
            </p>
          {/if}
          <p class="aide">
            Un chiffre devant une molécule est un coefficient :
            <FormuleChimique texte="2 H2O" /> veut dire deux molécules d'eau.
          </p>
          {#if gagnees.length > 0}
            <ul class="rappel" aria-label="Les molécules que tu as déjà gagnées">
              {#each gagnees as molecule (molecule.id)}
                <li><FormuleChimique texte={molecule.formule} /></li>
              {/each}
            </ul>
          {/if}
        {/if}

        <!-- {#key rang} : à chaque nouveau défi, la saisie est refaite à neuf. -->
        {#key rang}
          <SaisieFormule
            bind:valeur={texte}
            avecPlus={defi.sorte === "reaction"}
            avecAucune={defi.sorte === "assemblage"}
            invite={defi.sorte === "assemblage" ? "Écris la molécule avec les tuiles" : "Écris ce qui sort, avec les tuiles"}
            auValider={valider}
          />
        {/key}
      {/if}

      <!-- aria-live : un lecteur d'écran lit le retour, ou la carte gagnée, dès qu'il arrive. -->
      <div class="reponse" aria-live="polite" bind:this={zoneReponse}>
        {#if retour !== null}
          <Retour {retour} />
        {/if}
        {#if gain !== null}
          {#if texte !== AUCUNE}
            <p class="ta-reponse">Ta réponse : <strong><FormuleChimique {texte} /></strong></p>
          {/if}
          <Gain {gain} />
          <div class="ecran-panneau">
            <button class="bouton-principal" bind:this={boutonSuivant} onclick={() => allerAuRang(rang + 1)}>
              {rang + 1 < DEFIS.length ? "Défi suivant" : "Voir le bilan de l'atelier"}
            </button>
          </div>
        {/if}
      </div>
    {/if}
  </div>
</main>

<style>
  /* Les morceaux de l'écran, empilés avec le même écart. */
  .atelier {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .atelier :global(.ecran-consigne) {
    margin: 0;
  }

  /* « Défi 3 sur 19 » à gauche, la sorte de défi à droite. */
  .avancee {
    display: flex;
    justify-content: space-between;
    margin: 0;
    padding: 0 2px;
    font-size: 13px;
    font-weight: 600;
    color: var(--encre-douce);
  }

  .sorte {
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  .pastilles {
    display: flex;
    gap: 4px;
    padding: 0 2px;
  }

  .pastilles span {
    flex: 1 1 0;
    max-width: 14px;
    height: 8px;
    border: 1px solid var(--trait);
    border-radius: 4px;
    background: var(--carte);
  }

  .pastilles span.reaction {
    border-radius: 1px;
  }

  .pastilles span.encours {
    border-color: var(--action);
    border-width: 2px;
  }

  .pastilles span.fait {
    border-color: #7a5a00;
    background: #f2b705;
  }

  .reprise {
    margin: 0;
    font-size: 13px;
    color: var(--encre-douce);
  }

  /* Un bouton qui a l'air d'un lien, mais assez haut pour un doigt. */
  .lien {
    min-height: 32px;
    padding: 0 4px;
    border: none;
    background: none;
    color: var(--action);
    font-weight: 600;
    text-decoration: underline;
  }

  .aide {
    margin: 0;
    padding: 0 2px;
    font-size: 13px;
    color: var(--encre-douce);
  }

  .aide.donnee {
    color: var(--encre);
  }

  /* Le rappel des molécules gagnées : une rangée de petites étiquettes. */
  .rappel {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .rappel li {
    padding: 1px 8px;
    border: 1px solid var(--trait);
    border-radius: 8px;
    background: var(--carte);
    font-size: 14px;
    font-weight: 600;
  }

  .rappel-titre {
    margin: 0 0 4px 0;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--encre-douce);
  }

  .rappel + .rappel-titre {
    margin-top: 10px;
  }

  .surnoms {
    margin: 0;
    padding-left: 18px;
    font-size: 14px;
  }

  .reponse {
    display: flex;
    flex-direction: column;
    gap: 8px;
    /* Quand la page défile jusqu'ici, on garde un peu d'air sous la réponse. */
    scroll-margin-bottom: 12px;
  }

  .ta-reponse {
    margin: 0;
    font-size: 15px;
    text-align: center;
  }

  .ta-reponse strong {
    font-size: 19px;
  }
</style>
