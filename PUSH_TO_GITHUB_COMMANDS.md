# 🚀 Quick Commands to Push to GitHub

## Copy and paste these commands in order:

### 1. Navigate to your project
```bash
cd d:\Node_Projects\Company_Projects\furniture-erp
```

### 2. Initialize Git
```bash
git init
```

### 3. Add all files
```bash
git add .
```

### 4. Create first commit
```bash
git commit -m "Initial commit: Complete Furniture ERP System with all modules"
```

### 5. Add your GitHub repository (REPLACE YOUR_USERNAME)
```bash
git remote add origin https://github.com/YOUR_USERNAME/furniture-erp-system.git
```

### 6. Push to GitHub
```bash
git branch -M main
git push -u origin main
```

---

## ⚠️ Before Running These Commands

1. **Create GitHub Repository**:
   - Go to https://github.com/new
   - Name: `furniture-erp-system`
   - Make it **Public**
   - Don't initialize with README
   - Click "Create repository"

2. **Replace YOUR_USERNAME** in step 5 with your actual GitHub username

3. **Create Personal Access Token** (if needed):
   - GitHub → Settings → Developer settings → Personal access tokens
   - Generate new token (classic)
   - Select `repo` scope
   - Use this token as password when pushing

---

## ✅ Verify Success

After pushing, check:
- Visit: `https://github.com/YOUR_USERNAME/furniture-erp-system`
- All files should be visible
- README should display with formatting

---

## 🎯 For Your Resume

**GitHub Link**:
```
https://github.com/YOUR_USERNAME/furniture-erp-system
```

**After Deployment (Live Demo)**:
```
https://your-app.vercel.app
```

---

## 📝 Next Steps

1. ✅ Push to GitHub (done with commands above)
2. ⬜ Deploy frontend to Vercel (see DEPLOYMENT_GUIDE.md)
3. ⬜ Deploy backend to Railway (see DEPLOYMENT_GUIDE.md)
4. ⬜ Add live demo link to README
5. ⬜ Add to your resume

---

## 🔄 Future Updates

When making changes:

```bash
git add .
git commit -m "Description of changes"
git push origin main
```

That's it! Your project is now on GitHub! 🎉
