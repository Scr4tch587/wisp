import asyncio
import os
from supabase import create_client
from dotenv import load_dotenv

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("SUPABASE_KEY")

async def main():
    if not SUPABASE_URL or not SUPABASE_SERVICE_ROLE_KEY:
        print("Missing Supabase credentials")
        return

    supabase = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
    
    try:
        # Try to list users from auth.users
        # Note: Direct access to auth.users via client might be restricted or require admin API
        # The supabase-py client has an auth.admin interface for this
        response = supabase.auth.admin.list_users()
        users = response.users
        
        if users:
            print(f"Found {len(users)} users.")
            print(f"First user ID: {users[0].id}")
            print(f"First user Email: {users[0].email}")
        else:
            print("No users found. Creating a test user...")
            # Create a test user
            try:
                user = supabase.auth.admin.create_user({
                    "email": "test@example.com",
                    "password": "password123",
                    "email_confirm": True
                })
                print(f"Created test user: {user.user.id}")
            except Exception as e:
                print(f"Error creating user: {e}")

    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    asyncio.run(main())
