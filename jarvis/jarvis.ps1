# Jarvis Launcher - Inicia opencode com personalidade Jarvis
$JarvisDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location -LiteralPath $JarvisDir

Write-Host "[*] Iniciando Jarvis via opencode..." -ForegroundColor Cyan
Write-Host "[*] Pressione Tab para alternar entre agentes" -ForegroundColor DarkGray
Write-Host ""

opencode
