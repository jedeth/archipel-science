# -*- coding: utf-8 -*-
# =============================================================================
# LES ESSAIS DU BANC DU TESTEUR (banc.py), SANS NAVIGATEUR
# =============================================================================
# Ce qu'on vérifie ici : les petites fonctions du banc (l'adresse du site, la lecture des
# commandes, les noms de photos, la mise en forme de l'écran), et deux promesses :
#   1. le mot de passe passe au serveur du banc par un tube, jamais par sa ligne de commande
#      ni par son environnement ; sans mot de passe, rien ne se lance ;
#   2. le journal du banc n'écrit jamais un code d'autorisation.
# Le navigateur lui-même (Chrome, la connexion, les gestes) s'essaie à la main, sur un serveur
# lancé pour l'occasion : voir LISEZ-MOI.md, dans ce dossier.
#
# Pour les lancer, depuis jeu-physique/essais/testeur :
#     python3 -m unittest test_banc
# =============================================================================

import io
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))
import banc  # noqa: E402  (après le chemin, exprès)


class LAdresseDuSite(unittest.TestCase):
    def test_par_defaut_le_site_en_ligne(self):
        self.assertEqual(banc.adresse_du_site({}), "https://algebre.etabl-ia.fr")

    def test_une_autre_adresse_sans_barre_finale(self):
        self.assertEqual(banc.adresse_du_site({"ARCHIPEL_ADRESSE": "http://localhost:3999/"}), "http://localhost:3999")

    def test_refuse_ce_qui_n_est_pas_l_adresse_d_un_site(self):
        for fausse in ["ftp://algebre.etabl-ia.fr", "algebre.etabl-ia.fr", "https://algebre.etabl-ia.fr/jeu-physique",
                       "https://algebre.etabl-ia.fr/?x=1"]:
            with self.subTest(fausse=fausse), self.assertRaises(banc.RefusDuBanc):
                banc.adresse_du_site({"ARCHIPEL_ADRESSE": fausse})

    def test_meme_site(self):
        site = "https://algebre.etabl-ia.fr"
        self.assertTrue(banc.meme_site("https://algebre.etabl-ia.fr/jeu-physique/#x", site))
        self.assertFalse(banc.meme_site("https://fr.wikipedia.org/wiki/Pression", site))
        self.assertFalse(banc.meme_site("http://algebre.etabl-ia.fr/", site))
        self.assertFalse(banc.meme_site("https://algebre.etabl-ia.fr:8443/", site))

    def test_le_compte_est_toujours_test(self):
        # Jamais un compte d'enfant : le nom est écrit en dur, aucune variable ne le change.
        self.assertEqual(banc.COMPTE, "test")


class LaCommande(unittest.TestCase):
    def test_sans_rien_le_mode_d_emploi(self):
        with self.assertRaises(banc.RefusDuBanc) as refus:
            banc.lire_la_commande([])
        self.assertIn("Pour jouer", str(refus.exception))
        for nom in banc.COMMANDES:
            self.assertIn(nom, str(refus.exception))

    def test_commande_inconnue(self):
        with self.assertRaises(banc.RefusDuBanc) as refus:
            banc.lire_la_commande(["voler", "le", "code"])
        self.assertIn("Commande inconnue", str(refus.exception))

    def test_nombre_d_arguments(self):
        for mots in (["toucher"], ["glisser", "1", "2", "3"], ["lire", "trop"], ["code"], ["regler", "2"]):
            with self.subTest(mots=mots), self.assertRaises(banc.RefusDuBanc):
                banc.lire_la_commande(mots)

    def test_le_texte_a_ecrire_garde_ses_espaces(self):
        self.assertEqual(banc.lire_la_commande(["ecrire", "3", "4,24", "cm"]), ("ecrire", ["3", "4,24 cm"]))
        self.assertEqual(banc.lire_la_commande(["toucher", "Voir", "le", "verre"]), ("toucher", ["Voir le verre"]))
        self.assertEqual(banc.lire_la_commande(["glisser", "1", "2", "3", "4"]), ("glisser", ["1", "2", "3", "4"]))

    def test_nombres_touches(self):
        self.assertEqual(banc.nombre("12,5", "x"), 12.5)
        self.assertEqual(banc.nombre("7", "x"), 7)
        with self.assertRaises(banc.RefusDuBanc):
            banc.nombre("douze", "x")
        self.assertEqual(banc.touche_clavier("Entrée"), "Enter")
        self.assertEqual(banc.touche_clavier("échap"), "Escape")
        self.assertEqual(banc.touche_clavier("x"), "x")
        with self.assertRaises(banc.RefusDuBanc):
            banc.touche_clavier("Zorglub")


