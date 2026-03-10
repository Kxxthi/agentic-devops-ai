import React from "react";

/**
 * ChatMessage Component
 * Displays a single chat message (user or assistant)
 */

export default function ChatMessage({ message, isLoading = false }) {
  const isUser = message.role === 'user';
  
  if (isLoading) {
    return (
      <div className="chat-message assistant-message animate-fade-in">
        <div className="message-avatar">🤖</div>
        <div className="message-content">
          <div className="message-text typing">
            <span className="typing-dot">.</span>
            <span className="typing-dot">.</span>
            <span className="typing-dot">.</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`chat-message ${isUser ? 'user-message' : 'assistant-message'} animate-fade-in`}>
      <div className="message-avatar">
        {isUser ? '👤' : '🤖'}
      </div>
      <div className="message-content">
        <div className="message-text">{message.content}</div>
        <div className="message-time">
          {message.timestamp ? new Date(message.timestamp).toLocaleTimeString() : ''}
        </div>
      </div>
    </div>
  );
}
