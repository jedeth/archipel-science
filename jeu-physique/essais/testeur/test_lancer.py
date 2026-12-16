# -*- coding: utf-8 -*-
# =============================================================================
# LES ESSAIS DU LANCEUR (lancer.py) ET DE LA DÉFINITION DE L'AGENT (testeur-eleve.md)
# =============================================================================
# Ce qu'on vérifie, sans rien lancer : la séance du testeur part de son dossier, sans les réglages
# de root, sans MCP, avec la mémoire coupée, en refusant sans question tout ce qui n'est pas
# permis ; ce qui est permis (le banc, lire son dossier, écrire ses carnets et rapports) ; ce qui
# est interdit (les commandes du banc réservées au bâtisseur) ; la garde posée ; la demande faite
# au testeur ; et la définition de l'agent, lue telle que « --agents » la veut.
#
# Pour les lancer, depuis jeu-physique/essais/testeur :
#     python3 -m unittest test_lancer
# =============================================================================

import json
import sys
import unittest
from pathlib import Path

ICI = Path(__file__).resolve().parent
sys.path.insert(0, str(ICI))
import banc  # noqa: E402
import lancer  # noqa: E402

D = "/home/molina/testeur-eleve"


class LaDemande(unittest.TestCase):
    def test_le_nom_de_fichier_d_une_ile(self):
        self.assertEqual(lancer.nom_de_fichier("La boîte noire"), "la-boite-noire")
        self.assertEqual(lancer.nom_de_fichier("  L'Étincelle : 2e partie ! "), "l-etincelle-2e-partie")

    def test_la_demande_dit_l_ile_l_eleve_le_profil_et_les_fichiers(self):
        texte = lancer.demande("La boîte noire", "distrait", "fin-de-3e", "2026-12-14")
        self.assertIn("« La boîte noire »", texte)
        self.assertIn("le distrait", texte)
        self.assertIn("sac-fin-de-3e.json", texte)
        self.assertIn(D + "/carnets/2026-12-14-la-boite-noire-distrait.md", texte)
        self.assertIn(D + "/rapports/2026-12-14-la-boite-noire-distrait.md", texte)


class LaRevision(unittest.TestCase):
    """La séance de révision (REVISION.md, tranche A4) : le message dit où aller, pas comment ça marche."""

    def test_la_demande(self):
        texte = lancer.demande_de_revision("applique", "fin-de-3e", "2026-12-16")
        self.assertIn("la porte « Réviser »", texte)
        self.assertIn("« Je savais »", texte)
        self.assertIn("« Je ne savais plus »", texte)
        self.assertIn("sac-fin-de-3e.json", texte)
        self.assertIn(lancer.DOSSIER + "/rapports/2026-12-16-revision-applique.md", texte)
        self.assertIn(lancer.DOSSIER + "/carnets/2026-12-16-revision-applique.md", texte)
        self.assertIn("comprend-il quoi faire", texte)

    def test_elle_n_explique_pas_la_mecanique(self):
        # Ni le geste (retourner la carte), ni le bouton d'entrée, ni les intervalles, ni le troisième
        # bouton : c'est au jeu de le dire, et au testeur de dire si le jeu le dit.
        texte = lancer.demande_de_revision("applique", "fin-de-3e", "2026-12-16").lower()
        for mot in ["retourn", "revoir »", "recto", "verso", "à moitié", "trois jours", "demain", "boîte à cartes", "carte suivante"]:
            self.assertNotIn(mot, texte)

    def test_sans_serveur_local_pas_de_revision(self):
        from unittest import mock
        with mock.patch.dict(lancer.LIEUX, {"data": None}), self.assertRaises(SystemExit) as refus:
            lancer.preparer_la_revision()
        self.assertIn("serveur local", str(refus.exception))

    def test_un_journal_efface_ou_vide_est_refuse(self):
        import tempfile
        from unittest import mock
        with tempfile.TemporaryDirectory() as data:
            with mock.patch.dict(lancer.LIEUX, {"data": data}):
                with self.assertRaises(SystemExit) as refus:
                    lancer.preparer_la_revision()
                self.assertIn("Aucune carte semée", str(refus.exception))
                (Path(data) / "journal").mkdir()
                (Path(data) / "journal" / "test.jsonl").write_text('{"fait":"etape-traversee"}\n{"fait":"parcours-efface"}\n', encoding="utf-8")
                with self.assertRaises(SystemExit) as refus:
                    lancer.preparer_la_revision()
                self.assertIn("a été effacé", str(refus.exception))


