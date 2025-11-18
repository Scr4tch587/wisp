from fastapi import APIRouter, WebSocket, WebSocketDisconnect
import logging

# Guard import of ai_service — it can raise at import-time in some envs (agents strict schema).
try:
    from app.services.ai_service import wisp_agent  # type: ignore
except Exception as exc:  # pragma: no cover - defensive
    wisp_agent = None
    logging.getLogger(__name__).warning(
        "Failed to import app.services.ai_service — continuing without wisp_agent: %s",
        exc,
    )
from app.services.wisp_service import wisp_service
from agents.realtime import RealtimeRunner, RealtimeSession, RealtimeSessionEvent
from agents.realtime.model import RealtimeModelConfig
from contextvars import ContextVar
import logging
import asyncio
import base64

router = APIRouter()
logger = logging.getLogger(__name__)

# Context variables to store current transcript and user ID for tool access
# This allows tools to access the transcript and user_id even though they execute automatically
current_transcript_context: ContextVar[str] = ContextVar('current_transcript', default="")
current_user_id_context: ContextVar[str] = ContextVar('current_user_id', default="")


@router.websocket("/ws/voice")
async def websocket_voice(websocket: WebSocket):
    """
    Single WebSocket endpoint for voice interaction with AI agent.

    Flow:
    1. Accept WebSocket connection from mobile
    2. Create OpenAI Realtime session with wisp_agent
    3. Bidirectional relay:
       - Mobile sends audio → session.send_audio()
       - Session sends events → forward to mobile
    4. Tools execute automatically via @function_tool
    5. Send wisp data + audio back to mobile

    Message Format FROM mobile:
    {
        "type": "audio",
        "data": "base64_encoded_pcm16_audio"
    }

    Message Format TO mobile:
    {
        "type": "transcript",
        "text": "user's speech..."
    }
    OR
    {
        "type": "audio",
        "data": "base64_encoded_pcm16_audio"
    }
    OR
    {
        "type": "wisp_created",
        "wisp": {...}
    }
    OR
    {
        "type": "agent_response",
        "text": "agent's text response..."
    }
    """
    await websocket.accept()
    print("🔵 WebSocket connection accepted")
    logger.info("WebSocket connection accepted")

    # Set user_id context for tool execution
    # TODO: Get actual user_id from authentication
    import uuid
    test_user_id = "00000000-0000-0000-0000-000000000001"  # Valid UUID for testing
    current_user_id_context.set(test_user_id)
    print(f"🔵 Set user_id context: {test_user_id}")

    session: RealtimeSession | None = None

    try:
        print("🔵 Entering try block...")
        # Create RealtimeRunner with wisp_agent
        # Using mini model for cost efficiency (85% cheaper than gpt-4o-realtime)
        print(f"🔵 wisp_agent value: {wisp_agent}")
        print("🔵 Creating RealtimeRunner with wisp_agent...")
        runner = RealtimeRunner(wisp_agent)
        print("✅ RealtimeRunner created")

        # Configure model settings
        model_config: RealtimeModelConfig = {
            "model": "gpt-4o-mini-realtime-preview",
            "initial_model_settings": {
                # Enable automatic voice activity detection
                "turn_detection": {
                    "type": "semantic_vad",
                    "interrupt_response": True,  # Allow user to interrupt
                    "create_response": True,  # Auto-respond when user stops
                },
                # Audio format (matches what mobile should send)
                "input_audio_format": "pcm16",
                "output_audio_format": "pcm16",
                # Voice for agent responses
                "voice": "alloy",
                # Audio only (Realtime API supports either ['audio'] or ['text'], not both)
                "modalities": ["audio"],
                # Enable input audio transcription
                "input_audio_transcription": {
                    "model": "whisper-1"
                },
            },
        }

        # Start the Realtime session
        print("🔵 Starting RealtimeRunner session with OpenAI...")
        print(f"🔵 Model config: {model_config}")
        async with await runner.run(model_config=model_config) as session:
            print("✅ Realtime session started successfully!")

            # Send success message to mobile
            # Generate a simple session ID
            import uuid
            session_id = str(uuid.uuid4())
            print(f"📤 Sending connected message to mobile with session_id: {session_id}")
            await websocket.send_json({
                "type": "connected",
                "session_id": session_id,
                "message": "Voice session ready"
            })
            print(f"✅ Connected message sent successfully!")
            logger.info(f"Sent connected message with session_id: {session_id}")

            # Create two concurrent tasks:
            # 1. Relay audio from mobile to session
            # 2. Relay events from session to mobile

            async def relay_mobile_to_session():
                """Forward audio from mobile to OpenAI session."""
                try:
                    print("🎯 relay_mobile_to_session task started, waiting for messages...")
                    logger.info("🎯 relay_mobile_to_session task started, waiting for messages...")
                    while True:
                        # Receive message from mobile
                        print("⏳ Waiting to receive message from mobile...")
                        logger.info("⏳ Waiting to receive message from mobile...")
                        data = await websocket.receive_json()
                        print(f"✅ Received message from mobile: type={data.get('type')}, keys={list(data.keys())}")
                        logger.info(f"✅ Received message from mobile: type={data.get('type')}, keys={list(data.keys())}")

                        if data["type"] == "audio":
                            # Decode base64 audio and send to session
                            audio_bytes = base64.b64decode(data["data"])
                            print(f"🎵 Sending {len(audio_bytes)} bytes of audio to OpenAI (seq: {data.get('seq')})")
                            logger.info(f"Sending {len(audio_bytes)} bytes of audio to OpenAI")
                            await session.send_audio(audio_bytes)
                            print(f"✅ Audio chunk {data.get('seq')} sent to OpenAI")

                        elif data["type"] == "stop":
                            print(f"⏹️ Mobile requested stop (final_seq: {data.get('final_seq')})")
                            logger.info("Mobile requested stop")
                            
                            # Send 1 second of silence so VAD can detect speech end
                            # 16kHz * 2 bytes per sample * 1.0 seconds = 32000 bytes
                            import asyncio
                            silence = b'\x00' * 32000
                            print("🔇 Sending 1 second of silence to trigger VAD speech_stopped...")
                            await session.send_audio(silence)
                            print("✅ Silence sent")
                            
                            # Give VAD time to process and trigger speech_stopped
                            await asyncio.sleep(0.5)
                            print("✅ Waited 500ms for VAD processing...")
                            
                            # Keep this task alive to maintain the WebSocket connection
                            await asyncio.sleep(float('inf'))

                except WebSocketDisconnect:
                    logger.info("Mobile disconnected")
                except Exception as e:
                    logger.error(f"Error relaying mobile audio: {e}", exc_info=True)

            async def relay_session_to_mobile():
                """Forward events from OpenAI session to mobile."""
                try:
                    print("🔵 relay_session_to_mobile task started, listening for OpenAI events...")
                    async for event in session:
                        # Only log important events, not every raw model event
                        event_name = type(event).__name__
                        if event_name != "RealtimeRawModelEvent":
                            event_type = getattr(event, 'type', 'N/A')
                            print(f"📥 Event: {event_name} (type: {event_type})")
                        await handle_session_event(event, websocket)
                    print(f"⚠️ OpenAI session event stream ended (processed {event_count} events)")

                except Exception as e:
                    print(f"❌ Error in relay_session_to_mobile: {e}")
                    logger.error(f"Error relaying session events: {e}")

            # Run both tasks concurrently
            print("🔵 Starting concurrent relay tasks...")
            logger.info("Starting concurrent relay tasks...")
            try:
                print("🔵 About to call asyncio.gather()...")
                await asyncio.gather(
                    relay_mobile_to_session(),
                    relay_session_to_mobile(),
                    return_exceptions=True
                )
                print("🔵 asyncio.gather() completed")
            except Exception as e:
                print(f"❌ Error in concurrent tasks: {e}")
                logger.error(f"Error in concurrent tasks: {e}", exc_info=True)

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
            logger.debug(f"Sent audio chunk: {len(event.audio.data)} bytes")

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
            # Only log important raw events
            important_events = [
                "conversation.item.input_audio_transcription.completed",
                "conversation.item.input_audio_transcription.delta",
                "input_audio_buffer.speech_started",
                "input_audio_buffer.speech_stopped",
                "input_audio_buffer.committed",
                "conversation.item.created",
                "response.created"
            ]
            if event_type in important_events:
                print(f"🔔 Raw OpenAI event: {event_type}")
            elif event_type == "unknown":
                # Log unknown events to debug
                print(f"⚠️ Unknown event type in: {raw_event_dict}")

            if raw_event_dict.get("type") == "conversation.item.input_audio_transcription.completed":
                # User's speech was transcribed!
                transcript = raw_event_dict.get("transcript", "")
                print(f"📝 TRANSCRIPT RECEIVED: '{transcript}'")

                # Store transcript in context variable so tools can access it
                current_transcript_context.set(transcript)

                await websocket.send_json({
                    "type": "transcript",
                    "text": transcript
                })
                print(f"✅ Transcript sent to mobile: '{transcript}'")
                logger.info(f"Transcript: {transcript}")

            elif raw_event_dict.get("type") == "conversation.item.input_audio_transcription.delta":
                # Partial transcript (streaming)
                delta = raw_event_dict.get("delta", "")
                await websocket.send_json({
                    "type": "transcript_delta",
                    "text": delta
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

        # Ignore frequent events to reduce noise
        elif event.type in ["history_updated", "history_added"]:
            pass
        else:
            # Log unknown events for debugging
            logger.debug(f"Unknown event type: {event.type}")

    except Exception as e:
        logger.error(f"Error handling event {event.type}: {e}")
