@echo off
REM Double-click this file (Windows) to start the website with PHP.
REM Requires PHP installed (or XAMPP: use C:\xampp\php\php.exe instead of php below).
echo Starting Sou Shalini Trust website on http://localhost:8000 ...
start "" http://localhost:8000
php -S localhost:8000
pause
