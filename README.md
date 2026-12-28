# Dhoran Restaurant

A restaurant menu and food-ordering app built with React and FastAPI. Customers can browse the menu, place orders, and track their status. Staff can manage menu items and categories, view incoming orders, and update order statuses.

## Tech stack

- Frontend: React, TypeScript, Vite
- Backend: FastAPI, SQLAlchemy, PostgreSQL
- Database schema managed with Alembic migrations

## Run locally

You need PostgreSQL, Python with `uv`, and Node.js installed.

1. Create a PostgreSQL database and configure the backend:

   ```powershell
   cd backend
   Copy-Item .env.example .env
   ```

   Update `DATABASE_URL` and `SECRET_KEY` in `backend/.env`, then install dependencies and apply migrations:

   ```powershell
   uv sync
   uv run alembic upgrade head
   uv run uvicorn main:app --reload
   ```

   The API docs are available at `http://localhost:8000/docs`.

2. In another terminal, configure and start the frontend:

   ```powershell
   cd frontend
   Copy-Item .env.example .env
   npm install
   npm run dev
   ```

Register a customer account in the app. Staff access requires an account whose database role is `staff`; public registration creates customer accounts only.