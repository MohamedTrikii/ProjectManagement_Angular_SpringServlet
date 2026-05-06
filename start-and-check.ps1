param(
    [int]$TimeoutSec = 120
)

$ErrorActionPreference = "Stop"

function Stop-PortListeners {
    param([int]$Port)

    $pids = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue |
        Select-Object -ExpandProperty OwningProcess -Unique

    foreach ($procId in $pids) {
        Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
    }
}

function Wait-PortOpen {
    param(
        [int]$Port,
        [int]$TimeoutSec
    )

    $start = Get-Date
    while (((Get-Date) - $start).TotalSeconds -lt $TimeoutSec) {
        $ok = Test-NetConnection -ComputerName "localhost" -Port $Port -WarningAction SilentlyContinue
        if ($ok.TcpTestSucceeded) {
            return $true
        }
        Start-Sleep -Seconds 2
    }

    return $false
}

$root = $PSScriptRoot
$backendDir = Join-Path $root "backend"
$frontendDir = Join-Path $root "frontend"

Write-Host "[1/5] Nettoyage des ports 8081 et 4200..."
Stop-PortListeners -Port 8081
Stop-PortListeners -Port 4200

Write-Host "[2/5] Demarrage backend (Jetty 8081)..."
Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location '$backendDir'; .\\mvnw.cmd -q -DskipTests jetty:run"
) | Out-Null

Write-Host "[3/5] Demarrage frontend Angular (4200)..."
Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-Command",
    "Set-Location '$frontendDir'; npm start"
) | Out-Null

Write-Host "[4/5] Attente services..."
if (-not (Wait-PortOpen -Port 8081 -TimeoutSec $TimeoutSec)) {
    throw "Backend indisponible sur le port 8081 apres $TimeoutSec secondes."
}
if (-not (Wait-PortOpen -Port 4200 -TimeoutSec $TimeoutSec)) {
    throw "Frontend indisponible sur le port 4200 apres $TimeoutSec secondes."
}

Write-Host "[5/5] Verification login + APIs de donnees..."
$body = @{ username = "admin"; password = "admin" } | ConvertTo-Json
$login = Invoke-WebRequest -UseBasicParsing -Uri "http://localhost:4200/api/auth/login" -Method Post -ContentType "application/json" -Body $body
if ($login.StatusCode -ne 200) {
    throw "Login KO, statut: $($login.StatusCode)"
}

$loginObj = $login.Content | ConvertFrom-Json
$token = $loginObj.token
if (-not $token) {
    throw "Token absent dans la reponse login."
}

$headers = @{ Authorization = "Bearer $token" }
$endpoints = @("users", "projects", "affectations", "categories")
foreach ($ep in $endpoints) {
    $r = Invoke-WebRequest -UseBasicParsing -Uri ("http://localhost:4200/api/" + $ep) -Method Get -Headers $headers
    if ($r.StatusCode -ne 200) {
        throw "Endpoint /api/$ep KO, statut: $($r.StatusCode)"
    }
    Write-Host ("API /api/" + $ep + " OK (" + $r.StatusCode + ")")
}

Write-Host "Termine: stack demarree et verifiee avec succes."
