# Python Quickstart for ADK

This guide shows you how to get up and running with Agent Development Kit (ADK) for Python. Before you start, make sure you have the following installed:

- **Python 3.10 or later**
- **pip** for installing packages

## Installation

Install ADK by running the following command:

```bash
pip install google-adk
```

**Recommended:** create and activate a Python virtual environment

```bash
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install google-adk
```

## Create an agent project

Run the `adk create` command to start a new agent project.

```bash
adk create my_agent
```

Or manually create the project structure (as done in this project):

```
my_agent/
    agent.py      # main agent code
    .env          # API keys or project IDs
    __init__.py
```

## Explore the agent project

The created agent project has the following structure, with the `agent.py` file containing the main control code for the agent.

```
my_agent/
    agent.py      # main agent code
    .env          # API keys or project IDs
    __init__.py
```

## Update your agent project

The `agent.py` file contains a `root_agent` definition which is the only required element of an ADK agent. You can also define tools for the agent to use. Update the generated `agent.py` code to include a `get_current_time` tool for use by the agent, as shown in the following code:

```python
from google.adk.agents.llm_agent import Agent


# Mock tool implementation
def get_current_time(city: str) -> dict:
    """Returns the current time in a specified city."""
    return {"status": "success", "city": city, "time": "10:30 AM"}


root_agent = Agent(
    model='gemini-2.5-flash',
    name='root_agent',
    description="Tells the current time in a specified city.",
    instruction="You are a helpful assistant that tells the current time in cities. Use the 'get_current_time' tool for this purpose.",
    tools=[get_current_time],
)
```

## Set your API key

This project uses the Gemini API, which requires an API key. If you don't already have a Gemini API key, create a key in [Google AI Studio](https://aistudio.google.com/app/apikey) on the API Keys page.

In a terminal window, write your API key into an `.env` file as an environment variable:

**Update: `my_agent/.env`**

```bash
echo 'GOOGLE_API_KEY="YOUR_API_KEY"' > my_agent/.env
```

> **Note:** Using other AI models with ADK
> 
> You can use other models by changing the `model` parameter in the `Agent` definition. Supported models include:
> - `gemini-2.5-flash` (default, fast and efficient)
> - `gemini-3-pro-preview` (more capable, preview)
> - Other Gemini models as they become available

## Run your agent

You can run your ADK agent with an interactive command-line interface using the `adk run` command or the ADK web user interface provided by the ADK using the `adk web` command. Both these options allow you to test and interact with your agent.

### Run with command-line interface

Run your agent using the `adk run` command-line tool.

```bash
adk run my_agent
```

This starts an interactive CLI where you can chat with your agent.

### Run with web interface

The ADK framework provides a web interface you can use to test and interact with your agent. You can start the web interface using the following command:

```bash
adk web --port 8000
```

> **Note**
> 
> Run this command from the parent directory that contains your `my_agent/` folder. For example, if your agent is inside `agents/my_agent/`, run `adk web` from the `agents/` directory.

This command starts a web server with a chat interface for your agent. You can access the web interface at [http://localhost:8000](http://localhost:8000). Select the agent at the upper left corner and type a request.

## Next Steps

- Add more tools to your agent
- Customize the agent's instructions and behavior
- Deploy your agent using `adk deploy`
- Create eval sets for testing with `adk eval_set`
- Run evaluations with `adk eval`

## Troubleshooting

### Common Issues

1. **Module not found errors**: Make sure you've installed `google-adk` in your active Python environment
2. **API key errors**: Verify your `.env` file exists and contains a valid `GOOGLE_API_KEY`
3. **Port already in use**: Use a different port with `adk web --port 8080`

### Getting Help

- Check the [ADK documentation](https://cloud.google.com/vertex-ai/docs/adk)
- Review the example agents in the ADK repository
- Check the command help: `adk --help` or `adk <command> --help`






