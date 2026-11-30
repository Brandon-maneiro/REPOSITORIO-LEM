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
:: Verifica se TODAS as dependencias necessarias existem; se faltar qualquer uma, instala tudo
set "FALTA_DEP=0"
for %%p in (better-sqlite3 body-parser ejs express express-session multer nodemon) do (
    if not exist "node_modules\%%p" (
        echo Dependencia ausente: %%p
        set "FALTA_DEP=1"
    )
)

if "%FALTA_DEP%"=="1" (
    echo Instalando todas as dependencias do projeto...
    call npm install
)

echo Iniciando o servidor...
start "" cmd /c "timeout /t 2 /nobreak >nul && start chrome http://localhost:3000"
call npm start