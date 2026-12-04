<!--
  L'ATELIER DES FORMULES (zone Chimiodex, étapes 2 à 4)
  ======================================================
  ZONE-CHIMIODEX.md, section 8 : « 2. La saisie de formule et son analyseur. » puis
  « 3. Le composant Carte et le Chimiodex (la collection). » Cet écran sert à éprouver la
  saisie sur de vraies questions, et à gagner de vraies cartes, avant la table de jeu
  complète.

  OÙ IL S'OUVRE (26 novembre 2026). C'est l'écran de l'île « Le laboratoire », sur la carte
  du jeu. Chaque étape de l'île l'ouvre à son défi : App.svelte reçoit « x6 » et demande ici
  le défi 7 (le lien est fait dans src/carte/laboratoire.js). Le bouton « Chimiodex » de la
  carte l'ouvre sur l'album. « #labo » l'ouvre aussi, au défi où le joueur s'était arrêté.

  CE QUE FAIT LE JOUEUR. Dix-neuf défis, dans l'ordre du sentier de l'île « Le laboratoire » :
    - ASSEMBLER : des atomes sont sur la table, il écrit la molécule qu'ils forment
      (ou « aucune », si aucune ne tient : il y a un piège) ;
    - FAIRE LE BILAN : des réactifs sont sur la table, il écrit ce qui sort de la réaction,
      avec les coefficients.
  Il n'y a jamais de liste où choisir : il ÉCRIT sa réponse, avec les tuiles.

  RIEN NE SE PERD. Une réponse fausse reste écrite : le jeu dit ce qui cloche, le joueur
  corrige et valide à nouveau. Il n'y a ni vies ni compteur d'erreurs.

  LA PAILLASSE (étape 4). Après une réponse fausse à un défi d'assemblage, un bouton
  « Essayer sur la paillasse » apparaît sous l'explication. Il ouvre un autre écran, où les
  atomes du défi sont des boules à accrocher (PaillasseDesGants.svelte). La paillasse ne
  valide rien et ne donne ni nom ni formule : le joueur y cherche, puis revient ÉCRIRE sa
  réponse. Sa formule l'attend, telle qu'il l'avait laissée.

  CE QU'IL GAGNE. Chaque molécule assemblée, chaque réaction équilibrée lui donne la vraie
  carte du Chimiodex, qu'il peut retourner. Elle est rangée dans sa collection, gardée dans
  la mémoire du navigateur. Le bouton « Chimiodex » ouvre l'album : ses cartes à l'endroit,
  les autres face cachée.

  QUI FAIT QUOI :
    - defis.js         fabrique les défis à partir des cartes ;
    - chimiodex.js     (dans src/lib) juge une réponse et rend un verdict ;
    - phrases.js       met des mots sur le verdict ;
    - SaisieFormule    (dans src/composants) les tuiles et l'aperçu de la formule ;
    - CarteChimiodex   (dans src/composants) la carte gagnée, recto et verso ;
    - chimiodex-collection.js (dans src/lib) les cartes que le joueur possède ;
    - paillasse-gants.js (dans src/lib) les règles de la paillasse ;
    - Table, Retour, Gain, Album, PaillasseDesGants : les morceaux d'écran, dans ce dossier.
  Ce fichier-ci est le chef d'orchestre : il sait à quel défi on en est, et quoi montrer.

  CE QUI N'EST PAS LÀ, EXPRÈS : les conditions des cartes (carte de niveau 1, énergie,
  catalyseur) sont montrées mais pas demandées. Les cartes de niveau, les évolutions et les
  catalyseurs ne se gagnent pas encore : ils restent face cachée dans l'album. Ce sont les
  étapes suivantes, et les décisions de la section 9.

  DEUX RACCOURCIS DE DÉVELOPPEMENT, en plus de « #labo-12 » :
    - « #labo-album »  ouvre directement l'album du joueur (on le referme vers l'atelier) ;
    - « #labo-cartes » ouvre la REVUE : un album où les 49 cartes sont montrées, pour les
      relire. Rien n'y est enregistré.
