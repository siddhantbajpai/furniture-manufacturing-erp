# ⚡ QUICK START GUIDE - PHASE 1

## 🚀 Get Running in 5 Minutes

### Terminal 1: Start Backend

```bash
cd backend
npm install
npm run dev
```

**Expected Output:**
```
🚀 Server running on port 5000
📍 API: http://localhost:5000/api
```

### Terminal 2: Start Frontend

```bash
cd frontend
npm install
npm run dev
```

**Expected Output:**
```
ready - started server on 0.0.0.0:3000, url: http://localhost:3000
```

### Open Browser

```
http://localhost:3000
```

---

## 🧪 QUICK TEST (2 Minutes)

### 1. Register
- Click "Create account"
- Fill form:
  - Name: `Test User`
  - Email: `test@example.com`
  - Password: `password123`
  - Confirm: `password123`
- Click "Create Account"
- ✅ Should redirect to dashboard

### 2. Logout
- Click user menu (top right)
- Click "Logout"
- ✅ Should redirect to login

### 3. Login
- Email: `test@example.com`
- Password: `password123`
- Click "Sign In"
- ✅ Should show dashboard

### 4. Protected Route
- Open DevTools (F12)
- Go to Application → LocalStorage
- Delete `token` entry
- Refresh page
- ✅ Should redirect to login

---

## 📝 API TESTING (Postman/Curl)

### Register
```bash
curl -X POST http://localhost:5000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Get Current User (Protected)
```bash
curl -X GET http://localhost:5000/api/users/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## 🔑 Key Files

**Backend:**
- `src/controllers/user.controller.js` - User logic
- `src/routes/user.routes.js` - API routes
- `src/middleware/auth.middleware.js` - Auth protection

**Frontend:**
- `pages/login.js` - Login page
- `pages/register.js` - Register page
- `context/AuthContext.js` - Auth state
- `components/ProtectedRoute.js` - Route protection

---

## 📚 Full Documentation

- **PHASE_1_GUIDE.md** - Complete testing guide
- **AUTH_FLOW_DIAGRAM.md** - Visual diagrams
- **PHASE_1_SUMMARY.md** - Detailed summary

---

## ✅ Checklist

- [ ] Backend running on port 5000
- [ ] Frontend running on port 3000
- [ ] Can register new user
- [ ] Can login with credentials
- [ ] Can access dashboard when logged in
- [ ] Redirects to login when not authenticated
- [ ] Token saved in localStorage
- [ ] Can logout

---

## 🎉 Done!

Phase 1 is complete and ready for Phase 2.

**Next**: Phase 2 - Client Management (Refactored)
