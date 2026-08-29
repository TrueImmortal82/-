@echo off
chcp 65001 > nul
title PsyTarot & MAC Studio - Автономный запуск
echo ===================================================
echo 🔮 Запуск автономного приложения PsyTarot & MAC Studio...
echo ===================================================
start "" "%~dp0psytarot\release\win-unpacked\PsyTarot & MAC Studio.exe"
exit
