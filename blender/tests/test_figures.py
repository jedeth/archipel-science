"""Essais des figures, sans Blender.

Chaque script est lancé comme le ferait Blender, mais avec le faux bpy de faux_bpy.py. On ne
voit donc pas l'image : on vérifie que le script va jusqu'au bout, qu'il demande le bon nombre
de rendus, que l'animation bouge, et que la fin de la boucle retombe sur son début.

    python -m unittest discover -s tests -t .
"""
import math
import os
import sys
import tempfile
import unittest

from tests import outils

# Les variantes à essayer en plus du réglage par défaut : les options propres à chaque figure.
VARIANTES = {
    "01_ressort.py": [["--solo"]],
    "02_pendule.py": [["--mode", "horloge"], ["--mode", "vague"]],
    "06_marteau_et_plume.py": [["--astre", "terre"]],
    "07_cuve_a_ondes.py": [["--sources", "1"]],
    "08_molecule.py": [["--molecule", "co2"], ["--molecule", "c2h6", "--style", "compact"]],
    "11_gateau.py": [["--parts", "8", "--prises", "4", "--compare", "4:2"],
                     ["--pizza", "--parts", "4", "--prises", "1"]],
    "12_trois_pour_remplir.py": [["--mode", "archimede"]],
    "13_cone_coupe.py": [["--coupe", "hyperbole"]],
    "15_phases_de_la_lune.py": [["--vue", "espace"]],
}

# Les figures qui restent immobiles même avec --animation.
IMMOBILES = {("13_cone_coupe.py", ("--coupe", "hyperbole"))}


def _images_fixes_de_la_file():
    """Les figures neuves de l'usine (16 et suivantes) qui n'ont pas de boucle dans figures.json :
    une image fixe, rien ne bouge."""
    import json
    with open(os.path.join(outils.DOSSIER, "figures.json"), "rb") as f:
        file = json.loads(f.read().decode("utf-8"))["figures"]
    avec_boucle = {fig["script"] for fig in file if "boucle" in fig["sorties"]}
    return {(fig["script"], ()) for fig in file
            if int(fig["script"][:2]) >= 16 and fig["script"] not in avec_boucle}


IMMOBILES |= _images_fixes_de_la_file()


def cas():
    """Toutes les paires (script, options) à essayer."""
    for script in outils.scripts():
        for variante in [[]] + VARIANTES.get(script, []):
            yield script, tuple(variante)


def nombres(etat):
    """Met à plat une photographie : une liste de nombres par objet (sa place, ses angles,
    ses sommets). Un tour complet compte pour rien."""
    lignes = []
    for place, rotation, sommets in etat:
        ligne = list(place) + [math.remainder(a, 2 * math.pi) for a in rotation]
        for sommet in sommets:
            ligne += sommet
        lignes.append(ligne)
    return lignes


def _entre_deux_objets(x, y):
    if len(x) != len(y):
        return math.inf
    return max((abs(p - q) for p, q in zip(x, y)), default=0.0)


def ecart(a, b):
    """Le plus grand écart entre deux photographies, objet par objet."""
    a, b = nombres(a), nombres(b)
    if len(a) != len(b):
        return math.inf
    return max((_entre_deux_objets(x, y) for x, y in zip(a, b)), default=0.0)


def ecart_a_l_echange_pres(a, b):
    """Pareil, mais deux objets identiques ont le droit d'avoir échangé leurs places : à
    l'écran cela ne se voit pas. Chaque objet de « a » cherche son plus proche jumeau dans « b »."""
    a, restants = nombres(a), nombres(b)
    if len(a) != len(restants):
        return math.inf
    pire = 0.0
    for x in a:
        distances = [_entre_deux_objets(x, y) for y in restants]
        rang = min(range(len(restants)), key=distances.__getitem__)
        pire = max(pire, distances[rang])
        del restants[rang]
    return pire


