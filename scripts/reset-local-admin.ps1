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

$email = (Read-Host "Department admin email").Trim()
$newPassword = Read-Host "New temporary admin password (hidden)" -AsSecureString
$confirmPassword = Read-Host "Confirm temporary admin password (hidden)" -AsSecureString
$passwordOne = Read-PlainPassword $newPassword
$passwordTwo = Read-PlainPassword $confirmPassword

try {
    if ($passwordOne -ne $passwordTwo) {
        throw "The passwords do not match."
    }
    if (-not $email -or $passwordOne.Length -lt 8) {
        throw "Enter the admin email and use a password of at least 8 characters."
    }

    $dbContainer = docker ps --format '{{.Names}}' | Where-Object { $_ -like 'supabase_db_*' } | Select-Object -First 1
    if (-not $dbContainer) {
        throw "The local Supabase database container is not running."
    }

    $escapedEmail = $email.Replace("'", "''")
    $escapedPassword = $passwordOne.Replace("'", "''")
    $sql = "UPDATE auth.users SET encrypted_password = crypt('$escapedPassword', gen_salt('bf')), email_confirmed_at = COALESCE(email_confirmed_at, now()), updated_at = now() WHERE email = '$escapedEmail'; INSERT INTO public.profiles (id, display_name) SELECT id, 'SCSN Administrator' FROM auth.users WHERE email = '$escapedEmail' ON CONFLICT (id) DO UPDATE SET display_name = EXCLUDED.display_name; INSERT INTO public.profile_admin_roles (profile_id, role_id) SELECT u.id, r.id FROM auth.users u CROSS JOIN public.admin_roles r WHERE u.email = '$escapedEmail' AND r.role_key = 'super_admin' ON CONFLICT (profile_id, role_id) DO NOTHING;"

    docker exec $dbContainer psql -U postgres -d postgres -v ON_ERROR_STOP=1 -c $sql
    Write-Host "Local admin password reset. Sign in at http://localhost:5174/admin/login"
}
finally {
    $passwordOne = $null
    $passwordTwo = $null
    $newPassword = $null
    $confirmPassword = $null
}
