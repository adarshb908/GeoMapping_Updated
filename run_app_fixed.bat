@echo off
echo ===================================================
echo   Starting Sustainable Project App (Fixed Path)
echo ===================================================

echo [1/2] Launching Backend (Spring Boot)...
start "Sustainable Backend" cmd /k "cd backend && "C:\Program Files\JetBrains\IntelliJ IDEA Community Edition 2022.3.3\plugins\maven\lib\maven3\bin\mvn.cmd" clean spring-boot:run"

echo [2/2] Launching Frontend (Angular)...
echo Note: This might take a moment to compile.
start "Sustainable Frontend" cmd /k "cd frontend && npm start"

echo.
echo ===================================================
echo   Servers are starting in separate windows.
echo   
echo   Frontend: http://localhost:4200
echo   Backend:  http://localhost:8988
echo   
echo   Admin Creds: admin / admin123
echo ===================================================
pause
