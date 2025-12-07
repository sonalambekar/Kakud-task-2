# How This Authentication System Works

This is a **full-stack authentication system** with a **Next.js frontend** and **Express.js backend**. Let me explain how everything works together!

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                         USER BROWSER                        │
│                    (http://localhost:3000)                  │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ HTTP Requests (with cookies)
                       │
┌──────────────────────▼──────────────────────────────────────┐
│                    NEXT.JS FRONTEND                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Signup     │  │   Signin     │  │  Dashboard   │     │
│  │   Page       │  │   Page       │  │   (Protected)│     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│                                                              │
│  Uses: React Hook Form + Zod Validation + Axios            │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ API Calls (Axios with credentials)
                       │
┌──────────────────────▼──────────────────────────────────────┐
│                   EXPRESS.JS BACKEND                        │
│                  (http://localhost:4000)                    │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │              API ROUTES                            │    │
│  │  POST /api/signup  - Create new user              │    │
│  │  POST /api/signin  - Login user                   │    │
│  │  GET  /api/me      - Get user info (protected)    │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
│  Uses: JWT + bcrypt + Prisma ORM                           │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       │ Database Queries (Prisma)
                       │
┌──────────────────────▼──────────────────────────────────────┐
│                   POSTGRESQL DATABASE                       │
│                    (localhost:5432)                         │
│                                                              │
│  Table: User                                                │
│  - id (auto-increment)                                      │
│  - name                                                     │
│  - email (unique)                                           │
│  - password (hashed with bcrypt)                           │
│  - createdAt                                                │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔐 Authentication Flow

### 1️⃣ **User Signup Flow**

```
User fills signup form → Frontend validates with Zod → Sends to backend
                                                              ↓
Backend checks if email exists ← Prisma queries database ←───┘
                ↓
        Email exists? → Return error
                ↓ No
        Hash password with bcrypt (10 rounds)
                ↓
        Create user in database via Prisma
                ↓
        Return success → Frontend redirects to /signin
```

**Code Flow:**
1. **Frontend** (`frontend/src/app/signup/page.tsx`):
   - User enters: name, email, password
   - Zod validates:
     - Name: minimum 2 characters
     - Email: valid email format
     - Password: minimum 6 characters
   - Sends POST request to `/api/signup`

2. **Backend** (`backend/src/controllers/authController.ts` - `signup` function):
   ```typescript
   // 1. Extract data from request
   const { name, email, password } = req.body;
   
   // 2. Check if user already exists
   const existingUser = await prisma.user.findUnique({ where: { email } });
   if (existingUser) return error;
   
   // 3. Hash the password (never store plain text!)
   const hashedPassword = await bcrypt.hash(password, 10);
   
   // 4. Create user in database
   const user = await prisma.user.create({
       data: { name, email, password: hashedPassword }
   });
   
   // 5. Return success
   ```

---

### 2️⃣ **User Signin Flow**

```
User enters email + password → Frontend validates → Sends to backend
                                                           ↓
Backend finds user by email ← Prisma queries database ←───┘
                ↓
        User found?
                ↓ Yes
        Compare password with bcrypt.compare()
                ↓
        Password matches?
                ↓ Yes
        Generate JWT token (signed with JWT_SECRET)
                ↓
        Set httpOnly cookie with token
                ↓
        Return success → Frontend stores cookie → Redirects to /dashboard
```

**Code Flow:**
1. **Frontend** (`frontend/src/app/signin/page.tsx`):
   - User enters: email, password
   - Zod validates the inputs
   - Sends POST request to `/api/signin`

2. **Backend** (`backend/src/controllers/authController.ts` - `signin` function):
   ```typescript
   // 1. Extract credentials
   const { email, password } = req.body;
   
   // 2. Find user by email
   const user = await prisma.user.findUnique({ where: { email } });
   if (!user) return error;
   
   // 3. Compare password with hashed password
   const isPasswordValid = await bcrypt.compare(password, user.password);
   if (!isPasswordValid) return error;
   
   // 4. Generate JWT token
   const token = jwt.sign(
       { userId: user.id, email: user.email },
       process.env.JWT_SECRET,
       { expiresIn: '1h' }
   );
   
   // 5. Set httpOnly cookie (secure, can't be accessed by JavaScript)
   res.cookie('token', token, {
       httpOnly: true,
       maxAge: 3600000, // 1 hour
       sameSite: 'lax'
   });
   
   // 6. Return user data
   ```

---

### 3️⃣ **Protected Route Access (Dashboard)**

```
User visits /dashboard → Frontend sends GET /api/me with cookie
                                                    ↓
Backend receives request → authMiddleware intercepts
                                    ↓
                    Read token from cookie
                                    ↓
                    Verify JWT signature
                                    ↓
                    Valid? → Attach user to request
                                    ↓
                    Controller gets user data from DB
                                    ↓
                    Return user info → Frontend displays dashboard
```

**Code Flow:**
1. **Frontend** (`frontend/src/app/dashboard/page.tsx`):
   ```typescript
   // On page load, fetch user data
   const response = await api.get('/me'); // Cookie sent automatically
   
   // If successful, display user data
   // If error (401/403), redirect to /signin
   ```

2. **Backend Middleware** (`backend/src/middleware/authMiddleware.ts`):
   ```typescript
   // 1. Read token from cookie
   const token = req.cookies.token;
   if (!token) return 401 Unauthorized;
   
   // 2. Verify JWT
   const decoded = jwt.verify(token, process.env.JWT_SECRET);
   
   // 3. Attach user info to request
   req.user = decoded; // { userId, email }
   
   // 4. Continue to next handler
   next();
   ```

3. **Backend Controller** (`backend/src/controllers/authController.ts` - `me` function):
   ```typescript
   // User is already authenticated by middleware
   const user = await prisma.user.findUnique({
       where: { id: req.user.userId },
       select: { id: true, name: true, email: true, createdAt: true }
   });
   
   return user;
   ```

---

## 🔑 Key Security Features

### 1. **Password Hashing with bcrypt**
- Passwords are **never** stored in plain text
- bcrypt uses a salt and 10 rounds of hashing
- Even if database is compromised, passwords are safe

```typescript
// Signup: Hash password
const hashedPassword = await bcrypt.hash(password, 10);
// Result: "$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy"

// Signin: Compare password
const isValid = await bcrypt.compare(password, hashedPassword);
```

### 2. **JWT (JSON Web Tokens)**
- Stateless authentication (no session storage needed)
- Token contains user info (userId, email)
- Signed with secret key (only server can verify)
- Expires after 1 hour

```typescript
// Token structure:
{
  "userId": 1,
  "email": "user@example.com",
  "iat": 1701734400,  // Issued at
  "exp": 1701738000   // Expires at
}
```

### 3. **httpOnly Cookies**
- Cookie cannot be accessed by JavaScript (`document.cookie`)
- Protects against XSS (Cross-Site Scripting) attacks
- Automatically sent with every request to backend

### 4. **CORS Configuration**
- Backend only accepts requests from `http://localhost:3000`
- Credentials (cookies) are allowed via `credentials: true`

---

## 📦 Technology Stack

### **Backend**
| Technology | Purpose |
|------------|---------|
| **Express.js** | Web server framework |
| **Prisma** | ORM for database operations |
| **PostgreSQL** | Database |
| **bcrypt** | Password hashing |
| **jsonwebtoken** | JWT generation/verification |
| **cookie-parser** | Parse cookies from requests |
| **cors** | Handle cross-origin requests |
| **TypeScript** | Type safety |

### **Frontend**
| Technology | Purpose |
|------------|---------|
| **Next.js** | React framework with routing |
| **React Hook Form** | Form state management |
| **Zod** | Schema validation |
| **Axios** | HTTP client |
| **TailwindCSS** | Styling |
| **TypeScript** | Type safety |

---

## 🗂️ Database Schema (Prisma)

```prisma
model User {
  id        Int      @id @default(autoincrement())
  name      String
  email     String   @unique
  password  String
  createdAt DateTime @default(now())
}
```

**Explanation:**
- `id`: Auto-incrementing primary key
- `name`: User's full name
- `email`: Unique email (used for login)
- `password`: Hashed password (bcrypt)
- `createdAt`: Timestamp when user was created

---

## 🔄 Request/Response Examples

### **Signup Request**
```http
POST http://localhost:4000/api/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secure123"
}
```

**Response:**
```json
{
  "message": "User created successfully",
  "userId": 1
}
```

---

### **Signin Request**
```http
POST http://localhost:4000/api/signin
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "secure123"
}
```

**Response:**
```json
{
  "message": "Logged in successfully",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

**Cookie Set:**
```
Set-Cookie: token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...; HttpOnly; Max-Age=3600; SameSite=Lax
```

---

### **Get User Info Request (Protected)**
```http
GET http://localhost:4000/api/me
Cookie: token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response:**
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "createdAt": "2024-12-04T15:30:00.000Z"
}
```

---

## 🚀 How to Run

### **1. Start Backend**
```bash
cd backend
npm run dev
# Server runs on http://localhost:4000
```

### **2. Start Frontend**
```bash
cd frontend
npm run dev
# App runs on http://localhost:3000
```

### **3. Database Migrations**
```bash
cd backend
npx prisma migrate dev
# Applies schema changes to database
```

---

## 📝 Environment Variables

### **Backend `.env`**
```env
DATABASE_URL="postgresql://user:password@localhost:5432/auth_db?schema=public"
JWT_SECRET="supersecretkey123"
PORT=4000
FRONTEND_URL="http://localhost:3000"
```

**Explanation:**
- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Secret key for signing JWTs (keep this secure!)
- `PORT`: Backend server port
- `FRONTEND_URL`: Frontend URL for CORS

---

## 🎯 Key Concepts

### **1. Client-Side Validation (Frontend)**
- Validates user input before sending to server
- Provides instant feedback to users
- Uses Zod schemas

### **2. Server-Side Validation (Backend)**
- **Never trust client input!**
- Always validate on the server
- Prevents malicious requests

### **3. Stateless Authentication**
- No session storage on server
- JWT contains all necessary info
- Scalable (works with multiple servers)

### **4. Protected Routes**
- Middleware checks authentication before allowing access
- Returns 401 if not authenticated
- Frontend redirects to login page

---

## 🔍 Common Questions

### **Q: Where is the JWT stored?**
A: In an httpOnly cookie. The browser automatically sends it with every request.

### **Q: How does the frontend know if a user is logged in?**
A: It tries to fetch `/api/me`. If successful, user is logged in. If 401 error, user is not logged in.

### **Q: Can I see the JWT token in the browser?**
A: No, because it's httpOnly. You can only see it in the Network tab of DevTools.

### **Q: What happens when the JWT expires?**
A: The backend returns 401 Unauthorized, and the frontend redirects to the signin page.

### **Q: How is the password secured?**
A: Passwords are hashed with bcrypt before storing. Even database admins can't see plain passwords.

---

## 🎨 UI Components

### **Button Component**
- Variants: primary, secondary, outline, ghost, danger
- Sizes: sm, md, lg
- Loading state with spinner

### **Input Component**
- Label support
- Error message display
- Focus states
- Disabled state

---

## 📚 Learning Resources

- **JWT**: https://jwt.io/
- **bcrypt**: https://www.npmjs.com/package/bcrypt
- **Prisma**: https://www.prisma.io/docs
- **Next.js**: https://nextjs.org/docs
- **React Hook Form**: https://react-hook-form.com/

---

## ✅ Summary

This authentication system provides:
- ✅ Secure user registration
- ✅ Secure user login
- ✅ Protected routes
- ✅ Password hashing
- ✅ JWT-based authentication
- ✅ httpOnly cookies for security
- ✅ Form validation (client & server)
- ✅ Type safety with TypeScript
- ✅ Modern UI with TailwindCSS

**You now have a production-ready authentication system!** 🎉
