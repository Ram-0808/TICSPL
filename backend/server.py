from fastapi import FastAPI, APIRouter, HTTPException, Depends, UploadFile, File, Form, status as http_status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
import qrcode
import io
import base64
from enum import Enum

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')
JWT_ALGORITHM = 'HS256'
JWT_EXPIRATION_HOURS = 24 * 7  # 7 days

# Create upload directories
UPLOAD_DIR = ROOT_DIR / 'uploads'
DOC_DIR = UPLOAD_DIR / 'documents'
PROJECT_DIR = UPLOAD_DIR / 'projects'
for dir in [UPLOAD_DIR, DOC_DIR, PROJECT_DIR]:
    dir.mkdir(exist_ok=True, parents=True)

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

# Enums
class UserRole(str, Enum):
    USER = "USER"
    ADMIN = "ADMIN"

class EventStatus(str, Enum):
    DRAFT = "DRAFT"
    PUBLISHED = "PUBLISHED"
    ARCHIVED = "ARCHIVED"

class OrderStatus(str, Enum):
    PENDING = "PENDING"
    PAID = "PAID"
    FAILED = "FAILED"
    REFUNDED = "REFUNDED"

class ProjectStatus(str, Enum):
    NEW = "NEW"
    UNDER_REVIEW = "UNDER_REVIEW"
    IN_PROGRESS = "IN_PROGRESS"
    ON_HOLD = "ON_HOLD"
    COMPLETED = "COMPLETED"
    REJECTED = "REJECTED"

class DocumentVisibility(str, Enum):
    PUBLIC = "PUBLIC"
    USER_ONLY = "USER_ONLY"
    STAFF_ONLY = "STAFF_ONLY"
    CUSTOM_LIST = "CUSTOM_LIST"

class MessageRelatedType(str, Enum):
    PROJECT = "PROJECT"
    EVENT = "EVENT"
    GENERAL = "GENERAL"

# Pydantic Models
class User(BaseModel):
    id: str
    name: str
    email: str
    phone: Optional[str] = None
    role: UserRole
    status: str = "active"
    created_at: str
    updated_at: str

class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str
    phone: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    token: str
    user: User

class Event(BaseModel):
    id: str
    title: str
    description: str
    location: str
    start_at: str
    end_at: str
    banner_url: Optional[str] = None
    status: EventStatus
    capacity: int
    created_by: str
    created_at: str

class EventCreate(BaseModel):
    title: str
    description: str
    location: str
    start_at: str
    end_at: str
    banner_url: Optional[str] = None
    capacity: int

class TicketType(BaseModel):
    id: str
    event_id: str
    name: str
    price: float
    currency: str = "INR"
    qty_available: int

class TicketTypeCreate(BaseModel):
    name: str
    price: float
    currency: str = "INR"
    qty_available: int

class Order(BaseModel):
    id: str
    user_id: str
    event_id: str
    total_amount: float
    currency: str
    status: OrderStatus
    payment_ref: Optional[str] = None
    created_at: str

class OrderCreate(BaseModel):
    event_id: str
    ticket_type_id: str
    quantity: int
    attendees: List[Dict[str, str]]

class Ticket(BaseModel):
    id: str
    order_id: str
    ticket_type_id: str
    attendee_name: str
    attendee_email: str
    qr_code: str
    checked_in_at: Optional[str] = None

class Document(BaseModel):
    id: str
    title: str
    description: str
    file_path: str
    file_size: int
    mime_type: str
    visibility: DocumentVisibility
    allowed_user_ids: List[str] = []
    uploaded_by: str
    created_at: str

class DocumentCreate(BaseModel):
    title: str
    description: str
    visibility: DocumentVisibility
    allowed_user_ids: List[str] = []

class Project(BaseModel):
    id: str
    user_id: str
    title: str
    sector: str
    description: str
    location: str
    investment_size: Optional[str] = None
    status: ProjectStatus
    assigned_to: Optional[str] = None
    notes: Optional[str] = None
    created_at: str
    updated_at: str

class ProjectCreate(BaseModel):
    title: str
    sector: str
    description: str
    location: str
    investment_size: Optional[str] = None

class ProjectUpdate(BaseModel):
    status: Optional[ProjectStatus] = None
    assigned_to: Optional[str] = None
    notes: Optional[str] = None

