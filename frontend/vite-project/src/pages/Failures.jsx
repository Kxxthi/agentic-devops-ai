import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Card from "../components/Card";
import Badge from "../components/Badge";
import { 
  AlertTriangle, 
  XCircle, 
  Search, 
  Filter, 
  RefreshCw,
  Clock,
  GitBranch,
  User,
  ChevronRight,
  AlertCircle,
  Bug,
  Zap,
  ShieldAlert,
  Terminal,
  ExternalLink,
  Copy,
  CheckCircle
} from "lucide-react";

// Error Type Badge
function ErrorTypeBadge({ type }) {
  const typeConfig = {
    runtime: { color: 'red', label: 'Runtime Error' },
    syntax: { color: 'amber', label: 'Syntax Error' },
    memory: { color: 'purple', label: 'Memory Error' },
    timeout: { color: 'blue', label: 'Timeout' },
    network: { color: 'teal', label: 'Network Error' },
    security: { color: 'red', label: 'Security' },
  };
  
  const config = typeConfig[type] || typeConfig.runtime;
  return <Badge type={config.color} label={config.label} />;
}

// Failure Card
function FailureCard({ failure, index }) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="group"
    >
      <Card hoverEffect={false} className="bg-white/80">
        {/* Header */}
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-xl ${
            failure.severity === 'critical' ? 'bg-red-100' :
            failure.severity === 'high' ? 'bg-orange-100' : 'bg-amber-100'
          }`}>
            {failure.severity === 'critical' ? <ShieldAlert size={24} className="text-red-600" /> :
             failure.severity === 'high' ? <Bug size={24} className="text-orange-600" /> :
             <AlertTriangle size={24} className="text-amber-600" />}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-slate-800">{failure.error}</h3>
              <ErrorTypeBadge type={failure.type} />
              <Badge type={failure.severity === 'critical' ? 'error' : failure.severity === 'high' ? 'warning' : 'info'} label={failure.severity} />
            </div>
            
            <p className="text-sm text-slate-500 mt-1">{failure.message}</p>
            
            <div className="flex items-center gap-4 mt-3 text-sm text-slate-400">
              <span className="flex items-center gap-1">
                <Clock size={14} />
                {failure.time}
              </span>
              <span className="flex items-center gap-1">
                <GitBranch size={14} />
                {failure.branch}
              </span>
              <span className="flex items-center gap-1">
                <User size={14} />
                {failure.author}
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setExpanded(!expanded)}
              className="px-3 py-1.5 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            >
              {expanded ? 'Hide Details' : 'View Details'}
            </button>
            <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
              <Zap size={18} className="text-amber-600" />
            </button>
          </div>
        </div>
        
        {/* Expanded Details */}
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 pt-4 border-t border-slate-100"
          >
            {/* Error Stack */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-medium text-slate-700 flex items-center gap-2">
                  <Terminal size={16} />
                  Error Stack
                </h4>
                <button 
                  onClick={() => copyToClipboard(failure.stack)}
                  className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700"
                >
                  {copied ? <CheckCircle size={14} className="text-green-500" /> : <Copy size={14} />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <pre className="bg-slate-900 text-slate-100 p-4 rounded-xl text-xs overflow-x-auto font-mono">
                {failure.stack}
              </pre>
            </div>
            
            {/* Suggested Fix */}
            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
              <h4 className="text-sm font-medium text-green-800 flex items-center gap-2 mb-2">
                <Zap size={16} />
                AI Suggested Fix
              </h4>
              <p className="text-sm text-green-700">{failure.suggestion}</p>
              <div className="mt-3 flex gap-2">
                <button className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition-colors">
                  <ExternalLink size={14} />
                  Apply Fix
                </button>
                <button className="flex items-center gap-1 px-3 py-1.5 bg-white text-green-700 border border-green-300 text-sm rounded-lg hover:bg-green-50 transition-colors">
                  Learn More
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </Card>
    </motion.div>
  );
}

// Stats Card
function StatsCard({ title, value, icon: Icon, color, trend }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
    >
      <Card hoverEffect={false} className={`bg-gradient-to-br ${color} border`}>
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white/50 rounded-xl">
            <Icon size={24} className="text-slate-700" />
          </div>
          <div>
            <p className="text-sm text-slate-600">{title}</p>
            <div className="flex items-center gap-2">
              <p className="text-2xl font-bold text-slate-800">{value}</p>
              {trend && (
                <span className={`text-sm ${trend > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {trend > 0 ? '+' : ''}{trend}%
                </span>
              )}
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

