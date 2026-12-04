function Get-NavProcess {
  param([string]$PidFile, [string]$ProjectRoot, [string]$Signature)
  if (-not (Test-Path -LiteralPath $PidFile)) { return }
  $savedPid = 0
  if (-not [int]::TryParse((Get-Content -LiteralPath $PidFile -Raw).Trim(), [ref]$savedPid) -or $savedPid -le 0) { return }
  $processInfo = Get-CimInstance Win32_Process -Filter "ProcessId = $savedPid" -ErrorAction SilentlyContinue
  if ($processInfo -and $processInfo.Name -eq 'node.exe' -and
      $processInfo.CommandLine -like "*$([WildcardPattern]::Escape($ProjectRoot))*$Signature*") { return $processInfo }
}
