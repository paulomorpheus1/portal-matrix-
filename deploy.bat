@echo off
title DEPLOY AGENCIA PORTAL MATRIX
setlocal enabledelayedexpansion

:: Carrega token do .env
for /f "tokens=2 delims==" %%a in ('findstr "VERCEL_TOKEN" .env') do set VERCEL_TOKEN=%%a
set VERCEL_TOKEN=%VERCEL_TOKEN: =%

if "%VERCEL_TOKEN%"=="" (
  echo [FALHA] VERCEL_TOKEN nao encontrado no .env
  echo Certifique-se de que .env contem: VERCEL_TOKEN=seu_token
  pause
  exit /b 1
)

echo ========================================
echo  AGENCIA PORTAL MATRIX - DEPLOY
echo  Token: %VERCEL_TOKEN:~0,10%...
echo ========================================
echo.
echo 1. Buildando...
call npm run build
if %errorlevel% neq 0 (
  echo [FALHA] Build falhou
  pause
  exit /b 1
)
echo.
echo 2. Deployando...
call npx vercel --prod --token=%VERCEL_TOKEN% --yes
if %errorlevel% neq 0 (
  echo [FALHA] Deploy falhou
  pause
  exit /b 1
)
echo.
echo ========================================
echo  DEPLOY REALIZADO COM SUCESSO!
echo ========================================
echo  https://agencia-portal-matrix.vercel.app
echo ========================================
pause
