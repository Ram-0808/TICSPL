import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import uuid
from datetime import datetime, timezone, timedelta
import os
from dotenv import load_dotenv

load_dotenv()

mongo_url = os.environ['MONGO_URL']
db_name = os.environ['DB_NAME']

async def seed_events():
    client = AsyncIOMotorClient(mongo_url)
    db = client[db_name]
    
    print("Seeding events and ticket types...")
    
    # Get admin user
    admin = await db.users.find_one({"role": "ADMIN"})
    if not admin:
        print("No admin user found!")
        return
    
    admin_id = admin['id']
    now = datetime.now(timezone.utc).isoformat()
    
    # Create demo events
    event1_id = str(uuid.uuid4())
    event2_id = str(uuid.uuid4())
    
    events = [
        {
            "id": event1_id,
            "title": "Startup India - Entrepreneur Awareness Program",
            "description": "Join us for a comprehensive awareness program for aspiring entrepreneurs. Learn about government schemes, funding opportunities, business registration processes, and essential skills needed to start and grow your business.",
            "location": "Hyderabad, Telangana",
            "start_at": (datetime.now(timezone.utc) + timedelta(days=15)).isoformat(),
            "end_at": (datetime.now(timezone.utc) + timedelta(days=15, hours=6)).isoformat(),
            "banner_url": None,
            "status": "PUBLISHED",
            "capacity": 200,
            "created_by": admin_id,
            "created_at": now
        },
        {
            "id": event2_id,
            "title": "MSME Development Workshop",
            "description": "Interactive workshop focusing on Micro, Small and Medium Enterprises development. Topics include MSME registration benefits, financial assistance schemes, and scaling strategies.",
            "location": "Visakhapatnam, Andhra Pradesh",
            "start_at": (datetime.now(timezone.utc) + timedelta(days=30)).isoformat(),
            "end_at": (datetime.now(timezone.utc) + timedelta(days=30, hours=5)).isoformat(),
            "banner_url": None,
            "status": "PUBLISHED",
            "capacity": 150,
            "created_by": admin_id,
            "created_at": now
        }
    ]
    
    await db.events.insert_many(events)
    print(f"Created {len(events)} events")
    
    # Create ticket types
    ticket_types = [
        {
            "id": str(uuid.uuid4()),
            "event_id": event1_id,
            "name": "General Registration",
            "price": 0.00,
            "currency": "INR",
            "qty_available": 100
        },
        {
            "id": str(uuid.uuid4()),
            "event_id": event1_id,
            "name": "Student Pass",
            "price": 0.00,
            "currency": "INR",
            "qty_available": 50
        },
        {
            "id": str(uuid.uuid4()),
            "event_id": event2_id,
            "name": "General Registration",
            "price": 500.00,
            "currency": "INR",
            "qty_available": 80
        },
        {
            "id": str(uuid.uuid4()),
            "event_id": event2_id,
            "name": "Premium Pass",
            "price": 1000.00,
            "currency": "INR",
            "qty_available": 30
        }
    ]
    
    await db.ticket_types.insert_many(ticket_types)
    print(f"Created {len(ticket_types)} ticket types")
    
    client.close()
    print("Events seeding completed!")

if __name__ == "__main__":
    asyncio.run(seed_events())