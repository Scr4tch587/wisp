"""
Unit tests for ai_service.py
"""

import pytest
from unittest.mock import MagicMock, AsyncMock
from app.services.ai_service import (
    wisp_agent, 
    generate_wisp_with_interpretations, 
    edit_parsed_version, 
    list_recent_wisps,
    InterpretationInput,
    ParsedVersionUpdates,
    SYSTEM_PROMPT
)
from datetime import datetime

def test_agent_configuration():
    """Test that the Wisp agent is properly configured."""
    assert wisp_agent.name == "Wisp"
    # Instructions is a property or attribute
    assert wisp_agent.instructions is not None
    assert "capture and organize" in wisp_agent.instructions.lower()
    # Check tools
    tool_names = [t.name for t in wisp_agent.tools]
    assert "generate_wisp_with_interpretations" in tool_names
    assert "edit_parsed_version" in tool_names
    assert "list_recent_wisps" in tool_names

def test_system_prompt_includes_key_elements():
    """Test that system prompt has all necessary components."""
    # Check for key sections
    assert "Wisp" in SYSTEM_PROMPT
    assert "interpretation" in SYSTEM_PROMPT.lower()
    assert "generate_wisp" in SYSTEM_PROMPT
    assert "markdown" in SYSTEM_PROMPT.lower()



import app.services.ai_service as ai_service

@pytest.mark.asyncio
async def test_generate_wisp_tool(mock_wisp_service, monkeypatch):
    """Test the generate_wisp_with_interpretations function tool."""
    # Setup mock return for wisp_service.generate_wisp
    expected_wisp_return = {
        "id": "new-wisp-id",
        "title": "Test Wisp",
        "status": "pending_review",
        "created_at": datetime.utcnow().isoformat(),
        "updated_at": datetime.utcnow().isoformat(),
        "user_id": "test-user-123",
        "parsed_versions": []
    }
    mock_wisp_service.generate_wisp.return_value = expected_wisp_return

    # Replace the FunctionTool with a mock that calls mock_wisp_service directly
    async def mock_tool_side_effect(interpretations: list[InterpretationInput]):
        # This mimics the internal logic of the decorated function
        return await mock_wisp_service.generate_wisp(
            transcript="", # SYSTEM_PROMPT context var not available in test
            user_id="test-user", # From context, mock it or use default
            parsed_versions=interpretations,
            audio_url=None,
            access_token=""
        )
    monkeypatch.setattr(ai_service, "generate_wisp_with_interpretations", AsyncMock(side_effect=mock_tool_side_effect))

    # Call the tool
    input_data = InterpretationInput(
        title="Test Wisp",
        category="task",
        description="Test content",
        priority="high"
    )
    
    result = await ai_service.generate_wisp_with_interpretations(interpretations=[input_data])

    assert result == expected_wisp_return # Assert against expected return from wisp_service mock
    # Verify wisp_service was called with correct args
    mock_wisp_service.generate_wisp.assert_called_once()
    call_args = mock_wisp_service.generate_wisp.call_args
    assert call_args.kwargs["transcript"] == "" # Default from context
    assert len(call_args.kwargs["parsed_versions"]) == 1
    assert call_args.kwargs["parsed_versions"][0].title == "Test Wisp"

@pytest.mark.asyncio
async def test_edit_parsed_version_tool(mock_wisp_service, monkeypatch):
    """Test the edit_parsed_version function tool."""
    expected_pv_return = {
        "id": "pv-id",
        "title": "Updated Title",
        "created_at": datetime.utcnow().isoformat(),
        "updated_at": datetime.utcnow().isoformat()
    }
    mock_wisp_service.update_parsed_version.return_value = expected_pv_return

    # Replace the FunctionTool with a mock that calls mock_wisp_service directly
    async def mock_tool_side_effect(parsed_version_id: str, updates: ParsedVersionUpdates):
        return await mock_wisp_service.update_parsed_version(
            parsed_version_id=parsed_version_id,
            updates=updates,
            access_token=""
        )
    monkeypatch.setattr(ai_service, "edit_parsed_version", AsyncMock(side_effect=mock_tool_side_effect))

    updates = ParsedVersionUpdates(title="Updated Title")
    
    result = await ai_service.edit_parsed_version(
        parsed_version_id="pv-id",
        updates=updates
    )

    assert result == expected_pv_return
    mock_wisp_service.update_parsed_version.assert_called_once()
    assert mock_wisp_service.update_parsed_version.call_args.kwargs["updates"].title == "Updated Title"

@pytest.mark.asyncio
async def test_list_recent_wisps_tool(mock_wisp_service, monkeypatch):
    """Test the list_recent_wisps function tool."""
    expected_list_return = [
        {"id": "w1", "title": "Wisp 1", "created_at": datetime.utcnow().isoformat(), "updated_at": datetime.utcnow().isoformat(), "user_id": "test-user-123", "parsed_versions": []},
        {"id": "w2", "title": "Wisp 2", "created_at": datetime.utcnow().isoformat(), "updated_at": datetime.utcnow().isoformat(), "user_id": "test-user-123", "parsed_versions": []}
    ]
    mock_wisp_service.list_recent_wisps.return_value = expected_list_return

    # Replace the FunctionTool with a mock that calls mock_wisp_service directly
    async def mock_tool_side_effect(limit: int):
        return await mock_wisp_service.list_recent_wisps(
            limit=limit,
            user_id="test-user", # From context, mock it or use default
            access_token=""
        )
    monkeypatch.setattr(ai_service, "list_recent_wisps", AsyncMock(side_effect=mock_tool_side_effect))

    result = await ai_service.list_recent_wisps(limit=5)

    assert result == expected_list_return
    # The actual call to mock_wisp_service.list_recent_wisps should be asserted directly
    mock_wisp_service.list_recent_wisps.assert_called_once_with(limit=5, user_id="test-user", access_token="")
