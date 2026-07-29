# Full Stack Blog Platform for Beginners (Local Database Version)

A simple, clean, and beginner-friendly Full Stack Blog Platform built using **React.js (Vite)**, **Node.js (Express.js)**, and a **Local JSON File Database**. The UI is designed to be responsive using **Bootstrap CSS**.

This project does not require any database installations (like MongoDB, SQLite, etc.) and works instantly out of the box by storing data locally in structured JSON files.

## Project Structure

```
blog-platform/
 ├── backend/            # Express.js Server & File Database configuration
 │    ├── config/        # Local Database helper functions (db.js)
 │    ├── data/          # Database storage files (created automatically)
 │    │    ├── users.json
 │    │    ├── posts.json
 │    │    └── comments.json
 │    ├── middleware/    # Authentication middleware
 │    ├── routes/        # Express API endpoints
 │    ├── .env.example   # Template for environment settings
 │    └── index.js       # Main server entry point
 └── frontend/           # React SPA Client
      ├── src/
      │    ├── components/ # Shared Layout components (Navbar, PostCard)
      │    ├── context/    # Auth state management provider
      │    ├── pages/      # Route pages (Home, Login, Register, PostDetail, etc.)
      │    ├── config.js   # Client configuration (API URLs)
      │    └── main.jsx    # Client entry point
```

---

## Features

- **User Authentication**: Secure signup, login, and token session persistence using JSON Web Tokens (JWT) and `localStorage`.
- **Local Database**: Zero setup required. Automatically creates local JSON files under `backend/data/` to store user accounts, posts, and comments.
- **Blog Posts**: Create, read, update, and delete text-only posts. Users can only modify or delete posts they authored.
- **Comments Section**: Any logged-in user can comment on posts. Users can delete only their own comments.
- **Responsive Layout**: Designed with mobile-first styling using Bootstrap.
- **Clean Structure**: Standard folder architecture suitable for beginners.

---

## Prerequisites

Ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v16 or higher)

---

## Setup & Running Instructions

### 1. Configure and Start Backend

1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install the backend dependencies:
   ```bash
   npm install
   ```
3. Create your `.env` configuration file:
   - Copy `.env.example` to `.env` (or configure it directly).
   - The default settings look like:
     ```env
     PORT=5000
     JWT_SECRET=super_secret_beginner_blog_key_12345
     ```
4. Start the server:
   ```bash
   npm start
   ```
   The backend should log:
   ```
   Server running on port 5000
   Local File Database Initialized successfully.
   ```
   *Note: This will automatically create the `backend/data/` folder containing the JSON data files.*

---

### 2. Start Frontend

1. Open a new terminal window and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install the frontend dependencies (if not already done):
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
4. Open the displayed URL (usually `http://localhost:5173`) in your web browser.

---

## Backend REST API Endpoints

### Authentication
- `POST /api/auth/register` - Create a new user (requires username, email, password)
- `POST /api/auth/login` - Authenticate a user and return a token (requires email, password)
- `GET /api/auth/me` - Fetch details of the logged-in user (requires Bearer Token header)

### Posts
- `GET /api/posts` - Fetch all posts (sorted latest first)
- `GET /api/posts/:id` - Fetch details of a single post
- `POST /api/posts` - Create a post (requires title, content, and Bearer Token header)
- `PUT /api/posts/:id` - Edit a post (requires title, content, Bearer Token; must be post author)
- `DELETE /api/posts/:id` - Delete a post (requires Bearer Token; must be post author)

### Comments
- `GET /api/comments/post/:postId` - Fetch comments for a specific post
- `POST /api/comments/post/:postId` - Add a comment (requires content and Bearer Token header)
- `DELETE /api/comments/:id` - Delete a comment (requires Bearer Token; must be comment author)
