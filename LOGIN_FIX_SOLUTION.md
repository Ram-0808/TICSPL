# TICSPL Hub - Login Fix Solution

## PROBLEM DIAGNOSIS ✅

Your login is failing because:
1. **MongoDB is NOT installed/running** - Database connection refused
2. **No user accounts exist** - Database is empty (needs seeding)
3. **Backend server is running** - But can't authenticate without database

## IMMEDIATE SOLUTION

### Step 1: Install MongoDB (Choose One Option)

#### Option A: Local MongoDB (Recommended for Development)
1. **Download MongoDB Community Server:**
   - Go to: https://www.mongodb.com/try/download/community
   - Select: Windows, MSI package
   - Download and run installer

2. **Install with these settings:**
   - Choose "Complete" installation
   - ✅ Check "Install MongoDB as a Service"
   - ✅ Check "Run service as Network Service user"
   - ✅ Check "Install MongoDB Compass" (optional GUI)

3. **Start MongoDB service:**
   ```cmd
   net start MongoDB
   ```

4. **Verify installation:**
   ```cmd
   python simple_test.py
   ```

#### Option B: MongoDB Atlas (Cloud - Free)
1. **Sign up:** https://www.mongodb.com/atlas
2. **Create free cluster** (M0 Sandbox)
3. **Create database user** with username/password
4. **Get connection string** from "Connect" button
5. **Update backend/.env:**
   ```
   MONGO_URL=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   DB_NAME=ticspl_hub
   JWT_SECRET=your-super-secret-jwt-key-change-in-production-2024
   ```

### Step 2: Seed Database with Demo Users
```cmd
cd backend
python seed_data.py
```

### Step 3: Test Login
1. **Restart backend server:**
   ```cmd
   start_backend.bat
   ```

2. **Open frontend:** http://localhost:3000

3. **Login with demo credentials:**
   - Admin: admin@demo.com / Demo@1234
   - User: user@demo.com / Demo@1234

## VERIFICATION COMMANDS

Test MongoDB connection:
```cmd
python simple_test.py
```

Check if backend is running:
```cmd
netstat -an | findstr :8000
```

Check if frontend is running:
```cmd
netstat -an | findstr :3000
```

## EXPECTED OUTPUT AFTER FIX

When you run `python simple_test.py` after MongoDB setup:
```
Testing MongoDB connection to: mongodb://localhost:27017
--------------------------------------------------
SUCCESS: MongoDB connection established!
Collections found: 8
Users in database: 3
```

When you login at http://localhost:3000:
- Login form should accept credentials
- Redirect to dashboard after successful login
- No "Login failed" error

## TROUBLESHOOTING

### MongoDB Service Won't Start
```cmd
# Check if service exists
sc query MongoDB

# If not installed, reinstall MongoDB
# If installed but not running:
net start MongoDB
```

### Still Getting Login Failed
1. Verify MongoDB is running: `python simple_test.py`
2. Check if database is seeded: Look for "Users in database: 3"
3. Restart backend server: Close terminal, run `start_backend.bat`
4. Clear browser cache and try again

### Backend Server Issues
```cmd
# Check what's running on port 8000
netstat -an | findstr :8000

# If nothing, start backend:
cd backend
uvicorn server:app --reload --host 0.0.0.0 --port 8000
```

## NEXT STEPS AFTER FIX

1. **Explore the application:**
   - Dashboard: Project management
   - Events: Browse and register for events
   - Documents: Access shared resources
   - Messages: Communicate with team

2. **Admin features** (login as admin@demo.com):
   - User management
   - Event creation
   - Document uploads
   - Project oversight

3. **Development:**
   - API documentation: http://localhost:8000/docs
   - Database GUI: MongoDB Compass (if installed)
   - Logs: Check terminal running backend server