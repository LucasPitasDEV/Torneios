<#
  run_setup_and_start.ps1
  Verifica Node/npm, executa npm install em backend/frontend,
  e inicia os wrappers start_backend.cmd / start_frontend.cmd.
  Rode com: PowerShell -ExecutionPolicy Bypass -File .\run_setup_and_start.ps1
#>

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$LogDir = Join-Path $Root 'logs'
if (-not (Test-Path $LogDir)) { New-Item -ItemType Directory -Path $LogDir | Out-Null }

Write-Host "Projeto:" $Root

$node = Get-Command node -ErrorAction SilentlyContinue
$npm = Get-Command npm -ErrorAction SilentlyContinue
if (-not $node) {
    Write-Error "Node.js não encontrado. Instale Node.js LTS: https://nodejs.org/"
    exit 1
}
if (-not $npm) {
    Write-Error "npm não encontrado. Instale Node.js LTS: https://nodejs.org/"
    exit 1
}

Write-Host "Node:" (& node -v) "  npm:" (& npm -v)

# Instalar dependências
Write-Host "Instalando dependências do backend..."
Push-Location (Join-Path $Root 'backend')
npm install
Pop-Location

Write-Host "Instalando dependências do frontend..."
Push-Location (Join-Path $Root 'frontend')
npm install
Pop-Location

# Iniciar serviços via wrappers (abre novas janelas)
$backendLauncher = Join-Path $Root 'start_backend.cmd'
$frontendLauncher = Join-Path $Root 'start_frontend.cmd'

Write-Host "Iniciando backend..."
Start-Process -FilePath $backendLauncher -WorkingDirectory $Root
Start-Sleep -Milliseconds 500
Write-Host "Iniciando frontend..."
Start-Process -FilePath $frontendLauncher -WorkingDirectory $Root

Write-Host "Logs: $LogDir"
Write-Host "Acompanhe em tempo real (backend):"
Write-Host "  Get-Content -Path '$LogDir\\backend.log' -Wait -Tail 50"
Write-Host "Acompanhe em tempo real (frontend):"
Write-Host "  Get-Content -Path '$LogDir\\frontend.log' -Wait -Tail 50"
