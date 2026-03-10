import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Card from "../components/Card";
import Badge from "../components/Badge";
import { 
  Zap, 
  Play, 
  Pause, 
  Plus, 
  Search, 
  Filter,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  MoreVertical,
  ArrowRight,
  GitBranch,
  Calendar,
  Timer,
  RefreshCw,
  Settings,
  Trash2,
  Copy,
  Edit,
  Power,
  Activity
} from "lucide-react";

// Automation Status Badge
function AutomationStatusBadge({ status }) {
  const statusConfig = {
    active: { type: 'success', label: 'Active' },
    paused: { type: 'warning', label: 'Paused' },
    error: { type: 'error', label: 'Error' },
    disabled: { type: 'secondary', label: 'Disabled' },
  };
  
  const config = statusConfig[status] || statusConfig.disabled;
  return <Badge type={config.type} label={config.label} />;
}

// Automation Card
function AutomationCard({ automation, index, onToggle }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ scale: 1.01 }}
      className="group"
    >
      <Card hoverEffect={false} className="bg-white/80">
        <div className="flex items-start gap-4">
          {/* Icon */}
          <div className={`p-3 rounded-xl ${
            automation.status === 'active' ? 'bg-green-100' :
            automation.status === 'paused' ? 'bg-amber-100' : 'bg-slate-100'
          }`}>
            <Zap size={24} className={
              automation.status === 'active' ? 'text-green-600' :
              automation.status === 'paused' ? 'text-amber-600' : 'text-slate-400'
            } />
          </div>
          
          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-slate-800">{automation.name}</h3>
              <AutomationStatusBadge status={automation.status} />
              {automation.triggerType && (
                <Badge type="info" label={automation.triggerType} />
              )}
            </div>
            
            <p className="text-sm text-slate-500 mt-1">{automation.description}</p>
            
            <div className="flex items-center gap-4 mt-3 text-sm text-slate-400">
              <span className="flex items-center gap-1">
                <GitBranch size={14} />
                {automation.trigger}
              </span>
              <span className="flex items-center gap-1">
                <Clock size={14} />
                {automation.schedule}
              </span>
              <span className="flex items-center gap-1">
                <Activity size={14} />
                {automation.runs} runs
              </span>
            </div>
          </div>
          
          {/* Actions */}
          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => onToggle(automation.id)}
              className={`p-2 rounded-lg transition-colors ${
                automation.status === 'active' 
                  ? 'bg-green-100 hover:bg-green-200' 
                  : 'bg-slate-100 hover:bg-slate-200'
              }`}
            >
              {automation.status === 'active' ? (
                <Pause size={18} className="text-green-600" />
              ) : (
                <Play size={18} className="text-slate-600" />
              )}
            </motion.button>
            <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
              <Settings size={18} className="text-slate-400" />
            </button>
            <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
              <MoreVertical size={18} className="text-slate-400" />
            </button>
          </div>
        </div>
        
        {/* Expanded Details */}
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-4 pt-4 border-t border-slate-100"
          >
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-medium text-slate-700 mb-2">Trigger</h4>
                <pre className="bg-slate-900 text-slate-100 p-3 rounded-lg text-xs overflow-x-auto">
                  {automation.triggerConfig}
                </pre>
              </div>
              <div>
                <h4 className="text-sm font-medium text-slate-700 mb-2">Action</h4>
                <pre className="bg-slate-900 text-slate-100 p-3 rounded-lg text-xs overflow-x-auto">
                  {automation.actionConfig}
                </pre>
              </div>
            </div>
            
            <div className="mt-4 flex gap-2">
              <button className="flex items-center gap-1 px-3 py-1.5 bg-primary text-white text-sm rounded-lg hover:bg-primary/90">
                <Play size={14} />
                Run Now
              </button>
              <button className="flex items-center gap-1 px-3 py-1.5 bg-white text-slate-700 border border-slate-300 text-sm rounded-lg hover:bg-slate-50">
                <Edit size={14} />
                Edit
              </button>
              <button className="flex items-center gap-1 px-3 py-1.5 bg-white text-red-700 border border-red-300 text-sm rounded-lg hover:bg-red-50">
                <Trash2 size={14} />
                Delete
              </button>
            </div>
          </motion.div>
        )}
        
        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
          <button 
            onClick={() => setExpanded(!expanded)}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            {expanded ? 'Hide Details' : 'View Details'}
          </button>
          <span className="text-xs text-slate-400">
            Last run: {automation.lastRun}
          </span>
        </div>
      </Card>
    </motion.div>
  );
}

