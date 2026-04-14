@echo off
echo Memeriksa dependencies (node_modules)...
IF NOT EXIST "node_modules\" (
    echo Menginstal dependencies untuk pertama kali... Ini mungkin memakan waktu sebentar.
    call npm install
) ELSE (
    echo Dependencies sudah terinstal. Melewati instalasi...
)

echo.
echo Memulai project dashboard...
call npm run dev
pause
