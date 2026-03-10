import React from "react";

/**
 * ModelSelector Component
 * Allows user to select AI model for chat
 */

const MODELS = [
  { id: "llama", name: "Llama 3.1", icon: "🦙" },
  { id: "gpt", name: "GPT-3.5", icon: "🤖" },
  { id: "claude", name: "Claude", icon: "🧠" }
];

export default function ModelSelector({ 
  selectedModel, 
  onModelChange,
  isOpen,
  onToggle 
}) {
  return (
    <div className="model-selector">
      <button 
        className="btn btn-sm btn-outline"
        onClick={onToggle}
      >
        {MODELS.find(m => m.id === selectedModel)?.icon} {MODELS.find(m => m.id === selectedModel)?.name}
      </button>
      {isOpen && (
        <div className="model-dropdown">
          {MODELS.map(model => (
            <button
              key={model.id}
              className={`model-option ${selectedModel === model.id ? 'selected' : ''}`}
              onClick={() => {
                onModelChange(model.id);
                onToggle();
              }}
            >
              {model.icon} {model.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export { MODELS };
