# Guide: Adding New Fields to Your Authentication System

This guide explains **exactly** where and how to add a new field (like `age`) to your authentication system.

---

## 📋 Overview: What Needs to Change?

When adding a new field, you need to update **5 locations**:

1. ✅ **Database Schema** (Prisma)
2. ✅ **Backend Controller** (Signup function)
3. ✅ **Backend Controller** (Me function - optional)
4. ✅ **Frontend Validation** (Zod schema)
5. ✅ **Frontend UI** (Form input)

Let's go through each step!

---

## 🔧 Step-by-Step: Adding an "Age" Field

### **Step 1: Update Database Schema (Prisma)**

**File:** `backend/prisma/schema.prisma`

**What to change:**
```prisma
model User {
  id        Int      @id @default(autoincrement())
  name      String
  email     String   @unique
  password  String
  createdAt DateTime @default(now())
  
  // ⬇️ ADD THIS LINE
  age       Int
}
```

**Explanation:**
- `age` = field name
- `Int` = data type (Integer number)
- Other types: `String`, `Boolean`, `DateTime`, `Float`

**Optional modifiers:**
```prisma
age       Int                    // Required field
age       Int?                   // Optional field (can be null)
age       Int     @default(18)   // Default value if not provided
```

---

### **Step 2: Run Database Migration**

After changing the schema, you **must** run a migration to update the database.

**Command:**
```bash
cd backend
npx prisma migrate dev --name add_age_field
```

**What this does:**
1. Creates a migration file
2. Updates the PostgreSQL database
3. Regenerates the Prisma Client (TypeScript types)

**You'll see:**
```
✔ Generated Prisma Client
✔ Database synchronized
```

---

### **Step 3: Update Backend Signup Controller**

**File:** `backend/src/controllers/authController.ts`

**Function:** `signup`

**BEFORE:**
```typescript
export const signup = async (req: Request, res: Response) => {
    try {
        const { name, email, password } = req.body;

        // Check if user exists
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
            },
        });

        res.status(201).json({ message: 'User created successfully', userId: user.id });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
```

**AFTER (with age):**
```typescript
export const signup = async (req: Request, res: Response) => {
    try {
        // ⬇️ ADD 'age' HERE
        const { name, email, age, password } = req.body;

        // Check if user exists
        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user
        const user = await prisma.user.create({
            data: {
                name,
                email,
                age: parseInt(age),  // ⬅️ ADD THIS LINE (convert to number)
                password: hashedPassword,
            },
        });

        res.status(201).json({ message: 'User created successfully', userId: user.id });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
```

**Changes:**
1. Line 3: Extract `age` from `req.body`
2. Line 17: Add `age: parseInt(age)` to the data object

**Why `parseInt(age)`?**
- Data from forms comes as strings: `"25"`
- Database expects a number: `25`
- `parseInt()` converts string → number

---

### **Step 4: Update Backend "Me" Controller (Optional)**

**File:** `backend/src/controllers/authController.ts`

**Function:** `me`

If you want to **return** the age when fetching user info:

**BEFORE:**
```typescript
export const me = async (req: any, res: Response) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.userId },
            select: { id: true, name: true, email: true, createdAt: true },
        });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Internal server error' });
    }
};
```

**AFTER (with age):**
```typescript
export const me = async (req: any, res: Response) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.userId },
            // ⬇️ ADD 'age: true' HERE
            select: { id: true, name: true, email: true, age: true, createdAt: true },
        });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Internal server error' });
    }
};
```

**Changes:**
- Line 5: Add `age: true` to the select object

---

### **Step 5: Update Frontend Validation Schema**

**File:** `frontend/src/app/signup/page.tsx`

**BEFORE:**
```typescript
const signupSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
});
```

**AFTER (with age):**
```typescript
const signupSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    // ⬇️ ADD THIS LINE
    age: z.number().min(18, 'You must be at least 18 years old'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
});
```

**Validation options for age:**
```typescript
// Basic number
age: z.number()

// Minimum age
age: z.number().min(18, 'Must be 18+')

// Maximum age
age: z.number().max(100, 'Must be under 100')

// Range
age: z.number().min(18).max(100)

// Positive integer only
age: z.number().int().positive()

// Optional (can be empty)
age: z.number().optional()
```

---

### **Step 6: Update Frontend Form UI**

**File:** `frontend/src/app/signup/page.tsx`

**Find the form section** (around line 60-90):

**BEFORE:**
```tsx
<form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
    <Input
        label="Name"
        type="text"
        placeholder="John Doe"
        error={errors.name?.message}
        {...register('name')}
    />

    <Input
        label="Email"
        type="email"
        placeholder="you@example.com"
        error={errors.email?.message}
        {...register('email')}
    />

    <Input
        label="Password"
        type="password"
        placeholder="••••••••"
        error={errors.password?.message}
        {...register('password')}
    />

    <Button type="submit" variant="primary" className="w-full" isLoading={isLoading}>
        {isLoading ? 'Creating account...' : 'Sign Up'}
    </Button>
</form>
```

**AFTER (with age):**
```tsx
<form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
    <Input
        label="Name"
        type="text"
        placeholder="John Doe"
        error={errors.name?.message}
        {...register('name')}
    />

    <Input
        label="Email"
        type="email"
        placeholder="you@example.com"
        error={errors.email?.message}
        {...register('email')}
    />

    {/* ⬇️ ADD THIS INPUT */}
    <Input
        label="Age"
        type="number"
        placeholder="25"
        error={errors.age?.message}
        {...register('age', { valueAsNumber: true })}
    />

    <Input
        label="Password"
        type="password"
        placeholder="••••••••"
        error={errors.password?.message}
        {...register('password')}
    />

    <Button type="submit" variant="primary" className="w-full" isLoading={isLoading}>
        {isLoading ? 'Creating account...' : 'Sign Up'}
    </Button>
</form>
```

