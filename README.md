


# Assignment Submission

**Submitted by:** Vaishnav Kedar  
**Company:** Roxiler Systems

---

## Assignment Overview

A full-stack web application where users can submit ratings (1–5) for stores registered on the platform. Implements a single login system with role-based access for three user types: System Administrator, Normal User, and Store Owner.

**Tech Stack:** ExpressJS · PostgreSQL · ReactJS

### Features implemented

**System Administrator**
- Dashboard with total users, stores, and ratings count
- Add users (admin, normal user, store owner) and stores
- View and filter all users by name, email, address, role
- View and filter all stores with average ratings
- View individual user details (store owners show their store's average rating)
- Sortable tables on all listing pages

**Normal User**
- Self-registration and login
- Browse all stores with overall rating and their own submitted rating
- Search stores by name and address
- Submit and modify ratings (1–5 stars) for any store
- Change password

**Store Owner**
- Login and view their store's average rating
- See a list of all users who rated their store
- Change password

**Form Validations**
- Name: 20–60 characters
- Address: max 400 characters
- Password: 8–16 characters, at least one uppercase letter and one special character
- Email: standard email format

---

# Store Rating App

Full-stack web app — Express + PostgreSQL backend, React frontend.

## Setup

### 1. PostgreSQL database

Create a database:
```sql
CREATE DATABASE store_rating;
```

### 2. Backend

```
cd backend
npm install
```

Copy the env file and fill in your DB credentials:
```
copy .env.example .env
```

Edit `.env`:
```
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/store_rating
JWT_SECRET=pick_any_long_random_string
PORT=5000
```

Create tables, then seed the admin user:
```
npm run init-db
npm run seed
```

Start the server:
```
npm run dev
```

### 3. Frontend

```
cd frontend
npm install
npm start
```

App opens at http://localhost:3000

---

## Default admin account

| Field    | Value              |
|----------|--------------------|
| Email    | admin@example.com  |
| Password | Admin@123          |

---

## User roles

| Role  | Access                                                  |
|-------|---------------------------------------------------------|
| admin | Dashboard, manage users & stores                        |
| user  | Browse stores, submit / update ratings                  |
| owner | View their store's average rating and rater list        |

Normal users can self-register at `/register`.  
Admin & owner accounts are created by an admin from the Users page.

---

## Validation rules

- **Name**: 20–60 characters
- **Address**: max 400 characters
- **Password**: 8–16 characters, at least one uppercase letter and one special character
- **Email**: standard email format
