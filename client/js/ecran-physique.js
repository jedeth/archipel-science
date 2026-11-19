// client/js/ecran-physique.js — l'onglet Problèmes et la fiche, à l'écran.
//
// Rôle : montrer une session de problèmes (quatre exercices d'un modèle : la
// chute libre, ou Pythagore depuis la tranche 15) et la fiche du modèle. Comme
// defi.js pour le défi, ce module tient son écran ; tout ce qui se calcule vient
// de physique.js (le déroulé, commun à tous les modèles) et fiche.js (le HTML de
// la fiche), tout ce qui s'enregistre passe par des rappels que interface.js lui
// donne (la fenêtre du geste, le dragon, la sauvegarde).
//
// Le parcours : l'accueil liste les modèles de la classe de l'élève → « Commencer »
// (la fiche d'office, la toute première fois pour ce modèle) → les exercices, étape
// par étape, la figure au-dessus → le bilan, avec le geste qui a coûté le plus, et
// « Choisir un autre problème » pour revenir à l'accueil.

import { CONFIG } from './adaptatif.js';
import { consignePour, messageVidePour, rendreSaisie, rendreRetour, figerSaisie } from './saisie.js';
import { tirerExercice, jugerEtape, creerDeroule, avancer, ordreSession, enregistrerExercice, bilanPhysique, marquerFicheVue, inscrireDetour, inscrireResultatDetour, exerciceParId, LISTE_MODELES } from './physique.js';
import { demarrerRoutage, reprendreExercice } from './routage.js';
import { ficheHtml, idAncre } from './fiche.js';

const $ = (id) => document.getElementById(id);

/**
 * Prépare l'onglet Problèmes et l'écran de la fiche.
 * Reçoit : {
 *   hasard,                     le générateur ;
 *   progression(),              la progression courante (une fonction : interface.js
 *                               peut la remplacer après un conflit de sauvegarde) ;
 *   montrerEcran(nom),          pour passer de l'onglet à la fiche et retour ;
 *   nomDuGeste(code),           le nom d'un geste, comme l'onglet Gestes l'écrit ;
 *   surTentative(item, verdict, tempsMs, cible),
 *                               inscrit l'essai d'une étape de geste dans la fenêtre du
 *                               geste et fait grandir le dragon, SANS sauvegarder ; `cible`
 *                               est le bouton à qui rendre le focus après une évolution ;
 *   sauvegarder(),              enregistre la progression. Une seule fois par validation :
 *                               deux envois simultanés se feraient conflit sur le serveur ;
 *   travaillerGeste(code),      ouvre l'atelier d'un geste (fiche, bilan) ;
 *   gesteMaitrise(code),        vrai si le geste est maîtrisé (pas de détour alors) ;
 *   partirEnDetour(),           ouvre le détour en cours (routage_en_cours) sur Jouer ;
 *   modeles(),                  les modèles que l'élève voit, selon sa classe }.
 * Renvoie : { ouvrir, revenir } — ouvrir : quand l'onglet Problèmes s'affiche ;
 *   revenir : quand le détour est fini (ou abandonné en « partiel »).
 */
