@echo off
echo ========================================
echo TICSPL Hub - Fix MongoDB and Setup
echo ========================================
echo.

echo Step 1: Fixing MongoDB driver compatibility...
cd backend
pip install motor==3.6.0 pymongo==4.10.1
if %errorlevel% neq 0 (
    echo ERROR: Failed to install compatible MongoDB drivers!
    pause
    exit /b 1
)

echo.
echo Step 2: Testing MongoDB connection...
cd ..
python test_mongodb.py
if %errorlevel% neq 0 (
    echo.
    echo ========================================
    echo MongoDB is not running or accessible!
    echo ========================================
    echo.
    echo SOLUTION OPTIONS:
    echo.
    echo Option 1 - Install MongoDB Locally:
    echo 1. Download: https://www.mongodb.com/try/download/community
    echo 2. Install with default settings
    echo 3. Start service: net start MongoDB
    echo 4. Run this script again
    echo.
    echo Option 2 - Use MongoDB Atlas (Cloud):
    echo 1. Sign up: https://www.mongodb.com/atlas
    echo 2. Create free cluster
    echo 3. Get connection string
    echo 4. Update backend/.env with your connection string
    echo 5. Run this script again
    echo.
    echo See SETUP_MONGODB.md for detailed instructions.
    pause
    exit /b 1
)

echo.
echo Step 3: Seeding database with demo data...
cd backend
python seed_data.py
if %errorlevel% neq 0 (
    echo ERROR: Failed to seed database!
    pause
    exit /b 1
)

echo.
echo ========================================
echo ✅ Setup completed successfully!
echo ========================================
echo.
echo 🎉 Your TICSPL Hub is ready to use!
echo.
echo 🔑 Demo Credentials:
echo    Admin: admin@demo.com / Demo@1234
echo    User 1: user@demo.com / Demo@1234
echo    User 2: priya@example.com / Demo@1234
echo.
echo 🌐 Access URLs:
echo    Frontend: http://localhost:3000
echo    Backend API: http://localhost:8000
echo    API Docs: http://localhost:8000/docs
echo.
echo 💡 Next Steps:
echo 1. Keep this window open
echo 2. Open a new terminal and run: start_backend.bat
echo 3. Open another terminal and run: start_frontend.bat
echo 4. Open http://localhost:3000 in your browser
echo 5. Login with demo credentials above
echo.
pause