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

async def create_demo_files():
    client = AsyncIOMotorClient(mongo_url)
    db = client[db_name]
    
    print("Creating demo files and documents...")
    
    # Get admin user
    admin = await db.users.find_one({"role": "ADMIN"})
    if not admin:
        print("No admin user found!")
        return
    
    admin_id = admin['id']
    now = datetime.now(timezone.utc).isoformat()
    
    # Create upload directories
    upload_dir = Path(__file__).parent / 'uploads' / 'documents'
    upload_dir.mkdir(exist_ok=True, parents=True)
    
    # Create demo files with actual content
    demo_files = [
        {
            "filename": "entrepreneur_guide.txt",
            "title": "Entrepreneur Guide 2025",
            "content": """ENTREPRENEUR GUIDE 2025

Table of Contents:
1. Business Registration Process
2. Government Schemes and Funding
3. Legal Compliance Requirements
4. Tax Registration and Benefits
5. Marketing and Growth Strategies

Chapter 1: Business Registration Process
========================================
Starting a business in India requires proper registration with various government bodies.
Key steps include:
- Choose business structure (Sole Proprietorship, Partnership, LLP, Private Limited)
- Register with Registrar of Companies (ROC)
- Obtain PAN and TAN
- Register for GST if applicable
- Get necessary licenses and permits

Chapter 2: Government Schemes
============================
Various government schemes support entrepreneurs:
- Startup India Initiative
- MUDRA Loan Scheme
- Stand Up India
- PMEGP (Prime Minister's Employment Generation Programme)
- Credit Guarantee Fund Trust for Micro and Small Enterprises

For more information, visit official government portals.""",
            "visibility": "PUBLIC"
        },
        {
            "filename": "msme_schemes.txt",
            "title": "MSME Schemes & Benefits",
            "content": """MSME SCHEMES & BENEFITS

What is MSME?
=============
Micro, Small and Medium Enterprises (MSME) are classified based on investment in plant and machinery or equipment.

Classification:
- Micro Enterprise: Investment up to Rs. 1 crore
- Small Enterprise: Investment up to Rs. 10 crore  
- Medium Enterprise: Investment up to Rs. 50 crore

Key Benefits:
=============
1. Easy loan approval
2. Lower interest rates
3. Government subsidies
4. Tax benefits
5. Priority sector lending
6. Protection against delayed payments

Registration Process:
====================
1. Visit udyamregistration.gov.in
2. Fill Udyam Registration form
3. Provide Aadhaar and PAN details
4. Submit business details
5. Get Udyam Registration Certificate

Schemes Available:
==================
- Credit Linked Capital Subsidy Scheme
- Prime Minister's Employment Generation Programme
- Cluster Development Programme
- Marketing Support Scheme""",
            "visibility": "USER_ONLY"
        },
        {
            "filename": "project_template.txt",
            "title": "Project Report Template",
            "content": """PROJECT REPORT TEMPLATE

CONFIDENTIAL - FOR INTERNAL USE ONLY

Project Title: [Enter Project Name]
Prepared by: [Consultant Name]
Date: [Current Date]
Client: [Client Name]

EXECUTIVE SUMMARY
=================
[Brief overview of the project, objectives, and key recommendations]

PROJECT DETAILS
================
1. Project Background
2. Market Analysis
3. Technical Feasibility
4. Financial Projections
5. Risk Assessment
6. Implementation Timeline
7. Resource Requirements

FINANCIAL ANALYSIS
==================
- Initial Investment Required
- Revenue Projections
- Break-even Analysis
- Return on Investment (ROI)
- Cash Flow Projections

RECOMMENDATIONS
===============
[Key recommendations and next steps]

APPENDICES
==========
- Market Research Data
- Technical Specifications
- Financial Models
- Risk Mitigation Strategies

This template is proprietary and confidential.""",
            "visibility": "STAFF_ONLY"
        }
    ]
    
    # Clear existing demo documents
    await db.documents.delete_many({"title": {"$in": [f["title"] for f in demo_files]}})
    
    documents = []
    for file_info in demo_files:
        # Create actual file
        file_path = upload_dir / file_info["filename"]
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(file_info["content"])
        
        # Create document record
        doc_id = str(uuid.uuid4())
        doc = {
            "id": doc_id,
            "title": file_info["title"],
            "description": f"Demo document: {file_info['title']}",
            "file_path": str(file_path),
            "file_size": len(file_info["content"].encode('utf-8')),
            "mime_type": "text/plain",
            "visibility": file_info["visibility"],
            "allowed_user_ids": [],
            "uploaded_by": admin_id,
            "created_at": now
        }
        documents.append(doc)
    
    await db.documents.insert_many(documents)
    print(f"Created {len(documents)} demo documents with actual files")
    
    client.close()
    print("Demo files creation completed!")

if __name__ == "__main__":
    asyncio.run(create_demo_files())