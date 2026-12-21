FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app
COPY apps/automation-worker/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt \
    && groupadd --gid 10001 fanlink-agent \
    && useradd --uid 10001 --gid 10001 --no-create-home --shell /usr/sbin/nologin fanlink-agent \
    && mkdir -p /tmp/fanlink-agent-home \
    && chown 10001:10001 /tmp/fanlink-agent-home
COPY apps/automation-worker/ ./
EXPOSE 10000
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "10000"]
