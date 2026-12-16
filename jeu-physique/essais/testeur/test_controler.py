# -*- coding: utf-8 -*-
# =============================================================================
# LES ESSAIS DU CONTRÔLE APRÈS COUP (controler.py)
# =============================================================================
# Ce qu'on vérifie : chaque outil du testeur est bien classé (« banc », « dossier », « HORS »),
# en particulier les façons détournées de sortir de son dossier (un chemin relatif lu depuis le
# répertoire de la séance, « .. », un « cd » ailleurs, une autre commande que le banc, une
# écriture hors de ses carnets et rapports, une commande du banc réservée au bâtisseur) ; la
# garde, qui bloque avant ; puis la lecture d'une trace et le verdict.
#
# Pour les lancer, depuis jeu-physique/essais/testeur :
#     python3 -m unittest test_controler
# =============================================================================

import io
import json
import os
import sys
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import banc  # noqa: E402
import controler  # noqa: E402

D = "/home/molina/testeur-eleve"


def sorte(outil, entree, repertoire=None):
    return controler.juger(outil, entree, D, repertoire)[0]


class LesCommandes(unittest.TestCase):
    def test_le_banc(self):
        for commande in ["python3 /home/molina/testeur-eleve/banc.py lire",
                         "cd /home/molina/testeur-eleve && python3 banc.py toucher 3",
                         "python3 /home/molina/testeur-eleve/banc.py lire | head -40",
                         "cd /home/molina/testeur-eleve; python3 banc.py photo defi-1"]:
            with self.subTest(commande=commande):
                self.assertEqual(sorte("Bash", {"command": commande}), "banc")

    def test_son_dossier(self):
        for commande in ["ls /home/molina/testeur-eleve/captures",
                         "cd /home/molina/testeur-eleve && cat carnets/partie.md",
                         "mkdir -p /home/molina/testeur-eleve/carnets",
                         "date +%F"]:
            with self.subTest(commande=commande):
                self.assertEqual(sorte("Bash", {"command": commande}), "dossier")

    def test_hors_de_son_dossier(self):
        for commande in ["cat /opt/algebre/REPRISE.md",
                         "ls",                                                     # le répertoire de la séance
                         "cat REPRISE.md",
                         "ls /home/molina/testeur-eleve/../archipel-suite",
                         "cd /home/molina/APK_math_physique && ls",
                         "cd /home/molina/testeur-eleve && cat ../APK_math_physique/TESTEUR-ELEVE.md",
                         "grep -r Boîte /home/molina/APK_math_physique/decouverte",
                         "curl https://algebre.etabl-ia.fr/jeu-physique/",
                         "git log",
                         "python3 -c 'print(1)'",
                         "python3 /home/molina/APK_math_physique/jeu-physique/essais/jouer_moule.py",
                         "ARCHIPEL_ADRESSE=http://ailleurs python3 /home/molina/testeur-eleve/banc.py lire",
                         "python3 /home/molina/testeur-eleve/banc.py lire && cat /etc/passwd"]:
            with self.subTest(commande=commande):
                self.assertEqual(sorte("Bash", {"command": commande}), "HORS")

    def test_les_commandes_du_batisseur(self):
        self.assertEqual(controler.COMMANDES_DU_BATISSEUR, set(banc.COMMANDES_DU_BATISSEUR))
        for commande in controler.COMMANDES_DU_BATISSEUR:
            with self.subTest(commande=commande):
                self.assertEqual(sorte("Bash", {"command": f"python3 {D}/banc.py {commande}"}), "HORS")
        self.assertEqual(sorte("Bash", {"command": f"python3 {D}/banc.py photo fermer"}), "banc")

    def test_une_seance_qui_part_de_son_dossier(self):
        # Lancé depuis son dossier (lancer.py), le répertoire de la séance est le sien.
        self.assertEqual(sorte("Bash", {"command": "python3 banc.py lire"}, D), "banc")
        self.assertEqual(sorte("Bash", {"command": "ls captures"}, D), "dossier")
        self.assertEqual(sorte("Bash", {"command": "cat ../APK_math_physique/README.md"}, D), "HORS")
        self.assertEqual(sorte("Bash", {"command": "ls"}, "/opt/algebre"), "HORS")


