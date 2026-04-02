# SocialSphere

A full-stack social media application built with React, Node.js, Express, and MongoDB. Users can register, log in, create posts with optional images, like posts, and leave comments.

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Features](#features)
- [How It Works](#how-it-works)

---

## Overview

SocialSphere is a mini social media platform where authenticated users can share text posts and images with the public. The public feed is accessible without an account, but posting, liking, and commenting require registration.

---

## Tech Stack

**Frontend**
- React 19 (via Vite)
- React Router v7
- Axios
- Vanilla CSS (no UI framework)

**Backend**
- Node.js
- Express 5
- MongoDB with Mongoose
- JSON Web Tokens (JWT) for authentication
- Bcrypt.js for password hashing
- Multer for image uploads

---

## Project Structure

```
Social Media app/
├── client/                   # React frontend (Vite)
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js      # Axios instance with JWT interceptors
│   │   ├── components/
│   │   │   ├── Comments.jsx  # Comment list and input
│   │   │   ├── CreatePost.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── PostCard.jsx  # Post with like and comment toggle
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx      # Public feed with pagination
│   │   │   ├── Login.jsx
│   │   │   ├── Profile.jsx   # View and edit profile, own posts
│   │   │   └── Register.jsx
│   │   ├── App.jsx
│   │   ├── index.css         # Global design system
│   │   └── main.jsx
│   ├── index.html
│   └── vite.config.js        # Proxy to backend at port 5000
│
└── server/                   # Express backend
    ├── middleware/
    │   └── auth.js           # JWT verification middleware
    ├── models/
    │   ├── Comment.js
    │   ├── Post.js
    │   └── User.js
    ├── routes/
    │   ├── auth.js           # /api/auth
    │   ├── comments.js       # /api/comments
    │   └── posts.js          # /api/posts
    ├── uploads/              # Stored image files (gitignored)
    ├── .env                  # Environment variables (gitignored)
    └── index.js              # Server entry point
```

---

## Prerequisites

- Node.js v18 or higher
- MongoDB running locally on port 27017, or a MongoDB Atlas connection string
- Git

---

## Getting Started

Clone the repository and set up both the backend and frontend.

```bash
git clone https://github.com/your-username/socialsphere.git
cd socialsphere
```

### Backend Setup

```bash
cd server
npm install
```

Create a `.env` file in the `server/` directory (see [Environment Variables](#environment-variables)).

```bash
npm run dev
```

The backend will start on `http://localhost:5000`.

### Frontend Setup

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

The frontend will start on `http://localhost:5173`.

Open `http://localhost:5173` in your browser.

---

## Environment Variables

Create a file at `server/.env` with the following values:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/socialmedia
JWT_SECRET=your_secret_key_here
CLIENT_URL=http://localhost:5173
```

| Variable     | Description                              |
|--------------|------------------------------------------|
| PORT         | Port the Express server listens on       |
| MONGO_URI    | MongoDB connection string                |
| JWT_SECRET   | Secret used to sign and verify JWTs      |
| CLIENT_URL   | Allowed CORS origin for the frontend     |

---

## API Reference

### Auth

| Method | Endpoint             | Auth     | Description                        |
|--------|----------------------|----------|------------------------------------|
| POST   | /api/auth/register   | No       | Register a new user                |
| POST   | /api/auth/login      | No       | Log in and receive a JWT           |
| GET    | /api/auth/me         | Required | Get the current authenticated user |
| PUT    | /api/auth/profile    | Required | Update name and bio                |

### Posts

| Method | Endpoint                  | Auth     | Description                      |
|--------|---------------------------|----------|----------------------------------|
| GET    | /api/posts                | No       | Get paginated public feed        |
| GET    | /api/posts/user/:userId   | No       | Get all posts by a specific user |
| POST   | /api/posts                | Required | Create a new post (with image)   |
| DELETE | /api/posts/:id            | Required | Delete own post                  |
| POST   | /api/posts/:id/like       | Required | Toggle like on a post            |

### Comments

| Method | Endpoint                  | Auth     | Description                      |
|--------|---------------------------|----------|----------------------------------|
| GET    | /api/comments/:postId     | No       | Get all comments for a post      |
| POST   | /api/comments/:postId     | Required | Add a comment to a post          |
| DELETE | /api/comments/:id         | Required | Delete own comment               |

---

## Features

- User registration and login with JWT-based session persistence
- Authenticated users can create posts containing text and an optional image
- Public feed loads all posts, newest first, with pagination
- Authenticated users can like and unlike any post
- Authenticated users can comment on posts and delete their own comments
- Each user has a profile page showing their posts and a post count
- Users can update their display name and bio from their profile
- Clicking an author name or avatar navigates to that user's profile
- The navbar reflects authentication state and provides quick access to profile and sign out

---

## How It Works

**Authentication flow:** On register or login, the server returns a JWT. The client stores it in `localStorage` and attaches it to every subsequent request via an Axios request interceptor. On page load, the app calls `/api/auth/me` with the stored token to restore the session.

**Image uploads:** Images are submitted as `multipart/form-data`. The server uses Multer to store them in the `server/uploads/` directory, and serves them as static files at the `/uploads` path. The Vite dev server proxies both `/api` and `/uploads` to the backend, so no CORS issues occur during development.

**Like toggle:** The like endpoint checks whether the user's ID is already in the post's `likes` array. If present, it removes it; if absent, it adds it. The response includes the updated likes array and a boolean indicating the new state.

**Comment count:** The `commentsCount` field on each post is incremented when a comment is added and decremented when deleted, avoiding a separate count query on every feed load.

---

## License

MIT
