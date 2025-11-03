@echo off
echo ========================================
echo TICSPL Hub - Quick Setup Script
echo ========================================
echo.

echo Checking MongoDB connection...
python -c "from motor.motor_asyncio import AsyncIOMotorClient; import asyncio; import os; from dotenv import load_dotenv; load_dotenv('backend/.env'); client = AsyncIOMotorClient(os.environ['MONGO_URL']); print('MongoDB connection: OK')" 2>nul
if %errorlevel% neq 0 (
    echo ERROR: MongoDB is not running or not accessible!
    echo.
    echo Please install and start MongoDB first:
    echo 1. Download from: https://www.mongodb.com/try/download/community
    echo 2. Install with default settings
    echo 3. Start MongoDB service: net start MongoDB
    echo.
    echo Or use MongoDB Atlas cloud service.
    echo See SETUP_MONGODB.md for detailed instructions.
    pause
    exit /b 1
)

echo MongoDB connection successful!
echo.

echo Seeding database with demo data...
cd backend
python seed_data.py
if %errorlevel% neq 0 (
    echo ERROR: Failed to seed database!
    pause
    exit /b 1
)

echo.
echo ========================================
echo Setup completed successfully!
echo ========================================
echo.
echo Demo Credentials:
echo - Admin: admin@demo.com / Demo@1234
echo - User 1: user@demo.com / Demo@1234
echo - User 2: priya@example.com / Demo@1234
echo.
echo Starting servers...
echo Backend: http://localhost:8000
echo Frontend: http://localhost:3000
echo.
pause