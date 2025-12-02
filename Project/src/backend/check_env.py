
import os
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("OPENAI_API_KEY")
if api_key:
    print(f"OPENAI_API_KEY is set (length: {len(api_key)})")
    if api_key.startswith("sk-"):
        print("OPENAI_API_KEY starts with 'sk-'")
    else:
        print("OPENAI_API_KEY does NOT start with 'sk-'")
else:
    print("OPENAI_API_KEY is NOT set")

notion_key = os.getenv("NOTION_API_KEY")
if notion_key:
    print(f"NOTION_API_KEY is set (length: {len(notion_key)})")
else:
    print("NOTION_API_KEY is NOT set")
