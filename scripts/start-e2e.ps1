$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $PSScriptRoot
$e2eData = Join-Path $projectRoot "data\e2e"
$resolvedRoot = [System.IO.Path]::GetFullPath((Join-Path $projectRoot "data"))
$resolvedTarget = [System.IO.Path]::GetFullPath($e2eData)
if (-not $resolvedTarget.StartsWith($resolvedRoot, [System.StringComparison]::OrdinalIgnoreCase)) {
  throw "The E2E data path escaped the project data directory."
}
if (Test-Path -LiteralPath $e2eData) {
  Remove-Item -LiteralPath $e2eData -Recurse -Force
}
New-Item -ItemType Directory -Force -Path $e2eData | Out-Null
$env:DATA_DIR = $e2eData
$env:DATABASE_PATH = Join-Path $e2eData "navigation.db"
$env:LOCAL_HTTP = "1"
Set-Location $projectRoot
npm run db:init
npm run dev -- -H 127.0.0.1 -p 3127
