# TICSPL Hub Setup Instructions

## ❌ CURRENT ISSUE: Login Failed

**Problem:** MongoDB is not installed/running, causing login authentication to fail.

**Quick Fix:** Run `fix_and_setup.bat` to automatically resolve all issues.

---

## 🚀 QUICK SETUP (Recommended)

### Option 1: Automated Setup
```cmd
fix_and_setup.bat
```
This script will:
- Fix MongoDB driver compatibility issues
- Check MongoDB connection
- Guide you through MongoDB installation if needed
- Seed the database with demo data
- Provide next steps

### Option 2: Manual Setup
1. Install MongoDB (see MongoDB Setup section below)
2. Run: `python test_mongodb.py` to verify connection
3. Run: `cd backend && python seed_data.py` to create demo users
4. Start servers using `start_backend.bat` and `start_frontend.bat`

---

## 🔧 MongoDB Setup (Required)

### Option A: Install MongoDB Locally (Recommended)
1. **Download:** https://www.mongodb.com/try/download/community
2. **Install:** Choose "Complete" installation with "Install as Service"
3. **Start:** `net start MongoDB`
4. **Verify:** Run `test_mongodb.py`

### Option B: Use MongoDB Atlas (Cloud)
1. **Sign up:** https://www.mongodb.com/atlas (free tier available)
2. **Create cluster:** Choose free tier
3. **Get connection string:** Replace username/password
4. **Update backend/.env:** Use your Atlas connection string

---

## 📁 Current Configuration

**Backend (.env):**
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=ticspl_hub
JWT_SECRET=your-super-secret-jwt-key-change-in-production-2024
```

**Frontend (.env):**
```
REACT_APP_BACKEND_URL=http://localhost:8000
```

---

## 🎯 After Setup Complete

### Start the Application:
1. **Backend:** `start_backend.bat` or `cd backend && uvicorn server:app --reload --host 0.0.0.0 --port 8000`
2. **Frontend:** `start_frontend.bat` or `cd frontend && npm start`
3. **Access:** http://localhost:3000

### 🔑 Demo Credentials:
- **Admin:** admin@demo.com / Demo@1234
- **User 1:** user@demo.com / Demo@1234
- **User 2:** priya@example.com / Demo@1234

### 🌐 Access URLs:
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:8000
- **API Documentation:** http://localhost:8000/docs

---

## 🔍 Troubleshooting

### Login Failed Error:
- **Cause:** MongoDB not running or database not seeded
- **Fix:** Run `fix_and_setup.bat`

### MongoDB Connection Error:
- **Check service:** `net start MongoDB`
- **Test connection:** `python test_mongodb.py`
- **Reinstall:** Download fresh MongoDB installer

### Backend Server Error:
- **Check port:** `netstat -an | findstr :8000`
- **Restart:** Close terminal and run `start_backend.bat`

### Frontend Not Loading:
- **Check port:** `netstat -an | findstr :3000`
- **Clear cache:** Delete `node_modules` and run `npm install`
- **Restart:** Run `start_frontend.bat`