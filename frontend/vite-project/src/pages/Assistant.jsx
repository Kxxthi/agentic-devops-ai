import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Card from "../components/Card";
import Badge from "../components/Badge";
import { 
  Bot, 
  Send, 
  Sparkles, 
  MessageSquare,
  X,
  Copy,
  Check,
  ChevronDown,
  Settings,
  Plus,
  Trash2,
  RefreshCw,
  Zap,
  Code,
  Terminal,
  BookOpen,
  HelpCircle,
  Lightbulb,
  Clock,
  User,
  Bot as BotIcon,
  Paperclip,
  Mic,
  MoreVertical,
  Search
} from "lucide-react";

// Message Types
const MessageBubble = ({ message, index }) => {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: index * 0.05 }}
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
    >
      {/* Avatar */}
      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
        isUser 
          ? 'bg-gradient-to-br from-primary to-secondary' 
          : 'bg-gradient-to-br from-teal-500 to-cyan-500'
      }`}>
        {isUser ? (
          <User size={16} className="text-white" />
        ) : (
          <BotIcon size={16} className="text-white" />
        )}
      </div>
      
      {/* Message Content */}
      <div className={`flex-1 max-w-[75%] ${isUser ? 'text-right' : ''}`}>
        <div className={`inline-block p-4 rounded-2xl ${
          isUser
            ? 'bg-gradient-to-br from-primary to-secondary text-white'
            : 'bg-white border border-slate-200 text-slate-800'
        }`}>
          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
        </div>
        
        {!isUser && (
          <div className="flex items-center gap-2 mt-2">
            <button 
              onClick={() => copyToClipboard(message.content)}
              className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors"
              title="Copy"
            >
              {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} className="text-slate-400" />}
            </button>
            <button className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors" title="Regenerate">
              <RefreshCw size={14} className="text-slate-400" />
            </button>
          </div>
        )}
        
        <p className="text-xs text-slate-400 mt-1">
          {message.timestamp || 'Just now'}
        </p>
      </div>
    </motion.div>
  );
};

// Typing Indicator
function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-3"
    >
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-teal-500 to-cyan-500 flex items-center justify-center">
        <BotIcon size={16} className="text-white" />
      </div>
      <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3">
        <div className="flex gap-1">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-2 h-2 bg-slate-400 rounded-full"
              animate={{ y: [0, -5, 0] }}
              transition={{ 
                duration: 0.6, 
                repeat: Infinity, 
                delay: i * 0.1 
              }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

// Quick Suggestion Chips
function QuickSuggestions({ onSelect }) {
  const suggestions = [
    { icon: Zap, text: "Analyze last build failure", color: "amber" },
    { icon: Code, text: "Review pull request #42", color: "blue" },
    { icon: Terminal, text: "Check deployment status", color: "purple" },
    { icon: BookOpen, text: "Explain this error", color: "teal" },
    { icon: Lightbulb, text: "Suggest optimizations", color: "amber" },
    { icon: HelpCircle, text: "How do I fix CORS?", color: "green" },
  ];

  return (
    <div className="flex flex-wrap gap-2 mt-4">
      <span className="text-xs text-slate-400 w-full mb-1">Quick suggestions:</span>
      {suggestions.map((suggestion, index) => (
        <motion.button
          key={index}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 + index * 0.05 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onSelect(suggestion.text)}
          className={`flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-full text-sm text-slate-600 hover:border-${suggestion.color}-400 hover:bg-${suggestion.color}-50 transition-all`}
        >
          <suggestion.icon size={14} className={`text-${suggestion.color}-500`} />
          {suggestion.text}
        </motion.button>
      ))}
    </div>
  );
}

// Model Selector Dropdown
function ModelSelector({ selected, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  
  const models = [
    { id: 'gpt-4', name: 'GPT-4', description: 'Most capable' },
    { id: 'gpt-3.5', name: 'GPT-3.5', description: 'Fast & efficient' },
    { id: 'claude', name: 'Claude', description: 'Long context' },
  ];

  const currentModel = models.find(m => m.id === selected) || models[0];

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm hover:bg-slate-50 transition-colors"
      >
        <Bot size={14} className="text-primary" />
        <span className="font-medium text-slate-700">{currentModel.name}</span>
        <ChevronDown size={14} className="text-slate-400" />
      </button>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full left-0 mt-1 w-48 bg-white border border-slate-200 rounded-xl shadow-lg z-50 overflow-hidden"
          >
            {models.map((model) => (
              <button
                key={model.id}
                onClick={() => {
                  onChange(model.id);
                  setIsOpen(false);
                }}
                className={`w-full px-4 py-2.5 text-left hover:bg-slate-50 transition-colors ${
                  model.id === selected ? 'bg-primary/5' : ''
                }`}
              >
                <div className="font-medium text-slate-700">{model.name}</div>
                <div className="text-xs text-slate-400">{model.description}</div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Session Item
function SessionItem({ session, isActive, onSelect }) {
  return (
    <motion.button
      whileHover={{ x: 4 }}
      onClick={onSelect}
      className={`w-full text-left p-3 rounded-xl transition-colors ${
        isActive 
          ? 'bg-primary/10 border border-primary/20' 
          : 'hover:bg-slate-100'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className={`p-2 rounded-lg ${isActive ? 'bg-primary/20' : 'bg-slate-200'}`}>
          <MessageSquare size={16} className={isActive ? 'text-primary' : 'text-slate-500'} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-slate-800 text-sm truncate">{session.title}</p>
          <p className="text-xs text-slate-400 mt-0.5">{session.preview}</p>
          <p className="text-xs text-slate-400 mt-1">{session.time}</p>
        </div>
      </div>
    </motion.button>
  );
}

