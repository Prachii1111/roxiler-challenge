# Roxiler Systems - Store Rating App

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v18+)
- PostgreSQL
- Git

---

## Step 1: Database Setup

1. Open **pgAdmin** (installed with PostgreSQL)
2. Right-click "Databases" → Create → Database → Name it `roxiler_db`
3. Open Query Tool in `roxiler_db`
4. Copy and paste the contents of `backend/setup.sql` and run it
5. This creates all tables and one default admin user

---

## Step 2: Backend Setup

```bash
cd backend
npm install
# Edit .env if your PostgreSQL password is different from "postgres123"
node index.js
```
Backend runs on: http://localhost:5000

---

## Step 3: Frontend Setup

```bash
cd frontend
npm install
npm start
```
Frontend runs on: http://localhost:3000

---

## 🔐 Test Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@roxiler.com | Admin@123 |
| Normal User | (sign up yourself) | - |
| Store Owner | (admin creates via Add User) | - |

---

## 📁 Project Structure

```
roxiler/
├── backend/
│   ├── index.js         # Entry point
│   ├── db.js            # PostgreSQL connection
│   ├── setup.sql        # Database schema + seed data
│   ├── .env             # Environment variables
│   ├── middleware/
│   │   └── auth.js      # JWT verification
│   └── routes/
│       ├── auth.js      # Login, signup, password update
│       ├── admin.js     # Admin APIs
│       ├── user.js      # Normal user APIs
│       └── owner.js     # Store owner APIs
└── frontend/
    └── src/
        ├── App.js              # Routes
        ├── context/
        │   ├── AuthContext.js  # Auth state
        │   └── api.js          # Axios instance
        └── pages/
            ├── Login.js
            ├── Signup.js
            ├── AdminDashboard.js
            ├── UserStores.js
            └── OwnerDashboard.js
```

---

## 🧪 How to Test All 3 Roles

1. **Admin**: Login with admin@roxiler.com / Admin@123
   - Add a store owner user (role: store_owner)
   - Add a store and set owner_id to the store owner's user id
   - Add a normal user or use signup

2. **Normal User**: Sign up → Login → Browse and rate stores

3. **Store Owner**: Login → See ratings on your store