class LesPhotos(unittest.TestCase):
    def test_la_premiere(self):
        self.assertEqual(banc.nom_de_photo("", []), "001-ecran.png")

    def test_le_numero_suit_les_photos_deja_prises(self):
        self.assertEqual(banc.nom_de_photo("défi 1", ["001-ecran.png", "007-x.png", "notes.txt"]), "008-défi-1.png")

    def test_un_nom_ne_sort_pas_du_dossier(self):
        nom = banc.nom_de_photo("../../etc/passwd", [])
        self.assertEqual(nom, "001-etc-passwd.png")
        self.assertNotIn("/", nom)


ELEMENTS = [
    {"n": 1, "sorte": "bouton", "nom": "Explorer La carte, les îles, l'océan.", "x": 10, "y": 10},
    {"n": 2, "sorte": "bouton", "nom": "C’est parti", "x": 10, "y": 50},
    {"n": 3, "sorte": "bouton", "nom": "Défi suivant", "x": 10, "y": 90},
    {"n": 4, "sorte": "bouton", "nom": "Défi précédent", "x": 10, "y": 130},
    {"n": 5, "sorte": "bouton", "nom": "Valider", "x": 10, "y": 170, "grise": True},
]


class ToucherParLeNom(unittest.TestCase):
    def test_le_nom_exact_d_abord(self):
        self.assertEqual(banc.choisir_par_le_nom(ELEMENTS, "valider")["n"], 5)

    def test_le_debut_du_nom_s_il_est_seul(self):
        self.assertEqual(banc.choisir_par_le_nom(ELEMENTS, "Explorer")["n"], 1)

    def test_les_deux_apostrophes_se_valent(self):
        self.assertEqual(banc.choisir_par_le_nom(ELEMENTS, "C'est parti")["n"], 2)

    def test_plusieurs_debuts_demandent_le_numero(self):
        with self.assertRaises(banc.RefusDuBanc) as refus:
            banc.choisir_par_le_nom(ELEMENTS, "Défi")
        self.assertIn("Donne le numéro", str(refus.exception))

    def test_aucun(self):
        with self.assertRaises(banc.RefusDuBanc):
            banc.choisir_par_le_nom(ELEMENTS, "Tricher")


class LaMiseEnForme(unittest.TestCase):
    def lecture(self, **en_plus):
        base = {"texte": "Le verre\n\n\n\n  Ton pari ?  \n", "elements": ELEMENTS[:2], "hauteur": 844, "pageHauteur": 844,
                "defilement": 0, "fenetre": None}
        return {**base, **en_plus}

    def test_le_texte_puis_ce_qu_on_peut_toucher(self):
        texte = banc.mettre_en_forme(self.lecture())
        self.assertIn("— L'écran —\nLe verre\n\nTon pari ?\n\n— Ce que tu peux toucher —", texte)
        self.assertIn(" 1. bouton « Explorer La carte, les îles, l'océan. »", texte)
        self.assertNotIn("continue plus bas", texte)

    def test_un_ecran_plus_long_que_le_telephone(self):
        self.assertIn("encore 456 points à défiler", banc.mettre_en_forme(self.lecture(pageHauteur=1300)))

    def test_une_fenetre_par_dessus(self):
        self.assertIn("Une fenêtre est ouverte", banc.mettre_en_forme(self.lecture(fenetre="Comment s'appelle ton application ?")))

    def test_un_texte_trop_long_est_coupe(self):
        texte = banc.mettre_en_forme(self.lecture(texte="a" * (banc.TEXTE_MAX + 50)))
        self.assertIn("coupé : encore 50 caractères", texte)

    def test_les_details_d_un_element(self):
        self.assertEqual(banc.decrire_un_element({"n": 4, "sorte": "glissière", "nom": "Pencher le verre", "valeur": "180",
                                                  "min": "60", "max": "300"}),
                         " 4. glissière « Pencher le verre » (valeur 180 (de 60 à 300))")
        self.assertEqual(banc.decrire_un_element({"n": 12, "sorte": "champ", "nom": "", "vide": True, "ou": "plus bas, il faut défiler"}),
                         "12. champ (vide, plus bas, il faut défiler)")
        self.assertEqual(banc.decrire_un_element(ELEMENTS[4]), " 5. bouton « Valider » (grisé)")


