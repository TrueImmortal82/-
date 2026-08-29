@echo off
chcp 65001 > nul
title PsyTarot & MAC Studio - Запуск игры
echo ===================================================
echo 🔮 Запуск приложения PsyTarot & MAC Studio...
echo ===================================================
cd /d "%~dp0\psytarot"

if not exist "node_modules" (
    echo [1/2] Установка зависимостей (один раз при первом запуске)...
    call npm install
)

echo [2/2] Запуск локального сервера...
start http://localhost:3000
call npm run dev
pause
