# Restaurant backend

## Setup

From this folder, copy `.env.example` to `.env` and set the database URL, a
private secret key, and the staff email and password used by the seed script.
Do not commit `.env`.

Install the project dependencies with `uv sync`.

## Run

Apply database migrations before starting the API:

```powershell
uv run alembic upgrade head
```

For a new database, this creates the schema. The existing `restaurant_db` was
baselined at the initial revision without dropping its data.

To add the sample menu data, run:

```powershell
uv run python seed.py
```

The seed can be run again without duplicating those sample records. It does not
create user accounts and expects the database schema to have already been
created by Alembic. Your existing staff account is unaffected.

Run `uv run uvicorn main:app --reload` to start the API at
`http://localhost:8000`. FastAPI's interactive API documentation is at
`http://localhost:8000/docs`.
