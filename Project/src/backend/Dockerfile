# Use Python 3.11 slim image as base
FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Install initial system dependencies required for setup
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    ca-certificates \
    gnupg \
    && rm -rf /var/lib/apt/lists/*

# Install Node.js (via NodeSource setup script)
RUN curl -fsSL https://deb.nodesource.com/setup_20.x | bash - \
    && apt-get install -y --no-install-recommends \
    nodejs \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Install ffmpeg separately to save temporary space
RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# Pre-install Notion MCP server to prevent runtime download delays
RUN npm install -g @notionhq/notion-mcp-server

# Verify Node.js installation and setup symlinks if needed
RUN echo "Verifying Node.js installation..." \
    && node --version \
    && npm --version \
    && npx --version \
    && echo "Locating npx..." \
    && which npx || echo "npx not found in PATH" \
    # Create symlinks to /usr/local/bin just in case
    && ln -sf $(which node) /usr/local/bin/node \
    && ln -sf $(which npm) /usr/local/bin/npm \
    && ln -sf $(which npx) /usr/local/bin/npx \
    && echo "Symlinks created in /usr/local/bin" \
    && ls -l /usr/local/bin/npx

# Copy requirements file
COPY requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Expose port 8000
EXPOSE 8000

# Set environment variables
ENV PYTHONUNBUFFERED=1
ENV PYTHONDONTWRITEBYTECODE=1

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD python -c "import requests; requests.get('http://localhost:8000/health')"

# Run the application
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
