# Amin's Hub production system: one-time setup on a new PC.
# Run from the repo root (ideally cloned to C:\Meftahul Amin so memory paths match):
#   powershell -ExecutionPolicy Bypass -File .\setup.ps1
$ErrorActionPreference = 'Stop'
$Root = $PSScriptRoot
Write-Host "== Amin's Hub setup in $Root" -ForegroundColor Cyan
if ($Root -ne 'C:\Meftahul Amin') {
  Write-Warning "Repo is not at C:\Meftahul Amin. Memory and docs use that path; cloning there is strongly recommended."
}

# 1. Tools check
$missing = @()
foreach ($t in 'git','python','node','ffmpeg') { if (-not (Get-Command $t -ErrorAction SilentlyContinue)) { $missing += $t } }
if ($missing.Count) {
  Write-Warning ("Missing: " + ($missing -join ', '))
  Write-Host "Install with winget (then re-run this script):"
  if ($missing -contains 'python') { Write-Host "  winget install Python.Python.3.12" }
  if ($missing -contains 'node')   { Write-Host "  winget install OpenJS.NodeJS.LTS" }
  if ($missing -contains 'ffmpeg') { Write-Host "  winget install Gyan.FFmpeg" }
  if ($missing -contains 'git')    { Write-Host "  winget install Git.Git" }
  exit 1
}
if (-not (Test-Path "$env:ProgramFiles (x86)\Microsoft\Edge\Application\msedge.exe") -and -not (Test-Path "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe")) {
  Write-Warning "Microsoft Edge not found: the Bangla typesetter needs it (Playwright channel msedge)."
}

# 2. Python + Node packages
python -m pip install --quiet --upgrade numpy pillow fonttools
Push-Location "$Root\cine\cinekit"; npm install --silent; Pop-Location
Write-Host "Python and cinekit packages ready. (Each shorts/* project with a package.json: run 'npm install' inside it when you work on it.)"

# 3. Claude skills + memory -> this PC's ~/.claude
$claude = Join-Path $env:USERPROFILE '.claude'
$skillsDst = Join-Path $claude 'skills'
New-Item -ItemType Directory -Force $skillsDst | Out-Null
Copy-Item "$Root\claude-system\skills\*" $skillsDst -Recurse -Force
$mangled = ($Root -replace '[:\\/ ]', '-')
$memDst = Join-Path $claude "projects\$mangled\memory"
New-Item -ItemType Directory -Force $memDst | Out-Null
Copy-Item "$Root\claude-system\memory\*" $memDst -Recurse -Force
Write-Host "Skills -> $skillsDst"
Write-Host "Memory -> $memDst"

# 4. Lipighor font (EULA forbids redistributing it, so it is not in the repo)
$fontDir = "$Root\fonts\LiAdorNoirrit"
if (-not (Test-Path "$fontDir\Li Ador Noirrit Bold.ttf")) {
  Write-Host "Downloading Li Ador Noirrit from lipighor.com (free; by continuing you accept Lipighor's EULA: no redistribution)..."
  $zip = Join-Path $env:TEMP 'LiAdorNoirrit.zip'; $tmp = Join-Path $env:TEMP 'LiAdorNoirrit_x'
  Invoke-WebRequest 'https://lipighor.com/ccount/click.php?id=c1325' -OutFile $zip -Headers @{ Referer = 'https://lipighor.com/AdorNoirrit.html' } -UserAgent 'Mozilla/5.0'
  Expand-Archive $zip $tmp -Force
  Copy-Item "$tmp\Unicode\*.ttf" $fontDir -Force
  Remove-Item $zip, $tmp -Recurse -Force
}
foreach ($w in 'Regular','SemiBold','Bold') { Copy-Item "$fontDir\Li Ador Noirrit $w.ttf" "$Root\cine\cinekit\LiAdorNoirrit-$w.ttf" -Force }
Write-Host "Li Ador Noirrit installed into cinekit."

Write-Host "`nDone. Open Claude Code in $Root and say what to make." -ForegroundColor Green
Write-Host "Connectors (Google Sheets/Drive, vidIQ, Chrome extension) and plugins come from your Claude account; sign in to Claude on this PC."
