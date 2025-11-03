#!/usr/bin/env python3
"""
MongoDB Connection Test Script
"""
import asyncio
import os
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

async def test_mongodb_connection():
    # Load environment variables
    load_dotenv('backend/.env')
    
    mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
    db_name = os.environ.get('DB_NAME', 'ticspl_hub')
    
    print(f"Testing MongoDB connection...")
    print(f"URL: {mongo_url}")
    print(f"Database: {db_name}")
    print("-" * 50)
    
    try:
        # Create client
        client = AsyncIOMotorClient(mongo_url)
        
        # Test connection
        await client.admin.command('ping')
        print("✅ MongoDB connection successful!")
        
        # Get database
        db = client[db_name]
        
        # Check collections
        collections = await db.list_collection_names()
        print(f"📁 Collections found: {len(collections)}")
        
        if collections:
            print("   Collections:", ", ".join(collections))
            
            # Check users collection
            if 'users' in collections:
                user_count = await db.users.count_documents({})
                print(f"👥 Users in database: {user_count}")
                
                if user_count > 0:
                    # Show sample users (without passwords)
                    users = await db.users.find({}, {"_id": 0, "password_hash": 0}).limit(3).to_list(3)
                    print("📋 Sample users:")
                    for user in users:
                        print(f"   - {user['name']} ({user['email']}) - {user['role']}")
                else:
                    print("⚠️  No users found in database. Run 'python backend/seed_data.py' to create demo users.")
            else:
                print("⚠️  Users collection not found. Database needs to be seeded.")
        else:
            print("⚠️  No collections found. Database is empty.")
            print("💡 Run 'python backend/seed_data.py' to create demo data.")
        
        client.close()
        
    except Exception as e:
        print(f"❌ MongoDB connection failed!")
        print(f"Error: {str(e)}")
        print()
        print("🔧 Troubleshooting:")
        print("1. Make sure MongoDB is installed and running")
        print("2. Check if MongoDB service is started: net start MongoDB")
        print("3. Verify connection URL in backend/.env file")
        print("4. For cloud MongoDB Atlas, check network access and credentials")
        return False
    
    return True

if __name__ == "__main__":
    success = asyncio.run(test_mongodb_connection())
    if not success:
        exit(1)