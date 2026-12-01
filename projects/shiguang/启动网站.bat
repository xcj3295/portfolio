@echo off
setlocal
cd /d "%~dp0"

echo Opening ShiGuang Shop ...
start "" "%~dp0index.html"

echo.
echo If the page does not open, double-click index.html yourself.
ping -n 4 127.0.0.1 >nul
endlocal
