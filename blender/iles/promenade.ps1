# =============================================================================
# L'ÎLE DU RESSORT : SE PROMENER (le cadeau de Noël, 21/12/2026)
# =============================================================================
# Lance un petit serveur local dans blender\iles\explorateur\ et ouvre le navigateur sur
# http://localhost:8000. Une page ouverte en file:// ne peut pas charger le GLB : d'où le serveur.
# Arrêt : Ctrl+C dans cette fenêtre.
#     powershell -File blender\iles\promenade.ps1
# =============================================================================
param([int]$Port = 8000)

$ici = Split-Path -Parent $MyInvocation.MyCommand.Path
$explorateur = Join-Path $ici "explorateur"
if (-not (Test-Path (Join-Path $explorateur "ile_ressort.glb"))) {
    Write-Error "L'île n'est pas encore fabriquée : lancer d'abord rendre.ps1 (ou rendre.ps1 -GlbSeul)."
    exit 1
}
# Sur ce PC, « python » ouvre le Microsoft Store : on passe par le lanceur « py ».
$python = Get-Command py -ErrorAction SilentlyContinue
if ($null -ne $python) { $commande = @("py", "-3") } else { $commande = @("python") }

Start-Process "http://localhost:$Port"
Write-Host "L'île du Ressort : http://localhost:$Port   (Ctrl+C pour arrêter)"
& $commande[0] $commande[1..($commande.Length - 1)] -m http.server $Port --bind 127.0.0.1 --directory $explorateur
