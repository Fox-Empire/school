@echo off
setlocal

set "file=%~1"
if "%file%"=="" set "file=questions.json"

if not exist "%file%" (
    echo File not found: "%file%"
    exit /b 1
)

for /f "usebackq delims=" %%A in (`powershell -NoProfile -Command "(Get-Content -Raw -LiteralPath '%file%' | ConvertFrom-Json).Count"`) do set "count=%%A"

echo Total entries: %count%
endlocal