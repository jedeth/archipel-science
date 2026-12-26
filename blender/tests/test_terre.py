"""Les essais de la Terre (commun/terre.py) : les continents et les coordonnées, sans Blender.

    python -m unittest discover -s tests -t .
"""
import math
import os
import tempfile
import unittest

from commun import terre


class LesCoordonnees(unittest.TestCase):
    def test_reperes(self):
        for (lon, lat), attendu in (((0, 0), (1, 0, 0)), ((90, 0), (0, 1, 0)), ((0, 90), (0, 0, 1)), ((180, 0), (-1, 0, 0))):
            for a, b in zip(terre.point(lon, lat), attendu):
                self.assertAlmostEqual(a, b)

    def test_paris(self):
        x, y, z = terre.point(2.35, 48.9)
        self.assertAlmostEqual(math.degrees(math.asin(z)), 48.9)
        self.assertAlmostEqual(math.degrees(math.atan2(y, x)), 2.35)

    def test_une_cote_deroulee_reste_continue(self):
        a = terre.deroule([[178, 60], [-179, 61], [-177, 62], [179, 61]])
        for (l1, _), (l2, _) in zip(a, a[1:]):
            self.assertLess(abs(l2 - l1), 180)


class LesContinents(unittest.TestCase):
    def test_un_peu_moins_d_un_tiers_de_terres(self):
        # Les terres couvrent environ 29 % de la surface du globe.
        with tempfile.TemporaryDirectory() as dossier:
            chemin = terre.carte_plate(os.path.join(dossier, "terre.png"), largeur=720)
            self.assertAlmostEqual(terre.part_des_terres(chemin), 0.29, delta=0.03)

    def test_paris_est_sur_la_terre_ferme_et_le_milieu_de_l_atlantique_dans_l_eau(self):
        from PIL import Image
        with tempfile.TemporaryDirectory() as dossier:
            chemin = terre.carte_plate(os.path.join(dossier, "terre.png"), largeur=720)
            image = Image.open(chemin).convert("RGB")
            def couleur(lon, lat):
                return image.getpixel((int((lon + 180) / 360 * 720), int((90 - lat) / 180 * 360)))
            self.assertEqual(couleur(2.35, 48.9), (0x6f, 0xae, 0x5a))
            self.assertEqual(couleur(-35, 30), (0x3f, 0x7f, 0xc0))


if __name__ == "__main__":
    unittest.main()
