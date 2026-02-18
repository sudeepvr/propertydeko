@echo off
echo ========================================
echo PropertyDeko Setup Assistant
echo ========================================
echo.
echo Step 1: Installing dependencies...
call npm install
echo.
echo.
echo Step 2: Setup complete!
echo.
echo Next steps:
echo 1. Create .env file from .env.example
echo 2. Add your MongoDB connection string
echo 3. Configure email settings (optional)
echo 4. Run: npm start
echo.
echo For detailed instructions, see README.md
echo.
pause
