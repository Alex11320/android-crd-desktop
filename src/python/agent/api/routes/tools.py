from fastapi import APIRouter, HTTPException
import subprocess
import os
from pydantic import BaseModel

router = APIRouter(prefix="/tools", tags=["tools"])

class BuildRequest(BaseModel):
    device: str = "tangorpro"
    target: str = "bacon"
    variant: str = "userdebug"

ARKFORGE_PATH = "/run/media/professor/ARK_STORAGE/android_ARK/ARK-Android-Forge/ark-android-forge"
ARK_WORKSPACE = "/run/media/professor/ARK_STORAGE/android_ARK/ARK-Android-Forge"

@router.post("/build")
async def start_build(request: BuildRequest):
    try:
        # Construct the command
        cmd = [
            ARKFORGE_PATH,
            "build",
            "--device", request.device,
            "--target", request.target,
            "--variant", request.variant
        ]
        
        # Start the process in the background
        process = subprocess.Popen(
            cmd,
            cwd=ARK_WORKSPACE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True
        )
        
        return {"status": "started", "pid": process.pid}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/sync-status")
async def get_sync_status():
    try:
        # Check for active repo processes
        result = subprocess.run(["pgrep", "-f", "repo sync"], capture_output=True, text=True)
        is_running = result.returncode == 0
        
        # Get workspace size
        workspace_path = "/run/media/professor/ARK_STORAGE/android_build/evolution_x"
        size_result = subprocess.run(["du", "-sh", workspace_path], capture_output=True, text=True)
        size = size_result.stdout.split()[0] if size_result.returncode == 0 else "unknown"
        
        return {
            "is_syncing": is_running,
            "workspace_size": size,
            "path": workspace_path
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