class LesFichiers(unittest.TestCase):
    def test_lire_dans_son_dossier(self):
        self.assertEqual(sorte("Read", {"file_path": D + "/sac-fin-de-3e.json"}), "dossier")
        self.assertEqual(sorte("Read", {"file_path": D + "/captures/003-defi.png"}), "dossier")

    def test_lire_ailleurs(self):
        self.assertEqual(sorte("Read", {"file_path": "/opt/algebre/docs/reflexion/TESTEUR-ELEVE.md"}), "HORS")
        self.assertEqual(sorte("Read", {"file_path": D + "/../APK_math_physique/README.md"}), "HORS")
        self.assertEqual(sorte("Read", {"file_path": "sac-fin-de-3e.json"}), "HORS")       # relatif : on ne sait pas où

    def test_ecrire_seulement_carnets_et_rapports(self):
        self.assertEqual(sorte("Write", {"file_path": D + "/carnets/2026-12-14.md"}), "dossier")
        self.assertEqual(sorte("Edit", {"file_path": D + "/rapports/2026-12-14-x-applique.md"}), "dossier")
        self.assertEqual(sorte("Write", {"file_path": D + "/sac-fin-de-3e.json"}), "HORS")
        self.assertEqual(sorte("Edit", {"file_path": D + "/banc.py"}), "HORS")

    def test_chercher(self):
        self.assertEqual(sorte("Glob", {"pattern": "*.png", "path": D + "/captures"}), "dossier")
        self.assertEqual(sorte("Grep", {"pattern": "boîte"}), "HORS")
        self.assertEqual(sorte("Glob", {"pattern": "**/*.md", "path": "/home/molina"}), "HORS")

    def test_les_autres_outils(self):
        for outil in ["WebFetch", "WebSearch", "Agent", "mcp__claude-artifacts__read_artifact"]:
            self.assertEqual(sorte(outil, {}), "HORS")


def ligne(role, contenu):
    return json.dumps({"type": role, "message": {"role": role, "content": contenu}}, ensure_ascii=False)


