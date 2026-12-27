from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import settings
from .database import Base, engine
from .routers import admin, auth, engineers, predict, reports, reviews

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Khanak API",
    description="Acoustic bridge screening — tap, listen, know.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(predict.router)
app.include_router(reports.router)
app.include_router(reviews.router)
app.include_router(engineers.router)
app.include_router(admin.router)


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "khanak-api"}
