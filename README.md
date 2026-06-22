# 📚 Homework Tracker

ระบบจัดการการบ้านสำหรับนักเรียน พร้อมระบบ Rotation และยศพิเศษ

## ✨ Features

- 📝 จัดการการบ้านและวิชาต่างๆ
- 👥 ระบบสมาชิกพร้อมเลขที่และชั้นเรียน
- 🔄 Rotation Schedule (ผลัดกันแก้การบ้านทุกวัน)
- 👑 ระบบยศ Editor (แก้การบ้านได้ทุกวันโดยไม่ต้องรอเลขที่)
- 📊 Dashboard และรายงาน
- 🔐 Firebase Authentication (Google Sign-in)
- 🌙 Dark Mode Support

## 🚀 Tech Stack

- **Frontend:** React + Vite + TailwindCSS
- **Backend:** Node.js + Express
- **Auth:** Firebase Authentication
- **Storage:** Firebase Storage
- **Data:** JSON files (สำหรับ development)

## 📦 Installation

### 1. Clone Repository

```bash
git clone <your-repo-url>
cd Homework
```

### 2. Install Dependencies

```bash
# Frontend
npm install

# Backend
cd server
npm install
```

### 3. Environment Setup

สร้างไฟล์ `.env` ที่ root directory:

```bash
cp .env.example .env
```

แก้ไขค่า Firebase config ใน `.env`:

```
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
VITE_FIREBASE_MEASUREMENT_ID=your-measurement-id
```

### 4. Run Development

```bash
# Terminal 1: Frontend
npm run dev

# Terminal 2: Backend
cd server
node index.js
```

Frontend: http://localhost:5173  
Backend: http://localhost:3001

## 🌐 Deployment

### Vercel (Frontend)

```bash
npm i -g vercel
vercel
```

### Railway (Backend)

```bash
npm i -g railway
cd server
railway init
railway up
```

แก้ `vite.config.js` ให้ชี้ไปที่ Backend URL จริง:

```js
server: {
  proxy: {
    '/api': 'https://your-backend.railway.app'
  }
}
```

## 👥 Admin Setup

แก้ไข `server/data/config.json`:

```json
{
  "adminEmails": [
    "your-admin@gmail.com"
  ],
  "rotationSchedule": {
    "enabled": false,
    "sequence": [],
    "startDate": "",
    "currentIndex": 0
  }
}
```

## 📝 License

MIT

---

Built with ❤️ by Claude Code
