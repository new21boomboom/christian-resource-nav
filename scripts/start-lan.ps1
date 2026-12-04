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
$addresses = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
  Where-Object { $_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.254.*" } |
  Select-Object -ExpandProperty IPAddress -Unique

Write-Host "Local URL: http://127.0.0.1:$Port" -ForegroundColor Green
foreach ($address in $addresses) {
  Write-Host "LAN URL: http://${address}:$Port" -ForegroundColor Green
}
Write-Host "If a phone cannot connect, allow Node.js on private networks in Windows Firewall." -ForegroundColor Yellow

if ($Production) {
  npm run build
  npm run start -- -H 0.0.0.0 -p $Port
} else {
  npm run dev -- -H 0.0.0.0 -p $Port
}
