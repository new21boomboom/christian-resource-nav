$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $PSScriptRoot
$pidPath = Join-Path $projectRoot "data\server.pid"
$infoPath = Join-Path $projectRoot "data/server-info.json"
. (Join-Path $PSScriptRoot "background-processes.ps1")
$worker = Get-NavProcess (Join-Path $projectRoot "data/availability-worker.pid") $projectRoot 'availability-worker.ts'
if ($worker) { Write-Host "Availability worker: running (PID $($worker.ProcessId))" -ForegroundColor Green }
else { Write-Host "Availability worker: stopped" -ForegroundColor Yellow }

$processInfo = Get-NavProcess $pidPath $projectRoot 'next*start'
if (-not $processInfo) {
  Write-Host "Web server: stopped" -ForegroundColor Yellow
  exit 1
}
$savedPid = $processInfo.ProcessId

$serverInfo = if (Test-Path -LiteralPath $infoPath) { Get-Content -LiteralPath $infoPath -Raw | ConvertFrom-Json } else { $null }
$port = if ($serverInfo) { [int]$serverInfo.port } else { 3000 }
$healthy = $false
try {
  $response = Invoke-WebRequest -Uri "http://127.0.0.1:$port/api/v1/settings" -UseBasicParsing -TimeoutSec 4
  $healthy = $response.StatusCode -eq 200
} catch {}

Write-Host "Status: running" -ForegroundColor Green
Write-Host "PID: $savedPid"
Write-Host "URL: http://127.0.0.1:$port"
Write-Host "Health check: $(if ($healthy) { 'OK' } else { 'not responding' })"