# Les lieux du serveur, donnés en toutes lettres : ces essais disent la même chose sur le
# serveur, sur GitHub et sur un PC sous Windows (tranche U4, 16/12/2026).
GARDE = Path("/root/.claude/testeur-eleve")
W = "C:/Users/jerome/testeur-eleve"


class LaSeance(unittest.TestCase):
    def setUp(self):
        self.commande = lancer.commande("Joue.", dossier=D, garde=GARDE, python="python3",
                                        chemin_de_la_definition=ICI / "testeur-eleve.md")

    def valeur(self, option):
        return self.commande[self.commande.index(option) + 1]

    def test_une_seance_a_part_qui_refuse_sans_question(self):
        self.assertEqual(self.commande[:3], ["claude", "-p", "Joue."])
        self.assertEqual(self.valeur("--agent"), "testeur-eleve")
        self.assertEqual(self.valeur("--permission-mode"), "dontAsk")
        self.assertEqual(self.valeur("--tools"), "Bash,Read,Write,Edit")
        self.assertEqual(self.valeur("--setting-sources"), "project,local")      # pas « user » : rien de root
        self.assertIn("--strict-mcp-config", self.commande)
        self.assertNotIn("--mcp-config", self.commande)
        self.assertEqual(self.valeur("--output-format"), "json")

    def test_les_reglages(self):
        r = json.loads(self.valeur("--settings"))
        self.assertIs(r["autoMemoryEnabled"], False)
        permis, interdit = r["permissions"]["allow"], r["permissions"]["deny"]
        self.assertIn(f"Bash(python3 {D}/banc.py *)", permis)
        self.assertIn(f"Read(/{D}/**)", permis)
        self.assertEqual(sorted(p for p in permis if p.startswith("Edit")),
                         [f"Edit(/{D}/carnets/**)", f"Edit(/{D}/rapports/**)"])
        for c in banc.COMMANDES_DU_BATISSEUR:
            self.assertIn(f"Bash(python3 {D}/banc.py {c}*)", interdit)
            self.assertIn(f"Bash(python3 banc.py {c}*)", interdit)
        self.assertEqual(set(lancer.COMMANDES_DU_BATISSEUR), set(banc.COMMANDES_DU_BATISSEUR))
        garde = r["hooks"]["PreToolUse"][0]
        self.assertEqual(garde["matcher"], "*")
        self.assertEqual(garde["hooks"][0]["command"], f"python3 /root/.claude/testeur-eleve/controler.py --garde {D}")