// Main Component
function Automations() {
  const [automations, setAutomations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    // Simulated data
    const mockAutomations = [
      {
        id: 1,
        name: "Auto-Retry Failed Builds",
        description: "Automatically retry failed builds up to 3 times with exponential backoff",
        status: "active",
        triggerType: "On Failure",
        trigger: "pipeline.failed",
        schedule: "Immediate",
        runs: 156,
        lastRun: "2 hours ago",
        triggerConfig: `{
  "event": "pipeline.failed",
  "conditions": [
    { "field": "attempts", "operator": "lt", "value": 3 }
  ]
}`,
        actionConfig: `{
  "action": "retry.pipeline",
  "config": {
    "maxRetries": 3,
    "backoff": "exponential"
  }
}`
      },
      {
        id: 2,
        name: "Deploy to Staging",
        description: "Automatically deploy to staging when tests pass on develop branch",
        status: "active",
        triggerType: "On Success",
        trigger: "tests.passed",
        schedule: "Immediate",
        runs: 89,
        lastRun: "1 hour ago",
        triggerConfig: `{
  "event": "tests.passed",
  "branch": "develop"
}`,
        actionConfig: `{
  "action": "deploy",
  "target": "staging"
}`
      },
      {
        id: 3,
        name: "Security Scan",
        description: "Run security vulnerability scans on every pull request",
        status: "active",
        triggerType: "On PR",
        trigger: "pull_request.opened",
        schedule: "Immediate",
        runs: 234,
        lastRun: "3 hours ago",
        triggerConfig: `{
  "event": "pull_request",
  "actions": ["opened", "synchronize"]
}`,
        actionConfig: `{
  "action": "run.scan",
  "scanner": "security"
}`
      },
      {
        id: 4,
        name: "Notify on Deployment",
        description: "Send notifications to Slack when deployments complete",
        status: "paused",
        triggerType: "On Complete",
        trigger: "deployment.completed",
        schedule: "Immediate",
        runs: 312,
        lastRun: "1 day ago",
        triggerConfig: `{
  "event": "deployment.completed"
}`,
        actionConfig: `{
  "action": "notify.slack",
  "channel": "#deployments"
}`
      },
      {
        id: 5,
        name: "Clean Up Old Builds",
        description: "Automatically delete builds older than 30 days",
        status: "active",
        triggerType: "Scheduled",
        trigger: "cron.weekly",
        schedule: "Weekly (Sunday 2AM)",
        runs: 12,
        lastRun: "3 days ago",
        triggerConfig: `{
  "schedule": "0 2 * * 0",
  "timezone": "UTC"
}`,
        actionConfig: `{
  "action": "cleanup.builds",
  "olderThan": "30d"
}`
      },
      {
        id: 6,
        name: "Auto-Scale Resources",
        description: "Scale Kubernetes pods based on CPU/memory usage",
        status: "error",
        triggerType: "On Metric",
        trigger: "metrics.threshold",
        schedule: "Real-time",
        runs: 0,
        lastRun: "Failed - 5 hours ago",
        triggerConfig: `{
  "metric": "cpu.usage",
  "threshold": "> 80%",
  "duration": "5m"
}`,
        actionConfig: `{
  "action": "k8s.scale",
  "minReplicas": 2,
  "maxReplicas": 10
}`
      },
    ];
    
    setAutomations(mockAutomations);
    setTimeout(() => setIsLoading(false), 500);
  }, []);

  const filteredAutomations = automations.filter(a => {
    const matchesSearch = a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         a.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === "all" || a.status === filter;
    return matchesSearch && matchesFilter;
  });

  const handleToggle = (id) => {
    setAutomations(prev => prev.map(a => 
      a.id === id 
        ? { ...a, status: a.status === 'active' ? 'paused' : 'active' }
        : a
    ));
  };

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
              <div key={i} className="h-32 bg-slate-200 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const activeCount = automations.filter(a => a.status === 'active').length;
  const pausedCount = automations.filter(a => a.status === 'paused').length;
  const errorCount = automations.filter(a => a.status === 'error').length;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Automations</h1>
          <p className="text-slate-500 mt-1">Create and manage workflow automations</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary to-secondary text-white rounded-xl font-medium hover:shadow-lg transition-shadow"
        >
          <Plus size={20} />
          New Automation
        </motion.button>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card hoverEffect={false} className="bg-gradient-to-br from-green-50 to-green-100/50 border-green-200">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-xl">
                <Zap size={24} className="text-green-600" />
              </div>
              <div>
                <p className="text-sm text-slate-600">Active Automations</p>
                <p className="text-2xl font-bold text-slate-800">{activeCount}</p>
              </div>
            </div>
          </Card>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card hoverEffect={false} className="bg-gradient-to-br from-amber-50 to-amber-100/50 border-amber-200">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-amber-100 rounded-xl">
                <Pause size={24} className="text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-slate-600">Paused</p>
                <p className="text-2xl font-bold text-slate-800">{pausedCount}</p>
              </div>
            </div>
          </Card>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card hoverEffect={false} className="bg-gradient-to-br from-red-50 to-red-100/50 border-red-200">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-red-100 rounded-xl">
                <AlertTriangle size={24} className="text-red-600" />
              </div>
              <div>
                <p className="text-sm text-slate-600">Errors</p>
                <p className="text-2xl font-bold text-slate-800">{errorCount}</p>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Search and Filter */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="flex flex-wrap items-center gap-3"
      >
        <div className="flex-1 min-w-[200px] max-w-md relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text"
            placeholder="Search automations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
          />
        </div>
        
        <select 
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="paused">Paused</option>
          <option value="error">Error</option>
          <option value="disabled">Disabled</option>
        </select>
      </motion.div>

      {/* Automation List */}
      <div className="space-y-4">
        {filteredAutomations.map((automation, index) => (
          <AutomationCard 
            key={automation.id} 
            automation={automation} 
            index={index}
            onToggle={handleToggle}
          />
        ))}
        
        {filteredAutomations.length === 0 && (
          <div className="text-center py-12">
            <Zap size={48} className="text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-700">No automations found</h3>
            <p className="text-slate-500">Create your first automation to get started</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Automations;
