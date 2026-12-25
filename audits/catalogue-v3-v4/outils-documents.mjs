// Fabrique les listes des deux catalogues (V3 et V4) à partir des lots. Les textes d'introduction sont dans docs/*.tete.md.
import fs from 'fs';
// Usage : node audits/catalogue-v3-v4/outils-documents.mjs [dépôt]   → écrit audits/V3-CATALOGUE-DES-NOTIONS.md et audits/V4-OCEAN-DES-NOTIONS.md
import path from 'path';
import { LOTS, ICI, duDepot } from './outils-valider.mjs';
const N = await duDepot('jeu-physique/src/notions/notions.js');
const O = await duDepot('jeu-physique/src/ocean/catalogue.js');
const OC = await duDepot('jeu-physique/src/ocean/ocean.js');
const E = (await duDepot('jeu-physique/src/notions/etapes.js')).ETAPES;
// L'île d'accueil d'un talon : celle où ses prérequis se jouent déjà (à défaut, celle de ses prérequis neufs).
const ILE_DE = {};
for (const i of O.ILES) for (const e of OC.etapesDeLIle(i.cle)) ILE_DE[e.nom] = i.cle;
const ilesDeLaNotion = (cle) => [...new Set(Object.entries(E).filter(([, ns]) => ns.includes(cle)).map(([et]) => ILE_DE[et] ?? '?'))];
const accueil = {};
{
  const toutes = Object.fromEntries(LOTS.flatMap((l) => l.sections.flatMap((s) => s.notions)).map((n) => [n.cle, n]));
  const trouver = (n, vu = new Set()) => {
    if (vu.has(n.cle)) return null; vu.add(n.cle);
    const score = {};
    for (const a of n.avant) for (const i of ilesDeLaNotion(a)) score[i] = (score[i] ?? 0) + 1;
    const m = Object.entries(score).sort((a, b) => b[1] - a[1])[0];
    if (m) return m[0];
    for (const a of n.avant) if (toutes[a]) { const r = trouver(toutes[a], vu); if (r) return r; }
    return null;
  };
  for (const n of Object.values(toutes)) accueil[n.cle] = trouver(n);
}
const ILE = Object.fromEntries(O.ILES.map((i) => [i.cle, i.nom]));
const NOM_SORTE = { objet: 'objet', operation: 'opération', loi: 'loi', instrument: 'instrument' };
const NOM_CYCLE = { '2de': '2de', '1re': '1re', Tle: 'Tle', TleX: 'Tle expertes', U1: 'bac + 1', U2: 'bac + 2', U3: 'bac + 3' };
const DISC = { maths: 'Maths', physique: 'Physique', chimie: 'Chimie' };
const neuves = Object.fromEntries(LOTS.flatMap((l) => l.sections.flatMap((s) => s.notions)).map((n) => [n.cle, n]));
const nomDe = (c) => (N.NOTIONS[c]?.nom ?? neuves[c]?.nom ?? c).split(' : ')[0];
function liste(lot, avecIle) {
  let out = '';
  for (const s of lot.sections) {
    out += `\n### ${DISC[s.discipline]} — ${s.titre} (${s.notions.length})\n\n`;
    for (const n of s.notions) {
      const [prog, ...hist] = n.source.split(' · ');
      const ile = avecIle ? (accueil[n.cle] ? ` Île d'accueil proposée : ${ILE[accueil[n.cle]] ?? accueil[n.cle]}.` : ' Île d\'accueil : à dessiner.') : '';
      out += `- **${n.nom}** — \`${n.cle}\`, ${NOM_CYCLE[n.cycle]}, ${NOM_SORTE[n.sorte]}. Vient après : ${n.avant.map(nomDe).join(' ; ')}. Source : ${prog}.${hist.length ? ' Histoire : ' + hist.join(' · ') + '.' : ''}${ile}${n.filieres.length ? ' Filières : ' + n.filieres.join(', ') + '.' : ''}\n`;
    }
  }
  return out;
}
// le tableau avant / après
const CYCLES = ['2de', '1re', 'Tle', 'TleX', 'U1', 'U2', 'U3'];
function tableau(cycles, lots) {
  let t = `| | ${cycles.map((c) => NOM_CYCLE[c]).join(' | ')} |\n|---|${cycles.map(() => '---').join('|')}|\n`;
  for (const d of ['maths', 'physique', 'chimie']) {
    const avant = (c) => N.LISTE.filter((n) => n.discipline === d && n.cycle === c && !neuves[n.cle]).length;
    const plus = (c) => Object.values(neuves).filter((n) => n.discipline === d && n.cycle === c && lots.some((l) => l.sections.some((s) => s.notions.includes(n)))).length;
    t += `| ${DISC[d]} | ${cycles.map((c) => `${avant(c)} + **${plus(c)}**`).join(' | ')} |\n`;
  }
  return t;
}
// l'accueil par île
function parIle(lot) {
  const g = {};
  for (const s of lot.sections) for (const n of s.notions) (g[accueil[n.cle] ?? ''] ??= []).push(n.cle);
  const lignes = Object.entries(g).filter(([k]) => k).sort((a, b) => b[1].length - a[1].length).map(([k, v]) => `| ${ILE[k] ?? k} | ${v.length} | ${v.map((c) => '`' + c + '`').join(', ')} |`);
  return `| Île | Talons | Lesquels |\n|---|---|---|\n${lignes.join('\n')}\n` + (g[''] ? `\nSans île d'accueil (${g[''].length}) : ${g[''].map((c) => '`' + c + '`').join(', ')}.\n` : '');
}
// les liens entre disciplines
function croisements(lot) {
  let dedans = 0, dehors = 0; const paires = {};
  for (const s of lot.sections) for (const n of s.notions) for (const a of n.avant) { const d = N.NOTIONS[a]?.discipline ?? neuves[a]?.discipline; if (d === n.discipline) dedans++; else { dehors++; const k = DISC[n.discipline] + ' ← ' + (DISC[d] ?? d); paires[k] = (paires[k] ?? 0) + 1; } }
  return { dedans, dehors, paires };
}
// les îles proposées pour la V4 : par discipline et domaine
const ILES_V4 = [
  ['maths', ['logique'], 'Les fondations', 'ensembles, applications, ordres, infinis'],
  ['maths', ['calcul-litteral', 'nombres', 'fonctions', 'trigonometrie'], 'La boîte à outils', 'sommes, binôme, réels, fonctions usuelles'],
  ['maths', ['analyse'], 'L\'analyse', 'trois îles, une par année : le microscope (limites, dérivées, intégrale), les sommes sans fin (séries, Fourier, plusieurs variables), la licence (mesure, Hilbert, analyse complexe, distributions)'],
  ['maths', ['algebre', 'arithmetique'], 'L\'algèbre', 'trois îles : l\'algèbre linéaire, la réduction, les structures (groupes, anneaux, corps)'],
  ['maths', ['topologie', 'geometrie', 'reperes'], 'La forme de l\'espace', 'topologie, géométrie affine, courbes et surfaces'],
  ['maths', ['probabilites', 'statistiques'], 'Le hasard apprivoisé', 'variables aléatoires, lois, convergences, estimation'],
  ['maths', ['numerique'], 'Le calcul sur machine', 'approcher, résoudre, et savoir de combien on se trompe'],
  ['physique', ['mouvement', 'forces', 'gravitation', 'energie'], 'La mécanique', 'du point au solide, de Newton à Lagrange, jusqu\'aux étoiles'],
  ['physique', ['fluides', 'materiaux'], 'Ce qui coule, ce qui tient', 'fluides et milieux continus'],
  ['physique', ['thermique'], 'La chaleur et le grand nombre', 'thermodynamique, puis physique statistique'],
  ['physique', ['electricite', 'magnetisme'], 'Les champs', 'de l\'électrostatique aux ondes dans la matière'],
  ['physique', ['ondes', 'optique'], 'Les ondes et la lumière', 'optique géométrique, ondulatoire, de Fourier'],
  ['physique', ['moderne'], 'Le monde quantique et relativiste', 'relativité, quantique, noyau, solide'],
  ['physique', ['signal', 'mesure'], 'La mesure et le signal', 'incertitudes, électronique, traitement du signal'],
  ['chimie', ['atome', 'liaison'], 'La liaison', 'de l\'orbitale à la molécule calculée'],
  ['chimie', ['thermochimie'], 'Les équilibres', 'thermodynamique chimique, mélanges, phases'],
  ['chimie', ['cinetique'], 'La vitesse', 'ordres, mécanismes, catalyse, photochimie'],
  ['chimie', ['acides-bases', 'oxydoreduction'], 'Les solutions et l\'électrochimie', 'pH, complexes, potentiels, corrosion'],
  ['chimie', ['organique'], 'La synthèse', 'réactivité, création de liaisons, stratégie'],
  ['chimie', ['analyse'], 'L\'analyse', 'spectroscopies, séparations, électrochimie analytique'],
  ['chimie', ['solide', 'matiere'], 'Le solide', 'cristaux, diagrammes, matériaux'],
];
function ilesV4() {
  let t = '| Discipline | Île ou groupe d\'îles proposé | Ce qu\'on y trouve | Déjà sur la carte | Neuves | bac + 1 / + 2 / + 3 |\n|---|---|---|---|---|---|\n';
  for (const [d, doms, nom, quoi] of ILES_V4) {
    const tous = N.LISTE.filter((n) => n.discipline === d && doms.includes(n.domaine) && ['U1', 'U2', 'U3'].includes(n.cycle));
    const nv = tous.filter((n) => neuves[n.cle]).length;
    t += `| ${DISC[d]} | **${nom}** | ${quoi} | ${tous.length - nv} | ${nv} | ${['U1', 'U2', 'U3'].map((c) => tous.filter((n) => n.cycle === c).length).join(' / ')} |\n`;
  }
  const hors = N.LISTE.filter((n) => ['maths', 'physique', 'chimie'].includes(n.discipline) && ['U1', 'U2', 'U3'].includes(n.cycle) && !ILES_V4.some(([d, doms]) => d === n.discipline && doms.includes(n.domaine)));
  t += `\nHors de ce tableau : ${hors.length} notions d'après-bac des procédés et des transformations chimiques (${[...new Set(hors.map((n) => n.domaine))].join(', ')}), qui vivent dans l'océan des notions appliquées.\n`;
  return t;
}
const [A, B, C] = LOTS;
// le lot B rangé dans les archipels de l'océan des notions appliquées (proposition)
const ARCHIPELS_B = [
  ['Le courant', 'existe', 'convention-generateur-recepteur valeur-moyenne-d-un-signal risques-electriques champ-d-une-bobine moteur-a-courant-continu moteur-synchrone-et-pas-a-pas couplage-etoile-triangle compensation-du-reactif schemas-de-liaison-a-la-terre section-des-cables accumulateurs pile-a-combustible caracteristique-d-un-panneau-solaire hydroelectricite choisir-une-source-lumineuse'],
  ['Le signal', 'existe', 'haut-parleur-et-microphone chaine-de-transmission propagation-libre-ou-guidee onde-porteuse chaine-du-son quartz-et-piezoelectricite ondes-longitudinales-et-transversales'],
  ['L\'usine', 'existe', 'electrosynthese saponification recristallisation methanisation potabilite-de-l-eau'],
  ['La formulation', 'existe', 'emulsions pigments-et-peintures mise-en-forme-des-plastiques identifier-les-plastiques produit-ionique-de-l-eau relation-de-henderson'],
  ['Les matériaux', 'existe', 'equilibre-sous-trois-forces centre-de-gravite-et-basculement couple-et-puissance-en-rotation frottement-solide-ou-fluide poutre-en-flexion vitesse-de-coupe familles-de-materiaux materiaux-composites cycle-de-vie-d-un-materiau acier-fonte-et-traitements-thermiques verres-et-ceramiques passivation-et-traitements-de-surface soudage-a-l-arc'],
  ['La chaleur et le froid', 'existe', 'energie-massique-et-volumique conversion-photothermique conductivite-thermique point-de-rosee circuit-frigorifique coefficient-de-performance chaudiere-a-condensation fluides-frigorigenes autocuiseur chauffer-par-induction-et-micro-ondes'],
  ['La mesure', 'existe', 'systeme-international justesse-et-fidelite metrologie-dimensionnelle fiche-de-donnees-de-securite triangle-du-feu laser-usages-et-securite'],
  ['Ce qui roule, ce qui vole, ce qui flotte', 'à dessiner', 'moteur-a-quatre-temps courbes-de-couple-et-de-puissance adherence distance-d-arret dosage-air-carburant arrimage-et-chargement stabilite-du-navire trainee-et-portance atmosphere-standard-et-altimetrie tube-de-pitot finesse-et-decrochage centrage-d-un-aeronef propulsion-par-reaction nombre-de-mach'],
  ['L\'image et le regard', 'à dessiner', 'chambre-noire appareil-photographique vergence-et-lentilles-divergentes defauts-de-l-oeil temperature-de-couleur luminescence imagerie-scientifique-des-oeuvres cristaux-liquides loupe-et-microscope miroirs-et-telescope microscope-a-force-atomique'],
  ['Le soin, la table et la terre', 'à dessiner', 'echographie imagerie-medicale audition debit-sanguin-et-tension-arterielle ultraviolets-et-peau glucides lipides proteines valeur-energetique-des-aliments antiseptiques-et-desinfectants medicament chimie-du-cheveu engrais chimie-des-sols cuisson-des-aliments conservation-des-aliments fermentations'],
  ['Le chantier', 'à dessiner, ou à joindre à « La chaleur et le froid »', 'descente-de-charges beton-arme topographie'],
];
function archipelsB() {
  const dans = B.sections.flatMap((s) => s.notions.map((n) => n.cle));
  const vus = ARCHIPELS_B.flatMap(([, , l]) => l.split(' '));
  const manque = dans.filter((c) => !vus.includes(c)), trop = vus.filter((c, i) => !dans.includes(c) || vus.indexOf(c) !== i);
  if (manque.length || trop.length) throw new Error('archipels du lot B : manque ' + manque + ' ; en trop ' + trop);
  return '| Archipel | État | Talons | Lesquels |\n|---|---|---|---|\n' + ARCHIPELS_B.map(([nom, etat, l]) => `| **${nom}** | ${etat} | ${l.split(' ').length} | ${l.split(' ').map((c) => nomDe(c)).join(' ; ')} |`).join('\n') + '\n\n« La commande » ne reçoit rien : l\'automatisme d\'avant le bac était déjà dans les audits du 15/12.\n';
}
const PONTS = fs.readFileSync(path.join(ICI, 'ponts-v3-v4.txt'), 'utf8').split('\n').filter((l) => l.trim() && !l.startsWith('#')).map((l) => l.split(' | '));
const ponts = () => PONTS.map(([a, b, p]) => `- **${nomDe(a)}** et **${nomDe(b)}** — ${p.trim()}`).join('\n');
const F = await duDepot('jeu-physique/src/notions/filieres.js');
const NEUVES_FIL = ['bac-pro-g4','bac-pro-g5','cap','stl','st2s','std2a','sthr','stav','pro-vehicules','pro-aeronautique','pro-energetique','pro-batiment','pro-productique','pro-electricite','pro-image-son','pro-sante-beaute','pro-alimentation','pro-agricole','pro-maritime','pro-transport','pro-securite'];
const avecFil = N.LISTE.filter((n) => F.filieresDeLaNotion(n.cle).some((f) => NEUVES_FIL.includes(f.cle ?? f)));
const nAvant = N.LISTE.filter((n) => ['maths', 'physique', 'chimie'].includes(n.discipline) && ['U1', 'U2', 'U3'].includes(n.cycle) && !neuves[n.cle]).length;
const nAccueil = C.sections.flatMap((s) => s.notions).filter((n) => accueil[n.cle]).length;
const SORTIE = process.env.SORTIE ?? path.join(ICI, '..');
const remplir = (f, cles) => { let s = fs.readFileSync(path.join(ICI, 'textes', f + '.tete.md'), 'utf8'); for (const [k, v] of Object.entries(cles)) { if (!s.includes('{{' + k + '}}')) throw new Error(f + ' : ' + k + ' absent'); s = s.replaceAll('{{' + k + '}}', v); } if (/\{\{/.test(s)) throw new Error(f + ' : un repère reste'); fs.writeFileSync(path.join(SORTIE, f + '.md'), s); console.log(f, s.length, 'signes'); };
const nb = (l) => l.sections.flatMap((s) => s.notions).length;
const cA = croisements(A), cB = croisements(B), cC = croisements(C);
remplir('V3-CATALOGUE-DES-NOTIONS', { NA: String(nb(A)), NB: String(nb(B)), TABLEAU: tableau(['2de', '1re', 'Tle', 'TleX'], [A, B]), LISTE_A: liste(A, true), LISTE_B: liste(B, true), ILES_A: parIle(A), ILES_B: parIle(B), ARCHIPELS_B: archipelsB(), N_FIL: String(avecFil.length), N_FIL_EXIST: String(avecFil.filter((n) => !neuves[n.cle]).length) });
remplir('V4-OCEAN-DES-NOTIONS', { NC: String(nb(C)), TABLEAU: tableau(['U1', 'U2', 'U3'], [C]), LISTE_C: liste(C, false), ILES_V4: ilesV4(), CROISES: `${cC.dehors} sur ${cC.dedans + cC.dehors}`, PAIRES: Object.entries(cC.paires).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} : ${v}`).join(' ; '), ILES_C: parIle(C), PONTS: ponts(), N_AVANT: String(nAvant), N_ACCUEIL: String(nAccueil) });
console.log('croisements A', cA.dehors, '/', cA.dedans + cA.dehors, 'B', cB.dehors, '/', cB.dedans + cB.dehors);
