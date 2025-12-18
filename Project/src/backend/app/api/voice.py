from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query, status
import logging

# Guard import of ai_service — it can raise at import-time in some envs (agents strict schema).
try:
    from app.services.ai_service import wisp_agent, create_wisp_agent, create_notion_mcp_server  # type: ignore
except Exception as exc:  # pragma: no cover - defensive
    wisp_agent = None
    create_wisp_agent = None
    create_notion_mcp_server = None
    logging.getLogger(__name__).warning(
        "Failed to import app.services.ai_service — continuing without wisp_agent: %s",
        exc,
    )
from app.services.wisp_service import wisp_service
from app.services.auth_service import auth_service
from agents.realtime import RealtimeRunner, RealtimeSession, RealtimeSessionEvent
from agents.realtime.model import RealtimeModelConfig
from contextvars import ContextVar
import logging
import asyncio
import base64
import uuid
from opentelemetry import trace

router = APIRouter()
logger = logging.getLogger(__name__)
tracer = trace.get_tracer(__name__)

# Context variables to store current transcript and user ID for tool access
# This allows tools to access the transcript and user_id even though they execute automatically
current_transcript_context: ContextVar[str] = ContextVar('current_transcript', default="")
current_user_id_context: ContextVar[str] = ContextVar('current_user_id', default="")
current_access_token_context: ContextVar[str] = ContextVar('current_access_token', default="")


