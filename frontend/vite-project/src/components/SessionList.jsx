import React from "react";

/**
 * SessionList Component
 * Displays the list of chat sessions in the sidebar
 */

export default function SessionList({ 
  sessions, 
  currentSessionId, 
  onSelectSession, 
  onDeleteSession 
}) {
  return (
    <div className="session-list">
      {sessions.length === 0 ? (
        <p className="text-muted">No conversations yet</p>
      ) : (
        sessions.map((session) => (
          <div 
            key={session.sessionId}
            className={`session-item ${currentSessionId === session.sessionId ? 'active' : ''}`}
            onClick={() => onSelectSession(session.sessionId)}
          >
            <div className="session-info">
              <span className="session-title">{session.title || "New Conversation"}</span>
              <span className="session-date">
                {new Date(session.lastActivity).toLocaleDateString()}
              </span>
            </div>
            <button 
              className="btn-icon"
              onClick={(e) => {
                e.stopPropagation();
                onDeleteSession(session.sessionId);
              }}
            >
              🗑️
            </button>
          </div>
        ))
      )}
    </div>
  );
}
