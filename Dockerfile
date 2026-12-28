FROM python:3.11-slim
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg imagemagick fonts-dejavu-core && rm -rf /var/lib/apt/lists/*
RUN useradd -m -u 1000 user
WORKDIR /app
COPY requirements-deploy.txt .
RUN pip install --no-cache-dir -r requirements-deploy.txt
COPY --chown=user app ./app
COPY --chown=user templates ./templates
COPY --chown=user static ./static
RUN mkdir runtime && chown user runtime
USER user
ENV HF_HOME=/tmp/hf MPLBACKEND=Agg DATA_DIR=/app/runtime OMP_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1 MALLOC_ARENA_MAX=2 PORT=7860
EXPOSE 7860
CMD gunicorn --chdir /app/runtime --pythonpath /app -b 0.0.0.0:$PORT -w 1 --threads 4 --timeout 600 "app:create_app()"
