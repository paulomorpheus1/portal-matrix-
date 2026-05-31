# Configura variaveis de ambiente no Vercel
param(
  [string]$Token,
  [string]$GroqKey,
  [string]$GeminiKey,
  [string]$OpenrouterKey,
  [string]$HuggingfaceKey
)

if (-not $Token) {
  Write-Host "Uso: .\setup-env.ps1 -Token <vercel-token> -GroqKey <key> -GeminiKey <key>"
  Write-Host ""
  Write-Host "1. Va em https://vercel.com/account/tokens, crie um token"
  Write-Host "2. Execute com as chaves do arquivo Chaves.txt"
  exit 1
}

$vars = @{}
if ($GroqKey) { $vars["GROQ_API_KEY"] = $GroqKey }
if ($GeminiKey) { $vars["GEMINI_API_KEY"] = $GeminiKey }
if ($OpenrouterKey) { $vars["OPENROUTER_API_KEY"] = $OpenrouterKey }
if ($HuggingfaceKey) { $vars["HUGGINGFACE_API_KEY"] = $HuggingfaceKey }

foreach ($key in $vars.Keys) {
  Write-Host "[*] Configurando $key ..." -ForegroundColor Cyan
  $val = $vars[$key]
  $val | vercel env add $key production --token $Token 2>$null
  if ($?) {
    Write-Host "  OK" -ForegroundColor Green
  } else {
    Write-Host "  Erro ao configurar $key" -ForegroundColor Red
  }
}

Write-Host "[*] Variaveis configuradas!" -ForegroundColor Cyan
