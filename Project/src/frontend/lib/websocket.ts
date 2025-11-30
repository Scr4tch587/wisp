/**
 * WebSocket Client for Voice Streaming
 * 
 * Implements the WebSocket protocol defined in ws_protocol.md
 * Features:
 * - Auto-authentication on connect
 * - Exponential backoff reconnection (up to 10 retries)
 * - Message queuing during disconnection
 * - Comprehensive logging and metrics
 * - Type-safe message handling
 */

// ============================================================================
// Message Type Definitions (from ws_protocol.md)
// ============================================================================

/**
 * Client → Server Messages
 */
export interface AuthMessage {
  type: 'auth';
  token: string;
}

export interface AudioMessage {
  type: 'audio';
  seq: number;
  timestamp_ms: number;
  sample_rate: number;
  format: 'pcm16le';
  data: string; // base64-encoded PCM16 audio
}

export interface StopMessage {
  type: 'stop';
  final_seq?: number;
}

export interface RefineMessage {
  type: 'refine';
  wisp_id: string;
  payload: {
    text: string;
  };
}

export interface PingMessage {
  type: 'ping';
}

export interface CommitMessage {
  type: 'commit';
}

export interface ResetMessage {
  type: 'reset';
}

export interface InterruptMessage {
  type: 'interrupt';
}

export interface ParsedVersionUpdatedMessage {
  type: 'parsed_version_updated';
  parsed_version: {
    id: string;
    wisp_id: string;
    title?: string;
    description?: string;
    priority?: 'low' | 'medium' | 'high';
    deadline?: string;
    category?: string;
    confidence?: number;
    [key: string]: any;
  };
}

export type ClientMessage = AuthMessage | AudioMessage | StopMessage | RefineMessage | PingMessage | CommitMessage | ResetMessage | InterruptMessage;

/**
 * Server → Client Messages
 */
export interface ConnectedMessage {
  type: 'connected';
  message: string;
  session_id: string;
}

export interface TranscriptMessage {
  type: 'transcript';
  text: string;
  is_final: boolean;
  confidence?: number;
  seq?: number;
  role?: 'user' | 'agent';
}

export interface AudioMessage {
  type: 'audio';
  data: string; // base64-encoded PCM16 audio
}

export interface WispCreatedMessage {
  type: 'wisp_created';
  wisp: {
    id: string;
    title: string;
    description: string | null;
    priority: 'low' | 'medium' | 'high';
    deadline: string | null; // ISO 8601
    created_at: string; // ISO 8601
    confidence: number;
    parsed_versions: Array<{
      title: string;
      confidence: number;
    }>;
  };
}

export interface ErrorMessage {
  type: 'error';
  code: string;
  message: string;
}

export interface AckMessage {
  type: 'ack';
  [key: string]: any;
}

export interface AudioEndMessage {
  type: 'audio_end';
}

export type ServerMessage = ConnectedMessage | TranscriptMessage | AudioMessage | AudioEndMessage | WispCreatedMessage | ErrorMessage | AckMessage;

// ============================================================================
// WebSocket Client Configuration
// ============================================================================

export interface WebSocketClientConfig {
  /** Maximum number of reconnection attempts (default: 10) */
  maxRetries?: number;
  /** Enable debug logging (default: true) */
  enableLogging?: boolean;
  /** Automatically reconnect on disconnect (default: true) */
  reconnectOnClose?: boolean;
  /** Initial backoff delay in ms (default: 500) */
  initialBackoff?: number;
  /** Maximum backoff delay in ms (default: 10000) */
  maxBackoff?: number;
}

export interface WebSocketMetrics {
  connectAttempts: number;
  successfulConnections: number;
  failedConnections: number;
  messagesSent: number;
  messagesReceived: number;
  reconnectAttempts: number;
}

// ============================================================================
// WebSocket Client Implementation
// ============================================================================

export class WebSocketClient {
  private ws: WebSocket | null = null;
  private url: string = '';
  private token: string | undefined;
  private sessionId: string | null = null;
  
  // Configuration
  private config: Required<WebSocketClientConfig>;
  
  // Connection state
  private isManualClose: boolean = false;
  private reconnectAttempts: number = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private connectionPromiseResolve: (() => void) | null = null;
  private connectionPromiseReject: ((error: Error) => void) | null = null;
  
  // Message queue (for messages sent while disconnected)
  private messageQueue: any[] = [];
  
