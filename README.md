<div align="center">

# 🔥 FireShare

### Instant Cloud File Transfer & GridFS Streaming Platform

Stream files directly into **MongoDB GridFS** distributed chunks and generate clean **UUIDv4 share links**, **scannable QR codes**, and **one-click social shares** in seconds — with optional **JWT-protected accounts** to search and manage your personal transfer vault.

[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Express](https://img.shields.io/badge/Express-5.2-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB GridFS](https://img.shields.io/badge/MongoDB-GridFS-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/docs/manual/core/gridfs/)
[![JWT](https://img.shields.io/badge/Auth-JWT_%2B_Bcrypt-F59E0B?style=for-the-badge&logo=jsonwebtokens&logoColor=black)](https://jwt.io/)
[![Vercel](https://img.shields.io/badge/Frontend-Vercel_Ready-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)

</div>

---

## 📑 Table of Contents

- [✨ Overview & Key Features](#-overview--key-features)
- [⚙️ How FireShare Works (Architecture)](#️-how-fireshare-works-architecture)
- [🛠️ Tech Stack & Tools Used](#️-tech-stack--tools-used)
- [📂 Project Structure](#-project-structure)
- [🗄️ Database Models & Storage](#️-database-models--storage)
- [🔌 Backend API Reference](#-backend-api-reference)
- [🖥️ Frontend Routes & UI Experience](#️-frontend-routes--ui-experience)
- [🚀 Installation & Local Setup](#-installation--local-setup)
- [📖 How to Use FireShare](#-how-to-use-fireshare)
- [☁️ Deployment Notes](#️-deployment-notes)

---

## ✨ Overview & Key Features

**FireShare** is a full-stack cloud file-sharing web application built with **React 19 + Vite** on the frontend and **Node.js + Express 5 + MongoDB GridFS** on the backend. Instead of storing uploaded files on temporary local server disks, FireShare streams payloads straight into MongoDB's **GridFS** bucket (`uploads`) with randomized hexadecimal filenames, making transfers reliable, scalable, and cleanly decoupled from ephemeral server storage.

### Core Capabilities

- **⚡ Zero-Friction Guest & Authenticated Uploads:** Share files immediately without signing up, or log in to automatically link every upload to your personal cloud archive.
- **🧩 Direct MongoDB GridFS Chunk Streaming:** Files are handled via `multer` and `multer-gridfs-storage`, generating unique 16-byte random hex names (`crypto.randomBytes(16)`) so filenames never collide or overwrite.
- **📊 Real-Time Upload Progress:** Tracks live byte-level transfer progress (`0% → 100%`) via Axios `onUploadProgress` with drag-and-drop and click-to-browse staging.
- **🔗 UUIDv4 Deep Links & Instant QR Codes:** Every upload generates a clean `/download/:uuid` share page paired with an instant SVG QR code (`qrcode.react`) for cross-device scanning.
- **📣 One-Click Social Sharing:** Ready-to-use share actions for **WhatsApp**, **Facebook**, and **X (Twitter)** alongside one-click clipboard copy.
- **🗄️ Searchable Personal Cloud Archive:** Signed-in users get a dedicated `/archive` vault (plus an inline recent archive on the home page) with instant client-side filtering by filename or UUID, newest-first sorting, copy, preview, and direct download actions.
- **🔐 Complete Authentication & Email Recovery:**
  - Account registration and login backed by `bcrypt` password salting/hashing and 24-hour **JWT** (`auth-token` header).
  - Forgot-password & reset-password flow with cryptographic 20-byte tokens, **15-minute expiry**, HTML email templates via **Nodemailer (Gmail SMTP)**, and automatic database token cleanup if SMTP delivery fails.
- **🟢 Live Backend Health Indicator:** The footer automatically pings `GET /` and displays real-time API connectivity (`API Online` / `API Unreachable`).

---

## ⚙️ How FireShare Works (Architecture)

### 1. File Upload & Download Streaming Pipeline

```mermaid
flowchart LR
    U[User / Browser] -->|1. Drag & Drop File| FE[React + Axios Client]
    FE -->|2. POST /api/files/upload\nmultipart/form-data + optional auth-token| API[Express 5 Server]
    API -->|3. Stream Chunks\n16-byte hex filename| GFS[(MongoDB GridFS\nuploads bucket)]
    API -->|4. Save Metadata\nuuid, originalName, size, uploaderId| DB[(MongoDB\nFile Collection)]
    API -->|5. Return fileDetails + UUID| FE
    FE -->|6. Render Share URL + QR Code| U

    R[Recipient] -->|7. Open /download/:uuid| DL[Download Page]
    DL -->|8. GET /api/files/show/:uuid| API
    R -->|9. Click Download\nGET /api/files/download/:uuid| API
    API -->|10. GridFSBucket.openDownloadStreamByName\npipe binary stream| R
```

### 2. Authentication & Password Recovery Flow

```mermaid
sequenceDiagram
    participant C as React Client
    participant S as Express Auth API
    participant M as MongoDB (User)
    participant E as Gmail SMTP (Nodemailer)

    C->>S: POST /api/auth/signup (username, email, password)
    S->>M: Hash password (bcrypt) & save User
    S-->>C: 201 User created

    C->>S: POST /api/auth/login (email, password)
    S->>M: Verify password hash
    S-->>C: 200 { token (24h JWT), userId, username }

    C->>S: POST /api/auth/forgot-password (email)
    S->>M: Store 20-byte hex token + 15m expiry
    S->>E: Send HTML reset email (/reset-password/:token)
    Note over S,M: Token is wiped automatically if email sending fails

    C->>S: POST /api/auth/reset-password/:token (newPassword)
    S->>M: Validate token & expiry ($gt Date.now()), re-hash password, clear token
    S-->>C: 200 Password updated
```

---

## 🛠️ Tech Stack & Tools Used

### Backend (`/backend`)

| Tool / Package | Version | Purpose |
| :--- | :--- | :--- |
| **Node.js & Express** | `^5.2.1` | REST API server, routing, and binary stream piping |
| **Mongoose** | `^6.13.9` | ODM for `User` and `File` MongoDB schemas |
| **MongoDB Driver** | `^5.9.1` | Native `GridFSBucket` download streaming |
| **Multer** | `^2.1.1` | `multipart/form-data` file upload parsing (`myfile` field) |
| **multer-gridfs-storage** | `^5.0.2` | Direct upload streaming into MongoDB `uploads` bucket |
| **gridfs-stream** | `^1.1.1` | GridFS streaming dependency |
| **bcrypt** | `^6.0.0` | Password hashing and salt generation (`genSalt(10)`) |
| **jsonwebtoken** | `^9.0.3` | Stateless 24-hour JWT generation & verification |
| **uuid** | `^14.0.0` | UUIDv4 generation for shareable file identifiers |
| **Nodemailer** | `^8.0.7` | Gmail SMTP client for HTML password-reset emails |
| **cors** | `^2.8.6` | Cross-Origin Resource Sharing middleware |
| **dotenv** | `^17.4.2` | Environment variable management |

### Frontend (`/frontend/fireshare-project`)

| Tool / Package | Version | Purpose |
| :--- | :--- | :--- |
| **React** | `^19.2.6` | Component-based UI with hooks and state management |
| **Vite** | `^8.0.12` | Fast dev server and production bundler |
| **React Router DOM** | `^7.15.1` | Client-side routing across transfer, archive, auth, and download pages |
| **Axios** | `^1.16.1` | HTTP client with upload progress tracking (`onUploadProgress`) |
| **qrcode.react** | `^4.2.0` | Crisp SVG QR code generation (`QRCodeSVG`) for download links |
| **ESLint** | `^10.3.0` | Code linting with `eslint-plugin-react-hooks` & `react-refresh` |
| **Custom CSS & Typography** | — | Obsidian-Ember glassmorphism design using `Space Grotesk`, `DM Sans`, and `JetBrains Mono` |

---

## 📂 Project Structure

```text
Fireshare-FileShare-Project/
├── .gitignore
├── README.md
│
├── backend/                              # Node.js + Express + MongoDB GridFS API
│   ├── package.json
│   ├── server.js                         # App entry point, DB connection, route mounting (Port 5000)
│   ├── config/
│   │   └── multerConfig.js               # GridFsStorage engine ('uploads' bucket, 16-byte hex names)
│   ├── middleware/
│   │   └── fetchuser.js                  # JWT verification middleware ('auth-token' header)
│   ├── models/
│   │   ├── File.js                       # File metadata schema (filename, originalName, uuid, size, uploaderId)
│   │   └── User.js                       # User schema (username, email, password, reset token & expiry)
│   ├── routes/
│   │   ├── auth.js                       # /signup, /login, /forgot-password, /reset-password/:token
│   │   ├── files.js                      # /upload (guest or auth) & /history (protected)
│   │   ├── show.js                       # /:uuid metadata & download link lookup
│   │   └── download.js                   # /:uuid GridFSBucket binary stream download
│   └── utils/
│       └── sendEmail.js                  # Nodemailer Gmail SMTP email helper
│
└── frontend/
    └── fireshare-project/                # React 19 + Vite SPA
        ├── index.html                    # Fonts (DM Sans, Space Grotesk, JetBrains Mono) & metadata
        ├── package.json
        ├── vite.config.js
        ├── vercel.json                   # SPA fallback rewrites for Vercel deployment
        ├── public/
        │   ├── favicon.svg
        │   └── icons.svg
        └── src/
            ├── App.jsx                   # Router shell, session state, toast notifications
            ├── App.css                   # Obsidian-Ember theme, glass cards, animations
            ├── index.css
            ├── main.jsx
            ├── api/
            │   └── fireshareApi.js       # Axios instance, authStorage (localStorage), API methods
            ├── components/
            │   ├── FileArchiveList.jsx   # Searchable, sorted user file vault table/cards
            │   ├── Footer.jsx            # Live backend health status indicator
            │   ├── Icons.jsx             # Custom SVG icon set
            │   ├── Navbar.jsx            # Responsive navigation bar & mobile drawer
            │   ├── RippleButton.jsx      # Material-inspired ripple button (respects reduced-motion)
            │   └── ScrollProgress.jsx    # Top reading/scroll progress indicator
            ├── hooks/
            │   └── useScrollReveal.js    # IntersectionObserver scroll-reveal animations
            ├── pages/
            │   ├── Home.jsx              # Hero upload studio, progress bar, QR/social share deck
            │   ├── Archive.jsx           # Complete cloud archive view (/archive)
            │   ├── Download.jsx          # File inspection, QR toggle & direct download (/download/:uuid)
            │   ├── Login.jsx             # Unified Sign In / Sign Up / Forgot Password stage
            │   ├── ResetPassword.jsx     # Token-verified password update (/reset-password/:token)
            │   └── NotFound.jsx          # 404 fallback view
            └── utils/
                └── formatters.js         # Byte formatting, relative dates, extensions, API errors
```

---

## 🗄️ Database Models & Storage

### `User` Collection (`backend/models/User.js`)

| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `username` | `String` | Required |
| `email` | `String` | Required, `unique: true` |
| `password` | `String` | Required (stored as `bcrypt` hash) |
| `resetPasswordToken` | `String` | Optional, 40-char hex string (`20` random bytes) |
| `resetPasswordExpire` | `Date` | Optional, 15 minutes from request time |

### `File` Collection (`backend/models/File.js`)

| Field | Type | Constraints / Notes |
| :--- | :--- | :--- |
| `filename` | `String` | Required — randomized 32-char hex string + original extension stored in GridFS |
| `originalName` | `String` | Required — original filename shown to users & set in `Content-Disposition` |
| `uuid` | `String` | Required — UUIDv4 public transfer identifier |
| `size` | `Number` | Required — file size in bytes |
| `uploaderId` | `String` | `null` for guest uploads, or MongoDB User `_id` when authenticated |
| `createdAt` / `updatedAt` | `Date` | Auto-generated via `{ timestamps: true }` |

### GridFS Storage Bucket (`backend/config/multerConfig.js`)

- **Bucket Name:** `uploads` (creates `uploads.files` and `uploads.chunks` collections inside MongoDB).

---

## 🔌 Backend API Reference

Base URL (local): `http://localhost:5000`

### Health Check

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Returns `"FireShare server is up and running perfectly!"` |

### Authentication (`/api/auth`)

| Method | Endpoint | Auth | Request Body | Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/signup` | Public | `{ username, email, password }` | `201` `{ message }` |
| `POST` | `/api/auth/login` | Public | `{ email, password }` | `200` `{ token, userId, username }` |
| `POST` | `/api/auth/forgot-password` | Public | `{ email }` | `200` `{ message }` (sends 15-min reset link) |
| `POST` | `/api/auth/reset-password/:token` | Public (Token) | `{ newPassword }` | `200` `{ message }` |

### File Operations (`/api/files`)

| Method | Endpoint | Auth / Headers | Payload / Params | Description & Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/files/upload` | Optional `auth-token` | `form-data` key `myfile` | Streams file into GridFS and saves `File` doc. Returns `200` `{ fileDetails }`. |
| `GET` | `/api/files/history` | Required `auth-token` | — | Returns array of files uploaded by the authenticated user. |
| `GET` | `/api/files/show/:uuid` | Public | `:uuid` path param | Returns `{ uuid, fileName, fileSize, downloadLink }`. |
| `GET` | `/api/files/download/:uuid` | Public | `:uuid` path param | Streams raw binary file from GridFS with `Content-Disposition: attachment`. |

---

## 🖥️ Frontend Routes & UI Experience

| Route | Component | Description |
| :--- | :--- | :--- |
| `/` | `Home` | Drag-and-drop upload studio, progress bar, share link + QR code + social buttons, and recent archive (if signed in) |
| `/archive` | `Archive` | Full searchable cloud vault for authenticated users |
| `/download/:uuid` | `Download` | Recipient view displaying filename, byte size, UUID, storage engine, direct download button, copy link, and toggleable QR code |
| `/login` | `Login` | Sign-in form (also supports guest bypass) |
| `/signup` | `Login` | Account registration mode |
| `/forgot-password` | `Login` | Email-based password recovery request |
| `/reset-password/:token` | `ResetPassword` | Secure password reset form validated against the URL token |
| `*` | `NotFound` | Custom 404 fallback page |

---

## 🚀 Installation & Local Setup

### Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- **MongoDB Atlas** cluster (or local MongoDB URI)
- **Gmail account with an App Password** (required only for password reset emails)

### 1. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside `backend/`:

```env
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/fireshare?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_signing_key
EMAIL_USER=your_gmail_address@gmail.com
EMAIL_PASS=your_16_char_gmail_app_password
EMAIL_FROM=FireShare <your_gmail_address@gmail.com>
```

Start the backend server (runs on port `5000`):

```bash
node server.js
```

> You should see:
> `Server is running on port http://localhost:5000`
> `FireShare is successfully connected to the MongoDB Cloud Database!`

### 2. Frontend Setup

Open a new terminal in the frontend directory:

```bash
cd frontend/fireshare-project
npm install
```

Create a `.env` file inside `frontend/fireshare-project/` to point the client to your local backend (if omitted, it falls back to `https://fireshare-api.onrender.com`):

```env
VITE_API_URL=http://localhost:5000
```

Run the Vite development server:

```bash
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Available Frontend Scripts

```bash
npm run dev      # Start Vite development server
npm run build    # Build production bundle into dist/
npm run lint     # Run ESLint across project files
npm run preview  # Preview the production build locally
```

---

## 📖 How to Use FireShare

1. **Upload & Share as a Guest (No Account Needed):**
   - Open the home page (`/`).
   - Drag and drop any file into the **Payload Transfer** dropzone (or click to browse).
   - Click **Generate Share Link** and watch the live upload percentage bar complete.
   - Copy the generated `/download/<uuid>` URL, scan the **QR Code** from another device, or share directly via **WhatsApp**, **Facebook**, or **X**.
2. **Download a Shared File:**
   - Anyone opening `/download/<uuid>` can inspect the file name, formatted file size, and UUID before clicking **Download File** to stream the payload directly from MongoDB GridFS.
3. **Sync Transfers to a Personal Vault:**
   - Click **Get Started** (`/signup`) to create an account, then sign in via **Login** (`/login`).
   - All files uploaded while signed in are automatically attached to your account and appear in **My Archive** (`/archive`), where you can search by filename or UUID and re-copy links anytime.
4. **Reset a Forgotten Password:**
   - On `/login`, click **Forgot password?** (or visit `/forgot-password`), enter your registered email, and open the 15-minute reset link sent to your inbox to set a new password.

---

## ☁️ Deployment Notes

- **Frontend (Vercel):** Includes [`vercel.json`](frontend/fireshare-project/vercel.json) configured with catch-all rewrites (`/(.*) -> /index.html`) so React Router deep links like `/download/:uuid` and `/reset-password/:token` resolve cleanly on refresh. Set `VITE_API_URL` in your Vercel project environment variables to your deployed backend URL.
- **Backend Environment Notes:**
  - `backend/server.js` currently listens on `PORT = 5000`. If deploying to a cloud PaaS (such as Render) that assigns a dynamic port, update it to `process.env.PORT || 5000`.
  - `backend/routes/auth.js` (line 90) constructs password reset links using `http://localhost:5173/reset-password/${resetToken}`, and `backend/routes/show.js` (line 24) constructs `downloadLink` using `http://localhost:5000/api/files/download/${file.uuid}`. For production cloud deployments, replace those base URLs with environment variables (e.g., `CLIENT_URL` and `SERVER_URL`).
  - Ensure `backend/.env` is kept out of version control (already listed in `.gitignore`).
