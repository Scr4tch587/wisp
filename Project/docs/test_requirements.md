Context
The current test suite located in @tests/ is largely commented out or outdated. Several tests fail because they do not account for recent changes like authentication requirements on API endpoints. To meet the project requirement of "Automated tests with execution proof and coverage ≥70%", we need to reactivate these tests, mock external dependencies (OpenAI, Supabase), and configure a proper coverage report.

Objectives


        
      Reactivate & Update Unit Tests: Uncomment and fix test_ai_service.py and test_wisp_service.py to match current function signatures and async patterns.

        
      Fix Integration Tests: Update test_code.py to handle authenticated endpoints by injecting valid JWT test tokens.

        
      Mock External Services: Implement mocking for OpenAI (in test_ai_service.py) and Supabase (in test_wisp_service.py and test_auth.py) to ensure tests are fast, reliable, and free of side effects.

        
      Achieve Coverage Goal: Configure pytest-cov and ensure we hit the ≥70% code coverage metric.


Detailed Task List

Fix API Integration Tests (test_code.py)



        
      
 Update TestWispsAPI to generate and include a valid Bearer token in request headers (utilize create_test_token helper from test_auth.py).   
        Task actions
            
      Convert to child item
     Delete 

        
      
 Remove @pytest.mark.skip decorators once auth is handled.   
        Task actions
            
      Convert to child item
     Delete 

        
      
 Ensure 404/501 responses are asserted correctly for unimplemented endpoints.   
        Task actions
            
      Convert to child item
     Delete 


Enable Wisp Service Tests (test_wisp_service.py)



        
      
 Uncomment all tests.   
        Task actions
            
      Convert to child item
     Delete 

        
      
 Mocking Strategy: detailed tests should not hit the live production database.


        
      Create a mock for the Supabase client or the specific CRUD functions if the service layer calls them directly.

        
      Ensure generate_wisp, edit_wisp, and list_recent_wisps logic is verified without network calls.

   
        Task actions
            
      Convert to child item
     Delete 

        
      
 Verify created_at vs updated_at logic.   
        Task actions
            
      Convert to child item
     Delete 


Enable AI Service Tests (test_ai_service.py)



        
      
 Uncomment all tests.   
        Task actions
            
      Convert to child item
     Delete 

        
      
 Mocking Strategy: Do not make real calls to OpenAI APIs during standard unit tests.


        
      Mock openai.ChatCompletion.create (or the specific method used in ai_service) to return predefined JSON responses.

        
      Verify that the System Prompt is correctly constructed and passed to the model.

        
      Verify that the agent's tools (generate_wisp, etc.) are correctly defined in the configuration.

   
        Task actions
            
      Convert to child item
     Delete 


Refine Auth Tests (test_auth.py)



        
      
 Review TestProtectedEndpoints and ensure TestClient is properly simulating requests.   
        Task actions
            
      Convert to child item
     Delete 

        
      
 Address the TODO regarding mocking the Supabase client for user validation if necessary.   
        Task actions
            
      Convert to child item
     Delete 


Coverage & Reporting



        
      
 Install/Verify pytest-cov is in requirements.txt.   
        Task actions
            
      Convert to child item
     Delete 

        
      
 Create/Update pytest.ini or pyproject.toml to include coverage configuration: 1 [tool:pytest] 2 addopts = --cov=src/backend/app --cov-report=term-missing   
        Task actions
            
      Convert to child item
     Delete 

        
      
 Establish a "smoke test" command that runs all non-integration tests (fast) and a separate command for the "live" Supabase integration test (test_supabase_wisps.py).   
        Task actions
            
      Convert to child item
     Delete 


Acceptance Criteria 
- All tests in @tests/ (excluding explicit "live" integration tests requiring local DB) pass with pytest.   
- pytest --cov reports >=70% total coverage for src/backend/app.   
- No real API credits (OpenAI) are consumed during standard test execution.   
- CI pipeline (or local script) produces a readable test report.