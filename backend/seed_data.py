import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import bcrypt
import uuid
from datetime import datetime, timezone, timedelta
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
    
    print("🌱 Seeding database...")
    
    # Clear existing data
    await db.users.delete_many({})
    await db.events.delete_many({})
    await db.ticket_types.delete_many({})
    await db.documents.delete_many({})
    await db.projects.delete_many({})
    await db.message_threads.delete_many({})
    await db.messages.delete_many({})
    await db.notifications.delete_many({})
    await db.orders.delete_many({})
    await db.tickets.delete_many({})
    await db.audit_logs.delete_many({})
    
    print("✓ Cleared existing data")
    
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
            "name": "Rajesh Kumar",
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
    print(f"✓ Created {len(users)} demo users")
    
    # Create demo events with entrepreneur awareness program focus
    event1_id = str(uuid.uuid4())
    event2_id = str(uuid.uuid4())
    event3_id = str(uuid.uuid4())
    
    events = [
        {
            "id": event1_id,
            "title": "Startup India - Entrepreneur Awareness Program",
            "description": "Join us for a comprehensive awareness program for aspiring entrepreneurs. Learn about government schemes, funding opportunities, business registration processes, and essential skills needed to start and grow your business. Expert speakers will guide you through the entrepreneurial journey.",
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
            "title": "MSME Development & Growth Strategies Workshop",
            "description": "An interactive workshop focusing on Micro, Small and Medium Enterprises (MSME) development. Topics include MSME registration benefits, financial assistance schemes, technology adoption, market linkages, and scaling strategies for small businesses. Ideal for existing and aspiring entrepreneurs.",
            "location": "Visakhapatnam, Andhra Pradesh",
            "start_at": (datetime.now(timezone.utc) + timedelta(days=30)).isoformat(),
            "end_at": (datetime.now(timezone.utc) + timedelta(days=30, hours=5)).isoformat(),
            "banner_url": None,
            "status": "PUBLISHED",
            "capacity": 150,
            "created_by": admin_id,
            "created_at": now
        },
        {
            "id": event3_id,
            "title": "Industrial Project Setup - From Idea to Execution",
            "description": "Learn the complete process of setting up an industrial project from concept to commissioning. This program covers feasibility studies, project reports, land acquisition, regulatory approvals, financial planning, and implementation strategies. Perfect for entrepreneurs planning to establish manufacturing units.",
            "location": "Vijayawada, Andhra Pradesh",
            "start_at": (datetime.now(timezone.utc) + timedelta(days=45)).isoformat(),
            "end_at": (datetime.now(timezone.utc) + timedelta(days=46)).isoformat(),
            "banner_url": None,
            "status": "PUBLISHED",
            "capacity": 100,
            "created_by": admin_id,
            "created_at": now
        }
    ]
    
    await db.events.insert_many(events)
    print(f"✓ Created {len(events)} entrepreneur awareness events")
    
    # Create ticket types for events (Free/Nominal for entrepreneur awareness)
    ticket_types = []
    for event_id in [event1_id, event2_id, event3_id]:
        ticket_types.extend([
            {
                "id": str(uuid.uuid4()),
                "event_id": event_id,
                "name": "General Registration",
                "price": 0.00,
                "currency": "INR",
                "qty_available": 100
            },
            {
                "id": str(uuid.uuid4()),
                "event_id": event_id,
                "name": "Student Pass",
                "price": 0.00,
                "currency": "INR",
                "qty_available": 50
            }
        ])
    
    await db.ticket_types.insert_many(ticket_types)
    print(f"✓ Created {len(ticket_types)} ticket types")
    
    # Create demo documents
    documents = [
        {
            "id": str(uuid.uuid4()),
            "title": "Entrepreneur Guide 2025",
            "description": "Complete guide for aspiring entrepreneurs covering business registration, funding, and compliance",
            "file_path": "/app/backend/uploads/documents/entrepreneur_guide.pdf",
            "file_size": 1024000,
            "mime_type": "application/pdf",
            "visibility": "PUBLIC",
            "allowed_user_ids": [],
            "uploaded_by": admin_id,
            "created_at": now
        },
        {
            "id": str(uuid.uuid4()),
            "title": "MSME Schemes & Benefits",
            "description": "Detailed information on MSME registration and available government schemes",
            "file_path": "/app/backend/uploads/documents/msme_schemes.pdf",
            "file_size": 512000,
            "mime_type": "application/pdf",
            "visibility": "PUBLIC",
            "allowed_user_ids": [],
            "uploaded_by": admin_id,
            "created_at": now
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Project Report Template",
            "description": "Standard template for preparing detailed project reports",
            "file_path": "/app/backend/uploads/documents/project_template.pdf",
            "file_size": 256000,
            "mime_type": "application/pdf",
            "visibility": "USER_ONLY",
            "allowed_user_ids": [],
            "uploaded_by": admin_id,
            "created_at": now
        },
        {
            "id": str(uuid.uuid4()),
            "title": "Industrial Policy Guidelines",
            "description": "Andhra Pradesh & Telangana industrial policy guidelines and incentives",
            "file_path": "/app/backend/uploads/documents/industrial_policy.pdf",
            "file_size": 2048000,
            "mime_type": "application/pdf",
            "visibility": "PUBLIC",
            "allowed_user_ids": [],
            "uploaded_by": admin_id,
            "created_at": now
        }
    ]
    
    await db.documents.insert_many(documents)
    print(f"✓ Created {len(documents)} demo documents")
    
    # Create demo projects
    project1_id = str(uuid.uuid4())
    project2_id = str(uuid.uuid4())
    project3_id = str(uuid.uuid4())
    
    projects = [
        {
            "id": project1_id,
            "user_id": user_id,
            "title": "Solar Panel Manufacturing Setup",
            "sector": "Renewable Energy",
            "description": "Looking to set up a solar panel manufacturing facility with capacity of 100MW annually. Need consultation on technology selection, layout planning, and regulatory compliance.",
            "location": "Gujarat, India",
            "investment_size": "$5M - $10M",
            "status": "UNDER_REVIEW",
            "assigned_to": None,
            "notes": "Initial review completed. Requesting additional feasibility data.",
            "created_at": (datetime.now(timezone.utc) - timedelta(days=5)).isoformat(),
            "updated_at": (datetime.now(timezone.utc) - timedelta(days=2)).isoformat()
        },
        {
            "id": project2_id,
            "user_id": user2_id,
            "title": "Textile Mill Modernization",
            "sector": "Textile Manufacturing",
            "description": "Existing textile mill needs complete modernization with automated machinery and quality control systems. Looking for end-to-end project management.",
            "location": "Tamil Nadu, India",
            "investment_size": "$2M - $3M",
            "status": "IN_PROGRESS",
            "assigned_to": None,
            "notes": "Project kickoff completed. Equipment procurement in progress.",
            "created_at": (datetime.now(timezone.utc) - timedelta(days=15)).isoformat(),
            "updated_at": (datetime.now(timezone.utc) - timedelta(days=1)).isoformat()
        },
        {
            "id": project3_id,
            "user_id": user_id,
            "title": "Food Processing Unit Expansion",
            "sector": "Food & Beverage",
            "description": "Expanding existing food processing unit to include new product lines. Need guidance on equipment, FSSAI compliance, and workflow optimization.",
            "location": "Maharashtra, India",
            "investment_size": "$1M - $2M",
            "status": "NEW",
            "assigned_to": None,
            "notes": None,
            "created_at": (datetime.now(timezone.utc) - timedelta(days=1)).isoformat(),
            "updated_at": (datetime.now(timezone.utc) - timedelta(days=1)).isoformat()
        }
    ]
    
    await db.projects.insert_many(projects)
    print(f"✓ Created {len(projects)} demo projects")
    
    # Create message threads for projects
    for project in projects:
        thread_id = str(uuid.uuid4())
        thread = {
            "id": thread_id,
            "subject": f"Project: {project['title']}",
            "created_by": project['user_id'],
            "participants": [project['user_id'], admin_id],
            "related_type": "PROJECT",
            "related_id": project['id'],
            "created_at": project['created_at']
        }
        await db.message_threads.insert_one(thread)
        
        # Add initial message
        message = {
            "id": str(uuid.uuid4()),
            "thread_id": thread_id,
            "sender_id": project['user_id'],
            "body": "Hello, I've submitted my project details. Looking forward to discussing this with your team.",
            "attachments": [],
            "read_by": [project['user_id']],
            "created_at": project['created_at']
        }
        await db.messages.insert_one(message)
        
        # Add response for reviewed projects
        if project['status'] != 'NEW':
            response = {
                "id": str(uuid.uuid4()),
                "thread_id": thread_id,
                "sender_id": admin_id,
                "body": "Thank you for your submission. We have reviewed your project and will be in touch shortly with next steps.",
                "attachments": [],
                "read_by": [admin_id],
                "created_at": (datetime.fromisoformat(project['updated_at']) - timedelta(hours=2)).isoformat()
            }
            await db.messages.insert_one(response)
    
    print("✓ Created message threads and initial messages")
    
    # Create some notifications
    notifications = [
        {
            "id": str(uuid.uuid4()),
            "user_id": user_id,
            "type": "project_status_change",
            "title": "Project Status Updated",
            "body": "Your project 'Solar Panel Manufacturing Setup' status changed to UNDER_REVIEW",
            "read_at": None,
            "created_at": (datetime.now(timezone.utc) - timedelta(days=2)).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "user_id": user2_id,
            "type": "project_status_change",
            "title": "Project Status Updated",
            "body": "Your project 'Textile Mill Modernization' status changed to IN_PROGRESS",
            "read_at": (datetime.now(timezone.utc) - timedelta(hours=12)).isoformat(),
            "created_at": (datetime.now(timezone.utc) - timedelta(days=1)).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "user_id": admin_id,
            "type": "new_project",
            "title": "New Project Submitted",
            "body": "John Doe submitted a new project: Food Processing Unit Expansion",
            "read_at": None,
            "created_at": (datetime.now(timezone.utc) - timedelta(hours=6)).isoformat()
        }
    ]
    
    await db.notifications.insert_many(notifications)
    print(f"✓ Created {len(notifications)} notifications")
    
    print("\n✅ Database seeding completed successfully!")
    print("\n📝 Demo Credentials:")
    print("   Admin:  admin@demo.com / Demo@1234")
    print("   User 1: user@demo.com / Demo@1234")
    print("   User 2: priya@example.com / Demo@1234")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(seed_database())
