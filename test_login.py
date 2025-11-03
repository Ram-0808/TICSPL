import asyncio
import requests
import json
from motor.motor_asyncio import AsyncIOMotorClient
import bcrypt
import os
from dotenv import load_dotenv

load_dotenv('backend/.env')

async def test_login():
    # Test database connection and user
    client = AsyncIOMotorClient(os.environ['MONGO_URL'])
    db = client[os.environ['DB_NAME']]
    
    print("Testing database...")
    user = await db.users.find_one({"email": "admin@demo.com"})
    if user:
        print(f"Found user: {user['name']} ({user['email']})")
        
        # Test password hash
        test_password = "Demo@1234"
        stored_hash = user['password_hash']
        is_valid = bcrypt.checkpw(test_password.encode('utf-8'), stored_hash.encode('utf-8'))
        print(f"Password verification: {is_valid}")
    else:
        print("User not found in database!")
        return
    
    client.close()
    
    # Test API login
    print("\nTesting API login...")
    try:
        response = requests.post(
            "http://localhost:8000/api/auth/login",
            json={"email": "admin@demo.com", "password": "Demo@1234"},
            headers={"Content-Type": "application/json"}
        )
        print(f"Status: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 200:
            data = response.json()
            print("LOGIN SUCCESS!")
            print(f"Token: {data['token'][:50]}...")
            print(f"User: {data['user']['name']}")
        else:
            print("LOGIN FAILED!")
            
    except Exception as e:
        print(f"API Error: {e}")

if __name__ == "__main__":
    asyncio.run(test_login())