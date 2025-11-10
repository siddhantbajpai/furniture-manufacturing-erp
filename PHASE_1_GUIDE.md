# 🔐 PHASE 1: AUTHENTICATION & USERS - COMPLETE GUIDE

## ✅ WHAT'S BEEN IMPLEMENTED

### Backend (Express.js + Prisma)
- ✅ User model with UUID, roles, soft delete
- ✅ Password hashing with bcryptjs
- ✅ JWT token generation & verification
- ✅ Auth middleware (protect, authorize, optionalAuth)
- ✅ User controller with all CRUD operations
- ✅ Validation utilities (email, phone, GST, PAN, etc.)
- ✅ Proper error handling & status codes

### Frontend (Next.js + React)
- ✅ AuthContext with useAuth hook
- ✅ AuthProvider wrapper in _app.js
- ✅ ProtectedRoute HOC for route protection
- ✅ Login page with full validation
- ✅ Register page with full validation
- ✅ API interceptor for automatic token injection
- ✅ Auto-logout on token expiry

---

## 🚀 HOW TO RUN & TEST

### Step 1: Start Backend Server

```bash
cd backend
npm install  # If not done yet
npm run dev
```

Expected output:
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🚀 Server running on port 5000
📍 API: http://localhost:5000/api
🌍 Environment: development
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### Step 2: Start Frontend Server

```bash
cd frontend
npm install  # If not done yet
npm run dev
```

Expected output:
```
> next dev
ready - started server on 0.0.0.0:3000, url: http://localhost:3000
```

### Step 3: Test in Browser

Open: http://localhost:3000

---

## 🧪 TESTING SCENARIOS

### Test 1: Register New User

**Steps:**
1. Click "Create account" link on login page
2. Fill in the form:
   - Name: `John Doe`
   - Email: `john@example.com`
   - Phone: `9876543210` (optional)
   - Password: `password123`
   - Confirm Password: `password123`
3. Click "Create Account"

**Expected Result:**
- ✅ Success toast: "Welcome, John Doe! Account created successfully 🎉"
- ✅ Redirects to dashboard
- ✅ User data saved in localStorage
- ✅ Token saved in localStorage

**What happens behind the scenes:**
```
Frontend → POST /api/users/register
Backend → Validates email format, password length
Backend → Hashes password with bcrypt
Backend → Creates user in database
Backend → Generates JWT token
Backend → Returns token + user data
Frontend → Saves to localStorage
Frontend → Redirects to dashboard
```

---

### Test 2: Login with Valid Credentials

**Steps:**
1. Go to login page (http://localhost:3000/login)
2. Enter:
   - Email: `john@example.com`
   - Password: `password123`
3. Click "Sign In"

**Expected Result:**
- ✅ Success toast: "Welcome back, John Doe! 🎉"
- ✅ Redirects to dashboard
- ✅ Dashboard shows user's name

---

### Test 3: Login with Invalid Email

**Steps:**
1. Enter email: `invalid-email`
2. Enter password: `password123`
3. Click "Sign In"

**Expected Result:**
- ❌ Error toast: "Valid email enter karein"
- ❌ Does NOT make API call

---

### Test 4: Login with Wrong Password

**Steps:**
1. Enter email: `john@example.com`
2. Enter password: `wrongpassword`
3. Click "Sign In"

**Expected Result:**
- ❌ Error toast: "Invalid email or password"
- ❌ Stays on login page

---

### Test 5: Protected Route Access

**Steps:**
1. Open DevTools (F12)
2. Go to Application → LocalStorage
3. Delete the `token` entry
4. Refresh page or navigate to dashboard

**Expected Result:**
- ✅ Redirects to login page automatically
- ✅ Shows loading spinner briefly

---

### Test 6: Token Expiry Simulation

**Steps:**
1. Login successfully
2. Open DevTools → Application → LocalStorage
3. Modify the `token` value (change any character)
4. Try to navigate to dashboard or refresh

**Expected Result:**
- ✅ Auto-logout triggered
- ✅ Redirects to login page
- ✅ Toast: "Token expired. Please login again"

---

### Test 7: Show/Hide Password Toggle

**Steps:**
1. Go to login page
2. Enter password: `password123`
3. Click eye icon to show password
4. Verify password is visible
5. Click eye icon again to hide

**Expected Result:**
- ✅ Password visibility toggles correctly

---

## 📝 API ENDPOINTS (TESTING WITH POSTMAN/CURL)

### 1. Register User

```bash
POST http://localhost:5000/api/users/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "9876543210",
  "role": "staff"
}
```

**Success Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "uuid-here",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "9876543210",
      "role": "staff",
      "isActive": true,
      "createdAt": "2024-11-07T..."
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### 2. Login User

```bash
POST http://localhost:5000/api/users/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid-here",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "9876543210",
      "role": "staff"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### 3. Get Current User (Protected)

```bash
GET http://localhost:5000/api/users/me
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "uuid-here",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "9876543210",
    "role": "staff",
    "isActive": true
  }
}
```

---

### 4. Get All Users (Admin Only)

```bash
GET http://localhost:5000/api/users?role=staff&search=john
Authorization: Bearer admin-token-here
```

**Success Response (200):**
```json
{
  "success": true,
  "message": "Users fetched successfully",
  "data": [
    {
      "id": "uuid-here",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "staff",
      "isActive": true,
      "_count": {
        "createdClients": 5,
        "createdOrders": 12
      }
    }
  ],
  "total": 1
}
```

---

### 5. Update User (Admin Only)

```bash
PUT http://localhost:5000/api/users/uuid-here
Authorization: Bearer admin-token-here
Content-Type: application/json

