# ADK Agent Project

This is an ADK (Agent Development Kit) agent project created following the Python Quickstart guide.

## Setup

1. **Set your API key**: Create a `.env` file in this directory:
   ```bash
   echo 'GOOGLE_API_KEY="YOUR_API_KEY"' > .env
   ```
   
   Get your API key from [Google AI Studio](https://aistudio.google.com/app/apikey)

## Running the Agent

### Command-line interface:
```bash
adk run my_agent
```

### Web interface:
From the parent directory (`Project/src/backend/`), run:
```bash
adk web --port 8000
```

Then access the web interface at http://localhost:8000

## Project Structure

- `agent.py` - Main agent code with root_agent definition
- `.env` - API keys (create this file, not tracked in git)
- `__init__.py` - Python package marker






