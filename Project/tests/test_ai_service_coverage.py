
import pytest
from unittest.mock import MagicMock, AsyncMock, patch
import sys
from importlib import reload

from app.services.wisp_service import wisp_service
from app.core.config import settings

@pytest.fixture(scope="function")
def mock_ai_service():
    """
    Patch the function_tool decorator to be a pass-through, 
    then import/reload the ai_service module so the functions are not wrapped.
    """
    with patch("agents.function_tool", side_effect=lambda f: f):
        if "app.services.ai_service" in sys.modules:
            import app.services.ai_service
            reload(app.services.ai_service)
        else:
            import app.services.ai_service
        yield app.services.ai_service

@pytest.fixture
def mock_wisp_service_instance():
    with patch("app.services.ai_service.wisp_service") as mock:
        yield mock

@pytest.fixture
def mock_contexts(mock_ai_service):
    # Mock context variables from the reloaded module
    t_ctx = mock_ai_service._get_transcript_context()
    u_ctx = mock_ai_service._get_user_id_context()
    a_ctx = mock_ai_service._get_access_token_context()
    
    t_token = t_ctx.set("test transcript")
    u_token = u_ctx.set("test-user")
    a_token = a_ctx.set("test-token")
    
    yield
    
    t_ctx.reset(t_token)
    u_ctx.reset(u_token)
    a_ctx.reset(a_token)

@pytest.mark.asyncio
async def test_generate_wisp_with_interpretations_success(mock_ai_service, mock_wisp_service_instance, mock_contexts):
    """Test successful wisp generation with interpretation."""
    mock_wisp_service_instance.generate_wisp = AsyncMock(return_value={"id": "w1"})
    
    InterpretationInput = mock_ai_service.InterpretationInput
    
    interp = InterpretationInput(
        title="Test Title",
        description="Test Desc",
        category="task",
        priority="high",
        deadline="2023-01-01T12:00:00",
        confidence=0.9
    )
    
    result = await mock_ai_service.generate_wisp_with_interpretations(interpretations=[interp])
    
    assert result["id"] == "w1"
    mock_wisp_service_instance.generate_wisp.assert_called_once()
    call_kwargs = mock_wisp_service_instance.generate_wisp.call_args.kwargs
    assert call_kwargs["transcript"] == "test transcript"
    assert call_kwargs["user_id"] == "test-user"
    assert call_kwargs["access_token"] == "test-token"
    assert len(call_kwargs["parsed_versions"]) == 1
    assert call_kwargs["parsed_versions"][0].title == "Test Title"

@pytest.mark.asyncio
async def test_generate_wisp_invalid_deadline(mock_ai_service, mock_wisp_service_instance, mock_contexts):
    """Test handling of invalid deadline format."""
    mock_wisp_service_instance.generate_wisp = AsyncMock(return_value={"id": "w1"})
    
    InterpretationInput = mock_ai_service.InterpretationInput
    interp = InterpretationInput(title="T", deadline="invalid-date")
    
    await mock_ai_service.generate_wisp_with_interpretations(interpretations=[interp])
    
    call_kwargs = mock_wisp_service_instance.generate_wisp.call_args.kwargs
    # Deadline should be None because parsing failed
    assert call_kwargs["parsed_versions"][0].deadline is None

@pytest.mark.asyncio
async def test_edit_parsed_version_success(mock_ai_service, mock_wisp_service_instance, mock_contexts):
    """Test successful parsed version update."""
    mock_wisp_service_instance.update_parsed_version = AsyncMock(return_value={"id": "pv1"})
    
    ParsedVersionUpdates = mock_ai_service.ParsedVersionUpdates
    updates = ParsedVersionUpdates(title="New Title")
    
    result = await mock_ai_service.edit_parsed_version(parsed_version_id="pv1", updates=updates)
    
    assert result["id"] == "pv1"
    mock_wisp_service_instance.update_parsed_version.assert_called_once()
    assert mock_wisp_service_instance.update_parsed_version.call_args.kwargs["updates"]["title"] == "New Title"

@pytest.mark.asyncio
async def test_select_interpretation_success(mock_ai_service, mock_wisp_service_instance, mock_contexts):
    """Test successful interpretation selection."""
    mock_wisp_service_instance.update_wisp = AsyncMock(return_value={"id": "w1"})
    
    result = await mock_ai_service.select_interpretation(wisp_id="w1", parsed_version_id="pv1")
    
    assert result["id"] == "w1"
    mock_wisp_service_instance.update_wisp.assert_called_once()
    assert mock_wisp_service_instance.update_wisp.call_args.kwargs["updates"]["selected_parsed_version_id"] == "pv1"

@pytest.mark.asyncio
async def test_list_recent_wisps_success(mock_ai_service, mock_wisp_service_instance, mock_contexts):
    """Test listing recent wisps."""
    mock_wisp_service_instance.list_recent_wisps = AsyncMock(return_value=[{"id": "w1"}])
    
    result = await mock_ai_service.list_recent_wisps(limit=5)
    
    assert result["count"] == 1
    assert result["wisps"][0]["id"] == "w1"
    mock_wisp_service_instance.list_recent_wisps.assert_called_once()

def test_create_notion_mcp_server_success(mock_ai_service):
    """Test MCP server creation with valid config."""
    with patch("app.services.ai_service.settings") as mock_settings:
        mock_settings.MCP_NOTION_TOKEN = "test-token"
        mock_settings.NOTION_API_KEY = "fallback-token"
        mock_settings.MCP_NOTION_COMMAND = "node"
        mock_settings.MCP_NOTION_ARGS = ["index.js"]
        
        server = mock_ai_service.create_notion_mcp_server()
        assert server is not None
        assert server.name == "Notion MCP Server"

def test_create_notion_mcp_server_no_token(mock_ai_service):
    """Test MCP server creation failure when no token."""
    with patch("app.services.ai_service.settings") as mock_settings:
        mock_settings.MCP_NOTION_TOKEN = None
        mock_settings.NOTION_API_KEY = None
        
        server = mock_ai_service.create_notion_mcp_server()
        assert server is None

def test_create_wisp_agent_with_mcp(mock_ai_service):
    """Test agent creation with MCP server."""
    mock_mcp = MagicMock()
    agent = mock_ai_service.create_wisp_agent(mcp_server=mock_mcp)
    
    assert agent.name == "Wisp"
    assert mock_mcp in agent.mcp_servers

def test_create_wisp_agent_without_mcp(mock_ai_service):
    """Test agent creation without MCP server."""
    agent = mock_ai_service.create_wisp_agent(mcp_server=None)
    
    assert agent.name == "Wisp"
    assert agent.mcp_servers == []
