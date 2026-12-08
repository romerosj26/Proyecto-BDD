FROM python:3.12-slim

ENV PYTHONUNBUFFERED=1

WORKDIR /app

COPY Pagina-Web/backend/requirements.txt /tmp/requirements.txt
RUN pip install --no-cache-dir -r /tmp/requirements.txt

COPY Pagina-Web /app/Pagina-Web

WORKDIR /app/Pagina-Web/backend

CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}"]
