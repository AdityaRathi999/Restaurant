from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import menu_router, orders_router, staff_router, auth_router, menu_management_router

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)

app.include_router(auth_router)
app.include_router(menu_router)
app.include_router(orders_router)
app.include_router(staff_router)
app.include_router(menu_management_router)

@app.get("/")
def home():
    return "hello from home"

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app="main:app", host="127.0.0.1", port=8000, reload=True)