-->
<script>
  import EnTete from "../../composants/EnTete.svelte";
  import SaisieFormule from "../../composants/SaisieFormule.svelte";
  import FormuleChimique from "../../composants/FormuleChimique.svelte";
  import Table from "./Table.svelte";
  import Retour from "./Retour.svelte";
  import Gain from "./Gain.svelte";
  import Album from "./Album.svelte";
  import PaillasseDesGants from "./PaillasseDesGants.svelte";
  import CarteChimiodex from "../../composants/CarteChimiodex.svelte";
  import { jugerAssemblage, jugerBilan, CARTES, CARTE_PAR_ID } from "../../lib/chimiodex.js";
  import { versoDe, modele3DDe } from "../../lib/chimiodex-cartes.js";
  import { lireLaCollection, ecrireLaCollection, ajouterLaCarte } from "../../lib/chimiodex-collection.js";
  import { journal } from "../../lib/journal.svelte.js";
  import { AUCUNE } from "../../lib/formule-chimique.js";
  import { poserLesAtomes, faireLePoint } from "../../lib/paillasse-gants.js";
  import { DEFIS, PIEGE, questionDe, produitsSansCarte, lireLeRang, ecrireLeRang, rangDemande } from "./defis.js";
  import { etapeDuDefi } from "../../carte/laboratoire.js";
  import { progression } from "../../lib/progression.svelte.js";
  import { retourDAssemblage, retourDuBilan, gainDeMolecule, gainDeReaction, gainDuPiege, retourDeLaPaillasse } from "./phrases.js";

  let { etapeDeDepart = null, auQuitter = null } = $props();

  // La mémoire du navigateur. Y accéder peut déjà échouer (navigation privée) : dans ce cas
  // on rend « undefined », et lireLeRang comme ecrireLeRang s'en accommodent.
  function memoire() {
    try { return window.localStorage; } catch { return undefined; }
  }

  // ---- Où on en est -----------------------------------------------------------------------
  // Le rang du défi affiché : 0 pour le premier. Quand il vaut DEFIS.length, tout est fini.
  // « etapeDeDepart » peut porter un numéro de défi : "12" ouvre directement le douzième.
  // C'est ce que fait la carte du jeu quand on y touche une étape de l'île, et le
  // raccourci de développement « #labo-12 ».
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

  // ---- Le Chimiodex -----------------------------------------------------------------------
  // Les cartes que le joueur possède : celles de départ, puis celles qu'il a gagnées.
  let collection = $state(lireLaCollection(memoire()));
  // true si la carte qu'il vient de gagner est nouvelle ; false s'il rejoue un défi déjà fait.
  let nouvelle = $state(false);
  // Ce qu'on regarde : "defis" (l'atelier), "paillasse" (les boules à accrocher, voir plus
  // bas), "album" (sa collection) ou "revue" (les 49 cartes).
  // "chimiodex" : l'album ouvert depuis la carte du jeu. On n'est pas passé par l'atelier,
  // donc on le referme vers l'accueil.
  // svelte-ignore state_referenced_locally
  const albumSeul = etapeDeDepart === "chimiodex";
  // svelte-ignore state_referenced_locally
  let vue = $state(albumSeul || etapeDeDepart === "album" ? "album" : etapeDeDepart === "cartes" ? "revue" : "defis");
  const TOUTES_LES_CARTES = CARTES.map((carte) => carte.id);

  // La hauteur, en pixels, de tout ce qui entoure la carte gagnée sur l'écran : l'en-tête,
  // l'avancée, « Ta réponse », le bouton « Défi suivant ». Elle sert à choisir la largeur
  // de la carte (voir .carte-gagnee, dans les styles), pour que tout tienne sans défiler.
  function placeAutourDeLaCarte(gainMontre) {
    let place = 262;
    // Une carte à deux faces a un bouton « Retourner la carte » sous elle.
    if (versoDe(CARTE_PAR_ID[gainMontre.carte]) !== null) {
      place += 46;
    }
    // Une carte de molécule a un bouton « Voir le dessin de la carte » sous elle (étape 4).
    if (modele3DDe(CARTE_PAR_ID[gainMontre.carte]) !== null) {
      place += 46;
    }
    // Les lignes écrites sous la carte : une courte pour une réaction, une longue pour une
    // molécule qui a une condition.
    if (gainMontre.lignes.length > 0) {
      place += gainMontre.sorte === "reaction" ? 26 : 64;
    }
    return place;
  }

  function ouvrirLAlbum() {
    vue = "album";
    window.scrollTo(0, 0);
  }
  function fermerLAlbum() {
    if (albumSeul && auQuitter !== null) {
      auQuitter();
      return;
    }
    vue = "defis";
    window.scrollTo(0, 0);
  }

  // ---- La paillasse des gants (étape 4) ----------------------------------------------------
  // L'état de la paillasse du défi en cours (src/lib/paillasse-gants.js), ou null tant que
  // le joueur ne l'a pas ouverte. Il est gardé ici, pas dans l'écran de la paillasse : le
  // joueur peut la refermer, corriger sa formule, la rouvrir, et retrouver ses liaisons.
  let paillasse = $state(null);

  function ouvrirLaPaillasse() {
    if (paillasse === null) {
      paillasse = poserLesAtomes(defi.atomes);
    }
    vue = "paillasse";
    window.scrollTo(0, 0);
  }
  // Le joueur revient à sa formule. Si la paillasse a conclu quelque chose (une molécule,
  // ou un gant qui reste en l'air), l'explication le redit sous la formule. Elle ne valide
  // jamais le défi : c'est en ÉCRIVANT que le joueur gagne sa carte.
  function fermerLaPaillasse() {
    const conclusion = retourDeLaPaillasse(faireLePoint(paillasse));
    if (conclusion !== null) {
      retour = conclusion;
    }
    vue = "defis";
    window.scrollTo(0, 0);
  }

  // Un défi est « fait » quand le joueur possède sa carte : c'est la même règle que sur la
  // carte du jeu, où l'étape devient dorée. Le piège n'a pas de carte : il est fait quand
  // on l'a dépassé. Reçoit le défi et son rang dans la liste.
  function estFait(d, i) {
    if (i === rang && gain !== null) {
      return true;
    }
    return d.id === PIEGE.id ? i < rang : collection.includes(d.id);
  }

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
  // Quand le défi est gagné, c'est différent : la table s'efface, la carte prend sa place,
  // et la page remonte tout en haut pour la montrer entière.
  let zoneReponse = $state(null);
  $effect(() => {
    // Lire « retour » et « gain » ici relance cet effet à chaque nouvelle réponse.
    if (gain !== null) {
      window.scrollTo(0, 0);
      return;
    }
    if (retour === null) {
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

  function gagner(nouveauGain) {
    gain = nouveauGain;
    retour = null;
    // On retient tout de suite que ce défi est fait : si le joueur quitte l'écran devant sa
    // carte, il reprendra au défi suivant. Math.max : rejouer une ancienne étape depuis la
    // carte du jeu ne fait pas reculer le rang retenu.
    ecrireLeRang(memoire(), Math.max(lireLeRang(memoire()), rang + 1));
    // La carte gagnée entre dans la collection (le piège n'a pas de carte : carte vaut null).
    if (nouveauGain.carte !== null) {
      const ajout = ajouterLaCarte(collection, nouveauGain.carte);
      nouvelle = ajout.nouvelle;
      if (ajout.nouvelle) {
        collection = ajout.ids;
        ecrireLaCollection(memoire(), collection);
        // Le journal du joueur retient le jour où la carte a été gagnée (lib/journal.js).
        journal.noterUneCarteGagnee(nouveauGain.carte);
      }
    }
  }

  function allerAuRang(nouveau) {
    rang = nouveau;
    texte = "";
    retour = null;
    gain = null;
    erreurs = 0;
    reprise = false;
    paillasse = null;          // nouveau défi, nouveaux atomes : la paillasse sera reposée
    // Sur la carte du jeu, le pion suit : il attendra près de l'étape de ce défi.
    // (Le piège n'a pas d'étape, et après le dernier défi il n'y en a plus : on ne note rien.)
    const etape = etapeDuDefi(nouveau);
    if (etape !== null) {
      progression.noterLeDernier(etape);
    }
    window.scrollTo(0, 0);
  }

  // Recommencer remet les défis à zéro, pas la collection : une carte gagnée reste gagnée.
  function recommencer() {
    ecrireLeRang(memoire(), 0);
    allerAuRang(0);
  }
</script>

<EnTete numero="Le laboratoire" titre="L'atelier des formules" {auQuitter} />

<main>
  <div class="ecran atelier">
    {#if vue === "paillasse"}
      <!-- ---- La paillasse : les atomes du défi, à accrocher avec les doigts ---- -->
      <PaillasseDesGants bind:etat={paillasse} auFermer={fermerLaPaillasse} />
    {:else if vue !== "defis"}
      <!-- ---- L'album du Chimiodex (ou la revue des 49 cartes) ---- -->
      <Album collection={vue === "revue" ? TOUTES_LES_CARTES : collection} revue={vue === "revue"} auFermer={fermerLAlbum}
        motDeRetour={albumSeul ? "Revenir à l'accueil" : "Revenir à l'atelier"} />
    {:else if fini}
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
          Tes cartes sont rangées dans ton Chimiodex. La table de jeu complète viendra
          ensuite.
        </p>
        <button class="bouton-principal" onclick={ouvrirLAlbum}>Ouvrir ton Chimiodex</button>
        <button class="bouton-secondaire" onclick={recommencer}>Recommencer l'atelier</button>
        {#if auQuitter !== null}
          <button class="bouton-secondaire" onclick={auQuitter}>Revenir à l'accueil</button>
        {/if}
      </div>
    {:else}
      <!-- ---- Un défi ---- -->
      <div class="avancee">
        <p>
          <span>Défi {rang + 1} sur {DEFIS.length}</span>
          <span class="sorte">{defi.sorte === "assemblage" ? "Assembler" : "Faire le bilan"}</span>
        </p>
        <!-- Le bouton de l'album, avec le nombre de cartes gagnées. -->
        <button class="chimiodex" onclick={ouvrirLAlbum} aria-label={"Ouvrir ton Chimiodex : " + collection.length + " cartes sur " + CARTES.length}>
          Chimiodex <strong>{collection.length}</strong> / {CARTES.length}
        </button>
      </div>
      <!-- Une pastille par défi : pleine si sa carte est gagnée, cerclée pour celui en cours. Ronde
           pour une molécule, carrée pour une réaction. aria-hidden : la phrase du dessus
           dit déjà la même chose à un lecteur d'écran. -->
      <div class="pastilles" aria-hidden="true">
        {#each DEFIS as d, i (d.id)}
          <span class:reaction={d.sorte === "reaction"} class:fait={estFait(d, i)} class:encours={i === rang}></span>
        {/each}
      </div>

      {#if reprise}
        <p class="reprise">
          Tu reprends où tu t'étais arrêté.
          <button class="lien" onclick={recommencer}>Repartir du défi 1</button>
        </p>
      {/if}

      {#if gain === null}
        <p class="ecran-consigne">{questionDe(defi)}</p>

        <Table {defi} />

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
        <!-- Après une réponse fausse à un assemblage : essayer avec les mains. Le bouton
             reste là jusqu'à la fin du défi, même si le joueur change sa formule. -->
        {#if defi.sorte === "assemblage" && erreurs > 0 && gain === null}
          <button class="bouton-secondaire vers-paillasse" onclick={ouvrirLaPaillasse}>
            {paillasse === null ? "Essayer sur la paillasse" : "Retourner sur la paillasse"}
          </button>
        {/if}
        {#if gain !== null}
          {#if texte !== AUCUNE}
            <p class="ta-reponse">Ta réponse : <strong><FormuleChimique {texte} /></strong></p>
          {/if}
          {#if gain.carte !== null}
            <!-- La vraie carte du Chimiodex. Elle prend toute la largeur, sauf si l'écran
                 n'est pas assez haut : le bouton « Défi suivant » doit rester visible. -->
            <section class="gain" aria-label={"Carte gagnée : " + gain.nom}>
              <p class="mention" class:nouvelle>
                {nouvelle ? "Nouvelle carte dans ton Chimiodex !" : "Tu avais déjà cette carte."}
              </p>
              <div class="carte-gagnee" style:--autour={placeAutourDeLaCarte(gain) + "px"}>
                {#key gain.carte}
                  <CarteChimiodex carte={CARTE_PAR_ID[gain.carte]} />
                {/key}
              </div>
              {#each gain.lignes as ligne, i (i)}
                <p class="ligne">{ligne}</p>
              {/each}
            </section>
          {:else}
            <Gain {gain} />
          {/if}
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

  /* « Défi 3 sur 19 » et la sorte de défi à gauche, le bouton de l'album à droite. */
  .avancee {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 0 2px;
    font-size: 13px;
    font-weight: 600;
    color: var(--encre-douce);
  }

  .avancee p {
    display: flex;
    flex-direction: column;
    margin: 0;
    line-height: 1.25;
  }

  .sorte {
    font-size: 11.5px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  /* Le bouton de l'album : une pastille au violet des cartes de molécule. */
  .chimiodex {
    min-height: 34px;
    padding: 0 12px;
    border: 2px solid #6a4c93;
    border-radius: 17px;
    background: var(--carte);
    color: #4d3470;
    font-size: 13px;
    font-weight: 600;
    white-space: nowrap;
    cursor: pointer;
  }

  .chimiodex strong {
    font-size: 15px;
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

  /* ---- La carte gagnée ---- */
  .gain {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
  }

  .mention {
    margin: 0;
    font-size: 13px;
    font-weight: 600;
    color: var(--encre-douce);
  }

  .mention.nouvelle {
    padding: 2px 12px;
    border-radius: 12px;
    background: #f2b705;
    color: #141210;
  }

  /*
    La largeur de la carte. Une carte est 1,4 fois plus haute que large : on part de la
    hauteur de l'écran (100dvh), on retire la place de tout ce qui entoure la carte, et on
    divise par 1,4. Jamais plus large que l'écran, jamais plus étroite que 250 pixels.
    Cette place, « --autour », est calculée par placeAutourDeLaCarte, plus haut.
  */
  .carte-gagnee {
    width: min(100%, max(250px, calc((100vh - var(--autour)) / 1.4)));
    width: min(100%, max(250px, calc((100dvh - var(--autour)) / 1.4)));
  }

  .ligne {
    margin: 0;
    padding: 0 2px;
    font-size: 13px;
    text-align: center;
  }
</style>
