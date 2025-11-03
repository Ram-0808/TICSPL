#!/usr/bin/env python3
import asyncio
import os
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv

async def test_connection():
    load_dotenv('backend/.env')
    
    mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
    db_name = os.environ.get('DB_NAME', 'ticspl_hub')
    
    print(f"Testing MongoDB connection to: {mongo_url}")
    print("-" * 50)
    
    try:
        client = AsyncIOMotorClient(mongo_url)
        await client.admin.command('ping')
        print("SUCCESS: MongoDB connection established!")
        
        db = client[db_name]
        collections = await db.list_collection_names()
        print(f"Collections found: {len(collections)}")
        
        if 'users' in collections:
            user_count = await db.users.count_documents({})
            print(f"Users in database: {user_count}")
            if user_count == 0:
                print("WARNING: No users found. Database needs seeding.")
        else:
            print("WARNING: Users collection not found. Database needs seeding.")
        
        client.close()
        return True
        
    except Exception as e:
        print("FAILED: MongoDB connection failed!")
        print(f"Error: {str(e)}")
        print()
        print("SOLUTION:")
        print("1. Install MongoDB: https://www.mongodb.com/try/download/community")
        print("2. Start MongoDB service: net start MongoDB")
        print("3. Or use MongoDB Atlas cloud service")
        return False

if __name__ == "__main__":
    success = asyncio.run(test_connection())
    if not success:
        exit(1)