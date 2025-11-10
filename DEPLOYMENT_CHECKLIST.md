# ✅ DEPLOYMENT CHECKLIST

## Pre-Deployment Tasks

### Database Setup
- [ ] PostgreSQL database created
- [ ] DATABASE_URL configured in backend/.env
- [ ] Run `npx prisma migrate dev`
- [ ] Run `npx prisma db seed`
- [ ] Verify admin user created
- [ ] Test database connection

### Backend Setup
- [ ] Node.js 16+ installed
- [ ] `npm install` completed
- [ ] .env file created with all variables
- [ ] JWT_SECRET configured
- [ ] FRONTEND_URL configured
- [ ] `npm run dev` starts without errors
- [ ] Health check endpoint responds: `curl http://localhost:5000/api/health`

### Frontend Setup
- [ ] Node.js 16+ installed
- [ ] `npm install` completed
- [ ] .env.local file created
- [ ] NEXT_PUBLIC_API_URL configured
- [ ] `npm run dev` starts without errors
- [ ] Can access http://localhost:3000

### Environment Variables

**Backend (.env)**
```
DATABASE_URL=postgresql://user:password@host:port/database
JWT_SECRET=your-secret-key-min-32-chars
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
PORT=5000
```

**Frontend (.env.local)**
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

## Functional Testing

### Authentication
- [ ] Can access registration page
- [ ] Registration shows disabled message (if admin exists)
- [ ] Can create first admin account
- [ ] Can login with admin credentials
- [ ] JWT token stored in localStorage
- [ ] Can access protected pages
- [ ] Logout clears token
- [ ] Cannot access protected pages without token

### User Management
- [ ] Admin can create new users
- [ ] New users can login
- [ ] Admin can view all users
- [ ] Admin can edit users
- [ ] Admin can delete users (soft delete)
- [ ] Deleted users cannot login
- [ ] User list shows all users

### Orders Management
- [ ] Can create new order
- [ ] Can view orders list
- [ ] Can search orders by number
- [ ] Can filter by status
- [ ] Can filter by priority
- [ ] Can view order details
- [ ] Can update order status
- [ ] Can manage BOM items
- [ ] Order numbers generated correctly

### Client Management
- [ ] Can create new client
- [ ] Can view clients list
- [ ] Can search clients
- [ ] Can view client details
- [ ] Can edit client
- [ ] Can delete client
- [ ] Client codes generated correctly

### Material Management
- [ ] Can create materials
- [ ] Can manage categories
- [ ] Can track inventory
- [ ] Low stock indicators work
- [ ] Can adjust stock
- [ ] Material codes generated correctly

### Production Management
- [ ] Can create job orders
- [ ] Can view production list
- [ ] Can update job order status
- [ ] Can add production logs
- [ ] Can view production logs

### Quality Control
- [ ] Can create quality checks
- [ ] Can view quality checks list
- [ ] Can record pass/fail
- [ ] Can log defects
- [ ] Pass rate calculated correctly

### Dispatch Management
- [ ] Can create dispatch records
- [ ] Can view dispatch list
- [ ] Can update dispatch status
- [ ] Can track shipments

### Invoicing & Payments
- [ ] Can create invoices
- [ ] Can view invoices list
- [ ] Tax calculated correctly
- [ ] Can record payments
- [ ] Payment history tracked
- [ ] Balance calculated correctly

---

## Error Handling Testing

### API Errors
- [ ] 400 Bad Request for invalid input
- [ ] 401 Unauthorized for missing token
- [ ] 403 Forbidden for insufficient permissions
- [ ] 404 Not Found for missing resources
- [ ] 409 Conflict for duplicate data
- [ ] 500 Server errors logged properly

### Form Validation
- [ ] Required fields validated
- [ ] Email format validated
- [ ] Phone format validated
- [ ] Password strength validated
- [ ] Duplicate prevention works
- [ ] Error messages display

