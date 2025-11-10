# 🔐 AUTHENTICATION FLOW DIAGRAM

## 1. REGISTRATION FLOW

```
┌─────────────────────────────────────────────────────────────────┐
│                     USER REGISTRATION                            │
└─────────────────────────────────────────────────────────────────┘

FRONTEND (Next.js)                    BACKEND (Express)
    │                                      │
    ├─ User fills form                    │
    │  (name, email, password)            │
    │                                      │
    ├─ Validation (client-side)          │
    │  ✓ Email format                     │
    │  ✓ Password length (6+ chars)       │
    │  ✓ Passwords match                  │
    │                                      │
    ├─ POST /api/users/register ────────→ │
    │  {                                   │
    │    name: "John",                     │
    │    email: "john@example.com",        │
    │    password: "password123"           │
    │  }                                   │
    │                                      ├─ Validation (server-side)
    │                                      │  ✓ Email format
    │                                      │  ✓ Email unique?
    │                                      │  ✓ Password strength
    │                                      │
    │                                      ├─ Hash password with bcrypt
    │                                      │  password123 → $2a$10$...
    │                                      │
    │                                      ├─ Create user in database
    │                                      │  INSERT INTO users...
    │                                      │
    │                                      ├─ Generate JWT token
    │                                      │  {
    │                                      │    userId: "uuid",
    │                                      │    email: "john@example.com",
    │                                      │    role: "staff",
    │                                      │    exp: 1700000000
    │                                      │  }
    │                                      │
    │ ← 201 Created + token + user ────── │
    │  {                                   │
    │    success: true,                    │
    │    data: {                           │
    │      token: "eyJhbGc...",            │
    │      user: { id, name, email }      │
    │    }                                 │
    │  }                                   │
    │                                      │
    ├─ Save token to localStorage         │
    │  localStorage.setItem('token', ...)  │
    │                                      │
    ├─ Save user data to localStorage     │
    │  localStorage.setItem('user', ...)   │
    │                                      │
    ├─ Show success toast                 │
    │  "Welcome, John! 🎉"                │
    │                                      │
    └─ Redirect to dashboard ────────────→ /
```

---

## 2. LOGIN FLOW

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER LOGIN                                │
└─────────────────────────────────────────────────────────────────┘

FRONTEND                              BACKEND
    │                                      │
    ├─ User enters email & password       │
    │                                      │
    ├─ Validation (client-side)          │
    │  ✓ Email not empty                  │
    │  ✓ Password not empty               │
    │  ✓ Email format valid               │
    │                                      │
    ├─ POST /api/users/login ───────────→ │
    │  {                                   │
    │    email: "john@example.com",        │
    │    password: "password123"           │
    │  }                                   │
    │                                      ├─ Find user by email
    │                                      │  SELECT * FROM users
    │                                      │  WHERE email = ?
    │                                      │
    │                                      ├─ User found?
    │                                      │  ├─ NO → Return 401
    │                                      │  └─ YES → Continue
    │                                      │
    │                                      ├─ User active?
    │                                      │  ├─ NO → Return 401
    │                                      │  └─ YES → Continue
    │                                      │
    │                                      ├─ Compare passwords
    │                                      │  bcrypt.compare(
    │                                      │    "password123",
    │                                      │    "$2a$10$..."
    │                                      │  )
    │                                      │
    │                                      ├─ Password match?
    │                                      │  ├─ NO → Return 401
    │                                      │  └─ YES → Continue
    │                                      │
    │                                      ├─ Generate JWT token
    │                                      │  (same as registration)
    │                                      │
    │ ← 200 OK + token + user ──────────── │
    │                                      │
    ├─ Save token to localStorage         │
    ├─ Save user data to localStorage     │
    ├─ Show success toast                 │
    └─ Redirect to dashboard              │
```

---

## 3. PROTECTED ROUTE ACCESS FLOW

```
┌─────────────────────────────────────────────────────────────────┐
│                   ACCESSING PROTECTED PAGE                       │
└─────────────────────────────────────────────────────────────────┘

