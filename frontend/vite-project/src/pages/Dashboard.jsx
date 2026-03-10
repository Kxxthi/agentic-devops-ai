import { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Card from "../components/Card";
import Badge from "../components/Badge";
import { fetchHistory, fetchAnalytics, analyzeLogs } from "../services/api";
import { 
  Activity, 
  Play, 
  AlertTriangle, 
  Clock, 
  TrendingUp, 
  Zap, 
  RefreshCw,
  Server,
  Database,
  GitBranch,
  Bot,
  CheckCircle,
  XCircle,
  Loader2,
  ArrowRight,
  Cpu,
  MemoryStick
} from "lucide-react";

// Animated Counter Component
function AnimatedCounter({ value, duration = 1500, suffix = "" }) {
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    let startTime;
    let animationFrame;
    
    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 4);
      setCount(Math.floor(easeOut * value));
      
      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };
    
    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [value, duration]);
  
  return <span>{count}{suffix}</span>;
}

// Stat Card Component
function StatCard({ title, value, icon: Icon, color, suffix = "", trend }) {
  const colorClasses = {
    blue: "from-blue-500/20 to-blue-600/5 border-blue-500/20",
    green: "from-green-500/20 to-green-600/5 border-green-500/20",
    red: "from-red-500/20 to-red-600/5 border-red-500/20",
    purple: "from-purple-500/20 to-purple-600/5 border-purple-500/20",
    amber: "from-amber-500/20 to-amber-600/5 border-amber-500/20",
    teal: "from-teal-500/20 to-teal-600/5 border-teal-500/20",
  };
  
  const iconClasses = {
    blue: "text-blue-500",
    green: "text-green-500",
    red: "text-red-500",
    purple: "text-purple-500",
    amber: "text-amber-500",
    teal: "text-teal-500",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02, y: -4 }}
      transition={{ duration: 0.3 }}
    >
      <Card className={`bg-gradient-to-br ${colorClasses[color]} border`} hoverEffect={false}>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-slate-600 mb-1">{title}</p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-slate-800">
                <AnimatedCounter value={value} suffix={suffix} />
              </span>
              {trend && (
                <span className={`text-sm ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
                </span>
              )}
            </div>
          </div>
          <div className={`p-3 rounded-xl bg-white/50 ${iconClasses[color]}`}>
            <Icon size={24} />
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

// Status Badge Component
function StatusBadge({ status }) {
  const statusConfig = {
    success: { color: "bg-green-500", text: "Success", icon: CheckCircle },
    failed: { color: "bg-red-500", text: "Failed", icon: XCircle },
    running: { color: "bg-blue-500 animate-pulse", text: "Running", icon: Loader2 },
    pending: { color: "bg-amber-500", text: "Pending", icon: Clock },
  };
  
  const config = statusConfig[status] || statusConfig.pending;
  const Icon = config.icon;
  
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-white/80">
      <span className={`w-2 h-2 rounded-full ${config.color}`} />
      <Icon size={12} className={status === 'running' ? 'animate-spin' : ''} />
      {config.text}
    </span>
  );
}

// Pipeline Run Item
function PipelineRunItem({ run, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      className="flex items-center gap-4 p-4 bg-white/50 rounded-xl hover:bg-white/80 transition-colors"
    >
      <div className={`p-2 rounded-lg ${run.status === 'success' ? 'bg-green-100' : run.status === 'failed' ? 'bg-red-100' : 'bg-blue-100'}`}>
        {run.status === 'success' ? <CheckCircle size={18} className="text-green-600" /> :
         run.status === 'failed' ? <XCircle size={18} className="text-red-600" /> :
         <Loader2 size={18} className="text-blue-600 animate-spin" />}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-slate-800 truncate">{run.name}</p>
        <p className="text-sm text-slate-500">{run.source}</p>
      </div>
      <StatusBadge status={run.status} />
      <span className="text-sm text-slate-400">{run.duration}</span>
    </motion.div>
  );
}

// Quick Action Button
function QuickAction({ icon: Icon, label, description, onClick, color }) {
  const colorClasses = {
    blue: "hover:border-blue-400 hover:bg-blue-50",
    purple: "hover:border-purple-400 hover:bg-purple-50",
    teal: "hover:border-teal-400 hover:bg-teal-50",
    amber: "hover:border-amber-400 hover:bg-amber-50",
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`flex items-center gap-4 p-4 bg-white/60 border border-slate-200 rounded-xl transition-all ${colorClasses[color]}`}
    >
      <div className={`p-2.5 rounded-lg bg-gradient-to-br ${color === 'blue' ? 'from-blue-500 to-blue-600' : color === 'purple' ? 'from-purple-500 to-purple-600' : color === 'teal' ? 'from-teal-500 to-teal-600' : 'from-amber-500 to-amber-600'} text-white`}>
        <Icon size={20} />
      </div>
      <div className="text-left">
        <p className="font-medium text-slate-800">{label}</p>
        <p className="text-sm text-slate-500">{description}</p>
      </div>
      <ArrowRight size={18} className="ml-auto text-slate-400" />
    </motion.button>
  );
}

// Main Dashboard Component
function Dashboard() {
  const [history, setHistory] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const navigate = useNavigate();

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [historyData, analyticsData] = await Promise.all([
        fetchHistory(),
        fetchAnalytics()
      ]);
      setHistory(historyData?.data?.history || []);
      setAnalytics(analyticsData?.data || null);
    } catch (error) {
      console.error("Failed to load dashboard data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    
    // Refresh every 30 seconds
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    try {
      await analyzeLogs("Test log analysis request", "manual");
      await loadData();
    } catch (error) {
      console.error("Analysis failed:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Memoize calculations
  const stats = useMemo(() => {
    const totalRuns = history.length;
    const successRuns = history.filter(r => r.status === 'success').length;
    const failedRuns = history.filter(r => r.status === 'failed').length;
    const successRate = totalRuns > 0 ? Math.round((successRuns / totalRuns) * 100) : 0;
    
    return { totalRuns, successRuns, failedRuns, successRate };
  }, [history]);

  // Real pipeline runs from API (with fallback to demo)
  const pipelineRuns = useMemo(() => {
    // Use real data from history if available, otherwise demo data
    if (history.length > 0) {
      return history.slice(0, 5).map((run, index) => ({
        id: index + 1,
        name: run.source || run.pipelineName || 'Pipeline',
        source: run.provider || 'CI/CD',
        status: run.status === 'success' ? 'success' : run.status === 'failed' ? 'failed' : 'running',
        duration: run.duration ? `${Math.round(run.duration / 60000)}m` : '0s'
      }));
    }
    
    // Demo data fallback
    return [
      { id: 1, name: "frontend-build", source: "GitHub Actions", status: "success", duration: "2m 34s" },
      { id: 2, name: "backend-deploy", source: "Jenkins", status: "success", duration: "3m 12s" },
      { id: 3, name: "integration-tests", source: "Azure DevOps", status: "failed", duration: "1m 45s" },
      { id: 4, name: "security-scan", source: "GitHub Actions", status: "running", duration: "45s" },
    ];
  }, [history]);

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-200 rounded w-48" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-32 bg-slate-200 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 bg-dots min-h-screen">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Dashboard</h1>
          <p className="text-slate-500 mt-1">Monitor your DevOps pipelines and AI agents</p>
        </div>
        <div className="flex items-center gap-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={loadData}
            className="p-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
          >
            <RefreshCw size={20} className="text-slate-600" />
          </motion.button>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 stagger-children">
        <StatCard 
          title="Total Pipelines" 
          value={stats.totalRuns} 
          icon={GitBranch} 
          color="blue"
          trend={12}
        />
        <StatCard 
          title="Success Rate" 
          value={stats.successRate} 
          suffix="%" 
          icon={TrendingUp} 
          color="green"
          trend={5}
        />
        <StatCard 
          title="Failed Runs" 
          value={stats.failedRuns} 
          icon={XCircle} 
          color="red"
          trend={-8}
        />
        <StatCard 
          title="Active Agents" 
          value={3} 
          icon={Bot} 
          color="purple"
        />
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <QuickAction 
            icon={Zap}
            label="Run Analysis"
            description="Analyze recent logs"
            onClick={handleAnalyze}
            color="blue"
          />
          <QuickAction 
            icon={Play}
            label="Trigger Pipeline"
            description="Start a new pipeline"
            onClick={() => {}}
            color="purple"
          />
          <QuickAction 
            icon={Server}
            label="View Resources"
            description="Monitor infrastructure"
            onClick={() => {}}
            color="teal"
          />
<QuickAction 
            icon={Bot}
            label="AI Assistant"
            description="Chat with AI agent"
            onClick={() => navigate('/assistant')}
            color="amber"
          />
        </div>
      </motion.div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pipeline Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="lg:col-span-2"
        >
          <Card 
            title="Pipeline Status" 
            icon={<Activity size={20} className="text-blue-600" />}
          >
            <div className="space-y-3">
              {pipelineRuns.map((run, index) => (
                <PipelineRunItem key={run.id} run={run} index={index} />
              ))}
            </div>
            
            <div className="mt-4 pt-4 border-t border-slate-100">
              <button 
                onClick={() => navigate('/pipelines')}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
              >
                View all pipelines <ArrowRight size={16} />
              </button>
            </div>
          </Card>
        </motion.div>

        {/* System Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card 
            title="System Status" 
            icon={<Server size={20} className="text-teal-600" />}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Server size={18} className="text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-800">API Server</p>
                    <p className="text-sm text-green-600">Operational</p>
                  </div>
                </div>
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              </div>
              
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Database size={18} className="text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-800">Database</p>
                    <p className="text-sm text-green-600">Connected</p>
                  </div>
                </div>
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              </div>
              
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Bot size={18} className="text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-800">AI Agents</p>
                    <p className="text-sm text-green-600">3 Active</p>
                  </div>
                </div>
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Recent Activity & Resources */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card 
            title="Recent Activity" 
            icon={<Activity size={20} className="text-purple-600" />}
          >
            <div className="space-y-3">
              {history.length > 0 ? history.slice(0, 5).map((item, index) => (
                <div key={index} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                  <div className={`p-2 rounded-lg ${item.status === 'success' ? 'bg-green-100' : 'bg-red-100'}`}>
                    {item.status === 'success' ? 
                      <CheckCircle size={16} className="text-green-600" /> :
                      <XCircle size={16} className="text-red-600" />
                    }
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-slate-800 text-sm">{item.source || 'Analysis'}</p>
                    <p className="text-xs text-slate-500">{new Date(item.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              )) : (
                <div className="text-center py-8">
                  <Activity size={40} className="text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500">No recent activity</p>
                  <p className="text-sm text-slate-400">Run your first analysis to see results</p>
                </div>
              )}
            </div>
          </Card>
        </motion.div>

        {/* Resource Usage */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <Card 
            title="Resource Usage" 
            icon={<Cpu size={20} className="text-amber-600" />}
          >
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-600">CPU Usage</span>
                  <span className="font-medium text-slate-800">45%</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '45%' }}
                    transition={{ duration: 1, delay: 0.8 }}
                    className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full" 
                  />
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-600">Memory</span>
                  <span className="font-medium text-slate-800">62%</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '62%' }}
                    transition={{ duration: 1, delay: 0.9 }}
                    className="h-full bg-gradient-to-r from-purple-500 to-purple-600 rounded-full" 
                  />
                </div>
              </div>
              
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-600">Storage</span>
                  <span className="font-medium text-slate-800">28%</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '28%' }}
                    transition={{ duration: 1, delay: 1 }}
                    className="h-full bg-gradient-to-r from-teal-500 to-teal-600 rounded-full" 
                  />
                </div>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

export default Dashboard;
