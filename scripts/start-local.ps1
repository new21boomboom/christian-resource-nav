param(
  [int]$Port = 3000,
  [switch]$Production
)

$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $projectRoot

if (-not (Test-Path -LiteralPath (Join-Path $projectRoot "node_modules"))) {
  Write-Host "Installing dependencies..." -ForegroundColor Cyan
  npm install
}

npm run db:init
$env:LOCAL_HTTP = "1"

Write-Host "Local URL: http://127.0.0.1:$Port" -ForegroundColor Green
if ($Production) {
  npm run build
  npm run start -- -H 127.0.0.1 -p $Port
} else {
  npm run dev -- -H 127.0.0.1 -p $Port
}
