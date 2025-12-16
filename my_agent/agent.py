from google.adk.agents import Agent
from google.adk.tools.mcp_tool import McpToolset
from google.adk.tools.mcp_tool.mcp_session_manager import StdioConnectionParams
from mcp import StdioServerParameters
import os


# Load Notion token from environment (or .env), not from source control
NOTION_TOKEN = os.getenv("NOTION_API_KEY")
if NOTION_TOKEN is None:
    raise ValueError(
        "NOTION_API_KEY is not set. Please add it to your .env file and keep that file out of source control."
    )


root_agent = Agent(

    model="gemini-2.5-pro",

    name="notion_agent",

    instruction="Help users get information from Notion. your name is arjun.",

    tools=[

        McpToolset(

            connection_params=StdioConnectionParams(

                server_params = StdioServerParameters(

                    command="npx",

                    args=[

                        "-y",

                        "@notionhq/notion-mcp-server",

                    ],

                    env={

                        "NOTION_TOKEN": NOTION_TOKEN,

                    }

                ),

                timeout=30,

            ),

        )

    ],

)
