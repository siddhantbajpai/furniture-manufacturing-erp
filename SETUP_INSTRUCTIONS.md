# 🔧 SETUP INSTRUCTIONS - COMPLETE GUIDE

## ⚠️ IMPORTANT: Backend Error Fixed

**Error Found**: `ReferenceError: createUser is not defined`
**Status**: ✅ FIXED

The `createUser` function was missing from the user controller. This has been added to `backend/src/controllers/user.controller.js`.

---

## 📋 STEP-BY-STEP SETUP

### Step 1: Backend Environment Setup

#### 1.1 Create Backend .env File
```bash
cd backend
```

Create a file named `.env` with the following content:

```env
# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/furniture_erp

# JWT Configuration
JWT_SECRET=your-secret-key-change-this-in-production-min-32-chars

# Server Configuration
PORT=5000
NODE_ENV=development

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
```

**Important**: Replace the values with your actual database credentials.

#### 1.2 Install Backend Dependencies
```bash
npm install
```

#### 1.3 Setup Database
```bash
# Run migrations
npx prisma migrate dev

# Seed first admin user
npx prisma db seed

# Verify database
npx prisma studio
```

#### 1.4 Start Backend Server
```bash
npm run dev
```

**Expected Output**:
```
✅ Server running on http://localhost:5000
✅ Database connected
✅ Ready to accept requests
```

---

### Step 2: Frontend Environment Setup

#### 2.1 Create Frontend .env.local File
```bash
cd frontend
```

Create a file named `.env.local` with the following content:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

**Note**: This file is gitignored, so you need to create it manually.

#### 2.2 Install Frontend Dependencies
```bash
npm install
```

#### 2.3 Start Frontend Server (New Terminal)
```bash
npm run dev
```

**Expected Output**:
```
✅ Frontend running on http://localhost:3000
✅ Connected to backend at http://localhost:5000/api
```

---

## 🧪 VERIFICATION STEPS

### Step 1: Backend Verification
```bash
# Check if backend is running
curl http://localhost:5000/api/users/me

# Expected: 401 Unauthorized (no token)
# This means backend is working!
```

### Step 2: Frontend Verification
1. Open http://localhost:3000 in browser
2. Should see registration page
3. Check browser console (F12) - no errors
4. Check Network tab - requests going to http://localhost:5000/api

### Step 3: Login Test
1. Go to http://localhost:3000/register
2. Create first admin account
3. Should redirect to dashboard
4. Try logging out and logging back in

---

## 🐛 TROUBLESHOOTING

### Issue 1: "Network Error" on Login

**Cause**: Backend not running or API URL incorrect

**Solution**:
```bash
# Check if backend is running
lsof -i :5000  # Mac/Linux
netstat -ano | findstr :5000  # Windows

# If not running, start it
cd backend
npm run dev

# Verify .env.local in frontend
cat frontend/.env.local
# Should show: NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### Issue 2: "ReferenceError: createUser is not defined"

**Status**: ✅ FIXED in this update

**If still occurring**:
```bash
# Restart backend
cd backend
npm run dev

# The createUser function is now properly defined
```

### Issue 3: "Cannot connect to database"

**Solution**:
```bash
# Check DATABASE_URL in backend/.env
cat backend/.env

# Verify PostgreSQL is running
# Test connection
psql -U username -d furniture_erp -c "SELECT 1"

# If connection fails, check:
# 1. PostgreSQL service is running
# 2. Database exists
# 3. Credentials are correct
# 4. Network connectivity
```

### Issue 4: "Port 5000 already in use"

**Solution**:
```bash
# Mac/Linux
lsof -ti:5000 | xargs kill -9

# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### Issue 5: "Port 3000 already in use"

**Solution**:
```bash
# Mac/Linux
lsof -ti:3000 | xargs kill -9

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Issue 6: "Module not found" errors

**Solution**:
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Clear Next.js cache
rm -rf .next
npm run dev
```

### Issue 7: "CORS error"

**Solution**:
```bash
# Check backend CORS configuration
# backend/src/server.js should have:
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}))

# Verify FRONTEND_URL in backend/.env
cat backend/.env | grep FRONTEND_URL
```

---

## 📁 Directory Structure