class LesLieux(unittest.TestCase):
    """Où le testeur tourne : sur le serveur par défaut, ailleurs si des variables le disent (U4)."""

    def test_par_defaut_le_serveur(self):
        self.assertEqual(lancer.lieux({}, "linux", "/root"),
                         {"dossier": D, "claude": "/root/.claude", "python": "python3", "data": None})
        self.assertEqual(lancer.nom_du_projet(D), "-home-molina-testeur-eleve")

    def test_sous_windows(self):
        ici = lancer.lieux({"TESTEUR_DOSSIER": "C:\\Users\\jerome\\testeur-eleve\\", "TESTEUR_DATA": "C:\\essai"}, "win32", "C:\\Users\\jerome")
        self.assertEqual(ici, {"dossier": W, "claude": "C:/Users/jerome/.claude", "python": "py -3.12", "data": "C:\\essai"})
        self.assertEqual(lancer.nom_du_projet(W), "C--Users-jerome-testeur-eleve")

    def test_les_variables_l_emportent(self):
        ici = lancer.lieux({"TESTEUR_DOSSIER": "/srv/t", "TESTEUR_CLAUDE": "/srv/.claude", "TESTEUR_PYTHON": "python3.12"}, "linux", "/root")
        self.assertEqual((ici["dossier"], ici["claude"], ici["python"]), ("/srv/t", "/srv/.claude", "python3.12"))

    def test_les_reglages_sous_windows_les_memes_permissions_ailleurs(self):
        r = lancer.reglages(W, Path("C:/Users/jerome/.claude/testeur-eleve"), "py -3.12")
        permis, interdit = r["permissions"]["allow"], r["permissions"]["deny"]
        self.assertEqual(permis, [f"Bash(py -3.12 {W}/banc.py *)", "Bash(py -3.12 banc.py *)", "Read(//c/Users/jerome/testeur-eleve/**)",
                                  "Edit(//c/Users/jerome/testeur-eleve/carnets/**)", "Edit(//c/Users/jerome/testeur-eleve/rapports/**)"])
        for c in banc.COMMANDES_DU_BATISSEUR:
            self.assertIn(f"Bash(py -3.12 {W}/banc.py {c}*)", interdit)
        self.assertIn("Read(//c/Users/jerome/testeur-eleve/.banc/**)", interdit)
        self.assertEqual(r["hooks"]["PreToolUse"][0]["hooks"][0]["command"],
                         f"py -3.12 C:/Users/jerome/.claude/testeur-eleve/controler.py --garde {W}")
        # Autant de règles que sur le serveur : rien de plus n'est permis sous Windows.
        serveur = lancer.reglages(D, GARDE, "python3")
        self.assertEqual(len(permis), len(serveur["permissions"]["allow"]))
        self.assertEqual(len(interdit), len(serveur["permissions"]["deny"]))

    def test_la_definition_installee_ne_change_que_les_lieux(self):
        depot = (ICI / "testeur-eleve.md").read_text(encoding="utf-8")
        self.assertEqual(lancer.texte_de_la_definition(D, GARDE, "python3"), depot)      # sur le serveur : le fichier tel quel
        ici = lancer.texte_de_la_definition(W, Path("C:/Users/jerome/.claude/testeur-eleve"), "py -3.12")
        self.assertNotIn("/home/molina", ici)
        self.assertNotIn("/root/", ici)
        self.assertNotIn("python3", ici)
        self.assertIn(f"`py -3.12 {W}/banc.py lire`", ici)
        self.assertIn(f'command: "py -3.12 C:/Users/jerome/.claude/testeur-eleve/controler.py --garde {W}"', ici)
        # Remis aux lieux du serveur, c'est le fichier du dépôt : seuls les lieux ont changé.
        retour = (ici.replace("py -3.12 C:/Users/jerome/.claude/testeur-eleve/", "python3 /root/.claude/testeur-eleve/")
                     .replace(f"py -3.12 {W}/", f"python3 {D}/").replace(W, D))
        self.assertEqual(retour, depot)


class LaDefinition(unittest.TestCase):
    def test_lue_pour_agents(self):
        d = lancer.definition(ICI / "testeur-eleve.md")
        self.assertEqual(list(d), ["testeur-eleve"])
        agent = d["testeur-eleve"]
        self.assertEqual(agent["tools"], ["Bash", "Read", "Write", "Edit"])
        self.assertTrue(agent["prompt"].startswith("Tu es un élève de 15 ans"))
        self.assertIn("lancer.py", agent["description"])

    def test_l_en_tete_pour_un_sous_agent(self):
        # Si on la lance un jour comme sous-agent : sans CLAUDE.md, et avec la même garde.
        entete = (ICI / "testeur-eleve.md").read_text(encoding="utf-8").split("---\n")[1]
        self.assertIn("omitClaudeMd: true", entete)
        self.assertIn(f'command: "python3 /root/.claude/testeur-eleve/controler.py --garde {D}"', entete)

    def test_ce_que_la_definition_promet(self):
        texte = (ICI / "testeur-eleve.md").read_text(encoding="utf-8")
        for phrase in ["puis-je la faire avec seulement mon sac, mon carnet et ce que la page me montre ?",
                       "Tu ne corriges rien et tu ne valides rien", "MODELE-DE-RAPPORT.md", "qu'il invente",
                       "Oui, c'est le mien"]:
            self.assertIn(phrase, texte)
        for verdict in ["✅ jouable", "🟠 il manque une notion", "🟠 un mot jamais défini", "🟠 consigne ambiguë", "🔴 bloqué"]:
            self.assertIn(verdict, texte)
        # Elle ne dit rien du jeu que le testeur doit découvrir : ni dépôt, ni code, ni île.
        for mot in ["archipel-science/", "jeu-physique", "olympiade", "boîte noire", "jedeth"]:
            self.assertNotIn(mot, texte.lower())


if __name__ == "__main__":
    unittest.main()
