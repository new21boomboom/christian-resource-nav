param(
  [switch]$StopServer
)

$ErrorActionPreference = "Stop"
$shortcutPath = Join-Path ([Environment]::GetFolderPath("Startup")) "ChristianResourceNav.lnk"
if (Test-Path -LiteralPath $shortcutPath) {
  Remove-Item -LiteralPath $shortcutPath -Force
  Write-Host "Auto-start shortcut removed." -ForegroundColor Green
} else {
  Write-Host "Auto-start was not installed." -ForegroundColor Yellow
}

if ($StopServer) {
  & (Join-Path $PSScriptRoot "stop-background.ps1")
}
