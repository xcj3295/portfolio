@echo off
setlocal
cd /d "%~dp0"

set "PORT=8123"

py -3 -c "print(1)" >nul 2>nul
if errorlevel 1 goto TRY_PYTHON
set "PYEXE=py"
set "PYARG=-3"
goto RUN

:TRY_PYTHON
python -c "print(1)" >nul 2>nul
if errorlevel 1 goto NO_PYTHON
set "PYEXE=python"
set "PYARG="

:RUN
echo.
echo Server: http://localhost:%PORT%/index.html
echo Close this window to stop the server.
echo.
start "" cmd /c "ping -n 4 127.0.0.1 >nul & start http://localhost:%PORT%/index.html"
%PYEXE% %PYARG% -m http.server %PORT%
echo.
echo Server stopped.
pause
goto END

:NO_PYTHON
echo.
echo Python 3 not found, so the local server cannot start.
echo Use the other .bat file to open the site directly, or install Python 3.
echo.
pause

:END
endlocal