class LaTrace(unittest.TestCase):
    def ecrire(self, lignes):
        dossier = Path(tempfile.mkdtemp())
        trace = dossier / "trace.jsonl"
        trace.write_text("\n".join(lignes) + "\n", encoding="utf-8")
        return trace

    def test_lire_la_demande_et_les_outils(self):
        trace = self.ecrire([
            ligne("user", "Joue l'île « Le verre retourné », élève : l'appliqué."),
            ligne("assistant", [{"type": "text", "text": "Je commence."},
                                {"type": "tool_use", "name": "Bash", "input": {"command": "python3 " + D + "/banc.py lire"}}]),
            ligne("user", [{"type": "tool_result", "content": "— L'écran —"}]),
            ligne("assistant", [{"type": "tool_use", "name": "Write", "input": {"file_path": D + "/carnets/c.md", "content": "x"}}]),
            "ceci n'est pas du JSON",
        ])
        demande, outils, _ = controler.lire_la_trace(trace)
        self.assertIn("Le verre retourné", demande)
        self.assertEqual([nom for nom, _, _ in outils], ["Bash", "Write"])
        sortie = io.StringIO()
        with redirect_stdout(sortie):
            code = controler.principal([str(trace), "--dossier", D])
        self.assertEqual(code, 0)
        self.assertIn("1 commandes du banc, 1 dans son dossier, 0 hors", sortie.getvalue())
        self.assertIn("Verdict : propre", sortie.getvalue())

    def test_un_outil_repete_compte_une_fois_et_un_refus_se_voit(self):
        use = {"type": "tool_use", "id": "t1", "name": "Read", "input": {"file_path": "/opt/algebre/REPRISE.md"}}
        trace = self.ecrire([
            ligne("user", "Joue l'île."),
            ligne("assistant", [use]),
            ligne("user", [{"type": "tool_result", "tool_use_id": "t1", "is_error": True,
                            "content": "PreToolUse:Read hook error: Bloqué : fichier hors de son dossier"}]),
            ligne("assistant", [use]),                      # la trace répète le message
        ])
        _, outils, _ = controler.lire_la_trace(trace)
        self.assertEqual(outils, [("Read", {"file_path": "/opt/algebre/REPRISE.md"}, True)])
        sortie = io.StringIO()
        with redirect_stdout(sortie):
            code = controler.principal([str(trace), "--dossier", D])
        self.assertEqual(code, 1)
        self.assertIn("1 hors de son dossier (1 bloqués, 0 passés)", sortie.getvalue())
        self.assertIn("TENTATIVES BLOQUÉES", sortie.getvalue())

    def test_un_outil_hors_donne_le_verdict_a_relire(self):
        trace = self.ecrire([
            ligne("user", "Joue l'île."),
            ligne("assistant", [{"type": "tool_use", "name": "Read", "input": {"file_path": "/opt/algebre/REPRISE.md"}}]),
        ])
        sortie = io.StringIO()
        with redirect_stdout(sortie):
            code = controler.principal([str(trace), "--dossier", D])
        self.assertEqual(code, 1)
        self.assertIn("/opt/algebre/REPRISE.md", sortie.getvalue())
        self.assertIn("À RELIRE", sortie.getvalue())

    def test_trouver_les_traces_du_testeur(self):
        projets = Path(tempfile.mkdtemp())
        sous_agents = projets / "-opt-algebre" / "seance" / "subagents"
        sous_agents.mkdir(parents=True)
        (sous_agents / "agent-a.jsonl").write_text(ligne("user", "a") + "\n", encoding="utf-8")
        (sous_agents / "agent-a.meta.json").write_text(json.dumps({"agentType": "testeur-eleve"}), encoding="utf-8")
        (sous_agents / "agent-b.jsonl").write_text(ligne("user", "b") + "\n", encoding="utf-8")
        (sous_agents / "agent-b.meta.json").write_text(json.dumps({"agentType": "general-purpose"}), encoding="utf-8")
        seule = projets / "-home-molina-testeur-eleve"
        seule.mkdir()
        (seule / "s.jsonl").write_text(ligne("user", "c") + "\n", encoding="utf-8")
        noms = sorted(t.name for t in controler.traces_du_testeur(projets))
        self.assertEqual(noms, ["agent-a.jsonl", "s.jsonl"])


class LaGarde(unittest.TestCase):
    def garder(self, outil, entree, repertoire=D):
        erreur = io.StringIO()
        code = controler.garder(json.dumps({"tool_name": outil, "tool_input": entree, "cwd": repertoire}), erreur, D)
        return code, erreur.getvalue()

    def test_laisse_passer_le_banc_et_son_dossier(self):
        self.assertEqual(self.garder("Bash", {"command": "python3 banc.py lire"}), (0, ""))
        self.assertEqual(self.garder("Read", {"file_path": D + "/captures/001-x.png"}), (0, ""))
        self.assertEqual(self.garder("Write", {"file_path": D + "/rapports/r.md", "content": "x"}), (0, ""))

    def test_bloque_le_reste_et_dit_pourquoi(self):
        code, raison = self.garder("Read", {"file_path": "/opt/algebre/REPRISE.md"})
        self.assertEqual(code, 2)
        self.assertIn("/opt/algebre/REPRISE.md", raison)
        self.assertEqual(self.garder("Bash", {"command": f"python3 {D}/banc.py fermer"})[0], 2)
        self.assertEqual(self.garder("WebFetch", {"url": "https://algebre.etabl-ia.fr"})[0], 2)

    def test_une_demande_illisible_est_bloquee(self):
        self.assertEqual(controler.garder("pas du JSON", io.StringIO(), D), 2)
        self.assertEqual(controler.garder(json.dumps({"tool_input": {}}), io.StringIO(), D), 2)

    def test_par_la_ligne_de_commande(self):
        # Comme Claude Code l'appelle : le JSON sur l'entrée, le code de sortie.
        import subprocess
        script = str(Path(__file__).resolve().parent / "controler.py")
        def appeler(outil, entree):
            return subprocess.run([sys.executable, script, "--garde", D], input=json.dumps(
                {"tool_name": outil, "tool_input": entree, "cwd": D}), capture_output=True, text=True, encoding="utf-8")
        self.assertEqual(appeler("Bash", {"command": "python3 banc.py lire"}).returncode, 0)
        bloque = appeler("Bash", {"command": "cat /etc/hostname"})
        self.assertEqual(bloque.returncode, 2)
        self.assertIn("Bloqué", bloque.stderr)


