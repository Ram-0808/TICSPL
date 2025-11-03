import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import uuid
from datetime import datetime, timezone
import os
from dotenv import load_dotenv
from pathlib import Path

load_dotenv()

mongo_url = os.environ['MONGO_URL']
db_name = os.environ['DB_NAME']

async def seed_documents():
    client = AsyncIOMotorClient(mongo_url)
    db = client[db_name]
    
    print("Seeding demo documents...")
    
    # Get admin user
    admin = await db.users.find_one({"role": "ADMIN"})
    if not admin:
        print("No admin user found!")
        return
    
    admin_id = admin['id']
    now = datetime.now(timezone.utc).isoformat()
    
    # Create demo documents (without actual files for testing)
    documents = [
        {
            "id": str(uuid.uuid4()),
            "title": "Entrepreneur Guide 2025.pdf",
            "description": "Complete guide for aspiring entrepreneurs covering business registration, funding, and compliance requirements.",
            "file_path": "/demo/path/entrepreneur_guide.pdf",
            "file_size": 1024000,
            "mime_type": "application/pdf",
            "visibility": "PUBLIC",
            "allowed_user_ids": [],
            "uploaded_by": admin_id,
            "created_at": now
        },
        {
            "id": str(uuid.uuid4()),
            "title": "MSME Schemes & Benefits.pdf",
            "description": "Detailed information on MSME registration and available government schemes for small businesses.",
            "file_path": "/demo/path/msme_schemes.pdf",
            "file_size": 512000,
            "mime_type": "application/pdf",
            "visibility": "USER_ONLY",
            "allowed_user_ids": [],
            "uploaded_by": admin_id,
            "created_at": now
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Project Report Template.docx",
            "description": "Standard template for preparing detailed project reports for industrial consultancy.",
            "file_path": "/demo/path/project_template.docx",
            "file_size": 256000,
            "mime_type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "visibility": "STAFF_ONLY",
            "allowed_user_ids": [],
            "uploaded_by": admin_id,
            "created_at": now
        }
    ]
    
    # Clear existing demo documents
    await db.documents.delete_many({"file_path": {"$regex": "^/demo/path/"}})
    
    await db.documents.insert_many(documents)
    print(f"Created {len(documents)} demo documents")
    
    client.close()
    print("Document seeding completed!")

if __name__ == "__main__":
    asyncio.run(seed_documents())