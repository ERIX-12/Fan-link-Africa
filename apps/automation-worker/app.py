import asyncio
import hashlib
import hmac
import json
import logging
import os
import sys
import time
from urllib.parse import urlparse
from uuid import UUID

from fastapi import FastAPI, HTTPException, Request
from pydantic import BaseModel

from task_catalog import TaskType

logging.basicConfig(level=os.getenv("LOG_LEVEL", "INFO"))
logger = logging.getLogger("fanlink-automation-worker")
app = FastAPI(title="FANLINK Automation Worker", docs_url=None, redoc_url=None)
semaphore = asyncio.Semaphore(1)


class RunRequest(BaseModel):
    job_id: UUID
    task_type: TaskType


def verify_signature(timestamp: str | None, signature: str | None, body: bytes) -> bool:
    token = os.getenv("AUTOMATION_WORKER_TOKEN", "")
    if not token or not timestamp or not signature or not timestamp.isdigit():
        return False
    if abs(int(time.time()) - int(timestamp)) > 300:
        return False
    expected = hmac.new(token.encode(), timestamp.encode() + b"." + body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, signature)


def agent_environment(base_url: str) -> dict[str, str]:
    # Never pass the API/worker HMAC token, database URL, JWT secret or host environment wholesale.
    key = os.getenv("BROWSER_USE_API_KEY", "")
    return {
        "PATH": os.getenv("PATH", "/usr/local/bin:/usr/bin:/bin"),
        "HOME": "/tmp/fanlink-agent-home",
        "PYTHONPATH": os.path.dirname(__file__),
        "BROWSER_USE_API_KEY": key,
        "FANLINK_APP_URL": base_url,
        "ANONYMIZED_TELEMETRY": "false",
    }


def validated_staging_origin() -> tuple[str, str] | None:
    base_url = os.getenv("FANLINK_APP_URL", "").rstrip("/")
    parsed = urlparse(base_url)
    expected_host = os.getenv("FANLINK_STAGING_HOST", "").strip().lower()
    hostname = (parsed.hostname or "").lower()
    if (
        parsed.scheme != "https"
        or not hostname
        or not expected_host
        or hostname != expected_host
        or "staging" not in hostname
        or hostname == "fanlink-africa-7kqu.onrender.com"
        or parsed.username
        or parsed.password
        or parsed.port not in (None, 443)
    ):
        return None
    return base_url, hostname


def drop_agent_privileges() -> None:
    if os.geteuid() == 0:
        os.setgid(int(os.getenv("AUTOMATION_AGENT_GID", "10001")))
        os.setuid(int(os.getenv("AUTOMATION_AGENT_UID", "10001")))


@app.get("/health")
async def health():
    ready = (
        os.getenv("AUTOMATION_AGENT_EXECUTION_ENABLED") == "true"
        and os.getenv("AUTOMATION_ENVIRONMENT") == "staging"
        and bool(os.getenv("BROWSER_USE_API_KEY"))
        and validated_staging_origin() is not None
    )
    return {"status": "ok", "worker": "fanlink-automation", "execution_enabled": ready, "environment": os.getenv("AUTOMATION_ENVIRONMENT", "unset")}


@app.post("/run")
async def run_job(request: Request):
    raw = await request.body()
    if not verify_signature(request.headers.get("x-fanlink-timestamp"), request.headers.get("x-fanlink-signature"), raw):
        raise HTTPException(status_code=401, detail="Invalid worker request signature")
    try:
        payload = RunRequest.model_validate_json(raw)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid automation job payload")

    if os.getenv("AUTOMATION_AGENT_EXECUTION_ENABLED") != "true":
        raise HTTPException(status_code=503, detail="Agent execution is disabled pending security and staging approval")
    if os.getenv("AUTOMATION_ENVIRONMENT") != "staging":
        raise HTTPException(status_code=503, detail="Browser automation is restricted to a dedicated staging environment")
    validated_origin = validated_staging_origin()
    if validated_origin is None:
        raise HTTPException(status_code=503, detail="FANLINK_APP_URL must exactly match the configured, non-production FANLINK_STAGING_HOST") 
    base_url, _ = validated_origin
    if not os.getenv("BROWSER_USE_API_KEY"):
        raise HTTPException(status_code=503, detail="Browser Use credentials are not configured")

    async with semaphore:
        env = agent_environment(base_url)
        try:
            process = await asyncio.create_subprocess_exec(
                sys.executable,
                os.path.join(os.path.dirname(__file__), "run_agent.py"),
                str(payload.job_id),
                payload.task_type.value,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.DEVNULL,
                env=env,
                preexec_fn=drop_agent_privileges if os.name == "posix" else None,
            )
            stdout, _ = await asyncio.wait_for(process.communicate(), timeout=105)
            if process.returncode != 0:
                raise RuntimeError("Agent subprocess failed")
            result = json.loads(stdout.decode("utf-8"))
            if result.get("job_id") != str(payload.job_id) or result.get("task_type") != payload.task_type.value or result.get("status") != "completed":
                raise RuntimeError("Agent returned an incomplete or mismatched result")
            return result
        except asyncio.TimeoutError:
            if "process" in locals() and process.returncode is None:
                process.kill()
                await process.wait()
            raise HTTPException(status_code=504, detail="Browser automation timed out")
        except HTTPException:
            raise
        except Exception as exc:
            logger.warning("Automation subprocess failed: %s", type(exc).__name__)
            raise HTTPException(status_code=502, detail="Browser automation did not complete")
