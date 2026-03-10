import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Card from "../components/Card";
import Badge from "../components/Badge";
import { 
  GitBranch, 
  Play, 
  Pause, 
  RotateCcw, 
  CheckCircle, 
  XCircle, 
  Clock,
  ChevronRight,
  Filter,
  Search,
  MoreVertical,
  Loader2,
  ArrowUpRight,
  ArrowDownRight,
  Timer,
  Zap
} from "lucide-react";

// Pipeline Status Badge
function PipelineStatusBadge({ status }) {
  const statusConfig = {
    success: { type: 'success', label: 'Success' },
    failed: { type: 'error', label: 'Failed' },
    running: { type: 'info', label: 'Running' },
    pending: { type: 'warning', label: 'Pending' },
    cancelled: { type: 'secondary', label: 'Cancelled' },
  };
  
  const config = statusConfig[status] || statusConfig.pending;
  return <Badge type={config.type} label={config.label} />;
}

// Pipeline Card
function PipelineCard({ pipeline, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ scale: 1.01 }}
      className="group"
    >
      <Card hoverEffect={false} className="bg-white/80 hover:bg-white transition-all">
        <div className="flex items-center gap-4">
          {/* Status Icon */}
          <div className={`p-3 rounded-xl ${
            pipeline.status === 'success' ? 'bg-green-100' :
            pipeline.status === 'failed' ? 'bg-red-100' :
            pipeline.status === 'running' ? 'bg-blue-100' : 'bg-slate-100'
          }`}>
            {pipeline.status === 'success' ? <CheckCircle size={24} className="text-green-600" /> :
             pipeline.status === 'failed' ? <XCircle size={24} className="text-red-600" /> :
             pipeline.status === 'running' ? <Loader2 size={24} className="text-blue-600 animate-spin" /> :
             <Clock size={24} className="text-slate-600" />}
          </div>
          
          {/* Pipeline Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-slate-800">{pipeline.name}</h3>
              <PipelineStatusBadge status={pipeline.status} />
            </div>
            <div className="flex items-center gap-4 mt-1 text-sm text-slate-500">
              <span className="flex items-center gap-1">
                <GitBranch size={14} />
                {pipeline.branch}
              </span>
              <span className="flex items-center gap-1">
                <Clock size={14} />
                {pipeline.duration}
              </span>
              <span className="flex items-center gap-1">
                {pipeline.change > 0 ? (
                  <ArrowUpRight size={14} className="text-green-500" />
                ) : (
                  <ArrowDownRight size={14} className="text-red-500" />
                )}
                {Math.abs(pipeline.change)}%
              </span>
            </div>
          </div>
          
          {/* Actions */}
          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
              <Play size={18} className="text-green-600" />
            </button>
            <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
              <RotateCcw size={18} className="text-blue-600" />
            </button>
            <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
              <MoreVertical size={18} className="text-slate-400" />
            </button>
          </div>
          
          <ChevronRight size={20} className="text-slate-300" />
        </div>
        
        {/* Commit Info */}
        <div className="mt-4 pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-slate-600">
              <span className="font-mono text-xs bg-slate-100 px-2 py-1 rounded">
                {pipeline.commit}
              </span>
              <span>{pipeline.message}</span>
            </div>
            <span className="text-slate-400">{pipeline.time}</span>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

