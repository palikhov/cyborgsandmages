@echo off
setlocal
cd /d "%~dp0..\.." || exit /b 1
node tasks/wordpress-transfer/batch.mjs check
if /i "%~1"=="--check" exit /b %errorlevel%
if errorlevel 1 echo Review the reported issues in the CLI before publication.
call codex.cmd "Read tasks/wordpress-transfer/TASK.md and execute the entire task in Russian. Resume from progress.json. Start isolated preparation now, in parallel with Forging the Realms. Follow the integration gate and continue through the final report. Show progress in Russian."
exit /b %errorlevel%
