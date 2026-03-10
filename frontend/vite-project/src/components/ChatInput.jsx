import React from "react";

/**
 * ChatInput Component
 * Handles user input for the chat
 */

export default function ChatInput({ 
  value, 
  onChange, 
  onSend, 
  onKeyPress, 
  disabled, 
  isLoading 
}) {
  return (
    <div className="assistant-input-group">
      <textarea
        className="input chat-input"
        placeholder="Ask about CI failures, best practices, or get help with debugging..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyPress}
        disabled={disabled || isLoading}
        rows={2}
      />
      <button 
        className="btn btn-primary btn-send"
        onClick={onSend}
        disabled={isLoading || !value.trim()}
      >
        {isLoading ? (
          <span className="animate-pulse">⏳</span>
        ) : (
          <span>➤</span>
        )}
      </button>
    </div>
  );
}
