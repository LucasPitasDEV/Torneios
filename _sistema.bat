@echo off
title Sistema de Torneios de Tenis de Mesa
echo ========================================================
echo        SISTEMA DE TORNEIOS DE TENIS DE MESA
echo ========================================================
echo.
echo Iniciando o Servidor (Backend)...
start "Servidor Backend" cmd /k "cd backend && npm start"

echo.
echo Iniciando a Interface (Frontend)...
start "Interface Frontend" cmd /k "cd frontend && npm run start-mobile"

echo.
echo Descobrindo o IP da sua rede Wi-Fi/Local...
set LOCALIP=NaoEncontrado
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /i "IPv4"') do (
    for %%b in (%%a) do set LOCALIP=%%b
)

echo.
echo Verificando e liberando portas 4200 e 3000 no Firewall do Windows...
netsh advfirewall firewall add rule name="Torneio Tabela (Frontend 4200)" dir=in action=allow protocol=TCP localport=4200 2>nul
netsh advfirewall firewall add rule name="Torneio Tabela (Backend 3000)" dir=in action=allow protocol=TCP localport=3000 2>nul

echo.
echo Aguardando o sistema carregar (10 segundos)...
timeout /t 10 /nobreak >nul

echo.
echo Abrindo o painel do administrador no navegador do computador...
start http://localhost:4200/admin-secreto

echo.
echo ===================================================================
echo                     ATENCAO - ACESSO VIA CELULAR
echo ===================================================================
echo 1. Nao feche as duas novas janelas pretas abertas!
echo 2. Para acessar a tela do ESPECTADOR no CELULAR, abra o navegador
echo    do celular (na mesma rede Wi-Fi) e acesse o link abaixo:
echo.
echo         http://%LOCALIP%:4200/espectador
echo.
echo ===================================================================
pause
