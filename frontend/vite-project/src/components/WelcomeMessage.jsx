import React from "react";

/**
 * WelcomeMessage Component
 * Displays welcome message when there are no messages
 */

export default function WelcomeMessage() {
  return (
    <div className="welcome-message">
      <div className="welcome-icon">🤖</div>
      <h2>Welcome to AI Assistant</h2>
      <p>Your AI-powered DevOps helper is ready to assist you with:</p>
      <ul>
        <li>Analyzing CI/CD failures</li>
        <li>Suggesting fixes for build issues</li>
        <li>Explaining error messages</li>
        <li>Generating code snippets</li>
        <li>Best practices for pipelines</li>
      </ul>
      <p className="text-muted mt-4">Start a conversation by typing a message below!</p>
    </div>
  );
}
