# 🚀 QUICK START GUIDE

## Prerequisites

- Node.js 16+ installed
- PostgreSQL database (Aiven Cloud or local)
- Git installed

---

## 📦 Installation

### 1. Clone Repository
```bash
git clone <repository-url>
cd furniture-erp
```

### 2. Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Update .env with your database URL
# DATABASE_URL="postgresql://user:password@host:port/database"
# JWT_SECRET="your-secret-key"
# FRONTEND_URL="http://localhost:3000"
```

### 3. Database Setup
```bash
# Run migrations
npx prisma migrate dev

# Seed first admin user
npx prisma db seed

# Open Prisma Studio (optional)
npx prisma studio
```

### 4. Start Backend
```bash
npm run dev
# Server runs on http://localhost:5000
```

### 5. Frontend Setup (New Terminal)
```bash
cd frontend

# Install dependencies
npm install

# Create .env.local file
cp .env.example .env.local

# Update .env.local with backend URL
# NEXT_PUBLIC_API_URL="http://localhost:5000/api"
```

### 6. Start Frontend
```bash
npm run dev
# App runs on http://localhost:3000
```

---

## 🔐 First Time Setup

### 1. Access Application
- Open http://localhost:3000 in browser
- You'll see registration page (since no admin exists yet)

### 2. Create First Admin
- Fill registration form:
  - **Name**: Your Name
  - **Email**: admin@example.com
  - **Password**: Your Password (min 6 chars)
  - **Phone**: Your Phone (optional)
- Click "Create Account"
- You'll be logged in as admin

### 3. Login
- Go to http://localhost:3000/login
- Enter your admin credentials
- Click "Sign In"

---

## 📊 Default Admin Credentials (If Using Seed)

If you ran `npx prisma db seed`:

- **Email**: admin@furniture.com
- **Password**: Admin@123

---

## 🎯 Main Features

### 1. Dashboard
- http://localhost:3000/
- Overview of system

### 2. Clients
- http://localhost:3000/clients
- Create, view, edit, delete clients
- Search and filter

### 3. Materials
- http://localhost:3000/materials
- Manage materials and inventory
- Track stock levels
- Manage categories

### 4. Orders
- http://localhost:3000/orders
- Create and manage orders
- Track order status
- Manage Bill of Materials (BOM)

### 5. Production
- http://localhost:3000/production
- View job orders
- Track production progress
- Log production activities

### 6. Quality Control
- http://localhost:3000/quality
- Record quality checks
- Track inspection results

### 7. Dispatch
- http://localhost:3000/dispatch
- Manage shipments
- Track deliveries

### 8. Invoicing
- http://localhost:3000/invoices
- Create invoices
- Track payments

---

## 🔧 Common Commands

### Backend
```bash
cd backend

# Start development server
npm run dev

# Run migrations
npx prisma migrate dev

# Seed database
npx prisma db seed

# Open Prisma Studio
npx prisma studio

# Generate Prisma client
npx prisma generate

# View database
npx prisma db push
```

### Frontend
```bash
cd frontend

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint
```

---

## 🐛 Troubleshooting

### Issue: "Cannot connect to database"
**Solution**:
1. Check DATABASE_URL in .env
2. Verify PostgreSQL is running
3. Check database credentials
4. Verify network connectivity

### Issue: "Port 5000 already in use"
**Solution**:
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9  # Mac/Linux
netstat -ano | findstr :5000   # Windows
```

### Issue: "Port 3000 already in use"
**Solution**:
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9  # Mac/Linux
netstat -ano | findstr :3000   # Windows
```

### Issue: "Registration shows disabled"
**Solution**:
1. Admin user already exists
2. Ask admin to create your account
3. Or delete admin user from database and restart

### Issue: "Cannot login"
**Solution**:
1. Check email and password
2. Verify user exists in database
3. Check if user is active (isActive = true)
4. Check JWT_SECRET in backend .env

### Issue: "API returns 500 error"
**Solution**:
1. Check backend logs
2. Verify database connection
3. Check request format
4. Verify authentication token

### Issue: "Frontend shows blank page"
**Solution**:
1. Check browser console for errors
2. Verify NEXT_PUBLIC_API_URL in .env.local
3. Check if backend is running
4. Clear browser cache and reload

---

## 📝 Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql://user:password@host:port/database
JWT_SECRET=your-secret-key-change-this
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
PORT=5000
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

## 🔑 User Roles

- **Admin**: Full access, can create users
- **Manager**: Can manage orders and clients
- **Staff**: Can view and create records
- **Production**: Can manage job orders and production
- **QC**: Can manage quality checks

---

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication
All endpoints (except login/register) require JWT token:
```
Authorization: Bearer <token>
```

### Example Request
```bash
curl -X GET http://localhost:5000/api/clients \
  -H "Authorization: Bearer <token>"
```

### Response Format
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

---

## 🚀 Deployment

### Backend (Heroku)
```bash
cd backend
heroku create your-app-name
git push heroku main
heroku config:set DATABASE_URL=your-database-url
heroku config:set JWT_SECRET=your-secret
```

### Frontend (Vercel)
```bash
cd frontend
vercel
# Follow prompts
```

---

## 📞 Support

For issues:
1. Check error message in console
2. Review logs
3. Check database connection
4. Verify environment variables
5. Check API endpoint format

---

## ✅ Verification Checklist

After setup, verify:
- [ ] Backend running on port 5000
- [ ] Frontend running on port 3000
- [ ] Can access http://localhost:3000
- [ ] Can register first admin
- [ ] Can login with admin credentials
- [ ] Can access dashboard
- [ ] Can create clients
- [ ] Can create materials
- [ ] Can create orders
- [ ] Can view all pages without errors

---

**Happy coding! 🎉**

For detailed documentation, see:
- `CRITICAL_FIXES_IMPLEMENTATION.md` - Critical fixes and implementation
- `CODEBASE_AUDIT_REPORT.md` - Codebase audit and issues
- `COMPLETE_PROJECT_SUMMARY.md` - Complete project overview
