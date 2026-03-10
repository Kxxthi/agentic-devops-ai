/**
 * Chat Service
 * Handles chat functionality including session management and message handling
 */

class ChatService {
  constructor() {
    this.sessions = new Map();
  }

  /**
   * Create a new chat session
   */
  async createSession(userId, metadata = {}) {
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const session = {
      _id: sessionId,
      userId,
      messages: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      metadata
    };
    
    this.sessions.set(sessionId, session);
    return session;
  }

  /**
   * Get a chat session by ID
   */
  async getSession(sessionId) {
    return this.sessions.get(sessionId) || null;
  }

  /**
   * Get all sessions for a user
   */
  async getUserSessions(userId) {
    return Array.from(this.sessions.values())
      .filter(session => session.userId === userId)
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }

  /**
   * Add a message to a session
   */
  async addMessage(sessionId, message) {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error('Session not found');
    }

    const messageObj = {
      _id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      ...message,
      timestamp: new Date()
    };

    session.messages.push(messageObj);
    session.updatedAt = new Date();
    
    return messageObj;
  }

  /**
   * Get session messages
   */
  async getMessages(sessionId, limit = 50, before = null) {
    const session = this.sessions.get(sessionId);
    if (!session) {
      return [];
    }

    let messages = session.messages;
    
    if (before) {
      const beforeDate = new Date(before);
      messages = messages.filter(m => m.timestamp < beforeDate);
    }
    
    return messages.slice(-limit);
  }

  /**
   * Delete a session
   */
  async deleteSession(sessionId) {
    return this.sessions.delete(sessionId);
  }

  /**
   * Clear all sessions (for testing)
   */
  async clearAllSessions() {
    this.sessions.clear();
  }
}

// Export singleton instance
module.exports = new ChatService();
