$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $PSScriptRoot
. (Join-Path $PSScriptRoot "background-processes.ps1")

$processes = @(
  @{ File = 'availability-worker.pid'; Signature = 'availability-worker.ts'; Name = 'Availability worker' },
  @{ File = 'server.pid'; Signature = 'next*start'; Name = 'Web server' }
)
foreach ($entry in $processes) {
  $pidPath = Join-Path $projectRoot ('data/' + $entry.File)
  $processInfo = Get-NavProcess $pidPath $projectRoot $entry.Signature
  if ($processInfo) {
    Stop-Process -Id $processInfo.ProcessId -Force
    Write-Host "$($entry.Name) stopped." -ForegroundColor Green
  } else {
    Write-Host "$($entry.Name) was not running." -ForegroundColor Yellow
  }
  Remove-Item -LiteralPath $pidPath -Force -ErrorAction SilentlyContinue
}
Remove-Item -LiteralPath (Join-Path $projectRoot 'data/server-info.json') -Force -ErrorAction SilentlyContinue
