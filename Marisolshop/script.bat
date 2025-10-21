@echo off
REM -- Script para guardar la API Key de Gemini en los secretos de Supabase --

ECHO Navegando a la carpeta del proyecto...
cd "C:\Users\Home\Desktop\Broncella"

ECHO.
ECHO Guardando la API Key como un secreto llamado GEMINI_API_KEY...
supabase secrets set GEMINI_API_KEY AIzaSyDLmuqC7RQAZ4sqeqyu685pU780LCk9bmQ

ECHO.
ECHO Proceso completado.
pause