USER BROWSER                          FRONTEND                BACKEND
    │                                      │                      │
    ├─ Navigate to /dashboard             │                      │
    │                                      │                      │
    │                                      ├─ Check localStorage  │
    │                                      │  ├─ Token exists?    │
    │                                      │  │  ├─ NO → Redirect to /login
    │                                      │  │  └─ YES → Continue
    │                                      │  │                    │
    │                                      │  ├─ Show loading...   │
    │                                      │  │                    │
    │                                      │  ├─ GET /api/users/me │
    │                                      │  │  with token ──────→│
    │                                      │  │                    │
    │                                      │  │                    ├─ Verify JWT token
    │                                      │  │                    │  ├─ Valid?
    │                                      │  │                    │  │  ├─ NO → Return 401
    │                                      │  │                    │  │  └─ YES → Continue
    │                                      │  │                    │
    │                                      │  │                    ├─ Find user by ID
    │                                      │  │                    │
    │                                      │  │                    ├─ User active?
    │                                      │  │                    │  ├─ NO → Return 401
    │                                      │  │                    │  └─ YES → Continue
    │                                      │  │                    │
    │                                      │  │ ← 200 + user data ─│
    │                                      │  │                    │
    │                                      │  ├─ Update state     │
    │                                      │  ├─ Hide loading     │
    │                                      │  │                    │
    │ ← Show Dashboard ────────────────────┤                      │
    │                                      │                      │
```

---

## 4. API INTERCEPTOR FLOW

```
┌─────────────────────────────────────────────────────────────────┐
│              AUTOMATIC TOKEN INJECTION (INTERCEPTOR)             │
└─────────────────────────────────────────────────────────────────┘

FRONTEND CODE                         INTERCEPTOR
    │                                      │
    ├─ api.get('/clients') ────────────→  │
    │                                      ├─ Get token from localStorage
    │                                      │  const token = localStorage.getItem('token')
    │                                      │
    │                                      ├─ Add to request header
    │                                      │  Authorization: Bearer eyJhbGc...
    │                                      │
    │                                      ├─ Send request with token
    │                                      │  GET /api/clients
    │                                      │  Headers: {
    │                                      │    Authorization: "Bearer ..."
    │                                      │  }
    │                                      │
    │                                      ├─ Response received
    │                                      │  ├─ Status 200? → Return response
    │                                      │  ├─ Status 401? → Token invalid
    │                                      │  │  ├─ Clear localStorage
    │                                      │  │  ├─ Redirect to /login
    │                                      │  │  └─ Return error
    │                                      │  └─ Other status → Return error
    │                                      │
    │ ← Response ────────────────────────  │
    │
    └─ Handle response
```

---

## 5. TOKEN EXPIRY FLOW

```
┌─────────────────────────────────────────────────────────────────┐
│                    TOKEN EXPIRY HANDLING                         │
└─────────────────────────────────────────────────────────────────┘

TIME PASSES (7 days)
    │
    ├─ Token expires
    │  exp: 1700000000 (Nov 15)
    │  current: 1700100000 (Nov 16)
    │
    ├─ User tries to access protected page
    │
    ├─ Frontend sends request with expired token
    │
    ├─ Backend receives request
    │  ├─ Verify JWT
    │  ├─ Token expired? YES
    │  └─ Return 401 + "Token expired"
    │
    ├─ Frontend interceptor catches 401
    │  ├─ Clear localStorage
    │  ├─ Redirect to /login
    │  └─ Show toast: "Token expired. Please login again"
    │
    └─ User redirected to login page
```

---

## 6. ROLE-BASED ACCESS CONTROL

```
┌─────────────────────────────────────────────────────────────────┐
│              ROLE-BASED ACCESS CONTROL (RBAC)                   │
└─────────────────────────────────────────────────────────────────┘

USER ROLES:
├─ admin      → Full access to everything
├─ manager    → Can approve designs & costing
├─ staff      → Can create orders, clients
├─ production → Can update job orders
└─ qc         → Can perform quality checks

PROTECTED ROUTE EXAMPLES:

1. Any logged-in user:
   export default ProtectedRoute(Dashboard);
   
   ✓ admin can access
   ✓ manager can access
   ✓ staff can access
   ✓ production can access
   ✓ qc can access

