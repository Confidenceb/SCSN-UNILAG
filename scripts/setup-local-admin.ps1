$ErrorActionPreference = "Stop"

function Read-PlainPassword([Security.SecureString] $securePassword) {
    $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
    try { return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) }
    finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
}

$statusOutput = & npx supabase status --output json 2>$null
if ($LASTEXITCODE -ne 0 -or -not $statusOutput) {
    throw "Local Supabase is not running. Run `npx supabase start` first."
}
$status = $statusOutput | ConvertFrom-Json
$apiUrl = $status.API_URL
$publishableKey = $status.PUBLISHABLE_KEY
if (-not $apiUrl -or -not $publishableKey) {
    throw "Could not retrieve the local API URL or publishable key."
}

$email = (Read-Host "Department admin email").Trim()
$securePassword = Read-Host "Temporary admin password (hidden)" -AsSecureString
$password = Read-PlainPassword $securePassword
if (-not $email -or -not $password) {
    throw "Email and password are required."
}

try {
    $body = @{ email = $email; password = $password } | ConvertTo-Json
    $headers = @{ apikey = $publishableKey; Authorization = "Bearer $publishableKey" }
    Invoke-RestMethod -Method Post -Uri "$apiUrl/auth/v1/signup" -Headers $headers -ContentType "application/json" -Body $body | Out-Null

    $dbContainer = docker ps --format '{{.Names}}' | Where-Object { $_ -like 'supabase_db_*' } | Select-Object -First 1
    if (-not $dbContainer) {
        throw "The local Supabase database container is not running. Run `npx supabase start` first."
    }

    $sqlEmail = $email.Replace("'", "''")
    $sql = "INSERT INTO public.profiles (id, display_name) SELECT id, 'SCSN Administrator' FROM auth.users WHERE email = '$sqlEmail' ON CONFLICT (id) DO UPDATE SET display_name = EXCLUDED.display_name; INSERT INTO public.profile_admin_roles (profile_id, role_id) SELECT u.id, r.id FROM auth.users u CROSS JOIN public.admin_roles r WHERE u.email = '$sqlEmail' AND r.role_key = 'super_admin' ON CONFLICT (profile_id, role_id) DO NOTHING;"

    docker exec $dbContainer psql -U postgres -d postgres -v ON_ERROR_STOP=1 -c $sql
    Write-Host "Local admin account configured. Sign in at http://localhost:5174/admin/login"
}
finally {
    $password = $null
    $securePassword = $null
}
