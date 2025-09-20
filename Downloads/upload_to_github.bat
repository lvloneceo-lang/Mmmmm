@echo off
echo Uploading 2D Balls Animation to GitHub...
echo.

REM Initialize git repository
git init

REM Add all files
git add .

REM Commit the files
git commit -m "Initial commit: 2D Balls Animation with Animated Dog"

REM Add remote repository
git remote add origin https://github.com/lvloneceo-lang/Mmmmm.git

REM Push to GitHub
git branch -M main
git push -u origin main

echo.
echo Upload complete! Check your repository at: https://github.com/lvloneceo-lang/Mmmmm
pause
