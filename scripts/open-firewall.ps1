# Run PowerShell as Administrator: npm run firewall
$ruleName = "EditX AI Dev"
$port = 3000

$existing = Get-NetFirewallRule -DisplayName $ruleName -ErrorAction SilentlyContinue
if ($existing) {
  Write-Host "Firewall rule already exists: $ruleName"
} else {
  New-NetFirewallRule -DisplayName $ruleName -Direction Inbound -Protocol TCP -LocalPort $port -Action Allow | Out-Null
  Write-Host "Added firewall rule: allow TCP port $port"
}

Write-Host "Done. Now open the URL shown by npm run dev on your phone."