@router.websocket("/ws/voice")
async def websocket_voice(websocket: WebSocket, token: str = Query(...)):
    """
    Single WebSocket endpoint for voice interaction with AI agent.
    """
    await websocket.accept()
    logger.info("WebSocket connection accepted")

    # Authenticate user
    try:
        user_id = auth_service.get_user_id_from_token(token)
        current_user_id_context.set(user_id)
        current_access_token_context.set(token)
        logger.info(f"User authenticated: {user_id}")
    except Exception as e:
        logger.error(f"Authentication failed: {e}")
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
        return

    # Check for OpenAI API Key
    import os
    if not os.getenv("OPENAI_API_KEY"):
        logger.error("OPENAI_API_KEY is not set in environment!")
        await websocket.send_json({
            "type": "error",
            "message": "Server configuration error: OPENAI_API_KEY is missing."
        })
        await websocket.close(code=status.WS_1011_INTERNAL_ERROR)
        return

    # Send connected message immediately
    session_id = str(uuid.uuid4())
    await websocket.send_json({
        "type": "connected",
        "session_id": session_id,
        "message": "Voice session initializing..."
    })
    logger.info(f"Sent initial connected message with session_id: {session_id}")

    session: RealtimeSession | None = None

    try:
        # Configure model settings
        model_config: RealtimeModelConfig = {
            "model": "gpt-4o-mini-realtime-preview",
            "initial_model_settings": {
                "turn_detection": {
                    "type": "server_vad",
                    "threshold": 0.5,
                    "prefix_padding_ms": 300,
                    "silence_duration_ms": 600
                },
                "input_audio_format": "pcm16",
                "output_audio_format": "pcm16",
                "voice": "alloy",
                "modalities": ["audio"],
                "input_audio_transcription": {
                    "model": "whisper-1"
                },
            },
        }

        # Create MCP server
        mcp_server = None
        if create_notion_mcp_server:
            try:
                mcp_server = create_notion_mcp_server()
                if mcp_server:
                    logger.info("Notion MCP server instance created")
            except Exception as e:
                logger.warning(f"Failed to create MCP server: {e}")
                mcp_server = None
        
        # Async context flow
        # Use MCP server as async context manager if available
        # Otherwise, create agent without MCP server
        if mcp_server:
            # MCP server is an async context manager - nest it with the runner
            from app.core.config import settings
            logger.info(f"Starting MCP server with command: {settings.MCP_NOTION_COMMAND} {settings.MCP_NOTION_ARGS}")
            async with mcp_server:
                logger.info("MCP server context entered")
                
                if create_wisp_agent:
                    agent = create_wisp_agent(mcp_server=mcp_server)
                    logger.info("Created agent with MCP server integration")
                else:
                    agent = wisp_agent
                    logger.warning("Using default agent")
                
                if not agent:
                    raise Exception("No agent available")
                
                runner = RealtimeRunner(agent)
                logger.info("RealtimeRunner created")
                
                with tracer.start_as_current_span("voice_session"):
                    async with await runner.run(model_config=model_config) as session:
                        logger.info("Voice session ready")

                        async def relay_mobile_to_session():
                            try:
                                logger.info("relay_mobile_to_session started")
                                while True:
                                    data = await websocket.receive_json()

                                    if data["type"] == "audio":
                                        audio_bytes = base64.b64decode(data["data"])
                                        await session.send_audio(audio_bytes)

                                    elif data["type"] == "commit":
                                        logger.info("Mobile requested commit")
                                        if hasattr(session, 'model') and hasattr(session.model, '_send_raw_message'):
                                            try:
                                                await session.model._send_raw_message({"type": "input_audio_buffer.commit"})
                                                await session.model._send_raw_message({"type": "response.create"})
                                            except Exception as e:
                                                if "input_audio_buffer_commit_empty" not in str(e):
                                                    logger.error(f"Error sending commit: {e}")
                                        else:
                                            logger.error("No underlying model for commit")

                                    elif data["type"] == "interrupt":
                                        logger.info("Mobile requested interrupt")
                                        if hasattr(session, 'model') and hasattr(session.model, '_send_raw_message'):
                                            await session.model._send_raw_message({"type": "response.cancel"})

                                    elif data["type"] == "reset":
                                        logger.info("Mobile requested reset")
                                        await websocket.send_json({"type": "reset_complete"})

                                    elif data["type"] == "stop":
                                        logger.info("Mobile requested stop")

                            except WebSocketDisconnect:
                                logger.info("Mobile disconnected")
                            except Exception as e:
                                logger.error(f"Error relaying mobile audio: {e}")

                        async def relay_session_to_mobile():
                            try:
                                logger.info("relay_session_to_mobile started")
                                async for event in session:
                                    await handle_session_event(event, websocket)
                                logger.info("Session event stream ended")
                            except Exception as e:
                                logger.error(f"Error relaying session events: {e}")

                        logger.info("Starting concurrent tasks")
                        await asyncio.gather(
                            relay_mobile_to_session(),
                            relay_session_to_mobile(),
                            return_exceptions=True
                        )
        else:
            # Fallback without MCP (Simplified for brevity, matching logic above)
            if create_wisp_agent:
                agent = create_wisp_agent()
            else:
                agent = wisp_agent
            
            if not agent:
                raise Exception("No agent available")
            
            runner = RealtimeRunner(agent)
            logger.info("RealtimeRunner created (no MCP)")
            
            with tracer.start_as_current_span("voice_session"):
                async with await runner.run(model_config=model_config) as session:
                    logger.info("Voice session ready")

                    async def relay_mobile_to_session_no_mcp():
                        try:
                            logger.info("relay_mobile_to_session started")
                            while True:
                                data = await websocket.receive_json()
                                if data["type"] == "audio":
                                    audio_bytes = base64.b64decode(data["data"])
                                    await session.send_audio(audio_bytes)
                                elif data["type"] == "commit":
                                    if hasattr(session, 'model') and hasattr(session.model, '_send_raw_message'):
                                        await session.model._send_raw_message({"type": "input_audio_buffer.commit"})
                                        await session.model._send_raw_message({"type": "response.create"})
                                elif data["type"] == "interrupt":
                                    if hasattr(session, 'model') and hasattr(session.model, '_send_raw_message'):
                                        await session.model._send_raw_message({"type": "response.cancel"})
                                elif data["type"] == "reset":
                                    await websocket.send_json({"type": "reset_complete"})
                        except WebSocketDisconnect:
                            logger.info("Mobile disconnected")
                        except Exception as e:
                            logger.error(f"Error relaying audio: {e}")

                    async def relay_session_to_mobile_no_mcp():
                        try:
                            async for event in session:
                                await handle_session_event(event, websocket)
                        except Exception as e:
                            logger.error(f"Error relaying events: {e}")

                    logger.info("Starting concurrent tasks")
                    await asyncio.gather(
                        relay_mobile_to_session_no_mcp(),
                        relay_session_to_mobile_no_mcp(),
                        return_exceptions=True
                    )

    except WebSocketDisconnect:
        logger.info("Client disconnected")
    except Exception as e:
        logger.error(f"WebSocket error: {str(e)}", exc_info=True)
        try:
            await websocket.send_json({
                "type": "error",
                "message": str(e)
            })
        except:
            pass
    finally:
        try:
            await websocket.close()
        except:
            pass


