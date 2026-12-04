param(
  [string]$Destination = ""
)

$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $PSScriptRoot
$dataDir = Join-Path $projectRoot "data"
if (-not (Test-Path -LiteralPath $dataDir)) {
  throw "The data directory does not exist. Start the app once before creating a backup."
}

if ([string]::IsNullOrWhiteSpace($Destination)) {
  $stamp = Get-Date -Format "yyyyMMdd-HHmmss"
  $Destination = Join-Path $projectRoot "backups\$stamp"
}

$resolvedRoot = [System.IO.Path]::GetFullPath($projectRoot)
$resolvedDestination = [System.IO.Path]::GetFullPath($Destination)
if ($resolvedDestination -eq $resolvedRoot) {
  throw "The backup destination cannot be the project root."
}

New-Item -ItemType Directory -Force -Path $resolvedDestination | Out-Null
Copy-Item -LiteralPath $dataDir -Destination $resolvedDestination -Recurse -Force
Write-Host "Backup complete: $resolvedDestination" -ForegroundColor Green
Write-Host "For a fully consistent SQLite backup, stop the website before running this script." -ForegroundColor Yellow
