from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import engine, Base
from app.models.models import *
from app.api.routes.auth import router as auth_router
from app.api.routes.users import router as users_router
from app.api.routes.produtos import router as produtos_router
from app.api.routes.metas import router as metas_router
from app.api.routes.resultados_marketing import router as resultados_mkt_router
from app.api.routes.canais import router as canais_router
from app.api.routes.funil_comercial import router as funil_router
from app.api.routes.eventos import router as eventos_router
from app.api.routes.dashboard import router as dashboard_router
from app.api.routes.alertas import router as alertas_router

app = FastAPI(title="CENAT DASH API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

app.include_router(auth_router)
app.include_router(users_router)
app.include_router(produtos_router)
app.include_router(metas_router)
app.include_router(resultados_mkt_router)
app.include_router(canais_router)
app.include_router(funil_router)
app.include_router(eventos_router)
app.include_router(dashboard_router)
app.include_router(alertas_router)

@app.get("/")
def root():
    return {"status": "ok", "message": "CENAT DASH API rodando"}
