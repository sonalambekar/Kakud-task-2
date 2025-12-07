# Full-Stack Authentication System

A complete authentication system built with Next.js, Express, Prisma, and PostgreSQL.

## 🚀 Tech Stack

### Frontend
- **Next.js** (TypeScript) - React framework with App Router
- **TailwindCSS** - Styling
- **React Hook Form** - Form handling
- **Zod** - Schema validation
- **Axios** - HTTP client

### Backend
- **Node.js** - Runtime
- **Express.js** (TypeScript) - Web framework
- **Prisma ORM** - Database ORM
- **PostgreSQL** - Database
- **bcrypt** - Password hashing
- **jsonwebtoken** - JWT authentication
- **cookie-parser** - Cookie handling

## 📁 Project Structure

```
kakud-task2/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma          # Database schema
│   ├── src/
│   │   ├── controllers/
│   │   │   └── authController.ts  # Auth logic (signup, signin, me)
│   │   ├── middleware/
│   │   │   └── authMiddleware.ts  # JWT verification middleware
│   │   ├── routes/
│   │   │   └── authRoutes.ts      # API routes
│   │   ├── utils/
│   │   │   └── prisma.ts          # Prisma client instance
│   │   └── index.ts               # Server entry point
│   ├── .env                       # Environment variables
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/
    ├── src/
    │   ├── app/
    │   │   ├── signup/
    │   │   │   └── page.tsx       # Sign up page
    │   │   ├── signin/
    │   │   │   └── page.tsx       # Sign in page
    │   │   ├── dashboard/
    │   │   │   └── page.tsx       # Protected dashboard
    │   │   ├── page.tsx           # Landing page
    │   │   ├── layout.tsx         # Root layout
    │   │   └── globals.css        # Global styles
    │   ├── components/
    │   │   └── ui/
    │   │       ├── button.tsx     # Button component
    │   │       └── input.tsx      # Input component
    │   └── lib/
    │       ├── api.ts             # Axios instance
    │       └── utils.ts           # Utility functions
    ├── package.json
    └── next.config.ts
```

## 🔧 Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL database

### 1. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment variables
# Edit .env file with your PostgreSQL credentials:
# DATABASE_URL="postgresql://user:password@localhost:5432/auth_db?schema=public"
# JWT_SECRET="your-secret-key"
# PORT=4000
# FRONTEND_URL="http://localhost:3000"

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init

# Start the backend server
npm run dev
```

The backend will run on `http://localhost:4000`

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

The frontend will run on `http://localhost:3000`

## 🔐 API Endpoints

### POST `/api/signup`
Create a new user account.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "User created successfully",
  "userId": 1
}
```

### POST `/api/signin`
Sign in with email and password.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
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

Sets an httpOnly cookie with JWT token.

### GET `/api/me`
Get current user details (protected route).

**Headers:**
- Cookie with JWT token (automatically sent)

**Response:**
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

## 🎯 Features

### Authentication
- ✅ User registration with validation
- ✅ Email uniqueness check
- ✅ Password hashing with bcrypt
- ✅ JWT token generation
- ✅ httpOnly cookie storage
- ✅ Protected routes
- ✅ Token verification middleware

### Frontend
- ✅ Clean, modern UI with TailwindCSS
- ✅ Form validation with Zod
- ✅ Error handling and display
- ✅ Loading states
- ✅ Automatic redirects:
  - Authenticated users → `/dashboard`
  - Unauthenticated users → `/signin`
- ✅ Responsive design

### Security
- ✅ Passwords hashed with bcrypt (10 rounds)
- ✅ JWT tokens stored in httpOnly cookies
- ✅ CORS configured for frontend-backend communication
- ✅ Input validation on both client and server
- ✅ Protected API endpoints

## 🗄️ Database Schema

```prisma
model User {
  id        Int      @id @default(autoincrement())
  name      String
  email     String   @unique
  password  String
  createdAt DateTime @default(now())
}
```

## 🚦 Usage Flow

1. **Sign Up**: Navigate to `/signup` and create an account
2. **Sign In**: Go to `/signin` and log in with your credentials
3. **Dashboard**: After successful login, you'll be redirected to `/dashboard`
4. **Protected Route**: The dashboard is protected - unauthenticated users are redirected to `/signin`
5. **Logout**: Click the logout button to clear your session

## 📝 Environment Variables

### Backend (.env)
```env
DATABASE_URL="postgresql://user:password@localhost:5432/auth_db?schema=public"
JWT_SECRET="supersecretkey123"
PORT=4000
FRONTEND_URL="http://localhost:3000"
```

## 🛠️ Development Commands

### Backend
```bash
npm run dev          # Start development server with nodemon
npm run build        # Compile TypeScript to JavaScript
npm start            # Run production build
npx prisma studio    # Open Prisma Studio (database GUI)
npx prisma migrate dev  # Create and apply migrations
```

### Frontend
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm start            # Start production server
npm run lint         # Run ESLint
```

## 🎨 UI Features

- Gradient backgrounds
- Smooth transitions and animations
- Form validation with real-time error messages
- Loading states with spinners
- Success/error notifications
- Responsive design for mobile and desktop
- Modern card-based layouts

## 🔒 Security Best Practices

1. **Password Hashing**: All passwords are hashed using bcrypt before storage
2. **JWT Storage**: Tokens stored in httpOnly cookies (not accessible via JavaScript)
3. **CORS**: Configured to only allow requests from the frontend URL
4. **Input Validation**: Both client-side (Zod) and server-side validation
5. **Environment Variables**: Sensitive data stored in .env files

## 📦 Dependencies

### Backend
- @prisma/client - Prisma ORM client
- bcrypt - Password hashing
- cookie-parser - Parse cookies
- cors - CORS middleware
- dotenv - Environment variables
- express - Web framework
- jsonwebtoken - JWT handling
- zod - Schema validation

### Frontend
- next - React framework
- react - UI library
- axios - HTTP client
- react-hook-form - Form handling
- zod - Schema validation
- @hookform/resolvers - Form validation integration
- tailwindcss - CSS framework
- lucide-react - Icons

## 🚀 Production Deployment

### Backend
1. Set up PostgreSQL database
2. Update DATABASE_URL in production environment
3. Run `npm run build`
4. Run `npm start`
5. Ensure JWT_SECRET is a strong, random string

### Frontend
1. Update API baseURL in `src/lib/api.ts` to production backend URL
2. Run `npm run build`
3. Deploy the `.next` folder to your hosting provider

## 📄 License

This project is open source and available for educational purposes.
