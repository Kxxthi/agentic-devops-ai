import React from "react";

/**
 * QuickSuggestions Component
 * Displays quick suggestion buttons for the user
 */

const SUGGESTIONS = [
  "Why did my build fail?",
  "How to fix timeout errors?",
  "Best practices for CI/CD",
  "Generate a fix for the issue"
];

export default function QuickSuggestions({ onSelectSuggestion }) {
  return (
    <div className="quick-suggestions">
      <span className="suggestion-label">Try asking:</span>
      {SUGGESTIONS.map((suggestion, index) => (
        <button 
          key={index} 
          onClick={() => onSelectSuggestion(suggestion)} 
          className="suggestion-chip"
        >
          "{suggestion}"
        </button>
      ))}
    </div>
  );
}

export { SUGGESTIONS };
