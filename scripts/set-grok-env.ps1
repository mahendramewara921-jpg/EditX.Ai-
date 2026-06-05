# Run this in the project root to save your Grok key locally (not committed).
Write-Host "This script will create .env.local in the current folder." -ForegroundColor Yellow
$GrokUrl = Read-Host -Prompt "GROK_API_URL (press Enter to use default: https://api.grok.ai/v1/generate)"
if ([string]::IsNullOrWhiteSpace($GrokUrl)) { $GrokUrl = "https://api.grok.ai/v1/generate" }

$secure = Read-Host -AsSecureString -Prompt "Enter GROK_API_KEY (input hidden)"
if (-not $secure) { Write-Host "No key provided, aborting." -ForegroundColor Red; exit 1 }

# Convert SecureString to plain text for the .env.local file
$ptr = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try {
    $plain = [System.Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
} finally {
    [System.Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
}

$envPath = Join-Path (Get-Location) ".env.local"
$content = @()
$content += "# Local environment variables - do NOT commit this file"
$content += "GROK_API_KEY=$plain"
$content += "GROK_API_URL=$GrokUrl"

Set-Content -Path $envPath -Value ($content -join "`n") -Encoding UTF8
Write-Host ".env.local created at $envPath. Restart your dev server." -ForegroundColor Green
