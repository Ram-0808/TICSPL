# MongoDB Setup Instructions

## Option 1: Install MongoDB Locally (Recommended for Development)

### Step 1: Download MongoDB Community Server
1. Go to: https://www.mongodb.com/try/download/community
2. Select:
   - Version: 7.0.x (Current)
   - Platform: Windows
   - Package: MSI
3. Download and run the installer

### Step 2: Install MongoDB
1. Run the downloaded MSI file
2. Choose "Complete" installation
3. **IMPORTANT**: Check "Install MongoDB as a Service"
4. **IMPORTANT**: Check "Run service as Network Service user"
5. **IMPORTANT**: Check "Install MongoDB Compass" (GUI tool)
6. Complete the installation

### Step 3: Verify Installation
Open Command Prompt and run:
```cmd
mongod --version
```

### Step 4: Start MongoDB Service
```cmd
net start MongoDB
```

## Option 2: Use MongoDB Atlas (Cloud - Free Tier)

### Step 1: Create Account
1. Go to: https://www.mongodb.com/atlas
2. Sign up for free account
3. Create a new cluster (choose free tier)

### Step 2: Get Connection String
1. Click "Connect" on your cluster
2. Choose "Connect your application"
3. Copy the connection string
4. Replace `<password>` with your database user password

### Step 3: Update Backend Configuration
Edit `backend/.env`:
```
MONGO_URL=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
DB_NAME=ticspl_hub
JWT_SECRET=your-super-secret-jwt-key-change-in-production-2024
```

## After MongoDB Setup

### Step 1: Seed the Database
```cmd
cd backend
python seed_data.py
```

### Step 2: Restart Backend Server
```cmd
cd backend
uvicorn server:app --reload --host 0.0.0.0 --port 8000
```

## Demo Credentials (After Seeding)
- Admin: admin@demo.com / Demo@1234
- User 1: user@demo.com / Demo@1234  
- User 2: priya@example.com / Demo@1234