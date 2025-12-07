# Quick Start Guide

## Prerequisites
Before you begin, make sure you have:
- Node.js installed (v18 or higher)
- PostgreSQL database running
- A database created (e.g., `auth_db`)

## Step-by-Step Setup

### 1️⃣ Configure Backend Environment

Navigate to the backend folder and update the `.env` file:

```bash
cd backend
```

Edit `.env` with your PostgreSQL credentials:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/auth_db?schema=public"
JWT_SECRET="your-super-secret-key-change-this"
PORT=4000
FRONTEND_URL="http://localhost:3000"
```

**Important:** Replace `username`, `password`, and database name with your actual PostgreSQL credentials.

### 2️⃣ Install Backend Dependencies

```bash
npm install
```

### 3️⃣ Setup Database

Generate Prisma client:
```bash
npx prisma generate
```

Run database migrations to create tables:
```bash
npx prisma migrate dev --name init
```

You should see a message confirming the migration was successful.

### 4️⃣ Start Backend Server

```bash
npm run dev
```

You should see: `Server running on http://localhost:4000`

### 5️⃣ Install Frontend Dependencies

Open a new terminal window and navigate to the frontend folder:

```bash
cd frontend
npm install
```

### 6️⃣ Start Frontend Server

```bash
npm run dev
```

You should see: `Ready on http://localhost:3000`

## ✅ Verify Everything Works

1. Open your browser and go to `http://localhost:3000`
2. Click "Get Started" to go to the signup page
3. Create a new account
4. Sign in with your credentials
5. You should be redirected to the dashboard

## 🐛 Troubleshooting

### Database Connection Error
- Make sure PostgreSQL is running
- Verify your DATABASE_URL is correct
- Check that the database exists

### Port Already in Use
- Backend: Change PORT in `.env`
- Frontend: Next.js will automatically suggest a different port

### CORS Errors
- Make sure both frontend and backend are running
- Verify FRONTEND_URL in backend `.env` matches your frontend URL

## 🎯 Test the API

You can test the API endpoints using curl or Postman:

### Sign Up
```bash
curl -X POST http://localhost:4000/api/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'
```

### Sign In
```bash
curl -X POST http://localhost:4000/api/signin \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}' \
  -c cookies.txt
```

### Get User Info (Protected)
```bash
curl http://localhost:4000/api/me \
  -b cookies.txt
```

## 📊 View Database

You can view and edit your database using Prisma Studio:

```bash
cd backend
npx prisma studio
```

This will open a GUI at `http://localhost:5555` where you can see all your users.

## 🎉 You're All Set!

Your full-stack authentication system is now running. Enjoy building!
