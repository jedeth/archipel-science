<!--
  L'ÉTABLI « LE CANON SUR LA MONTAGNE »
  =====================================
  On tire un boulet depuis une montagne et on change deux hypothèses : sol plat ou Terre ronde,
  pesanteur partout la même ou qui faiblit. La scène montre la trajectoire du modèle choisi et,
  en pointillé, celle du modèle complet quand on sort du domaine.

      <EtabliCanon />

  Portage de la page prototype de claude.ai (31/12/2026) : mêmes parties, dans le même ordre,
  mêmes textes, mêmes réglages. CETTE VUE NE CALCULE RIEN : elle garde les quatre réglages, les
  donne à la lecture (lecture-canon.js), et pose ce qu'elle reçoit dans les pièces du gabarit.
-->
<script>
  import { onDestroy } from "svelte";
  import Formule from "../composants/Formule.svelte";
  import Carte from "./Carte.svelte";
  import Questions from "./Questions.svelte";
  import Choix from "./Choix.svelte";
  import Curseur from "./Curseur.svelte";
  import Toile from "./Toile.svelte";
  import Legende from "./Legende.svelte";
  import Jauge from "./Jauge.svelte";
  import Mesures from "./Mesures.svelte";
  import Preuves from "./Preuves.svelte";
  import Marches from "./Marches.svelte";
  import Demontre from "./Demontre.svelte";
  import { CANON, QUESTIONS, SOLS, PESANTEURS, MONTAGNES, VITESSE, DEPART, NOTE_DES_MONTAGNES, DIT, LIBELLES } from "./contenu-canon.js";
  import { voirLaScene } from "./voir.js";
  import { lireLeCanon, horlogeDuCanon, dureeDuVol, FILM } from "./lecture-canon.js";
  import { dessinerLeCanon } from "./dessin-canon.js";
  import { calme } from "./calme.js";

  // ---- L'état : les quatre réglages, la question choisie, l'instant du film ----
  let reglages = $state.raw({ ...DEPART });
  let question = $state(-1);
  let instant = $state(null);      // l'instant du modèle pendant qu'un tir se joue (s), ou null
  let horloge = $state("");
  let film = null;                 // le numéro de l'image demandée au navigateur, ou null

  // Tout ce que l'écran affiche, recalculé à chaque réglage.
  let lu = $derived(lireLeCanon(reglages));

  function arreter() { if (film !== null) cancelAnimationFrame(film); film = null; instant = null; }
  function regler(changement) { arreter(); horloge = ""; reglages = { ...reglages, ...changement }; }
  function choisirLaQuestion(i) { question = i; regler(QUESTIONS[i].regle); }

  // Le joueur touche « Tirer » : le film dure six secondes, quel que soit le vol.
  function tirer() {
    arreter();
    const dureeMax = lu.dessin.dureeMax;
    if (calme()) { horloge = dureeDuVol(dureeMax); return; }
    const debut = performance.now();
    const image = (maintenant) => {
      const part = Math.min(1, (maintenant - debut) / (FILM.valeur * 1000));
      instant = part * dureeMax;
      horloge = horlogeDuCanon(instant, dureeMax);
      film = part < 1 ? requestAnimationFrame(image) : null;
    };
    film = requestAnimationFrame(image);
  }
  onDestroy(arreter);

  const peindre = (g, L, H, C, police) => dessinerLeCanon(g, L, H, C, police, lu.dessin, instant, LIBELLES);
</script>

<Carte titre={LIBELLES.questions}>
  <Questions questions={QUESTIONS} choisie={question} auChoisir={choisirLaQuestion} />
</Carte>

<Carte titre={LIBELLES.scene}>
  <Toile nom={LIBELLES.toile} hauteur={300} {peindre} />
  <Legende lignes={lu.fantomeVisible ? [["", LIBELLES.legende], ["f", LIBELLES.legendeFantome]] : [["", LIBELLES.legende]]} />
  <p class="gras recit" aria-live="polite">{lu.recit}</p>
  <p class="recit-fantome" aria-live="polite">{lu.recitFantome}</p>
  <p class="petit">{horloge}</p>

  <Choix nom={LIBELLES.montagne} options={MONTAGNES} valeur={reglages.h} note={NOTE_DES_MONTAGNES} auChoisir={(h) => regler({ h })} />
  <Curseur nom={LIBELLES.vitesse} dite={lu.vitesseDite} min={VITESSE.min / 1000} max={VITESSE.max / 1000} pas={VITESSE.pas / 1000} valeur={reglages.v / 1000}
           moins={LIBELLES.moins} plus={LIBELLES.plus} auRegler={(v) => regler({ v: Math.round(v * 10) * 100 })} />
  <div class="lancer"><button type="button" class="bouton-principal" onclick={(e) => { voirLaScene(e.currentTarget); tirer(); }}>{LIBELLES.lancer}</button></div>
</Carte>

<Carte titre={LIBELLES.hypotheses}>
  <Choix nom={LIBELLES.sol} options={SOLS} valeur={reglages.sol} auChoisir={(sol) => regler({ sol })} />
  <Choix nom={LIBELLES.pesanteur} options={PESANTEURS} valeur={reglages.pes} auChoisir={(pes) => regler({ pes })} />
  <p class="gras modele">{lu.modele.nom}</p>
  <p class="petit">{DIT.loi} <Formule latex={lu.modele.energie} />.</p>
  <div class="formule-encadree"><Formule latex={lu.modele.loi} bloc /></div>
  <p class="petit suite">{DIT.demontre}</p>
  <Demontre liste={lu.modele.demontre} enLigne />
</Carte>

<Carte titre={LIBELLES.domaine}>
  <p class="petit">{DIT.jauges}</p>
  {#each lu.jauges as jauge}<Jauge nom={jauge.nom} {jauge} />{/each}
</Carte>

<Carte titre={LIBELLES.mesures}>
  <Mesures mesures={lu.mesures} />
</Carte>

<Carte titre={LIBELLES.preuves}>
  <p class="petit">{DIT.preuves}</p>
  <Preuves preuves={lu.preuves} />
</Carte>

<Carte titre={LIBELLES.outils}>
  <p class="petit">{DIT.outils}</p>
  <Marches marches={[{ outils: lu.outils }]} />
</Carte>

<Carte titre={LIBELLES.fissure}>
  <p>{lu.casse}</p>
  {#if lu.histoire}<p class="petit">{lu.histoire}</p>{/if}
</Carte>

<Carte titre={LIBELLES.faux}>
  {#each CANON.faux as phrase}<p class="petit">{phrase}</p>{/each}
  <p class="petit">{CANON.sources}</p>
</Carte>

<style>
  .recit { margin-top: 10px; }
  .recit-fantome { color: var(--fantome); }
  .modele { margin-top: 12px; }
  .suite { margin-top: 10px; }
</style>
