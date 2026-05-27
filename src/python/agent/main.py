from fastapi import FastAPI
import uvicorn
import argparse
import sys
from .api.routes import health, tools
from .utils.logger import get_logger

logger = get_logger()

app = FastAPI(title="ACRD Execution Agent API")

app.include_router(health.router)
app.include_router(tools.router)

def main():
    parser = argparse.ArgumentParser(description="ACRD Execution Agent API Server")
    parser.add_argument("--host", default="127.0.0.1", help="Host to bind the server to")
    parser.add_argument("--port", type=int, default=5000, help="Port to bind the server to")
    parser.add_argument("--log-level", default="info", help="Logging level")
    
    args = parser.parse_args()
    
    # Map log level string to logging constants if needed, 
    # but uvicorn handles string log levels directly
    
    logger.info(f"Starting ACRD Agent API on {args.host}:{args.port}")
    uvicorn.run(app, host=args.host, port=args.port, log_level=args.log_level)

if __name__ == "__main__":
    main()
