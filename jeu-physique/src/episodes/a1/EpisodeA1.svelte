<!--
  STATION A1 — « LE FILM IMAGE PAR IMAGE » (PROTOTYPE)
  ====================================================
  La première station du parcours analytique « du ressort à Hamilton ».
  Question de départ : « Avec deux images qui se suivent, peut-on calculer la suivante ? »
  Scénario : PARCOURS-ANALYTIQUE-A1-C1.md, section 1.

  C'EST UN PROTOTYPE (23 novembre 2026). Il sert à essayer la forme d'une station, validée
  par Jérôme le 22 novembre 2026 :
    - une PAGE DE CALCUL dont les lignes restent (src/lib/page.svelte.js) ;
    - des gestes à la main, où une mauvaise réponse est montrée par sa conséquence ;
    - Giac comme instrument, avec une ANNONCE avant chaque réponse ;
    - un TÉMOIN qui suit la règle de calcul sur le montage.

  Ce composant est le chef d'orchestre : il sait à quelle ÉTAPE on en est, et il tient la
  page. Chaque étape longue est un composant à part, qui prévient quand elle est finie ;
  les étapes courtes (un texte et un bouton) sont écrites ici.

  CE QUE LE PROTOTYPE NE FAIT PAS : la station n'est pas sur la carte de l'accueil, et
  elle ne compte pas dans le parcours retenu par l'appareil. On l'ouvre par la liste des
  épisodes (rubrique « À l'essai ») ou par l'adresse « #a1 ».
-->
<script>
  import EnTete from "../../composants/EnTete.svelte";
  import Choix from "../../composants/Choix.svelte";
  import Formule from "../../composants/Formule.svelte";
  import Defilement from "./Defilement.svelte";
  import Film from "./Film.svelte";
  import Page from "./Page.svelte";
  import SceneMesure from "./SceneMesure.svelte";
  import ScenePage from "./ScenePage.svelte";
  import Epreuve from "./Epreuve.svelte";
  import { creerPage } from "../../lib/page.svelte.js";
  import { FILM, LECTURES, TEXTES, DEMANDE_DU_PARI, REPONSES_DU_PARI } from "./donnees.js";

  // etapeDeDepart : (développement) l'étape à ouvrir directement, ou null.
  // auQuitter : la fonction qui ramène à l'écran d'accueil.
  let { etapeDeDepart = null, auQuitter = null } = $props();

  // Les étapes de la station, dans l'ordre (PARCOURS-ANALYTIQUE-D0-D2.md, section 1.5) :
  // le « carnet » remplace l'échauffement des épisodes ; la « page » remplace les flèches
  // et la formule.
  const ETAPES = [
    "accroche", "montage", "carnet", "pari", "mesure", "page", "epreuve", "trouvaille", "carte", "porte"
  ];
  let etape = $state(ETAPES[0]);

  // La page de calcul de la station, relue dans le carnet de l'appareil.
  const page = creerPage("a1");

  // LA REPRISE. Si le joueur s'était arrêté en route, la page se souvient de l'étape :
  // on y retourne directement, et on le lui dit.
  let reprise = $state(false);
  // svelte-ignore state_referenced_locally
  if (ETAPES.includes(etapeDeDepart)) {
    // RACCOURCI DE DÉVELOPPEMENT : « #a1-epreuve » ouvre directement cette étape.
    etape = etapeDeDepart;
  } else if (ETAPES.includes(page.etape) && page.etape !== ETAPES[0]) {
    etape = page.etape;
    reprise = true;
  }

  // Chaque fois que l'étape change, la page la retient.
  // $effect : ce bloc se relance chaque fois que « etape » change.
  $effect(() => {
    page.retenirLEtape(etape);
  });

  // Le pari fait à l'étape 4 est une ligne de la page ; on y relit l'identifiant choisi.
  // « ?. » : si la ligne n'existe pas, on obtient undefined au lieu d'une erreur ;
  // « ?? null » : et dans ce cas, on prend null.
  let pari = $derived(page.lignes.find((ligne) => ligne.cle === "pari")?.valeur ?? null);

  // Ce qui n'appartient qu'à une étape courte.
  let imageDeLAccroche = $state(0);      // l'image affichée pendant l'accroche
  let choixDuPari = $state(null);        // la réponse touchée à l'étape du pari

  // Une étape est finie : on passe à la suivante.
  function etapeFinie() {
    const numero = ETAPES.indexOf(etape);
    if (numero < ETAPES.length - 1) etape = ETAPES[numero + 1];
    reprise = false;
    window.scrollTo(0, 0);       // la nouvelle étape s'affiche depuis le haut de la page
  }

  // Le pari est fait : on l'écrit sur la page, puis on avance.
  function parier() {
    page.ajouter({
      cle: "pari",
      texte: "Ton pari : « " + choixDuPari.texte + " »",
      origine: "toi",
      valeur: choixDuPari.id,       // un champ en plus : l'identifiant, pour le rappel du pari
    });
    etapeFinie();
  }

  // Tout recommencer : la page redevient blanche.
  function recommencer() {
    page.effacer();
    imageDeLAccroche = 0;
    choixDuPari = null;
    reprise = false;
    etape = ETAPES[0];
    window.scrollTo(0, 0);
  }
</script>

<EnTete numero="Station A1 · à l'essai" titre="Le film image par image" {auQuitter} />

<main>
  {#if reprise}
    <!-- Un bandeau, seulement quand on reprend une station laissée en route. -->
    <div class="reprise" aria-live="polite">
      Tu reprends là où tu t'étais arrêté. Ta page de calcul est restée.
      <button class="bouton-secondaire" onclick={recommencer}>Recommencer au début</button>
    </div>
  {/if}

  {#if etape === "accroche"}
    <div class="ecran">
      <div class="ecran-consigne">
        {TEXTES.accroche.consigne} <strong>{TEXTES.accroche.geste}</strong>
      </div>
      <!-- Pendant l'accroche, on ne peut pas aller plus loin que l'image 5. -->
      <Defilement images={FILM} bind:image={imageDeLAccroche} derniere={5} />
      <div class="ecran-panneau">
        {#if imageDeLAccroche >= 5}
          <p class="ecran-encadre" aria-live="polite">{TEXTES.accroche.suite}</p>
          <button class="bouton-principal" onclick={etapeFinie}>{TEXTES.accroche.bouton}</button>
        {/if}
      </div>
    </div>

  {:else if etape === "montage"}
    <div class="ecran">
      <div class="ecran-consigne">{TEXTES.montage.consigne}</div>
      <Film position={LECTURES[0]} />
      <div class="ecran-panneau">
        {#each TEXTES.montage.paragraphes as paragraphe (paragraphe)}
          <p class="ecran-encadre">{paragraphe}</p>
        {/each}
        <button class="bouton-principal" onclick={etapeFinie}>{TEXTES.montage.bouton}</button>
      </div>
    </div>

  {:else if etape === "carnet"}
    <div class="ecran">
      <div class="ecran-consigne">{TEXTES.carnet.consigne}</div>
      <div class="ecran-panneau">
        {#each TEXTES.carnet.paragraphes as paragraphe (paragraphe)}
          <p class="ecran-encadre">{paragraphe}</p>
        {/each}
        <!-- Ce qui est admis est dit, et mis à part. -->
        <p class="ecran-encadre admis">{TEXTES.carnet.admis}</p>
        <button class="bouton-principal" onclick={etapeFinie}>{TEXTES.carnet.bouton}</button>
      </div>
    </div>

  {:else if etape === "pari"}
    <div class="ecran">
      <div class="ecran-consigne"><strong>{DEMANDE_DU_PARI}</strong></div>
      <Film position={LECTURES[1]} />
      <div class="ecran-panneau">
        <Choix reponses={REPONSES_DU_PARI} choisie={choixDuPari} enColonne
               auChoisir={(reponse) => { choixDuPari = reponse; }} />
        {#if choixDuPari !== null}
          <p class="ecran-encadre" aria-live="polite">Ton pari sera noté sur ta page. Pour le savoir, il faut mesurer, puis calculer.</p>
          <button class="bouton-principal" onclick={parier}>Mesurer sur le film</button>
        {/if}
      </div>
    </div>

  {:else if etape === "mesure"}
    <SceneMesure {page} auContinuer={etapeFinie} />

  {:else if etape === "page"}
    <ScenePage {page} {pari} auContinuer={etapeFinie} />

  {:else if etape === "epreuve"}
    <Epreuve {page} auContinuer={etapeFinie} />

  {:else if etape === "trouvaille"}
    <div class="ecran">
      <div class="ecran-consigne"><strong>{TEXTES.trouvaille.consigne}</strong></div>
      <div class="ecran-panneau">
        {#each TEXTES.trouvaille.paragraphes as paragraphe (paragraphe)}
          <p class="ecran-encadre">{paragraphe}</p>
        {/each}
        <Formule bloc latex={TEXTES.trouvaille.formule} />
        <p class="ecran-note">{TEXTES.trouvaille.legende}</p>
        <button class="bouton-principal" onclick={etapeFinie}>{TEXTES.trouvaille.bouton}</button>
      </div>
    </div>

  {:else if etape === "carte"}
    <div class="ecran">
      <div class="ecran-consigne">{TEXTES.carte.consigne}</div>
      <Film position={LECTURES[3]} />
      <div class="ecran-panneau">
        <Page lignes={page.lignes.filter((ligne) => ligne.cle.startsWith("image-") || ligne.cle === "regle")}
              titre="Sur ta carte" />
        <p class="ecran-encadre"><strong>{TEXTES.carte.question}</strong><br />{TEXTES.carte.reponse}</p>
        <button class="bouton-principal" onclick={etapeFinie}>{TEXTES.carte.bouton}</button>
      </div>
    </div>

  {:else}
    <div class="ecran">
      <div class="ecran-consigne"><strong>{TEXTES.porte.consigne}</strong></div>
      <div class="ecran-panneau">
        {#each TEXTES.porte.paragraphes as paragraphe (paragraphe)}
          <p class="ecran-encadre">{paragraphe}</p>
        {/each}
        <Page lignes={page.lignes} titre="Ta page de calcul, en entier" />
        <button class="bouton-secondaire" onclick={recommencer}>Rejouer la station (la page sera effacée)</button>
        {#if auQuitter !== null}
          <button class="bouton-principal" onclick={auQuitter}>Revenir à l'accueil</button>
        {/if}
      </div>
    </div>
  {/if}
</main>

<style>
  .reprise {
    margin: 8px 12px 0;
    padding: 8px 12px;
    border-radius: 10px;
    border: 1px dashed var(--trait);
    font-size: 13px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  /* L'encadré de ce qui est admis : la couleur des valeurs admises, et le mot dans le texte. */
  .admis {
    border-color: var(--admise);
  }
</style>
