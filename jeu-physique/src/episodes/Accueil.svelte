<!--
  LA LISTE DES ÉPISODES
  =====================
  Les épisodes en colonne, ligne après ligne. C'était l'accueil du jeu jusqu'au
  22 novembre 2026. Depuis, l'accueil est la carte (src/carte/Carte.svelte) ; cette liste
  reste accessible par le bouton « Liste » de la carte. Elle sert à qui préfère lire, et
  elle se parcourt bien au clavier ou avec un lecteur d'écran.

  Les titres suivent la règle « découverte avant le nom » : on n'écrit pas ici le nom de la
  notion (ni celui du savant), que le joueur doit trouver lui-même.

  La dernière ligne, « Le laboratoire », est celle du Chimiodex (26 novembre 2026). Ses
  étapes ouvrent toutes l'atelier des formules, chacune à son défi. Une étape y est
  « traversée » quand le joueur possède sa carte (voir src/carte/laboratoire.js).

  L'île « Le poids de l'air » (1er décembre 2026) se construit étape par étape : la liste
  ne montre et ne compte que ses étapes déjà codées (voir src/carte/chantiers.js).

  En bas de la liste : le bouton qui efface le parcours retenu par l'appareil, cartes du
  Chimiodex comprises.
-->
<script>
  import { adresseDeRetour, lienPourQuitterLeJeu } from "../lib/retour.js";
  import { progression } from "../lib/progression.svelte.js";
  import { LIGNES } from "../carte/episodes.js";
  import { traversesAvecLeLabo, memoireDuNavigateur, effacerLeLaboratoire } from "../carte/laboratoire.js";
  import { traversesAvecLesParentheses } from "../carte/parentheses.js";
  import { etapesJouables } from "../carte/chantiers.js";
  import { hote } from "../lib/hote.svelte.js";
  import { CARTES } from "../lib/chimiodex.js";
  import { CARTES_DE_DEPART, collectionAvec } from "../lib/chimiodex-collection.js";
  import { journal } from "../lib/journal.svelte.js";
  import { depot } from "../lib/depot.svelte.js";
  import { horsLigne } from "../hors-ligne/hors-ligne.svelte.js";
  import { BOUTON_INSTALLER } from "../hors-ligne/regles.js";
  import { leServeurRepond, PAS_DE_RESEAU } from "../../../commun/sortie.js";

  // Le bouton de retour vers l'appli qui a ouvert le jeu (19/11/2026) : seulement si
  // l'adresse de la page en donne un (voir src/lib/retour.js). Dans l'APK, il n'y en a pas.
  const retour = adresseDeRetour(window.location.search);

  // « Me connecter » (route A, H3) : personne n'est connecté. La page de connexion n'est pas
  // dans la copie de l'appareil : on vérifie d'abord que le serveur répond (commun/sortie.js),
  // sinon on le dit, au lieu d'ouvrir une page d'erreur du navigateur.
  let sortie = $state(null);
  async function meConnecter() {
    sortie = null;
    if (await leServeurRepond({ chercher: (adresse, options) => window.fetch(adresse, options) })) window.location.href = "/connexion";
    else sortie = PAS_DE_RESEAU;
  }

  // auChoisir           : la fonction à appeler avec le nom de l'épisode choisi ("ep1", "v3"…) ;
  // auVoirLaCarte       : la fonction à appeler pour revenir à la carte ;
  // auOuvrirLeChimiodex : la fonction à appeler pour ouvrir l'album des cartes.
  let { auChoisir, auVoirLaCarte = null, auOuvrirLeChimiodex = null } = $props();

  // Les cartes du Chimiodex que le joueur possède, et tout ce qu'il a traversé : les
  // épisodes du carnet, plus les étapes du laboratoire dont il a la carte.
  // La collection se lit dans le journal du joueur (4 décembre 2026) : une carte gagnée
  // sur un autre appareil, apportée par le dépôt, compte comme les autres.
  let collection = $derived(collectionAvec(journal.cartes));
  let duJeu = $derived(traversesAvecLeLabo(progression.traverses, collection));
  // L'île « Les parenthèses » (28 novembre 2026) se joue dans l'appli qui a ouvert le jeu,
  // l'hôte : ses étapes sont traversées quand l'hôte le dit (voir carte/parentheses.js).
  let traverses = $derived(traversesAvecLesParentheses(duJeu, hote.lecture));

  // Sans hôte (dans l'APK), cette île ne se joue pas : la liste la nomme, sans ses cartes,
  // et ne compte pas ses étapes.
  const SANS_HOTE = ["parentheses"];
  const jouable = (ligne) => hote.present || !SANS_HOTE.includes(ligne.cle);
  // Les lignes qui ont au moins une étape codée, et celles qui n'en ont encore aucune
  // (les îles des archipels « Les Nombres » et « Les Formes », dessinées sur la carte le
  // 2 décembre 2026).
  const LIGNES_OUVERTES = LIGNES.filter((ligne) => etapesJouables(ligne).length > 0);
  const LIGNES_EN_CHANTIER = LIGNES.filter((ligne) => etapesJouables(ligne).length === 0);

  // Le nombre d'épisodes du jeu, toutes lignes jouables confondues. Les étapes encore en
  // construction ne comptent pas : on ne peut pas les traverser.
  const total = LIGNES.filter(jouable).reduce((somme, ligne) => somme + etapesJouables(ligne).length, 0);

  // Effacer le parcours se fait en deux temps, pour ne pas tout perdre d'un doigt
  // maladroit : un premier bouton, puis une confirmation.
  let confirmation = $state(false);
  function effacer() {
    progression.toutEffacer();
    // Le laboratoire aussi : sinon son île resterait dorée sur une carte redevenue grise.
    effacerLeLaboratoire(memoireDuNavigateur());
    confirmation = false;
    // L'effacement est un fait du journal comme un autre : on le dépose tout de suite.
    depot.synchroniser();
  }

  // LE DÉPÔT (4 décembre 2026). La phrase qui dit où va le parcours, et le bouton à
  // offrir avec : « C'est mon appareil », « Ce n'est pas mon appareil », ou rien.
  let phrase = $derived(depot.phrase);
  // L'enfant au nom de qui un effacement serait noté : le compte connecté, sinon celui à
  // qui l'appareil est rattaché. null pour un parent, et quand il n'y a personne. Sert à
  // prévenir : son effacement vaudra aussi sur ses autres appareils.
  let effacePour = $derived(depot.vue.role === "parent" ? null : (depot.vue.compte ?? depot.vue.joueur));
