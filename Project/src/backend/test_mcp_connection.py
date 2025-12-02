#!/usr/bin/env python3
"""
Simple script to test MCP server connection.
This verifies that the MCP server can be created and initialized.
"""

import asyncio
import sys
import os

# Add the backend directory to the path
sys.path.insert(0, os.path.dirname(__file__))

# Temporarily set placeholder Supabase values to avoid initialization errors
# (The actual Supabase connection will work when real credentials are provided)
os.environ.setdefault("SUPABASE_URL", "")
os.environ.setdefault("SUPABASE_KEY", "")

# Now import - this should work even with placeholder values
from app.services.ai_service import create_notion_mcp_server, create_wisp_agent
from app.core.config import settings


async def test_mcp_connection():
    """Test if MCP server can be created and connected."""
    print("=" * 60)
    print("Testing MCP Server Connection")
    print("=" * 60)
    
    # Check configuration
    print("\n1. Checking configuration...")
    notion_token = settings.MCP_NOTION_TOKEN or settings.NOTION_API_KEY
    if not notion_token:
        print("❌ ERROR: No Notion token found!")
        print("   Please set either MCP_NOTION_TOKEN or NOTION_API_KEY in your .env file")
        return False
    else:
        print(f"✅ Notion token found (length: {len(notion_token)})")
    
    print(f"   MCP Command: {settings.MCP_NOTION_COMMAND}")
    print(f"   MCP Args: {settings.MCP_NOTION_ARGS}")
    
    # Try to create MCP server
    print("\n2. Creating MCP server instance...")
    try:
        mcp_server = create_notion_mcp_server()
        if not mcp_server:
            print("❌ ERROR: Failed to create MCP server (returned None)")
            return False
        print("✅ MCP server instance created successfully")
    except Exception as e:
        print(f"❌ ERROR: Exception while creating MCP server: {e}")
        import traceback
        traceback.print_exc()
        return False
    
    # Try to initialize MCP server (async context manager)
    print("\n3. Initializing MCP server (entering async context)...")
    try:
        async with mcp_server:
            print("✅ MCP server context entered successfully")
            
            # Note: MCP tools are automatically exposed to the agent
            # We don't need to manually list them - the SDK handles it
            print("\n4. MCP tools will be automatically available to the agent")
            print("   (The SDK handles tool discovery and exposure)")
            
            # Try to create agent with MCP server
            print("\n5. Creating agent with MCP server...")
            try:
                agent = create_wisp_agent(mcp_server=mcp_server)
                print("✅ Agent created successfully with MCP server")
                
                # Check if agent has MCP servers
                if hasattr(agent, 'mcp_servers') and agent.mcp_servers:
                    print(f"✅ Agent has {len(agent.mcp_servers)} MCP server(s) configured")
                else:
                    print("⚠️  WARNING: Agent doesn't seem to have MCP servers configured")
                    
            except Exception as e:
                print(f"❌ ERROR: Failed to create agent: {e}")
                import traceback
                traceback.print_exc()
                return False
            
            print("\n" + "=" * 60)
            print("✅ MCP CONNECTION TEST PASSED!")
            print("=" * 60)
            return True
            
    except Exception as e:
        print(f"❌ ERROR: Failed to enter MCP server context: {e}")
        import traceback
        traceback.print_exc()
        return False


if __name__ == "__main__":
    print("\nStarting MCP connection test...\n")
    success = asyncio.run(test_mcp_connection())
    sys.exit(0 if success else 1)