class LesFiguresTournent(unittest.TestCase):

    def setUp(self):
        self.dossier = tempfile.TemporaryDirectory()
        self.addCleanup(self.dossier.cleanup)

    def test_il_y_a_bien_seize_scripts(self):
        # Les seize du kit (00 à 15), puis ceux de l'usine des figures (TRANCHE-FIGURES-3D.md),
        # chacun inscrit dans la file figures.json.
        numeros = [s[:2] for s in outils.scripts()]
        self.assertEqual(numeros[:16], [f"{n:02d}" for n in range(16)])
        import json
        with open(os.path.join(outils.DOSSIER, "figures.json"), "rb") as f:
            dans_la_file = {fig["script"] for fig in json.loads(f.read().decode("utf-8"))["figures"]}
        for script in outils.scripts()[16:]:
            self.assertIn(script, dans_la_file)

    def test_image_fixe(self):
        for script, variante in cas():
            with self.subTest(script=script, options=variante):
                bpy, _ = outils.lancer(script, variante, sortie=self.dossier.name)
                self.assertEqual(len(bpy.journal), 1)
                chemin, _, etat = bpy.journal[0]
                self.assertTrue(chemin.endswith(".png"))
                self.assertTrue(os.path.basename(chemin).startswith(script[:2] + "_"))
                self.assertGreater(len(etat), 0, "rien à voir dans la scène")

    def test_animation(self):
        for script, variante in cas():
            with self.subTest(script=script, options=variante):
                bpy, _ = outils.lancer(script, variante + ("--animation", "--images", "8"),
                                       sortie=self.dossier.name)
                if (script, variante) in IMMOBILES:
                    self.assertEqual(len(bpy.journal), 1)
                    continue
                self.assertEqual(len(bpy.journal), 8)
                self.assertEqual([image for _, image, _ in bpy.journal], list(range(1, 9)))
                self.assertEqual(len({chemin for chemin, _, _ in bpy.journal}), 8)
                etats = [etat for _, _, etat in bpy.journal]
                bouge = any(ecart(etats[0], autre) > 1e-4 for autre in etats[1:])
                self.assertTrue(bouge, "l'animation ne bouge pas")

    def test_brouillon(self):
        """--essai : une image sur quatre, et une image deux fois plus petite."""
        for script, variante in cas():
            if (script, variante) in IMMOBILES:
                continue
            with self.subTest(script=script, options=variante):
                complet, _ = outils.lancer(script, variante, sortie=self.dossier.name)
                grand = complet.context.scene.render.resolution_x
                bpy, _ = outils.lancer(script, variante + ("--animation", "--essai", "--images", "8"),
                                       sortie=self.dossier.name)
                self.assertEqual(len(bpy.journal), 2)
                self.assertEqual(bpy.context.scene.render.resolution_x, grand // 2)

    def test_dans_la_fenetre_rien_n_est_rendu(self):
        for script, variante in cas():
            with self.subTest(script=script, options=variante):
                bpy, _ = outils.lancer(script, variante, sortie=self.dossier.name, en_fenetre=True)
                self.assertEqual(bpy.journal, [])
                self.assertEqual(len(bpy.app.handlers.frame_change_pre), 1)

    def test_la_taille_demandee_gagne(self):
        """--taille passe avant le format que la figure propose."""
        for script, variante in cas():
            with self.subTest(script=script, options=variante):
                bpy, _ = outils.lancer(script, variante + ("--taille", "640x360"),
                                       sortie=self.dossier.name)
                rendu = bpy.context.scene.render
                self.assertEqual((rendu.resolution_x, rendu.resolution_y), (640, 360))


class LaBoucleSeReferme(unittest.TestCase):
    """La dernière image doit s'enchaîner avec la première, sinon la boucle saute à l'écran."""

    def test_la_fin_rejoint_le_debut(self):
        dossier = tempfile.TemporaryDirectory()
        self.addCleanup(dossier.cleanup)
        for script, variante in cas():
            if (script, variante) in IMMOBILES:
                continue
            with self.subTest(script=script, options=variante):
                bpy, variables = outils.lancer(script, variante, sortie=dossier.name, en_fenetre=True)
                atelier = sys.modules["commun.atelier"]
                # On refabrique la figure pour tenir sa fonction poser().
                ancien = sys.argv
                sys.argv = ["blender", "--", *variante]
                try:
                    opts = atelier.options("", variables.get("options"))
                finally:
                    sys.argv = ancien
                atelier.vider()
                atelier.regler_rendu(opts)
                figure = variables["construire"](opts)
                self.assertIsNotNone(figure.poser)
                figure.poser(0.0)
                debut = bpy.photographier()
                figure.poser(0.5)
                figure.poser(1.0 - 1e-7)
                fin = bpy.photographier()
                self.assertLess(ecart_a_l_echange_pres(debut, fin), 1e-3)


class ToutRendre(unittest.TestCase):
    """tout.py : le script qui lance toutes les figures à la suite."""

    def setUp(self):
        import tout
        self.tout = tout

    def test_chaque_script_de_la_liste_existe_et_aucun_ne_manque(self):
        cites = {script for script, _ in self.tout.LISTE}
        self.assertEqual(cites, set(outils.scripts()))

    def test_les_options_sont_triees(self):
        seulement, sans_variantes, reste = self.tout.trier_les_options(
            ["--essai", "--seulement", "2,07", "--lumiere", "0.5", "--sans-variantes"])
        self.assertEqual(seulement, {"02", "07"})
        self.assertTrue(sans_variantes)
        self.assertEqual(reste, ["--essai", "--lumiere", "0.5"])
        self.assertEqual(self.tout.trier_les_options(["--seulement=15"])[0], {"15"})

    def test_le_choix(self):
        choix = self.tout.choisir({"02"}, False)
        self.assertEqual([variante for _, variante in choix],
                         [[], ["--mode", "horloge"], ["--mode", "vague"]])
        self.assertEqual(len(self.tout.choisir(None, True)), len(outils.scripts()))   # une image par script
        self.assertEqual(self.tout.choisir({"99"}, False), [])

    def test_une_figure_qui_plante_n_arrete_pas_les_autres(self):
        from tests import faux_bpy
        import contextlib
        import io
        faux_bpy.installer()
        dossier = tempfile.TemporaryDirectory()
        self.addCleanup(dossier.cleanup)
        ancien = sys.argv
        # « --molecule xx » n'existe pas : la figure 08 s'arrête, la 09 doit sortir quand même.
        sys.argv = ["blender", "--background", "--python", "tout.py", "--", "--seulement", "08,09",
                    "--sans-variantes", "--molecule", "xx", "--sortie", dossier.name]
        ecran = io.StringIO()
        try:
            with contextlib.redirect_stdout(ecran), contextlib.redirect_stderr(io.StringIO()):
                code = self.tout.principal()
        finally:
            sys.argv = ancien
            if sys.path and sys.path[0] == outils.DOSSIER:
                sys.path.pop(0)
        self.assertEqual(code, 1)
        self.assertIn("1 sur 2 réussies", ecran.getvalue())
        self.assertIn("09_liaison_ressort.py", ecran.getvalue())
        # Le même bilan est écrit à côté des images : c'est lui qui revient du PC qui rend.
        with open(os.path.join(dossier.name, "bilan.txt"), encoding="utf-8") as fichier:
            self.assertIn("1 sur 2 réussies", fichier.read())

    def test_la_commande_se_coupe_en_fournees(self):
        decouper = self.tout.decouper
        self.assertEqual(decouper([]), [[]])
        self.assertEqual(decouper(["--essai"]), [["--essai"]])
        # Le --sortie donné à la fin (c'est ce que fait figures.bat) vaut pour les deux.
        self.assertEqual(
            decouper(["--seulement", "06", "--puis", "--seulement", "07", "--animation",
                      "--sortie", "nouveaux"]),
            [["--seulement", "06", "--sortie", "nouveaux"],
             ["--seulement", "07", "--animation", "--sortie", "nouveaux"]])
        self.assertEqual(decouper(["--puis", "--essai", "--puis"]), [["--essai"]])
        self.assertEqual(self.tout.sans_la_sortie(["--essai", "--sortie", "x", "--sortie=y"]), ["--essai"])

    def test_deux_fournees_sortent_l_image_fixe_puis_la_boucle(self):
        from tests import faux_bpy
        import contextlib
        import io
        faux_bpy.installer()
        dossier = tempfile.TemporaryDirectory()
        self.addCleanup(dossier.cleanup)
        ancien = sys.argv
        sys.argv = ["blender", "--background", "--python", "tout.py", "--", "--seulement", "09",
                    "--puis", "--seulement", "07", "--sans-variantes", "--animation", "--essai",
                    "--sortie", dossier.name]
        ecran = io.StringIO()
        try:
            with contextlib.redirect_stdout(ecran), contextlib.redirect_stderr(io.StringIO()):
                code = self.tout.principal()
        finally:
            sys.argv = ancien
            if sys.path and sys.path[0] == outils.DOSSIER:
                sys.path.pop(0)
        self.assertEqual(code, 0, ecran.getvalue())
        self.assertIn("2 sur 2 réussies", ecran.getvalue())
        self.assertIn("9 images dans", ecran.getvalue())
        self.assertIn("07_cuve_a_ondes.py --animation --essai", ecran.getvalue())


class LesMoleculesSontCellesDuJeu(unittest.TestCase):

    def test_la_copie_dit_la_meme_chose_que_le_jeu(self):
        import fabriquer_molecules
        from commun.molecules_donnees import MOLECULES
        if not os.path.exists(fabriquer_molecules.ORIGINE):
            self.skipTest("le fichier des molécules du jeu n'est pas là (dossier copié seul)")
        try:
            import yaml  # noqa: F401
        except ImportError:
            self.skipTest("PyYAML n'est pas installé")
        self.assertEqual(fabriquer_molecules.lire(), MOLECULES)

    def test_chaque_liaison_relie_deux_atomes_qui_existent(self):
        from commun.molecules_donnees import MOLECULES
        for cle, molecule in MOLECULES.items():
            with self.subTest(molecule=cle):
                n = len(molecule["atomes"])
                for i, j, ordre in molecule["liaisons"]:
                    self.assertTrue(0 <= i < n and 0 <= j < n and i != j)
                    self.assertIn(ordre, (1, 2, 3))


if __name__ == "__main__":
    unittest.main()