</script>

<div class="accueil">
  <!-- « ← Revenir aux exercices » est parti avec l'ancienne appli (23/12/2026) ; en aperçu, le parent revient à sa page. -->
  {#if lienPourQuitterLeJeu(retour) !== null}
    <a class="retour bouton-secondaire" href={lienPourQuitterLeJeu(retour).adresse}>{lienPourQuitterLeJeu(retour).texte}</a>
  {/if}
  {#if auVoirLaCarte !== null}
    <button class="retour bouton-secondaire" onclick={auVoirLaCarte}>← La carte</button>
  {/if}

  <h1>Jeu de physique</h1>
  <p class="chapeau">
    Chaque épisode part d'une question, te fait mesurer et calculer, et ne donne les noms
    qu'à la fin. Aucune note : l'application mesure et corrige, elle ne juge pas.
  </p>

  <!-- Une ligne après l'autre ; dans chaque ligne, une carte par épisode. Une île dont
       aucune étape ne se joue encore n'a pas de bloc : elle est nommée après les autres. -->
  {#each LIGNES_OUVERTES as ligne (ligne.cle)}
    <p class="zone ligne">{ligne.nom}</p>
    {#if !jouable(ligne)}
      <p class="ailleurs">Cette île se joue dans l'appli de la famille.</p>
    {/if}
    {#each jouable(ligne) ? etapesJouables(ligne) : [] as episode (episode.id)}
      <!-- Toute la carte est un bouton : on peut la toucher n'importe où. -->
      <button class="carte" onclick={() => auChoisir(episode.id)}>
        <span class="numero">
          {episode.numero}{#if traverses.includes(episode.id)} · traversé{/if}
        </span>
        <span class="titre">{episode.titre}</span>
        <span class="resume">{episode.resume}</span>
        <span class="jouer">Jouer</span>
      </button>
    {/each}
    {#if jouable(ligne) && etapesJouables(ligne).length < ligne.episodes.length}
      <!-- Une île en chantier : on dit combien d'étapes restent à venir. -->
      <p class="chantier">
        {ligne.episodes.length - etapesJouables(ligne).length} autres étapes de cette île sont en construction.
        Elles sont déjà dessinées sur la carte.
      </p>
    {/if}
    {#if ligne.cle === "labo" && auOuvrirLeChimiodex !== null}
      <!-- Au bout du laboratoire : l'album des cartes gagnées. -->
      <button class="carte" onclick={auOuvrirLeChimiodex}>
        <span class="numero">Ton Chimiodex</span>
        <span class="titre">{collection.length} cartes sur {CARTES.length}</span>
        <span class="resume">Les cartes que tu as gagnées au laboratoire, rangées dans leur album. Touche une carte pour la retourner.</span>
        <span class="jouer">Ouvrir</span>
      </button>
    {/if}
  {/each}

  <!-- \u00a0 est une espace insécable : un guillemet ne reste jamais seul en bout de ligne. -->
  {#if LIGNES_EN_CHANTIER.length > 0}
    <p class="zone ligne">À venir</p>
    <p class="chantier">
      {LIGNES_EN_CHANTIER.length} autres îles sont dessinées sur la carte, et leurs étapes sont en construction :
      {LIGNES_EN_CHANTIER.map((ligne) => "«\u00a0" + ligne.nom + "\u00a0»").join(", ")}.
    </p>
  {/if}

  <!-- À L'ESSAI (23 novembre 2026) : le prototype du parcours analytique, « du ressort à
       Hamilton ». Trois stations. Elles ne sont ni sur la carte ni dans le compte des
       épisodes traversés : c'est un essai de forme (page de calcul, tableur, témoin). -->
  <p class="zone ligne">À l'essai</p>
  <!-- Le repère (13 décembre 2026) : le mini GeoGebra maison, courbes et vecteurs, calculs exacts par Giac. -->
  <button class="carte" onclick={() => auChoisir("repere")}>
    <span class="numero">Le repère · outil</span>
    <span class="titre">Courbes, points et vecteurs, calculs exacts</span>
    <span class="resume">Trace f(x), glisse un point sur la courbe, demande les zéros, les extremums, le tableau de variations. Pose A, B et C : le milieu, le centre de gravité, la droite (AB), la somme des vecteurs. Giac répond exactement.</span>
    <span class="jouer">Ouvrir</span>
  </button>
  <!-- L'Olympiade (13 décembre 2026) : une série de dix exercices de vecteurs, corrigés par Giac. -->
  <button class="carte" onclick={() => auChoisir("olympiade")}>
    <span class="numero">L'Olympiade · les vecteurs</span>
    <span class="titre">Une série de dix exercices</span>
    <span class="resume">Coordonnées, somme, produit par un nombre, milieu, distance, centre de gravité, alignement, parallélogramme. En QCM ou en tapant la réponse ; Giac corrige exactement et nomme l'erreur quand il la connaît.</span>
    <span class="jouer">S'entraîner</span>
  </button>
  <button class="carte" onclick={() => auChoisir("olympiade-fonctions")}>
    <span class="numero">L'Olympiade · les fonctions</span>
    <span class="titre">Une série de dix exercices</span>
    <span class="resume">Image, antécédent, lecture sur la courbe, variations, sommet, parité, signe d'une affine et d'un produit, les cinq fonctions de référence, un modèle. La courbe est dessinée ; Giac corrige.</span>
    <span class="jouer">S'entraîner</span>
  </button>
  <button class="carte" onclick={() => auChoisir("a1")}>
    <span class="numero">Station A1 · prototype</span>
    <span class="titre">Le film image par image</span>
    <span class="resume">1768. Un mathématicien décrit comment suivre un mouvement pas à pas, sans en connaître la formule. Filme une masse au bout d'un ressort, et cherche la règle qui donne l'image suivante.</span>
    <span class="jouer">Essayer</span>
  </button>
  <button class="carte" onclick={() => auChoisir("a2")}>
    <span class="numero">Station A2 · prototype</span>
    <span class="titre">Le mouvement deviné</span>
    <span class="resume">Berlin, 1743. Pour résoudre une équation dont l'inconnue est un mouvement, il faut parfois deviner. Rapproche le ressort de l'ombre d'une flèche qui tourne, et trouve la formule que la règle ne donnait pas.</span>
    <span class="jouer">Essayer</span>
  </button>
  <button class="carte" onclick={() => auChoisir("b3")}>
    <span class="numero">Station B3 · prototype</span>
    <span class="titre">Pousser au bon rythme</span>
    <span class="resume">1739. Deux horloges posées sur la même planche se dérangent l'une l'autre. Secoue le support d'un ressort, cherche le rythme où la masse répond le plus, et regarde ce que le frottement fait de cette bosse.</span>
    <span class="jouer">Essayer</span>
  </button>

  <!-- Le parcours retenu par l'appareil, et le moyen de l'effacer. -->
  <div class="memoire">
    <p>
      Cet appareil retient les épisodes que tu as traversés ({traverses.length} sur {total}).
      {#if !depot.present}Rien n'est envoyé ailleurs.{/if}
      {#if hote.present}Les étapes de l'île « Les parenthèses » sont lues dans tes exercices.{/if}
    </p>
    <!-- Où va le parcours : la phrase du dépôt, et le bouton pour dire à qui est l'appareil.
         Sans hôte, ou avant sa première réponse, il n'y a rien à dire. -->
    {#if phrase.texte !== null}
      <p class="depot">{phrase.texte}</p>
      {#if phrase.bouton !== null}
        <div class="choix appareil">
          {#if phrase.bouton === "rattacher"}
            <button class="bouton-secondaire" onclick={() => depot.rattacher()}>C'est mon appareil</button>
          {:else if phrase.bouton === "connecter"}
            <button class="bouton-secondaire" onclick={meConnecter}>Me connecter</button>
          {:else}
            <button class="bouton-secondaire" onclick={() => depot.detacher()}>Ce n'est pas mon appareil</button>
          {/if}
        </div>
      {/if}
    {/if}
    <!-- « C'est mon appareil » n'a pas abouti : on dit pourquoi. Si le bandeau de la
         question est à l'écran, c'est lui qui le dit (voir App.svelte). -->
    {#if depot.avis !== null && !depot.question}
      <p class="depot" role="status">{depot.avis}</p>
    {/if}
    {#if sortie !== null}
      <p class="depot" role="status">{sortie}</p>
    {/if}
    <!-- Jouer sans réseau (route A) : où en est la copie de cet appareil. Depuis le 20/12/2026, sur
         tout appareil, rattaché ou non (voir hors-ligne/regles.js, doitGarder et phraseDeLaCopie). -->
    {#if horsLigne.phrase !== null}
      <p class="depot" role="status">{horsLigne.phrase}</p>
    {/if}
    <!-- L'installation (route A, H2) : le bouton ne vient qu'une fois la copie prête, quand le
         navigateur sait installer (voir hors-ligne/regles.js, proposerDInstaller). -->
    {#if horsLigne.peutInstaller}
      <button class="bouton-secondaire" onclick={() => horsLigne.installer()}>{BOUTON_INSTALLER}</button>
    {/if}
    {#if horsLigne.installation !== null}
      <p class="depot" role="status">{horsLigne.installation}</p>
    {/if}
    <!-- Une nouvelle version, installée sur l'appareil, s'ouvrira au prochain lancement (D4). -->
    {#if horsLigne.nouvelle !== null}
      <p class="depot" role="status">{horsLigne.nouvelle}</p>
    {/if}
    {#if confirmation}
      <p>
        Tout effacer ? La carte redeviendra grise, et ton Chimiodex ne gardera que ses cartes de départ.
        {#if effacePour !== null}Ce sera pareil sur les autres appareils de {effacePour}.{/if}
        {#if hote.present}L'île « Les parenthèses » ne change pas : elle suit tes exercices.{/if}
      </p>
      <div class="choix">
        <button class="bouton-principal" onclick={effacer}>Oui, effacer</button>
        <button class="bouton-secondaire" onclick={() => (confirmation = false)}>Annuler</button>
      </div>
    {:else}
      <button class="bouton-secondaire" onclick={() => (confirmation = true)} disabled={duJeu.length === 0 && progression.dernier === null && collection.length <= CARTES_DE_DEPART.length && journal.lues.length === 0}>
        Effacer le parcours
      </button>
    {/if}
    <!-- La version du jeu, toujours : elle dit si l'appareil a la dernière (conception, D4). -->
    <p class="version">{horsLigne.version}</p>
    <!-- Où en est la synchro (la synchro pour un serveur intermittent, 20/12/2026 ; lib/sonde.js). -->
    {#if depot.synchro !== null}
      <p class="version">{depot.synchro}</p>
    {/if}
  </div>
</div>

<style>
  /* Le bloc qui parle du parcours retenu, en bas de la liste. */
  .memoire {
    margin-top: 28px;
    padding-top: 16px;
    border-top: 1px solid var(--trait);
    font-size: 14px;
    line-height: 1.4;
    color: var(--encre-douce);
  }
  .memoire p { margin: 0 0 10px 0; }
  /* Sous le nom d'une île qui ne se joue pas ici : une phrase, pas de cartes.
     Sous les cartes d'une île en chantier : la même écriture, pour dire ce qui reste à venir. */
  .ailleurs, .chantier {
    margin: 0 0 8px 0;
    font-size: 14px;
    line-height: 1.4;
    color: var(--encre-douce);
  }
  .memoire .choix { display: flex; gap: 10px; flex-wrap: wrap; }
  .memoire .version { margin: 14px 0 0 0; font-size: 12px; }
  /* Le bouton de l'appareil : un peu d'air avant le bouton « Effacer le parcours ». */
  .memoire .choix.appareil { margin-bottom: 12px; }
  .memoire .bouton-secondaire:disabled { border-color: #9aa3b0; color: #6b7480; }

  /* Le lien de retour : l'allure d'un bouton secondaire, en haut, avant le titre. */
  .retour {
    display: inline-flex;
    align-items: center;
    margin: 0 8px 12px 0;
    text-decoration: none;
  }

  .accueil {
    padding: calc(16px + env(safe-area-inset-top)) 16px 24px 16px;
  }

  .zone.ligne { margin: 22px 0 8px 0; }

  .zone {
    margin: 0;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--encre-douce);
  }

  h1 {
    margin: 0 0 6px 0;
    font-size: 24px;
  }

  .chapeau {
    margin: 0 0 16px 0;
    font-size: 15px;
    color: var(--encre-douce);
  }

  /* Une carte d'épisode : ses textes sont empilés, alignés à gauche. */
  .carte {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
    width: 100%;
    margin-bottom: 12px;
    padding: 14px;
    border: 2px solid var(--action);
    border-radius: 14px;
    background: var(--carte);
    text-align: left;
  }

  .numero {
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--encre-douce);
  }

  .titre {
    font-size: 20px;
    font-weight: 700;
  }

  .resume {
    font-size: 14px;
  }

  /* Le mot « Jouer », dessiné comme un petit bouton à droite de la carte. */
  .jouer {
    align-self: flex-end;
    margin-top: 6px;
    padding: 8px 20px;
    border-radius: 20px;
    background: var(--action);
    color: #ffffff;
    font-size: 15px;
    font-weight: 600;
  }
</style>