// Main Component
function Failures() {
  const [failures, setFailures] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    // Simulated data
    const mockFailures = [
      {
        id: 1,
        error: "TypeError: Cannot read property 'map' of undefined",
        type: "runtime",
        severity: "critical",
        message: "Failed to render user list component",
        time: "2 hours ago",
        branch: "feature/user-list",
        author: "john.doe",
        stack: `TypeError: Cannot read property 'map' of undefined
    at UserList.render (/src/components/UserList.jsx:45:12)
    at processComponent (/node_modules/react-dom.js:14980:10)
    at beginWork (/node_modules/react-dom.js:15056:16)
    at performUnitOfWork (/node_modules/react-dom.js:17312:12)`,
        suggestion: "Add a null check before mapping: `users?.map()` or provide a default empty array `users = []`"
      },
      {
        id: 2,
        error: "ECONNREFUSED: Connection refused to port 5432",
        type: "network",
        severity: "high",
        message: "Database connection failed during startup",
        time: "5 hours ago",
        branch: "develop",
        author: "jane.smith",
        stack: `Error: ECONNREFUSED: Connection refused
    at TCPConnectWrap.afterConnect [as oncomplete] (/net.js:1128:46)
    at PostgreSQL.connect (/src/db/postgres.js:34:8)
    at main (/src/index.js:28:15)`,
        suggestion: "Ensure PostgreSQL container is running: `docker-compose up -d postgres`"
      },
      {
        id: 3,
        error: "SyntaxError: Unexpected token '}'",
        type: "syntax",
        severity: "medium",
        message: "JSON parsing error in configuration file",
        time: "1 day ago",
        branch: "hotfix/config",
        author: "bob.wilson",
        stack: `SyntaxError: Unexpected token '}'
    at JSON.parse (<anonymous>)
    at Config.load (/src/utils/config.js:56:22)
    at init (/src/index.js:15:10)`,
        suggestion: "Check config.json for trailing commas or unclosed brackets"
      },
      {
        id: 4,
        error: "Memory limit exceeded: Heap out of memory",
        type: "memory",
        severity: "critical",
        message: "Build process ran out of memory",
        time: "2 days ago",
        branch: "main",
        author: "alice.johnson",
        stack: `FATAL ERROR: CALL_AND_RETRY_LAST Allocation failed - JavaScript heap out of memory
    at process (internal/modules/cjs/loader.js:996:30)
    at Object.<anonymous> (/node_modules/webpack.js:45:31)`,
        suggestion: "Increase Node.js memory limit: `NODE_OPTIONS='--max-old-space-size=4096' npm run build`"
      },
    ];
    
    setFailures(mockFailures);
    setTimeout(() => setIsLoading(false), 500);
  }, []);

  const filteredFailures = failures.filter(f => {
    const matchesSearch = f.error.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         f.message.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === "all" || f.severity === filter;
    return matchesSearch && matchesFilter;
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-200 rounded w-48" />
          <div className="grid grid-cols-3 gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-slate-200 rounded-2xl" />
            ))}
          </div>
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-40 bg-slate-200 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-slate-800">Failures</h1>
        <p className="text-slate-500 mt-1">Track and analyze pipeline failures with AI-powered insights</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatsCard 
          title="Total Failures" 
          value={failures.length} 
          icon={XCircle} 
          color="from-red-50 to-red-100/50 border-red-200"
          trend={15}
        />
        <StatsCard 
          title="Critical Issues" 
          value={failures.filter(f => f.severity === 'critical').length} 
          icon={ShieldAlert} 
          color="from-orange-50 to-orange-100/50 border-orange-200"
        />
        <StatsCard 
          title="Resolved Today" 
          value={3} 
          icon={CheckCircle} 
          color="from-green-50 to-green-100/50 border-green-200"
          trend={-25}
        />
      </div>

      {/* Search and Filter */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex flex-wrap items-center gap-3"
      >
        <div className="flex-1 min-w-[200px] max-w-md relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text"
            placeholder="Search failures..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
          />
        </div>
        
        <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
          <Filter size={18} className="text-slate-600" />
          <span className="text-slate-600">Filters</span>
        </button>
        
        <select 
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          <option value="all">All Severities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
        </select>
        
        <button className="flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-xl hover:bg-primary/90 transition-colors">
          <RefreshCw size={18} />
          <span>Retry Failed</span>
        </button>
      </motion.div>

      {/* Failure List */}
      <div className="space-y-4">
        {filteredFailures.map((failure, index) => (
          <FailureCard key={failure.id} failure={failure} index={index} />
        ))}
        
        {filteredFailures.length === 0 && (
          <div className="text-center py-12">
            <CheckCircle size={48} className="text-green-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-700">No failures found</h3>
            <p className="text-slate-500">Great job! All pipelines are passing.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Failures;
