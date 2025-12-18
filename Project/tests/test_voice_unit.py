
import pytest
from unittest.mock import MagicMock, AsyncMock
from app.api.voice import handle_session_event
from agents.realtime import RealtimeSessionEvent
import base64

@pytest.fixture
def mock_websocket():
    ws = AsyncMock()
    ws.send_json = AsyncMock()
    return ws

class MockEvent:
    def __init__(self, type, **kwargs):
        self.type = type
        for k, v in kwargs.items():
            setattr(self, k, v)

@pytest.mark.asyncio
async def test_handle_audio_event(mock_websocket):
    """Test handling of 'audio' event."""
    audio_data = b"test-audio"
    event = MockEvent("audio", audio=MagicMock(data=audio_data))
    
    await handle_session_event(event, mock_websocket)
    
    mock_websocket.send_json.assert_called_once()
    call_args = mock_websocket.send_json.call_args[0][0]
    assert call_args["type"] == "audio"
    assert call_args["data"] == base64.b64encode(audio_data).decode()

@pytest.mark.asyncio
async def test_handle_tool_start(mock_websocket):
    """Test handling of 'tool_start' event."""
    # Create mock tool and explicitly set name attribute
    tool_mock = MagicMock()
    tool_mock.name = "my_tool"
    
    event = MockEvent("tool_start", tool=tool_mock)
    
    await handle_session_event(event, mock_websocket)
    
    mock_websocket.send_json.assert_called_once()
    call_args = mock_websocket.send_json.call_args[0][0]
    assert call_args["type"] == "tool_start"
    assert call_args["tool_name"] == "my_tool"

@pytest.mark.asyncio
async def test_handle_tool_end_wisp_created(mock_websocket):
    """Test handling of 'tool_end' for wisp creation."""
    wisp_data = {"id": "w1", "title": "Test Wisp"}
    
    tool_mock = MagicMock()
    tool_mock.name = "generate_wisp_with_interpretations"
    
    event = MockEvent(
        "tool_end", 
        tool=tool_mock,
        output=wisp_data
    )
    
    await handle_session_event(event, mock_websocket)
    
    mock_websocket.send_json.assert_called_once()
    call_args = mock_websocket.send_json.call_args[0][0]
    assert call_args["type"] == "wisp_created"
    assert call_args["wisp"] == wisp_data

@pytest.mark.asyncio
async def test_handle_tool_end_parsed_version_updated(mock_websocket):
    """Test handling of 'tool_end' for editing parsed version."""
    pv_data = {"id": "pv1", "title": "Updated"}
    
    tool_mock = MagicMock()
    tool_mock.name = "edit_parsed_version"
    
    event = MockEvent(
        "tool_end", 
        tool=tool_mock,
        output=pv_data
    )
    
    await handle_session_event(event, mock_websocket)
    
    mock_websocket.send_json.assert_called_once()
    call_args = mock_websocket.send_json.call_args[0][0]
    assert call_args["type"] == "parsed_version_updated"
    assert call_args["parsed_version"] == pv_data

@pytest.mark.asyncio
async def test_handle_transcript_event(mock_websocket):
    """Test handling of raw transcript event."""
    # Mimic the structure: event.data.data.model_dump() -> dict
    # OR event.data.model_dump() -> dict (the code handles both via hasattr check)
    
    # We'll set up so that event.data.data works, as MagicMock autovivifies attrs
    inner_data_obj = MagicMock()
    inner_data_obj.model_dump.return_value = {
        "type": "conversation.item.input_audio_transcription.completed",
        "transcript": "Hello world"
    }
    
    # The event.data mock needs a .data attribute that returns our inner object
    raw_data_wrapper = MagicMock()
    raw_data_wrapper.data = inner_data_obj
    
    event = MockEvent("raw_model_event", data=raw_data_wrapper)
    
    await handle_session_event(event, mock_websocket)
    
    mock_websocket.send_json.assert_called_once()
    call_args = mock_websocket.send_json.call_args[0][0]
    assert call_args["type"] == "transcript"
    assert call_args["text"] == "Hello world"
    assert call_args["role"] == "user"

@pytest.mark.asyncio
async def test_handle_error_event(mock_websocket):
    """Test handling of error event."""
    event = MockEvent("error", error="Something went wrong")
    
    await handle_session_event(event, mock_websocket)
    
    mock_websocket.send_json.assert_called_once()
    call_args = mock_websocket.send_json.call_args[0][0]
    assert call_args["type"] == "error"
    assert call_args["message"] == "Something went wrong"
