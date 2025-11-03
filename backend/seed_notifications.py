import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import uuid
from datetime import datetime, timezone, timedelta
import os
from dotenv import load_dotenv

load_dotenv()

mongo_url = os.environ['MONGO_URL']
db_name = os.environ['DB_NAME']

async def seed_notifications():
    client = AsyncIOMotorClient(mongo_url)
    db = client[db_name]
    
    print("Seeding demo notifications...")
    
    # Get users
    admin = await db.users.find_one({"role": "ADMIN"})
    user = await db.users.find_one({"role": "USER"})
    
    if not admin or not user:
        print("Users not found!")
        return
    
    now = datetime.now(timezone.utc)
    
    # Admin notifications (what admin should see)
    admin_notifications = [
        {
            "id": str(uuid.uuid4()),
            "user_id": admin['id'],
            "type": "new_project",
            "title": "New Project Submitted",
            "body": f"{user['name']} submitted a new project: Solar Panel Manufacturing Setup",
            "read_at": None,
            "created_at": (now - timedelta(minutes=30)).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "user_id": admin['id'],
            "type": "event_registration",
            "title": "New Event Registration",
            "body": f"{user['name']} registered for 'Startup India Workshop' with 2 ticket(s).",
            "read_at": None,
            "created_at": (now - timedelta(hours=2)).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "user_id": admin['id'],
            "type": "project_document",
            "title": "Project Document Uploaded",
            "body": f"{user['name']} uploaded 'feasibility_report.pdf' for project 'Solar Panel Manufacturing'.",
            "read_at": (now - timedelta(hours=1)).isoformat(),
            "created_at": (now - timedelta(hours=4)).isoformat()
        }
    ]
    
    # User notifications (what user should see)
    user_notifications = [
        {
            "id": str(uuid.uuid4()),
            "user_id": user['id'],
            "type": "new_event",
            "title": "New Event Available",
            "body": "New event 'MSME Development Workshop' has been created. Check it out!",
            "read_at": None,
            "created_at": (now - timedelta(minutes=15)).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "user_id": user['id'],
            "type": "new_document",
            "title": "New Document Available",
            "body": "New document 'Entrepreneur Guide 2025' has been uploaded and is available for download.",
            "read_at": None,
            "created_at": (now - timedelta(hours=1)).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "user_id": user['id'],
            "type": "project_submitted",
            "title": "Project Submitted Successfully",
            "body": "Your project 'Solar Panel Manufacturing Setup' has been submitted and is under review.",
            "read_at": (now - timedelta(minutes=30)).isoformat(),
            "created_at": (now - timedelta(hours=3)).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "user_id": user['id'],
            "type": "project_status_change",
            "title": "Project Status Updated",
            "body": "Your project 'Solar Panel Manufacturing Setup' status changed to UNDER_REVIEW",
            "read_at": None,
            "created_at": (now - timedelta(days=1)).isoformat()
        }
    ]
    
    # Clear existing notifications
    await db.notifications.delete_many({})
    
    # Insert new notifications
    all_notifications = admin_notifications + user_notifications
    await db.notifications.insert_many(all_notifications)
    
    print(f"Created {len(all_notifications)} demo notifications")
    print(f"- {len(admin_notifications)} for admin")
    print(f"- {len(user_notifications)} for user")
    
    client.close()
    print("Notification seeding completed!")

if __name__ == "__main__":
    asyncio.run(seed_notifications())