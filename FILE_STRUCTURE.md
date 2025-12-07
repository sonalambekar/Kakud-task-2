# Project File Structure

```
kakud-task2/
│
├── README.md                          # Complete documentation
├── QUICKSTART.md                      # Quick setup guide
│
├── backend/                           # Backend application
│   ├── .env                          # Environment variables (DATABASE_URL, JWT_SECRET, etc.)
│   ├── .gitignore                    # Git ignore file
│   ├── package.json                  # Backend dependencies
│   ├── tsconfig.json                 # TypeScript configuration
│   │
│   ├── prisma/
│   │   └── schema.prisma            # Database schema (User model)
│   │
│   └── src/
│       ├── index.ts                 # Main server file (Express setup, CORS, routes)
│       │
│       ├── controllers/
│       │   └── authController.ts    # Authentication logic
│       │                            #   - signup: Create user, hash password
│       │                            #   - signin: Validate credentials, generate JWT
│       │                            #   - me: Get current user info
│       │
│       ├── middleware/
│       │   └── authMiddleware.ts    # JWT verification middleware
│       │                            #   - Reads token from cookies
│       │                            #   - Verifies JWT signature
│       │                            #   - Attaches user to request
│       │
│       ├── routes/
│       │   └── authRoutes.ts        # API route definitions
│       │                            #   - POST /api/signup
│       │                            #   - POST /api/signin
│       │                            #   - GET /api/me (protected)
│       │
│       └── utils/
│           └── prisma.ts            # Prisma client instance
│
└── frontend/                         # Frontend application
    ├── .gitignore                   # Git ignore file
    ├── package.json                 # Frontend dependencies
    ├── next.config.ts               # Next.js configuration
    ├── tailwind.config.ts           # TailwindCSS configuration
    ├── tsconfig.json                # TypeScript configuration
    │
    └── src/
        ├── app/                     # Next.js App Router
        │   ├── layout.tsx          # Root layout with Inter font
        │   ├── page.tsx            # Landing page (/)
        │   ├── globals.css         # Global styles and Tailwind imports
        │   │
        │   ├── signup/
        │   │   └── page.tsx        # Sign up page (/signup)
        │   │                       #   - Form with name, email, password
        │   │                       #   - Zod validation
        │   │                       #   - Redirects to /signin on success
        │   │
        │   ├── signin/
        │   │   └── page.tsx        # Sign in page (/signin)
        │   │                       #   - Form with email, password
        │   │                       #   - Sets JWT cookie on success
        │   │                       #   - Redirects to /dashboard
        │   │
        │   └── dashboard/
        │       └── page.tsx        # Protected dashboard (/dashboard)
        │                           #   - Fetches user data from /api/me
        │                           #   - Redirects to /signin if not authenticated
        │                           #   - Displays user info
        │                           #   - Logout functionality
        │
        ├── components/
        │   └── ui/
        │       ├── button.tsx      # Reusable Button component
        │       │                   #   - Multiple variants (primary, outline, etc.)
        │       │                   #   - Loading state support
        │       │                   #   - Size options
        │       │
        │       └── input.tsx       # Reusable Input component
        │                           #   - Label support
        │                           #   - Error message display
        │                           #   - Focus states
        │
        └── lib/
            ├── api.ts              # Axios instance
            │                       #   - Base URL: http://localhost:4000/api
            │                       #   - withCredentials: true (for cookies)
            │
            └── utils.ts            # Utility functions
                                    #   - cn(): Tailwind class merger
```

## Key Files Explained

### Backend

#### `src/index.ts`
- Express server setup
- CORS configuration (allows frontend origin)
- Cookie parser middleware
- Routes mounting
- Server listening on port 4000

#### `src/controllers/authController.ts`
- **signup**: Checks if user exists, hashes password with bcrypt, creates user in database
- **signin**: Validates credentials, compares hashed password, generates JWT, sets httpOnly cookie
- **me**: Returns current user data (protected by authMiddleware)

#### `src/middleware/authMiddleware.ts`
- Reads JWT token from cookies
- Verifies token signature using JWT_SECRET
- Attaches decoded user data to request
- Returns 401/403 for invalid tokens

#### `prisma/schema.prisma`
- Defines User model with id, name, email (unique), password, createdAt
- PostgreSQL datasource configuration
- Prisma client generator

### Frontend

#### `src/app/signup/page.tsx`
- Client component with React Hook Form
- Zod schema validation (name min 2 chars, valid email, password min 6 chars)
- Calls POST /api/signup
- Shows validation errors inline
- Redirects to /signin on success

#### `src/app/signin/page.tsx`
- Client component with React Hook Form
- Zod schema validation
- Calls POST /api/signin
- Receives JWT in httpOnly cookie
- Redirects to /dashboard on success
- Shows success message if coming from signup

#### `src/app/dashboard/page.tsx`
- Client component that fetches user data on mount
- Calls GET /api/me with credentials
- Redirects to /signin if unauthorized
- Displays user information in styled cards
- Logout button clears cookie and redirects

#### `src/components/ui/button.tsx`
- Reusable button with variants (primary, secondary, outline, ghost, danger)
- Size options (sm, md, lg)
- Loading state with spinner
- Tailwind styling with focus states

#### `src/components/ui/input.tsx`
- Reusable input with label support
- Error message display
- Focus ring styling
- Disabled state support

#### `src/lib/api.ts`
- Axios instance configured for backend API
- Base URL points to http://localhost:4000/api
- withCredentials: true enables cookie sending

## Environment Variables

### Backend `.env`
```
DATABASE_URL="postgresql://user:password@localhost:5432/auth_db?schema=public"
JWT_SECRET="supersecretkey123"
PORT=4000
FRONTEND_URL="http://localhost:3000"
```

## Dependencies Summary

### Backend
- Express.js - Web framework
- Prisma - ORM for PostgreSQL
- bcrypt - Password hashing
- jsonwebtoken - JWT generation/verification
- cookie-parser - Parse cookies
- cors - CORS middleware
- TypeScript - Type safety

### Frontend
- Next.js - React framework
- TailwindCSS - Styling
- React Hook Form - Form handling
- Zod - Schema validation
- Axios - HTTP client
- TypeScript - Type safety
