# TICSPL Hub - Event Management & Project Submission Platform

A full-stack web application for managing events, project submissions, and user notifications with role-based access control.

## Features

- **Event Management**: Create, edit, and manage events with multiple ticket types
- **Project Submissions**: Upload and manage project documents with file attachments
- **Ticket System**: Book tickets for events with QR code generation
- **Document Management**: View and download documents with permission-based access
- **Notification System**: Real-time notifications for admins and users
- **Role-based Access**: Admin and user roles with different permissions

## Tech Stack

**Backend:**
- FastAPI (Python)
- MongoDB with Motor (async driver)
- JWT Authentication
- File upload handling

**Frontend:**
- React.js
- Material-UI
- Axios for API calls
- QR code generation

## Prerequisites

- Python 3.8+
- Node.js 16+
- MongoDB (local installation or MongoDB Atlas)

## Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/ticspl-hub.git
cd ticspl-hub
```

### 2. Backend Setup

#### Install Python Dependencies

```bash
cd backend
pip install -r requirements.txt
```

#### Environment Configuration

Create a `.env` file in the `backend` directory:

```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=ticspl_hub
JWT_SECRET=your-super-secret-jwt-key-here
JWT_ALGORITHM=HS256
```

**For MongoDB Atlas (cloud):**
```env
MONGO_URL=mongodb+srv://username:password@cluster.mongodb.net/
DB_NAME=ticspl_hub
JWT_SECRET=your-super-secret-jwt-key-here
JWT_ALGORITHM=HS256
```

#### Database Setup

1. **Start MongoDB** (if using local installation):
   ```bash
   mongod
   ```

2. **Seed the database with demo users**:
   ```bash
   python simple_seed.py
   ```

3. **Seed demo events** (optional):
   ```bash
   python seed_events.py
   ```

4. **Create demo documents** (optional):
   ```bash
   python create_demo_files.py
   ```

#### Start Backend Server

```bash
python server.py
```

The backend will run on `http://localhost:8000`

### 3. Frontend Setup

#### Install Dependencies

```bash
cd frontend
npm install
```

#### Start Frontend Server

```bash
npm start
```

The frontend will run on `http://localhost:3000`

## Getting Started

### Demo Credentials

After running the seed script, you can login with these pre-created accounts:

**Admin Account:**
- Email: `admin@demo.com`
- Password: `Demo@1234`

**Regular User Account:**
- Email: `user@demo.com`
- Password: `Demo@1234`

**Additional User:**
- Email: `priya@example.com`
- Password: `Demo@1234`

### Creating New Accounts

You can also create new user accounts:

1. Navigate to `http://localhost:3000`
2. Click "Register" on the login page
3. Fill out the registration form with your details
4. After successful registration, use your new credentials to login
5. New accounts are created with "USER" role by default

## Project Structure

```
ticspl-hub-main/
├── backend/
│   ├── server.py              # Main FastAPI application
│   ├── simple_seed.py         # Database seeding script
│   ├── seed_events.py         # Demo events creation
│   ├── create_demo_files.py   # Demo documents creation
│   ├── requirements.txt       # Python dependencies
│   ├── uploads/               # File upload directory
│   └── .env                   # Environment variables
├── frontend/
│   ├── src/
│   │   ├── components/        # Reusable components
│   │   ├── pages/            # Page components
│   │   └── App.js            # Main React component
│   ├── package.json          # Node.js dependencies
│   └── public/               # Static files
└── README.md
```

## API Endpoints

### Authentication
- `POST /auth/login` - User login
- `POST /auth/register` - User registration

### Events
- `GET /events` - List all events
- `POST /events` - Create event (admin only)
- `PUT /events/{id}` - Update event (admin only)
- `DELETE /events/{id}` - Delete event (admin only)

### Tickets
- `POST /tickets` - Book ticket
- `GET /my-tickets` - Get user's tickets

### Projects
- `POST /projects` - Submit project
- `GET /projects` - List projects (admin only)

### Documents
- `GET /documents` - List documents
- `GET /documents/{id}/view` - View document
- `GET /documents/{id}/download` - Download document

### Notifications
- `GET /notifications` - Get user notifications
- `PUT /notifications/{id}/read` - Mark notification as read

## Usage

1. **Admin Functions:**
   - Login with admin credentials
   - Create and manage events
   - Add ticket types with pricing
   - View project submissions
   - Manage documents

2. **User Functions:**
   - Register/Login
   - Browse and book event tickets
   - Submit projects with file attachments
   - View notifications
   - Download permitted documents

## File Upload

- Project documents are stored in `backend/uploads/documents/`
- Supported file types: PDF, DOC, DOCX, TXT, images
- Maximum file size: 10MB per file

## Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running locally or check Atlas connection string
- Verify database name and credentials in `.env` file

### Port Conflicts
- Backend default port: 8000
- Frontend default port: 3000
- Change ports in respective configuration files if needed

### File Upload Issues
- Ensure `backend/uploads/documents/` directory exists
- Check file permissions for upload directory

## Development

### Adding New Features
1. Backend: Add endpoints in `server.py`
2. Frontend: Create components in `src/components/` or pages in `src/pages/`
3. Update database schema as needed

### Database Schema
- Users: Authentication and role management
- Events: Event information and capacity
- Ticket Types: Pricing and availability
- Tickets: User bookings with QR codes
- Projects: Submissions with file attachments
- Documents: File metadata and permissions
- Notifications: User and admin notifications

## License

This project is for educational and demonstration purposes.