class MessageThread(BaseModel):
    id: str
    subject: str
    created_by: str
    participants: List[str]
    related_type: MessageRelatedType
    related_id: Optional[str] = None
    created_at: str

class Message(BaseModel):
    id: str
    thread_id: str
    sender_id: str
    body: str
    attachments: List[str] = []
    read_by: List[str] = []
    created_at: str

class MessageCreate(BaseModel):
    body: str

class Notification(BaseModel):
    id: str
    user_id: str
    type: str
    title: str
    body: str
    read_at: Optional[str] = None
    created_at: str

class AuditLog(BaseModel):
    id: str
    actor_id: str
    action: str
    entity_type: str
    entity_id: str
    metadata: Dict[str, Any] = {}
    created_at: str

# Helper Functions
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, email: str, role: str) -> str:
    payload = {
        'user_id': user_id,
        'email': email,
        'role': role,
        'exp': datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> dict:
    token = credentials.credentials
    payload = decode_token(token)
    user = await db.users.find_one({"id": payload['user_id']}, {"_id": 0, "password_hash": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user

async def require_role(user: dict, allowed_roles: List[UserRole]):
    if UserRole(user['role']) not in allowed_roles:
        raise HTTPException(status_code=403, detail="Insufficient permissions")

def generate_qr_code(data: str) -> str:
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(data)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")
    buffer = io.BytesIO()
    img.save(buffer, format='PNG')
    buffer.seek(0)
    return base64.b64encode(buffer.getvalue()).decode()

async def create_audit_log(actor_id: str, action: str, entity_type: str, entity_id: str, metadata: dict = {}):
    log = {
        "id": str(uuid.uuid4()),
        "actor_id": actor_id,
        "action": action,
        "entity_type": entity_type,
        "entity_id": entity_id,
        "metadata": metadata,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.audit_logs.insert_one(log)

async def create_notification(user_id: str, type: str, title: str, body: str):
    notif = {
        "id": str(uuid.uuid4()),
        "user_id": user_id,
        "type": type,
        "title": title,
        "body": body,
        "read_at": None,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.notifications.insert_one(notif)

# Auth Routes
@api_router.post("/auth/register", response_model=TokenResponse)
async def register(input: UserRegister):
    existing = await db.users.find_one({"email": input.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    
    user_doc = {
        "id": user_id,
        "name": input.name,
        "email": input.email,
        "phone": input.phone,
        "password_hash": hash_password(input.password),
        "role": UserRole.USER.value,
        "status": "active",
        "created_at": now,
        "updated_at": now
    }
    
    await db.users.insert_one(user_doc)
    
    token = create_token(user_id, input.email, UserRole.USER.value)
    user_response = User(**{k: v for k, v in user_doc.items() if k != 'password_hash'})
    
    return TokenResponse(token=token, user=user_response)

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(input: UserLogin):
    user = await db.users.find_one({"email": input.email})
    if not user or not verify_password(input.password, user['password_hash']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user['id'], user['email'], user['role'])
    user_response = User(**{k: v for k, v in user.items() if k not in ['password_hash', '_id']})
    
    return TokenResponse(token=token, user=user_response)

@api_router.get("/auth/me", response_model=User)
async def get_me(user: dict = Depends(get_current_user)):
    return User(**user)

# Event Routes
@api_router.get("/events", response_model=List[Event])
async def get_events(status: Optional[str] = None):
    query = {}
    if status:
        query['status'] = status
    events = await db.events.find(query, {"_id": 0}).to_list(1000)
    return events

@api_router.get("/events/{event_id}", response_model=Event)
async def get_event(event_id: str):
    event = await db.events.find_one({"id": event_id}, {"_id": 0})
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    return event

@api_router.post("/events", response_model=Event)
async def create_event(input: EventCreate, user: dict = Depends(get_current_user)):
    await require_role(user, [UserRole.ADMIN])
    
    event_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    
    event_doc = {
        "id": event_id,
        **input.model_dump(),
        "status": EventStatus.DRAFT.value,
        "created_by": user['id'],
        "created_at": now
    }
    
    await db.events.insert_one(event_doc)
    await create_audit_log(user['id'], "CREATE", "event", event_id)
    
    # Notify all users about new event
    users = await db.users.find({"role": "USER"}, {"_id": 0}).to_list(1000)
    for user_obj in users:
        await create_notification(
            user_obj['id'],
            "new_event",
            "New Event Available",
            f"New event '{input.title}' has been created. Check it out!"
        )
    
    return Event(**{k: v for k, v in event_doc.items() if k != '_id'})

@api_router.put("/events/{event_id}", response_model=Event)
async def update_event(event_id: str, input: EventCreate, user: dict = Depends(get_current_user)):
    await require_role(user, [UserRole.ADMIN])
    
    event = await db.events.find_one({"id": event_id})
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    update_data = input.model_dump()
    await db.events.update_one({"id": event_id}, {"$set": update_data})
    await create_audit_log(user['id'], "UPDATE", "event", event_id)
    
    updated = await db.events.find_one({"id": event_id}, {"_id": 0})
    return Event(**updated)

@api_router.patch("/events/{event_id}/status")
async def update_event_status(event_id: str, status: EventStatus, user: dict = Depends(get_current_user)):
    await require_role(user, [UserRole.ADMIN])
    
    await db.events.update_one({"id": event_id}, {"$set": {"status": status.value}})
    await create_audit_log(user['id'], "UPDATE_STATUS", "event", event_id, {"status": status.value})
    
    return {"success": True}

@api_router.delete("/events/{event_id}")
async def delete_event(event_id: str, user: dict = Depends(get_current_user)):
    await require_role(user, [UserRole.ADMIN])
    
    await db.events.delete_one({"id": event_id})
    await db.ticket_types.delete_many({"event_id": event_id})
    await create_audit_log(user['id'], "DELETE", "event", event_id)
    
    return {"success": True}

# Ticket Type Routes
@api_router.get("/events/{event_id}/ticket-types", response_model=List[TicketType])
async def get_ticket_types(event_id: str):
    tickets = await db.ticket_types.find({"event_id": event_id}, {"_id": 0}).to_list(1000)
    return tickets

@api_router.post("/events/{event_id}/ticket-types", response_model=TicketType)
async def create_ticket_type(event_id: str, input: TicketTypeCreate, user: dict = Depends(get_current_user)):
    await require_role(user, [UserRole.ADMIN])
    
    ticket_type_id = str(uuid.uuid4())
    ticket_doc = {
        "id": ticket_type_id,
        "event_id": event_id,
        **input.model_dump()
    }
    
    await db.ticket_types.insert_one(ticket_doc)
    return TicketType(**{k: v for k, v in ticket_doc.items() if k != '_id'})

@api_router.put("/events/{event_id}/ticket-types/{ticket_type_id}", response_model=TicketType)
async def update_ticket_type(event_id: str, ticket_type_id: str, input: TicketTypeCreate, user: dict = Depends(get_current_user)):
    await require_role(user, [UserRole.ADMIN])
    
    ticket_type = await db.ticket_types.find_one({"id": ticket_type_id, "event_id": event_id})
    if not ticket_type:
        raise HTTPException(status_code=404, detail="Ticket type not found")
    
    update_data = input.model_dump()
    await db.ticket_types.update_one({"id": ticket_type_id}, {"$set": update_data})
    
    updated = await db.ticket_types.find_one({"id": ticket_type_id}, {"_id": 0})
    return TicketType(**updated)

@api_router.delete("/events/{event_id}/ticket-types/{ticket_type_id}")
async def delete_ticket_type(event_id: str, ticket_type_id: str, user: dict = Depends(get_current_user)):
    await require_role(user, [UserRole.ADMIN])
    
    result = await db.ticket_types.delete_one({"id": ticket_type_id, "event_id": event_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Ticket type not found")
    
    return {"success": True}

# Event Registration (No Authentication Required)
@api_router.post("/events/{event_id}/register")
async def register_for_event(event_id: str, input: OrderCreate):
    event = await db.events.find_one({"id": event_id})
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    ticket_type = await db.ticket_types.find_one({"id": input.ticket_type_id})
    if not ticket_type:
        raise HTTPException(status_code=404, detail="Ticket type not found")
    
    if ticket_type['qty_available'] < input.quantity:
        raise HTTPException(status_code=400, detail="Not enough tickets available")
    
    order_id = str(uuid.uuid4())
    total_amount = ticket_type['price'] * input.quantity
    now = datetime.now(timezone.utc).isoformat()
    
    # For anonymous registration, use first attendee email as identifier
    primary_email = input.attendees[0]['email'] if input.attendees else "anonymous@event.com"
    
    order_doc = {
        "id": order_id,
        "user_id": primary_email,  # Store email instead of user_id for anonymous
        "event_id": event_id,
        "total_amount": total_amount,
        "currency": ticket_type['currency'],
        "status": OrderStatus.PAID.value,
        "payment_ref": f"REG_{uuid.uuid4().hex[:8].upper()}",
        "created_at": now
    }
    
    await db.orders.insert_one(order_doc)
    
    # Generate tickets
    for i, attendee in enumerate(input.attendees):
        ticket_id = str(uuid.uuid4())
        qr_data = f"{ticket_id}|{event['title']}|{attendee['name']}"
        qr_code = generate_qr_code(qr_data)
        
        ticket_doc = {
            "id": ticket_id,
            "order_id": order_id,
            "ticket_type_id": input.ticket_type_id,
            "attendee_name": attendee['name'],
            "attendee_email": attendee['email'],
            "qr_code": qr_code,
            "checked_in_at": None
        }
        await db.tickets.insert_one(ticket_doc)
    
    # Update ticket availability
    await db.ticket_types.update_one(
        {"id": input.ticket_type_id},
        {"$inc": {"qty_available": -input.quantity}}
    )
    
    return {"success": True, "order_id": order_id, "message": "Registration successful!"}

# Order & Ticket Routes
@api_router.post("/orders", response_model=Order)
async def create_order(input: OrderCreate, user: dict = Depends(get_current_user)):
    event = await db.events.find_one({"id": input.event_id})
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    
    ticket_type = await db.ticket_types.find_one({"id": input.ticket_type_id})
    if not ticket_type:
        raise HTTPException(status_code=404, detail="Ticket type not found")
    
    if ticket_type['qty_available'] < input.quantity:
        raise HTTPException(status_code=400, detail="Not enough tickets available")
    
    order_id = str(uuid.uuid4())
    total_amount = ticket_type['price'] * input.quantity
    now = datetime.now(timezone.utc).isoformat()
    
    order_doc = {
        "id": order_id,
        "user_id": user['id'],
        "event_id": input.event_id,
        "total_amount": total_amount,
        "currency": ticket_type['currency'],
        "status": OrderStatus.PENDING.value,
        "payment_ref": f"MOCK_{uuid.uuid4().hex[:8].upper()}",
        "created_at": now
    }
    
    await db.orders.insert_one(order_doc)
    
    # Mock payment success - immediately mark as paid
    await db.orders.update_one({"id": order_id}, {"$set": {"status": OrderStatus.PAID.value}})
    
    # Notify admins about new event registration
    admins = await db.users.find({"role": UserRole.ADMIN.value}, {"_id": 0}).to_list(1000)
    for admin in admins:
        await create_notification(
            admin['id'],
            "event_registration",
            "New Event Registration",
            f"{user['name']} registered for '{event['title']}' with {input.quantity} ticket(s)."
        )
    
    # Generate tickets
    for i, attendee in enumerate(input.attendees):
        ticket_id = str(uuid.uuid4())
        qr_data = f"{ticket_id}|{event['title']}|{attendee['name']}"
        qr_code = generate_qr_code(qr_data)
        
        ticket_doc = {
            "id": ticket_id,
            "order_id": order_id,
            "ticket_type_id": input.ticket_type_id,
            "attendee_name": attendee['name'],
            "attendee_email": attendee['email'],
            "qr_code": qr_code,
            "checked_in_at": None
        }
        await db.tickets.insert_one(ticket_doc)
    
    # Update ticket availability
    await db.ticket_types.update_one(
        {"id": input.ticket_type_id},
        {"$inc": {"qty_available": -input.quantity}}
    )
    
    # Create notification
    await create_notification(
        user['id'],
        "payment_success",
        "Payment Successful",
        f"Your order for {event['title']} has been confirmed!"
    )
    
    order_doc['status'] = OrderStatus.PAID.value
    return Order(**{k: v for k, v in order_doc.items() if k != '_id'})

@api_router.get("/orders", response_model=List[Order])
async def get_user_orders(user: dict = Depends(get_current_user)):
    if user['role'] == UserRole.ADMIN.value:
        orders = await db.orders.find({}, {"_id": 0}).to_list(1000)
    else:
        orders = await db.orders.find({"user_id": user['id']}, {"_id": 0}).to_list(1000)
    return orders

@api_router.get("/tickets", response_model=List[Ticket])
async def get_user_tickets(user: dict = Depends(get_current_user)):
    orders = await db.orders.find({"user_id": user['id']}, {"_id": 0}).to_list(1000)
    order_ids = [o['id'] for o in orders]
    tickets = await db.tickets.find({"order_id": {"$in": order_ids}}, {"_id": 0}).to_list(1000)
    return tickets

@api_router.get("/tickets/{ticket_id}", response_model=Ticket)
async def get_ticket(ticket_id: str, user: dict = Depends(get_current_user)):
    ticket = await db.tickets.find_one({"id": ticket_id}, {"_id": 0})
    if not ticket:
        raise HTTPException(status_code=404, detail="Ticket not found")
    
    # Check ownership
    order = await db.orders.find_one({"id": ticket['order_id']})
    if order['user_id'] != user['id'] and user['role'] not in [UserRole.ADMIN.value, UserRole.STAFF.value]:
        raise HTTPException(status_code=403, detail="Access denied")
    
    return ticket

# Document Routes
@api_router.get("/documents", response_model=List[Document])
async def get_documents(user: dict = Depends(get_current_user)):
    query = {"$or": [
        {"visibility": DocumentVisibility.PUBLIC.value},
        {"visibility": DocumentVisibility.USER_ONLY.value},
    ]}
    
    if user['role'] == UserRole.ADMIN.value:
        query["$or"].append({"visibility": DocumentVisibility.STAFF_ONLY.value})
    
    query["$or"].append({"visibility": DocumentVisibility.CUSTOM_LIST.value, "allowed_user_ids": user['id']})
    
    documents = await db.documents.find(query, {"_id": 0}).to_list(1000)
    return documents

@api_router.post("/documents")
async def create_document(
    title: str = Form(...),
    description: str = Form(...),
    visibility: str = Form(...),
    allowed_user_ids: str = Form(""),
    file: UploadFile = File(...),
    user: dict = Depends(get_current_user)
):
    # Allow both admins and regular users to upload documents
    # Regular users can only create CUSTOM_LIST documents for themselves
    
    doc_id = str(uuid.uuid4())
    file_ext = file.filename.split('.')[-1]
    file_name = f"{doc_id}.{file_ext}"
    file_path = DOC_DIR / file_name
    
    content = await file.read()
    with open(file_path, 'wb') as f:
        f.write(content)
    
    allowed_ids = [uid.strip() for uid in allowed_user_ids.split(',') if uid.strip()]
    
    # For regular users, force CUSTOM_LIST visibility and only allow themselves
    if user['role'] != UserRole.ADMIN.value:
        visibility = DocumentVisibility.CUSTOM_LIST.value
        allowed_ids = [user['id']]
    
    doc_data = {
        "id": doc_id,
        "title": title,
        "description": description,
        "file_path": str(file_path),
        "file_size": len(content),
        "mime_type": file.content_type or "application/octet-stream",
        "visibility": visibility,
        "allowed_user_ids": allowed_ids,
        "uploaded_by": user['id'],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.documents.insert_one(doc_data)
    await create_audit_log(user['id'], "CREATE", "document", doc_id)
    
    # Notify users based on document visibility
    if visibility == DocumentVisibility.PUBLIC.value:
        users = await db.users.find({"role": "USER"}, {"_id": 0}).to_list(1000)
        for user_obj in users:
            await create_notification(
                user_obj['id'],
                "new_document",
                "New Document Available",
                f"New document '{title}' has been uploaded and is available for download."
            )
    elif visibility == DocumentVisibility.USER_ONLY.value:
        users = await db.users.find({"role": "USER"}, {"_id": 0}).to_list(1000)
        for user_obj in users:
            await create_notification(
                user_obj['id'],
                "new_document",
                "New Document Available",
                f"New document '{title}' has been uploaded for registered users."
            )
    
    return {"success": True, "document_id": doc_id}

@api_router.get("/documents/{doc_id}/download")
async def download_document(doc_id: str, user: dict = Depends(get_current_user)):
    from fastapi.responses import FileResponse
    
    doc = await db.documents.find_one({"id": doc_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Check access permissions
    has_access = False
    
    # Debug logging
    print(f"Download - Document visibility: {doc['visibility']}")
    print(f"Download - User role: {user['role']}")
    print(f"Download - User ID: {user['id']}")
    print(f"Download - Document uploaded by: {doc['uploaded_by']}")
    
    if doc['visibility'] == DocumentVisibility.PUBLIC.value:
        has_access = True
        print("Download access granted: PUBLIC document")
    elif doc['visibility'] == DocumentVisibility.USER_ONLY.value:
        has_access = True
        print("Download access granted: USER_ONLY document")
    elif doc['visibility'] == DocumentVisibility.STAFF_ONLY.value and user['role'] == UserRole.ADMIN.value:
        has_access = True
        print("Download access granted: STAFF_ONLY document for ADMIN")
    elif doc['visibility'] == DocumentVisibility.CUSTOM_LIST.value and user['id'] in doc['allowed_user_ids']:
        has_access = True
        print("Download access granted: CUSTOM_LIST document")
    elif doc['uploaded_by'] == user['id']:
        has_access = True
        print("Download access granted: Document owner")
    else:
        print("Download access denied: No matching permission")
    
    if not has_access:
        raise HTTPException(status_code=403, detail="Access denied")
    
    file_path = Path(doc['file_path'])
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    
    return FileResponse(
        path=str(file_path),
        filename=doc['title'],
        media_type=doc['mime_type']
    )

@api_router.get("/documents/{doc_id}/view")
async def view_document(doc_id: str, user: dict = Depends(get_current_user)):
    from fastapi.responses import FileResponse
    
    doc = await db.documents.find_one({"id": doc_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Check access permissions (same as download)
    has_access = False
    
    # Debug logging
    print(f"Document visibility: {doc['visibility']}")
    print(f"User role: {user['role']}")
    print(f"User ID: {user['id']}")
    print(f"Document uploaded by: {doc['uploaded_by']}")
    
    if doc['visibility'] == DocumentVisibility.PUBLIC.value:
        has_access = True
        print("Access granted: PUBLIC document")
    elif doc['visibility'] == DocumentVisibility.USER_ONLY.value:
        has_access = True
        print("Access granted: USER_ONLY document")
    elif doc['visibility'] == DocumentVisibility.STAFF_ONLY.value and user['role'] == UserRole.ADMIN.value:
        has_access = True
        print("Access granted: STAFF_ONLY document for ADMIN")
    elif doc['visibility'] == DocumentVisibility.CUSTOM_LIST.value and user['id'] in doc['allowed_user_ids']:
        has_access = True
        print("Access granted: CUSTOM_LIST document")
    elif doc['uploaded_by'] == user['id']:
        has_access = True
        print("Access granted: Document owner")
    else:
        print("Access denied: No matching permission")
    
    if not has_access:
        raise HTTPException(status_code=403, detail="Access denied")
    
    file_path = Path(doc['file_path'])
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="File not found")
    
    # For view, we return the file with inline disposition
    return FileResponse(
        path=str(file_path),
        filename=doc['title'],
        media_type=doc['mime_type'],
        headers={"Content-Disposition": "inline"}
    )

@api_router.delete("/documents/{doc_id}")
async def delete_document(doc_id: str, user: dict = Depends(get_current_user)):
    await require_role(user, [UserRole.ADMIN])
    
    doc = await db.documents.find_one({"id": doc_id})
    if doc:
        file_path = Path(doc['file_path'])
        if file_path.exists():
            file_path.unlink()
    
    await db.documents.delete_one({"id": doc_id})
    await create_audit_log(user['id'], "DELETE", "document", doc_id)
    
    return {"success": True}

# Project Routes
@api_router.get("/projects", response_model=List[Project])
async def get_projects(user: dict = Depends(get_current_user)):
    # Users can only see their own projects, admins can see all
    if user['role'] == UserRole.ADMIN.value:
        projects = await db.projects.find({}, {"_id": 0}).to_list(1000)
    else:
        projects = await db.projects.find({"user_id": user['id']}, {"_id": 0}).to_list(1000)
    return projects

@api_router.get("/projects/{project_id}", response_model=Project)
async def get_project(project_id: str, user: dict = Depends(get_current_user)):
    project = await db.projects.find_one({"id": project_id}, {"_id": 0})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    # Check access - users can only see their own projects, admins can see all
    if project['user_id'] != user['id'] and user['role'] != UserRole.ADMIN.value:
        raise HTTPException(status_code=403, detail="Access denied")
    
    return project

@api_router.post("/projects", response_model=Project)
async def create_project(input: ProjectCreate, user: dict = Depends(get_current_user)):
    project_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    
    project_doc = {
        "id": project_id,
        "user_id": user['id'],
        **input.model_dump(),
        "status": ProjectStatus.NEW.value,
        "assigned_to": None,
        "notes": None,
        "created_at": now,
        "updated_at": now
    }
    
    await db.projects.insert_one(project_doc)
    
    # Create message thread for the project
    thread_id = str(uuid.uuid4())
    thread_doc = {
        "id": thread_id,
        "subject": f"Project: {input.title}",
        "created_by": user['id'],
        "participants": [user['id']],
        "related_type": MessageRelatedType.PROJECT.value,
        "related_id": project_id,
        "created_at": now
    }
    await db.message_threads.insert_one(thread_doc)
    
    # Notify admins about new project
    admins = await db.users.find({"role": UserRole.ADMIN.value}, {"_id": 0}).to_list(1000)
    for admin in admins:
        await create_notification(
            admin['id'],
            "new_project",
            "New Project Submitted",
            f"{user['name']} submitted a new project: {input.title}"
        )
    
    # Notify user about successful submission
    await create_notification(
        user['id'],
        "project_submitted",
        "Project Submitted Successfully",
        f"Your project '{input.title}' has been submitted and is under review."
    )
    
    return Project(**{k: v for k, v in project_doc.items() if k != '_id'})

@api_router.patch("/projects/{project_id}", response_model=Project)
async def update_project(project_id: str, input: ProjectUpdate, user: dict = Depends(get_current_user)):
    await require_role(user, [UserRole.ADMIN])
    
    project = await db.projects.find_one({"id": project_id})
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    update_data = {k: v for k, v in input.model_dump().items() if v is not None}
    update_data['updated_at'] = datetime.now(timezone.utc).isoformat()
    
    await db.projects.update_one({"id": project_id}, {"$set": update_data})
    
    # Notify project owner if status changed
    if 'status' in update_data:
        await create_notification(
            project['user_id'],
            "project_status_change",
            "Project Status Updated",
            f"Your project '{project['title']}' status changed to {update_data['status']}"
        )
        await create_audit_log(user['id'], "UPDATE_STATUS", "project", project_id, {"status": update_data['status']})
    
    updated = await db.projects.find_one({"id": project_id}, {"_id": 0})
    return Project(**updated)

# Message Routes
@api_router.get("/messages/threads", response_model=List[MessageThread])
async def get_threads(user: dict = Depends(get_current_user)):
    query = {"participants": user['id']}
    threads = await db.message_threads.find(query, {"_id": 0}).to_list(1000)
    return threads

@api_router.get("/messages/threads/{thread_id}/messages", response_model=List[Message])
async def get_thread_messages(thread_id: str, user: dict = Depends(get_current_user)):
    thread = await db.message_threads.find_one({"id": thread_id})
    if not thread or user['id'] not in thread['participants']:
        raise HTTPException(status_code=403, detail="Access denied")
    
    messages = await db.messages.find({"thread_id": thread_id}, {"_id": 0}).sort("created_at", 1).to_list(1000)
    return messages

@api_router.post("/messages/threads/{thread_id}/messages", response_model=Message)
async def send_message(thread_id: str, input: MessageCreate, user: dict = Depends(get_current_user)):
    thread = await db.message_threads.find_one({"id": thread_id})
    if not thread:
        raise HTTPException(status_code=404, detail="Thread not found")
    
    # Add user to participants if not already
    if user['id'] not in thread['participants']:
        # Only allow staff/admin to join existing threads
        if user['role'] not in [UserRole.ADMIN.value, UserRole.STAFF.value]:
            raise HTTPException(status_code=403, detail="Access denied")
        await db.message_threads.update_one(
            {"id": thread_id},
            {"$push": {"participants": user['id']}}
        )
    
    message_id = str(uuid.uuid4())
    message_doc = {
        "id": message_id,
        "thread_id": thread_id,
        "sender_id": user['id'],
        "body": input.body,
        "attachments": [],
        "read_by": [user['id']],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.messages.insert_one(message_doc)
    
    # Notify other participants
    for participant_id in thread['participants']:
        if participant_id != user['id']:
            await create_notification(
                participant_id,
                "new_message",
                "New Message",
                f"{user['name']} sent you a message in '{thread['subject']}'"
            )
    
    return Message(**{k: v for k, v in message_doc.items() if k != '_id'})

# Notification Routes
@api_router.get("/notifications", response_model=List[Notification])
async def get_notifications(user: dict = Depends(get_current_user)):
    notifications = await db.notifications.find(
        {"user_id": user['id']},
        {"_id": 0}
    ).sort("created_at", -1).limit(50).to_list(50)
    return notifications

@api_router.patch("/notifications/{notif_id}/read")
async def mark_notification_read(notif_id: str, user: dict = Depends(get_current_user)):
    await db.notifications.update_one(
        {"id": notif_id, "user_id": user['id']},
        {"$set": {"read_at": datetime.now(timezone.utc).isoformat()}}
    )
    return {"success": True}

@api_router.post("/notifications/project-document")
async def notify_project_document(data: dict, user: dict = Depends(get_current_user)):
    # Notify admins about project document upload
    admins = await db.users.find({"role": UserRole.ADMIN.value}, {"_id": 0}).to_list(1000)
    for admin in admins:
        await create_notification(
            admin['id'],
            "project_document",
            "Project Document Uploaded",
            f"{user['name']} uploaded '{data['document_name']}' for project '{data['project_title']}'."
        )
    return {"success": True}

# Admin Routes
@api_router.get("/admin/stats")
async def get_admin_stats(user: dict = Depends(get_current_user)):
    await require_role(user, [UserRole.ADMIN])
    
    total_users = await db.users.count_documents({})
    total_events = await db.events.count_documents({"status": EventStatus.PUBLISHED.value})
    total_projects = await db.projects.count_documents({})
    total_orders = await db.orders.count_documents({"status": OrderStatus.PAID.value})
    
    # Calculate revenue
    orders = await db.orders.find({"status": OrderStatus.PAID.value}, {"_id": 0}).to_list(10000)
    total_revenue = sum(o['total_amount'] for o in orders)
    
    return {
        "total_users": total_users,
        "total_events": total_events,
        "total_projects": total_projects,
        "total_orders": total_orders,
        "total_revenue": total_revenue
    }

@api_router.get("/admin/users", response_model=List[User])
async def get_all_users(user: dict = Depends(get_current_user)):
    await require_role(user, [UserRole.ADMIN])
    users = await db.users.find({}, {"_id": 0, "password_hash": 0}).to_list(1000)
    return users

@api_router.patch("/admin/users/{user_id}/role")
async def update_user_role(user_id: str, role: UserRole, user: dict = Depends(get_current_user)):
    await require_role(user, [UserRole.ADMIN])
    
    await db.users.update_one({"id": user_id}, {"$set": {"role": role.value}})
    await create_audit_log(user['id'], "UPDATE_ROLE", "user", user_id, {"role": role.value})
    
    return {"success": True}

@api_router.get("/admin/audit-logs", response_model=List[AuditLog])
async def get_audit_logs(user: dict = Depends(get_current_user)):
    await require_role(user, [UserRole.ADMIN])
    logs = await db.audit_logs.find({}, {"_id": 0}).sort("created_at", -1).limit(100).to_list(100)
    return logs

# Health check
@api_router.get("/")
async def root():
    return {"message": "TICSPL Hub API", "status": "active"}

# Debug endpoint to check document details
@api_router.get("/debug/documents/{doc_id}")
async def debug_document(doc_id: str, user: dict = Depends(get_current_user)):
    doc = await db.documents.find_one({"id": doc_id})
    if not doc:
        return {"error": "Document not found"}
    
    file_path = Path(doc['file_path'])
    return {
        "document": {k: v for k, v in doc.items() if k != '_id'},
        "file_exists": file_path.exists(),
        "file_path": str(file_path),
        "user_role": user['role'],
        "user_id": user['id']
    }

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()