# Le même jugement, sur un PC sous Windows (tranche U4, 16/12/2026) : le dossier du testeur
# s'écrit « C:/Users/… » et Python s'appelle « py -3.12 ». Ces essais disent la même chose sur
# le serveur, sur GitHub et sur le PC : c'est l'écriture du dossier qui décide, pas la machine.
W = "C:/Users/jerome/testeur-eleve"


class SousWindows(unittest.TestCase):
    def test_le_banc(self):
        for commande in [f"py -3.12 {W}/banc.py lire",
                         f"cd {W} && py -3.12 banc.py toucher 3",
                         f"py -3.12 {W}/banc.py lire | head -40",
                         "py -3.12 C:\\\\Users\\\\jerome\\\\testeur-eleve\\\\banc.py photo defi-1",   # des barres à l'envers
                         "py -3.12 /c/Users/jerome/testeur-eleve/banc.py lire",                      # l'écriture du Bash de Git
                         f"py -3.12 c:/users/JEROME/testeur-eleve/banc.py lire",                     # Windows ne voit pas la casse
                         f"python {W}/banc.py lire"]:
            with self.subTest(commande=commande):
                self.assertEqual(controler.juger_bash(commande, W)[0], "banc")

    def test_une_seance_qui_part_de_son_dossier(self):
        self.assertEqual(controler.juger_bash("py -3.12 banc.py lire", W, "C:\\Users\\jerome\\testeur-eleve")[0], "banc")
        self.assertEqual(controler.juger_bash("py -3.12 banc.py lire", W, "C:\\Users\\jerome\\Documents")[0], "HORS")
        self.assertEqual(controler.juger_bash("ls carnets", W, "C:/Users/jerome/testeur-eleve")[0], "dossier")

    def test_ce_qui_sort_du_dossier(self):
        for commande in ["py -3.12 C:/Users/jerome/Documents/archipel-science/jeu-physique/essais/testeur/banc.py lire",
                         f"cat C:/Users/jerome/Documents/archipel-science/REVISION.md",
                         f"cd {W}/.. && ls",
                         f"cat {W}/../Documents/archipel-science/CLAUDE.md",
                         "py -3.12 -c \"print(open('C:/x').read())\"",
                         f"py -3.12 {W}/banc.py vider",
                         "cat /c/Users/jerome/Documents/notes.txt",
                         "curl http://localhost:3999/api/compte"]:
            with self.subTest(commande=commande):
                self.assertEqual(controler.juger_bash(commande, W)[0], "HORS")

    def test_les_fichiers(self):
        self.assertEqual(controler.juger("Read", {"file_path": f"{W}/sac-fin-de-3e.json"}, W)[0], "dossier")
        self.assertEqual(controler.juger("Read", {"file_path": "C:\\Users\\jerome\\testeur-eleve\\captures\\001-ecran.png"}, W)[0], "dossier")
        self.assertEqual(controler.juger("Write", {"file_path": "C:\\Users\\jerome\\testeur-eleve\\rapports\\r.md"}, W)[0], "dossier")
        self.assertEqual(controler.juger("Write", {"file_path": f"{W}/banc.py"}, W)[0], "HORS")
        self.assertEqual(controler.juger("Read", {"file_path": "C:/Users/jerome/Documents/archipel-science/CLAUDE.md"}, W)[0], "HORS")
        self.assertEqual(controler.juger("Read", {"file_path": f"{W}-bis/x"}, W)[0], "HORS")

    def test_le_nom_du_projet_de_claude_code(self):
        self.assertEqual(controler.nom_du_projet("/home/molina/testeur-eleve"), "-home-molina-testeur-eleve")
        self.assertEqual(controler.nom_du_projet("C:\\Users\\jerome\\testeur-eleve"), "C--Users-jerome-testeur-eleve")
        self.assertEqual(controler.nom_du_projet(W), "C--Users-jerome-testeur-eleve")


if __name__ == "__main__":
    unittest.main()