2. Admin only:
   export default ProtectedRoute(AdminPanel, { requiredRole: 'admin' });
   
   ✓ admin can access
   ✗ manager cannot access → Redirect to /unauthorized
   ✗ staff cannot access → Redirect to /unauthorized

3. Multiple roles:
   export default ProtectedRoute(OrdersPage, { 
     allowedRoles: ['admin', 'manager', 'staff'] 
   });
   
   ✓ admin can access
   ✓ manager can access
   ✓ staff can access
   ✗ production cannot access
   ✗ qc cannot access
```

---

## 7. ERROR SCENARIOS

```
┌─────────────────────────────────────────────────────────────────┐
│                     ERROR HANDLING FLOW                          │
└─────────────────────────────────────────────────────────────────┘

SCENARIO 1: Invalid Email Format
    User enters: "invalidemail"
    ├─ Frontend validation catches it
    ├─ Show error: "Valid email enter karein"
    └─ No API call made

SCENARIO 2: Email Already Exists
    User enters: "existing@example.com"
    ├─ Frontend validation passes
    ├─ POST /api/users/register
    ├─ Backend checks: Email exists?
    ├─ Return 409 Conflict
    ├─ Frontend shows: "Email already registered"
    └─ User stays on register page

SCENARIO 3: Wrong Password
    User enters: "wrongpassword"
    ├─ Frontend validation passes
    ├─ POST /api/users/login
    ├─ Backend compares: Password match?
    ├─ NO → Return 401 Unauthorized
    ├─ Frontend shows: "Invalid email or password"
    └─ User stays on login page

SCENARIO 4: Account Deactivated
    User was active, then admin deactivated
    ├─ User tries to login
    ├─ Password is correct
    ├─ Backend checks: isActive = false?
    ├─ YES → Return 401
    ├─ Frontend shows: "Account is inactive. Contact administrator."
    └─ User cannot login

SCENARIO 5: Token Expired
    User logged in 7 days ago
    ├─ Token expires automatically
    ├─ User tries to access protected page
    ├─ Frontend sends request with expired token
    ├─ Backend returns 401
    ├─ Frontend clears localStorage
    ├─ Frontend redirects to /login
    └─ User must login again
```

---

## 📊 STATE FLOW DIAGRAM

```
┌──────────────────────────────────────────────────────────────┐
│                    AUTHENTICATION STATE                       │
└──────────────────────────────────────────────────────────────┘

                    ┌─────────────────┐
                    │  NOT LOGGED IN   │
                    │  user = null     │
                    │  token = null    │
                    └────────┬─────────┘
                             │
                    ┌────────▼────────┐
                    │ User registers  │
                    │ or logs in      │
                    └────────┬────────┘
                             │
                    ┌────────▼──────────────┐
                    │  LOGGED IN            │
                    │  user = { ... }       │
                    │  token = "eyJhbGc..." │
                    └────────┬──────────────┘
                             │
                    ┌────────┴────────┐
                    │                 │
         ┌──────────▼──────────┐  ┌──▼──────────────────┐
         │ User logs out       │  │ Token expires       │
         │ (manual)            │  │ (automatic)         │
         └──────────┬──────────┘  └──┬──────────────────┘
                    │                │
                    └────────┬───────┘
                             │
                    ┌────────▼─────────┐
                    │  NOT LOGGED IN   │
                    │  user = null     │
                    │  token = null    │
                    └──────────────────┘
```

---

## 🔐 SECURITY CHECKLIST

- ✅ Passwords hashed with bcrypt (10 rounds)
- ✅ JWT tokens signed with secret key
- ✅ Tokens expire after 7 days
- ✅ Tokens never stored in cookies (XSS safe)
- ✅ Tokens sent in Authorization header (CSRF safe)
- ✅ Password never returned in API responses
- ✅ Soft delete preserves audit trail
- ✅ Email validation prevents invalid entries
- ✅ Phone validation prevents invalid entries
- ✅ Input sanitization prevents injection attacks

---

**All flows are production-ready and follow security best practices! 🔒**
