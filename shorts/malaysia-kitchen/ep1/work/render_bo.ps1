# Render all frames of ep1 in 4 parallel chunks (Edge headless). Resumable.
Set-Location "C:\Meftahul Amin\shorts\malaysia-kitchen\ep1"
$env:WEB = "$PWD\web-bo"; $env:RESUME = "1"
$N = 7136; $parts = 4; $step = [math]::Ceiling($N / $parts)
$jobs = @()
for ($i = 0; $i -lt $parts; $i++) {
  $a = $i * $step; $b = [math]::Min($N - 1, ($i + 1) * $step - 1)
  $jobs += Start-Process -FilePath node -ArgumentList "..\tools\render.mjs", "frames-bo", "$a-$b" -NoNewWindow -PassThru -RedirectStandardOutput "work\renderbo$i.txt" -RedirectStandardError "work\renderbo$i.err"
}
$jobs | Wait-Process
(Get-ChildItem frames-bo -Filter *.jpg).Count