// Main Component
function Assistant() {
  const [messages, setMessages] = useState([
    { 
      role: 'assistant', 
      content: "Hello! I'm your AI DevOps assistant. I can help you with:\n\n• Analyzing build failures\n• Troubleshooting deployment issues\n• Reviewing code and pull requests\n• Explaining error messages\n• Optimizing your pipelines\n\nHow can I help you today?",
      timestamp: 'Just now'
    }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [selectedModel, setSelectedModel] = useState("gpt-4");
  const messagesEndRef = useRef(null);
  
  // Demo sessions
  const [sessions] = useState([
    { id: 1, title: "Build failure analysis", preview: "Analyzed the last build...", time: "2 hours ago" },
    { id: 2, title: "Deployment issues", preview: "Checking K8s cluster...", time: "Yesterday" },
    { id: 3, title: "Pipeline optimization", preview: "Suggested improvements...", time: "2 days ago" },
  ]);
  const [activeSession, setActiveSession] = useState(1);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMessage = { 
      role: 'user', 
      content: input,
      timestamp: 'Just now'
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);
    
    // Simulate AI response
    setTimeout(() => {
      const responses = [
        "I've analyzed your build logs and found the issue. The failure is caused by a missing dependency in the package.json file. Here's what you need to do:\n\n1. Run `npm install` to update dependencies\n2. Commit and push the changes\n3. The pipeline should pass after the next build",
        "Based on my analysis, this is a common issue with the latest version of the library. I recommend downgrading to version 2.x or updating your code to handle the breaking changes.",
        "I've checked your Kubernetes cluster and found that the pods are failing due to memory limits. You can fix this by updating your deployment YAML with higher memory limits."
      ];
      
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: randomResponse,
        timestamp: 'Just now'
      }]);
      setIsTyping(false);
    }, 1500);
  };

  const handleSuggestion = (text) => {
    setInput(text);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="h-[calc(100vh-120px)] flex gap-6">
      {/* Sidebar */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className="w-72 flex-shrink-0"
      >
        <Card hoverEffect={false} className="h-full flex flex-col">
          <div className="p-4 border-b border-slate-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-800">Sessions</h3>
              <button className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
                <Plus size={18} className="text-slate-600" />
              </button>
            </div>
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text"
                placeholder="Search sessions..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {sessions.map((session) => (
              <SessionItem 
                key={session.id} 
                session={session} 
                isActive={session.id === activeSession}
                onSelect={() => setActiveSession(session.id)}
              />
            ))}
          </div>
          
          <div className="p-4 border-t border-slate-100">
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
                <Sparkles size={18} className="text-white" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-slate-800 text-sm">Pro Plan</p>
                <p className="text-xs text-slate-400">Unlimited messages</p>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Main Chat Area */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex-1 flex flex-col"
      >
        <Card hoverEffect={false} className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-primary to-secondary rounded-xl">
                <Bot size={20} className="text-white" />
              </div>
              <div>
                <h2 className="font-semibold text-slate-800">AI Assistant</h2>
                <p className="text-xs text-slate-400">Powered by {selectedModel === 'gpt-4' ? 'GPT-4' : selectedModel === 'gpt-3.5' ? 'GPT-3.5' : 'Claude'}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <ModelSelector selected={selectedModel} onChange={setSelectedModel} />
              <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                <Settings size={18} className="text-slate-400" />
              </button>
            </div>
          </div>
          
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-slate-50 to-white">
            {messages.map((message, index) => (
              <MessageBubble key={index} message={message} index={index} />
            ))}
            
            {isTyping && <TypingIndicator />}
            
            <div ref={messagesEndRef} />
          </div>
          
          {/* Quick Suggestions (show when input is empty) */}
          {!input && messages.length <= 1 && (
            <div className="px-4">
              <QuickSuggestions onSelect={handleSuggestion} />
            </div>
          )}
          
          {/* Input Area */}
          <div className="p-4 border-t border-slate-100">
            <div className="flex items-end gap-3">
              <div className="flex-1 relative">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask me anything about your pipelines, deployments, or infrastructure..."
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  rows={1}
                  style={{ minHeight: '48px', maxHeight: '120px' }}
                />
              </div>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSend}
                disabled={!input.trim()}
                className={`p-3 rounded-2xl transition-colors ${
                  input.trim()
                    ? 'bg-gradient-to-br from-primary to-secondary text-white hover:shadow-lg'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Send size={20} />
              </motion.button>
            </div>
            
            <p className="text-xs text-slate-400 mt-2 text-center">
              AI can make mistakes. Verify important information.
            </p>
          </div>
        </Card>
      </motion.div>
    </div>
  );
}

export default Assistant;
