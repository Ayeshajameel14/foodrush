# 🍔 FoodRush — MERN Stack Food Delivery App

Production-grade food delivery platform: **MongoDB · Express · React (Vite) · Node.js · Socket.IO**

---

## 🗂 Project Structure

```
foodrush-mern/
├── package.json              ← root runner (concurrently)
├── backend/
│   ├── .env                  ← backend config (PORT=5001)
│   ├── server.js
│   ├── config/db.js
│   ├── models/               ← User, Restaurant, MenuItem, Order, Category
│   ├── controllers/          ← auth, restaurant, order, admin, upload
│   ├── middleware/           ← auth, error, upload
│   ├── routes/               ← auth, restaurants, orders, admin, upload
│   └── utils/seeder.js
└── frontend/
    ├── .env                  ← VITE_API_URL, VITE_SOCKET_URL
    ├── index.html            ← Vite entry
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── context/          ← AuthContext, CartContext
        ├── services/         ← api.js (axios), socket.js (socket.io-client)
        ├── components/
        │   ├── common/       ← UI.jsx, ProtectedRoute.jsx
        │   ├── layout/       ← Sidebar.jsx, Header.jsx
        │   ├── cart/         ← CartPanel.jsx, PaymentModal.jsx
        │   ├── order/        ← OrderTracker.jsx
        │   └── restaurant/   ← RestaurantCard.jsx, MenuItemCard.jsx
        └── pages/
            ├── AuthPages.jsx
            ├── HomePage.jsx
            ├── RestaurantPage.jsx
            ├── OrderPages.jsx
            ├── DashboardPage.jsx
            ├── AdminPage.jsx
            └── ProfilePage.jsx
```

---

## ⚙️ Setup & Run

### Prerequisites
- **Node.js v18+**  →  https://nodejs.org  (download LTS)
- **MongoDB Community** → https://www.mongodb.com/try/download/community

---

### Step 1 — Extract & open in VS Code
```
File → Open Folder → select foodrush-mern
```

---

### Step 2 — Install all dependencies

Open the VS Code terminal (`Ctrl + backtick`) and run:

```bash
# Install root deps
npm install

# Install backend deps
cd backend
npm install
cd ..

# Install frontend deps
cd frontend
npm install
cd ..
```

Or use the one-liner:
```bash
npm run install-all
```

---

### Step 3 — Start MongoDB

**Windows:**
```bash
# Open a NEW terminal window and run:
mongod
# (or start MongoDB service from Windows Services / Task Manager)
```

**Mac (Homebrew):**
```bash
brew services start mongodb-community
```

**Linux:**
```bash
sudo systemctl start mongod
```

---

### Step 4 — Seed the database

Back in the VS Code terminal:
```bash
npm run seed
```

You'll see:
```
✅ Categories seeded
✅ Users seeded
✅ Restaurants seeded
✅ 29 menu items seeded
✅ Sample orders seeded
🎉 Database seeded successfully!
```

---

### Step 5 — Run both servers

```bash
npm run dev
```

This starts both together:
- **Backend** → http://localhost:5001
- **Frontend** → http://localhost:3000 (opens in browser automatically)

Or run separately in two terminals:

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```

---

## 🔑 Login Credentials

| Role     | Email                        | Password  |
|----------|------------------------------|-----------|
| Customer | jordan@example.com           | user123   |
| Owner    | marco@burgerpalace.com       | owner123  |
| Admin    | admin@foodrush.com           | admin123  |

Click the **Customer / Owner / Admin** buttons on the login screen for instant demo login.

---

## 🎁 Promo Codes (test at checkout)

| Code       | Benefit         |
|------------|-----------------|
| `FIRST20`  | 20% off order   |
| `SAVE10`   | 10% off order   |
| `FREESHIP` | Free delivery   |

---

## 🔌 Ports

| Service   | Port  |
|-----------|-------|
| Backend   | 5001  |
| Frontend  | 3000  |
| MongoDB   | 27017 |

---

## 🛠 Common Errors & Fixes

**`EADDRINUSE: address already in use :::5001`**
```bash
# Windows — find what's using the port:
netstat -ano | findstr :5001
# Then kill it (replace 12345 with the PID from above):
taskkill /PID 12345 /F
```

**MongoDB connection refused**
- Make sure `mongod` is running in a separate terminal
- Or start the MongoDB Windows service

**`npm run seed` fails**
- Make sure MongoDB is running first, then re-run seed

**Vite proxy 404 errors**
- Make sure backend is running on port 5001
- Check `frontend/.env` has `VITE_API_URL=http://localhost:5001/api`

**Module not found errors**
- Run `npm install` inside both `backend/` and `frontend/` folders

---

## 📡 API Reference

```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me
PUT    /api/auth/profile

GET    /api/restaurants          ?search=&category=&sortBy=
GET    /api/restaurants/featured
GET    /api/restaurants/:id
GET    /api/restaurants/:id/menu
POST   /api/restaurants          (owner)
PUT    /api/restaurants/:id      (owner)
POST   /api/restaurants/:id/menu (owner)
PUT    /api/restaurants/:id/menu/:itemId
DELETE /api/restaurants/:id/menu/:itemId

POST   /api/orders
GET    /api/orders/my
GET    /api/orders/:id
PUT    /api/orders/:id/status    (owner)
PUT    /api/orders/:id/cancel
PUT    /api/orders/:id/rate

GET    /api/admin/stats
GET    /api/admin/users
PUT    /api/admin/restaurants/:id/approve
PUT    /api/admin/restaurants/:id/featured
GET    /api/admin/orders

POST   /api/upload
```
