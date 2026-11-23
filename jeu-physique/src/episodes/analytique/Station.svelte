<!--
  PARCOURS ANALYTIQUE — LE CADRE D'UNE STATION
  ============================================
  Toutes les stations du parcours « du ressort à Hamilton » ont la même suite de dix
  étapes (PARCOURS-ANALYTIQUE-D0-D2.md, section 1.5) :

    accroche, montage, carnet, pari, mesure, page, épreuve, trouvaille, carte, porte.

  Ce composant est le CADRE commun : il sait à quelle étape on en est, il tient la page de
  calcul, il gère la reprise (« tu reprends là où tu t'étais arrêté »), et il affiche les
  étapes qui ne sont que du texte (montage, carnet, pari, trouvaille, carte, porte).

  Ce qui change d'une station à l'autre lui est donné par le parent :
    - des TEXTES (voir le fichier donnees.js de chaque station) ;
    - des « SNIPPETS » : des morceaux d'affichage que le parent écrit entre les balises
      <Station> … </Station>, et que le cadre pose au bon endroit avec {@render …}.

  LES SNIPPETS ATTENDUS. Chacun reçoit un objet « outils » :
      { page,    la page de calcul de la station (src/lib/page.svelte.js)
        pari,    l'identifiant de la réponse choisie au pari, ou null
        finir }  la fonction à appeler quand l'étape est finie
    accroche(outils)   ce qui vient sous la consigne de l'accroche : le geste à faire
    dessin(etape)      le dessin du montage, pour les étapes "montage", "pari" et "carte"
    mesure(outils)     toute l'étape de la mesure
    calcul(outils)     toute l'étape de la page de calcul (les scènes)
    epreuve(outils)    toute l'étape de l'épreuve

  La station A1 a été écrite avant ce cadre : elle a son propre chef d'orchestre
  (src/episodes/a1/EpisodeA1.svelte), qui fait la même chose. Les stations A2 et B3
  passent par ici.

  Utilisation : voir src/episodes/a2/EpisodeA2.svelte.
-->
<script>
  import EnTete from "../../composants/EnTete.svelte";
  import Choix from "../../composants/Choix.svelte";
  import Formule from "../../composants/Formule.svelte";
  import Page from "../a1/Page.svelte";
  import { creerPage } from "../../lib/page.svelte.js";

  let {
    code,                     // le nom court de la station : "a2", "b3". Il sert à ranger sa page.
    numero,                   // le petit texte au-dessus du titre : « Station A2 · à l'essai »
    titre,                    // le titre de la station
    textes,                   // les textes des étapes (voir donnees.js)
    etapeDeDepart = null,     // (développement) l'étape à ouvrir directement, ou null
    auQuitter = null,         // la fonction qui ramène à l'écran d'accueil
    accroche,                 // les cinq snippets décrits plus haut
    dessin,
    mesure,
    calcul,
    epreuve
  } = $props();

  const ETAPES = [
    "accroche", "montage", "carnet", "pari", "mesure", "page", "epreuve", "trouvaille", "carte", "porte"
  ];
  let etape = $state(ETAPES[0]);

  // La page de calcul de la station, relue dans le carnet de l'appareil.
  // svelte-ignore state_referenced_locally
  const page = creerPage(code);

  // LA REPRISE. Si le joueur s'était arrêté en route, la page se souvient de l'étape :
  // on y retourne directement, et on le lui dit.
  let reprise = $state(false);
  // svelte-ignore state_referenced_locally
  if (ETAPES.includes(etapeDeDepart)) {
    // RACCOURCI DE DÉVELOPPEMENT : « #a2-epreuve » ouvre directement cette étape.
    etape = etapeDeDepart;
  } else if (ETAPES.includes(page.etape) && page.etape !== ETAPES[0]) {
    etape = page.etape;
    reprise = true;
  }

  // Chaque fois que l'étape change, la page la retient.
  $effect(() => {
    page.retenirLEtape(etape);
  });

  // Le pari est une ligne de la page ; on y relit l'identifiant de la réponse choisie.
  let pari = $derived(page.lignes.find((ligne) => ligne.cle === "pari")?.valeur ?? null);
  let choixDuPari = $state(null);        // la réponse touchée à l'étape du pari

  // Une étape est finie : on passe à la suivante.
  function finir() {
    const rang = ETAPES.indexOf(etape);
    if (rang < ETAPES.length - 1) etape = ETAPES[rang + 1];
    reprise = false;
    window.scrollTo(0, 0);       // la nouvelle étape s'affiche depuis le haut de la page
  }

  // Le pari est fait : on l'écrit sur la page, puis on avance.
  function parier() {
    page.ajouter({
      cle: "pari",
      texte: "Ton pari : « " + choixDuPari.texte + " »",
      origine: "toi",
      valeur: choixDuPari.id,
    });
    finir();
  }

  // Tout recommencer : la page redevient blanche.
  function recommencer() {
    page.effacer();
    choixDuPari = null;
    reprise = false;
    etape = ETAPES[0];
    window.scrollTo(0, 0);
  }

  // Les outils donnés aux snippets. « get » : la valeur est relue à chaque fois qu'on la
  // demande, elle reste donc à jour quand le pari change.
  const outils = {
    page,
    get pari() { return pari; },
    finir,
  };

  // Les lignes de la page à montrer sur la carte souvenir : celles dont la clé commence
  // par l'un des débuts listés dans textes.carte.cles.
  let lignesDeLaCarte = $derived(
    page.lignes.filter((ligne) => textes.carte.cles.some((debut) => ligne.cle.startsWith(debut)))
  );
</script>

<EnTete {numero} {titre} {auQuitter} />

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
        {textes.accroche.consigne} <strong>{textes.accroche.geste}</strong>
      </div>
      {@render accroche(outils)}
    </div>

  {:else if etape === "montage"}
    <div class="ecran">
      <div class="ecran-consigne">{textes.montage.consigne}</div>
      {@render dessin("montage")}
      <div class="ecran-panneau">
        {#each textes.montage.paragraphes as paragraphe (paragraphe)}
          <p class="ecran-encadre">{paragraphe}</p>
        {/each}
        <button class="bouton-principal" onclick={finir}>{textes.montage.bouton}</button>
      </div>
    </div>

  {:else if etape === "carnet"}
    <div class="ecran">
      <div class="ecran-consigne">{textes.carnet.consigne}</div>
      <div class="ecran-panneau">
        {#each textes.carnet.paragraphes as paragraphe (paragraphe)}
          <p class="ecran-encadre">{paragraphe}</p>
        {/each}
        <!-- Ce qui est admis est dit, et mis à part. -->
        <p class="ecran-encadre admis">{textes.carnet.admis}</p>
        <button class="bouton-principal" onclick={finir}>{textes.carnet.bouton}</button>
      </div>
    </div>

  {:else if etape === "pari"}
    <div class="ecran">
      <div class="ecran-consigne"><strong>{textes.pari.demande}</strong></div>
      {@render dessin("pari")}
      <div class="ecran-panneau">
        <Choix reponses={textes.pari.reponses} choisie={choixDuPari} enColonne
               auChoisir={(reponse) => { choixDuPari = reponse; }} />
        {#if choixDuPari !== null}
          <p class="ecran-encadre" aria-live="polite">{textes.pari.note}</p>
          <button class="bouton-principal" onclick={parier}>{textes.pari.bouton}</button>
        {/if}
      </div>
    </div>

  {:else if etape === "mesure"}
    {@render mesure(outils)}

  {:else if etape === "page"}
    {@render calcul(outils)}

  {:else if etape === "epreuve"}
    {@render epreuve(outils)}

  {:else if etape === "trouvaille"}
    <div class="ecran">
      <div class="ecran-consigne"><strong>{textes.trouvaille.consigne}</strong></div>
      <div class="ecran-panneau">
        {#each textes.trouvaille.paragraphes as paragraphe (paragraphe)}
          <p class="ecran-encadre">{paragraphe}</p>
        {/each}
        <Formule bloc latex={textes.trouvaille.formule} />
        <p class="ecran-note">{textes.trouvaille.legende}</p>
        <button class="bouton-principal" onclick={finir}>{textes.trouvaille.bouton}</button>
      </div>
    </div>

  {:else if etape === "carte"}
    <div class="ecran">
      <div class="ecran-consigne">{textes.carte.consigne}</div>
      {@render dessin("carte")}
      <div class="ecran-panneau">
        <Page lignes={lignesDeLaCarte} titre="Sur ta carte" />
        <p class="ecran-encadre"><strong>{textes.carte.question}</strong><br />{textes.carte.reponse}</p>
        <button class="bouton-principal" onclick={finir}>{textes.carte.bouton}</button>
      </div>
    </div>

  {:else}
    <div class="ecran">
      <div class="ecran-consigne"><strong>{textes.porte.consigne}</strong></div>
      <div class="ecran-panneau">
        {#each textes.porte.paragraphes as paragraphe (paragraphe)}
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
