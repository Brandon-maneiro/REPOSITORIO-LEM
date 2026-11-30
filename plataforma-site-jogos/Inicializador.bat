@echo off
set "NOME_PASTA=plataforma-site-jogos"
set "ONDE_PROCURAR=%USERPROFILE%"

echo Procurando a pasta "%NOME_PASTA%" em %ONDE_PROCURAR%...

for /d /r "%ONDE_PROCURAR%" %%i in (*%NOME_PASTA%*) do (
    cd /d "%%i"
    echo Pasta encontrada e acessada:
    cd
    goto :encontrado
)

echo Pasta nao encontrada.
pause
exit /b

:encontrado
npm start http://localhost:3000
::start chrome 