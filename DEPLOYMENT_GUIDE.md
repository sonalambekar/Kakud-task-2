# 🚀 Deployment Guide

## Deploying to Railway (Recommended)

### Prerequisites
- GitHub account
- Railway account (sign up at https://railway.app)

---

## Step 1: Push to GitHub

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit"

# Create a new repository on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git branch -M main
git push -u origin main
```

---

## Step 2: Deploy Backend on Railway

### A. Create New Project
1. Go to https://railway.app
2. Click **"New Project"**
3. Select **"Deploy from GitHub repo"**
4. Choose your repository
5. Railway will detect both frontend and backend

### B. Add PostgreSQL Database
1. In your Railway project, click **"+ New"**
2. Select **"Database"** → **"PostgreSQL"**
3. Railway will create a database and provide `DATABASE_URL`

### C. Configure Backend Service
1. Click on your backend service
2. Go to **"Settings"** → **"Root Directory"**
3. Set to: `backend`
4. Go to **"Variables"** tab
5. Add environment variables:
   ```
   DATABASE_URL=${{Postgres.DATABASE_URL}}  (auto-filled)
   JWT_SECRET=your-super-secret-jwt-key-change-this
   PORT=4000
   FRONTEND_URL=${{Frontend.url}}  (will be set after frontend deploys)
   NODE_ENV=production
   ```

### D. Add Build & Start Commands
In **"Settings"** → **"Deploy"**:
- **Build Command**: `npm install && npx prisma generate && npx prisma migrate deploy`
- **Start Command**: `npm start`

### E. Deploy Backend
Click **"Deploy"** - Railway will build and deploy your backend.
Copy the backend URL (e.g., `https://your-backend.up.railway.app`)

---

## Step 3: Deploy Frontend on Railway

### A. Add Frontend Service
1. In the same Railway project, click **"+ New"**
2. Select **"GitHub Repo"** (same repo)
3. Railway will create a new service

### B. Configure Frontend Service
1. Click on the frontend service
2. Go to **"Settings"** → **"Root Directory"**
3. Set to: `frontend`
4. Go to **"Variables"** tab
5. Add environment variable:
   ```
   NEXT_PUBLIC_API_URL=https://your-backend.up.railway.app/api
   ```
   (Replace with your actual backend URL from Step 2E)

### C. Deploy Frontend
Click **"Deploy"** - Railway will build and deploy your frontend.

---

## Step 4: Update Backend FRONTEND_URL

1. Go back to backend service
2. Update the `FRONTEND_URL` variable with your frontend URL
3. Redeploy backend

---

## Step 5: Run Database Migrations

In Railway backend service:
1. Go to **"Settings"** → **"Deploy"**
2. Ensure build command includes: `npx prisma migrate deploy`
3. Or manually run in Railway CLI:
   ```bash
   railway run npx prisma migrate deploy
   ```

---

## ✅ Your App is Live!

- **Frontend**: `https://your-frontend.up.railway.app`
- **Backend**: `https://your-backend.up.railway.app`
- **Database**: Managed by Railway

---

## 🔄 Automatic Deployments

Railway automatically redeploys when you push to GitHub:
```bash
git add .
git commit -m "Update feature"
git push
```

---

## 🐛 Troubleshooting

### Check Logs
- In Railway, click on your service
- Go to **"Deployments"** → Click latest deployment → **"View Logs"**

### Common Issues

**Database Connection Error:**
- Ensure `DATABASE_URL` is set correctly
- Check if migrations ran successfully

**CORS Error:**
- Verify `FRONTEND_URL` in backend matches your frontend URL
- Check CORS configuration in `backend/src/index.ts`

**Build Failed:**
- Check build logs in Railway
- Ensure all dependencies are in `package.json`
- Verify Node.js version compatibility

---

## 💰 Pricing

Railway offers:
- **Free Tier**: $5 credit/month (enough for small projects)
- **Pro Plan**: $20/month for more resources

---

## Alternative: Vercel (Frontend) + Railway (Backend)

If you prefer Vercel for frontend:

### Deploy Frontend on Vercel
1. Go to https://vercel.com
2. Import your GitHub repo
3. Set **Root Directory** to `frontend`
4. Add environment variable:
   ```
   NEXT_PUBLIC_API_URL=https://your-backend.railway.app/api
   ```
5. Deploy

### Deploy Backend on Railway
Follow Step 2 above, but update `FRONTEND_URL` to your Vercel URL.

---

## 📚 Additional Resources

- Railway Docs: https://docs.railway.app
- Vercel Docs: https://vercel.com/docs
- Prisma Deployment: https://www.prisma.io/docs/guides/deployment

---

**Need help? Check the logs in Railway or contact support!** 🚀