  // Metrics
  private metrics: WebSocketMetrics = {
    connectAttempts: 0,
    successfulConnections: 0,
    failedConnections: 0,
    messagesSent: 0,
    messagesReceived: 0,
    reconnectAttempts: 0,
  };
  
  // Event handlers
  private messageHandlers: Array<(data: any) => void> = [];
  private connectedHandlers: Array<(sessionId: string) => void> = [];
  private transcriptHandlers: Array<(transcript: TranscriptMessage) => void> = [];
  private audioHandlers: Array<(audio: AudioMessage) => void> = [];
  private wispCreatedHandlers: Array<(wisp: WispCreatedMessage['wisp']) => void> = [];
  private parsedVersionUpdatedHandlers: Array<(pv: ParsedVersionUpdatedMessage['parsed_version']) => void> = [];
  private audioEndHandlers: Array<() => void> = [];
  private errorHandlers: Array<(error: any) => void> = [];
  private disconnectedHandlers: Array<() => void> = [];

  constructor(config?: WebSocketClientConfig) {
    this.config = {
      maxRetries: config?.maxRetries ?? 10,
      enableLogging: config?.enableLogging ?? true,
      reconnectOnClose: config?.reconnectOnClose ?? true,
      initialBackoff: config?.initialBackoff ?? 500,
      maxBackoff: config?.maxBackoff ?? 10000,
    };
    
    this.log('WebSocketClient initialized', this.config);
  }

  // ============================================================================
  // Connection Management
  // ============================================================================

  /**
   * Connect to WebSocket server
   * @param url WebSocket URL (e.g., ws://localhost:8000/api/v1/ws/voice)
   * @param token Optional authentication token (will send auth message if provided)
   */
  public async connect(url: string, token?: string): Promise<void> {
    this.url = url;
    this.token = token;
    this.isManualClose = false;
    this.metrics.connectAttempts++;
    
    // Append token to URL query params if provided
    let connectionUrl = url;
    if (token) {
      const separator = url.includes('?') ? '&' : '?';
      connectionUrl = `${url}${separator}token=${encodeURIComponent(token)}`;
    }

    this.log(`Connecting to ${url}...`);
    
    return new Promise((resolve, reject) => {
      this.connectionPromiseResolve = resolve;
      this.connectionPromiseReject = reject;
      
      try {
        this.ws = new WebSocket(connectionUrl);
        this.setupWebSocketHandlers();
      } catch (error) {
        this.log('Connection error:', error);
        this.metrics.failedConnections++;
        reject(error);
      }
    });
  }

  /**
   * Close WebSocket connection (prevents auto-reconnect)
   */
  public close(): void {
    this.log('Closing connection (manual)');
    this.isManualClose = true;
    
    // Clear reconnect timer
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    
    // Clear message queue
    this.messageQueue = [];
    
    // Close WebSocket
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    
    this.sessionId = null;
  }

