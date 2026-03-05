import os

SECRET_KEY = os.getenv("SECRET_KEY", "r2d2-secret-key-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_HOURS = 24

DATA_DIR = os.path.join(os.path.dirname(__file__), "data")
ROBOTS_DIR = os.path.join(DATA_DIR, "robots")
DATASETS_DIR = os.path.join(DATA_DIR, "datasets")
MODELS_DIR = os.path.join(DATA_DIR, "models")
DEPLOYMENTS_DIR = os.path.join(DATA_DIR, "deployments")

# Ensure directories exist
for d in [DATA_DIR, ROBOTS_DIR, DATASETS_DIR, MODELS_DIR, DEPLOYMENTS_DIR]:
    os.makedirs(d, exist_ok=True)