**Important:**
- `type="number"` - Shows number keyboard on mobile
- `{...register('age', { valueAsNumber: true })}` - Converts input to number
- `error={errors.age?.message}` - Shows validation errors

---

## 📊 Complete Example: Adding Multiple Fields

Let's say you want to add **age**, **phone**, and **city**:

### **1. Prisma Schema**
```prisma
model User {
  id        Int      @id @default(autoincrement())
  name      String
  email     String   @unique
  password  String
  age       Int
  phone     String
  city      String?  // Optional field
  createdAt DateTime @default(now())
}
```

### **2. Backend Signup**
```typescript
const { name, email, age, phone, city, password } = req.body;

const user = await prisma.user.create({
    data: {
        name,
        email,
        age: parseInt(age),
        phone,
        city: city || null,  // Optional field
        password: hashedPassword,
    },
});
```

### **3. Frontend Validation**
```typescript
const signupSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    age: z.number().min(18, 'Must be 18+'),
    phone: z.string().regex(/^\d{10}$/, 'Phone must be 10 digits'),
    city: z.string().optional(),
    password: z.string().min(6, 'Password must be at least 6 characters'),
});
```

### **4. Frontend Form**
```tsx
<Input label="Name" {...register('name')} />
<Input label="Email" type="email" {...register('email')} />
<Input label="Age" type="number" {...register('age', { valueAsNumber: true })} />
<Input label="Phone" {...register('phone')} />
<Input label="City" {...register('city')} />
<Input label="Password" type="password" {...register('password')} />
```

---

## 🔄 Complete Workflow Summary

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Update Prisma Schema (schema.prisma)                    │
│    Add: age Int                                             │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. Run Migration                                            │
│    Command: npx prisma migrate dev --name add_age_field     │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. Update Backend Controller (authController.ts)           │
│    - Extract age from req.body                              │
│    - Add age to prisma.user.create()                        │
│    - Add age to select in me() function                     │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. Update Frontend Validation (signup/page.tsx)            │
│    - Add age to Zod schema                                  │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 5. Update Frontend Form (signup/page.tsx)                  │
│    - Add <Input> for age                                    │
│    - Use valueAsNumber: true                                │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 6. Test!                                                    │
│    - Fill signup form with age                              │
│    - Check database to verify age is saved                  │
│    - Check dashboard to see age displayed                   │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎯 Quick Reference: Data Types

### **Prisma Types**
```prisma
String      // Text: "John Doe"
Int         // Integer: 25
Float       // Decimal: 25.5
Boolean     // true/false
DateTime    // Date and time
```

### **Zod Validation Types**
```typescript
z.string()              // Text
z.number()              // Number
z.boolean()             // true/false
z.date()                // Date
z.string().email()      // Email validation
z.string().url()        // URL validation
z.string().regex()      // Pattern matching
z.number().min(18)      // Minimum value
z.number().max(100)     // Maximum value
z.string().optional()   // Optional field
```

### **HTML Input Types**
```tsx
type="text"      // Text input
type="number"    // Number input
type="email"     // Email input
type="password"  // Password input
type="tel"       // Phone input
type="date"      // Date picker
type="checkbox"  // Checkbox
```

---

## ⚠️ Common Mistakes to Avoid

### **1. Forgetting to run migration**
```bash
# ❌ WRONG: Just changing schema.prisma
# ✅ CORRECT: Change schema.prisma + run migration
npx prisma migrate dev --name add_age_field
```

### **2. Not converting string to number**
```typescript
// ❌ WRONG: age is a string "25"
age: age

// ✅ CORRECT: Convert to number 25
age: parseInt(age)
```

### **3. Missing valueAsNumber in frontend**
```tsx
{/* ❌ WRONG: Returns string */}
{...register('age')}

{/* ✅ CORRECT: Returns number */}
{...register('age', { valueAsNumber: true })}
```

### **4. Not restarting the backend server**
After running migration, restart your backend:
```bash
# Stop the server (Ctrl+C)
# Start again
npm run dev
```

---

## 🧪 Testing Your Changes

### **1. Test Signup**
```bash
# Use curl or Postman
curl -X POST http://localhost:4000/api/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "age": 25,
    "password": "password123"
  }'
```

### **2. Check Database**
```bash
cd backend
npx prisma studio
# Opens a GUI to view your database
```

### **3. Test Frontend**
1. Go to http://localhost:3000/signup
2. Fill in all fields including age
3. Submit the form
4. Check if user is created successfully

---

## 📝 Checklist

When adding a new field, check off each step:

- [ ] Updated `backend/prisma/schema.prisma`
- [ ] Ran `npx prisma migrate dev --name add_field_name`
- [ ] Updated `backend/src/controllers/authController.ts` (signup function)
- [ ] Updated `backend/src/controllers/authController.ts` (me function - if needed)
- [ ] Restarted backend server
- [ ] Updated `frontend/src/app/signup/page.tsx` (Zod schema)
- [ ] Updated `frontend/src/app/signup/page.tsx` (form UI)
- [ ] Tested signup with new field
- [ ] Verified data in database

---

## 🎓 Summary

To add a new field like **age**:

1. **Database**: Add to Prisma schema → Run migration
2. **Backend**: Extract from request → Save to database
3. **Frontend**: Add validation → Add input field

That's it! Follow these steps for any new field you want to add. 🚀

---

## 💡 Pro Tips

- Always run migrations after changing the schema
- Use appropriate data types (Int for age, String for name)
- Add validation on both frontend AND backend
- Test with invalid data to ensure validation works
- Use Prisma Studio to inspect your database visually

Happy coding! 🎉
