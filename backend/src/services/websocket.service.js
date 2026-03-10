/**
 * WebSocket Service
 * Provides real-time updates using Socket.io
 */

const { Server } = require('socket.io');

class WebSocketService {
  constructor() {
    this.io = null;
    this.connectedClients = new Map();
  }

  /**
   * Initialize Socket.io server
   */
  initialize(server) {
    this.io = new Server(server, {
      cors: {
        origin: process.env.CORS_ORIGIN || '*',
        methods: ['GET', 'POST'],
        credentials: true
      },
      pingTimeout: 60000,
      pingInterval: 25000
    });

    this.io.on('connection', (socket) => {
      console.log(`Client connected: ${socket.id}`);
      
      // Store client info
      this.connectedClients.set(socket.id, {
        connectedAt: new Date(),
        socket
      });

      // Handle client events
      socket.on('subscribe', (data) => {
        const { channel } = data || {};
        if (channel) {
          socket.join(channel);
          console.log(`Client ${socket.id} subscribed to ${channel}`);
          this.emitToClient(socket.id, 'subscribed', { channel });
        }
      });

      socket.on('unsubscribe', (data) => {
        const { channel } = data || {};
        if (channel) {
          socket.leave(channel);
          console.log(`Client ${socket.id} unsubscribed from ${channel}`);
          this.emitToClient(socket.id, 'unsubscribed', { channel });
        }
      });

      socket.on('request_metrics', async () => {
        const monitoringService = require('./monitoring.service');
        try {
          const metrics = await monitoringService.getAllMetrics();
          this.emitToClient(socket.id, 'metrics_update', metrics);
        } catch (error) {
          this.emitToClient(socket.id, 'error', { message: error.message });
        }
      });

      socket.on('disconnect', (reason) => {
        console.log(`Client disconnected: ${socket.id}, reason: ${reason}`);
        this.connectedClients.delete(socket.id);
      });

      socket.on('error', (error) => {
        console.error(`Socket error for ${socket.id}:`, error);
      });
    });

    console.log('WebSocket server initialized');
    return this.io;
  }

  /**
   * Emit event to specific client
   */
  emitToClient(socketId, event, data) {
    const client = this.connectedClients.get(socketId);
    if (client && client.socket) {
      client.socket.emit(event, data);
    }
  }

  /**
   * Broadcast event to all connected clients
   */
  broadcast(event, data) {
    if (this.io) {
      this.io.emit(event, data);
    }
  }

  /**
   * Broadcast to specific channel
   */
  broadcastToChannel(channel, event, data) {
    if (this.io) {
      this.io.to(channel).emit(event, data);
    }
  }

  /**
   * Emit pipeline update
   */
  emitPipelineUpdate(pipelineData) {
    this.broadcast('pipeline_update', {
      ...pipelineData,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Emit metrics update
   */
  emitMetricsUpdate(metricsData) {
    this.broadcast('metrics_update', {
      ...metricsData,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Emit alert
   */
  emitAlert(alertData) {
    this.broadcast('alert', {
      ...alertData,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Emit incident
   */
  emitIncident(incidentData) {
    this.broadcast('incident', {
      ...incidentData,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Emit chat message
   */
  emitChatMessage(messageData) {
    this.broadcast('chat_message', {
      ...messageData,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * Get connected clients count
   */
  getConnectedClientsCount() {
    return this.connectedClients.size;
  }

  /**
   * Get all connected clients
   */
  getConnectedClients() {
    return Array.from(this.connectedClients.entries()).map(([id, client]) => ({
      id,
      connectedAt: client.connectedAt
    }));
  }

  /**
   * Check if client is connected
   */
  isClientConnected(socketId) {
    return this.connectedClients.has(socketId);
  }

  /**
   * Disconnect specific client
   */
  disconnectClient(socketId) {
    const client = this.connectedClients.get(socketId);
    if (client && client.socket) {
      client.socket.disconnect(true);
      this.connectedClients.delete(socketId);
    }
  }

  /**
   * Shutdown WebSocket server
   */
  shutdown() {
    if (this.io) {
      this.io.close();
      this.connectedClients.clear();
      console.log('WebSocket server shutdown');
    }
  }
}

// Export singleton instance
module.exports = new WebSocketService();
