<#
.SYNOPSIS
    Matrix Pipeline Runner - Ciclo de automacao de 10 minutos
.DESCRIPTION
    Executa o pipeline completo da Agencia Portal Matrix em loop.
    DETECT -> ANALYZE -> FORGE -> DISTRIBUTE -> MONETIZE -> REPORT
    Cada ciclo a cada 10 minutos.
.NOTES
    Author: Jarvis
    Version: 1.0.0
#>

param(
    [int]$IntervalMinutes = 10,
    [string]$LogDir = "logs"
)

# Configuracoes
$ScriptPath = Split-Path -Parent $PSCommandPath
$ProjectRoot = Resolve-Path "$ScriptPath\.."
$LogFile = "$ProjectRoot\$LogDir\pipeline_$(Get-Date -Format 'yyyyMMdd').log"

# Garantir diretorio de log
if (-not (Test-Path "$ProjectRoot\$LogDir")) {
    New-Item -ItemType Directory -Path "$ProjectRoot\$LogDir" -Force | Out-Null
}

function Write-Log {
    param([string]$Message, [string]$Level = "INFO")
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $logEntry = "[$timestamp] [$Level] $Message"
    Write-Host $logEntry
    Add-Content -Path $LogFile -Value $logEntry
}

function Test-NodeInstalled {
    try {
        $nodeVersion = node --version
        return $true
    } catch {
        return $false
    }
}

function Test-Dependencies {
    $depFile = "$ProjectRoot\package.json"
    if (-not (Test-Path $depFile)) {
        Write-Log "package.json nao encontrado em $ProjectRoot" "ERROR"
        return $false
    }
    return $true
}

function Invoke-Pipeline {
    Write-Log "Iniciando ciclo do pipeline Matrix"

    # Verificar Node
    if (-not (Test-NodeInstalled)) {
        Write-Log "Node.js nao encontrado. Pulando execucao." "WARN"
        return
    }

    # Verificar dependencias
    if (-not (Test-Dependencies)) {
        Write-Log "Dependencias nao encontradas" "ERROR"
        return
    }

    # Executar o pipeline via Node
    $pipelineScript = "$ProjectRoot\scripts\run-pipeline.mjs"
    if (Test-Path $pipelineScript) {
        try {
            $result = node $pipelineScript 2>&1
            if ($LASTEXITCODE -eq 0) {
                Write-Log "Pipeline executado com sucesso"
                Write-Log "Resultado: $result"
            } else {
                Write-Log "Falha na execucao do pipeline: $result" "ERROR"
            }
        } catch {
            Write-Log "Erro ao executar pipeline: $_" "ERROR"
        }
    } else {
        Write-Log "Script run-pipeline.mjs nao encontrado" "WARN"
    }
}

function Show-Status {
    Clear-Host
    Write-Host "================================================" -ForegroundColor Cyan
    Write-Host "   AGENCIA PORTAL MATRIX - AUTOMACAO ATIVA" -ForegroundColor Cyan
    Write-Host "================================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "  Proximo ciclo: $(Get-Date -Format 'HH:mm:ss')" -ForegroundColor Yellow
    Write-Host "  Log: $LogFile" -ForegroundColor Gray
    Write-Host ""
    Write-Host "  Pressione Ctrl+C para parar" -ForegroundColor Red
    Write-Host "================================================" -ForegroundColor Cyan
}

# Mostrar status
Show-Status

# Registrar inicio
Write-Log "Matrix Pipeline Runner iniciado"
Write-Log "Intervalo: $IntervalMinutes minutos"
Write-Log "Providers configurados: Groq, OpenRouter, Gemini, HuggingFace"

# Loop principal
$cycleCount = 0
while ($true) {
    $cycleCount++
    Write-Log "--- Ciclo #$cycleCount ---"

    Invoke-Pipeline

    # Proxima execucao
    $nextRun = (Get-Date).AddMinutes($IntervalMinutes)
    Write-Log "Proximo ciclo em $IntervalMinutes minutos (as $($nextRun.ToString('HH:mm:ss')))"
    Write-Log "--- Fim do ciclo #$cycleCount ---"

    # Aguardar ate o proximo ciclo
    Start-Sleep -Seconds ($IntervalMinutes * 60)
}