export function preparerPhysique(options) {
  // modeles() : les modèles que l'élève voit (selon sa classe) ; tous par défaut.
  const { hasard, progression, montrerEcran, nomDuGeste, surTentative, sauvegarder, travaillerGeste, gesteMaitrise, partirEnDetour, modeles = () => LISTE_MODELES } = options;

  // L'état de la session : ce qu'on est en train de faire.
  const etat = {
    ordre: null,          // les identifiants des exercices de la session, dans l'ordre
    rang: 0,              // l'exercice en cours dans cet ordre
    deroule: null,        // le déroulé de l'exercice en cours (physique.creerDeroule)
    finis: [],            // les déroulés finis de la session, pour le bilan
    saisie: null,         // le composant de saisie de l'étape
    debut: 0,             // l'horodatage de l'affichage de l'étape (temps de réponse, en silence)
    retourFiche: null,    // ce que fait le bouton « Revenir » de la fiche
    modele: null,         // le modèle de la session (« chute_libre », « pythagore »), tranche 15
  };

  // ── La fiche ───────────────────────────────────────────────────────────────

  /**
   * Met dans l'écran la fiche d'un modèle (chaque modèle a la sienne depuis la
   * tranche 15). Ses boutons de gestes ouvrent l'atelier ; l'exercice en cours
   * reste en mémoire.
   */
  function preparerFiche(idModele) {
    const modele = LISTE_MODELES.find((m) => m.id === idModele) ?? LISTE_MODELES[0];
    $('fiche').innerHTML = ficheHtml(modele, { nomDuGeste });
    for (const bouton of $('fiche').querySelectorAll('[data-geste]')) {
      bouton.addEventListener('click', () => travaillerGeste(bouton.dataset.geste));
    }
  }
  /** Le modèle dont on parle en ce moment : celui de l'exercice, sinon de la session. */
  const modeleCourant = () => etat.deroule?.exercice.modele ?? etat.modele ?? LISTE_MODELES[0].id;

  for (const id of ['fiche-revenir', 'fiche-revenir-haut']) {
    $(id).addEventListener('click', () => etat.retourFiche?.());
  }

  /**
   * Montre la fiche, à une ancre ou en haut.
   * Reçoit : l'ancre (ou null), le texte du bouton de retour, et ce qu'il fait.
   */
  function ouvrirFiche(ancre, libelle, surRetour, idModele = modeleCourant()) {
    preparerFiche(idModele);
    for (const id of ['fiche-revenir', 'fiche-revenir-haut']) $(id).textContent = libelle;
    etat.retourFiche = surRetour;
    montrerEcran('fiche');
    for (const vieux of $('fiche').querySelectorAll('.cible')) vieux.classList.remove('cible');
    const cible = ancre ? $(idAncre(ancre)) : null;
    if (cible) {
      cible.classList.add('cible'); // un fond discret : « c'est ici »
      cible.scrollIntoView({ block: 'start' });
    } else {
      window.scrollTo(0, 0);
    }
    $('fiche-revenir-haut').focus({ preventScroll: true });
  }

  // ── L'onglet ───────────────────────────────────────────────────────────────

  /** Montre l'accueil, l'exercice, le détour en cours ou le bilan : un seul des quatre. */
  function montrerPartie(partie) {
    $('physique-accueil').hidden = partie !== 'accueil';
    $('physique-exercice').hidden = partie !== 'exercice';
    $('physique-en-detour').hidden = partie !== 'detour';
    $('physique-bilan').hidden = partie !== 'bilan';
  }

  /**
   * L'accueil : un bloc par modèle que l'élève voit (sa classe en décide), avec
   * « Commencer » et « Relire la fiche » (tranche 15 : l'onglet Problèmes).
   */
  function rendreAccueil() {
    const liste = $('physique-modeles');
    liste.innerHTML = '';
    for (const m of modeles()) {
      const bloc = document.createElement('article');
      bloc.className = 'modele';
      bloc.innerHTML = `<h3></h3><p class="note"></p><div class="actions"><button type="button" class="principal">Commencer</button><button type="button" class="relire">Relire la fiche</button></div>`;
      bloc.querySelector('h3').textContent = m.nom;
      bloc.querySelector('p').textContent = m.description ?? '';
      bloc.querySelector('.principal').addEventListener('click', () => commencer(m.id));
      bloc.querySelector('.relire').addEventListener('click', () => ouvrirFiche(null, 'Revenir', () => montrerEcran('physique'), m.id));
      liste.append(bloc);
    }
    ajouterCarteJeu(liste);
  }

  /**
   * La carte du jeu de physique (tranche 16) : un autre projet de Jérôme,
   * l'oscillateur harmonique, servi par le serveur sous /jeu-physique/. Il s'ouvre
   * dans sa propre page (un lien, pas un cadre intégré). La carte n'apparaît que
   * si le serveur a le jeu : on le lui demande une fois (une requête HEAD, sans
   * télécharger la page), et on retient la réponse.
   */
  function ajouterCarteJeu(liste) {
    etat.jeuDisponible ??= fetch('/jeu-physique/', { method: 'HEAD' }).then((r) => r.ok).catch(() => false);
    etat.jeuDisponible.then((ok) => {
      if (!ok || liste.querySelector('.carte-jeu')) return;
      const bloc = document.createElement('article');
      bloc.className = 'modele carte-jeu';
      bloc.innerHTML = '<h3>Jeu de physique : l’oscillateur</h3>'
        + '<p class="note">Un ressort, des masses, un chronomètre : un jeu en épisodes, où l’on mesure et calcule avant de découvrir les lois. Il s’ouvre dans sa propre page ; son bouton « Revenir aux exercices » ramène ici.</p>'
        + '<div class="actions"><a class="principal bouton-jeu" href="/jeu-physique/?retour=/">Jouer</a></div>';
      liste.append(bloc);
    });
  }

  /** L'onglet s'affiche : l'accueil à jour, ou le détour en cours. */
  function ouvrir() {
    rendreAccueil();
    // Un détour en cours passe avant tout : l'exercice attend qu'on revienne.
    const routage = progression().routage_en_cours;
    if (routage) {
      let titre = routage.exercice;
      try { titre = exerciceParId(routage.exercice).exercice.titre; } catch { /* un exercice disparu : on garde l'identifiant */ }
      $('physique-en-detour-texte').textContent = `Un détour est en cours : ${nomDuGeste(routage.geste)}, pour revenir à «\u00a0${titre}\u00a0».`;
      montrerPartie('detour');
    } else if (!$('physique-en-detour').hidden) {
      montrerPartie(etat.deroule ? 'exercice' : 'accueil'); // le détour a été effacé ailleurs (réinitialisation)
    } else if (!$('physique-bilan').hidden) {
      // Une session finie : on revient à l'accueil, pour pouvoir changer de modèle
      // (relecture du 16/11 : on restait sur le bilan jusqu'au rechargement).
      montrerPartie('accueil');
    }
  }

  /**
   * Part en détour depuis l'étape en cours : on écrit dans la progression tout ce
   * qu'il faudra pour revenir (routage.js), on sauvegarde, et interface.js ouvre
   * l'atelier du geste.
   */
  function partir() {
    const etape = etat.deroule.exercice.etapes[etat.deroule.index];
    progression().routage_en_cours = demarrerRoutage({
      deroule: etat.deroule,
      geste: etape.geste,
      // Les exercices déjà finis de la session : leur journal et leurs détours
      // suffisent au bilan et à l'inscription.
      session: { ordre: etat.ordre, rang: etat.rang, finis: etat.finis.map((d) => ({ journal: d.journal, detours: d.detours ?? [] })) },
      date: new Date().toISOString().slice(0, 10),
    });
    sauvegarder();
    partirEnDetour();
  }

  /**
   * Le retour : l'exercice reconstruit depuis son tirage, arrêté sur l'étape
   * ratée, la session telle qu'on l'avait laissée ; le détour est effacé de la
   * progression. Une phrase de contexte rappelle où l'on en était.
   */
  function revenir() {
    const routage = progression().routage_en_cours;
    if (!routage) return montrerEcran('physique');
    const { deroule, session } = reprendreExercice(routage);
    etat.deroule = deroule;
    etat.ordre = session.ordre;
    etat.rang = session.rang;
    etat.finis = session.finis;
    progression().routage_en_cours = null;
    // Le détour est inscrit dès maintenant, pas à la fin de l'exercice : une
    // fermeture avant la fin ne l'efface pas de la page parent.
    inscrireDetour(progression(), deroule.exercice.id, deroule.detours[deroule.detours.length - 1]);
    sauvegarder();
    const ex = deroule.exercice;
    etat.modele = ex.modele ?? 'chute_libre';
    $('physique-titre').textContent = ex.titre;
    // « On reprend : un galet… » : la situation continue la phrase, sans majuscule.
    // L'étape où l'on en était s'affiche juste en dessous : on ne la répète pas.
    const situation = ex.situation.charAt(0).toLowerCase() + ex.situation.slice(1);
    $('physique-situation').textContent = `On reprend : ${situation} ${ex.question}`;
    $('physique-figure').innerHTML = ex.figure ?? '';
    montrerPartie('exercice');
    montrerEcran('physique');
    afficherEtape();
  }

  /**
   * Une nouvelle session d'un modèle : ses exercices (quatre au plus), dans un
   * ordre tiré. La toute première fois pour ce modèle, sa fiche d'abord (« lecture
   * guidée de trente secondes », décision de l'étape 0).
   */
  function commencer(idModele = etat.modele ?? LISTE_MODELES[0].id) {
    etat.modele = idModele;
    etat.ordre = ordreSession(hasard, idModele).slice(0, CONFIG.EXERCICES_PHYSIQUE_PAR_SESSION);
    etat.rang = 0;
    etat.finis = [];
    if (marquerFicheVue(progression(), new Date().toISOString().slice(0, 10), idModele)) {
      sauvegarder();
      ouvrirFiche(null, 'C’est parti', () => { montrerEcran('physique'); lancerExercice(); }, idModele);
      return;
    }
    lancerExercice();
  }

  /** L'exercice du rang courant : tiré, puis sa première étape. */
  function lancerExercice() {
    etat.deroule = creerDeroule(tirerExercice(etat.ordre[etat.rang], hasard));
    const ex = etat.deroule.exercice;
    $('physique-titre').textContent = ex.titre;
    $('physique-situation').textContent = `${ex.situation} ${ex.question}`;
    // La figure codée (Pythagore), au-dessus des étapes, tout du long.
    $('physique-figure').innerHTML = ex.figure ?? '';
    montrerPartie('exercice');
    afficherEtape();
  }

  /** Affiche l'étape en cours, saisie neuve. */
  function afficherEtape() {
    const { exercice, index } = etat.deroule;
    const etape = exercice.etapes[index];
    $('physique-progres').textContent = `Exercice ${etat.rang + 1} sur ${etat.ordre.length} · étape ${index + 1} sur ${exercice.etapes.length}`;
    // Une lecture ou un calcul posent leur question eux-mêmes (« Calcule t pour… ») :
    // « Choisis : » ou « Calcule : » au-dessus feraient doublon. Seule l'isolation
    // garde sa consigne, qui dit comment répondre (choisir la forme, remplir).
    $('physique-consigne').textContent = etape.item.sens === 'isoler' ? consignePour(etape.item) : '';
    $('physique-enonce').innerHTML = etape.item.enonceHtml;
    etat.saisie = rendreSaisie($('physique-saisie'), etape.item, hasard, valider);
    $('physique-retour').hidden = true;
    $('physique-valider').hidden = false;
    $('physique-voir-fiche').hidden = true;
    $('physique-detour').hidden = true;
    $('physique-retenter').hidden = true;
    $('physique-suivant').hidden = true;
    etat.debut = Date.now();
    etat.saisie.focus();
  }

  /** Les trois éléments du bloc de retour, pour saisie.rendreRetour. */
  const blocRetour = () => ({ retour: $('physique-retour'), message: $('physique-retour-message'), correction: $('physique-retour-correction') });

  /** Lit la réponse, la juge, fait avancer l'exercice, et montre la suite. */
  function valider() {
    if ($('physique-valider').hidden) return; // déjà validé
    const etape = etat.deroule.exercice.etapes[etat.deroule.index];
    const reponse = etat.saisie.lire();
    if (reponse === null) {
      rendreRetour(blocRetour(), { juste: false, message: messageVidePour(etape.item) });
      return;
    }
    const temps = Date.now() - etat.debut;
    const verdict = jugerEtape(etape, reponse);
    // Une étape de geste sait si son geste est maîtrisé : sinon, un échec propose le détour.
    const suite = avancer(etat.deroule, verdict, { gesteMaitrise: etape.type === 'geste' ? gesteMaitrise(etape.geste) : true });
    rendreRetour(blocRetour(), suite.verdict);

    if (suite.action === 'reessayer') {
      etat.debut = Date.now(); // le temps du second essai se mesure à partir de maintenant
      return; // la saisie reste ouverte, Valider aussi
    }
    figerSaisie($('physique-saisie'));
    $('physique-valider').hidden = true;
    if (suite.action === 'proposer' || suite.action === 'detour') {
      // L'essai compte dans la fenêtre du geste, comme tout essai de geste.
      surTentative(etape.item, verdict, temps, $('physique-detour'));
      sauvegarder();
      const nom = nomDuGeste(etape.geste);
      // Le message générique (« regarde le calcul ligne à ligne ») renverrait à une
      // correction qu'on ne montre pas encore : on dit simplement que c'est faux.
      const erreur = suite.verdict.code === 'CALCUL' ? 'Ce n’est pas le bon résultat.' : suite.verdict.message;
      $('physique-retour-message').textContent = suite.action === 'proposer'
        ? `${erreur} On s’entraîne sur «\u00a0${nom}\u00a0» et on revient ici, ou tu retentes ?`
        : `${erreur} On part s’entraîner sur «\u00a0${nom}\u00a0», puis on revient ici, avec les mêmes valeurs.`;
      $('physique-detour').textContent = suite.action === 'proposer' ? 'On s’entraîne et on revient' : 'On y va';
      $('physique-detour').hidden = false;
      $('physique-retenter').hidden = suite.action !== 'proposer';
      $('physique-detour').focus();
      return;
    }
    if (suite.action === 'fiche') {
      $('physique-retour-message').textContent = `${suite.verdict.message} On relit la fiche, puis tu retentes.`;
      $('physique-voir-fiche').hidden = false;
      $('physique-voir-fiche').focus();
      return;
    }
    $('physique-suivant').textContent = libelleSuivant();
    $('physique-suivant').hidden = false;
    $('physique-suivant').focus();
    if (suite.enregistrer) surTentative(etape.item, verdict, temps, $('physique-suivant'));
    if (suite.retourDetour) inscrireResultatDetour(progression(), etat.deroule.exercice.id, suite.retourDetour);
    if (etat.deroule.fini) finirExercice();
    if (suite.enregistrer || etat.deroule.fini) sauvegarder(); // un seul envoi
  }

  /** Le texte du bouton qui fait avancer : étape, exercice, ou bilan. */
  function libelleSuivant() {
    if (!etat.deroule.fini) return 'Étape suivante';
    return etat.rang + 1 < etat.ordre.length ? 'Exercice suivant' : 'Voir le bilan';
  }

  /** L'exercice est fini : la phrase de vérification sous la correction, et on l'inscrit. */
  function finirExercice() {
    const li = document.createElement('li');
    li.className = 'verification';
    li.textContent = etat.deroule.exercice.verification;
    $('physique-retour-correction').append(li);
    enregistrerExercice(progression(), etat.deroule);
    etat.finis.push(etat.deroule);
  }

  /** Suivant : l'étape d'après, l'exercice d'après, ou le bilan. */
  function suivant() {
    if (!etat.deroule.fini) return afficherEtape();
    etat.rang++;
    if (etat.rang < etat.ordre.length) return lancerExercice();
    afficherBilan();
  }

  /** Le bilan de la session : les exercices sans faute, et le geste à retravailler. */
  function afficherBilan() {
    const bilan = bilanPhysique(etat.finis);
    $('physique-bilan-phrase').textContent = bilan.phrase;
    $('physique-bilan-geste').textContent = bilan.geste
      ? `Le geste qui t’a coûté le plus : ${nomDuGeste(bilan.geste)}.`
      : 'Aucun geste raté : bravo.';
    $('physique-bilan-atelier').hidden = !bilan.geste;
    $('physique-bilan-atelier').dataset.geste = bilan.geste ?? '';
    etat.deroule = null;
    montrerPartie('bilan');
    $('physique-encore').focus();
  }

  // ── Les boutons ────────────────────────────────────────────────────────────


  $('physique-detour').addEventListener('click', partir);
  $('physique-retenter').addEventListener('click', afficherEtape); // même étape, saisie neuve ; un second échec impose le détour
  $('physique-reprendre-detour').addEventListener('click', partirEnDetour);
  $('physique-encore').addEventListener('click', () => commencer());
  $('physique-vers-accueil').addEventListener('click', () => { rendreAccueil(); montrerPartie('accueil'); });
  $('physique-valider').addEventListener('click', valider);
  $('physique-suivant').addEventListener('click', suivant);
  $('physique-bilan-atelier').addEventListener('click', () => travaillerGeste($('physique-bilan-atelier').dataset.geste));
  // « Voir la fiche » après un échec de lecture : à l'endroit utile, puis la même étape.
  $('physique-voir-fiche').addEventListener('click', () => {
    const etape = etat.deroule.exercice.etapes[etat.deroule.index];
    ouvrirFiche(etape.ancre, 'Revenir à l’exercice', () => { montrerEcran('physique'); afficherEtape(); });
  });
  // « Fiche » à tout moment : on y va, on revient où l'on était, sans rien changer.
  $('physique-fiche').addEventListener('click', () => ouvrirFiche(null, 'Revenir', () => montrerEcran('physique')));

  montrerPartie('accueil');
  return { ouvrir, revenir };
}
