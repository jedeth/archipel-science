"""Essais de l'île du Ressort (blender/iles/ile_ressort.py, le cadeau de Noël), sans Blender.

Le script est lancé comme le ferait Blender, avec le faux bpy de faux_bpy.py, auquel on ajoute
l'export glTF (il ne l'a pas). On ne voit pas l'île : on vérifie qu'elle se construit jusqu'au
bout, qu'elle sort une image et un GLB, que le sentier monte toujours, sur la terre ferme, et
que les dix stations sont dans l'ordre, chacune à sa place.

    python -m unittest discover -s tests -t .
"""
import contextlib
import io
import itertools
import math
import os
import runpy
import sys
import tempfile
import types
import unittest

from tests import faux_bpy

DOSSIER = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCRIPT = os.path.join(DOSSIER, "iles", "ile_ressort.py")


def lancer(*arguments):
    """Construit l'île avec le faux bpy. Rend (bpy, exports demandés, variables du script, sortie)."""
    bpy = faux_bpy.installer()
    exports = []
    bpy.ops.export_scene = types.SimpleNamespace(gltf=lambda **reglages: exports.append(reglages))
    sortie = tempfile.mkdtemp()
    ancien_argv, ancien_path = sys.argv, list(sys.path)
    sys.argv = ["blender", "--background", "--python", SCRIPT, "--", "--sortie", sortie, *arguments]
    try:
        with contextlib.redirect_stdout(io.StringIO()):
            variables = runpy.run_path(SCRIPT, run_name="__main__")
    finally:
        sys.argv, sys.path[:] = ancien_argv, ancien_path
    return bpy, exports, variables, sortie


class LIle(unittest.TestCase):

    @classmethod
    def setUpClass(cls):
        cls.bpy, cls.exports, cls.v, cls.sortie = lancer()
        cls.objets = {chose.name: chose for chose in cls.bpy.data.objects}
        cls.sentier = cls.v["Sentier"]()
        cls.places = cls.v["poser_les_stations"](cls.sentier)

    def test_une_image_et_un_glb(self):
        self.assertEqual([j[0] for j in self.bpy.journal], [os.path.join(self.sortie, "ile_ressort.png")])
        self.assertEqual(len(self.exports), 1)
        reglages = self.exports[0]
        self.assertEqual(reglages["filepath"], os.path.join(self.sortie, "ile_ressort.glb"))
        self.assertEqual(reglages["export_format"], "GLB")
        self.assertTrue(reglages["use_selection"])
        self.assertTrue(reglages["export_extras"])           # les titres des stations
        self.assertFalse(reglages["export_cameras"])
        self.assertFalse(reglages["export_lights"])

    def test_le_sentier_monte_toujours_sur_la_terre_ferme(self):
        h = self.sentier.hauteurs
        self.assertTrue(all(b >= a for a, b in zip(h, h[1:])), "le sentier redescend")
        self.assertLess(h[0], 1.0)                             # il part de la plage
        self.assertGreater(h[-1], 9.0)                         # il arrive au sommet
        naturelle = self.v["hauteur_naturelle"]
        self.assertGreater(min(naturelle(x, y, bruit=False) for x, y in self.sentier.points), 0.3)

    def test_dix_stations_dans_l_ordre(self):
        titres = [t for t, _, _ in self.v["STATIONS"]]
        self.assertEqual(len(titres), 10)
        for rang, titre in enumerate(titres, start=1):
            repere = self.objets[f"station_{rang:02d}"]
            self.assertEqual(repere["numero"], rang)
            self.assertEqual(repere["titre"], titre)
            self.assertTrue(repere["evoque"] and repere["niveau"])
        hauteurs = [z for _, _, z, _, _ in self.places]
        self.assertTrue(all(b >= a for a, b in zip(hauteurs, hauteurs[1:])), "une station plus basse que la précédente")
        self.assertGreater(hauteurs[-1] - hauteurs[0], 8.0)

    def test_les_stations_ont_chacune_leur_place(self):
        for (xa, ya, *_), (xb, yb, *_) in itertools.combinations(self.places, 2):
            self.assertGreater(math.hypot(xa - xb, ya - yb), 6.0)
        sx, sy = self.v["SOMMET"]
        for x, y, *_ in self.places[:9]:                       # loin du socle du sommet
            self.assertGreater(math.hypot(x - sx, y - sy), 6.0)

    def test_le_depart_est_au_bout_du_ponton(self):
        x, y, z = self.objets["depart"].location
        self.assertAlmostEqual(z, 0.61, places=2)               # sur les planches
        self.assertLess(self.v["hauteur_naturelle"](x, y), 0.0)  # au-dessus de la mer

    def test_le_sol_et_ce_qui_arrete(self):
        for nom in ("sol_herbe", "sol_sable", "sol_sentier", "sol_ponton", "mer",
                    "arbres_troncs", "rochers", "s07_arche", "s10_monolithe"):
            self.assertIn(nom, self.objets)
        for rang in (1, 2, 3, 4, 5, 6, 8, 9, 10):              # l'arche n'a pas de dalle
            self.assertIn(f"sol_socle_{rang:02d}", self.objets)

    def test_les_formules_gravees(self):
        graver, signes = self.v["graver"], self.v["SIGNES"]
        for texte in ("F=k·x", "x″+ω²x=0"):
            self.assertTrue(all(c in signes for c in texte))
            sommets, faces = graver(texte, 0.4, 0.03)
            self.assertTrue(sommets and faces)
            largeur = max(p[0] for p in sommets) - min(p[0] for p in sommets)
            self.assertAlmostEqual(largeur, self.v["largeur_du_texte"](texte, 0.4), delta=0.1)

    def test_la_bille_dans_la_gouttiere(self):
        """L'énergie se conserve : lâchée en -1,6, la bille remonte jusqu'en +1,6, et elle va
        plus vite au fond (les perles s'y écartent)."""
        places = self.v["bille_dans_la_gouttiere"](0.35, -1.6, 10)
        self.assertEqual(len(places), 10)
        self.assertAlmostEqual(places[0], -1.6)
        self.assertAlmostEqual(places[-1], 1.6, delta=0.02)
        ecarts = [b - a for a, b in zip(places, places[1:])]
        self.assertTrue(all(e > 0 for e in ecarts))
        self.assertGreater(ecarts[4], 2 * ecarts[0])


class LesOptions(unittest.TestCase):

    def test_le_glb_seul(self):
        bpy, exports, _, _ = lancer("--glb-seul")
        self.assertEqual(bpy.journal, [])
        self.assertEqual(len(exports), 1)

    def test_l_image_seule(self):
        bpy, exports, _, _ = lancer("--sans-glb")
        self.assertEqual(len(bpy.journal), 1)
        self.assertEqual(exports, [])


if __name__ == "__main__":
    unittest.main()
