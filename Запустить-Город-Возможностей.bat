@echo off
chcp 65001 > nul
title Город возможностей (Money City Game) - Запуск игры
echo ===================================================
echo 🏙️ Запуск игры «Город возможностей»...
echo ===================================================
cd /d "%~dp0\money-city-game"

if not exist "node_modules" (
    echo [1/2] Установка зависимостей (один раз при первом запуске)...
    call npm install
)

echo [2/2] Запуск игры в браузере...
start http://localhost:5173
call npm run dev
pause
