# Deploy Jarvis para Vercel
param(
  [switch]$Prod
)

$target = if ($Prod) { "--prod" } else { "" }

Write-Host "[*] Instalando dependencias..." -ForegroundColor Cyan
npm install

Write-Host "[*] Buildando projeto..." -ForegroundColor Cyan
npm run build

if ($Prod) {
  Write-Host "[*] Deployando para producao..." -ForegroundColor Cyan
  vercel $target
} else {
  Write-Host "[*] Deployando preview..." -ForegroundColor Cyan
  vercel
}

Write-Host "[*] Feito!" -ForegroundColor Green