class LeMotDePasse(unittest.TestCase):
    """« ouvrir » passe le mot de passe au serveur par un tube, et jamais autrement."""

    def setUp(self):
        self.dossier = Path(tempfile.mkdtemp())
        prive = self.dossier / ".banc"
        self.correctifs = [
            mock.patch.object(banc, "PRIVE", prive),
            mock.patch.object(banc, "PRISE", prive / "banc.sock"),
            mock.patch.object(banc, "CAPTURES", self.dossier / "captures"),
            mock.patch.object(banc, "SORTIE_DU_SERVEUR", prive / "serveur.txt"),
            # Windows n'a ni getuid ni getgid : le banc n'y regarde pas le propriétaire.
            mock.patch.object(banc, "proprietaire_du_dossier",
                              lambda: (getattr(os, "getuid", lambda: None)(), getattr(os, "getgid", lambda: None)(), str(self.dossier))),
        ]
        for c in self.correctifs:
            c.start()

    def tearDown(self):
        for c in self.correctifs:
            c.stop()

    def test_par_un_tube(self):
        vu = {}

        class Tube(io.BytesIO):
            def close(self):
                vu["tube"] = self.getvalue()
                super().close()

        class FauxServeur:
            def __init__(self, arguments, env, **reste):
                vu["arguments"], vu["env"], vu["reste"] = arguments, env, reste
                self.stdin = Tube()
                banc.PRISE.touch()             # le serveur « démarre » : sa prise apparaît

            def poll(self):
                return None

        reponses = iter([(False, "Le banc est fermé."), (True, "Banc ouvert : connecté.")])
        with mock.patch.dict(os.environ, {banc.VARIABLE_DU_MOT_DE_PASSE: "le-secret-du-compte"}), \
                mock.patch.object(banc.subprocess, "Popen", FauxServeur), \
                mock.patch.object(banc, "demander_au_serveur", lambda *a, **k: next(reponses)):
            ok, texte = banc.ouvrir()
        self.assertTrue(ok, texte)
        self.assertEqual(vu["tube"], b"le-secret-du-compte\n")
        self.assertEqual(vu["reste"]["stdin"], subprocess.PIPE)
        self.assertNotIn("le-secret-du-compte", " ".join(vu["arguments"]))
        self.assertNotIn("le-secret-du-compte", " ".join(vu["env"].values()))
        self.assertNotIn(banc.VARIABLE_DU_MOT_DE_PASSE, vu["env"])

    def test_sans_mot_de_passe_rien_ne_se_lance(self):
        env = {k: v for k, v in os.environ.items() if k != banc.VARIABLE_DU_MOT_DE_PASSE}
        with mock.patch.dict(os.environ, env, clear=True), \
                mock.patch.object(banc.sys.stdin, "isatty", lambda: False), \
                mock.patch.object(banc.subprocess, "Popen", side_effect=AssertionError("rien ne doit se lancer")), \
                mock.patch.object(banc, "demander_au_serveur", lambda *a, **k: (False, "Le banc est fermé.")):
            ok, texte = banc.ouvrir()
        self.assertFalse(ok)
        self.assertIn(banc.VARIABLE_DU_MOT_DE_PASSE, texte)


