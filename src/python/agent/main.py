from fastapi import FastAPI
from .api.routes import health
from .utils.logger import get_logger

logger = get_logger()

app = FastAPI(title="ACRD Execution Agent API")

app.include_router(health.router)
