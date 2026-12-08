param(
  [switch]$Uninstall
)

$ErrorActionPreference = 'Stop'
$Repo = $PSScriptRoot

function Fail($msg) { Write-Host "claude-glow: $msg" -ForegroundColor Red; exit 1 }

function Find-Claude {
  if ($env:CLAUDE_EXE) {
    if (Test-Path $env:CLAUDE_EXE) { return $env:CLAUDE_EXE }
    Fail "CLAUDE_EXE is set to '$env:CLAUDE_EXE', but no file is there."
  }
  $onPath = Get-Command claude -ErrorAction SilentlyContinue
  if ($onPath) { return $onPath.Source }
  # The Claude desktop app bundles the CLI here; take the newest copy.
  $bundled = Get-ChildItem "$env:LOCALAPPDATA\Claude-Data\*\claude-code\*\*\claude.exe" -ErrorAction SilentlyContinue |
    Sort-Object LastWriteTime -Descending | Select-Object -First 1
  if ($bundled) { return $bundled.FullName }
  Fail "Claude Code's 'claude' command wasn't found. Install Claude Code (https://claude.com/claude-code), or set CLAUDE_EXE to the full path of claude.exe."
}

$claude = Find-Claude
# Native stderr would stop the script under ErrorActionPreference=Stop in Windows PowerShell; these calls may write to it.
function Invoke-Quiet { $ErrorActionPreference = 'Continue'; & $claude @args 2>&1 | Out-String }

if ($Uninstall) {
  $installed = Invoke-Quiet plugin list
  $plugin = 'themes@claude-glow'
  if ($installed -match [regex]::Escape($plugin)) {
    & $claude plugin uninstall $plugin
    if ($LASTEXITCODE) { Fail 'themes uninstall failed (see above).' }
  }
  Invoke-Quiet plugin marketplace remove claude-glow | Out-Null
  Write-Host 'The themes plugin is removed. Start a new Claude Code session.'
  exit 0
}

& $claude plugin install themes --marketplace $Repo
if ($LASTEXITCODE) { Fail 'themes install failed (see above).' }

Write-Host 'The themes plugin is installed. Start a new Claude Code session.'
Write-Host "Plugin files are read from $Repo, so keep this folder where it is."
Write-Host 'After editing a plugin, start a new session to load the change.'
