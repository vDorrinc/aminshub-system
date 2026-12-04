# Keep this PC and GitHub in step.
#   .\sync.ps1          pull latest, refresh skills+memory snapshot from ~/.claude, commit, push
#   .\sync.ps1 -Pull    only pull and restore skills+memory into ~/.claude (start of a session on another PC)
param([switch]$Pull, [string]$Message = "sync: $(Get-Date -Format 'yyyy-MM-dd HH:mm') from $env:COMPUTERNAME")
$ErrorActionPreference = 'Stop'
$Root = $PSScriptRoot; Set-Location $Root
$claude = Join-Path $env:USERPROFILE '.claude'
$mangled = ($Root -replace '[:\\/ ]', '-')
$memLive = Join-Path $claude "projects\$mangled\memory"
$skillsLive = Join-Path $claude 'skills'

git pull --rebase --autostash
if ($LASTEXITCODE) { throw "git pull failed: resolve, then re-run." }

if ($Pull) {
  New-Item -ItemType Directory -Force $memLive, $skillsLive | Out-Null
  Copy-Item "$Root\claude-system\memory\*" $memLive -Recurse -Force
  Copy-Item "$Root\claude-system\skills\*" $skillsLive -Recurse -Force
  Write-Host "Pulled; skills and memory restored into $claude"
  exit 0
}

# snapshot live skills + memory into the repo (mirror: deletions carry over too)
foreach ($pair in @(@($memLive, "$Root\claude-system\memory"), @($skillsLive, "$Root\claude-system\skills"))) {
  if (Test-Path $pair[0]) { robocopy $pair[0] $pair[1] /MIR /NFL /NDL /NJH /NJS /NP | Out-Null }
}
git add -A
git diff --cached --quiet
if ($LASTEXITCODE -eq 0) { Write-Host "Nothing new to sync."; exit 0 }
git commit -q -m $Message
git push
Write-Host "Synced to GitHub."
