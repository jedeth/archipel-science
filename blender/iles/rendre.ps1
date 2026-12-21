# =============================================================================
# L'ÎLE DU RESSORT : RENDRE L'IMAGE ET EXPORTER LA SCÈNE (le cadeau de Noël, 21/12/2026)
# =============================================================================
# Une seule commande, depuis n'importe quel dossier :
#     powershell -File blender\iles\rendre.ps1            (l'image et le GLB, environ une minute)
#     powershell -File blender\iles\rendre.ps1 -Essai     (brouillon : image deux fois plus petite)
#     powershell -File blender\iles\rendre.ps1 -GlbSeul   (le GLB seul, pour l'explorateur)
# Ce qui sort : blender\iles\sortie\ile_ressort.png et ile_ressort.glb, et une copie du GLB
# dans blender\iles\explorateur\ (c'est elle que l'explorateur charge).
# Blender est cherché à sa place habituelle sur ce PC (pas sur le PATH), sinon sur le PATH.
# =============================================================================
param([switch]$Essai, [switch]$GlbSeul)

$blender = "C:\Program Files\Blender Foundation\Blender 5.1\blender.exe"
if (-not (Test-Path $blender)) {
    $trouve = Get-Command blender -ErrorAction SilentlyContinue
    if ($null -eq $trouve) {
        Write-Error "Blender est introuvable : ni à « $blender », ni sur le PATH."
        exit 1
    }
    $blender = $trouve.Source
}

$ici = Split-Path -Parent $MyInvocation.MyCommand.Path
$arguments = @("--background", "--python", (Join-Path $ici "ile_ressort.py"), "--")
if ($Essai) { $arguments += "--essai" }
if ($GlbSeul) { $arguments += "--glb-seul" }

& $blender @arguments
if ($LASTEXITCODE -ne 0) {
    Write-Error "Blender s'est arrêté sur une erreur (code $LASTEXITCODE)."
    exit $LASTEXITCODE
}
Write-Host ""
Write-Host "L'image : $(Join-Path $ici 'sortie\ile_ressort.png')"
Write-Host "Pour se promener : powershell -File $(Join-Path $ici 'promenade.ps1')"
