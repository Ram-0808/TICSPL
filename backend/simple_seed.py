import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import bcrypt
import uuid
from datetime import datetime, timezone
import os
from dotenv import load_dotenv

load_dotenv()

mongo_url = os.environ['MONGO_URL']
db_name = os.environ['DB_NAME']

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

async def seed_database():
    client = AsyncIOMotorClient(mongo_url)
    db = client[db_name]
    
    print("Seeding database...")
    
    # Clear existing data
    await db.users.delete_many({})
    print("Cleared existing users")
    
    # Create demo users
    now = datetime.now(timezone.utc).isoformat()
    
    admin_id = str(uuid.uuid4())
    user_id = str(uuid.uuid4())
    user2_id = str(uuid.uuid4())
    
    users = [
        {
            "id": admin_id,
            "name": "Admin User",
            "email": "admin@demo.com",
            "phone": "+1234567890",
            "password_hash": hash_password("Demo@1234"),
            "role": "ADMIN",
            "status": "active",
            "created_at": now,
            "updated_at": now
        },
        {
            "id": user_id,
            "name": "Demo User",
            "email": "user@demo.com",
            "phone": "+919876543210",
            "password_hash": hash_password("Demo@1234"),
            "role": "USER",
            "status": "active",
            "created_at": now,
            "updated_at": now
        },
        {
            "id": user2_id,
            "name": "Priya Sharma",
            "email": "priya@example.com",
            "phone": "+919876543211",
            "password_hash": hash_password("Demo@1234"),
            "role": "USER",
            "status": "active",
            "created_at": now,
            "updated_at": now
        }
    ]
    
    await db.users.insert_many(users)
    print(f"Created {len(users)} demo users")
    
    print("\nDemo Credentials:")
    print("Admin: admin@demo.com / Demo@1234")
    print("User 1: user@demo.com / Demo@1234")
    print("User 2: priya@example.com / Demo@1234")
    
    client.close()
    print("\nDatabase seeding completed!")

if __name__ == "__main__":
    asyncio.run(seed_database())