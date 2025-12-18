import os
from dotenv import load_dotenv
from notion_client import Client
from notion_client.errors import APIResponseError

def test_notion_config():
    print("--- Testing Notion API Configuration ---")
    load_dotenv() # Load environment variables from .env

    notion_api_key = os.getenv("NOTION_API_KEY")
    notion_database_id = os.getenv("NOTION_DATABASE_ID")

    if not notion_api_key:
        print("❌ NOTION_API_KEY is not set in your .env file.")
        print("Please ensure it's configured correctly.")
        return

    print(f"✅ NOTION_API_KEY is set (length: {len(notion_api_key)})")

    try:
        # Initialize Notion client
        client = Client(auth=notion_api_key)
        
        # Test API key by searching (requires API key to be valid)
        print("Attempting to search Notion to verify API key...")
        # Search without filter to avoid validation errors on specific object types
        list_response = client.search()
        
        print(f"✅ Successfully connected to Notion API. Found {len(list_response['results'])} objects accessible by the integration.")
        
        # Optionally, check the specific database ID if provided
        if notion_database_id:
            print(f"✅ NOTION_DATABASE_ID is set: {notion_database_id}")
            print(f"Attempting to retrieve database with ID '{notion_database_id}' to verify its existence and accessibility...")
            try:
                db_response = client.databases.retrieve(database_id=notion_database_id)
                # Notion database title handling can be tricky if empty
                title_obj = db_response.get('title', [])
                db_title = title_obj[0]['plain_text'] if title_obj else "Untitled Database"
                print(f"✅ Successfully retrieved database: '{db_title}'")
            except APIResponseError as e:
                print(f"❌ Failed to retrieve database with ID '{notion_database_id}'.")
                print(f"   Error: {e.code} - {str(e)}")
                print("   Please check if the NOTION_DATABASE_ID is correct and if the integration has access to this database.")
        else:
            print("⚠️ NOTION_DATABASE_ID is not set in your .env file. Cannot verify specific database access.")

    except APIResponseError as e:
        print("❌ Failed to connect to Notion API.")
        print(f"   Error: {e.code} - {str(e)}")
        print("   This usually means your NOTION_API_KEY is invalid or lacks necessary permissions.")
    except Exception as e:
        print(f"❌ An unexpected error occurred: {e}")

if __name__ == "__main__":
    test_notion_config()
