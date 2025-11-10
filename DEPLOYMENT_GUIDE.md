# 🚀 Deployment Guide - Furniture ERP System

This guide will help you deploy your Furniture ERP system to production hosting services.

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Database Setup](#database-setup)
3. [Backend Deployment](#backend-deployment)
4. [Frontend Deployment](#frontend-deployment)
5. [Environment Variables](#environment-variables)
6. [Post-Deployment](#post-deployment)

---

## Prerequisites

Before deploying, ensure you have:
- ✅ GitHub account
- ✅ Vercel account (for frontend)
- ✅ Railway/Render account (for backend & database)
- ✅ All code pushed to GitHub repository

---

## 🗄️ Database Setup

### Option 1: Railway (Recommended)

1. **Go to [Railway.app](https://railway.app)**
2. **Sign in with GitHub**
3. **Create New Project** → **Provision PostgreSQL**
4. **Copy Database Connection String**:
   - Click on PostgreSQL service
   - Go to "Connect" tab
   - Copy the `DATABASE_URL`

Example:
```
postgresql://postgres:password@containers-us-west-xxx.railway.app:5432/railway
```

### Option 2: Render

1. **Go to [Render.com](https://render.com)**
2. **Create New PostgreSQL Database**
3. **Copy Internal Database URL**

### Option 3: Supabase

1. **Go to [Supabase.com](https://supabase.com)**
2. **Create New Project**
3. **Go to Settings → Database**
4. **Copy Connection String**

---

## 🔧 Backend Deployment

### Deploy to Railway

1. **Push your code to GitHub**

2. **Go to Railway Dashboard**
3. **Click "New Project"**
4. **Select "Deploy from GitHub repo"**
5. **Choose your repository**
6. **Select "backend" as root directory**

7. **Add Environment Variables**:
   - `DATABASE_URL`: (Copy from PostgreSQL service)
   - `JWT_SECRET`: Generate a secure random string
   - `FRONTEND_URL`: `https://your-frontend-url.vercel.app`
   - `PORT`: `5000`

8. **Add Custom Start Command**:
   ```bash
   npx prisma migrate deploy && npm start
   ```

9. **Deploy**
   - Railway will automatically deploy
   - Note the deployed URL (e.g., `https://furniture-erp-backend.up.railway.app`)

### Deploy to Render

1. **Go to Render Dashboard**
2. **New → Web Service**
3. **Connect your GitHub repository**
4. **Configure**:
   - **Name**: `furniture-erp-backend`
   - **Root Directory**: `backend`
   - **Environment**: `Node`
   - **Build Command**: `npm install && npx prisma generate`
   - **Start Command**: `npx prisma migrate deploy && npm start`

5. **Add Environment Variables**:
   - Same as Railway above

6. **Create Web Service**

---

## 🎨 Frontend Deployment

### Deploy to Vercel (Recommended)

1. **Go to [Vercel.com](https://vercel.com)**
2. **Sign in with GitHub**
3. **Import Project**
4. **Select your repository**

5. **Configure Project**:
   - **Framework Preset**: Next.js
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`

6. **Environment Variables**:
   ```
   NEXT_PUBLIC_API_URL=https://your-backend-url.railway.app
   ```

7. **Deploy**
   - Vercel will automatically deploy
   - Note your deployed URL

8. **Update Backend FRONTEND_URL**:
   - Go back to Railway/Render
   - Update `FRONTEND_URL` environment variable
   - Use your Vercel URL

### Deploy to Netlify

1. **Go to Netlify Dashboard**
2. **New Site from Git**
3. **Connect to GitHub**
4. **Configure**:
   - **Base Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Publish Directory**: `.next`

5. **Add Environment Variable**:
   ```
   NEXT_PUBLIC_API_URL=https://your-backend-url.railway.app
   ```

---

## 🔐 Environment Variables Reference

### Backend Environment Variables

```env
# Required
DATABASE_URL="postgresql://user:password@host:5432/database"
JWT_SECRET="your-super-secret-jwt-key-minimum-32-characters-long"
FRONTEND_URL="https://your-frontend-url.vercel.app"

# Optional
PORT=5000
NODE_ENV=production
```

### Frontend Environment Variables

```env
# Required
NEXT_PUBLIC_API_URL=https://your-backend-url.railway.app
```

---

## 🔑 Generate Secure JWT Secret

**Option 1: Online Generator**
```
Visit: https://randomkeygen.com/
Use: 256-bit WPA Key
```

**Option 2: Using Node.js**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Option 3: Using OpenSSL**
```bash
openssl rand -hex 32
```

---

## 📋 Post-Deployment Checklist

### 1. Run Database Migrations

**If using Railway:**
```bash
# Railway will automatically run migrations on deploy
# Check logs to ensure migrations completed successfully
```

**Manual Migration (if needed):**
```bash
# Connect to your deployment
npx prisma migrate deploy
```

### 2. Seed Admin User

**Option A: Using Railway CLI**
```bash
railway run npx prisma db seed
```

**Option B: API Endpoint**
- Create a temporary admin user endpoint
- Call it once after deployment
- Remove the endpoint

### 3. Test Deployment

1. **Visit Frontend URL**: `https://your-app.vercel.app`
2. **Test Login**: 
   - Email: `admin@furniture.com`
   - Password: `Admin@123`
3. **Test API**: `https://your-backend.railway.app/api/health`
4. **Check All Features**:
   - Client management
   - Material management
   - Order management
   - Production tracking
   - Quality checks

### 4. Update README

Update your GitHub README.md with:
- Live Demo URL: `https://your-app.vercel.app`
- API Base URL: `https://your-backend.railway.app/api`
- Demo Credentials (if applicable)

---

## 🛡️ Security Best Practices

### 1. Environment Variables
- ✅ Never commit `.env` files
- ✅ Use strong JWT secrets (32+ characters)
- ✅ Use environment-specific URLs

### 2. Database
- ✅ Enable SSL for database connections
- ✅ Use connection pooling
- ✅ Regular backups

### 3. API
- ✅ Enable CORS only for your frontend domain
- ✅ Use HTTPS for all connections
- ✅ Implement rate limiting (optional)

### 4. Frontend
- ✅ Never expose API keys in frontend code
- ✅ Use environment variables for sensitive data
- ✅ Enable HTTPS

---

## 🔄 Continuous Deployment

Both Vercel and Railway support automatic deployments:

1. **Push to GitHub**:
   ```bash
   git add .
   git commit -m "Your commit message"
   git push origin main
   ```

2. **Automatic Deployment**:
   - Vercel detects changes and redeploys frontend
   - Railway detects changes and redeploys backend
   - No manual intervention needed

---

## 🐛 Troubleshooting

### Frontend Can't Connect to Backend

**Solution**:
1. Check `NEXT_PUBLIC_API_URL` is correct
2. Check backend CORS settings
3. Ensure backend is deployed and running
4. Check browser console for errors

### Database Connection Errors

**Solution**:
1. Verify `DATABASE_URL` is correct
2. Check database is running
3. Ensure SSL mode is configured
4. Check Prisma migrations

### Build Failures

**Solution**:
1. Check build logs
2. Ensure all dependencies are in `package.json`
3. Verify Node.js version compatibility
4. Clear build cache and redeploy

### Authentication Issues

**Solution**:
1. Verify `JWT_SECRET` is set
2. Check token expiry settings
3. Clear browser cookies
4. Verify CORS settings

---

## 📊 Monitoring

### Railway Monitoring
- View logs in Railway dashboard
- Monitor CPU/Memory usage
- Track deployment history

### Vercel Monitoring
- View deployment logs
- Monitor performance
- Track build times

### Database Monitoring
- Check connection pool usage
- Monitor query performance
- Set up alerts for issues

---

## 💰 Cost Estimation

### Free Tier Options

**Vercel (Frontend)**:
- ✅ Free: Personal projects
- ✅ 100GB bandwidth/month
- ✅ Unlimited deployments

**Railway (Backend + Database)**:
- ✅ Free: $5 credit/month
- ✅ Enough for small projects
- 💰 ~$5-10/month for production

**Render (Alternative)**:
- ✅ Free tier available
- 💰 $7/month for web services
- 💰 $7/month for PostgreSQL

---

## 🔗 Useful Links

- [Vercel Documentation](https://vercel.com/docs)
- [Railway Documentation](https://docs.railway.app)
- [Render Documentation](https://render.com/docs)
- [Prisma Deployment](https://www.prisma.io/docs/guides/deployment)
- [Next.js Deployment](https://nextjs.org/docs/deployment)

---

## 📞 Need Help?

If you encounter issues:
1. Check deployment logs
2. Review this guide
3. Search documentation
4. Open an issue on GitHub

---

**Happy Deploying! 🚀**