  /**
   * Check if WebSocket is connected
   */
  public isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }

  /**
   * Get current session ID
   */
  public getSessionId(): string | null {
    return this.sessionId;
  }

  // ============================================================================
  // Message Sending
  // ============================================================================

  /**
   * Send JSON message to server
   * Queues message if not connected
   */
  public sendJSON(obj: any): void {
    const message = JSON.stringify(obj);
    
    if (this.isConnected() && this.ws) {
      try {
        this.ws.send(message);
        this.metrics.messagesSent++;
        this.log('→ Sent:', obj.type || 'unknown', obj);
      } catch (error) {
        this.log('Error sending message:', error);
        this.messageQueue.push(obj);
      }
    } else {
      this.log('Not connected, queuing message:', obj.type || 'unknown');
      this.messageQueue.push(obj);
    }
  }

  /**
   * Send commit message to trigger response generation (PTT release)
   */
  public sendCommit(): void {
    this.sendJSON({ type: 'commit' } as CommitMessage);
  }

  /**
   * Clear the message queue
   */
  public clearQueue(): void {
    this.messageQueue = [];
    this.log('Message queue cleared');
  }

  /**
   * Send reset message to clear context
   */
  public sendReset(): void {
    this.clearQueue(); // Clear pending messages
    this.sendJSON({ type: 'reset' } as ResetMessage);
  }

  /**
   * Send interrupt message to cancel current response
   */
  public sendInterrupt(): void {
    this.sendJSON({ type: 'interrupt' } as InterruptMessage);
  }

  /**
   * Send queued messages
   */
  private sendQueuedMessages(): void {
    if (this.messageQueue.length === 0) return;
    
    this.log(`Sending ${this.messageQueue.length} queued messages`);
    
    const queue = [...this.messageQueue];
    this.messageQueue = [];
    
    queue.forEach(msg => this.sendJSON(msg));
  }

  // ============================================================================
  // Event Handler Registration
  // ============================================================================

  /**
   * Register callback for all incoming messages
   */
  public onMessage(callback: (data: any) => void): void {
    this.messageHandlers.push(callback);
  }

  /**
   * Register callback for 'connected' event
   */
  public onConnected(callback: (sessionId: string) => void): void {
    this.connectedHandlers.push(callback);
  }

  /**
   * Register callback for errors
   */
  public onError(callback: (error: any) => void): void {
    this.errorHandlers.push(callback);
  }

  /**
   * Register callback for disconnection
   */
  public onDisconnected(callback: () => void): void {
    this.disconnectedHandlers.push(callback);
  }

  /**
   * Register callback for transcript updates
   */
  public onTranscript(callback: (transcript: TranscriptMessage) => void): void {
    this.transcriptHandlers.push(callback);
  }

  /**
   * Register callback for audio data
   */
  public onAudio(callback: (audio: AudioMessage) => void): void {
    this.audioHandlers.push(callback);
  }

  /**
   * Register callback for wisp creation
   */
  public onWispCreated(callback: (wisp: WispCreatedMessage['wisp']) => void): void {
    this.wispCreatedHandlers.push(callback);
  }

  /**
   * Register callback for parsed version updates
   */
  public onParsedVersionUpdated(callback: (pv: ParsedVersionUpdatedMessage['parsed_version']) => void): void {
    this.parsedVersionUpdatedHandlers.push(callback);
  }

  /**
   * Register handler for audio end events
   */
  public onAudioEnd(handler: () => void): void {
    this.audioEndHandlers.push(handler);
  }

  /**
   * Remove all registered event listeners
   */
  public removeAllListeners(): void {
    this.messageHandlers = [];
    this.connectedHandlers = [];
    this.transcriptHandlers = [];
    this.audioHandlers = [];
    this.wispCreatedHandlers = [];
    this.parsedVersionUpdatedHandlers = [];
    this.audioEndHandlers = [];
    this.errorHandlers = [];
    this.disconnectedHandlers = [];
    this.log('All event listeners removed');
  }

  // ============================================================================
  // Metrics
  // ============================================================================

  /**
   * Get connection and message metrics
   */
  public getMetrics(): WebSocketMetrics {
    return { ...this.metrics };
  }

  /**
   * Reset metrics
   */
  public resetMetrics(): void {
    this.metrics = {
      connectAttempts: 0,
      successfulConnections: 0,
      failedConnections: 0,
      messagesSent: 0,
      messagesReceived: 0,
      reconnectAttempts: 0,
    };
  }

  // ============================================================================
  // Internal WebSocket Event Handlers
  // ============================================================================

  private setupWebSocketHandlers(): void {
    if (!this.ws) return;

    this.ws.onopen = () => {
      this.log('✓ WebSocket connected');
      this.metrics.successfulConnections++;
      this.reconnectAttempts = 0;
      
      // Send auth message if token provided
      if (this.token) {
        this.sendJSON({
          type: 'auth',
          token: this.token,
        } as AuthMessage);
      }
    };

    this.ws.onmessage = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data);
        this.metrics.messagesReceived++;
        if (data.type !== 'audio') {
            this.log('← Received:', data.type || 'unknown', data);
        }
        
        this.handleServerMessage(data);
      } catch (error) {
        this.log('Error parsing message:', error);
      }
    };

    this.ws.onerror = (event: Event) => {
      this.log('✗ WebSocket error:', event);
      this.metrics.failedConnections++;
      
      this.errorHandlers.forEach(handler => {
        try {
          handler({ type: 'websocket_error', event });
        } catch (err) {
          this.log('Error in error handler:', err);
        }
      });
      
      if (this.connectionPromiseReject) {
        this.connectionPromiseReject(new Error('WebSocket connection failed'));
        this.connectionPromiseReject = null;
        this.connectionPromiseResolve = null;
      }
    };

    this.ws.onclose = (event: CloseEvent) => {
      this.log('WebSocket closed:', event.code, event.reason);
      this.ws = null;
      this.sessionId = null;
      
      // Notify disconnection handlers
      this.disconnectedHandlers.forEach(handler => {
        try {
          handler();
        } catch (err) {
          this.log('Error in disconnected handler:', err);
        }
      });
      
      // Attempt reconnection if not manual close
      if (!this.isManualClose && this.config.reconnectOnClose) {
        this.attemptReconnect();
      }
    };
  }

  private handleServerMessage(data: any): void {
    // Call generic message handlers
    this.messageHandlers.forEach(handler => {
      try {
        handler(data);
      } catch (err) {
        this.log('Error in message handler:', err);
      }
    });

    // Handle specific message types
    switch (data.type) {
      case 'connected':
        this.handleConnected(data as ConnectedMessage);
        break;
      
      case 'transcript':
        this.transcriptHandlers.forEach(handler => {
          try {
            handler(data as TranscriptMessage);
          } catch (err) {
            this.log('Error in transcript handler:', err);
          }
        });
        break;

      case 'audio':
        this.audioHandlers.forEach(handler => {
          try {
            handler(data as AudioMessage);
          } catch (err) {
            this.log('Error in audio handler:', err);
          }
        });
        break;
      
      case 'wisp_created':
        this.wispCreatedHandlers.forEach(handler => {
          try {
            handler((data as WispCreatedMessage).wisp);
          } catch (err) {
            this.log('Error in wisp_created handler:', err);
          }
        });
        break;

      case 'parsed_version_updated':
        this.parsedVersionUpdatedHandlers.forEach(handler => {
          try {
            handler((data as ParsedVersionUpdatedMessage).parsed_version);
          } catch (err) {
            this.log('Error in parsed_version_updated handler:', err);
          }
        });
        break;
      
      case 'error':
        this.errorHandlers.forEach(handler => {
          try {
            handler(data as ErrorMessage);
          } catch (err) {
            this.log('Error in error handler:', err);
          }
        });
        break;

      case 'audio_end':
        this.audioEndHandlers.forEach(handler => {
          try {
            handler();
          } catch (err) {
            this.log('Error in audio_end handler:', err);
          }
        });
        break;
    }
  }

  private handleConnected(data: ConnectedMessage): void {
    this.log('✓ Connected with session:', data.session_id);
    this.sessionId = data.session_id;
    
    // Resolve connection promise
    if (this.connectionPromiseResolve) {
      this.connectionPromiseResolve();
      this.connectionPromiseResolve = null;
      this.connectionPromiseReject = null;
    }
    
    // Send queued messages
    this.sendQueuedMessages();
    
    // Notify connected handlers
    this.connectedHandlers.forEach(handler => {
      try {
        handler(data.session_id);
      } catch (err) {
        this.log('Error in connected handler:', err);
      }
    });
  }

  // ============================================================================
  // Reconnection Logic
  // ============================================================================

  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.config.maxRetries) {
      this.log(`✗ Max reconnection attempts (${this.config.maxRetries}) reached`);
      
      const error = new Error(`Failed to reconnect after ${this.config.maxRetries} attempts`);
      this.errorHandlers.forEach(handler => {
        try {
          handler({ type: 'max_retries_reached', error });
        } catch (err) {
          this.log('Error in error handler:', err);
        }
      });
      
      return;
    }

    this.reconnectAttempts++;
    this.metrics.reconnectAttempts++;
    
    // Calculate exponential backoff: 500ms, 1s, 2s, 4s, 8s, 10s (max)
    const backoff = Math.min(
      this.config.initialBackoff * Math.pow(2, this.reconnectAttempts - 1),
      this.config.maxBackoff
    );
    
    this.log(`Reconnecting in ${backoff}ms (attempt ${this.reconnectAttempts}/${this.config.maxRetries})...`);
    
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect(this.url, this.token).catch(err => {
        this.log('Reconnection failed:', err);
      });
    }, backoff);
  }

  // ============================================================================
  // Logging
  // ============================================================================

  private log(...args: any[]): void {
    if (this.config.enableLogging) {
      console.log('[WebSocketClient]', ...args);
    }
  }
}

// ============================================================================
// Export singleton instance for convenience (optional usage)
// ============================================================================

export const wsClient = new WebSocketClient();