### Network Errors
- [ ] Handles connection timeout
- [ ] Handles server unavailable
- [ ] Shows retry option
- [ ] Graceful error messages

---

## Security Testing

### Authentication
- [ ] Passwords hashed with bcrypt
- [ ] JWT tokens expire after 7 days
- [ ] Tokens not exposed in logs
- [ ] Tokens stored securely

### Authorization
- [ ] Admin-only endpoints protected
- [ ] Role-based access enforced
- [ ] Cannot access other user's data
- [ ] Cannot modify without permission

### Data Protection
- [ ] Soft delete implemented
- [ ] Audit trails maintained
- [ ] UUIDs used for all IDs
- [ ] Sensitive data not logged

### Input Validation
- [ ] SQL injection prevented
- [ ] XSS attacks prevented
- [ ] CSRF tokens used
- [ ] Input sanitized

---

## Performance Testing

### Load Testing
- [ ] Can handle 100 concurrent users
- [ ] Response time < 2 seconds
- [ ] Database queries optimized
- [ ] No memory leaks

### Database
- [ ] Indexes created on key fields
- [ ] Queries optimized
- [ ] Connection pooling working
- [ ] Backups configured

### Frontend
- [ ] Page loads < 3 seconds
- [ ] Images optimized
- [ ] CSS/JS minified
- [ ] No console errors

---

## Browser Compatibility

- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile browsers

---

## Deployment Steps

### 1. Backend Deployment (Heroku Example)
```bash
cd backend
heroku create your-app-name
git push heroku main
heroku config:set DATABASE_URL=your-database-url
heroku config:set JWT_SECRET=your-secret-key
heroku config:set FRONTEND_URL=https://your-frontend-url
```

### 2. Frontend Deployment (Vercel Example)
```bash
cd frontend
vercel
# Follow prompts
# Set NEXT_PUBLIC_API_URL to production backend URL
```

### 3. Database Backup
```bash
# Create backup
pg_dump your-database > backup.sql

# Verify backup
psql your-database < backup.sql
```

### 4. Monitoring Setup
- [ ] Error tracking (Sentry)
- [ ] Performance monitoring (New Relic)
- [ ] Uptime monitoring (UptimeRobot)
- [ ] Log aggregation (LogRocket)

---

## Post-Deployment

### Verification
- [ ] Application accessible
- [ ] All pages load
- [ ] API endpoints respond
- [ ] Database connected
- [ ] Emails sending (if configured)
- [ ] Backups running

### Monitoring
- [ ] Error logs monitored
- [ ] Performance metrics tracked
- [ ] User activity logged
- [ ] Alerts configured

### Documentation
- [ ] API documentation updated
- [ ] User manual provided
- [ ] Admin guide provided
- [ ] Troubleshooting guide available

### Support
- [ ] Support email configured
- [ ] Help documentation available
- [ ] FAQ page created
- [ ] Contact form working

---

## Rollback Plan

If deployment fails:

1. **Immediate**
   - [ ] Revert to previous version
   - [ ] Notify users
   - [ ] Document issue

2. **Investigation**
   - [ ] Check error logs
   - [ ] Verify database
   - [ ] Check API responses
   - [ ] Review recent changes

3. **Resolution**
   - [ ] Fix identified issue
   - [ ] Test thoroughly
   - [ ] Deploy again
   - [ ] Verify working

---

## Sign-Off

- [ ] Project Manager: _________________ Date: _______
- [ ] Backend Lead: _________________ Date: _______
- [ ] Frontend Lead: _________________ Date: _______
- [ ] QA Lead: _________________ Date: _______
- [ ] DevOps Lead: _________________ Date: _______

---

## Notes

```
_________________________________________________________________

_________________________________________________________________

_________________________________________________________________

_________________________________________________________________
```

---

**Deployment Date**: _______________
**Deployed By**: _______________
**Version**: 1.0.0
**Status**: ✅ READY FOR PRODUCTION
