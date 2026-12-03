param(
  [int]$Port = 3000,
  [switch]$Lan,
  [switch]$Rebuild
)

$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $PSScriptRoot
$dataDir = Join-Path $projectRoot "data"
$logDir = Join-Path $dataDir "logs"
$pidPath = Join-Path $dataDir "server.pid"
$infoPath = Join-Path $dataDir "server-info.json"
$stdoutPath = Join-Path $logDir "server.log"
$stderrPath = Join-Path $logDir "server-error.log"
$workerPidPath = Join-Path $dataDir "availability-worker.pid"
. (Join-Path $PSScriptRoot "background-processes.ps1")

New-Item -ItemType Directory -Force -Path $logDir | Out-Null
Set-Location $projectRoot

function Start-AvailabilityWorker {
  $worker = Get-NavProcess $workerPidPath $projectRoot 'availability-worker.ts'
  if ($worker) { return }
  $workerPath = Join-Path $PSScriptRoot "availability-worker.ts"
  $node = (Get-Command node.exe -ErrorAction Stop).Source
  $workerProcess = Start-Process -FilePath $node -ArgumentList @('--import', 'tsx', ('"' + $workerPath + '"')) `
    -WorkingDirectory $projectRoot -WindowStyle Hidden -PassThru `
    -RedirectStandardOutput (Join-Path $logDir "availability-worker.log") `
    -RedirectStandardError (Join-Path $logDir "availability-worker-error.log")
  Set-Content -LiteralPath $workerPidPath -Value $workerProcess.Id -Encoding ASCII
  Start-Sleep -Seconds 1
  if ($workerProcess.HasExited) {
    Remove-Item -LiteralPath $workerPidPath -Force
    throw "Availability worker stopped during startup. See data/logs/availability-worker-error.log."
  }
  Write-Host "Availability worker started. PID: $($workerProcess.Id)" -ForegroundColor Green
}

$savedProcess = Get-NavProcess $pidPath $projectRoot 'next*start'
if ($savedProcess) {
  Write-Host "The navigation site is already running. PID: $($savedProcess.ProcessId)" -ForegroundColor Green
  Start-AvailabilityWorker
  exit 0
}
Remove-Item -LiteralPath $pidPath -Force -ErrorAction SilentlyContinue

$occupied = Get-NetTCPConnection -State Listen -LocalPort $Port -ErrorAction SilentlyContinue | Select-Object -First 1
if ($occupied) {
  throw "Port $Port is already in use by process $($occupied.OwningProcess)."
}

if (-not (Test-Path -LiteralPath (Join-Path $projectRoot "node_modules"))) {
  Write-Host "Installing dependencies..." -ForegroundColor Cyan
  npm install
  if ($LASTEXITCODE -ne 0) { throw "npm install failed." }
}

npm run db:init
if ($LASTEXITCODE -ne 0) { throw "Database initialization failed." }

$buildId = Join-Path $projectRoot ".next\BUILD_ID"
if ($Rebuild -or -not (Test-Path -LiteralPath $buildId)) {
  Write-Host "Creating a production build..." -ForegroundColor Cyan
  npm run build
  if ($LASTEXITCODE -ne 0) { throw "Production build failed." }
}

$nodePath = (Get-Command node.exe -ErrorAction Stop).Source
$nextPath = Join-Path $projectRoot "node_modules\next\dist\bin\next"
$listenAddress = if ($Lan) { "0.0.0.0" } else { "127.0.0.1" }
$env:LOCAL_HTTP = "1"

$process = Start-Process -FilePath $nodePath `
  -ArgumentList @(('"' + $nextPath + '"'), "start", "-H", $listenAddress, "-p", [string]$Port) `
  -WorkingDirectory $projectRoot `
  -WindowStyle Hidden `
  -RedirectStandardOutput $stdoutPath `
  -RedirectStandardError $stderrPath `
  -PassThru

Set-Content -LiteralPath $pidPath -Value $process.Id -Encoding ASCII
@{
  pid = $process.Id
  port = $Port
  lan = [bool]$Lan
  startedAt = (Get-Date).ToString("o")
} | ConvertTo-Json | Set-Content -LiteralPath $infoPath -Encoding UTF8

Start-Sleep -Seconds 1
if ($process.HasExited) {
  Remove-Item -LiteralPath $pidPath -Force -ErrorAction SilentlyContinue
  $errorTail = if (Test-Path -LiteralPath $stderrPath) { Get-Content -LiteralPath $stderrPath -Tail 20 | Out-String } else { "" }
  throw "The background server stopped during startup. $errorTail"
}

Write-Host "Background server started. PID: $($process.Id)" -ForegroundColor Green
Start-AvailabilityWorker
Write-Host "Local URL: http://127.0.0.1:$Port" -ForegroundColor Green
if ($Lan) {
  Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
    Where-Object { $_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.254.*" } |
    Select-Object -ExpandProperty IPAddress -Unique |
    ForEach-Object { Write-Host "LAN URL: http://${_}:$Port" -ForegroundColor Green }
}
Write-Host "Logs: $logDir" -ForegroundColor DarkGray