// Filter Bar
function FilterBar() {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-wrap items-center gap-3 mb-6"
    >
      <div className="flex-1 min-w-[200px] max-w-md relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input 
          type="text"
          placeholder="Search pipelines..."
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
        />
      </div>
      
      <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
        <Filter size={18} className="text-slate-600" />
        <span className="text-slate-600">Filters</span>
      </button>
      
      <select className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 focus:outline-none focus:ring-2 focus:ring-primary/20">
        <option>All Branches</option>
        <option>main</option>
        <option>develop</option>
        <option>feature/*</option>
      </select>
      
      <select className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 focus:outline-none focus:ring-2 focus:ring-primary/20">
        <option>Last 24 hours</option>
        <option>Last 7 days</option>
        <option>Last 30 days</option>
        <option>All time</option>
      </select>
    </motion.div>
  );
}

// Main Component
function Pipelines() {
  const [pipelines, setPipelines] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    success: 0,
    failed: 0,
    running: 0
  });

  useEffect(() => {
    // Simulated data - replace with API call
    const mockPipelines = [
      { id: 1, name: "frontend-build", branch: "main", status: "success", duration: "2m 34s", change: 12, commit: "a1b2c3d", message: "Update dependencies", time: "5 min ago" },
      { id: 2, name: "backend-deploy", branch: "develop", status: "success", duration: "3m 12s", change: 5, commit: "e4f5g6h", message: "Fix auth middleware", time: "12 min ago" },
      { id: 3, name: "integration-tests", branch: "feature/api", status: "failed", duration: "1m 45s", change: -8, commit: "i7j8k9l", message: "Add new endpoints", time: "25 min ago" },
      { id: 4, name: "security-scan", branch: "main", status: "running", duration: "45s", change: 0, commit: "m0n1o2p", message: "Weekly scan", time: "Running" },
      { id: 5, name: "docker-build", branch: "develop", status: "success", duration: "4m 20s", change: 3, commit: "q3r4s5t", message: "Update Dockerfile", time: "1 hour ago" },
      { id: 6, name: "e2e-tests", branch: "feature/ui", status: "pending", duration: "-", change: 0, commit: "u6v7w8x", message: "New component tests", time: "Queued" },
      { id: 7, name: "deploy-staging", branch: "develop", status: "success", duration: "2m 10s", change: 15, commit: "y9z0a1b", message: "Stage for release", time: "2 hours ago" },
      { id: 8, name: "deploy-production", branch: "main", status: "failed", duration: "1m 30s", change: -20, commit: "c2d3e4f", message: "Hotfix release", time: "3 hours ago" },
    ];
    
    setPipelines(mockPipelines);
    
    // Calculate stats
    setStats({
      total: mockPipelines.length,
      success: mockPipelines.filter(p => p.status === 'success').length,
      failed: mockPipelines.filter(p => p.status === 'failed').length,
      running: mockPipelines.filter(p => p.status === 'running').length
    });
    
    setTimeout(() => setIsLoading(false), 500);
  }, []);

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-200 rounded w-48" />
          <div className="grid grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-24 bg-slate-200 rounded-2xl" />
            ))}
          </div>
          <div className="space-y-3">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-32 bg-slate-200 rounded-2xl" />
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
        <h1 className="text-3xl font-bold text-slate-800">Pipelines</h1>
        <p className="text-slate-500 mt-1">Monitor and manage your CI/CD pipelines</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card hoverEffect={false} className="bg-gradient-to-br from-blue-500/10 to-blue-500/5 border-blue-200">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-xl">
                <GitBranch size={24} className="text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-slate-600">Total Pipelines</p>
                <p className="text-2xl font-bold text-slate-800">{stats.total}</p>
              </div>
            </div>
          </Card>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card hoverEffect={false} className="bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-200">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-xl">
                <CheckCircle size={24} className="text-green-600" />
              </div>
              <div>
                <p className="text-sm text-slate-600">Successful</p>
                <p className="text-2xl font-bold text-slate-800">{stats.success}</p>
              </div>
            </div>
          </Card>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card hoverEffect={false} className="bg-gradient-to-br from-red-500/10 to-red-500/5 border-red-200">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-red-100 rounded-xl">
                <XCircle size={24} className="text-red-600" />
              </div>
              <div>
                <p className="text-sm text-slate-600">Failed</p>
                <p className="text-2xl font-bold text-slate-800">{stats.failed}</p>
              </div>
            </div>
          </Card>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card hoverEffect={false} className="bg-gradient-to-br from-amber-500/10 to-amber-500/5 border-amber-200">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-amber-100 rounded-xl">
                <Loader2 size={24} className="text-amber-600 animate-spin" />
              </div>
              <div>
                <p className="text-sm text-slate-600">Running</p>
                <p className="text-2xl font-bold text-slate-800">{stats.running}</p>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Filter Bar */}
      <FilterBar />

      {/* Pipeline List */}
      <div className="space-y-4">
        {pipelines.map((pipeline, index) => (
          <PipelineCard key={pipeline.id} pipeline={pipeline} index={index} />
        ))}
      </div>
    </div>
  );
}

export default Pipelines;
