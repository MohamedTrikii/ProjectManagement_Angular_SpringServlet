@echo off
setlocal enabledelayedexpansion
chcp 65001 >nul

REM Script de demarrage complet

set SCRIPT_DIR=%~dp0

echo.
echo Demarrage de l'application complete
echo ====================================
echo.

REM 1. Verifier MySQL
echo [1/4] Verification de MySQL...
tasklist | find /i "mysqld.exe" >nul
if %ERRORLEVEL% EQU 0 (
    echo    MySQL est deja en cours d'execution
) else (
    echo    MySQL n'est pas lance (optionnel, demarrez XAMPP si besoin)
)

REM 2. Demarrer le backend Jetty
echo.
echo [2/4] Demarrage du backend Jetty (port 8081)...
REM Liberer le port 8081 si deja utilise
for /f "tokens=5" %%p in ('netstat -ano 2^>nul ^| findstr ":8081 " ^| findstr "LISTENING"') do (
    taskkill /PID %%p /F >nul 2>&1
)
cd /d "%SCRIPT_DIR%backend"
if exist mvnw.cmd (
    echo    Lancement de Jetty...
    start "Jetty Backend" cmd /k "title Jetty - port 8081 && chcp 65001 >nul && .\mvnw.cmd clean jetty:run -DskipTests"
    powershell -NoProfile -ExecutionPolicy Bypass -Command "$ok=$false; 1..45 | ForEach-Object { try { $res=Invoke-WebRequest -Uri 'http://localhost:8081/api/auth/login' -Method Get -UseBasicParsing -TimeoutSec 3; if($res.StatusCode -eq 405){$ok=$true;break} } catch { if($_.Exception.Message -match '405'){ $ok=$true; break } }; Start-Sleep -Milliseconds 700 }; if($ok){ exit 0 } else { exit 1 }"
    if errorlevel 1 (
        echo    ATTENTION: Backend non joignable sur 8081 apres demarrage.
        echo    Ouvrez la fenetre "Jetty Backend" pour voir l'erreur.
        echo    Arret du script pour eviter les erreurs proxy Angular ^(ECONNREFUSED^).
        pause
        exit /b 1
    ) else (
        echo    Backend actif sur http://localhost:8081/
        echo    Verification du login API ^(POST /api/auth/login^)...
        powershell -NoProfile -ExecutionPolicy Bypass -Command "$payload = @{ username='admin'; password='admin' } | ConvertTo-Json; try { $res = Invoke-RestMethod -Uri 'http://localhost:8081/api/auth/login' -Method Post -ContentType 'application/json' -Body $payload -TimeoutSec 6; if($null -ne $res.token -and $res.token.Length -gt 0){ exit 0 } else { exit 1 } } catch { exit 1 }"
        if errorlevel 1 (
            echo    ATTENTION: Backend lance mais login API non valide.
            echo    Verifiez les logs Jetty ou les donnees seed de la base.
            pause
            exit /b 1
        ) else (
            echo    Login API valide ^(admin/admin^)
        )
    )
) else (
    echo    ERREUR: mvnw.cmd introuvable dans %CD%
    pause
    exit /b 1
)

REM 3. Demarrer le frontend Angular
echo.
echo [3/4] Demarrage du frontend Angular (port 4200)...
REM Liberer le port 4200 si deja utilise
for /f "tokens=5" %%p in ('netstat -ano 2^>nul ^| findstr ":4200 " ^| findstr "LISTENING"') do (
    taskkill /PID %%p /F >nul 2>&1
)
cd /d "%SCRIPT_DIR%frontend"
if exist package.json (
    echo    Lancement d'Angular...
    start "Angular Frontend" cmd /k "title Angular - port 4200 && chcp 65001 >nul && npm start"
    timeout /t 6 >nul
    echo    Angular en cours de demarrage ^(consultez la fenetre Angular^)
) else (
    echo    ERREUR: package.json introuvable dans %CD%
    pause
    exit /b 1
)

REM 4. Afficher les informations d'acces
echo.
echo [4/4] Services demarres!
echo.
echo ====================================
echo     INFORMATIONS D'ACCES
echo ====================================
echo Frontend  : http://localhost:4200/
echo Backend   : http://localhost:8081/
echo API       : http://localhost:8081/api/
echo MySQL     : localhost:3306 (XAMPP)
echo ====================================
echo.
echo Astuce: Attendez quelques secondes avant d'acceder a l'application.
echo.
pause