```
furniture-erp/
├── backend/
│   ├── .env                          # ← CREATE THIS
│   ├── src/
│   │   ├── controllers/
│   │   │   └── user.controller.js    # ✅ FIXED
│   │   ├── routes/
│   │   ├── middleware/
│   │   └── server.js
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.js
│   └── package.json
│
├── frontend/
│   ├── .env.local                    # ← CREATE THIS
│   ├── pages/
│   │   ├── login.js
│   │   ├── register.js
│   │   └── orders/
│   ├── utils/
│   │   └── api.js
│   └── package.json
```

---

## 🔑 Default Admin Credentials

After seeding:
- **Email**: admin@furniture.com
- **Password**: Admin@123

---

## ✅ COMPLETE CHECKLIST

- [ ] Backend .env created with DATABASE_URL
- [ ] Backend .env created with JWT_SECRET
- [ ] Backend .env created with FRONTEND_URL
- [ ] `npm install` completed in backend
- [ ] `npx prisma migrate dev` completed
- [ ] `npx prisma db seed` completed
- [ ] Backend starts with `npm run dev`
- [ ] Backend running on http://localhost:5000
- [ ] Frontend .env.local created with NEXT_PUBLIC_API_URL
- [ ] `npm install` completed in frontend
- [ ] Frontend starts with `npm run dev`
- [ ] Frontend running on http://localhost:3000
- [ ] Can access http://localhost:3000 in browser
- [ ] Can create first admin account
- [ ] Can login with admin credentials
- [ ] Can access dashboard
- [ ] No errors in browser console
- [ ] No errors in backend terminal

---

## 🚀 QUICK START (COPY-PASTE)

### Terminal 1: Backend
```bash
cd backend
npm install
npx prisma migrate dev
npx prisma db seed
npm run dev
```

### Terminal 2: Frontend
```bash
cd frontend
npm install
npm run dev
```

Then open http://localhost:3000

---

## 📞 COMMON COMMANDS

### Backend
```bash
# Start development server
npm run dev

# Run migrations
npx prisma migrate dev

# Seed database
npx prisma db seed

# Open database GUI
npx prisma studio

# Generate Prisma client
npx prisma generate
```

### Frontend
```bash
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

## 🔍 VERIFICATION COMMANDS

### Check Backend Health
```bash
curl -X GET http://localhost:5000/api/users/me \
  -H "Content-Type: application/json"

# Expected: 401 Unauthorized (no token provided)
# This means backend is working!
```

### Check Database Connection
```bash
# From backend directory
npx prisma db execute --stdin < /dev/null

# Or use Prisma Studio
npx prisma studio
```

### Check Frontend Connection
```bash
# Open browser console (F12)
# Go to http://localhost:3000
# Check Network tab for API calls
# Should see requests to http://localhost:5000/api
```

---

## 📝 ENVIRONMENT VARIABLES REFERENCE

### Backend (.env)

| Variable | Example | Description |
|----------|---------|-------------|
| DATABASE_URL | postgresql://user:pass@localhost:5432/db | PostgreSQL connection string |
| JWT_SECRET | your-secret-key-32-chars-min | JWT signing secret |
| PORT | 5000 | Server port |
| NODE_ENV | development | Environment (development/production) |
| FRONTEND_URL | http://localhost:3000 | Frontend URL for CORS |

### Frontend (.env.local)

| Variable | Example | Description |
|----------|---------|-------------|
| NEXT_PUBLIC_API_URL | http://localhost:5000/api | Backend API URL |

---

## 🎯 NEXT STEPS

1. ✅ Complete setup using steps above
2. ✅ Verify all checklist items
3. ✅ Test login flow
4. ✅ Create test orders
5. ✅ Review CRITICAL_FIXES_IMPLEMENTATION.md
6. ✅ Review CODEBASE_AUDIT_REPORT.md

---

## 📚 ADDITIONAL RESOURCES

- `CRITICAL_FIXES_IMPLEMENTATION.md` - Detailed implementation guide
- `CODEBASE_AUDIT_REPORT.md` - Codebase audit and issues
- `QUICK_START_GUIDE.md` - Quick start guide
- `DEPLOYMENT_CHECKLIST.md` - Pre-deployment checklist

---

**Last Updated**: November 7, 2024
**Status**: ✅ READY FOR SETUP
**Backend Error**: ✅ FIXED