{
  "name": "John Updated",
  "phone": "9876543211",
  "role": "manager",
  "isActive": true
}
```

---

### 6. Delete User (Admin Only - Soft Delete)

```bash
DELETE http://localhost:5000/api/users/uuid-here
Authorization: Bearer admin-token-here
```

---

## 🔑 KEY FEATURES EXPLAINED

### 1. JWT Token Structure

```javascript
// Token contains:
{
  userId: "uuid-here",
  id: "uuid-here",
  email: "john@example.com",
  role: "staff",
  iat: 1699344000,
  exp: 1700000000
}
```

**Token expires in:** 7 days (configurable in .env)

---

### 2. Password Hashing

```javascript
// Frontend sends: password123
// Backend hashes with bcrypt (10 rounds)
// Database stores: $2a$10$...encrypted...

// On login:
// Frontend sends: password123
// Backend compares with stored hash
// If match → Login successful
```

---

### 3. Protected Routes

```javascript
// Example: Dashboard page
export default ProtectedRoute(Dashboard);

// What happens:
// 1. Check if token exists in localStorage
// 2. If not → Redirect to /login
// 3. If yes → Fetch user profile from /api/users/me
// 4. If valid → Show dashboard
// 5. If invalid → Logout and redirect to /login
```

---

### 4. Role-Based Access Control

```javascript
// Admin-only page:
export default ProtectedRoute(AdminPanel, { requiredRole: 'admin' });

// Multiple roles allowed:
export default ProtectedRoute(OrdersPage, { 
  allowedRoles: ['admin', 'manager', 'staff'] 
});

// If user role doesn't match → Redirect to /unauthorized
```

---

## 🐛 COMMON ISSUES & SOLUTIONS

### Issue 1: "Not authorized. Please login first"

**Cause:** Token not sent in request header

**Solution:**
- Check if token is saved in localStorage
- Check if API interceptor is working
- Verify Authorization header format: `Bearer token-here`

---

### Issue 2: "Invalid email format"

**Cause:** Email validation failed

**Solution:**
- Use proper email format: `user@example.com`
- Not accepted: `a@a`, `user@`, `@example.com`

---

### Issue 3: "Password must be at least 6 characters"

**Cause:** Password too short

**Solution:**
- Use minimum 6 characters
- Example: `password123`

---

### Issue 4: "Email already registered"

**Cause:** Email already exists in database

**Solution:**
- Use a different email
- Or login with existing email

---

### Issue 5: CORS Error

**Cause:** Frontend and backend on different origins

**Solution:**
- Verify backend CORS config in server.js
- Check FRONTEND_URL in .env
- Should be: `http://localhost:3000`

---

## 📊 DATABASE SCHEMA (User Model)

```prisma
model User {
  id            String    @id @default(uuid())
  email         String    @unique
  password      String    // Bcrypt hashed
  name          String
  phone         String?
  role          String    @default("staff")  // admin, manager, staff, production, qc
  
  isActive      Boolean   @default(true)
  isDeleted     Boolean   @default(false)
  
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  deletedAt     DateTime?
  
  // Relations
  createdClients    Client[]  @relation("CreatedBy")
  createdOrders     Order[]   @relation("OrderCreatedBy")
  approvedDesigns   Order[]   @relation("DesignApprover")
  approvedCostings  Order[]   @relation("CostingApprover")
}
```

---

## 🎯 NEXT STEPS (Phase 2)

After Phase 1 is working perfectly:

1. **Fix Client Controller** - Replace integer IDs with UUID
2. **Implement Client CRUD** - Full client management
3. **Create Client Pages** - List, Add, Edit, Detail views
4. **Add createdBy tracking** - Track who created what

---

## 📚 USEFUL COMMANDS

```bash
# Backend
npm run dev              # Start development server
npm run prisma:migrate  # Run database migrations
npm run prisma:studio   # Open Prisma Studio (GUI)

# Frontend
npm run dev             # Start development server
npm run build           # Build for production
npm run start           # Start production server
```

---

## ✨ PRODUCTION CHECKLIST

- ✅ Password hashing with bcrypt
- ✅ JWT token with expiry
- ✅ Proper email validation
- ✅ Phone number validation
- ✅ Soft delete implementation
- ✅ Error handling
- ✅ CORS configured
- ✅ Protected routes
- ✅ Role-based access control
- ✅ Token refresh logic
- ✅ Auto-logout on token expiry
- ✅ Input sanitization

---

## 🎓 LEARNING NOTES

### Why UUID instead of Integer IDs?

```javascript
// ❌ Bad: Predictable
User 1, User 2, User 3...
Anyone can guess other user IDs

// ✅ Good: Unpredictable
550e8400-e29b-41d4-a716-446655440000
Impossible to guess
```

### Why Soft Delete?

```javascript
// ❌ Hard delete: Data lost forever
DELETE FROM users WHERE id = 1;
// Related data breaks, audit trail lost

// ✅ Soft delete: Keep data, mark as deleted
UPDATE users SET isDeleted = true WHERE id = 1;
// Data preserved, audit trail intact
```

### Why JWT Tokens?

```javascript
// ✅ Stateless: No server-side session storage needed
// ✅ Scalable: Works with multiple servers
// ✅ Mobile-friendly: Works with mobile apps
// ✅ CORS-friendly: Works across domains
```

---

## 🔗 USEFUL LINKS

- [JWT.io - JWT Debugger](https://jwt.io)
- [Bcrypt.js Documentation](https://www.npmjs.com/package/bcryptjs)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [Next.js Authentication](https://nextjs.org/docs/authentication)

---

**Phase 1 Status: ✅ COMPLETE & READY FOR TESTING**

Test all scenarios above and report any issues!
