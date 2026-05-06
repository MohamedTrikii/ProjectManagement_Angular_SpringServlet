param(
    [string]$FrontendBase = "http://localhost:4200",
    [string]$BackendBase = "http://localhost:8081",
    [switch]$DoRegisterTest
)

$ErrorActionPreference = "Stop"

function Write-Section {
    param([string]$Title)
    Write-Host ""
    Write-Host "=== $Title ===" -ForegroundColor Cyan
}

function Invoke-Http {
    param(
        [string]$Method,
        [string]$Url,
        [hashtable]$Headers,
        [string]$Body
    )

    try {
        $params = @{
            Uri = $Url
            Method = $Method
            ErrorAction = "Stop"
            UseBasicParsing = $true
        }

        if ($Headers) { $params.Headers = $Headers }
        if ($Body) {
            $params.Body = $Body
            if (-not $params.Headers) { $params.Headers = @{} }
            if (-not $params.Headers.ContainsKey("Content-Type")) {
                $params.Headers["Content-Type"] = "application/json"
            }
        }

        $res = Invoke-WebRequest @params
        return [pscustomobject]@{
            Ok = $true
            StatusCode = [int]$res.StatusCode
            StatusDescription = $res.StatusDescription
            Body = $res.Content
            Headers = $res.Headers
            ErrorMessage = $null
        }
    }
    catch {
        $statusCode = $null
        $statusDescription = $null
        $body = $null

        if ($_.Exception.Response) {
            try { $statusCode = [int]$_.Exception.Response.StatusCode.value__ } catch {}
            try { $statusDescription = $_.Exception.Response.StatusDescription } catch {}
            try {
                $stream = $_.Exception.Response.GetResponseStream()
                if ($stream) {
                    $reader = New-Object System.IO.StreamReader($stream)
                    $body = $reader.ReadToEnd()
                    $reader.Close()
                }
            }
            catch {}
        }

        return [pscustomobject]@{
            Ok = $false
            StatusCode = $statusCode
            StatusDescription = $statusDescription
            Body = $body
            Headers = $null
            ErrorMessage = $_.Exception.Message
        }
    }
}

function Show-Result {
    param(
        [string]$Label,
        [object]$Result
    )

    if ($Result.Ok) {
        Write-Host "[OK] $Label -> $($Result.StatusCode) $($Result.StatusDescription)" -ForegroundColor Green
    }
    else {
        $status = if ($null -ne $Result.StatusCode) { "$($Result.StatusCode) $($Result.StatusDescription)" } else { "Network/NoResponse" }
        Write-Host "[KO] $Label -> $status" -ForegroundColor Red
        if ($Result.ErrorMessage) {
            Write-Host "      Error: $($Result.ErrorMessage)" -ForegroundColor DarkRed
        }
    }

    if ($Result.Body) {
        $preview = $Result.Body
        if ($preview.Length -gt 240) { $preview = $preview.Substring(0, 240) + "..." }
        Write-Host "      Body: $preview"
    }
}

Write-Host "Stack diagnostic" -ForegroundColor Yellow
Write-Host "Frontend: $FrontendBase"
Write-Host "Backend : $BackendBase"

Write-Section "TCP checks"
$tcp4200 = Test-NetConnection -ComputerName "localhost" -Port 4200 -WarningAction SilentlyContinue
$tcp8081 = Test-NetConnection -ComputerName "localhost" -Port 8081 -WarningAction SilentlyContinue
Write-Host "Port 4200 open: $($tcp4200.TcpTestSucceeded)"
Write-Host "Port 8081 open: $($tcp8081.TcpTestSucceeded)"

Write-Section "Frontend direct"
$fRoot = Invoke-Http -Method "GET" -Url "$FrontendBase/" -Headers $null -Body $null
Show-Result -Label "GET $FrontendBase/" -Result $fRoot

Write-Section "Backend direct"
$bLoginGet = Invoke-Http -Method "GET" -Url "$BackendBase/api/auth/login" -Headers $null -Body $null
Show-Result -Label "GET $BackendBase/api/auth/login" -Result $bLoginGet

$optHeaders = @{
    "Origin" = $FrontendBase
    "Access-Control-Request-Method" = "POST"
    "Access-Control-Request-Headers" = "content-type"
}
$bRegisterOptions = Invoke-Http -Method "OPTIONS" -Url "$BackendBase/api/auth/register" -Headers $optHeaders -Body $null
Show-Result -Label "OPTIONS $BackendBase/api/auth/register" -Result $bRegisterOptions
if ($bRegisterOptions.Headers) {
    $allowOrigin = $bRegisterOptions.Headers["Access-Control-Allow-Origin"]
    Write-Host "      Access-Control-Allow-Origin: $allowOrigin"
}

Write-Section "Proxy via frontend"
$pLoginGet = Invoke-Http -Method "GET" -Url "$FrontendBase/api/auth/login" -Headers $null -Body $null
Show-Result -Label "GET $FrontendBase/api/auth/login" -Result $pLoginGet

$pRegisterOptions = Invoke-Http -Method "OPTIONS" -Url "$FrontendBase/api/auth/register" -Headers $optHeaders -Body $null
Show-Result -Label "OPTIONS $FrontendBase/api/auth/register" -Result $pRegisterOptions

if ($DoRegisterTest) {
    Write-Section "Register test"
    $ts = Get-Date -Format "yyyyMMddHHmmss"
    $payload = @{ name = "Diag User"; email = "diag.$ts@lab.com"; password = "diag123" } | ConvertTo-Json -Compress

    $pRegisterPost = Invoke-Http -Method "POST" -Url "$FrontendBase/api/auth/register" -Headers @{ "Origin" = $FrontendBase; "Content-Type" = "application/json" } -Body $payload
    Show-Result -Label "POST $FrontendBase/api/auth/register" -Result $pRegisterPost

    if ($pRegisterPost.Ok -and $pRegisterPost.StatusCode -eq 201) {
        Write-Host "Register test PASSED." -ForegroundColor Green
    }
    else {
        Write-Host "Register test FAILED." -ForegroundColor Red
    }
}
else {
    Write-Host ""
    Write-Host "Register POST skipped. Use -DoRegisterTest to execute it." -ForegroundColor DarkYellow
}

Write-Host ""
Write-Host "Done." -ForegroundColor Yellow
