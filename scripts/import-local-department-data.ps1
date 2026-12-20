$ErrorActionPreference = "Stop"

$statusOutput = & npx supabase status --output json 2>$null
if ($LASTEXITCODE -ne 0 -or -not $statusOutput) {
    throw "Local Supabase is not running. Run `npx supabase start` first."
}

$statusText = $statusOutput -join "`n"
$start = $statusText.IndexOf('{')
$end = $statusText.LastIndexOf('}')
if ($start -lt 0 -or $end -le $start) {
    throw "Could not read local Supabase status."
}

$status = $statusText.Substring($start, $end - $start + 1) | ConvertFrom-Json
if (-not $status.API_URL -or -not $status.API_URL.StartsWith('http://127.0.0.1:')) {
    throw "Refusing to import: local Supabase API was not detected."
}
if (-not $status.SECRET_KEY) {
    throw "Local Supabase secret key was not returned."
}

$env:SUPABASE_LOCAL_SECRET_KEY = [string]$status.SECRET_KEY
try {
    & node scripts/import-local-department-data.mjs
}
finally {
    Remove-Item Env:SUPABASE_LOCAL_SECRET_KEY -ErrorAction SilentlyContinue
}
