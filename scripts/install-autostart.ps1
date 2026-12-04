param(
  [int]$Port = 3000,
  [switch]$LocalOnly
)

$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent $PSScriptRoot
$startScript = Join-Path $PSScriptRoot "start-background.ps1"
$startupDir = [Environment]::GetFolderPath("Startup")
$shortcutPath = Join-Path $startupDir "ChristianResourceNav.lnk"
$powershellPath = "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe"
$lanArgument = if ($LocalOnly) { "" } else { " -Lan" }

$shell = New-Object -ComObject WScript.Shell
$shortcut = $shell.CreateShortcut($shortcutPath)
$shortcut.TargetPath = $powershellPath
$shortcut.Arguments = "-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$startScript`" -Port $Port$lanArgument"
$shortcut.WorkingDirectory = $projectRoot
$shortcut.Description = "Start Christian Resource Navigation in the background"
$shortcut.Save()

Write-Host "Auto-start installed for the current Windows user." -ForegroundColor Green
Write-Host "Shortcut: $shortcutPath" -ForegroundColor DarkGray

& $startScript -Port $Port -Lan:(!$LocalOnly) -Rebuild