class LaPriseSousWindows(unittest.TestCase):
    """
    Windows n'a pas de prise en forme de fichier : le serveur écoute sur 127.0.0.1, et le fichier
    .banc/banc.sock dit le port et le jeton (tranche U4). L'essai tourne partout : il fait croire
    au banc qu'il est sous Windows, et lui donne un faux serveur.
    """

    def setUp(self):
        import socket
        import threading
        self.dossier = Path(tempfile.mkdtemp())
        self.fichier = self.dossier / "banc.sock"
        self.recu = []
        self.ecoute = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        self.ecoute.bind(("127.0.0.1", 0))
        self.ecoute.listen(1)
        self.port = self.ecoute.getsockname()[1]

        def servir_une_fois():
            connexion, _ = self.ecoute.accept()
            with connexion:
                lu = b""
                while not lu.endswith(b"\n"):
                    lu += connexion.recv(65536)
                self.recu.append(banc.json.loads(lu.decode("utf-8")))
                connexion.sendall((banc.json.dumps({"ok": True, "texte": "— L'écran — ⟦x^2⟧"}) + "\n").encode("utf-8"))

        self.fil = threading.Thread(target=servir_une_fois, daemon=True)
        self.correctifs = [mock.patch.object(banc, "PRISE", self.fichier), mock.patch.object(banc, "PRISE_EN_FICHIER", False)]
        for c in self.correctifs:
            c.start()

    def tearDown(self):
        for c in self.correctifs:
            c.stop()
        self.ecoute.close()

    def test_le_client_lit_le_port_et_montre_le_jeton(self):
        self.fichier.write_text(banc.json.dumps({"port": self.port, "jeton": "le-jeton-du-banc"}), encoding="utf-8")
        self.fil.start()
        ok, texte = banc.demander_au_serveur("lire", [], attente=5)
        self.fil.join(5)
        self.assertTrue(ok, texte)
        self.assertEqual(texte, "— L'écran — ⟦x^2⟧")
        self.assertEqual(self.recu, [{"commande": "lire", "arguments": [], "jeton": "le-jeton-du-banc"}])

    def test_sans_fichier_ou_avec_un_fichier_abime_le_banc_est_ferme(self):
        self.assertIn("Le banc est fermé", banc.demander_au_serveur("lire", [], attente=2)[1])
        for abime in ["", "pas du json", '{"port": "abc", "jeton": "x"}', '{"jeton": "x"}']:
            with self.subTest(abime=abime):
                self.fichier.write_text(abime, encoding="utf-8")
                ok, texte = banc.demander_au_serveur("lire", [], attente=2)
                self.assertFalse(ok)
                self.assertIn("Le banc est fermé", texte)

    def test_un_fichier_reste_d_un_banc_arrete(self):
        self.ecoute.close()                       # plus personne n'écoute sur ce port
        self.fichier.write_text(banc.json.dumps({"port": self.port, "jeton": "x"}), encoding="utf-8")
        ok, texte = banc.demander_au_serveur("lire", [], attente=2)
        self.assertFalse(ok)
        self.assertIn("Le banc est fermé", texte)


class LeJournal(unittest.TestCase):
    def test_un_code_n_y_est_jamais_ecrit(self):
        with tempfile.TemporaryDirectory() as dossier:
            journal = Path(dossier) / "journal.txt"
            with mock.patch.object(banc, "JOURNAL", journal):
                banc.noter_au_journal("code", ["482913"], True, "Appareil autorisé", "https://x/")
                banc.noter_au_journal("toucher", ["Valider"], True, "Tu as touché « Valider ».", "https://x/")
            contenu = journal.read_text(encoding="utf-8")
        self.assertNotIn("482913", contenu)
        self.assertIn("******", contenu)
        self.assertIn('toucher ["Valider"]', contenu)


if __name__ == "__main__":
    unittest.main()
