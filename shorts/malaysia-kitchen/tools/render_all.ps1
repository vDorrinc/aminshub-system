# Render all frames of ep1 in 4 parallel chunks (Edge headless). Resumable.
Set-Location "C:\Meftahul Amin\shorts\malaysia-kitchen\ep1"
$env:WEB = "$PWD\web"; $env:RESUME = "1"
$N = 7136; $parts = 4; $step = [math]::Ceiling($N / $parts)
$jobs = @()
for ($i = 0; $i -lt $parts; $i++) {
  $a = $i * $step; $b = [math]::Min($N - 1, ($i + 1) * $step - 1)
  $jobs += Start-Process -FilePath node -ArgumentList "..\tools\render.mjs", "frames", "$a-$b" -NoNewWindow -PassThru -RedirectStandardOutput "work\render$i.txt" -RedirectStandardError "work\render$i.err"
}
$jobs | Wait-Process
(Get-ChildItem frames -Filter *.jpg).Count