async def handle_session_event(
        event: RealtimeSessionEvent,
        websocket: WebSocket
) -> None:
    """
    Handle events from the Realtime session and forward to mobile.

    Key events:
    - audio: Agent's voice response (send to mobile to play)
    - tool_start/tool_end: Tool execution (wisp creation/editing)
    - transcript events: User's speech transcribed
    """
    try:
        if event.type == "audio":
            # Agent's voice response - send to mobile
            await websocket.send_json({
                "type": "audio",
                "data": base64.b64encode(event.audio.data).decode()
            })
            # logger.debug(f"Sent audio chunk: {len(event.audio.data)} bytes")

        elif event.type == "audio_end":
            # Agent finished speaking
            await websocket.send_json({
                "type": "audio_end"
            })
            logger.info("Agent finished speaking")

        elif event.type == "audio_interrupted":
            # User interrupted agent
            await websocket.send_json({
                "type": "audio_interrupted"
            })
            logger.info("Agent interrupted by user")

        elif event.type == "tool_start":
            # Tool execution started
            logger.info(f"Tool started: {event.tool.name}")
            await websocket.send_json({
                "type": "tool_start",
                "tool_name": event.tool.name
            })

        elif event.type == "tool_end":
            # Tool execution finished - send result to mobile
            logger.info(f"Tool ended: {event.tool.name}")

            # Determine what happened based on tool name
            tool_name = event.tool.name
            result = event.output

            if tool_name == "generate_wisp_with_interpretations":
                await websocket.send_json({
                    "type": "wisp_created",
                    "wisp": result
                })
            elif tool_name == "edit_parsed_version":
                await websocket.send_json({
                    "type": "parsed_version_updated",
                    "parsed_version": result
                })
            elif tool_name == "select_interpretation":
                await websocket.send_json({
                    "type": "interpretation_selected",
                    "wisp": result
                })
            elif tool_name == "list_recent_wisps":
                await websocket.send_json({
                    "type": "wisps_listed",
                    "data": result
                })

        elif event.type == "agent_start":
            logger.info(f"Agent started: {event.agent.name}")

        elif event.type == "agent_end":
            logger.info(f"Agent ended: {event.agent.name}")

        elif event.type == "error":
            # Check if it's the buffer empty error
            error_msg = str(event.error) if event.error else ""
            if "input_audio_buffer_commit_empty" in error_msg:
                logger.warning(f"Ignored buffer empty error: {error_msg}")
                return

            logger.error(f"Session error: {event.error}")
            await websocket.send_json({
                "type": "error",
                "message": str(event.error)
            })

        elif event.type == "raw_model_event":
            # Raw events from OpenAI Realtime API
            # Look for transcript events here
            raw_event = event.data
            
            # The actual event data is nested inside raw_event.data
            if hasattr(raw_event, 'data'):
                actual_event_data = raw_event.data
            else:
                actual_event_data = raw_event
            
            # Convert to dict
            if hasattr(actual_event_data, 'model_dump'):
                raw_event_dict = actual_event_data.model_dump()
            elif hasattr(actual_event_data, 'dict'):
                raw_event_dict = actual_event_data.dict()
            elif isinstance(actual_event_data, dict):
                raw_event_dict = actual_event_data
            else:
                raw_event_dict = {}

            event_type = raw_event_dict.get("type", "unknown")
            
            # DEBUG: Print ALL event types to see what we are getting
            # print(f"🔍 DEBUG: Received event type: {event_type}")

            # Only log important raw events
            important_events = [
                "conversation.item.input_audio_transcription.completed",
                # "conversation.item.input_audio_transcription.delta",
                "input_audio_buffer.speech_started",
                "input_audio_buffer.speech_stopped",
                "input_audio_buffer.committed",
                "conversation.item.created",
                "response.created",
                "response.audio_transcript.done"
            ]
            if event_type in important_events:
                print(f"🔔 Raw OpenAI event: {event_type}")
            elif event_type == "unknown":
                # Log unknown events to debug, but skip empty ones
                if raw_event_dict:
                    # print(f"⚠️ Unknown event type in: {raw_event_dict}")
                    pass

            if raw_event_dict.get("type") == "conversation.item.input_audio_transcription.completed":
                # User's speech was transcribed!
                transcript = raw_event_dict.get("transcript", "")
                print(f"📝 TRANSCRIPT RECEIVED: '{transcript}'")

                # Store transcript in context variable so tools can access it
                current_transcript_context.set(transcript)

                await websocket.send_json({
                    "type": "transcript",
                    "text": transcript,
                    "is_final": True,
                    "role": "user"
                })
                print(f"✅ Transcript sent to mobile: '{transcript}'")
                logger.info(f"Transcript: {transcript}")

            elif raw_event_dict.get("type") == "conversation.item.input_audio_transcription.delta":
                # Partial transcript (streaming)
                delta = raw_event_dict.get("delta", "")
                await websocket.send_json({
                    "type": "transcript_delta",
                    "text": delta,
                    "role": "user"
                })

            elif raw_event_dict.get("type") == "response.text.delta":
                # Agent's text response (streaming)
                delta = raw_event_dict.get("delta", "")
                await websocket.send_json({
                    "type": "agent_text_delta",
                    "text": delta
                })

            elif raw_event_dict.get("type") == "response.text.done":
                # Agent's complete text response
                text = raw_event_dict.get("text", "")
                await websocket.send_json({
                    "type": "agent_text",
                    "text": text
                })
            
            elif raw_event_dict.get("type") == "response.audio_transcript.delta":
                # Agent's audio transcript delta (streaming)
                delta = raw_event_dict.get("delta", "")
                await websocket.send_json({
                    "type": "transcript_delta",
                    "text": delta,
                    "role": "agent"
                })

            elif raw_event_dict.get("type") == "response.audio_transcript.done":
                # Agent's complete audio transcript (what it actually said)
                transcript = raw_event_dict.get("transcript", "")
                print(f"🤖 Agent said: '{transcript}'")
                await websocket.send_json({
                    "type": "transcript",
                    "text": transcript,
                    "is_final": True,
                    "role": "agent"
                })

            elif raw_event_dict.get("type") == "response.content_part.done":
                # Fallback: Check if transcript is in content_part
                part = raw_event_dict.get("part", {})
                if part.get("type") == "audio":
                    transcript = part.get("transcript", "")
                    if transcript:
                        print(f"🔍 DEBUG: Found transcript in content_part: '{transcript}'")
                        await websocket.send_json({
                            "type": "transcript",
                            "text": transcript,
                            "is_final": True,
                            "role": "agent"
                        })

        # Ignore frequent events to reduce noise
        elif event.type in ["history_updated", "history_added"]:
            pass
        else:
            # Log unknown events for debugging
            logger.debug(f"Unknown event type: {event.type}")

    except Exception as e:
        logger.error(f"Error handling event {event.type}: {e}")

