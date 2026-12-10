# Friend Zone

A full-stack social networking web application built with **Laravel 12**, **Inertia.js**, **React 18**, and **Tailwind CSS**, featuring a social feed, friend connections, real-time messaging, and an admin moderation panel.

## Overview

**Friend Zone** is a modern social media platform designed with a single-page application (SPA) experience powered by Inertia.js and React on top of a Laravel 12 backend. Users can publish rich-text and media posts, interact through likes, dislikes, comments, shares, and saved posts, connect with friends, and chat in real time with live online presence. Administrators have access to a dedicated moderation panel for managing users, reviewing content, and tracking platform activity.

## Key Features

- **Authentication & Profile Management:** Registration, login, email verification, password reset, and profile/avatar updates using Laravel Breeze and Laravel Sanctum.
- **Social Feed & Posts:** Create, edit, and delete posts with a rich-text editor and media uploads; react with likes/dislikes, comment, share, and bookmark saved posts.
- **Friend System:** Send, accept, and decline friend requests and manage your friends list.
- **Real-Time Chat & Presence:** Direct messaging between friends with unread message counts, selective/full message and conversation deletion, and live online/last-seen status powered by **Laravel Reverb**, **Laravel Echo**, and **Pusher JS**.
- **Admin Moderation Panel:** Role-based access control (`spatie/laravel-permission`) providing an admin dashboard (`/admin`) to view users, posts, stories, activity logs, and toggle user bans.

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | PHP 8.2+, Laravel 12, Inertia Laravel, Laravel Sanctum, Spatie Laravel Permission |
| **Frontend** | React 18, Inertia.js, Tailwind CSS, Headless UI, Vite |
| **Real-Time** | Laravel Reverb, Laravel Echo, Pusher JS |
| **Database** | SQLite (default in `.env.example`) / MySQL / PostgreSQL |

## Installation & Setup

### Prerequisites
- PHP >= 8.2
- Composer
- Node.js & npm

### Steps

1. **Setup the project (installs dependencies, creates `.env`, generates key, runs migrations, and builds assets):**
   ```bash
   composer run setup
   ```

2. **Link storage (for uploaded avatars and post media):**
   ```bash
   php artisan storage:link
   ```

3. **Run fresh migrations and seed the admin account:**
   ```bash
   php artisan migrate:fresh --seed
   ```

4. **Start the application:**

   **Terminal 1:**
   ```bash
   php artisan serve
   ```

   **Terminal 2:**
   ```bash
   npm run dev
   ```

5. **Run tests (optional):**
   ```bash
   composer run test
   ```

## Admin Credentials

After running `php artisan db:seed` (or `php artisan db:seed --class=AdminSeeder`), you can sign in to the Admin Panel (`/admin`) with:

- **Email:** `admin@friendzone.com`
- **Password:** `admin12345`

## Screenshots

### User View
![User View](project-images/user-view.png)

### Real-Time Chats
![User Chats](project-images/user-chats.png)

### Admin Dashboard
![Admin Page](project-images/admin-page.png)

### Admin – All Users
![Admin All Users](project-images/admin-all-users.png)
