$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
$env:MODEL_URL = 'http://127.0.0.1:8000'
$env:NITRO_HOST = '127.0.0.1'
$env:NITRO_PORT = '3000'
if (!(Test-Path .output/server/index.mjs)) { throw 'Run npm run build first.' }
$api = Start-Process .venv/Scripts/python.exe -ArgumentList '-m uvicorn backend.main:app --host 127.0.0.1 --port 8000' -WindowStyle Hidden -PassThru -RedirectStandardError ai.log
try {
  foreach ($attempt in 1..60) {
    if ($api.HasExited) { throw 'AI startup failed. See ai.log.' }
    try { if ((Invoke-RestMethod "$env:MODEL_URL/health" -TimeoutSec 2).ready) { break } } catch {}
    Start-Sleep -Seconds 1
  }
  if (!(Invoke-RestMethod "$env:MODEL_URL/health").ready) { throw 'Model unavailable' }
  node .output/server/index.mjs
} finally {
  if (!$api.HasExited) { Stop-Process -Id $api.Id }
}
