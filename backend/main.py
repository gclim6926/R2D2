import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .routes import auth, robots, jobs, teleop, sdg, training, validation, deploy, pipeline, system, vla_hub, data_eng, fleet

app = FastAPI(title="R2D2", version="1.0.0", description="Robot to Digital Twin Platform")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth.router)
app.include_router(robots.router)
app.include_router(jobs.router)
app.include_router(teleop.router)
app.include_router(sdg.router)
app.include_router(training.router)
app.include_router(validation.router)
app.include_router(deploy.router)
app.include_router(pipeline.router)
app.include_router(system.router)
app.include_router(vla_hub.router)
app.include_router(data_eng.router)
app.include_router(fleet.router)

# Serve frontend static files (production)
frontend_dist = os.path.join(os.path.dirname(__file__), "..", "frontend", "dist")
if os.path.exists(frontend_dist):
    app.mount("/", StaticFiles(directory=frontend_dist, html=True), name="frontend")
