# Friend Zone

![Friend Zone Preview](image.png)

## Overview

**Friend Zone** is a full-stack social networking web application built with **Laravel 12**, **Inertia.js**, **React 18**, and **Tailwind CSS**. It provides a social feed, friend connections, real-time messaging and presence updates, saved posts, and an admin moderation panel.

## Features

- **Authentication & Profiles:** Registration, login, email verification, password reset, and profile/password management (Laravel Breeze & Sanctum).
- **Social Feed & Posts:** Create, edit, and delete posts with rich text captions and media uploads; like, dislike, comment, share, and save posts.
- **Friends & Connections:** Send, accept, and decline friend requests and manage your friends list.
- **Real-Time Chat & Presence:** Direct messaging between friends with unread counts, message/conversation deletion, and live online presence powered by **Laravel Reverb**, **Laravel Echo**, and **Pusher JS**.
- **Admin Panel:** Role-based access control (`spatie/laravel-permission`) with activity logs, user management (including ban/unban), and content/settings views.

## Tech Stack

- **Backend:** PHP 8.2+, Laravel 12, Inertia Laravel, Laravel Reverb, Laravel Sanctum, Spatie Laravel Permission
- **Frontend:** React 18, Inertia.js, Tailwind CSS, Headless UI, Vite, Laravel Echo
- **Database:** SQLite (default in `.env.example`) or any Laravel-supported database

## Getting Started

1. **Install dependencies and initialize the app:**
   ```bash
   composer run setup
   ```
   *(This installs Composer & npm packages, creates `.env` if missing, generates the app key, runs migrations, and builds frontend assets.)*

2. **Link storage for uploaded avatars and post media:**
   ```bash
   php artisan storage:link
   ```

3. **Run the development environment:**
   ```bash
   composer run dev
   ```
   *(Starts the Laravel server, queue listener, Pail logs, and Vite dev server concurrently.)*

   If you are using real-time broadcasting locally, also start the Reverb server:
   ```bash
   php artisan reverb:start
   ```

4. **Seed demo accounts (optional):**
   ```bash
   php artisan db:seed
   ```

5. **Run tests:**
   ```bash
   composer run test
   ```

## Demo Credentials

After running `php artisan db:seed`, the following seeded accounts are available:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@friendzone.com` | `admin12345` |
| **User** | `rahul@instaclone.test` | `password` |
| **User** | `priya@instaclone.test` | `password` |

## Screenshots

### User View
![User View](project-images/user-view)

### Real-Time Chats
![User Chats](project-images/user-chats.png)

### Admin Dashboard
![Admin Page](project-images/admin-page.png)

### Admin – All Users
![Admin All Users](project-images/admin-all-users.png)
