import { WebSocketServer, WebSocket } from 'ws';
import { WSMessage } from '../../shared/types';

export class DuoFocusWSServer {
  private wss: WebSocketServer | null = null;
  private clients: Set<WebSocket> = new Set();
  private onUrlChangeCallback: (url: string) => void;
  private port: number;

  constructor(port: number, onUrlChange: (url: string) => void) {
    this.port = port;
    this.onUrlChangeCallback = onUrlChange;
  }

  public start(): void {
    if (this.wss) return;

    console.log(`DuoFocusBuddy WS: Starting server on port ${this.port}...`);
    
    // Bind to localhost only for security
    this.wss = new WebSocketServer({ 
      port: this.port, 
      host: '127.0.0.1' 
    });

    this.wss.on('connection', (ws: WebSocket, req) => {
      // Security check: verify connection originates from localhost
      const remoteAddress = req.socket.remoteAddress;
      if (remoteAddress !== '127.0.0.1' && remoteAddress !== '::1' && remoteAddress !== '::ffff:127.0.0.1') {
        console.warn(`DuoFocusBuddy WS: Blocked unauthorized connection attempt from ${remoteAddress}`);
        ws.terminate();
        return;
      }

      console.log('DuoFocusBuddy WS: Extension connected');
      this.clients.add(ws);

      ws.on('message', (data: string) => {
        try {
          const message: WSMessage = JSON.parse(data);
          
          if (message.type === 'TAB_CHANGED' && message.url) {
            this.onUrlChangeCallback(message.url);
          } else if (message.type === 'HEARTBEAT') {
            ws.send(JSON.stringify({ type: 'HEARTBEAT' }));
          }
        } catch (e) {
          console.error('DuoFocusBuddy WS: Error parsing message:', e);
        }
      });

      ws.on('close', () => {
        console.log('DuoFocusBuddy WS: Extension disconnected');
        this.clients.delete(ws);
      });

      ws.on('error', (err) => {
        console.error('DuoFocusBuddy WS: Client socket error:', err);
        this.clients.delete(ws);
      });
      
      // Send initial status request
      ws.send(JSON.stringify({ type: 'GET_STATUS' }));
    });

    this.wss.on('error', (err) => {
      console.error('DuoFocusBuddy WS: Server error:', err);
    });
  }

  public broadcast(message: WSMessage): void {
    const payload = JSON.stringify(message);
    this.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        try {
          client.send(payload);
        } catch (e) {
          console.error('DuoFocusBuddy WS: Broadcast failed for a client:', e);
        }
      }
    });
  }

  public stop(): void {
    if (!this.wss) return;
    
    console.log('DuoFocusBuddy WS: Stopping server...');
    this.clients.forEach((client) => client.terminate());
    this.clients.clear();
    
    this.wss.close(() => {
      console.log('DuoFocusBuddy WS: Server stopped.');
      this.wss = null;
    });
  }
}
export default DuoFocusWSServer;
