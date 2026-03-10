import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Card from "../components/Card";
import Badge from "../components/Badge";
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  Activity,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
  Cpu,
  HardDrive,
  Network,
  Gauge,
  Timer,
  RefreshCw,
  Download,
  Calendar
} from "lucide-react";
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar,
  PieChart, 
  Pie, 
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts';

// Custom Tooltip
function CustomTooltip({ active, payload, label }) {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-4 rounded-xl shadow-lg border border-slate-200">
        <p className="text-sm font-medium text-slate-700">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} className="text-sm" style={{ color: entry.color }}>
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
}

// Stat Card
function StatCard({ title, value, change, icon: Icon, color, subtitle }) {
  const colorClasses = {
    blue: 'from-blue-500/10 to-blue-500/5 border-blue-200',
    green: 'from-green-500/10 to-green-500/5 border-green-200',
    purple: 'from-purple-500/10 to-purple-500/5 border-purple-200',
    amber: 'from-amber-500/10 to-amber-500/5 border-amber-200',
    teal: 'from-teal-500/10 to-teal-500/5 border-teal-200',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
    >
      <Card hoverEffect={false} className={`bg-gradient-to-br ${colorClasses[color]} border`}>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-slate-600">{title}</p>
            <p className="text-3xl font-bold text-slate-800 mt-1">{value}</p>
            {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
          </div>
          <div className={`p-3 rounded-xl bg-white/50`}>
            <Icon size={24} className={`text-${color}-600`} />
          </div>
        </div>
        {change !== undefined && (
          <div className="flex items-center gap-1 mt-3">
            {change >= 0 ? (
              <ArrowUpRight size={16} className="text-green-600" />
            ) : (
              <ArrowDownRight size={16} className="text-red-600" />
            )}
            <span className={`text-sm font-medium ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {Math.abs(change)}%
            </span>
            <span className="text-sm text-slate-400">vs last period</span>
          </div>
        )}
      </Card>
    </motion.div>
  );
}

// Chart Card
function ChartCard({ title, icon: Icon, children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card title={title} icon={<Icon size={20} className="text-blue-600" />}>
        {children}
      </Card>
    </motion.div>
  );
}

// Main Component
function Analytics() {
  const [isLoading, setIsLoading] = useState(true);

  // Sample data
  const pipelineData = [
    { name: 'Mon', success: 85, failed: 15, total: 100 },
    { name: 'Tue', success: 90, failed: 10, total: 100 },
    { name: 'Wed', success: 78, failed: 22, total: 100 },
    { name: 'Thu', success: 95, failed: 5, total: 100 },
    { name: 'Fri', success: 88, failed: 12, total: 100 },
    { name: 'Sat', success: 92, failed: 8, total: 100 },
    { name: 'Sun', success: 85, failed: 15, total: 100 },
  ];

  const buildTimeData = [
    { name: '00:00', time: 120 },
    { name: '04:00', time: 145 },
    { name: '08:00', time: 180 },
    { name: '12:00', time: 165 },
    { name: '16:00', time: 210 },
    { name: '20:00', time: 155 },
  ];

  const errorTypeData = [
    { name: 'Runtime', value: 35, color: '#ef4444' },
    { name: 'Network', value: 25, color: '#f59e0b' },
    { name: 'Memory', value: 20, color: '#8b5cf6' },
    { name: 'Timeout', value: 15, color: '#3b82f6' },
    { name: 'Other', value: 5, color: '#94a3b8' },
  ];

  const resourceData = [
    { name: 'CPU', used: 45, available: 55 },
    { name: 'Memory', used: 62, available: 38 },
    { name: 'Storage', used: 28, available: 72 },
    { name: 'Network', used: 38, available: 62 },
  ];

  useEffect(() => {
    setTimeout(() => setIsLoading(false), 500);
  }, []);

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-slate-200 rounded w-48" />
          <div className="grid grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-28 bg-slate-200 rounded-2xl" />
            ))}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="h-80 bg-slate-200 rounded-2xl" />
            <div className="h-80 bg-slate-200 rounded-2xl" />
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
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Analytics</h1>
          <p className="text-slate-500 mt-1">Monitor pipeline performance and trends</p>
        </div>
        <div className="flex items-center gap-3">
          <select className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 focus:outline-none focus:ring-2 focus:ring-primary/20">
            <option>Last 7 days</option>
            <option>Last 30 days</option>
            <option>Last 90 days</option>
          </select>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
            <RefreshCw size={18} className="text-slate-600" />
          </button>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-primary text-white rounded-xl hover:bg-primary/90 transition-colors">
            <Download size={18} />
            Export
          </button>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Total Pipelines" 
          value="1,284" 
          change={12}
          icon={BarChart3} 
          color="blue"
          subtitle="Last 7 days"
        />
        <StatCard 
          title="Success Rate" 
          value="87.5%" 
          change={5}
          icon={CheckCircle} 
          color="green"
          subtitle="vs 82.5% last week"
        />
        <StatCard 
          title="Avg Build Time" 
          value="3m 24s" 
          change={-8}
          icon={Timer} 
          color="purple"
          subtitle="vs 3m 42s last week"
        />
        <StatCard 
          title="Active Resources" 
          value="24" 
          icon={Cpu} 
          color="teal"
          subtitle="Across 3 clusters"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Pipeline Success Rate" icon={TrendingUp}>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={pipelineData}>
                <defs>
                  <linearGradient id="colorSuccess" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorFailed" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Area 
                  type="monotone" 
                  dataKey="success" 
                  name="Success"
                  stroke="#10b981" 
                  fillOpacity={1} 
                  fill="url(#colorSuccess)" 
                />
                <Area 
                  type="monotone" 
                  dataKey="failed" 
                  name="Failed"
                  stroke="#ef4444" 
                  fillOpacity={1} 
                  fill="url(#colorFailed)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Build Time Trend" icon={Timer}>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={buildTimeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Line 
                  type="monotone" 
                  dataKey="time" 
                  name="Build Time (s)"
                  stroke="#8b5cf6" 
                  strokeWidth={3}
                  dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, fill: '#8b5cf6' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ChartCard title="Error Distribution" icon={XCircle}>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={errorTypeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {errorTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Resource Utilization" icon={Gauge} className="lg:col-span-2">
          <div className="space-y-6">
            {resourceData.map((resource, index) => (
              <div key={index}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-slate-700">{resource.name}</span>
                  <span className="text-sm text-slate-500">{resource.used}% used</span>
                </div>
                <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${resource.used}%` }}
                    transition={{ duration: 1, delay: index * 0.1 }}
                    className={`h-full rounded-full ${
                      resource.used > 80 ? 'bg-red-500' :
                      resource.used > 60 ? 'bg-amber-500' : 'bg-green-500'
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>
    </div>
  );
}

export default Analytics;
